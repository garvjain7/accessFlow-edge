// AccessiFlow — State Module
// Manages application state and persists it via chrome.storage.local.
// Exposes everything on window.AccessiFlow so other modules can access it.

(() => {
  window.AccessiFlow = window.AccessiFlow || {};

  // ─── Default State ────────────────────────────────────────────────────────
  const DEFAULT_STATE = {
    // Feature toggles
    biggerText:     false,
    textSpacing:    false,
    lineHeight:     false,
    highlightLinks: false,
    dyslexiaFont:   false,
    hideImages:     false,
    bigCursor:      false,
    darkMode:       false,

    // UI state
    panelOpen:   true,
    uiDark:      false,   // panel's own theme follows darkMode

    // FAB drag position — null means use default (right edge, vertically centred)
    fabPosition: null,    // { top: '...px', left: '...px' }
  };

  // Live state object (mutated in place)
  AccessiFlow.state = { ...DEFAULT_STATE };

  // ─── Load from Storage ────────────────────────────────────────────────────
  // Merges saved state over defaults so new keys always get their default values.
  AccessiFlow.loadState = function (callback) {
    try {
      chrome.storage.local.get(['accessiflow_state'], (result) => {
        if (chrome.runtime.lastError) {
          console.warn('[AccessiFlow] loadState error:', chrome.runtime.lastError.message);
          if (callback) callback(AccessiFlow.state);
          return;
        }
        if (result && result.accessiflow_state) {
          AccessiFlow.state = { ...DEFAULT_STATE, ...result.accessiflow_state };
        }
        if (callback) callback(AccessiFlow.state);
      });
    } catch (e) {
      // chrome.storage not available (e.g. document_start edge cases)
      if (callback) callback(AccessiFlow.state);
    }
  };

  // ─── Save to Storage ──────────────────────────────────────────────────────
  AccessiFlow.saveState = function () {
    try {
      chrome.storage.local.set({ accessiflow_state: AccessiFlow.state });
    } catch (e) {
      console.warn('[AccessiFlow] saveState error:', e.message);
    }
  };

  // ─── Update a Single Key ──────────────────────────────────────────────────
  AccessiFlow.updateState = function (key, value) {
    AccessiFlow.state[key] = value;
    AccessiFlow.saveState();
  };

  // ─── Reset Feature Toggles (preserve UI/position state) ──────────────────
  AccessiFlow.resetFeatures = function () {
    const preserved = {
      panelOpen:   AccessiFlow.state.panelOpen,
      uiDark:      AccessiFlow.state.uiDark,
      fabPosition: AccessiFlow.state.fabPosition,
    };
    AccessiFlow.state = { ...DEFAULT_STATE, ...preserved };
    AccessiFlow.saveState();
  };
})();
