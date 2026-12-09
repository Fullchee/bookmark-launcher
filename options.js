const shortcutLabel = document.getElementById("shortcut");

async function showShortcut() {
  const commands = await chrome.commands.getAll();
  const openSearch = commands.find((command) => command.name === "_execute_action");
  shortcutLabel.textContent = openSearch?.shortcut || "Not set";
}

document.getElementById("change-shortcut").addEventListener("click", () => {
  chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
});

// Chrome has no event for shortcut changes, so re-read when the user comes back from the shortcuts page.
window.addEventListener("focus", showShortcut);

showShortcut();
