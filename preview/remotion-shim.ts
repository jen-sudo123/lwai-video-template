// esbuild alias target for 'remotion' in preview bundles: staticFile() resolves to inlined data URIs
// (artifact pages can't load sibling files). Everything else is the real Remotion module.
// @ts-ignore
export * from 'remotion';
const ASSETS: Record<string, string> = (window as any).LWAI_ASSETS || {};
export const staticFile = (p: string) => ASSETS[p.replace(/^\//, '')] ?? p;
