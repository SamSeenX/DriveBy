import { createPhysicsWorld } from './physics.js';
import { createWorld } from './world.js';
import { createF150Vehicle } from './vehicle.js';
import { createDrivetrain } from './drivetrain.js';
import { createEngineAudio } from './audio.js';
import { createCameraRig } from './camera.js';
import { createControls } from './controls.js';
import { createHud } from './hud.js';
import { createDebugView } from './debug-view.js';

function bootSimulator() {
  const canvas = document.getElementById('sim-canvas');
  if (!canvas) return;

  const physics = createPhysicsWorld();
  const world = createWorld(canvas, physics);
  const truck = createF150Vehicle(world.scene, physics);
  const drivetrain = createDrivetrain();
  const audio = createEngineAudio();
  const cameraRig = createCameraRig(canvas);
  const debugView = createDebugView(world.scene, physics, truck.vehicle);

  const actions = {
    onFirstInteract: () => audio.unlock(),
    onShiftUp: () => drivetrain.shiftUp(),
    onShiftDown: () => drivetrain.shiftDown(),
    onToggleMode: () => drivetrain.toggleMode(),
    onCycleCamera: () => cameraRig.cycleMode(),
    onToggleAudio: () => audio.toggleMute(),
    onToggleDebug: () => debugView.toggle(),
    onReset: () => {
      truck.reset();
      drivetrain.reset();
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
    controls.destroy();
    cameraRig.destroy();
    audio.destroy();
  });
}

document.addEventListener('DOMContentLoaded', bootSimulator);
