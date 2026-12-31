# Chrome Web Store listing: Bookmark Launcher

Last updated: 2026-12-31

Copy each answer into the matching field of the [Developer Dashboard](https://chrome.google.com/webstore/devconsole).

## Package

Run `scripts/package.sh`. It writes `dist/bookmark-launcher-v<version>.zip`. Bump `version` in `manifest.json` before each new upload.

## Store listing tab

| Field | Answer |
| --- | --- |
| Name | Bookmark Launcher |
| Short description | Fuzzy-search your bookmarks from the keyboard and open one in the current or a new tab. |
| Category | Tools (in the Productivity group) |
| Language | English |
| Store icon | `icons/icon-128.png` |
| Screenshot 1 (dark mode) | `store/screenshot-1.png` (1280×800) |
| Screenshot 2 (light mode) | `store/screenshot-2.png` (1280×800) |
| Small promo tile | `store/promo-small.png` (440×280, drawn in `store/promo-small.svg`) |
| Homepage URL | https://github.com/Fullchee/bookmark-launcher |
| Support URL | https://github.com/Fullchee/bookmark-launcher/issues |

Detailed description (plain text, the store ignores Markdown):

```text
Open any bookmark in a few keystrokes, without touching the mouse.

Press Cmd+Shift+K (Ctrl+Shift+K on Windows and Linux), type a few letters of the bookmark's name or address, and press Enter. The bookmark opens in your current tab. Press Shift+Enter to open it in a new tab instead.

Features:
Searches only your bookmarks, so history and search suggestions never get in the way.
Fuzzy matching: "gh pr" finds "GitHub Pull Requests".
Learns from you: the bookmarks you open most often and most recently rise to the top.
Opens instantly. With an empty search box, Enter reopens your most-used bookmark.
Arrow keys or Ctrl+N and Ctrl+P move the selection.

How to use it:
1. Press Cmd+Shift+K (Ctrl+Shift+K on Windows and Linux).
2. Type part of a bookmark's name or address.
3. Press Enter to open it here, or Shift+Enter to open it in a new tab.
To change the shortcut, right-click the extension icon, click Options, then click Change shortcut.

Privacy:
Bookmark Launcher sends no data anywhere. It makes no network requests and has no analytics. Your bookmarks and your usage counts stay on your device.

Support:
Report problems at https://github.com/Fullchee/bookmark-launcher/issues
```

## Privacy practices tab

| Field | Answer |
| --- | --- |
| Single purpose | Search your bookmarks by keyboard and open one in the current tab or a new tab. |
| `bookmarks` justification | Reads the titles and addresses of the user's bookmarks so the user can search them and open the result. The extension never changes or deletes bookmarks. |
| `storage` justification | Saves the addresses of the bookmarks the user opens, with how often and how recently, so frequent bookmarks rank first. All data stays in local storage on the device. |
| Privacy policy URL | https://fullchee.github.io/bookmark-launcher/privacy-policy |

Data usage: check Web history and leave the other boxes unchecked. The extension saves the addresses of opened bookmarks, and Google [requires disclosure](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) even when data stays on the device.

Check all three certifications:

- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

## Distribution tab

| Field | Answer |
| --- | --- |
| Visibility | Public |
| Regions | All regions |

## Account tab (you fill these)

- Publisher name
- Contact email, which Google uses for policy and takedown notices
- The confirmation link that Google emails to the contact address

## Version history

| Version | Date | Changes | Status |
| --- | --- | --- | --- |
| 0.1.0 | 2026-12-08 | First release | Draft |
