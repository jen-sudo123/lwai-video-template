// Preview page for the custom ClaudeResearch composition (src/compositions/ClaudeResearch.tsx),
// adapted from preview/build.mjs: same <audio> clock, same staticFile shim, same page template.
//   node preview/build-claude-research.mjs [out.html]
// The VO is pre-padded with the title card's 3s of silence so audio.currentTime maps straight to the frame.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = process.cwd();
const out = path.resolve(process.argv[2] || 'out/previews/claude-research.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const FPS = 30;
const TITLE_S = 3;
const BODY_S = 232.8; // CLAUDE_RESEARCH_DURATION_S
const frames = TITLE_S * FPS + Math.ceil(BODY_S * FPS);
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

// Screenshots → JPEG data URIs keyed by their public/ path (what staticFile() asks for).
const assets = {};
const imgDir = 'claude-research/images';
for (const f of fs.readdirSync(path.join(ROOT, 'public', imgDir)).sort()) {
  const o = `${tmp}/${f}.jpg`;
  ff('-i', path.join(ROOT, 'public', imgDir, f), '-vf', "scale='min(1600,iw)':-2", '-q:v', '4', o);
  assets[`${imgDir}/${f}`] = 'data:image/jpeg;base64,' + fs.readFileSync(o).toString('base64');
}
ff('-i', path.join(ROOT, 'public/audio/claude-research.mp3'), '-af', `adelay=${TITLE_S * 1000}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '128k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { ClaudeResearch } from ${JSON.stringify(path.resolve('src/compositions/ClaudeResearch'))};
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
  return <Player ref={ref} component={ClaudeResearch} inputProps={{ audioSrc: 'none' }}
    durationInFrames={D} fps={FPS} compositionWidth={1920} compositionHeight={1080}
    style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim }); } }],
});

// Scene list (page times include the 3s title card).
const S = [
  [0, 'Title'], [0, 'More than a quick search'], [14.76, 'The board’s decision'], [29.13, 'Plus > Research'],
  [35.3, 'Anatomy of the prompt'], [52.8, 'Follow-up questions'], [61.81, 'Research panel'], [75.69, 'Searches + sources'],
  [82.67, 'Builds as it goes'], [99.2, 'The report'], [114.88, 'Table + citations'], [123.2, 'Companies vs locations'],
  [136.42, 'Ask a follow-up'], [148.16, 'Assumptions to test'], [156.8, 'Information to decision'], [166.21, 'Note 1 · Availability'],
  [182.44, 'Note 2 · Connected sources'], [206.44, 'Note 3 · Ask for Research'], [213.84, 'Note 4 · Verify'],
].map(([s, l], i) => [i === 0 ? 0 : Math.round((s + TITLE_S) * 100) / 100, l]);

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const secs = frames / FPS;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', 'Claude Research · Video Preview').replace('<h1>Gemini</h1>', '<h1>Claude Research</h1>')
  .replace('28 scenes · 4:15 · 1920×1080', `${S.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('</title>', '</title>\n<meta name="claude:search" content="A video preview player for a Lead with AI course video on Claude Research. Play the voiceover with the animated demo, scrub the seek bar, or jump to any of the scenes listed under the player. A screenshot walkthrough and storyboard review page.">')
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(S)).replace('__ASSETS__', () => JSON.stringify(assets));
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Preview: ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1048576).toFixed(1)} MB, ${S.length} scenes, ${fmt(secs)})`);
