// Preview page for the custom ClaudeProjects composition (src/compositions/ClaudeProjects.tsx).
//   node preview/build-claude-projects.mjs   → out/previews/claude-projects-larry.html
// Same approach as build.mjs: Remotion Player driven by a plain <audio> clock. The VO is pre-padded with the
// 3s title card so audio.currentTime × 30 = composition frame. Screenshots are inlined via CLAUDE_PROJECTS_SHOTS.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = process.cwd();
const out = path.resolve('out/previews/claude-projects-larry.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-preview-'));
const FPS = 30, TITLE_S = 3, DURATION_S = 265.5;
const D = Math.round(TITLE_S * FPS + Math.ceil(DURATION_S * FPS));
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

const shots = {};
for (const n of ['00-sidebar', '00-new-project', '01-project', '02-instructions', '03-files', '05-share', '06a-project-scheduled', '06b-schedule-3pm']) {
  ff('-i', `public/claude-projects-larry/images/${n}.png`, '-q:v', '3', `${tmp}/${n}.jpg`);
  shots[n] = 'data:image/jpeg;base64,' + fs.readFileSync(`${tmp}/${n}.jpg`).toString('base64');
}
ff('-i', 'public/audio/claude-projects-larry.mp3', '-af', `adelay=${TITLE_S * 1000}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '128k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { ClaudeProjects } from ${JSON.stringify(path.resolve('src/compositions/ClaudeProjects'))};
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
  return <Player ref={ref} component={ClaudeProjects} inputProps={{ audioSrc: 'none' }}
    durationInFrames={D} fps={FPS} compositionWidth={1920} compositionHeight={1080}
    style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim }); } }],
});

const SCENES = [
  [0, 'Title'], [0, 'A home for recurring work'], [13.12, 'Instructions, files, memory'], [30.96, "Let's build Larry"],
  [38.22, 'Projects in the sidebar'], [40.6, 'New project setup'], [72.94, 'Project page'],
  [77.0, 'The CODO prompt'], [92.0, 'The weekly input'], [104.06, 'Files → Add'], [117.31, 'A previous update'],
  [126.24, 'Test it'], [138.29, 'Check the draft'], [145.65, 'Which files did you use?'], [155.15, 'Next week'],
  [162.27, 'Share with colleagues'], [167.73, 'Share dialog'], [172.34, 'View or edit'], [186.59, 'Scheduled tasks'],
  [194.67, 'Scheduled → Add'], [197.5, 'New scheduled task'], [222.38, 'A draft every Friday'], [230.59, 'Tips'], [259.05, 'Closing'],
].map(([s, l], i) => [i === 0 ? 0 : s + TITLE_S, l]);
const secs = D / FPS;
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', 'Claude Projects · Video Preview').replace('<h1>Gemini</h1>', '<h1>Claude Projects: Larry</h1>')
  .replace('28 scenes · 4:15 · 1920×1080', `${SCENES.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('window.GEM_ASSETS = __ASSETS__;', () => `window.LWAI_ASSETS = {}; window.CLAUDE_PROJECTS_SHOTS = ${JSON.stringify(shots)};`)
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(SCENES))
  .replace('</title>', '</title>\n<meta name="claude:search" content="A video preview player for a Lead with AI course video on Claude Projects. Press play to watch the animated walkthrough with its voiceover, or jump to any of the listed scenes. A 16:9 player with a seek bar and a grid of scene buttons.">');
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Preview: ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1048576).toFixed(1)} MB, ${fmt(secs)})`);
