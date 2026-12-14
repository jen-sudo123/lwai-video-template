// Preview page for the custom GeminiNotebooks composition (src/compositions/GeminiNotebooks.tsx).
//   node preview/build-gemini-notebooks.mjs  ->  out/previews/gemini-notebooks.html
// Same approach as preview/build.mjs: Remotion Player driven by a plain <audio> clock, media inlined as data URIs.
// The VO is pre-padded with the 3s green title card so audio.currentTime maps straight to the frame.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = process.cwd();
const out = path.resolve('out/previews/gemini-notebooks.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const FPS = 30, TITLE = 90, VO_S = 262.5;
const D = TITLE + Math.ceil(VO_S * FPS);
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

const imgDir = 'gemini-notebooks/images';
const assets = {};
for (const f of fs.readdirSync(path.join('public', imgDir)).filter((f) => f.endsWith('.jpg'))) {
  const o = `${tmp}/${f}`;
  ff('-i', path.join('public', imgDir, f), '-vf', "scale='min(2000,iw)':-2", '-q:v', '4', o);
  assets[`${imgDir}/${f}`] = 'data:image/jpeg;base64,' + fs.readFileSync(o).toString('base64');
}
ff('-i', 'public/audio/gemini-notebooks.mp3', '-af', `adelay=${(TITLE / FPS) * 1000}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { GeminiNotebooks } from ${JSON.stringify(path.resolve('src/compositions/GeminiNotebooks'))};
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
  return <Player ref={ref} component={GeminiNotebooks} inputProps={{ audioSrc: 'none' }}
    durationInFrames={D} fps={FPS} compositionWidth={1920} compositionHeight={1080}
    style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim }); } }],
});

const T = TITLE / FPS;
const scenes = [
  [0, 'Title'], [T + 0, 'A workspace you come back to'], [T + 13.2, 'Two similar names'], [T + 33.2, 'One synced notebook'],
  [T + 40.37, 'Task changes, context stays'], [T + 54.21, 'Meet Larry'], [T + 69.08, 'Create the notebook'],
  [T + 89.36, 'Add sources'], [T + 99.65, 'Two sources'], [T + 110.77, 'Notebook settings'], [T + 120.93, 'Save instructions'],
  [T + 141.2, 'Draft and check'], [T + 167.48, 'The following week'], [T + 189.45, 'Set up once'],
  [T + 196.21, 'Open in Gemini Notebook'], [T + 203.78, 'Audio Overview'], [T + 218.96, 'Practical notes'],
  [T + 221.68, '1 Organized sources'], [T + 236.9, '2 Sharing limits'], [T + 250.85, '3 What you upload'],
].map(([s, l]) => [Math.round(s * 100) / 100, l]);
const secs = D / FPS;
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', 'Notebooks in Gemini · Video Preview').replace('<h1>Gemini</h1>', '<h1>Notebooks in Gemini</h1>')
  .replace('28 scenes · 4:15 · 1920×1080', `${scenes.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('with the eleven_v4 voiceover (Daan, 1 take)', 'with the voiceover')
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(scenes)).replace('__ASSETS__', JSON.stringify(assets));
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Preview: ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1048576).toFixed(1)} MB, ${fmt(secs)})`);
