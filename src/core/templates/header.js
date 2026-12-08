/**
 * Header Sub-Template
 * Renders the frosted top landmark, DriveBy brand mark, navigation links, and 3-style swatch pill.
 */

import { getNavHtml } from './nav.js';

export function getHeaderHtml(currentPath = '/') {
  const navHtml = getNavHtml(currentPath);

  return `<header class="site-header">
  <div class="header-container">
    <a href="/" class="brand-logo" aria-label="DriveBy Home">
      <svg class="logo-mark" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 13l2-5h9l4 5h3v4h-2" />
        <path d="M5 17H3v-4" />
        <circle cx="7.5" cy="17.5" r="2.5" />
        <circle cx="16.5" cy="17.5" r="2.5" />
        <path d="M10 17.5h4" />
      </svg>
      <span class="logo-text">DriveBy</span>
    </a>
    ${navHtml}
    <div class="header-actions">
      <div class="theme-switcher-pill" role="group" aria-label="Theme Switcher">
        <button type="button" class="theme-swatch-btn" data-theme="paper" title="Calm Paper" aria-label="Switch to Calm Paper theme" aria-pressed="true" style="--swatch-bg: #0f766e; --swatch-accent: #ff6440;"></button>
        <button type="button" class="theme-swatch-btn" data-theme="expressive" title="Material Expressive" aria-label="Switch to Material Expressive theme" aria-pressed="false" style="--swatch-bg: #d6ebe4; --swatch-accent: #0d9488;"></button>
        <button type="button" class="theme-swatch-btn" data-theme="graphite" title="Dark Graphite" aria-label="Switch to Dark Graphite theme" aria-pressed="false" style="--swatch-bg: #111518; --swatch-accent: #2dd4bf;"></button>
      </div>
      <button id="mobile-menu-btn" class="mobile-menu-btn" aria-label="Toggle navigation menu" aria-expanded="false">
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
      </button>
    </div>
  </div>
</header>`;
}
