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

const [name, outArg] = process.argv.slice(2);
if (!name) { console.error('usage: node preview/build.mjs <data-name> [out.html]'); process.exit(1); }
const dataFile = path.resolve(name.endsWith('.ts') ? name : `src/data/${name}.ts`);
const base = path.basename(dataFile, '.ts');
const out = path.resolve(outArg || `out/previews/${base}.html`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const ROOT = process.cwd();

// 1. Load the data object (bundle the .ts to CJS and require it).
await esbuild.build({ entryPoints: [dataFile], bundle: true, platform: 'node', format: 'cjs', outfile: `${tmp}/data.cjs`, logLevel: 'error' });
const mod = createRequire(import.meta.url)(`${tmp}/data.cjs`);
const exportName = Object.keys(mod).find((k) => mod[k] && Array.isArray(mod[k].scenes));
if (!exportName) { console.error(`No VideoData export (object with scenes[]) in ${dataFile}`); process.exit(1); }
const data = mod[exportName];
const FPS = 30;
const frames = data.scenes.reduce((s, sc) => s + sc.durationInFrames, 0);

// 2. Collect and inline media.
const media = new Set();
(function walk(v) {
  if (typeof v === 'string' && /\.(png|jpe?g|webp|avif|gif|svg|mp4|mov|webm|mp3|wav|m4a)$/i.test(v)) media.add(v.replace(/^\//, ''));
  else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === 'object') Object.values(v).forEach(walk);
})(data);
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const assets = {}; const missing = []; let i = 0;
for (const p of media) {
  const src = path.join(ROOT, 'public', p);
  if (!fs.existsSync(src)) { missing.push(p); continue; }
  if (p === data.audioSrc) continue; // the VO goes in the <audio> element, not the player
  const ext = path.extname(p).toLowerCase(); const o = `${tmp}/${i++}`;
  if (ext === '.svg') assets[p] = 'data:image/svg+xml;base64,' + fs.readFileSync(src).toString('base64');
  else if (ext === '.gif') assets[p] = 'data:image/gif;base64,' + fs.readFileSync(src).toString('base64');
  else if (/\.(png|jpe?g|webp|avif)$/.test(ext)) { ff('-i', src, '-vf', "scale='min(1400,iw)':-2", '-q:v', '4', `${o}.jpg`); assets[p] = 'data:image/jpeg;base64,' + fs.readFileSync(`${o}.jpg`).toString('base64'); }
  else if (/\.(mp4|mov|webm)$/.test(ext)) { ff('-i', src, '-an', '-vf', "scale='min(960,iw)':-2", '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '32', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${o}.mp4`); assets[p] = 'data:video/mp4;base64,' + fs.readFileSync(`${o}.mp4`).toString('base64'); }
  else { ff('-i', src, '-ac', '1', '-b:a', '128k', `${o}.mp3`); assets[p] = 'data:audio/mpeg;base64,' + fs.readFileSync(`${o}.mp3`).toString('base64'); }
}
let audio = '', hasVo = false;
if (data.audioSrc && fs.existsSync(path.join(ROOT, 'public', data.audioSrc))) {
  ff('-i', path.join(ROOT, 'public', data.audioSrc), '-af', 'apad=pad_dur=2', '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
  hasVo = true;
} else {
  // No VO yet: a silent track of the video's length drives the clock instead.
  ff('-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', String(frames / FPS + 1), '-b:a', '32k', `${tmp}/vo.mp3`);
}
audio = 'data:audio/mpeg;base64,' + fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

// 3. Bundle the Player entry ('remotion' redirected to the staticFile shim).
const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { Video } from ${JSON.stringify(path.resolve('src/Video'))};
import { ${exportName} as data } from ${JSON.stringify(dataFile)};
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
  return <Player ref={ref} component={Video} inputProps={{ ...data, audioSrc: undefined, audioInserts: undefined }}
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
let t = 0;
const scenes = data.scenes.map((sc) => {
  const label = String(sc.title || sc.text || sc.caption || sc.label || sc.layout).replace(/\s+/g, ' ');
  const row = [Math.round((t / FPS) * 100) / 100, label.length < 40 ? label : label.slice(0, 38) + '…']; t += sc.durationInFrames; return row;
});
const title = base.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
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
if (missing.length) console.log(`WARNING missing media (pull assets first): ${missing.join(', ')}`);
if (data.audioInserts?.length) console.log('NOTE audioInserts are not played in the preview (main VO only).');
if (mb > 15) console.log('WARNING over 15 MB: artifact pages are capped at 16 MiB. Shorten or drop background clips, or split the preview.');
