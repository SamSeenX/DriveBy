import * as THREE from 'three';

const MODES = [
  { name: 'Chase', distance: 8.8, height: 3.1, lookY: 1.15, lookAhead: -3.2 },
  { name: 'Far Chase', distance: 12.8, height: 4.8, lookY: 1.0, lookAhead: -3.0 },
  { name: 'Hood', distance: 0.75, height: 1.58, lookY: 1.38, lookAhead: -14 }
];

/**
 * Smoothly damped 3D camera rig with gentle GTA-style free mouse-move orbit
 * and automatic re-centering when driving forward.
 */
export function createCameraRig(canvas) {
  const camera = new THREE.PerspectiveCamera(
    62,
    window.innerWidth / window.innerHeight,
    0.2,
    400
  );
  camera.position.set(0, 4, 10);

  let modeIndex = 0;
  let orbitEnabled = false;
  let targetYaw = 0;
  let targetPitch = 0;
  let yawOffset = 0;
  let pitchOffset = 0;
  let zoomOffset = 0;
  let lastX = null;
  let lastY = null;
  let mouseIdleTime = 1;

  const smoothPos = new THREE.Vector3(0, 4, 10);
  const smoothLook = new THREE.Vector3(0, 1, 0);

  function onMouseMove(e) {
    if (!orbitEnabled || MODES[modeIndex].name === 'Hood') return;
    if (lastX === null || lastY === null) {
      lastX = e.clientX;
      lastY = e.clientY;
      return;
    }
    const dx = e.movementX || (e.clientX - lastX);
    const dy = e.movementY || (e.clientY - lastY);
    lastX = e.clientX;
    lastY = e.clientY;

    if (Math.abs(dx) > 0 || Math.abs(dy) > 0) {
      targetYaw -= dx * 0.0018;
      targetPitch = Math.max(-0.2, Math.min(0.6, targetPitch + dy * 0.0014));
      mouseIdleTime = 0;
    }
  }

  function onCanvasClick() {
    if (orbitEnabled && document.pointerLockElement !== canvas) {
      canvas?.requestPointerLock?.();
    }
  }

  function onWheel(e) {
    if (MODES[modeIndex].name === 'Hood') return;
    zoomOffset = Math.max(-3.0, Math.min(5.5, zoomOffset + e.deltaY * 0.004));
  }

  window.addEventListener('mousemove', onMouseMove);
  if (canvas) {
    canvas.addEventListener('click', onCanvasClick);
    canvas.addEventListener('wheel', onWheel, { passive: true });
  }

  function cycleMode() {
    modeIndex = (modeIndex + 1) % MODES.length;
    targetYaw = 0;
    targetPitch = 0;
    yawOffset = 0;
    pitchOffset = 0;
    zoomOffset = 0;
    return MODES[modeIndex].name;
  }

  function update(dt, targetMesh, forwardSpeedMs = 0) {
    const mode = MODES[modeIndex];
    mouseIdleTime += dt;

    if (mode.name === 'Hood') {
      const desiredPos = new THREE.Vector3(0, mode.height, -mode.distance)
        .applyQuaternion(targetMesh.quaternion)
        .add(targetMesh.position);
      const desiredLook = new THREE.Vector3(0, mode.lookY, mode.lookAhead)
        .applyQuaternion(targetMesh.quaternion)
        .add(targetMesh.position);
      camera.position.copy(desiredPos);
      camera.lookAt(desiredLook);
      return;
    }

    // Slowly auto-center camera behind truck when driving and mouse is idle
    if (mouseIdleTime > 0.65 && Math.abs(forwardSpeedMs) > 0.6) {
      const speedFactor = Math.min(1, Math.abs(forwardSpeedMs) / 10);
      const recenterRate = dt * 1.1 * speedFactor;
      targetYaw += (0 - targetYaw) * Math.min(1, recenterRate);
      targetPitch += (0 - targetPitch) * Math.min(1, recenterRate * 0.8);
    }

    // Smoothly damp mouse orbit angles
    const orbitDamp = Math.min(1, dt * 6.5);
    yawOffset += (targetYaw - yawOffset) * orbitDamp;
    pitchOffset += (targetPitch - pitchOffset) * orbitDamp;

    const dist = mode.distance + zoomOffset;
    const basePitch = Math.atan2(mode.height - mode.lookY, dist);
    const totalPitch = Math.max(0.08, Math.min(0.95, basePitch + pitchOffset));

    const localOffset = new THREE.Vector3(
      Math.sin(yawOffset) * Math.cos(totalPitch) * dist,
      mode.lookY + Math.sin(totalPitch) * dist,
      Math.cos(yawOffset) * Math.cos(totalPitch) * dist
    );

    const desiredPos = localOffset.applyQuaternion(targetMesh.quaternion).add(targetMesh.position);
    const desiredLook = new THREE.Vector3(0, mode.lookY, mode.lookAhead)
      .applyQuaternion(targetMesh.quaternion)
      .add(targetMesh.position);

    smoothPos.lerp(desiredPos, Math.min(1, dt * 8.0));
    smoothLook.lerp(desiredLook, Math.min(1, dt * 10.5));

    camera.position.copy(smoothPos);
    camera.lookAt(smoothLook);
  }

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }

  function destroy() {
    window.removeEventListener('mousemove', onMouseMove);
    if (canvas) {
      canvas.removeEventListener('click', onCanvasClick);
      canvas.removeEventListener('wheel', onWheel);
    }
  }

  function setOrbitEnabled(val) {
    orbitEnabled = val;
    if (!val) {
      targetYaw = 0;
      targetPitch = 0;
    }
  }

  return { camera, cycleMode, update, resize, destroy, setOrbitEnabled, getModeName: () => MODES[modeIndex].name };
}
