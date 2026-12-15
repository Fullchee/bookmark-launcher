# Bookmark Launcher

A Chrome extension that opens a bookmark from the keyboard. Press Cmd+Shift+K, type a few letters, then press Enter.

## Why this exists

I like [Yami Launcher](https://github.com/mguellsegarra/yami-launcher) a lot. But I want to search my bookmarks from a New Tab page, and Yami Launcher does not support that by design.

I also used [Bookmarks Quick Search][bqs]. It is slow sometimes, and it opens a bookmark only in a new tab, never in the current tab.

[bqs]: https://chromewebstore.google.com/detail/bookmarks-quick-search/lniofgaicnjjdfinpnkhmlpmnhacnkca

## Keys

| Key | Action |
| --- | --- |
| Cmd+Shift+K | Open the search box |
| Enter | Open the selected bookmark in the current tab |
| Shift+Enter or Cmd+Enter | Open the selected bookmark in a new tab |
| Up, Down, Ctrl+P, Ctrl+N | Move the selection |
| Esc | Close the search box |

The search matches the title and the URL. Bookmarks that you open often and recently rank higher. With an empty search box, Enter opens your most-used bookmark.

Bookmarklets (`javascript:` bookmarks) do not appear, because Chrome does not let extensions run them.

## Install

Run the setup wizard in a terminal. It copies this folder path to your clipboard, opens `chrome://extensions`, and lists the clicks.

```sh
./scripts/setup.sh
```

To install by hand, do these steps:

1. Open `chrome://extensions`.
2. Turn on Developer mode.
3. Click Load unpacked, then select this folder.

## Change the shortcut

1. Right-click the Bookmark Launcher icon, then click Options.
2. Click Change shortcut.
3. Set the shortcut for Bookmark Launcher.

The options page shows the current shortcut. If Cmd+Shift+K does not open the search box, another extension probably uses it. Set a different shortcut.

## Test

```sh
bun test
```
