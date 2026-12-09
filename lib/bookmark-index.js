// Turns Chrome's bookmark tree into a flat list with lowercase search text precomputed.

function displayUrl(url) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

// Bookmarklets are skipped: Chrome blocks extensions from navigating a tab to a javascript: URL.
export function flattenBookmarks(tree) {
  const bookmarks = [];
  const visit = (node, path) => {
    if (node.url) {
      if (node.url.startsWith("javascript:")) return;
      const folder = path.join(" / ");
      const url = displayUrl(node.url);
      bookmarks.push({
        id: node.id,
        title: node.title || url,
        url: node.url,
        displayUrl: url,
        folder,
        search: {
          title: (node.title || url).toLowerCase(),
          folder: folder.toLowerCase(),
          url: url.toLowerCase(),
        },
      });
      return;
    }
    const childPath = node.title ? [...path, node.title] : path;
    for (const child of node.children ?? []) visit(child, childPath);
  };
  for (const root of tree) visit(root, []);
  return bookmarks;
}

export async function rebuildIndex() {
  const bookmarks = flattenBookmarks(await chrome.bookmarks.getTree());
  await chrome.storage.local.set({ bookmarks });
  return bookmarks;
}
