// Builds a self-contained gallery page of stills (e.g. style frames for creative directions), to publish as a Claude artifact.
//   node preview/build-gallery.mjs --title "X · Style directions" --out out/previews/x-directions.html "Group|path.png" "Group|path2.png" …
// Stills are grouped by the text before "|" (one row per direction), in the order given. Images are inlined as JPEG.
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf(`--${k}`); if (i < 0) return undefined; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const title = opt('title') || 'Style directions';
const out = path.resolve(opt('out') || 'out/previews/gallery.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwai-gallery-'));
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const groups = new Map();
argv.forEach((a, i) => {
  const [g, p] = a.includes('|') ? a.split('|') : ['Frames', a];
  const o = `${tmp}/${i}.jpg`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', p, '-vf', "scale='min(1600,iw)':-2", '-q:v', '3', o]);
  if (!groups.has(g)) groups.set(g, []);
  groups.get(g).push(`data:image/jpeg;base64,${fs.readFileSync(o).toString('base64')}`);
});
const sections = [...groups].map(([g, imgs]) => `<section><h2>${esc(g)}</h2><div class="row">${imgs.map((src, i) => `<figure><img src="${src}" alt="${esc(g)} frame ${i + 1}"><figcaption>Frame ${i + 1}</figcaption></figure>`).join('')}</div></section>`).join('');
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="claude:search" content="${esc(title)}. A gallery of style frames for a Lead with AI video, one row per creative direction, to compare and pick a direction before the video is built.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Serif:wght@400&family=Public+Sans:wght@400;600&display=swap" rel="stylesheet">
<style>:root{color-scheme:light dark;--bg:light-dark(#f6f6f3,#141513);--card:light-dark(#fff,#1d1f1b);--ink:light-dark(#111,#eee);--muted:light-dark(#6b6b6b,#a5a5a0);--line:light-dark(#e4e4e4,#33352f)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 'Public Sans',system-ui,sans-serif}
main{max-width:1240px;margin:0 auto;padding:40px 20px 80px}h1{font:400 clamp(32px,5vw,48px)/1.05 'IBM Plex Serif',Georgia,serif;letter-spacing:-.03em;margin:0 0 8px}
p{color:var(--muted);margin:0 0 32px}h2{font:400 28px/1.2 'IBM Plex Serif',Georgia,serif;margin:36px 0 14px}
.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:14px}figure{margin:0;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}
img{display:block;width:100%;height:auto}figcaption{font-size:13px;color:var(--muted);padding:8px 12px}</style></head>
<body><main><h1>${esc(title)}</h1><p>Each row is one direction. Pick one, or mix parts of several.</p>${sections}</main></body></html>`;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Gallery: ${path.relative(process.cwd(), out)} (${(fs.statSync(out).size / 1048576).toFixed(1)} MB, ${groups.size} groups)`);
