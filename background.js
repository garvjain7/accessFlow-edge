// AccessiFlow — Background Service Worker
// Listens for the extension icon click and tells the content script to open the panel.
// If the content script isn't injected yet, it injects it first then opens the panel.

chrome.action.onClicked.addListener(async (tab) => {
  // Skip non-injectable pages (chrome://, edge://, about:, etc.)
  if (!tab.id || !tab.url || /^(chrome|edge|about|data|file):/.test(tab.url)) return;

  try {
    // Try to ping the existing content script first
    await chrome.tabs.sendMessage(tab.id, { action: 'PING' });
    // If ping succeeds, content script is alive — just open the panel
    await chrome.tabs.sendMessage(tab.id, { action: 'OPEN_PANEL' });
  } catch {
    // Content script not yet injected — inject all modules in order, then open
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['state.js', 'features.js', 'ui.js', 'content.js'],
      });
      // Small delay for scripts to initialise
      setTimeout(() => {
        chrome.tabs.sendMessage(tab.id, { action: 'OPEN_PANEL' }).catch(() => {});
      }, 150);
    } catch (err) {
      console.warn('[AccessiFlow] Could not inject scripts:', err.message);
    }
  }
});
