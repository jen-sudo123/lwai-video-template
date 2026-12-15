// Builds a self-contained preview page for a CUSTOM composition (src/compositions/*.tsx), to publish as a
// Claude artifact. Companion to build.mjs (data-file videos); same page template and <audio> clock.
//   node preview/build-composition.mjs <Name> --title "<Video Title>" [--out out/previews/x.html]
//   e.g. node preview/build-composition.mjs ChatGPTImagesDeck --title "ChatGPT Images for Your Deck"
// Conventions the composition must follow (see ChatGPTImagesDeck.tsx / ClaudeSkills.tsx):
//   - exports <Name> taking { audioSrc?: string } ('none' = no <Audio>, the page plays the VO)
//   - exports <SNAKE>_DURATION_S and <SNAKE>_TITLE_FRAMES (VO starts after the title card)
//   - plays staticFile('audio/<file>.mp3') and loads its media with staticFile('<path under public/>')
//   - a header comment table "//  #  scene  start  …" gives the scene list
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const args = process.argv.slice(2);
const name = args[0];
const opt = (k) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : undefined; };
if (!name) { console.error('usage: node preview/build-composition.mjs <Name> --title "<Title>" [--out file.html]'); process.exit(1); }
const ROOT = process.cwd();
const srcFile = path.resolve(`src/compositions/${name}.tsx`);
const src = fs.readFileSync(srcFile, 'utf8');
const slug = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').toLowerCase();
const out = path.resolve(opt('--out') || `out/previews/${slug}.html`);
const title = opt('--title') || name;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-cpreview-'));
const FPS = 30;

// 1. Duration constants, read from the source (export const X_DURATION_S = 232.6; X_TITLE_FRAMES = 90).
const durS = parseFloat(src.match(/export const \w+_DURATION_S\s*=\s*([\d.]+)/)[1]);
const titleFrames = parseInt(src.match(/export const \w+_TITLE_FRAMES\s*=\s*(\d+)/)?.[1] ?? '0', 10);
const frames = titleFrames + Math.ceil(durS * FPS);
const secs = frames / FPS;

// 2. Media: every staticFile path the source names, plus any file under a staticFile`…/${}` folder prefix.
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const refs = new Set();
for (const m of src.matchAll(/['"`]([\w\-./]+\.(?:png|jpe?g|webp|gif|svg|mp4|mp3))['"`]/g)) refs.add(m[1]);
const prefix = src.match(/staticFile\(`([\w\-./]+)\/\$\{/);
const files = [];
for (const r of refs) {
  const direct = path.join(ROOT, 'public', r);
  if (fs.existsSync(direct)) { files.push(r); continue; }
  if (prefix && fs.existsSync(path.join(ROOT, 'public', prefix[1], r))) files.push(`${prefix[1]}/${r}`);
}
// templated names like derived/gif-${i}.png
if (prefix) {
  for (const m of src.matchAll(/img\(`([\w\-./]+)\$\{\w+\}([\w\-.]+)`\)/g)) {
    const dir = path.join(ROOT, 'public', prefix[1], path.dirname(m[1]));
    for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
      if (f.startsWith(path.basename(m[1])) && f.endsWith(m[2])) files.push(`${prefix[1]}/${path.dirname(m[1])}/${f}`);
    }
  }
}
const audioRel = src.match(/staticFile\('(audio\/[\w\-.]+\.mp3)'\)/)?.[1];
const assets = {}; let i = 0;
for (const p of new Set(files)) {
  if (p === audioRel) continue;
  const s = path.join(ROOT, 'public', p); const o = `${tmp}/${i++}`;
  if (/\.(png|jpe?g|webp|gif)$/i.test(p)) {
    // keep PNG for small frames (sharp text), JPEG for screenshots
    ff('-i', s, '-vf', "scale='min(1400,iw)':-2", '-q:v', '3', `${o}.jpg`);
    assets[p] = 'data:image/jpeg;base64,' + fs.readFileSync(`${o}.jpg`).toString('base64');
  } else if (p.endsWith('.svg')) assets[p] = 'data:image/svg+xml;base64,' + fs.readFileSync(s).toString('base64');
}

// 3. VO, delayed by the title card so audio.currentTime == composition time.
let hasVo = false;
if (audioRel && fs.existsSync(path.join(ROOT, 'public', audioRel))) {
  const ms = Math.round((titleFrames / FPS) * 1000);
  ff('-i', path.join(ROOT, 'public', audioRel), '-af', `adelay=${ms}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
  hasVo = true;
} else {
  ff('-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', String(secs + 1), '-b:a', '32k', `${tmp}/vo.mp3`);
}
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

// 4. Player bundle ('remotion' -> staticFile shim).
const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { ${name} as C } from ${JSON.stringify(srcFile)};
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
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => (a.importer === shim ? undefined : { path: shim })); } }],
});

// 5. Scene list from the header comment table ("// 12  Label   106.30  …"), offset by the title card.
const off = titleFrames / FPS;
const scenes = [[0, 'Title card']];
for (const m of src.matchAll(/^\/\/\s{1,3}(\d+)\s+(.+?)\s{2,}([\d.]+)\s/gm)) {
  const label = m[2].trim();
  scenes.push([Math.round((off + parseFloat(m[3])) * 100) / 100, label.length < 40 ? label : label.slice(0, 38) + '…']);
}

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', `${title} · Video Preview`).replace('<h1>Gemini</h1>', `<h1>${title}</h1>`)
  .replace('28 scenes · 4:15 · 1920×1080', `${scenes.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('with the eleven_v4 voiceover (Daan, 1 take)', hasVo ? 'with the voiceover' : '(no voiceover yet: plays silently)')
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace(/(<title>[^<]*<\/title>)/, `$1\n<meta name="claude:search" content="Video preview of a Lead with AI course video: ${title}. A Remotion player with the voiceover, a seek bar and a clickable scene list. Animated screenshot walkthrough and concept scenes.">`)
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(scenes)).replace('__ASSETS__', JSON.stringify(assets));
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
const mb = (fs.statSync(out).size / 1048576).toFixed(1);
console.log(`Preview: ${path.relative(ROOT, out)} (${mb} MB, ${Object.keys(assets).length} images, ${scenes.length} scenes, ${fmt(secs)})`);
if (mb > 15) console.log('WARNING over 15 MB: artifact pages are capped at 16 MiB.');
