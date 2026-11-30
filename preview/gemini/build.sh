#!/bin/bash
# Builds the Gemini preview page: esbuild bundle + VO + every referenced image inlined as data URIs.
# Output: $1 (default out/gemini-preview.html). Publish it as an Artifact.
set -euo pipefail
cd "$(dirname "$0")/../.."
OUT="${1:-out/gemini-preview.html}"; TMP=$(mktemp -d)
node preview/gemini/esbuild.mjs "$TMP/bundle.js"
ffmpeg -v error -y -i public/audio/gemini.mp3 -af apad=pad_dur=2 -ac 1 -b:a 96k "$TMP/vo.mp3"
python3 - "$TMP" "$OUT" <<'PY'
import base64, json, re, subprocess, sys
tmp, out = sys.argv[1], sys.argv[2]
src = open('src/data/gemini.ts').read()
assets = {}
for p in sorted(set(re.findall(r'"([^"]+\.(?:png|jpe?g|webp|avif))"', src))):
    j = f"{tmp}/{len(assets)}.jpg"
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'public/{p}','-vf',"scale='min(1400,iw)':-2",'-q:v','4',j], check=True)
    assets[p] = 'data:image/jpeg;base64,' + base64.b64encode(open(j,'rb').read()).decode()
scenes, t = [], 0
for blk in src.split('    // ')[1:]:
    d = int(re.search(r'durationInFrames: (\d+)', blk).group(1))
    name = re.search(r'(?:title|text): "([^"]+)"', blk).group(1)
    scenes.append([round(t/30, 2), name if len(name) < 40 else name[:38] + '…']); t += d
page = open('preview/gemini/page.tpl.html').read()
b = open(tmp + '/bundle.js').read().replace('</script', '<\\/script')
a = base64.b64encode(open(tmp + '/vo.mp3', 'rb').read()).decode()
page = page.replace('__SCENES__', json.dumps(scenes, ensure_ascii=False)).replace('__ASSETS__', json.dumps(assets)).replace('__AUDIO__', a)
open(out, 'w').write(page.replace('__BUNDLE__', b))
PY
ls -la "$OUT"
