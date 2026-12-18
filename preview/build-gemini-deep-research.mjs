// Preview page for the custom GeminiDeepResearch composition (src/compositions/GeminiDeepResearch.tsx).
//   node preview/build-gemini-deep-research.mjs   ->  out/previews/gemini-deep-research.html
// Same approach as preview/build.mjs: Remotion Player driven by a plain <audio> clock, media inlined as data URIs,
// 'remotion' aliased to remotion-shim.ts so staticFile() resolves to them. The VO is pre-padded with the 3s title
// card here, because the composition starts the VO after its 90-frame title card.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = process.cwd();
const out = path.resolve('out/previews/gemini-deep-research.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const FPS = 30, TITLE_FRAMES = 90, DURATION_S = 291.6;
const D = TITLE_FRAMES + Math.ceil(DURATION_S * FPS);
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

// Media
const assets = {};
const imgs = [...Array.from({ length: 13 }, (_, i) => `gemini-deep-research/images/${String(i + 1).padStart(2, '0')}.jpg`), 'gemini-deep-research/images/bg.webp'];
imgs.forEach((p, i) => {
  ff('-i', path.join(ROOT, 'public', p), '-vf', "scale='min(1600,iw)':-2", '-q:v', '4', `${tmp}/${i}.jpg`);
  assets[p] = 'data:image/jpeg;base64,' + fs.readFileSync(`${tmp}/${i}.jpg`).toString('base64');
});
ff('-i', path.join(ROOT, 'public/audio/gemini-deep-research.mp3'), '-af', `adelay=${(TITLE_FRAMES / FPS) * 1000}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '128k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

// Player bundle
const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { GeminiDeepResearch } from ${JSON.stringify(path.resolve('src/compositions/GeminiDeepResearch'))};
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
  return <Player ref={ref} component={GeminiDeepResearch} inputProps={{ audioSrc: 'none' }}
    durationInFrames={D} fps={FPS} compositionWidth={1920} compositionHeight={1080}
    style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim }); } }],
});

// Scene list (seconds on the page clock = VO seconds + 3s title card)
const SCENES = [
  [0, 'Title'], [3, 'Question to report'], [19.2, 'The demo'], [25.1, 'Open Deep research'], [34.1, 'Sources'],
  [49, 'Search + uploads'], [75.5, 'Notebooks'], [87.1, 'The prompt'], [115.2, 'Research plan'], [129.8, 'Edit plan'],
  [142, 'Revised plan'], [147.1, 'Start research'], [159.7, 'Show thinking'], [169.1, 'Canvas'], [175.8, 'Check citations'],
  [186.2, 'Revise the report'], [197.5, 'Share & Export'], [214.1, 'Audio Overview'], [221.4, 'Four things'],
  [225.1, '1 Keep researching'], [242.9, '2 Make it visual'], [265.6, '3 Know your limits'], [280.3, '4 Verify'],
];
const secs = D / FPS;
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', 'Gemini Deep Research · Video Preview').replace('<h1>Gemini</h1>', '<h1>Gemini Deep Research</h1>')
  .replace('28 scenes · 4:15 · 1920×1080', `${SCENES.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('with the eleven_v4 voiceover (Daan, 1 take)', 'with the eleven_v4 voiceover (Daan, 1 take)')
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(SCENES)).replace('__ASSETS__', JSON.stringify(assets));
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
const mb = (fs.statSync(out).size / 1048576).toFixed(1);
console.log(`Preview: ${path.relative(ROOT, out)} (${mb} MB, ${SCENES.length} scenes, ${fmt(secs)})`);
if (mb > 15) console.log('WARNING over 15 MB: artifact pages are capped at 16 MiB.');
