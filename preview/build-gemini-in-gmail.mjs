// Preview page for the custom GeminiInGmail composition (src/compositions/GeminiInGmail.tsx).
//   node preview/build-gemini-in-gmail.mjs [out.html]
// Same approach as preview/build.mjs: Remotion Player driven by a plain <audio> clock, media inlined.
// The composition opens with a 90-frame title card before the VO, so the VO is pre-padded with 3s of
// silence here and audio.currentTime maps straight to the composition frame.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = process.cwd();
const out = path.resolve(process.argv[2] || 'out/previews/gemini-in-gmail.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const FPS = 30, TITLE_FRAMES = 90, BODY_S = 232.5;
const D = TITLE_FRAMES + Math.ceil(BODY_S * FPS);
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

// Screenshots referenced by the composition
const src = fs.readFileSync('src/compositions/GeminiInGmail.tsx', 'utf8');
const names = [...new Set([...src.matchAll(/n="([0-9]{2}_Gmail_Full_[A-Za-z_]+)"/g)].map((m) => m[1]))];
const assets = {};
names.forEach((n, i) => {
  const rel = `gemini-in-gmail/images-blur/${n}.jpg`;
  ff('-i', path.join(ROOT, 'public', rel), '-vf', "scale='min(1600,iw)':-2", '-q:v', '4', `${tmp}/${i}.jpg`);
  assets[rel] = 'data:image/jpeg;base64,' + fs.readFileSync(`${tmp}/${i}.jpg`).toString('base64');
});

// VO, padded by the title card length
ff('-i', 'public/audio/gemini-in-gmail.mp3', '-af', `adelay=${(TITLE_FRAMES / FPS) * 1000}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { GeminiInGmail } from ${JSON.stringify(path.resolve('src/compositions/GeminiInGmail'))};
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
  return <Player ref={ref} component={GeminiInGmail} inputProps={{ audioSrc: 'none' }}
    durationInFrames={D} fps={FPS} compositionWidth={1920} compositionHeight={1080}
    style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim }); } }],
});

// Scene list from the composition's header table (VO seconds + 3s title card)
const rows = [...src.matchAll(/^\/\/\s+(\d+)\s+(.+?)\s{2,}(\d+\.\d+)\s/gm)].map((m) => [Math.round((+m[3] + 3) * 100) / 100, m[2].length < 40 ? m[2] : m[2].slice(0, 38) + '…']);
const scenes = [[0, 'Title card'], ...rows];
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const secs = D / FPS;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', 'Gemini in Gmail · Video Preview').replace('<h1>Gemini</h1>', '<h1>Gemini in Gmail</h1>')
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
console.log(`Preview: ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1048576).toFixed(1)} MB, ${scenes.length} scenes, ${fmt(secs)}, ${names.length} shots)`);
