// Turns Chrome's bookmark tree into a flat list with lowercase search text precomputed.

// A data: URL can be megabytes of base64, which would match almost any query; search and display need only the start.
const MAX_DISPLAY_URL_LENGTH = 200;

function displayUrl(url) {
  return url
    .replace(/^https?:\/\/(www\.)?/, "")
    .replace(/\/$/, "")
    .slice(0, MAX_DISPLAY_URL_LENGTH);
}

// Bookmarklets are skipped: Chrome blocks extensions from navigating a tab to a javascript: URL.
export function flattenBookmarks(tree) {
  const bookmarks = [];
  const visit = (node) => {
    if (node.url) {
      if (node.url.startsWith("javascript:")) return;
      const url = displayUrl(node.url);
      bookmarks.push({
        id: node.id,
        title: node.title || url,
        url: node.url,
        displayUrl: url,
        search: {
          title: (node.title || url).toLowerCase(),
          url: url.toLowerCase(),
        },
      });
      return;
    }
    for (const child of node.children ?? []) visit(child);
  };
  for (const root of tree) visit(root);
  return bookmarks;
}
