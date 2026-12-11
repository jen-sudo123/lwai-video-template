// Builds a self-contained preview page for a CUSTOM composition (src/compositions/*), to publish as a Claude artifact.
//   node preview/build-composition.mjs <ComponentFile> <Prefix> <audio in public/> <Title> [out.html]
//   e.g. node preview/build-composition.mjs DesigningWorkflow DESIGNING_WORKFLOW audio/day4-designing-the-workflow.mp3 "Designing the workflow"
// The module must export <Component> (taking { audioSrc }), <PREFIX>_DURATION_S, <PREFIX>_TITLE_FRAMES and
// optionally <PREFIX>_SCENES ([VO seconds, label][]). Same page and <audio> clock as preview/build.mjs; the VO is
// pre-padded with the title card's length so audio.currentTime maps 1:1 to the composition frame.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const [comp, prefix, audioRel, title, outArg] = process.argv.slice(2);
if (!comp || !prefix || !audioRel || !title) { console.error('usage: node preview/build-composition.mjs <Component> <PREFIX> <audio> <Title> [out.html]'); process.exit(1); }
const ROOT = process.cwd();
const modFile = path.resolve(`src/compositions/${comp}.tsx`);
const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const out = path.resolve(outArg || `out/previews/${slug}.html`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const FPS = 30;

// 1. Read the timing exports from the source (numbers and the [seconds, 'label'] scene list).
const srcTxt = fs.readFileSync(modFile, 'utf8');
const num = (k) => { const m = srcTxt.match(new RegExp(`export const ${k}\\s*=\\s*([\\d.]+)`)); return m ? Number(m[1]) : undefined; };
const durS = num(`${prefix}_DURATION_S`), titleFrames = num(`${prefix}_TITLE_FRAMES`) ?? 0;
const block = srcTxt.match(new RegExp(`export const ${prefix}_SCENES[^=]*=\\s*\\[([\\s\\S]*?)\\n\\];`));
const sceneList = block ? [...block[1].matchAll(/\[\s*([\d.]+)\s*,\s*'([^']*)'\s*\]/g)].map((m) => [Number(m[1]), m[2]]) : [];
if (!durS) { console.error(`Missing export ${prefix}_DURATION_S`); process.exit(1); }
const frames = titleFrames + Math.ceil(durS * FPS);
const titleS = titleFrames / FPS;

// 2. VO: pad the front with the title card, then 2s at the end.
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const src = path.join(ROOT, 'public', audioRel);
if (!fs.existsSync(src)) { console.error(`Missing ${audioRel} (pull assets first)`); process.exit(1); }
const ms = Math.round(titleS * 1000);
ff('-i', src, '-af', `adelay=${ms}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

// 3. Bundle the Player entry.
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
  return <Player ref={ref} component={C} inputProps={{ audioSrc: 'none' }} durationInFrames={D} fps={FPS}
    compositionWidth={1920} compositionHeight={1080} style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => (a.importer === shim ? undefined : { path: shim })); } }],
});

// 4. Fill the page template.
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const scenes = [[0, 'Title'], ...sceneList.map(([s, l]) => [Math.round((s + titleS) * 100) / 100, l])];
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
