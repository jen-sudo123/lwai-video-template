#!/bin/bash
# Preflight for making a video: checks tools, deps, Google Drive access and does a test render.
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

# Google Drive (media lives there): needs rclone, the gdrive remote (cloud-setup.sh writes it) and YOUR OWN token.
if ! command -v rclone >/dev/null; then miss "rclone not installed (run: bash scripts/cloud-setup.sh)"
elif [ -z "${RCLONE_CONFIG_GDRIVE_TOKEN:-}" ]; then miss "Google Drive: RCLONE_CONFIG_GDRIVE_TOKEN not set (see ONBOARDING.md, 'Google Drive access')"
elif ! rclone listremotes 2>/dev/null | grep -q '^gdrive:'; then miss "Google Drive: gdrive remote missing (run: bash scripts/cloud-setup.sh)"
elif rclone lsd gdrive: --max-depth 1 >/dev/null 2>/tmp/lwai-setup-drive.log; then pass "Google Drive: media folder reachable"
else miss "Google Drive: token set but the media folder can't be read (folder not shared with this Google account, or token expired). See /tmp/lwai-setup-drive.log"; fi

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
