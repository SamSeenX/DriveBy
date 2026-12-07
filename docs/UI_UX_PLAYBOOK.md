# VanillaSSG UI/UX & Theming Playbook

A practical design and layout standard for building fast, attractive, and usable static sites with pure Vanilla CSS and JavaScript, without third-party UI frameworks or CSS bloat.

---

## 1. Core Design Philosophy

- **Deference to Content:** Let the actual content (articles, benchmarks, media previews, code blocks) remain the visual focal point. Interface chrome stays quiet.
- **Tonal Depth Over Borders:** Separate UI layers by stepping surface tones (`--color-bg` -> `--color-surface-alt` -> `--color-surface`) instead of drawing `1px solid` wireframe boxes around every element.
- **Frosted Spatial Chrome:** Sticky headers and floating overlays use translucent backgrounds (`--color-header-bg`, `--color-float-bg`) paired with `backdrop-filter: blur(16px)` and `-webkit-backdrop-filter: blur(16px)`.
- **Spend Boldness in One Place:** Reserve high-contrast primary accents for actions and key metrics. Keep headings and labels in clean sentence case instead of tracked-out ALL-CAPS eyebrows.
- **Tactile Motion:** Respond to interaction with subtle press scale (`scale(0.95)` to `scale(0.985)`), smooth drawer/sheet transitions, and full `prefers-reduced-motion` support.

---

## 2. Three-Style Theme Contract (`data-ui`)

All visual tokens live in `src/styles/tokens.css` and switch cleanly via `document.documentElement.dataset.ui` with zero runtime overhead:

| Axis | `paper` (Calm Paper Studio) | `expressive` (Material Expressive) | `graphite` (Dark Graphite Studio) |
| :--- | :--- | :--- | :--- |
| **Best For** | Editorial pages, docs, daytime reading | Consumer utilities, showcase galleries | Evening reading, media/code inspection |
| **Canvas (`--color-bg`)** | Warm stone `#f4f3ef` | Airy mist `#eef4f2` | Deep charcoal `#111518` |
| **Tray (`--color-surface-alt`)** | Warm sand `#eceae3` | Tonal mint `#ddebe7` | Slate `#252d34` |
| **Card (`--color-surface`)** | Crisp `#ffffff` + soft shadow | Crisp `#ffffff` + `0px` border | Elevated `#1b2126` + subtle 7% hairline |
| **Primary Accent (`--color-accent`)** | Deep teal `#0f766e` (`#ffffff` ink) | Vibrant teal `#0c7c72` (`#ffffff` ink) | Luminous mint `#2dd4bf` (`#0a1f1c` ink) |
| **Secondary Accent (`--color-accent-2`)** | Warm coral `#b8371a` ink | Soft indigo `#4338ca` ink | Soft apricot `#fdba74` ink |
| **Radius & Motion** | `16px` cards, crisp ease | `22px` cards, bouncy spring | `16px` cards, crisp ease |

### Primary vs Secondary Accent Logic
- **Primary Accent (`--color-accent`, `--color-accent-ink`, `--color-accent-soft`):**
  - Strictly for interactive actions and focal data: solid primary CTA buttons (`background: --color-accent; color: --color-accent-ink`), secondary action pills (`background: --color-surface; color: --color-accent`), active nav links, focus rings, copy-success pills, key metric numbers, and positive benchmark highlights.
- **Secondary Accent (`--color-accent-2`, `--color-accent-2-soft`, `--color-accent-2-ink`):**
  - Strictly for passive categorization and metadata: card category pills, folio tags, and subsection markers (`01 · Architecture`) so metadata never competes visually with primary CTAs.
- **Contrast Rule:** Always pair solid primary buttons with `--color-accent-ink` (never hardcoded `#ffffff`) so both light and dark modes meet at least `4.5:1` WCAG AA contrast.

---

## 3. Do's and Don'ts

### System Dialogs & Form Controls
- **DON'T** use blocking native browser dialogs (`window.alert()`, `window.confirm()`, `window.prompt()`). They break theme cohesion, cannot be styled, and feel jarring.
- **DO** build lightweight themed modal overlays, slide-up action sheets (with `Escape`, backdrop tap, and focus trap), and non-blocking floating toasts using `--color-float-bg` and `--card-shadow`.
- **DON'T** drop in raw unstyled `<select>` dropdowns, default OS checkboxes (`<input type="checkbox">`), or default radio buttons.
- **DO** replace them with visual swatch pills, segmented pill toggles, or custom-styled accessible controls (`appearance: none` styled with `--color-accent`, `--color-surface-alt`, and `44px` minimum hit targets).

### Layout & Visual Hierarchy
- **DON'T** wrap every card, table, and stat block in `1px solid` wireframe borders (`Boxed Wireframe Syndrome`).
- **DO** use tonal contrast (`--color-surface` cards on `--color-bg` canvas) and recessed tinted cover trays (`--color-surface-alt` with `10px–12px` top/side padding) for images and SVG previews.
- **DON'T** attach multi-button text footers (`Edit | Share | Delete`) directly to gallery cards, use tracked-out ALL-CAPS eyebrows everywhere, or drop raw emojis (`⚡`, `🌙`, `📖`) into UI chrome and buttons.
- **DO** keep cards focused (media tray + compact tag + title + 1 short description), use crisp monochrome inline SVG icons (`stroke="currentColor"`) paired with short labels, and write headings in natural sentence case.

### Performance, Ergonomics & Modularity
- **DON'T** introduce runtime CSS/JS frameworks, inline `onmouseover` handlers, or unguarded `localStorage` reads that flash the wrong theme on load.
- **DO** keep the tiny synchronous `<head>` theme script for zero-FOUC auto-detection (`app-theme` + `prefers-color-scheme`), enforce `min-height: 44px` touch targets, support `env(safe-area-inset-*)`, and keep every CSS/JS file under `200` lines.

---

## 4. 100/100 Lighthouse & Performance Guardrails

- **Zero Render-Blocking Assets:** Keep total CSS within `CSS_INLINE_LIMIT` (`24 KB` raw / ~`5 KB` gzipped) and JS within `JS_INLINE_LIMIT` (`5 KB`) in `vite.config.js`. Watch the `[Smart Asset Inliner]` build output for `CSS: Inlined, JS: Inlined` and `[Lighthouse Guard]` warnings.
- **Responsive Image `sizes`:** Match `<picture>` `sizes` to rendered widths (`(max-width: 480px) 480px, (max-width: 1024px) 768px, 1072px`) with explicit `width`, `height`, and `aspect-ratio` so mobile/tablet viewports never download oversized `1200w` files.
- **Soft-Badge Contrast:** Never use `--color-accent` directly as text on `--color-accent-soft`. Always use `--color-accent-soft-ink` for soft badges/status pills and `--color-accent-ink` for solid buttons.

---

## 5. Pre-Ship Quality Checklist

- [ ] No `1px` wireframe borders where tonal surfaces already separate cleanly
- [ ] Zero native `alert()` / `confirm()` / `prompt()` or unstyled `<select>` / checkbox / radio controls
- [ ] Primary accent reserved for actions/metrics, secondary accent reserved for metadata/tags
- [ ] At least `4.5:1` contrast verified across `paper`, `expressive`, and `graphite`
- [ ] Frosted sticky header includes both `backdrop-filter` and `-webkit-backdrop-filter`
- [ ] Every CSS and JS file strictly under `200` lines
