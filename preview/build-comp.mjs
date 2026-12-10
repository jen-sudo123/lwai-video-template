// Builds a self-contained preview page for a CUSTOM composition (src/compositions/*), to publish as a Claude artifact.
// Same page and <audio> clock as preview/build.mjs; the player renders the composition with audioSrc="none".
//
//   node preview/build-comp.mjs <file.tsx> <ComponentExport> --frames <N> --audio <public-relative.mp3>
//        [--vo-offset <frames>] [--scenes <EXPORT_NAME>] [--title "Title"] [--out out/previews/x.html]
//
//   --frames     total composition length in frames (as registered in Root.tsx)
//   --vo-offset  frames before the VO starts (e.g. a title card); the preview audio is padded by that much
//   --scenes     name of an exported `[start_seconds, label][]` array literal in the file (VO seconds); used
//                for the scene index. Read from the source text, so keep it a plain array literal.
//
// staticFile() in the composition resolves through preview/remotion-shim.ts; images it references with
// staticFile('<path>') literals are inlined (JPEG ≤1400px). Fonts load from Google at view time.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const argv = process.argv.slice(2);
const [file, exportName] = argv;
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : d; };
if (!file || !exportName || !opt('frames')) {
  console.error('usage: node preview/build-comp.mjs <file.tsx> <Export> --frames N --audio audio/x.mp3 [--vo-offset F] [--scenes NAME] [--title T] [--out P]');
  process.exit(1);
}
const ROOT = process.cwd();
const FPS = 30;
const D = Number(opt('frames'));
const offset = Number(opt('vo-offset', 0));
const audioRel = opt('audio');
const base = path.basename(file, path.extname(file));
const out = path.resolve(opt('out', `out/previews/${base}.html`));
const title = opt('title', base);
const src = fs.readFileSync(file, 'utf8');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

// 1. Scene index
let scenes = [];
const sName = opt('scenes');
if (sName) {
  const m = src.match(new RegExp(`${sName}[^=]*=\\s*(\\[[\\s\\S]*?\\n\\]);`));
  if (!m) { console.error(`Could not find array literal ${sName} in ${file}`); process.exit(1); }
  scenes = new Function(`return ${m[1]}`)().map(([s, l]) => [Math.round((s + offset / FPS) * 100) / 100, l]);
  if (offset > 0) scenes.unshift([0, 'Title card']);
} else scenes = [[0, base]];

// 2. Images referenced by staticFile('...') literals
const assets = {}; const missing = []; let i = 0;
for (const [, p] of src.matchAll(/staticFile\(\s*['"`]([^'"`$]+\.(?:png|jpe?g|webp|svg))['"`]\s*\)/g)) {
  const abs = path.join(ROOT, 'public', p);
  if (!fs.existsSync(abs)) { missing.push(p); continue; }
  if (p.endsWith('.svg')) { assets[p] = 'data:image/svg+xml;base64,' + fs.readFileSync(abs).toString('base64'); continue; }
  const o = `${tmp}/${i++}.jpg`;
  ff('-i', abs, '-vf', "scale='min(1400,iw)':-2", '-q:v', '4', o);
  assets[p] = 'data:image/jpeg;base64,' + fs.readFileSync(o).toString('base64');
}

// 3. VO, padded by the title offset so audio.currentTime is the composition clock
let hasVo = false;
const voAbs = audioRel && path.join(ROOT, 'public', audioRel);
if (voAbs && fs.existsSync(voAbs)) {
  const ms = Math.round((offset / FPS) * 1000);
  ff('-i', voAbs, '-af', `adelay=${ms}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
  hasVo = true;
} else {
  if (audioRel) missing.push(audioRel);
  ff('-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', String(D / FPS + 1), '-b:a', '32k', `${tmp}/vo.mp3`);
}
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

// 4. Bundle the Player entry
const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { ${exportName} as Comp } from ${JSON.stringify(path.resolve(file))};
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

// 5. Fill the page template
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const secs = D / FPS;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', `${title} · Video Preview`).replace('<h1>Gemini</h1>', `<h1>${title}</h1>`)
  .replace('28 scenes · 4:15 · 1920×1080', `${scenes.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('with the eleven_v4 voiceover (Daan, 1 take)', hasVo ? 'with the voiceover' : '(no voiceover yet: plays silently)')
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace('__AUDIO__"', () => audio + '"')
  .replace('</title>', `</title>\n<meta name="claude:search" content="Video preview player for the Lead with AI lesson ${title.replace(/"/g, '')}. Plays the animated Remotion composition in sync with its voiceover, with a seek bar and a clickable scene list. A review draft before the final render, like a video storyboard or rough cut.">`)
  .replace('__SCENES__', JSON.stringify(scenes)).replace('__ASSETS__', JSON.stringify(assets));
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
const mb = (fs.statSync(out).size / 1048576).toFixed(1);
console.log(`Preview: ${path.relative(ROOT, out)} (${mb} MB, ${scenes.length} scenes, ${fmt(secs)})`);
if (missing.length) console.log(`WARNING missing media (pull assets first): ${missing.join(', ')}`);
if (mb > 15) console.log('WARNING over 15 MB: artifact pages are capped at 16 MiB.');
