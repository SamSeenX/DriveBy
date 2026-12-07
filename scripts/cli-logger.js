/**
 * Zero-Dependency ANSI CLI Logger
 * Formats SSG pipeline output with section headers, aligned badges, sub-items, and timing.
 */
const useColor = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;

const code = (c, text) => (useColor ? `\x1b[${c}m${text}\x1b[0m` : text);

export const cli = {
  banner(title, subtitle = '') {
    const head = code('1;36', `⚡ ${title}`);
    const sub = subtitle ? code('2', ` · ${subtitle}`) : '';
    console.log(`\n${head}${sub}`);
  },
  section(name) {
    console.log(`\n  ${code('1;34', name)}`);
  },
  step(label, detail, ms) {
    const ok = code('32', '✓');
    const tag = code('1;37', label.padEnd(13));
    const info = code('2', detail);
    const time = code('36', `${ms}ms`);
    console.log(`    ${ok} ${tag} ${info} ${time}`);
  },
  sub(detail) {
    console.log(`      ${code('2', `└─ ${detail}`)}`);
  },
  warn(label, detail) {
    const icon = code('33', '⚠');
    const tag = code('1;33', label.padEnd(13));
    console.warn(`    ${icon} ${tag} ${detail}`);
  },
  fail(label, message) {
    const icon = code('31', '✖');
    const tag = code('1;31', label.padEnd(13));
    console.error(`    ${icon} ${tag} ${message}`);
  },
  done(totalMs) {
    console.log(code('2', `\n  Pipeline ready in ${totalMs}ms\n`));
  }
};
