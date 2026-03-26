// AccessiFlow — Content Script (Orchestrator)
// Runs after state.js, features.js, and ui.js have been loaded.
// Coordinates initialisation, feature toggles, and message handling.

(() => {
  // ── Guard: prevent double-injection ────────────────────────────────────────
  if (window.__accessiFlowInjected) return;
  window.__accessiFlowInjected = true;

  // ── Boot sequence ──────────────────────────────────────────────────────────
  // 1. Load persisted state from storage
  // 2. Build the UI
  // 3. Apply page styles from loaded state
  AccessiFlow.loadState((state) => {
    // Don't inject on chrome:// or edge:// pages
    if (!document.body) return;

    AccessiFlow.initUI();
    AccessiFlow.applyPageStyles();
  });

  // ── Feature toggle (used by card clicks and any external callers) ──────────
  AccessiFlow.toggleFeature = function (id) {
    const newValue = !AccessiFlow.state[id];
    AccessiFlow.state[id] = newValue;
    AccessiFlow.saveState();

    // Sync panel dark theme when darkMode is toggled
    if (id === 'darkMode') {
      AccessiFlow.state.uiDark = newValue;
      AccessiFlow.syncUIDark();
    }

    AccessiFlow.updateCardUI(id);
    AccessiFlow.applyPageStyles();
  };

  // ── Reset all features ─────────────────────────────────────────────────────
  AccessiFlow.resetFeatures = function () {
    // Preserve position and open state
    const { panelOpen, fabPosition } = AccessiFlow.state;

    // Turn off all feature flags + dark UI
    const featureKeys = [
      'biggerText','textSpacing','lineHeight','highlightLinks',
      'dyslexiaFont','hideImages','bigCursor','darkMode'
    ];
    featureKeys.forEach(k => { AccessiFlow.state[k] = false; });
    AccessiFlow.state.uiDark      = false;
    AccessiFlow.state.panelOpen   = panelOpen;
    AccessiFlow.state.fabPosition = fabPosition;

    AccessiFlow.saveState();
    AccessiFlow.syncUIDark();
    AccessiFlow.refreshAllCards();
    AccessiFlow.applyPageStyles();
  };

  // ── Message listener (from background.js) ─────────────────────────────────
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    switch (message.action) {

      case 'PING':
        // Let background.js know the content script is alive
        sendResponse({ alive: true });
        break;

      case 'OPEN_PANEL':
        // If UI was fully destroyed, re-inject it
        if (!AccessiFlow._host || !document.getElementById('accessiflow-host')) {
          window.__accessiFlowInjected = false;
          AccessiFlow.initUI();
          AccessiFlow.applyPageStyles();
        }
        AccessiFlow.openPanel();
        sendResponse({ success: true });
        break;

      default:
        break;
    }
    // Return true to keep the message channel open for async responses
    return true;
  });
})();
