#!/usr/bin/env bash
# Walks you through loading this extension in Chrome.
set -euo pipefail

if [[ -t 1 ]] && (($(tput colors 2>/dev/null || echo 0) >= 8)); then
  BOLD=$(tput bold) DIM=$(tput dim) RESET=$(tput sgr0)
  BLUE=$(tput setaf 4) GREEN=$(tput setaf 2) YELLOW=$(tput setaf 3)
else
  BOLD="" DIM="" RESET="" BLUE="" GREEN="" YELLOW=""
fi

heading() { printf '\n%s%s▸ %s%s\n' "${BOLD}" "${BLUE}" "$1" "${RESET}"; }
say() { printf '  %s\n' "$1"; }
step() { printf '  %s•%s %s\n' "${BLUE}" "${RESET}" "$1"; }
note() { printf '  %s%s%s\n' "${DIM}" "$1" "${RESET}"; }
warn() { printf '  %s⚠ %s%s\n' "${YELLOW}" "$1" "${RESET}"; }
pause() {
  printf '  %s%s%s ' "${DIM}" "$1" "${RESET}"
  read -r _ || true
}

# chrome:// URLs have no system handler, so `open URL` can't reach them: ask Chrome directly.
open_chrome() {
  {
    if [[ "$(uname)" == "Darwin" ]]; then
      open -a "Google Chrome" "$1"
    elif command -v google-chrome >/dev/null 2>&1; then
      google-chrome "$1" &
    else false; fi
  } >/dev/null 2>&1 || warn "couldn't open Chrome, so paste this in the address bar: $1"
}

copy_to_clipboard() {
  if command -v pbcopy >/dev/null 2>&1; then
    printf '%s' "$1" | pbcopy
  elif command -v wl-copy >/dev/null 2>&1; then
    printf '%s' "$1" | wl-copy
  elif command -v xclip >/dev/null 2>&1; then
    printf '%s' "$1" | xclip -selection clipboard
  else
    return 1
  fi
}

EXTENSION_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)

heading "Load Bookmark Launcher in Chrome"
if copy_to_clipboard "${EXTENSION_DIR}"; then
  printf '  %s✓ copied to clipboard:%s %s\n' "${GREEN}" "${RESET}" "${EXTENSION_DIR}"
else
  say "Copy this path: ${BOLD}${EXTENSION_DIR}${RESET}"
fi
open_chrome "chrome://extensions"
step "Turn on Developer mode (top right)."
step "Click Load unpacked (top left)."
if [[ "$(uname)" == "Darwin" ]]; then
  step "Press Cmd+Shift+G, paste the path, press Enter, then click Select."
  shortcut="Cmd+Shift+K"
else
  step "Press Ctrl+L, paste the path, press Enter, then click Select."
  shortcut="Ctrl+Shift+K"
fi
pause "Press Enter when the extension card appears."

heading "Test it"
step "In Chrome, press ${shortcut}, type part of a bookmark name, then press Enter."
printf '  %s? Did the search box open? [Y/n]%s ' "${YELLOW}" "${RESET}"
read -r reply || true
if [[ "${reply:-}" =~ ^[Nn] ]]; then
  warn "Another extension probably uses ${shortcut}."
  open_chrome "chrome://extensions/shortcuts"
  step "Set a different shortcut for Bookmark Launcher."
fi

printf '\n%s%s  ✓ Done%s\n' "${BOLD}" "${GREEN}" "${RESET}"
note "After you change the code, click the reload icon on the extension card."
