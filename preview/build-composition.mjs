// Builds a self-contained preview page for a CUSTOM composition (src/compositions/<Name>.tsx), to publish
// as a Claude artifact. Companion to preview/build.mjs (data-file videos); same page template and clock.
//   node preview/build-composition.mjs <Name> <assets-dir-under-public> <vo-under-public> [out.html]
//   e.g. node preview/build-composition.mjs HeygenAvatars heygen-avatars audio/heygen-avatars.mp3
// Conventions the composition file must follow (see HeygenAvatars.tsx / ClaudeSkills.tsx):
//   export const <Name>: React.FC<{ audioSrc?: string }>       (audioSrc 'none' = no <Audio>)
//   export const <NAME>_DURATION_S, <NAME>_TITLE_FRAMES          (VO starts after the title card)
//   export const <NAME>_SCENES: [startSeconds, label][]           (optional; VO seconds)
// Images under public/<assets-dir> are inlined (JPEG, max 1400px) and resolved through the staticFile shim.
// The VO is pre-padded with the title card's length so the page's <audio> clock = composition time.
import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const [name, assetsDir, voPath, outArg] = process.argv.slice(2);
if (!name || !assetsDir) { console.error('usage: node preview/build-composition.mjs <Name> <assets-dir> <vo> [out.html]'); process.exit(1); }
const ROOT = process.cwd();
const FPS = 30;
const SNAKE = name.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase();
const compFile = path.resolve(`src/compositions/${name}.tsx`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-cpreview-'));
const out = path.resolve(outArg || `out/previews/${name}.html`);
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

// 1. Read the constants from the source (plain literals, so no bundling needed).
const src = fs.readFileSync(compFile, 'utf8');
const num = (k) => { const m = src.match(new RegExp(`export const ${k}\\s*=\\s*([0-9.]+)`)); return m ? Number(m[1]) : undefined; };
const scnSrc = src.match(new RegExp(`export const ${SNAKE}_SCENES[^=]*=\\s*(\\[[\\s\\S]*?\\]);`));
const mod = { [`${SNAKE}_DURATION_S`]: num(`${SNAKE}_DURATION_S`), [`${SNAKE}_TITLE_FRAMES`]: num(`${SNAKE}_TITLE_FRAMES`), [`${SNAKE}_SCENES`]: scnSrc ? Function(`return ${scnSrc[1]}`)() : [] };
const DUR = mod[`${SNAKE}_DURATION_S`], TITLE = mod[`${SNAKE}_TITLE_FRAMES`] ?? 0, SCN = mod[`${SNAKE}_SCENES`] ?? [];
if (!DUR) { console.error(`Missing export ${SNAKE}_DURATION_S in ${compFile}`); process.exit(1); }
const frames = TITLE + Math.ceil(DUR * FPS);
const secs = frames / FPS;
const off = TITLE / FPS;

// 2. Inline images.
const assets = {};
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
  const p = path.join(d, e.name);
  if (e.isDirectory()) return walk(p);
  if (!/\.(png|jpe?g|webp)$/i.test(e.name)) return;
  const rel = path.relative(path.join(ROOT, 'public'), p).split(path.sep).join('/');
  const o = `${tmp}/${Object.keys(assets).length}.jpg`;
  ff('-i', p, '-vf', "scale='min(1400,iw)':-2", '-q:v', '4', o);
  assets[rel] = 'data:image/jpeg;base64,' + fs.readFileSync(o).toString('base64');
});
walk(path.join(ROOT, 'public', assetsDir));

// 3. VO, padded by the title card.
const vo = voPath && path.join(ROOT, 'public', voPath);
if (vo && fs.existsSync(vo)) ff('-i', vo, '-af', `adelay=${Math.round(off * 1000)}:all=1,apad=pad_dur=2`, '-ac', '1', '-b:a', '128k', `${tmp}/vo.mp3`);
else ff('-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', String(secs + 1), '-b:a', '32k', `${tmp}/vo.mp3`);
const audio = fs.readFileSync(`${tmp}/vo.mp3`).toString('base64');

// 4. Bundle the Player entry ('remotion' redirected to the staticFile shim).
const shim = path.resolve('preview/remotion-shim.ts');
const entry = `
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { ${name} as Comp } from ${JSON.stringify(compFile)};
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
  return <Player ref={ref} component={Comp} inputProps={{ audioSrc: 'none' }} durationInFrames={D} fps={FPS}
    compositionWidth={1920} compositionHeight={1080} style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />;
};
createRoot(document.getElementById('player')).render(<App />);`;
await esbuild.build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: ROOT }, bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: `${tmp}/bundle.js`, logLevel: 'error',
  plugins: [{ name: 'remotion-shim', setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim }); } }],
});

// 5. Fill the page template.
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const scenes = [[0, 'Title'], ...SCN.map(([s, l]) => [Math.round((s + off) * 100) / 100, l])];
const title = process.env.TITLE || name.replace(/([a-z0-9])([A-Z])/g, '$1 $2'); // TITLE="HeyGen Avatars" to override
let page = fs.readFileSync('preview/page.tpl.html', 'utf8')
  .replaceAll('Gemini Video Preview', `${title} · Video Preview`).replace('<h1>Gemini</h1>', `<h1>${title}</h1>`)
  .replace('28 scenes · 4:15 · 1920×1080', `${scenes.length} scenes · ${fmt(secs)} · 1920×1080`)
  .replace('max="255"', `max="${secs}"`).replace('0:00 / 4:15', `0:00 / ${fmt(secs)}`).replace('a.duration || 255', `a.duration || ${secs}`)
  .replace('with the eleven_v4 voiceover (Daan, 1 take)', vo && fs.existsSync(vo) ? 'with the voiceover' : '(no voiceover yet: plays silently)')
  .replace('window.GEM_ASSETS', 'window.LWAI_ASSETS')
  .replace('</title>', `</title>\n<meta name="claude:search" content="Video preview of the ${title} lesson: a playable 1920x1080 animation with voiceover, a seek bar and a clickable scene list. Lead with AI course video draft, not the final render.">`)
  .replace('__AUDIO__"', () => audio + '"')
  .replace('__SCENES__', JSON.stringify(scenes)).replace('__ASSETS__', JSON.stringify(assets));
page = page.replace('__BUNDLE__', () => fs.readFileSync(`${tmp}/bundle.js`, 'utf8').replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
fs.rmSync(tmp, { recursive: true, force: true });
const mb = (fs.statSync(out).size / 1048576).toFixed(1);
console.log(`Preview: ${path.relative(ROOT, out)} (${mb} MB, ${scenes.length} scenes, ${fmt(secs)})`);
if (mb > 15) console.log('WARNING over 15 MB: artifact pages are capped at 16 MiB.');
