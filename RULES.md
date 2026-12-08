# Project Rules

1. **200-Line Limit**: Every `.js`, `.css`, and `.html` source file must stay strictly under 200 lines.
2. **Landing Page Separation**: Keep `/` zero-hydration (no Three.js/Cannon imports on the landing page). Load 3D/physics modules only on `/game/`.
3. **Git Workflow**: Develop on `feature/<name>` branches, merge via PR into `main`, and fast-forward `deploy` only when deploying.
4. **OpenGraph Standard**: Keep `og-thumbnail.png` as a compact 1:1 square (`256x256`) with `twitter:card` set to `summary`.
