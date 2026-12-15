import { flattenBookmarks } from "/lib/bookmark-index.js";
import { keyAction, opensInNewTab } from "/lib/keys.js";
import { createOpener } from "/lib/open-bookmark.js";
import { rank } from "/lib/search.js";

const RESULT_LIMIT = 50;

const queryInput = document.getElementById("query");
const resultList = document.getElementById("results");

let bookmarks = [];
let picks = {};
let results = [];
let selected = 0;

function select(index) {
  resultList.children[selected]?.setAttribute("aria-selected", "false");
  selected = index;
  const row = resultList.children[selected];
  row?.setAttribute("aria-selected", "true");
  row?.scrollIntoView({ block: "nearest" });
}

function render() {
  results = rank({
    bookmarks,
    query: queryInput.value,
    picks,
    now: Date.now(),
    limit: RESULT_LIMIT,
  });
  const rows = document.createDocumentFragment();
  results.forEach((bookmark, index) => {
    const row = document.createElement("li");
    row.role = "option";
    row.dataset.index = index;
    const title = document.createElement("div");
    title.className = "title";
    title.textContent = bookmark.title;
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = bookmark.displayUrl;
    row.append(title, meta);
    rows.append(row);
  });
  resultList.replaceChildren(rows);
  selected = 0;
  select(0);
}

const openBookmark = createOpener({
  tabs: chrome.tabs,
  storage: chrome.storage.local,
  close: () => window.close(),
});

function open(bookmark, inNewTab) {
  openBookmark({ bookmark, inNewTab, picks });
}

// Reading the live tree costs the same as a stored copy and is never stale.
const loaded = Promise.all([
  chrome.bookmarks.getTree(),
  chrome.storage.local.get("picks"),
]).then(([tree, stored]) => {
  bookmarks = flattenBookmarks(tree);
  picks = stored.picks ?? {};
  render();
});
// Older versions kept a bookmark index in storage; free that space.
chrome.storage.local.remove("bookmarks");

queryInput.addEventListener("input", render);

queryInput.addEventListener("keydown", (event) => {
  const action = keyAction(event);
  if (!action) return;
  event.preventDefault();
  if (action === "open") {
    const inNewTab = opensInNewTab(event);
    // A fast Enter can come before the bookmarks load; it opens the top result once they do.
    loaded.then(() => results[selected] && open(results[selected], inNewTab));
  } else if (results.length > 0) {
    select((selected + (action === "down" ? 1 : -1) + results.length) % results.length);
  }
});

function openRow(event) {
  const row = event.target.closest("li");
  if (!row) return;
  open(results[Number(row.dataset.index)], opensInNewTab(event));
}

resultList.addEventListener("click", openRow);
resultList.addEventListener("auxclick", (event) => event.button === 1 && openRow(event));
