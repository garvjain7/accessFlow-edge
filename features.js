// AccessiFlow — Features Module
// Applies and removes accessibility CSS rules on the host page.
// Uses a single <style> tag injection — avoids touching every element.
// Dark mode is class-based on <html> rather than an inline filter hack.

(() => {
  window.AccessiFlow = window.AccessiFlow || {};

  const STYLE_ID      = 'accessiflow-page-styles';
  const DARK_CLASS    = 'af-dark-mode';
  const FONT_LINK_ID  = 'accessiflow-font';

  // ─── Inject Lexend font (once) ────────────────────────────────────────────
  function ensureLexendFont() {
    if (document.getElementById(FONT_LINK_ID)) return;
    const link = document.createElement('link');
    link.id   = FONT_LINK_ID;
    link.rel  = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700&display=swap';
    document.head.appendChild(link);
  }

  // ─── Build CSS string from current state ──────────────────────────────────
  function buildCSS(state) {
    const rules = [];

    // 1. Bigger Text — change root font-size so rem-based layouts scale too
    if (state.biggerText) {
      rules.push(`
        html { font-size: 120% !important; }
      `);
    }

    // 2. Text Spacing — body level so CSS inheritance handles new nodes
    if (state.textSpacing) {
      rules.push(`
        body {
          letter-spacing: 0.12em !important;
          word-spacing:   0.18em !important;
        }
      `);
    }

    // 3. Line Height — body level
    if (state.lineHeight) {
      rules.push(`
        body { line-height: 1.85 !important; }
      `);
    }

    // 4. Highlight Links — scoped to anchor tags only
    if (state.highlightLinks) {
      rules.push(`
        a:not([af-skip]) {
          background-color:     #fff59d !important;
          color:                #1a237e !important;
          text-decoration:      underline !important;
          text-underline-offset:3px !important;
          border-radius:        3px !important;
          padding:              0 3px !important;
          font-weight:          600 !important;
        }
        a:visited:not([af-skip]) {
          background-color: #e1bee7 !important;
          color:            #4a148c !important;
        }
        a:hover:not([af-skip]) {
          background-color: #ffee58 !important;
          outline:          2px solid #f9a825 !important;
        }
      `);
    }

    // 5. Dyslexia-friendly font — body level (Lexend loaded separately)
    if (state.dyslexiaFont) {
      ensureLexendFont();
      rules.push(`
        html, body {
          font-family: 'Lexend', Arial, sans-serif !important;
          word-spacing: 0.1em !important;
        }
      `);
    }

    // 6. Hide Images — visibility:hidden preserves layout, avoids reflow chaos
    if (state.hideImages) {
      rules.push(`
        img:not([af-skip]),
        picture:not([af-skip]),
        figure img,
        svg image {
          visibility: hidden !important;
        }
      `);
    }

    // 7. Big Cursor — custom SVG cursor
    if (state.bigCursor) {
      const defaultCursor = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24'%3E%3Cpath d='M4 4l7 19 3-7 7-3L4 4z' fill='white' stroke='%23333' stroke-width='1.2'/%3E%3C/svg%3E") 4 4, auto`;
      const pointerCursor = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24'%3E%3Cpath d='M4 4l7 19 3-7 7-3L4 4z' fill='%23FFD700' stroke='%23333' stroke-width='1.2'/%3E%3C/svg%3E") 4 4, pointer`;
      rules.push(`
        html, body, * { cursor: ${defaultCursor} !important; }
        a, button, [role='button'], input[type='submit'],
        input[type='button'], select, label[for] {
          cursor: ${pointerCursor} !important;
        }
      `);
    }

    // 8. Dark Mode — class-based on <html> so it's trivially reversible
    // The actual CSS rule lives below; we just toggle the class.

    return rules.join('\n');
  }

  // ─── Dark Mode class toggle (class-based, not inline filter) ─────────────
  function applyDarkModeClass(enabled) {
    // Inject the dark-mode stylesheet once
    const dmId = 'accessiflow-darkmode-styles';
    let dmEl = document.getElementById(dmId);
    if (!dmEl) {
      dmEl = document.createElement('style');
      dmEl.id = dmId;
      dmEl.textContent = `
        html.${DARK_CLASS} {
          filter: invert(1) hue-rotate(180deg) !important;
        }
        html.${DARK_CLASS} img,
        html.${DARK_CLASS} video,
        html.${DARK_CLASS} iframe,
        html.${DARK_CLASS} canvas,
        html.${DARK_CLASS} picture,
        html.${DARK_CLASS} embed,
        html.${DARK_CLASS} object {
          filter: invert(1) hue-rotate(180deg) !important;
        }
      `;
      document.head.appendChild(dmEl);
    }
    document.documentElement.classList.toggle(DARK_CLASS, enabled);
  }

  // ─── Main apply function ──────────────────────────────────────────────────
  AccessiFlow.applyPageStyles = function () {
    const state = AccessiFlow.state;

    // Ensure our style tag exists
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      document.head.appendChild(el);
    }

    el.textContent = buildCSS(state);
    applyDarkModeClass(state.darkMode);
  };

  // ─── Remove all page styles (full cleanup) ────────────────────────────────
  AccessiFlow.removePageStyles = function () {
    const el = document.getElementById(STYLE_ID);
    if (el) el.remove();
    document.documentElement.classList.remove(DARK_CLASS);
  };

  // ─── MutationObserver — reapply if <head> changes remove our tag ──────────
  // CSS rules survive DOM mutations automatically (that's what CSS does).
  // We only need to watch for our own style tag being removed externally.
  (function setupObserver() {
    let debounceTimer = null;

    const observer = new MutationObserver(() => {
      if (!document.getElementById(STYLE_ID)) {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          AccessiFlow.applyPageStyles();
        }, 100);
      }
    });

    const startObserver = () => {
      if (document.head) {
        observer.observe(document.head, { childList: true });
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', startObserver, { once: true });
    } else {
      startObserver();
    }

    // Store disconnect handle for full cleanup
    AccessiFlow._disconnectObserver = () => observer.disconnect();
  })();
})();
