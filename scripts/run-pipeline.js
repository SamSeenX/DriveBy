/**
 * Unified SSG Pipeline Runner
 * Runs grouped build/dev pre-render steps with sub-details before launching Vite.
 */
import fs from 'fs';
import { execFileSync, spawnSync } from 'child_process';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { cli } from './cli-logger.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(resolve(ROOT_DIR, 'package.json'), 'utf8'));

const mode = process.argv[2] === 'build' ? 'build' : 'dev';

const SECTIONS = [
  ...(mode === 'dev'
    ? [{ title: 'Environment', steps: [{ label: 'Updates', script: 'scripts/check-updates.js' }] }]
    : []),
  {
    title: 'Assets & Media',
    steps: [
      { label: 'Images', script: 'scripts/optimize-images.js' },
      { label: 'OG Cards', script: 'scripts/generate-og-cards.js' }
    ]
  },
  {
    title: 'Content & Routes',
    steps: [
      { label: 'Pages', script: 'scripts/generate-pages.js' },
      { label: 'Changelog', script: 'scripts/generate-changelog.js' }
    ]
  },
  {
    title: 'SEO & Discovery',
    steps: [
      { label: 'Robots', script: 'scripts/generate-robots.js' },
      { label: 'Sitemap', script: 'scripts/generate-sitemap.js' },
      { label: 'RSS Feed', script: 'scripts/generate-feed.js' },
      { label: 'Cross-Links', script: 'scripts/run-cross-linking.js' },
      ...(mode === 'build' ? [{ label: 'Layout', script: 'scripts/sync-layout.js' }] : []),
      { label: 'SEO Meta', script: 'scripts/sync-seo-meta.js' }
    ]
  }
];

const parseLines = (raw) => {
  const lines = raw.trim().split('\n').filter(Boolean).map((l) => l.replace(/^\[[^\]]+\]\s*/, ''));
  if (lines.length === 0) return { main: 'Synced', subs: [] };
  return { main: lines[lines.length - 1], subs: lines.slice(0, -1) };
};

cli.banner(`VanillaSSG v${pkg.version}`, mode === 'build' ? 'Production Build' : 'Dev Server');

const startAll = Date.now();
for (const section of SECTIONS) {
  cli.section(section.title);
  for (const step of section.steps) {
    const t0 = Date.now();
    try {
      const out = execFileSync(process.execPath, [resolve(ROOT_DIR, step.script)], {
        cwd: ROOT_DIR,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe']
      });
      const { main, subs } = parseLines(out);
      cli.step(step.label, main, Date.now() - t0);
      subs.forEach((line) => cli.sub(line));
    } catch (err) {
      cli.fail(step.label, err.stderr?.toString().trim() || err.message);
      process.exit(1);
    }
  }
}

cli.done(Date.now() - startAll);

const viteArgs = mode === 'build' ? ['build'] : [];
const viteBin = resolve(ROOT_DIR, 'node_modules', '.bin', 'vite');
const viteResult = spawnSync(viteBin, viteArgs, { cwd: ROOT_DIR, stdio: 'inherit' });
process.exit(viteResult.status ?? 0);
