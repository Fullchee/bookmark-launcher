import { describe, expect, test } from "bun:test";
import { flattenBookmarks } from "../lib/bookmark-index.js";
import { keyAction, opensInNewTab } from "../lib/keys.js";
import { createOpener } from "../lib/open-bookmark.js";
import { frecency, fuzzyScore, rank, recordPick } from "../lib/search.js";

const DAY = 24 * 60 * 60 * 1000;
const NOW = 1_000 * DAY;

function bookmarkNode({ id, title, url }) {
  return { id, title, url };
}

function folderNode(title, children) {
  return { id: `folder-${title}`, title, children };
}

function bookmarksFrom(...nodes) {
  return flattenBookmarks([{ id: "0", title: "", children: nodes }]);
}

function titles(bookmarks, query, picks = {}) {
  return rank({ bookmarks, query, picks, now: NOW, limit: 50 }).map((b) => b.title);
}

describe("fuzzyScore", () => {
  test("matches a subsequence", () => {
    expect(fuzzyScore("gpr", "github pull requests")).not.toBeNull();
  });

  test("rejects letters out of order", () => {
    expect(fuzzyScore("rpg", "github pull requests")).toBeNull();
  });

  test("scores word-start matches above mid-word matches", () => {
    expect(fuzzyScore("pr", "pull requests")).toBeGreaterThan(fuzzyScore("pr", "spring"));
  });

  test("finds the best start, not only the first occurrence", () => {
    expect(fuzzyScore("doc", "adobe docs")).toBeGreaterThan(fuzzyScore("doc", "adobe dxoxc"));
  });
});

describe("rank", () => {
  const bookmarks = bookmarksFrom(
    bookmarkNode({ id: "1", title: "Gardening tips", url: "https://garden.example/" }),
    bookmarkNode({ id: "2", title: "GitHub Pull Requests", url: "https://github.com/pulls" }),
    folderNode("Work", [bookmarkNode({ id: "3", title: "Standup notes", url: "https://notes.example/" })]),
  );

  test("matches across words with space-separated terms", () => {
    expect(titles(bookmarks, "gh pr")).toEqual(["GitHub Pull Requests"]);
  });

  test("matches the url", () => {
    expect(titles(bookmarks, "garden.example")).toEqual(["Gardening tips"]);
  });

  test("does not match the folder name", () => {
    expect(titles(bookmarks, "work")).toEqual([]);
  });

  test("puts a frequently picked bookmark first for a one-letter query", () => {
    let picks = {};
    picks = recordPick(picks, "https://github.com/pulls", NOW - DAY);
    picks = recordPick(picks, "https://github.com/pulls", NOW);
    expect(titles(bookmarks, "g", picks)[0]).toBe("GitHub Pull Requests");
  });

  test("with an empty query, lists picked bookmarks first, then tree order", () => {
    const picks = recordPick({}, "https://notes.example/", NOW);
    expect(titles(bookmarks, "", picks)).toEqual([
      "Standup notes",
      "Gardening tips",
      "GitHub Pull Requests",
    ]);
  });

  test("a title prefix match beats a recently picked URL-only match", () => {
    const withExample = bookmarksFrom(
      bookmarkNode({ id: "1", title: "Gardening tips", url: "https://example.org/garden" }),
      bookmarkNode({ id: "2", title: "Example home", url: "https://example.com/" }),
    );
    const picks = recordPick({}, "https://example.org/garden", NOW);
    expect(titles(withExample, "exa", picks)[0]).toBe("Example home");
  });
});

describe("frecency", () => {
  test("halves every 14 days", () => {
    const picks = recordPick({}, "u", NOW);
    expect(frecency(picks.u, NOW + 14 * DAY)).toBeCloseTo(0.5);
  });
});

describe("flattenBookmarks", () => {
  test("finds bookmarks inside folders and skips bookmarklets", () => {
    const bookmarks = bookmarksFrom(
      folderNode("Bookmarks bar", [
        folderNode("Dev", [bookmarkNode({ id: "1", title: "MDN", url: "https://developer.mozilla.org/" })]),
        bookmarkNode({ id: "2", title: "Bookmarklet", url: "javascript:alert(1)" }),
      ]),
    );
    expect(bookmarks).toHaveLength(1);
    expect(bookmarks[0].displayUrl).toBe("developer.mozilla.org");
  });

  test("does not match short queries against a data: URL's base64 payload", () => {
    const payload = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==".repeat(20);
    const bookmarks = bookmarksFrom(bookmarkNode({ id: "1", title: "Image", url: `data:image/png;base64,${payload}` }));
    expect(bookmarks[0].displayUrl).toBe("data:image/png;base64");
    expect(titles(bookmarks, "gh")).toEqual([]);
    expect(titles(bookmarks, "api")).toEqual([]);
  });

  test("matches text deep inside a long http URL", () => {
    const bookmarks = bookmarksFrom(
      bookmarkNode({ id: "1", title: "Doc", url: `https://docs.example.com/${"a".repeat(300)}?q=zqx` }),
    );
    expect(titles(bookmarks, "zqx")).toEqual(["Doc"]);
  });

  test("hides the scheme and www in the display URL", () => {
    const bookmarks = bookmarksFrom(bookmarkNode({ id: "1", title: "Example", url: "https://www.example.com/docs/" }));
    expect(bookmarks[0].displayUrl).toBe("example.com/docs");
  });
});

describe("createOpener", () => {
  function fakeChrome({ navigate = async () => {} } = {}) {
    const calls = { created: [], updated: [], closed: 0 };
    const opener = createOpener({
      tabs: {
        create: async (tab) => calls.created.push(tab.url),
        update: async (tab) => {
          calls.updated.push(tab.url);
          await navigate();
        },
      },
      storage: { set: async () => {} },
      close: () => calls.closed++,
    });
    return { calls, opener };
  }

  const bookmark = { url: "https://example.com/" };

  test("opens one tab when called twice before the popup closes", async () => {
    const { calls, opener } = fakeChrome();
    await Promise.all([
      opener({ bookmark, inNewTab: true, picks: {} }),
      opener({ bookmark, inNewTab: true, picks: {} }),
    ]);
    expect(calls.created).toEqual(["https://example.com/"]);
  });

  test("closes the popup even when navigation fails", async () => {
    const { calls, opener } = fakeChrome({ navigate: () => Promise.reject(new Error("blocked")) });
    await opener({ bookmark, inNewTab: false, picks: {} });
    expect(calls.closed).toBe(1);
  });
});

describe("keyAction", () => {
  const key = (key, extra = {}) => keyAction({ key, ctrlKey: false, isComposing: false, ...extra });

  test("leaves Enter to the IME while it is composing", () => {
    expect(key("Enter", { isComposing: true })).toBeNull();
  });

  test("moves down with Ctrl+N when Caps Lock is on", () => {
    expect(key("N", { ctrlKey: true })).toBe("down");
  });

  test("opens on Enter and leaves letters to the input", () => {
    expect(key("Enter")).toBe("open");
    expect(key("n")).toBeNull();
  });
});

describe("opensInNewTab", () => {
  test("opens a middle click in a new tab", () => {
    expect(opensInNewTab({ button: 1, shiftKey: false, metaKey: false, ctrlKey: false })).toBe(true);
  });

  test("opens a plain left click in the current tab", () => {
    expect(opensInNewTab({ button: 0, shiftKey: false, metaKey: false, ctrlKey: false })).toBe(false);
  });
});
