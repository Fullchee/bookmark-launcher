import { recordPick } from "./search.js";

// Opens at most one bookmark per popup: a repeated Enter or a double click must not open duplicate tabs.
export function createOpener({ tabs, storage, close }) {
  let opening = false;
  return async ({ bookmark, inNewTab, picks }) => {
    if (opening) return;
    opening = true;
    const { url } = bookmark;
    // allSettled, so a failed write or navigation still closes the popup instead of leaving it stuck open.
    await Promise.allSettled([
      storage.set({ picks: recordPick(picks, url, Date.now()) }),
      inNewTab ? tabs.create({ url }) : tabs.update({ url }),
    ]);
    close();
  };
}
