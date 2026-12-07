// Builds a self-contained preview page for a CUSTOM composition (src/compositions/*), to publish as a Claude artifact.
//   node preview/build-composition.mjs <Name> <vo.mp3 under public/> <voOffsetFrames> "<Title>" [out.html]
//   e.g. node preview/build-composition.mjs AiImageGeneration audio/ai-image-generation.mp3 90 "AI Image Generation"
// Same approach as build.mjs: Remotion Player + the VO in a plain <audio> element that drives the frame.
// The composition module must export <Name> (taking { audioSrc?: 'none' }), plus *_DURATION_S and *_TITLE_FRAMES,
// and a `STARTS`-style scene list is read from its header table (lines like "//  3  Title   25.73  ...").
// The VO is pre-padded with voOffsetFrames of silence so audio.currentTime maps 1:1 to composition frames.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const [name, vo, offArg, titleArg, outArg] = process.argv.slice(2);
if (!name || !vo) { console.error('usage: node preview/build-composition.mjs <Name> <vo.mp3> <voOffsetFrames> "<Title>" [out.html]'); process.exit(1); }
const ROOT = process.cwd();
const FPS = 30;
const off = Number(offArg || 0);
const modPath = path.resolve(`src/compositions/${name}.tsx`);
const src = fs.readFileSync(modPath, 'utf8');
const dur = Number(src.match(/export const \w+_DURATION_S = ([\d.]+)/)[1]);
const titleFrames = Number((src.match(/export const \w+_TITLE_FRAMES = (\d+)/) || [0, 0])[1]);
const frames = titleFrames + Math.ceil(dur * FPS);
const title = titleArg || name;
const kebab = name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
const out = path.resolve(outArg || `out/previews/${kebab}.html`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));

// Scene list from the header table: "//  N  title  start  ..."
const scenes = [['0', 'Title card']].concat(
  [...src.matchAll(/^\/\/\s+(\d+)\s+(.+?)\s{2,}([\d.]+)\s+/gm)].map((m) => [String(Math.round((titleFrames / FPS + Number(m[3])) * 100) / 100), m[2].trim()]),
).map(([s, l]) => [Number(s), l]);

const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
ff('-i', path.join(ROOT, 'public', vo), '-af', `adelay=${Math.round((off / FPS) * 1000)}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { ${name} as Comp } from ${JSON.stringify(modPath)};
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
  return <Player ref={ref} component={Comp} inputProps={{ audioSrc: 'none' }}
    durationInFrames={D} fps={FPS} compositionWidth={1920} compositionHeight={1080}
    style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim }); } }],
});

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const secs = frames / FPS;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', `${title} · Video Preview`).replace('<h1>Gemini</h1>', `<h1>${title}</h1>`)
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
