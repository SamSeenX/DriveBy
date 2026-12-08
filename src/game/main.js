import { createPhysicsWorld } from './physics.js';
import { createWorld } from './world.js';
import { createF150Vehicle } from './vehicle.js';
import { createDrivetrain } from './drivetrain.js';
import { createEngineAudio } from './audio.js';
import { createCameraRig } from './camera.js';
import { createControls } from './controls.js';
import { createHud } from './hud.js';
import { createDebugView } from './debug-view.js';
import { createShowroom } from './showroom.js';
import { VEHICLES } from './vehicles/catalog.js';
import { MAPS } from './maps/catalog.js';

function bootSimulator() {
  const canvas = document.getElementById('sim-canvas');
  if (!canvas) return;

  const physics = createPhysicsWorld();
  const world = createWorld(canvas);
  const cameraRig = createCameraRig(canvas);
  const drivetrain = createDrivetrain();
  const audio = createEngineAudio();
  const showroom = createShowroom(world.scene, cameraRig.camera, canvas);

  let truck = null;
  let mode = 'showroom';
  const debugView = createDebugView(world.scene, physics, { debugEnabled: false, debugRays: [] });

  const showroomUi = document.getElementById('showroom-ui');
  const drivingHud = document.getElementById('driving-hud');
  const rigNameEl = document.getElementById('rig-name');
  const rigSubEl = document.getElementById('rig-sub');
  const rigTabs = document.querySelectorAll('.rig-tab');
  const mapTabs = document.querySelectorAll('.map-tab');
  const driveBtn = document.getElementById('btn-drive-rig');

  let selectedMapIdx = 0;

  function selectMap(idx) {
    selectedMapIdx = idx;
    const mapSpec = MAPS[idx];
    world.loadMap(mapSpec, physics);
    mapTabs.forEach((btn, i) => btn.classList.toggle('is-active', i === idx));
    if (driveBtn) {
      driveBtn.disabled = mapSpec.comingSoon;
      driveBtn.textContent = mapSpec.comingSoon ? 'City Coming Soon' : 'Drive This Rig';
    }
  }

  selectMap(0);

  function syncShowroomUi(spec, idx) {
    if (rigNameEl) rigNameEl.textContent = spec.name;
    if (rigSubEl) rigSubEl.textContent = `${spec.subtitle} · ${spec.badge}`;
    rigTabs.forEach((btn, i) => btn.classList.toggle('is-active', i === idx));
  }

  showroom.onSelect(syncShowroomUi);
  syncShowroomUi(VEHICLES[0], 0);

  function startDriving() {
    const spec = showroom.getSelected();
    truck?.destroy();
    truck = createF150Vehicle(world.scene, physics, spec);
    debugView.setVehicle(truck.vehicle);
    drivetrain.reset();
    showroom.setVisible(false);
    cameraRig.setOrbitEnabled(true);
    if (showroomUi) showroomUi.hidden = true;
    if (drivingHud) drivingHud.hidden = false;
    mode = 'driving';
    audio.unlock();
  }

  function openShowroom() {
    document.exitPointerLock?.();
    truck?.destroy();
    truck = null;
    mode = 'showroom';
    cameraRig.setOrbitEnabled(false);
    showroom.setVisible(true);
    if (showroomUi) showroomUi.hidden = false;
    if (drivingHud) drivingHud.hidden = true;
  }

  document.getElementById('btn-prev-rig')?.addEventListener('click', () => showroom.prev());
  document.getElementById('btn-next-rig')?.addEventListener('click', () => showroom.next());
  document.getElementById('btn-drive-rig')?.addEventListener('click', startDriving);
  document.getElementById('btn-garage')?.addEventListener('click', openShowroom);
  rigTabs.forEach((btn) => btn.addEventListener('click', () => showroom.select(Number(btn.dataset.idx))));
  mapTabs.forEach((btn) => btn.addEventListener('click', () => selectMap(Number(btn.dataset.map))));

  const actions = {
    onFirstInteract: () => { if (mode === 'driving') audio.unlock(); },
    onShiftUp: () => { if (mode === 'driving') drivetrain.shiftUp(); },
    onShiftDown: () => { if (mode === 'driving') drivetrain.shiftDown(); },
    onToggleMode: () => { if (mode === 'driving') drivetrain.toggleMode(); },
    onCycleCamera: () => { if (mode === 'driving') cameraRig.cycleMode(); },
    onToggleAudio: () => audio.toggleMute(),
    onToggleDebug: () => { if (mode === 'driving') debugView.toggle(); },
    onReset: () => {
      if (mode === 'driving' && truck) {
        truck.reset();
        drivetrain.reset();
      }
    }
  };

  const controls = createControls(actions);
  const hud = createHud(actions);

  function onResize() {
    world.resize();
    cameraRig.resize();
  }
  window.addEventListener('resize', onResize);

  let lastTime = performance.now();
  let rafId = 0;

  function frame(now) {
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (mode === 'showroom') {
      showroom.update(dt);
      world.update(cameraRig.camera.position);
      world.renderer.render(world.scene, cameraRig.camera);
      return;
    }

    const input = controls.getInput();
    const forwardSpeed = truck.getForwardSpeed();
    const driveState = drivetrain.update(dt, input.throttle, input.brake, forwardSpeed);

    truck.applyControls(dt, input, driveState);
    physics.world.step(1 / 60, dt, 3);
    truck.syncVisuals(dt, forwardSpeed);
    debugView.update();

    world.update(truck.chassisMesh.position);
    cameraRig.update(dt, truck.chassisMesh, forwardSpeed);
    audio.update(driveState.rpm, input.throttle, driveState.isShifting);
    hud.update(driveState, cameraRig.getModeName(), audio.isActive());

    world.renderer.render(world.scene, cameraRig.camera);
  }

  rafId = requestAnimationFrame(frame);

  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', onResize);
    showroom.destroy();
    controls.destroy();
    cameraRig.destroy();
    audio.destroy();
  });
}

document.addEventListener('DOMContentLoaded', bootSimulator);
