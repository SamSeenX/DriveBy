/**
 * Zero-FOUC 3-Style Theme Manager (paper | expressive | graphite)
 * Syncs data-ui attribute, colorScheme, and swatch pill state with localStorage.
 */
const THEMES = {
  paper: { bg: '#f4f3ef', scheme: 'light' },
  expressive: { bg: '#eef4f2', scheme: 'light' },
  graphite: { bg: '#111518', scheme: 'dark' }
};

export class ThemeManager {
  constructor() {
    this.storageKey = 'app-theme';
    this.theme = 'paper';
  }

  detectInitialTheme() {
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved && THEMES[saved]) return saved;
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      return prefersDark ? 'graphite' : 'paper';
    } catch {
      return 'paper';
    }
  }

  init() {
    const rootTheme = document.documentElement.dataset.ui;
    this.theme = (rootTheme && THEMES[rootTheme]) ? rootTheme : this.detectInitialTheme();
    this.applyTheme(this.theme, false);
    this.setupListeners();
  }

  applyTheme(theme, persist = true) {
    if (!THEMES[theme]) return;
    this.theme = theme;
    const root = document.documentElement;
    root.dataset.ui = theme;
    root.style.backgroundColor = THEMES[theme].bg;
    root.style.colorScheme = THEMES[theme].scheme;

    if (persist) {
      try {
        localStorage.setItem(this.storageKey, theme);
      } catch {
        // Ignore storage quota or private browsing errors
      }
    }

    document.querySelectorAll('.theme-swatch-btn').forEach((btn) => {
      const isActive = btn.dataset.theme === theme;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  }

  setupListeners() {
    const switcher = document.querySelector('.theme-switcher-pill');
    if (!switcher) return;

    switcher.addEventListener('click', (e) => {
      const btn = e.target.closest('.theme-swatch-btn');
      if (btn && btn.dataset.theme) {
        this.applyTheme(btn.dataset.theme);
      }
    });
  }
}

export const themeManager = new ThemeManager();
export default themeManager;
