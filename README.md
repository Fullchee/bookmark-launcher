# Bookmark Launcher

A Chrome extension that opens a bookmark from the keyboard. Press Cmd+8, type a few letters, then press Enter.

## Why this exists

I like [Yami Launcher](https://github.com/mguellsegarra/yami-launcher) a lot. But I want to search my bookmarks from a New Tab page, and Yami Launcher does not support that by design.

I also used [Bookmarks Quick Search][bqs]. It is slow sometimes, and it opens a bookmark only in a new tab, never in the current tab.

[bqs]: https://chromewebstore.google.com/detail/bookmarks-quick-search/lniofgaicnjjdfinpnkhmlpmnhacnkca

## Keys

| Key | Action |
| --- | --- |
| Cmd+8 | Open the search box |
| Enter | Open the selected bookmark in the current tab |
| Shift+Enter | Open the selected bookmark in a new tab |
| Up, Down, Ctrl+P, Ctrl+N | Move the selection |
| Esc | Close the search box |

The search matches the title, the URL and the folder name. Bookmarks that you open often and recently rank higher. With an empty search box, Enter opens your most-used bookmark.

Bookmarklets (`javascript:` bookmarks) do not appear, because Chrome does not let extensions run them.

## Install

1. Open `chrome://extensions`.
2. Turn on Developer mode.
3. Click Load unpacked, then select this folder.

If Cmd+8 does not open the search box, open `chrome://extensions/shortcuts` and set the shortcut for Bookmark Launcher.

## Test

```sh
bun test
```
