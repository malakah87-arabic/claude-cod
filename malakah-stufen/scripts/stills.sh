#!/usr/bin/env bash
# Rendert Standbilder: scripts/stills.sh name:sekunde [name:sekunde ...]
set -e
cd "$(dirname "$0")/.."
mkdir -p out/stills
for spec in "$@"; do
  name=${spec%%:*}; sec=${spec##*:}
  frame=$(python3 -c "print(round($sec*30))")
  npx remotion still src/index.ts StufenDesFreundes "out/stills/$name.png" --frame=$frame \
    --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell \
    --gl=swangle --log=error
done
