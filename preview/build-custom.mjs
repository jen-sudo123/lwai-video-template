// Builds a self-contained preview page for a CUSTOM composition (src/compositions/*), to publish as a Claude artifact.
//   node preview/build-custom.mjs <Component> <images-dir> <audio> "<Title>" [out.html]
//   e.g. node preview/build-custom.mjs GeminiPresentations gemini-presentations/images audio/gemini-presentations.mp3 "Create a Presentation with Gemini"
// The module src/compositions/<Component>.tsx must export:
//   <Component>                 the component, accepting { audioSrc?: string } ('none' = no <Audio>)
//   <PREFIX>_FRAMES             total frames
//   <PREFIX>_TITLE_FRAMES       frames before the VO starts (the VO is padded with that much silence here)
//   <PREFIX>_SCENES (optional)  [seconds, label][] for the scene list
// Same page and clock as preview/build.mjs: a plain <audio> element drives the Player; every image under
// public/<images-dir> is inlined (JPEG, max 1400px wide) and resolved through the staticFile shim.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';

const [comp, imgDir, audioRel, title, outArg] = process.argv.slice(2);
if (!comp || !imgDir || !audioRel || !title) { console.error('usage: node preview/build-custom.mjs <Component> <images-dir> <audio> "<Title>" [out.html]'); process.exit(1); }
const ROOT = process.cwd();
const modFile = path.resolve(`src/compositions/${comp}.tsx`);
const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const out = path.resolve(outArg || `out/previews/${slug}.html`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const FPS = 30;

// 1. Read the composition's constants (bundle to CJS; Google Fonts loaders stubbed out for node).
const stub = `${tmp}/stub.js`;
fs.writeFileSync(stub, 'module.exports = { loadFont: () => ({}) };');
await esbuild.build({
  entryPoints: [modFile], bundle: true, platform: 'node', format: 'cjs', outfile: `${tmp}/m.cjs`, logLevel: 'error', jsx: 'automatic',
  plugins: [{ name: 'stub', setup(b) { b.onResolve({ filter: /^@remotion\/google-fonts\// }, () => ({ path: stub })); } }],
});
const M = createRequire(import.meta.url)(`${tmp}/m.cjs`);
const key = (suffix) => Object.keys(M).find((k) => k.endsWith(suffix) && (suffix !== '_FRAMES' || !k.endsWith('_TITLE_FRAMES')));
const frames = M[key('_FRAMES')];
const titleFrames = M[key('_TITLE_FRAMES')] ?? 0;
const scenes = (M[key('_SCENES')] ?? [[0, comp]]).map(([s, l]) => [s, l]);
if (!frames) { console.error(`No *_FRAMES export in ${modFile}`); process.exit(1); }

// 2. Inline images and the VO (padded by the title card).
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const assets = {}; let i = 0;
for (const f of fs.readdirSync(path.join(ROOT, 'public', imgDir)).sort()) {
  if (!/\.(png|jpe?g|webp)$/i.test(f)) continue;
  const o = `${tmp}/${i++}.jpg`;
  ff('-i', path.join(ROOT, 'public', imgDir, f), '-vf', "scale='min(1400,iw)':-2", '-q:v', '4', o);
  assets[`${imgDir}/${f}`] = 'data:image/jpeg;base64,' + fs.readFileSync(o).toString('base64');
}
const delayMs = Math.round((titleFrames / FPS) * 1000);
ff('-i', path.join(ROOT, 'public', audioRel), '-af', `adelay=${delayMs}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '128k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

// 3. Bundle the Player entry ('remotion' redirected to the staticFile shim).
const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { ${comp} as C } from ${JSON.stringify(modFile)};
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
  return <Player ref={ref} component={C} inputProps={{ audioSrc: 'none' }}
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
const secs = frames / FPS;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', `${title} · Video Preview`).replace('<h1>Gemini</h1>', `<h1>${title}</h1>`)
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
const mb = (fs.statSync(out).size / 1048576).toFixed(1);
console.log(`Preview: ${path.relative(ROOT, out)} (${mb} MB, ${scenes.length} scenes, ${fmt(secs)})`);
if (mb > 15) console.log('WARNING over 15 MB: artifact pages are capped at 16 MiB.');
