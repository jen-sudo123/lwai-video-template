// Preview page for the custom AiForWriting composition (src/compositions/AiForWriting.tsx).
//   node preview/build-ai-for-writing.mjs  ->  out/previews/ai-for-writing.html
// Same approach as build.mjs: Remotion Player driven by a plain <audio> clock. The VO is pre-padded with the
// title card's 3 s of silence, because the composition starts the VO after its 90-frame title card.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = process.cwd();
const FPS = 30, TITLE = 90, DUR_S = 280.6;
const D = TITLE + Math.ceil(DUR_S * FPS);
const out = path.resolve('out/previews/ai-for-writing.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
ff('-i', 'public/audio/ai-for-writing.mp3', '-af', `adelay=${(TITLE / FPS) * 1000}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { AiForWriting } from ${JSON.stringify(path.resolve('src/compositions/AiForWriting'))};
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
  return <Player ref={ref} component={AiForWriting} inputProps={{ audioSrc: 'none' }}
    durationInFrames={D} fps={FPS} compositionWidth={1920} compositionHeight={1080}
    style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim }); } }],
});

// Scene list: read the STARTS and the "#  scene" table from the composition header.
const src = fs.readFileSync('src/compositions/AiForWriting.tsx', 'utf8');
const rows = [...src.matchAll(/^\/\/\s*\d+\s+(.+?)\s{2,}(\d+\.\d+)\s/gm)].map((m) => [Math.round((TITLE / FPS + Number(m[2])) * 100) / 100, m[1].trim()]);
const scenes = [[0, 'Title'], ...rows];
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const secs = D / FPS;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', 'AI for Writing · Video Preview').replace('<h1>Gemini</h1>', '<h1>AI for Writing</h1>')
  .replace('28 scenes · 4:15 · 1920×1080', `${scenes.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('with the eleven_v4 voiceover (Daan, 1 take)', 'with the voiceover')
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(scenes)).replace('__ASSETS__', '{}');
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Preview: ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1048576).toFixed(1)} MB, ${scenes.length} scenes, ${fmt(secs)})`);
console.log(JSON.stringify(scenes));
