# DriveBy — Architecture & Memory Record

## Core Architecture
- **Landing & Static Pages (`/`)**: Built on **VanillaSSG** (`Vite 6` + Vanilla JS + sub-200-line modular templates in `src/core/templates/`). Zero client hydration overhead on marketing, About, Privacy, and Terms pages for fast load and future AdSense readiness.
- **3D Driving Simulator (`/game/`)**: Isolated Vite entry (`game/index.html`) that loads `Three.js` + `cannon-es` only when the user launches the game.

## Simulator Module Map (`src/game/`)
- `main.js`: Fixed-timestep game loop (`requestAnimationFrame` + `world.step(1/60, dt, 3)`) and lifecycle cleanup.
- `physics.js`: `CANNON.World` with `SAPBroadphase` and tuned `ContactMaterial`s for tire-ground and chassis-box collisions.
- `world.js`: Daylight Three.js scene, directional shadow map tracking the truck, procedural grid ground plane, and scattered physics crates.
- `f150-model.js`: Procedural 3D Ford F-150 style 4x4 SuperCrew mesh (twin-bar grille, LED headlights, crew cab, pickup bed, brake/reverse lights, and 4x4 tires).
- `vehicle.js`: `CANNON.RaycastVehicle` 4WD setup (2150 kg chassis, 40/60 front/rear torque split, independent suspension stiffness/damping, progressive speed-sensitive steering).
- `drivetrain.js`: 5.0L V8 torque curve + 6-speed + R/N transmission with Automatic and Manual shifting.
- `audio.js`: Procedural Web Audio V8 synthesizer (dual sawtooth/triangle firing harmonics, intake noise, dynamic low-pass filter, shift cut).
- `camera.js`: Damped Chase, Far Chase, and Hood camera rig.
- `controls.js` & `hud.js`: Keyboard + mobile touch input and live speed/RPM/gear HUD.
