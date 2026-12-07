#!/bin/bash
# Preflight for making a video: checks tools, deps and does a test render.
# Needs no media files. Used by the lwai-video-setup skill.
#   bash scripts/setup-check.sh
set -uo pipefail
cd "$(dirname "$0")/.."
ok=0; fail=0
pass() { echo "PASS  $1"; ok=$((ok+1)); }
miss() { echo "FAIL  $1"; fail=$((fail+1)); }

command -v node >/dev/null && pass "node $(node -v)" || miss "node not installed"
command -v ffmpeg >/dev/null && pass "ffmpeg" || miss "ffmpeg not installed (run: bash scripts/cloud-setup.sh)"
[ -x node_modules/.bin/remotion ] && pass "npm packages" || miss "npm packages missing (run: npm ci)"

# ElevenLabs is checked by Claude through the connector (creative_list_voices), not here.

# Test still. In cloud sessions Chrome must go through the session proxy.
BROWSER=()
[ -n "${HTTPS_PROXY:-}" ] && [ -x scripts/chrome-via-proxy.sh ] && BROWSER=(--browser-executable=scripts/chrome-via-proxy.sh)
mkdir -p out/stills
if npx remotion still src/index.ts LwaiVideo out/stills/setup-check.png --frame=45 \
     --props=scripts/setup-check.json "${BROWSER[@]}" >/tmp/lwai-setup-still.log 2>&1; then
  pass "test render: out/stills/setup-check.png"
else
  miss "test render failed, see /tmp/lwai-setup-still.log"
fi

echo; echo "$ok passed, $fail failed"
[ "$fail" -eq 0 ]
