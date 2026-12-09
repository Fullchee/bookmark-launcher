import { rebuildIndex } from "/lib/bookmark-index.js";

chrome.runtime.onInstalled.addListener(rebuildIndex);
chrome.runtime.onStartup.addListener(rebuildIndex);

for (const event of [
  chrome.bookmarks.onCreated,
  chrome.bookmarks.onRemoved,
  chrome.bookmarks.onChanged,
  chrome.bookmarks.onMoved,
  chrome.bookmarks.onChildrenReordered,
  chrome.bookmarks.onImportEnded,
]) {
  event.addListener(rebuildIndex);
}
