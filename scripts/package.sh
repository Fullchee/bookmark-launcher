#!/usr/bin/env bash
# Builds the ZIP to upload to the Chrome Web Store, holding only the files Chrome loads.
set -euo pipefail

cd "$(dirname "$0")/.."
version=$(node -p "require('./manifest.json').version")
output="dist/bookmark-launcher-v${version}.zip"

mkdir -p dist
rm -f "$output"
zip -qr "$output" manifest.json background.js popup.html popup.css popup.js options.html options.css options.js lib icons -x '*.DS_Store'
echo "$output"
