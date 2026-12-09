// Fuzzy bookmark search ranked by match quality plus how often and recently each bookmark was picked.

const FIELD_WEIGHTS = { title: 1, folder: 0.8, url: 0.6 };
const MAX_START_ATTEMPTS = 8;
const FRECENCY_HALF_LIFE_MS = 14 * 24 * 60 * 60 * 1000;
const FRECENCY_WEIGHT = 0.3;

function isBoundary(text, index) {
  if (index === 0) return true;
  const previous = text.charCodeAt(index - 1);
  const isAlphanumeric =
    (previous >= 48 && previous <= 57) || (previous >= 97 && previous <= 122);
  return !isAlphanumeric;
}

function scoreFrom(token, text, start) {
  let score = 0;
  let textIndex = start;
  let previousMatch = -2;
  for (let tokenIndex = 0; tokenIndex < token.length; tokenIndex++) {
    const found = text.indexOf(token[tokenIndex], textIndex);
    if (found === -1) return null;
    score += 1;
    if (found === previousMatch + 1) score += 2;
    if (isBoundary(text, found)) score += 3;
    if (tokenIndex > 0) score -= Math.min(found - previousMatch - 1, 10) * 0.1;
    previousMatch = found;
    textIndex = found + 1;
  }
  if (start === 0) score += 2;
  return score;
}

// `text` must already be lowercase; returns null when `token` is not a subsequence of it.
export function fuzzyScore(token, text) {
  let best = null;
  let start = text.indexOf(token[0]);
  for (let attempt = 0; start !== -1 && attempt < MAX_START_ATTEMPTS; attempt++) {
    const score = scoreFrom(token, text, start);
    if (score === null) break;
    if (best === null || score > best) best = score;
    start = text.indexOf(token[0], start + 1);
  }
  return best;
}

function scoreBookmark(tokens, bookmark) {
  let total = 0;
  for (const token of tokens) {
    let best = null;
    for (const field of ["title", "folder", "url"]) {
      const score = fuzzyScore(token, bookmark.search[field]);
      if (score !== null) {
        const weighted = score * FIELD_WEIGHTS[field];
        if (best === null || weighted > best) best = weighted;
      }
    }
    if (best === null) return null;
    total += best;
  }
  return total;
}

export function frecency(entry, now) {
  if (!entry) return 0;
  return entry.score * 0.5 ** ((now - entry.at) / FRECENCY_HALF_LIFE_MS);
}

export function recordPick(picks, url, now) {
  return { ...picks, [url]: { score: frecency(picks[url], now) + 1, at: now } };
}

// With an empty query, frecent bookmarks come first and the rest keep bookmark-tree order.
export function rank({ bookmarks, query, picks, now, limit }) {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = [];
  for (let index = 0; index < bookmarks.length; index++) {
    const bookmark = bookmarks[index];
    const usage = frecency(picks[bookmark.url], now);
    if (tokens.length === 0) {
      results.push({ bookmark, score: usage, index });
      continue;
    }
    const match = scoreBookmark(tokens, bookmark);
    if (match === null) continue;
    // Picks scale the match score, so they reorder close matches but cannot lift a weak one above a strong one.
    results.push({ bookmark, score: match * (1 + FRECENCY_WEIGHT * Math.log2(1 + usage)), index });
  }
  results.sort((a, b) => b.score - a.score || a.index - b.index);
  return results.slice(0, limit).map((result) => result.bookmark);
}
