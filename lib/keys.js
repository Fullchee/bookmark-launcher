// Maps a keydown in the search box to "down", "up" or "open", or null to leave the key to the input.
export function keyAction(event) {
  // While an IME is composing, Enter and the arrows belong to its candidate window.
  if (event.isComposing) return null;
  // Lowercase so Ctrl+N and Ctrl+P still work with Caps Lock on.
  const key = event.key.toLowerCase();
  if (key === "arrowdown" || (event.ctrlKey && key === "n")) return "down";
  if (key === "arrowup" || (event.ctrlKey && key === "p")) return "up";
  if (key === "enter") return "open";
  return null;
}

// Modifier keys and the middle mouse button open a new tab, as they do for links.
export function opensInNewTab(event) {
  return event.button === 1 || event.shiftKey || event.metaKey || event.ctrlKey;
}
