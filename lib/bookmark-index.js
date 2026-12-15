// Turns Chrome's bookmark tree into a flat list with lowercase search text precomputed.

// A data: URL's payload is base64 noise that fuzzy-matches almost any query, so only its media type is shown and searched.
function displayUrl(url) {
  if (url.startsWith("data:")) return url.split(",", 1)[0];
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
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
