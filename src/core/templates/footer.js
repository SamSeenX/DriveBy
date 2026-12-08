/**
 * Footer Sub-Template
 * Renders a compact, balanced minimalist footer with DriveBy brand, quick links, and legal row.
 */

export function getFooterHtml() {
  const currentYear = new Date().getFullYear();
  return `<footer class="site-footer">
  <div class="footer-container">
    <div class="footer-brand">
      <div class="footer-logo">
        <svg class="logo-mark" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 13l2-5h9l4 5h3v4h-2" />
          <path d="M5 17H3v-4" />
          <circle cx="7.5" cy="17.5" r="2.5" />
          <circle cx="16.5" cy="17.5" r="2.5" />
          <path d="M10 17.5h4" />
        </svg>
        <span>DriveBy</span>
      </div>
      <p class="footer-tagline">Realistic 3D 4x4 driving simulator in your browser.</p>
    </div>
    <nav class="footer-links" aria-label="Footer Navigation">
      <a href="/">Home</a>
      <a href="/game/">Launch Game</a>
      <a href="/about.html">About</a>
      <a href="/changelog.html">Changelog</a>
      <a href="https://buymeacoffee.com/samseen" target="_blank" rel="noopener noreferrer">Buy Me a Coffee ↗</a>
    </nav>
  </div>
  <div class="footer-bottom">
    <p class="footer-credit">
      <span>&copy; ${currentYear} DriveBy Simulator. Made with</span>
      <svg class="heart-icon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-label="love">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
      <span>by <a href="https://buymeacoffee.com/samseen" target="_blank" rel="noopener noreferrer">SamSeen</a>.</span>
    </p>
    <div class="footer-legal">
      <a href="/privacy.html">Privacy</a>
      <a href="/terms.html">Terms</a>
      <a href="https://buymeacoffee.com/samseen" target="_blank" rel="noopener noreferrer">Support ☕</a>
    </div>
  </div>
</footer>`;
}
