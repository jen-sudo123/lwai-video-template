// Preview page for the custom ClaudeMeetings composition (src/compositions/ClaudeMeetings.tsx), to publish as a
// Claude artifact. Same approach as preview/build.mjs: Remotion Player driven by a plain <audio> clock, media
// inlined as data URIs through the remotion-shim staticFile alias. The VO is pre-padded with the 3 s title card
// so frame = audio.currentTime * 30.
//   node preview/build-claude-meetings.mjs   ->  out/previews/claude-meetings.html
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = process.cwd();
const FPS = 30, TITLE_S = 3, BODY_S = 220.5;
const D = Math.round((TITLE_S + BODY_S) * FPS);
const out = path.resolve('out/previews/claude-meetings.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

const IMAGES = ['01-sidebar.jpg', '03-capabilities.jpg', '04-calendar-views.jpg', '05-new-meeting.jpg', '06-meet-link.jpg',
  '07-add-claude.png', '08-claude-joined.png', '09-meeting-page.png', '10-meeting-notes.png'];
const assets = {};
IMAGES.forEach((n, i) => {
  const p = `claude-meetings/images/${n}`;
  ff('-i', path.join(ROOT, 'public', p), '-q:v', '4', `${tmp}/${i}.jpg`);
  assets[p] = 'data:image/jpeg;base64,' + fs.readFileSync(`${tmp}/${i}.jpg`).toString('base64');
});
ff('-i', path.join(ROOT, 'public/audio/claude-meetings.mp3'), '-af', `adelay=${TITLE_S * 1000}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '128k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { ClaudeMeetings } from ${JSON.stringify(path.resolve('src/compositions/ClaudeMeetings'))};
const D = ${D}, FPS = ${FPS};
const App = () => {
  const ref = useRef(null);
  useEffect(() => {
    const a = document.getElementById('vo'); let raf = 0;
    const tick = () => {
      const f = Math.min(D - 1, Math.round(a.currentTime * FPS));
      if (ref.current && ref.current.getCurrentFrame() !== f) ref.current.seekTo(f);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, []);
  return <Player ref={ref} component={ClaudeMeetings} inputProps={{ audioSrc: 'none' }}
    durationInFrames={D} fps={FPS} compositionWidth={1920} compositionHeight={1080}
    style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim }); } }],
});

const STARTS = [0, 9.9, 19.6, 31.0, 37.6, 54.2, 59.6, 65.3, 67.6, 79.4, 91.4, 103.5, 116.9, 132.6, 142.3, 149.5, 159.2, 171.3, 186.5, 197.1, 209.1];
const LABELS = ['Claude, in your meetings', 'What it does, live', 'Who can use it', 'Meetings in the sidebar', 'Settings › Capabilities',
  'Day or Week view', 'New meeting menu', 'Paste a Meet link', 'Add Claude (consent first)', 'Claude joins · Taking notes',
  'Shared meeting workspace', 'Ask Claude mid-meeting', 'Say "Claude, …"', 'Follow-up before the call ends', 'The prompt',
  'Doc + whiteboard', 'After the meeting', 'External guests', 'What Claude keeps', 'Visible answers · review', 'Closing'];
const scenes = [[0, 'Title card'], ...STARTS.map((s, i) => [Math.round((s + TITLE_S) * 100) / 100, LABELS[i]])];
const secs = D / FPS;
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', 'Claude Meetings · Video Preview').replace('<h1>Gemini</h1>', '<h1>Claude Meetings</h1>')
  .replace('28 scenes · 4:15 · 1920×1080', `${scenes.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('with the eleven_v4 voiceover (Daan, 1 take)', 'with the voiceover (Daan, eleven_v4)')
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace('</title>', '</title>\n<meta name="claude:search" content="A video preview of a Lead with AI course lesson on Claude Meetings. Play the animated screenshot walkthrough with its voiceover and jump between scenes from the list below the player. Looks like a video player with a seek bar and scene chapters.">')
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(scenes)).replace('__ASSETS__', JSON.stringify(assets));
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Preview: ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1048576).toFixed(1)} MB, ${scenes.length} scenes, ${fmt(secs)})`);
