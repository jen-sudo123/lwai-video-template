// Builds a self-contained preview page for a data-file video, to publish as a Claude artifact.
//   node preview/build.mjs <data-name> [out.html]      e.g. node preview/build.mjs gemini-live
// Remotion Player + the VO in a plain <audio> element (the player is seeked to audio.currentTime every
// frame, so picture and VO can't drift). Every media file the data references is inlined as a data URI:
// images as JPEG (max 1400px wide), videos re-encoded small (960px, no audio), VO as 160 kbps mono MP3.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';

// Custom-composition variant of build.mjs for src/compositions/TasksNotTools.tsx (title card + VO from frame 90).
//   node preview/build-tasks-not-tools.mjs
const ROOT = process.cwd();
const out = path.resolve('out/previews/tasks-not-tools.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const FPS = 30, TITLE = 90, VO_S = 196.0;
const frames = TITLE + Math.ceil(VO_S * FPS);
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const assets = {}; let i = 0;
for (const p of ['tasks-not-tools/images/fluency-matrix.webp', 'tasks-not-tools/images/study-handoff.png']) {
  const o = `${tmp}/${i++}`; ff('-i', path.join(ROOT, 'public', p), '-vf', "scale='min(1800,iw)':-2", '-q:v', '3', `${o}.jpg`);
  assets[p] = 'data:image/jpeg;base64,' + fs.readFileSync(`${o}.jpg`).toString('base64');
}
// VO starts after the title card: pad the front with TITLE/FPS seconds of silence.
ff('-i', path.join(ROOT, 'public/audio/tasks-not-tools.mp3'), '-af', `adelay=${(TITLE / FPS) * 1000}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
const hasVo = true;
const audio = 'data:audio/mpeg;base64,' + fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');
const SCENES = [[0, 'Title card'], [0, 'Most teams start with tools'], [7.0, 'Tool overload'], [20.3, 'Level 1: overwhelmed by choice'], [29.4, 'The shift: tasks first'], [41.1, 'Workflow literacy'], [49.55, 'Map your workflow, place AI'], [68.4, '24% faster vs 18% longer'], [85.4, 'Hybrid workflow'], [93.85, 'Agents; the line is moving'], [113.2, 'Pass work back and forth'], [127.25, 'A tool for every task'], [133.55, 'Core platforms'], [145.95, 'Absorbed'], [162.4, 'One question'], [180.56, 'Start with tasks, not tools'], [187.68, 'Close']].map(([s, l], j) => [j ? Math.round((s + TITLE / FPS) * 100) / 100 : 0, l]);
const base = 'tasks-not-tools';

// 3. Bundle the Player entry ('remotion' redirected to the staticFile shim).
const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { TasksNotTools } from ${JSON.stringify(path.resolve('src/compositions/TasksNotTools'))};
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
  return <Player ref={ref} component={TasksNotTools} inputProps={{ audioSrc: 'none' }}
    durationInFrames={D} fps={FPS} compositionWidth={1920} compositionHeight={1080}
    style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim }); } }],
});

// 4. Fill the page template.
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const scenes = SCENES;
const title = 'Tasks, not Tools';
const secs = frames / FPS;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', `${title} · Video Preview`).replace('<h1>Gemini</h1>', `<h1>${title}</h1>`)
  .replace('28 scenes · 4:15 · 1920×1080', `${scenes.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('with the eleven_v4 voiceover (Daan, 1 take)', hasVo ? 'with the voiceover' : '(no voiceover yet: plays silently)')
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace('__AUDIO__"', () => audio.replace('data:audio/mpeg;base64,', '') + '"')
  .replace('__SCENES__', JSON.stringify(scenes)).replace('__ASSETS__', JSON.stringify(assets));
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
const mb = (fs.statSync(out).size / 1048576).toFixed(1);
console.log(`Preview: ${path.relative(ROOT, out)} (${mb} MB, ${scenes.length} scenes, ${fmt(secs)})`);
if (mb > 15) console.log('WARNING over 15 MB');
