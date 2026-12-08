# DriveBy

A realistic 3D 4x4 driving simulator in the browser, featuring a VanillaSSG promotional landing page at `/` and an interactive Three.js + cannon-es simulator at `/game/`.

## Features (Milestone 1)
- **Promotional Landing Page (`/`)**: Zero-hydration VanillaSSG layout with theme switcher, Privacy/Terms pages, and Buy Me a Coffee support link.
- **Ford F-150 Style 4x4 Pickup**: Procedural 3D crew-cab truck with articulating wheels and brake/reverse lights.
- **Raycast Suspension & Physics**: Flat proving ground with scatterable physics crates, weight transfer, and 4WD traction.
- **6-Speed Drivetrain**: Selectable Automatic and Manual (`E`/`Q`) shifting with realistic RPM and torque curve.
- **Procedural V8 Audio**: Pure Web Audio API engine synthesizer modulated by RPM, throttle load, and gear shifts.

## Commands
- `npm run dev` — Start local Vite + VanillaSSG dev server
- `npm run build` — Run SSG pipeline and production Vite build to `dist/`
