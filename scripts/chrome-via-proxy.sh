#!/bin/bash
# Cloud sessions only: Remotion launches Chrome with --no-proxy-server, which bypasses the session's
# HTTPS proxy, so Google Fonts fail with ERR_CERT_AUTHORITY_INVALID. This wrapper drops those flags and
# routes Chrome through $HTTPS_PROXY instead (TLS verification stays on).
#   npx remotion still src/index.ts <Comp> out/stills/x.png --frame=N --browser-executable=scripts/chrome-via-proxy.sh
#   npx remotion render src/index.ts <Comp> out/x.mp4 --browser-executable=scripts/chrome-via-proxy.sh --timeout=120000
#   (Node API: browserExecutable: 'scripts/chrome-via-proxy.sh' for selectComposition/renderStill/renderMedia.)
# Chrome: $LWAI_CHROME, else the pre-installed Playwright headless shell (any version), else Remotion's own download.
CHROME="${LWAI_CHROME:-}"
if [ -z "$CHROME" ]; then
  for c in /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell \
           "$(dirname "$0")/../node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell"; do
    if [ -x "$c" ]; then CHROME="$c"; break; fi
  done
fi
if [ -z "$CHROME" ]; then
  echo "chrome-via-proxy.sh: no headless Chrome found (set LWAI_CHROME or run: npx remotion browser ensure)" >&2
  exit 1
fi
args=()
for a in "$@"; do
  case "$a" in --no-proxy-server|--proxy-server=*|--proxy-bypass-list=*) ;; *) args+=("$a") ;; esac
done
if [ -n "${HTTPS_PROXY:-}" ]; then
  exec "$CHROME" --proxy-server="$HTTPS_PROXY" --proxy-bypass-list="localhost;127.0.0.1" "${args[@]}"
fi
exec "$CHROME" "${args[@]}"
