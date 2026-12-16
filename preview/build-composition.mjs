// Builds a self-contained preview page for a CUSTOM composition (src/compositions/), to publish as a Claude artifact.
//   node preview/build-composition.mjs <Component> <file> <mediaDir> <audio> "<Title>" [out.html]
//   e.g. node preview/build-composition.mjs GeminiNanoBanana src/compositions/GeminiNanoBanana.tsx \
//          gemini-nano-banana/images audio/gemini-nano-banana.mp3 "Gemini Nano Banana"
// Same page and <audio> clock as preview/build.mjs. Conventions the composition must follow (see ClaudeSkills):
//   - exports <Component>, <PREFIX>_DURATION_S and <PREFIX>_TITLE_FRAMES; accepts audioSrc='none'
//   - loads media through staticFile('<mediaDir>/<name>') (the shim maps those paths to inlined data URIs)
//   - a `const STARTS = [...]` array and `//  n  label  start` header rows give the scene index.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const [comp, file, mediaDir, audioRel, title, outArg] = process.argv.slice(2);
if (!title) { console.error('usage: node preview/build-composition.mjs <Component> <file> <mediaDir> <audio> "<Title>" [out.html]'); process.exit(1); }
const ROOT = process.cwd();
const FPS = 30;
const src = fs.readFileSync(file, 'utf8');
const durS = Number(src.match(/_DURATION_S\s*=\s*([\d.]+)/)[1]);
const titleFrames = Number(src.match(/_TITLE_FRAMES\s*=\s*(\d+)/)[1]);
const prefix = src.match(/export const (\w+)_DURATION_S/)[1];
const frames = titleFrames + Math.ceil(durS * FPS);
const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const out = path.resolve(outArg || `out/previews/${slug}.html`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

// 1. Inline every image the composition references from mediaDir.
const assets = {};
const used = new Set([...src.matchAll(/shot\('([^']+)'\)/g)].map((m) => m[1]));
for (const f of fs.readdirSync(path.join(ROOT, 'public', mediaDir))) {
  const stem = f.replace(/\.[^.]+$/, '');
  if (used.size && !used.has(stem)) continue;
  const p = `${mediaDir}/${f}`;
  const o = `${tmp}/${stem}.jpg`;
  ff('-i', path.join(ROOT, 'public', p), '-vf', "scale='min(1600,iw)':-2", '-q:v', '5', o);
  assets[p] = 'data:image/jpeg;base64,' + fs.readFileSync(o).toString('base64');
}

// 2. VO clock: the title card's silence, then the VO, then 2 s of tail.
ff('-i', path.join(ROOT, 'public', audioRel), '-af', `adelay=${Math.round((titleFrames / FPS) * 1000)}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '128k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

// 3. Bundle the Player entry.
const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { ${comp} as C } from ${JSON.stringify(path.resolve(file).replace(/\.tsx$/, ''))};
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

// 4. Scene index from the header table (times are VO seconds; the page clock includes the title card).
const off = titleFrames / FPS;
const scenes = [[0, 'Title card']];
for (const m of src.matchAll(/^\/\/\s+\d+\s+(.+?)\s{2,}([\d.]+)\s/gm)) scenes.push([Math.round((Number(m[2]) + off) * 100) / 100, m[1].trim()]);
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const secs = frames / FPS;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', `${title} · Video Preview`).replace('<h1>Gemini</h1>', `<h1>${title}</h1>`)
  .replace('28 scenes · 4:15 · 1920×1080', `${scenes.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('</title>', `</title>\n<meta name="claude:search" content="Video preview of the ${title} lesson: a playable 16:9 player with voiceover, a seek bar and a clickable scene list. Animated screenshot walkthrough with zooms, highlights and step captions.">`)
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(scenes)).replace('__ASSETS__', JSON.stringify(assets));
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
const mb = (fs.statSync(out).size / 1048576).toFixed(1);
console.log(`Preview: ${path.relative(ROOT, out)} (${mb} MB, ${scenes.length} scenes, ${fmt(secs)}, ${Object.keys(assets).length} images, prefix ${prefix})`);
if (mb > 15) console.log('WARNING over 15 MB: artifact pages are capped at 16 MiB.');
