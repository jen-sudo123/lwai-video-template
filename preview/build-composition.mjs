// Builds a self-contained preview page for a CUSTOM composition (src/compositions/<Name>.tsx), to publish as a
// Claude artifact. The data-file counterpart is preview/build.mjs; this one swaps Video/data for the composition.
//   node preview/build-composition.mjs <Name> [audio.mp3] [out.html]     e.g. node preview/build-composition.mjs AiDataAnalysis
//   PREVIEW_TITLE='AI for Data Analysis' overrides the page title (default: from the name).
// The composition module must export:
//   <Name>                         component taking { audioSrc?: string } ('none' = no <Audio>, the page plays the VO)
//   <NAME>_DURATION_S              seconds of body after the title card
//   <NAME>_TITLE_FRAMES            frames of title card before the VO (0 if none)
//   <NAME>_SCENES (optional)       [startSecondsInVo, label][] for the scene index
// The VO defaults to public/audio/<kebab-name>.mp3. It is padded with the title card's length of silence, so
// audio.currentTime is composition time; the player is seeked to it every frame (no drift).
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';

const [name, audioArg, outArg] = process.argv.slice(2);
if (!name) { console.error('usage: node preview/build-composition.mjs <Name> [audio.mp3] [out.html]'); process.exit(1); }
const ROOT = process.cwd();
const kebab = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const CONST = name.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase();
const modPath = path.resolve(`src/compositions/${name}.tsx`);
const audioPath = path.resolve(audioArg || `public/audio/${kebab}.mp3`);
const out = path.resolve(outArg || `out/previews/${kebab}.html`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const FPS = 30;

// 1. Read the composition's constants in node (fonts stubbed out).
const stubFonts = { name: 'stub-fonts', setup(b) {
  b.onResolve({ filter: /^@remotion\/google-fonts\// }, (a) => ({ path: a.path, namespace: 'stub' }));
  b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const loadFont = () => ({});', loader: 'js' }));
} };
await esbuild.build({ entryPoints: [modPath], bundle: true, platform: 'node', format: 'cjs', outfile: `${tmp}/meta.cjs`, logLevel: 'error', plugins: [stubFonts], jsx: 'automatic' });
const meta = createRequire(import.meta.url)(`${tmp}/meta.cjs`);
const bodyS = meta[`${CONST}_DURATION_S`];
const titleFrames = meta[`${CONST}_TITLE_FRAMES`] ?? 0;
if (!meta[name] || typeof bodyS !== 'number') { console.error(`${modPath} must export ${name} and ${CONST}_DURATION_S`); process.exit(1); }
const frames = titleFrames + Math.ceil(bodyS * FPS);
const offset = titleFrames / FPS;
const scenes = [[0, 'Title card'], ...(meta[`${CONST}_SCENES`] || []).map(([s, l]) => [Math.round((s + offset) * 100) / 100, l])];

// 2. VO: pad the title card's length of silence in front.
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
let hasVo = fs.existsSync(audioPath);
if (hasVo) ff('-i', audioPath, '-af', `adelay=${Math.round(offset * 1000)}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
else ff('-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', String(frames / FPS + 1), '-b:a', '32k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

// 3. Bundle the Player entry ('remotion' redirected to the staticFile shim).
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

// 4. Fill the page template (shared with build.mjs).
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const secs = frames / FPS;
const title = process.env.PREVIEW_TITLE || kebab.split('-').map((w) => (w === 'ai' ? 'AI' : w[0].toUpperCase() + w.slice(1))).join(' ').replace(/ For /g, ' for ');
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', `${title} · Video Preview`).replace('<h1>Gemini</h1>', `<h1>${title}</h1>`)
  .replace('28 scenes · 4:15 · 1920×1080', `${scenes.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('with the eleven_v4 voiceover (Daan, 1 take)', hasVo ? 'with the voiceover' : '(no voiceover yet: plays silently)')
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(scenes)).replace('__ASSETS__', '{}');
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
const mb = (fs.statSync(out).size / 1048576).toFixed(1);
console.log(`Preview: ${path.relative(ROOT, out)} (${mb} MB, ${scenes.length} scenes, ${fmt(secs)})`);
if (!hasVo) console.log(`WARNING no VO at ${path.relative(ROOT, audioPath)}: the preview plays silently.`);
if (mb > 15) console.log('WARNING over 15 MB: artifact pages are capped at 16 MiB.');
