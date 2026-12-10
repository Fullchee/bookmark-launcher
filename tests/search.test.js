import { describe, expect, test } from "bun:test";
import { flattenBookmarks } from "../lib/bookmark-index.js";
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

  test.each([
    { field: "folder", query: "work", title: "Standup notes" },
    { field: "url", query: "garden.example", title: "Gardening tips" },
  ])("matches the $field", ({ query, title }) => {
    expect(titles(bookmarks, query)).toEqual([title]);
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
  test("records the folder path and skips bookmarklets", () => {
    const bookmarks = bookmarksFrom(
      folderNode("Bookmarks bar", [
        folderNode("Dev", [bookmarkNode({ id: "1", title: "MDN", url: "https://developer.mozilla.org/" })]),
        bookmarkNode({ id: "2", title: "Bookmarklet", url: "javascript:alert(1)" }),
      ]),
    );
    expect(bookmarks).toHaveLength(1);
    expect(bookmarks[0].folder).toBe("Bookmarks bar / Dev");
    expect(bookmarks[0].displayUrl).toBe("developer.mozilla.org");
  });

  test("hides the scheme and www in the display URL", () => {
    const bookmarks = bookmarksFrom(bookmarkNode({ id: "1", title: "Example", url: "https://www.example.com/docs/" }));
    expect(bookmarks[0].displayUrl).toBe("example.com/docs");
  });
});
