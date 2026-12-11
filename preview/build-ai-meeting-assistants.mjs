// Preview page for the custom AiMeetingAssistants composition (src/compositions/AiMeetingAssistants.tsx),
// copied from preview/build.mjs: same <audio> clock, page template and remotion-shim alias.
//   node preview/build-ai-meeting-assistants.mjs [out.html]
// The composition opens with a 90-frame (3s) title card before the VO, so the preview's VO is pre-padded
// with 3s of silence and the scene list is shifted by 3s.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = process.cwd();
const COMP = path.resolve('src/compositions/AiMeetingAssistants');
const VO = path.join(ROOT, 'public/audio/ai-meeting-assistants.mp3');
const TITLE = 'AI Meeting Assistants';
const FPS = 30, TITLE_S = 3, DURATION_S = 175.5; // keep in sync with the composition's constants
const out = path.resolve(process.argv[2] || 'out/previews/ai-meeting-assistants.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const frames = Math.round(TITLE_S * FPS) + Math.ceil(DURATION_S * FPS);

const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
ff('-i', VO, '-af', `adelay=${TITLE_S * 1000}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { AiMeetingAssistants } from ${JSON.stringify(COMP)};
const D = ${frames}, FPS = ${FPS};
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
  return <Player ref={ref} component={AiMeetingAssistants} inputProps={{ audioSrc: 'none' }}
    durationInFrames={D} fps={FPS} compositionWidth={1920} compositionHeight={1080}
    style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim }); } }],
});

// Scene list: read from the composition's AI_MEETING_ASSISTANTS_SCENES literal, shifted by the title card.
const src = fs.readFileSync(`${COMP}.tsx`, 'utf8');
const block = src.match(/AI_MEETING_ASSISTANTS_SCENES[^=]*=\s*\[([\s\S]*?)\n\];/)[1];
const scenes = [[0, 'Title card'], ...[...block.matchAll(/\[([\d.]+),\s*'([^']*)'\]/g)].map((m) => [Number(m[1]) + TITLE_S, m[2]])];

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const secs = frames / FPS;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', `${TITLE} · Video Preview`).replace('<h1>Gemini</h1>', `<h1>${TITLE}</h1>`)
  .replace('28 scenes · 4:15 · 1920×1080', `${scenes.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace(`<title>${TITLE} · Video Preview</title>`, (m) => m + '\n<meta name="claude:search" content="A video preview player for a short explainer on AI meeting assistants. Play the animated video with its voiceover, scrub the seek bar, or jump to any of its 15 scenes from the list below the player. White editorial frames with lime highlights, like a course lesson video.">')
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(scenes)).replace('__ASSETS__', '{}');
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Preview: ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1048576).toFixed(1)} MB, ${scenes.length} scenes, ${fmt(secs)})`);
