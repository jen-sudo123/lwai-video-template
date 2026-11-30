// Bundles entry.tsx with bare 'remotion' imports redirected to remotion-shim.ts (subpaths untouched).
import * as esbuild from 'esbuild';
import path from 'path';
const shim = path.resolve('preview/gemini/remotion-shim.ts');
await esbuild.build({
  entryPoints: ['preview/gemini/entry.tsx'], bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: process.argv[2],
  plugins: [{ name: 'remotion-shim', setup(b) {
    b.onResolve({ filter: /^remotion$/ }, (a) => a.importer === shim ? undefined : { path: shim });
  } }],
});
