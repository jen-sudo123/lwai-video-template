// Builds a self-contained preview page for a CUSTOM composition (src/compositions/*), to publish as a Claude artifact.
// Same page and <audio> clock as build.mjs; the VO is pre-padded by the title card so frame = audio time × fps.
//   node preview/build-comp.mjs --module src/compositions/AdvancedModelsIntro.tsx --export AdvancedModelsIntro \
//     --seconds 130 --title-frames 90 --audio audio/advanced-models-intro.mp3 --title "Advanced Models Intro" \
//     --scenes "0:Title|3:Quick asks|13.44:Strategy memo" [--out out/previews/x.html]
// Scene times in --scenes are composition seconds (title card included). The composition must accept
// audioSrc="none" to drop its own <Audio>.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
for (const k of ['module', 'export', 'seconds', 'title-frames', 'audio', 'title']) {
  if (!args[k]) { console.error(`missing --${k}`); process.exit(1); }
}
const ROOT = process.cwd();
const FPS = 30;
const titleFrames = Number(args['title-frames']);
const frames = titleFrames + Math.ceil(Number(args.seconds) * FPS);
const secs = frames / FPS;
const slug = args.export.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
const out = path.resolve(args.out || `out/previews/${slug}.html`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

// VO, delayed by the title card so audio.currentTime maps straight to the composition frame.
const vo = path.join(ROOT, 'public', args.audio);
const delayMs = Math.round((titleFrames / FPS) * 1000);
if (fs.existsSync(vo)) ff('-i', vo, '-af', `adelay=${delayMs}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
else ff('-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', String(secs + 1), '-b:a', '32k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { ${args.export} as Comp } from ${JSON.stringify(path.resolve(args.module))};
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

const scenes = (args.scenes || '0:' + args.title).split('|').map((s) => {
  const i = s.indexOf(':');
  return [Number(s.slice(0, i)), s.slice(i + 1)];
});
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', `${args.title} · Video Preview`).replace('<h1>Gemini</h1>', `<h1>${args.title}</h1>`)
  .replace('28 scenes · 4:15 · 1920×1080', `${scenes.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(scenes)).replace('__ASSETS__', '{}');
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Preview: ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1048576).toFixed(1)} MB, ${scenes.length} scenes, ${fmt(secs)})`);
