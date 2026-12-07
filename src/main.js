import { themeManager } from './core/theme-manager.js';
import { initPlaybookDemo } from './core/playbook-demo.js';

function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const nav = document.getElementById('site-nav');
  if (!menuBtn || !nav) return;

  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = nav.classList.toggle('is-open');
    menuBtn.classList.toggle('is-active', isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', (e) => {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) {
      nav.classList.remove('is-open');
      menuBtn.classList.remove('is-active');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

function initCopyButtons() {
  const copyBtn = document.getElementById('copy-cmd-btn');
  const codeEl = document.getElementById('copy-cmd-text');
  if (!copyBtn || !codeEl) return;

  copyBtn.addEventListener('click', async () => {
    const text = codeEl.innerText.trim();
    const labelEl = copyBtn.querySelector('.copy-label') || copyBtn;
    const originalText = labelEl.textContent;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback visual confirmation even if clipboard permission is restricted
    }

    labelEl.textContent = 'Copied';
    copyBtn.classList.add('is-copied');
    setTimeout(() => {
      labelEl.textContent = originalText;
      copyBtn.classList.remove('is-copied');
    }, 1800);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  themeManager.init();
  initMobileMenu();
  initCopyButtons();
  initPlaybookDemo();
});
