// Preview page for the custom CopilotFileUpload composition (see CLAUDE.md "Previews").
//   node preview/build-copilot-file-upload.mjs  →  out/previews/copilot-file-upload.html
// Same approach as build.mjs: Remotion Player driven by a plain <audio> clock, media inlined as data URIs.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = process.cwd();
const FPS = 30, TITLE = 90, BODY_S = 148.4;
const D = TITLE + Math.ceil(BODY_S * FPS);
const out = path.resolve('out/previews/copilot-file-upload.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

const media = ['copilot-file-upload/images/handwritten-notes.jpg', 'copilot-file-upload/images/plus-menu.png', 'copilot-file-upload/images/plus-menu-closed.png'];
const assets = {};
media.forEach((p, i) => {
  const src = path.join(ROOT, 'public', p);
  if (p.endsWith('.png')) assets[p] = 'data:image/png;base64,' + fs.readFileSync(src).toString('base64');
  else { ff('-i', src, '-vf', "scale='min(1400,iw)':-2", '-q:v', '4', `${tmp}/${i}.jpg`); assets[p] = 'data:image/jpeg;base64,' + fs.readFileSync(`${tmp}/${i}.jpg`).toString('base64'); }
});
// VO delayed by the 3s title card so the <audio> clock is the composition clock
ff('-i', path.join(ROOT, 'public/audio/copilot-file-upload.mp3'), '-af', `adelay=${(TITLE / FPS) * 1000}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '160k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { CopilotFileUpload } from ${JSON.stringify(path.resolve('src/compositions/CopilotFileUpload'))};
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
  return <Player ref={ref} component={CopilotFileUpload} inputProps={{ audioSrc: 'none' }}
    durationInFrames={D} fps={FPS} compositionWidth={1920} compositionHeight={1080}
    style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim }); } }],
});

const T0 = TITLE / FPS;
const scenes = [
  [0, 'Title'], [T0 + 0, 'Work with what you have'], [T0 + 16.9, 'The task'], [T0 + 28.4, 'Upload on desktop'],
  [T0 + 45.0, 'Upload on phone'], [T0 + 65.9, 'Ask for a transcription'], [T0 + 83.4, 'Compare with the original'],
  [T0 + 100.0, 'Build on the ideas'], [T0 + 112.4, 'Add the current matrix'], [T0 + 122.2, 'What you can upload'],
  [T0 + 136.3, 'Check before relying on it'],
].map(([t, l]) => [Math.round(t * 100) / 100, l]);
const secs = D / FPS;
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const title = 'Prompting with Artifacts in Copilot';
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', `${title} · Video Preview`).replace('<h1>Gemini</h1>', `<h1>${title}</h1>`)
  .replace('28 scenes · 4:15 · 1920×1080', `${scenes.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('with the eleven_v4 voiceover (Daan, 1 take)', 'with the eleven_v4 voiceover (Daan, 1 take). Copilot replies, file dialog and phone screens are mock-ups')
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace('</title>', '</title>\n<meta name="claude:search" content="A video preview player for a short training video on uploading handwritten notes and files to Microsoft Copilot. Press play to watch the animated walkthrough with voiceover, or jump to a scene from the list below the player. Clean white video frame with green accents and a scene index.">')
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(scenes)).replace('__ASSETS__', JSON.stringify(assets));
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Preview: ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1048576).toFixed(1)} MB, ${scenes.length} scenes, ${fmt(secs)})`);
