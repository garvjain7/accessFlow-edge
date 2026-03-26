// AccessiFlow — UI Module
// Builds the Shadow DOM host, floating FAB, and the slide-in panel.
// Exposes AccessiFlow.initUI() which is called once by content.js.

(() => {
  window.AccessiFlow = window.AccessiFlow || {};

  // ─── SVG Library ──────────────────────────────────────────────────────────
  const SVG = {
    biggerText: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <text x="1" y="16" font-size="11" font-weight="700" fill="currentColor" stroke="none" style="font-family:serif">A</text>
      <text x="11" y="21" font-size="15" font-weight="700" fill="currentColor" stroke="none" style="font-family:serif">A</text>
    </svg>`,
    textSpacing: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
      <path d="M4 7h16M4 12h16M4 17h16"/><path d="M9 5l-2 2 2 2M15 5l2 2-2 2"/>
    </svg>`,
    lineHeight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 10H3M21 14H3"/><polyline points="7,6 3,10 7,14"/><polyline points="7,10 3,14 7,18"/>
    </svg>`,
    highlightLinks: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
    </svg>`,
    dyslexiaFont: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
      <text x="1" y="18" font-size="15" font-weight="700" fill="currentColor" stroke="none" style="font-family:Georgia,serif">Df</text>
    </svg>`,
    hideImages: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="3" x2="21" y2="21"/>
      <path d="M8.5 8.5a2 2 0 1 0 2 2"/><path d="M21 15l-5-5-4 4"/>
    </svg>`,
    bigCursor: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 3l14 9-7 1-3 7z"/>
    </svg>`,
    darkMode: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>`,
    power: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>
    </svg>`,
    reset: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-5.06L1 10"/>
    </svg>`,
    accessibility: `<svg viewBox="0 0 24 24" fill="white" stroke="none">
      <circle cx="12" cy="4.5" r="2"/>
      <path d="M12 8c-2.8 0-5.5.6-5.5 2.8L8 16h1.5v5.5h1V16H13v5.5h1V16h1.5l1.5-5.2C17.5 8.6 14.8 8 12 8z"/>
      <line x1="7" y1="10.5" x2="17" y2="10.5" stroke="white" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    </svg>`,
  };

  // ─── Feature Definitions ──────────────────────────────────────────────────
  const FEATURES = [
    { id: 'biggerText',     label: 'Bigger Text',       svg: SVG.biggerText },
    { id: 'textSpacing',    label: 'Text Spacing',      svg: SVG.textSpacing },
    { id: 'lineHeight',     label: 'Line Height',       svg: SVG.lineHeight },
    { id: 'highlightLinks', label: 'Highlight Links',   svg: SVG.highlightLinks },
    { id: 'dyslexiaFont',   label: 'Dyslexia Friendly', svg: SVG.dyslexiaFont },
    { id: 'hideImages',     label: 'Hide Images',       svg: SVG.hideImages },
    { id: 'bigCursor',      label: 'Big Cursor',        svg: SVG.bigCursor },
    { id: 'darkMode',       label: 'Light / Dark',      svg: SVG.darkMode },
  ];

  // ─── Shadow DOM Styles ────────────────────────────────────────────────────
  const SHADOW_CSS = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    /* ── Tokens ── */
    .af-root {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      --panel-w:  340px;
      --radius:   14px;
      --ease:     cubic-bezier(0.4, 0, 0.2, 1);
      --dur:      0.28s;

      /* Light */
      --bg:                 #ffffff;
      --bg2:                #f3f3f8;
      --header:             #5c35e8;
      --header-end:         #7c5cff;
      --header-text:        #ffffff;
      --border:             #e0e0ee;
      --text:               #1a1a2e;
      --text-muted:         #7070a0;
      --card-bg:            #fafafa;
      --card-hover:         #f0eeff;
      --card-active-bg:     #ede9ff;
      --card-active-border: #6c47ff;
      --card-active-text:   #3d1fcc;
      --fab-bg:             #6c47ff;
      --fab-shadow:         rgba(108,71,255,0.45);
      --reset-bg:           #f0ecff;
      --reset-text:         #6c47ff;
      --reset-border:       #d4c8ff;
      --shadow:             0 12px 48px rgba(80,50,200,0.18), 0 2px 8px rgba(0,0,0,0.06);
      --close-bg:           rgba(255,255,255,0.18);
      --fullclose-bg:       rgba(255,80,80,0.18);
      --fullclose-hover:    rgba(255,80,80,0.35);
    }

    /* Dark */
    .af-root.dark {
      --bg:                 #11111e;
      --bg2:                #1a1a2c;
      --header:             #3a22a8;
      --header-end:         #5c3fd4;
      --header-text:        #ffffff;
      --border:             #282840;
      --text:               #e4e4f5;
      --text-muted:         #5c5c88;
      --card-bg:            #1a1a2c;
      --card-hover:         #22223a;
      --card-active-bg:     #251c5a;
      --card-active-border: #7c5cff;
      --card-active-text:   #c0aaff;
      --fab-bg:             #3a22a8;
      --fab-shadow:         rgba(60,34,168,0.55);
      --reset-bg:           #1c1840;
      --reset-text:         #a48cff;
      --reset-border:       #2c2460;
      --shadow:             0 12px 48px rgba(0,0,0,0.55), 0 2px 8px rgba(0,0,0,0.35);
      --close-bg:           rgba(255,255,255,0.12);
      --fullclose-bg:       rgba(255,80,80,0.15);
      --fullclose-hover:    rgba(255,80,80,0.3);
    }

    /* ── FAB ── */
    .af-fab {
      position: fixed;
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: var(--fab-bg);
      border: none;
      outline: none;
      cursor: grab;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 20px var(--fab-shadow);
      transition: box-shadow var(--dur) var(--ease), transform 0.15s var(--ease), background var(--dur);
      z-index: 2147483640;
      pointer-events: all;
      user-select: none;
      -webkit-user-select: none;
    }
    .af-fab:hover { box-shadow: 0 6px 28px var(--fab-shadow); transform: scale(1.08); }
    .af-fab.dragging { cursor: grabbing; transform: scale(1.12); box-shadow: 0 8px 36px var(--fab-shadow); }
    .af-fab svg { width: 26px; height: 26px; pointer-events: none; }

    /* ── Panel ── */
    .af-panel {
      position: fixed;
      top: 0;
      right: 0;
      height: 100vh;
      width: var(--panel-w);
      background: var(--bg);
      box-shadow: var(--shadow);
      display: flex;
      flex-direction: column;
      pointer-events: all;
      transform: translateX(100%);
      transition: transform var(--dur) var(--ease);
      border-left: 1px solid var(--border);
      overflow: hidden;
      z-index: 2147483641;
    }
    .af-panel.open { transform: translateX(0); }

    /* ── Header ── */
    .af-header {
      background: linear-gradient(135deg, var(--header), var(--header-end));
      padding: 15px 16px;
      display: flex;
      align-items: center;
      gap: 9px;
      flex-shrink: 0;
    }
    .af-header-icon { width: 22px; height: 22px; flex-shrink: 0; }
    .af-header-title {
      font-size: 14.5px;
      font-weight: 700;
      color: var(--header-text);
      letter-spacing: -0.2px;
      flex: 1;
    }
    .af-header-actions { display: flex; gap: 6px; align-items: center; }

    /* Close (panel only) */
    .af-btn-icon {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: var(--close-bg);
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.18s;
      pointer-events: all;
      flex-shrink: 0;
    }
    .af-btn-icon:hover { background: rgba(255,255,255,0.3); }
    .af-btn-icon svg { width: 14px; height: 14px; stroke: white; fill: none; pointer-events: none; }

    /* Full close (red tint) */
    .af-btn-fullclose { background: var(--fullclose-bg); }
    .af-btn-fullclose:hover { background: var(--fullclose-hover); }

    /* ── Grid ── */
    .af-grid-wrap {
      flex: 1;
      overflow-y: auto;
      padding: 14px 13px;
      background: var(--bg2);
    }
    .af-grid-wrap::-webkit-scrollbar { width: 5px; }
    .af-grid-wrap::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }

    .af-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 9px;
    }

    /* ── Card ── */
    .af-card {
      background: var(--card-bg);
      border: 1.5px solid var(--border);
      border-radius: 12px;
      padding: 16px 6px 13px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 9px;
      cursor: pointer;
      transition: background 0.18s var(--ease), border-color 0.18s var(--ease),
                  transform 0.16s var(--ease), box-shadow 0.18s var(--ease);
      user-select: none;
      pointer-events: all;
      position: relative;
      outline: none;
    }
    .af-card:focus-visible {
      outline: 2px solid var(--card-active-border);
      outline-offset: 2px;
    }
    .af-card:hover:not(.active) {
      background: var(--card-hover);
      border-color: #c4b8ff;
      transform: translateY(-2px);
      box-shadow: 0 4px 14px rgba(108,71,255,0.12);
    }
    .af-card.active {
      background: var(--card-active-bg);
      border-color: var(--card-active-border);
      box-shadow: 0 0 0 1px var(--card-active-border),
                  0 4px 16px rgba(108,71,255,0.2);
      transform: translateY(-1px);
    }

    /* Active indicator dot */
    .af-card.active::after {
      content: '';
      position: absolute;
      top: 8px;
      right: 8px;
      width: 7px;
      height: 7px;
      background: var(--card-active-border);
      border-radius: 50%;
      box-shadow: 0 0 6px var(--card-active-border);
      animation: af-pulse 2s infinite;
    }
    @keyframes af-pulse {
      0%, 100% { opacity: 1; }
      50%       { opacity: 0.45; }
    }

    .af-card-icon {
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text);
      transition: color 0.18s;
    }
    .af-card.active .af-card-icon { color: var(--card-active-border); }
    .af-card-icon svg {
      width: 30px;
      height: 30px;
      stroke: currentColor;
      fill: none;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .af-card-label {
      font-size: 10.5px;
      font-weight: 500;
      color: var(--text);
      text-align: center;
      line-height: 1.3;
      transition: color 0.18s, font-weight 0.18s;
    }
    .af-card.active .af-card-label {
      color: var(--card-active-text);
      font-weight: 700;
    }

    /* ── Footer ── */
    .af-footer {
      padding: 11px 13px;
      background: var(--bg);
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    .af-reset-btn {
      flex: 1;
      background: var(--reset-bg);
      border: 1.5px solid var(--reset-border);
      color: var(--reset-text);
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 12.5px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      pointer-events: all;
      transition: all 0.2s var(--ease);
    }
    .af-reset-btn:hover {
      background: var(--card-active-bg);
      border-color: var(--card-active-border);
    }
    .af-reset-btn svg {
      width: 14px;
      height: 14px;
      stroke: currentColor;
      fill: none;
      stroke-width: 2;
      stroke-linecap: round;
      pointer-events: none;
    }
    .af-brand {
      font-size: 10px;
      color: var(--text-muted);
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      white-space: nowrap;
    }
    .af-brand em { color: var(--card-active-border); font-style: normal; }
  `;

  // ─── Init UI ──────────────────────────────────────────────────────────────
  AccessiFlow.initUI = function () {
    const state = AccessiFlow.state;

    // ── Shadow Host ──
    const host = document.createElement('div');
    host.id = 'accessiflow-host';
    Object.assign(host.style, {
      position:      'fixed',
      top:           '0',
      right:         '0',
      width:         '0',
      height:        '0',
      zIndex:        '2147483647',
      pointerEvents: 'none',
    });
    document.body.appendChild(host);
    AccessiFlow._host = host;

    const shadow = host.attachShadow({ mode: 'open' });

    // ── Styles ──
    const styleEl = document.createElement('style');
    styleEl.textContent = SHADOW_CSS;
    shadow.appendChild(styleEl);

    // ── Root ──
    const root = document.createElement('div');
    root.className = 'af-root' + (state.uiDark ? ' dark' : '');
    AccessiFlow._root = root;

    // ── FAB ──
    const fab = document.createElement('button');
    fab.className = 'af-fab';
    fab.setAttribute('aria-label', 'Accessibility options');
    fab.innerHTML = SVG.accessibility;
    root.appendChild(fab);
    AccessiFlow._fab = fab;

    // ── Panel ──
    const panel = document.createElement('div');
    panel.className = 'af-panel' + (state.panelOpen ? ' open' : '');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Accessibility Options');
    AccessiFlow._panel = panel;

    // Header
    const header = document.createElement('div');
    header.className = 'af-header';
    header.innerHTML = `
      <div class="af-header-icon">${SVG.accessibility}</div>
      <div class="af-header-title">Accessibility Options</div>
      <div class="af-header-actions">
        <button class="af-btn-icon af-btn-fullclose" title="Remove extension UI from this page" aria-label="Fully close extension">
          ${SVG.power}
        </button>
        <button class="af-btn-icon af-btn-close" title="Close panel" aria-label="Close panel">
          ${SVG.close}
        </button>
      </div>
    `;
    panel.appendChild(header);

    // Grid
    const gridWrap = document.createElement('div');
    gridWrap.className = 'af-grid-wrap';
    const grid = document.createElement('div');
    grid.className = 'af-grid';
    AccessiFlow._grid = grid;

    FEATURES.forEach(f => {
      const card = document.createElement('div');
      card.className = 'af-card' + (state[f.id] ? ' active' : '');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', String(!!state[f.id]));
      card.setAttribute('aria-label', f.label);
      card.setAttribute('tabindex', '0');
      card.dataset.id = f.id;
      card.innerHTML = `
        <div class="af-card-icon">${f.svg}</div>
        <div class="af-card-label">${f.label}</div>
      `;
      grid.appendChild(card);
    });

    gridWrap.appendChild(grid);
    panel.appendChild(gridWrap);

    // Footer
    const footer = document.createElement('div');
    footer.className = 'af-footer';
    footer.innerHTML = `
      <button class="af-reset-btn" aria-label="Reset all settings">
        ${SVG.reset} Reset All Settings
      </button>
      <div class="af-brand">Accessi<em>Flow</em></div>
    `;
    panel.appendChild(footer);

    root.appendChild(panel);
    shadow.appendChild(root);

    // ── Wire Events ──
    _wireFAB(fab);
    _wirePanel(panel, grid, footer);
    _restoreFABPosition(fab, state);
  };

  // ─── FAB Dragging ─────────────────────────────────────────────────────────
  function _wireFAB(fab) {
    let startX, startY, startLeft, startTop, moved = false;
    const DRAG_THRESHOLD = 5;

    fab.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();

      const rect = fab.getBoundingClientRect();
      startX    = e.clientX;
      startY    = e.clientY;
      startLeft = rect.left;
      startTop  = rect.top;
      moved     = false;

      fab.classList.add('dragging');

      const onMove = (e) => {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        if (!moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        moved = true;

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const sz = 52;

        let newLeft = Math.min(Math.max(startLeft + dx, 0), vw - sz);
        let newTop  = Math.min(Math.max(startTop  + dy, 0), vh - sz);

        fab.style.left = newLeft + 'px';
        fab.style.top  = newTop  + 'px';
        fab.style.right = 'auto';
        fab.style.transform = 'scale(1.12)';
      };

      const onUp = () => {
        fab.classList.remove('dragging');
        fab.style.transform = '';

        if (moved) {
          // Snap to nearest horizontal edge
          const rect = fab.getBoundingClientRect();
          const midX = rect.left + rect.width / 2;
          const vw   = window.innerWidth;

          if (midX > vw / 2) {
            fab.style.left  = (vw - 52) + 'px';
          } else {
            fab.style.left  = '0px';
          }

          const pos = { top: fab.style.top, left: fab.style.left };
          AccessiFlow.updateState('fabPosition', pos);
        } else {
          // It was a click — toggle panel
          AccessiFlow.openPanel();
        }

        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup',   onUp);
      };

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup',   onUp);
    });
  }

  // ─── Restore FAB Position ─────────────────────────────────────────────────
  function _restoreFABPosition(fab, state) {
    if (state.fabPosition && state.fabPosition.top && state.fabPosition.left) {
      fab.style.top   = state.fabPosition.top;
      fab.style.left  = state.fabPosition.left;
      fab.style.right = 'auto';
    } else {
      // Default: right edge, vertically centred
      fab.style.top   = '50%';
      fab.style.right = '0';
      fab.style.left  = 'auto';
      fab.style.transform = 'translateY(-50%)';
    }
  }

  // ─── Panel Events ─────────────────────────────────────────────────────────
  function _wirePanel(panel, grid, footer) {
    // Close panel (keep FAB)
    panel.querySelector('.af-btn-close').addEventListener('click', () => {
      AccessiFlow.closePanel();
    });

    // Full close (remove all UI)
    panel.querySelector('.af-btn-fullclose').addEventListener('click', () => {
      AccessiFlow.destroyUI();
    });

    // Feature card clicks
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('.af-card');
      if (!card) return;
      const id = card.dataset.id;
      AccessiFlow.toggleFeature(id);
    });

    grid.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('.af-card');
      if (!card) return;
      e.preventDefault();
      AccessiFlow.toggleFeature(card.dataset.id);
    });

    // Reset
    footer.querySelector('.af-reset-btn').addEventListener('click', () => {
      AccessiFlow.resetFeatures();
    });
  }

  // ─── Update card visual state ──────────────────────────────────────────────
  AccessiFlow.updateCardUI = function (id) {
    if (!AccessiFlow._grid) return;
    const card = AccessiFlow._grid.querySelector(`[data-id="${id}"]`);
    if (!card) return;
    const isActive = !!AccessiFlow.state[id];
    card.classList.toggle('active', isActive);
    card.setAttribute('aria-pressed', String(isActive));
  };

  // ─── Refresh all cards ────────────────────────────────────────────────────
  AccessiFlow.refreshAllCards = function () {
    if (!AccessiFlow._grid) return;
    AccessiFlow._grid.querySelectorAll('.af-card').forEach(card => {
      const id = card.dataset.id;
      const isActive = !!AccessiFlow.state[id];
      card.classList.toggle('active', isActive);
      card.setAttribute('aria-pressed', String(isActive));
    });
  };

  // ─── Panel open / close ───────────────────────────────────────────────────
  AccessiFlow.openPanel = function () {
    if (!AccessiFlow._panel) return;
    AccessiFlow._panel.classList.add('open');
    AccessiFlow.updateState('panelOpen', true);
  };

  AccessiFlow.closePanel = function () {
    if (!AccessiFlow._panel) return;
    AccessiFlow._panel.classList.remove('open');
    AccessiFlow.updateState('panelOpen', false);
  };

  // ─── Full destroy (remove all UI from page) ───────────────────────────────
  AccessiFlow.destroyUI = function () {
    // Remove page styles too
    AccessiFlow.removePageStyles();
    if (AccessiFlow._disconnectObserver) AccessiFlow._disconnectObserver();
    if (AccessiFlow._host) AccessiFlow._host.remove();
    AccessiFlow._host  = null;
    AccessiFlow._panel = null;
    AccessiFlow._fab   = null;
    AccessiFlow._grid  = null;
    AccessiFlow._root  = null;
    // Reset the injection guard so background.js can re-inject
    delete window.__accessiFlowInjected;
  };

  // ─── Dark theme sync ─────────────────────────────────────────────────────
  AccessiFlow.syncUIDark = function () {
    if (!AccessiFlow._root) return;
    AccessiFlow._root.classList.toggle('dark', !!AccessiFlow.state.darkMode);
  };
})();
