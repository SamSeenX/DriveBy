import * as THREE from 'three';
import { createToonMat, addOutline } from './toon-helpers.js';

const UP = new THREE.Vector3(0, 1, 0);

function createUnitCylinder(radius, mat, outline = true) {
  const geo = new THREE.CylinderGeometry(radius, radius, 1, 10);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  if (outline) addOutline(mesh, 1.06);
  return mesh;
}

function createCoilSpring(mat) {
  const points = [];
  const turns = 5;
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 2 * turns;
    points.push(new THREE.Vector3(Math.cos(angle) * 0.085, t - 0.5, Math.sin(angle) * 0.085));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 44, 0.02, 6, false);
  return new THREE.Mesh(geo, mat);
}

function orientBetween(mesh, a, b, scaleLen = true) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = Math.max(0.05, dir.length());
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  if (scaleLen) mesh.scale.set(1, len, 1);
}

/**
 * Builds and animates the 4x4 hardware undercarriage:
 * solid front/rear axles, differential pumpkins, 4-link control arms,
 * telescoping shock absorbers, and compressing coil springs.
 */
export function createSuspensionRig(scene, chassisMesh, wheelMeshes, spec) {
  const axleMat = createToonMat('#334155');
  const shockBodyMat = createToonMat('#fbbf24');
  const pistonMat = createToonMat('#e2e8f0');
  const springMat = createToonMat('#ef4444');
  const armMat = createToonMat('#1e242d');

  // Front & rear solid axle tubes + center differential housings
  const axles = [0, 1].map(() => {
    const tube = createUnitCylinder(0.075, axleMat);
    const diff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), axleMat);
    addOutline(diff, 1.06);
    scene.add(tube, diff);
    return { tube, diff };
  });

  // 4 corners: telescoping shock body, chrome piston, coil spring, and control arm
  const fz = spec ? spec.frontZ + 0.06 : -1.32;
  const rz = spec ? spec.rearZ - 0.06 : 1.26;
  const frameShockMounts = [
    new THREE.Vector3(-0.62, 0.14, fz),
    new THREE.Vector3(0.62, 0.14, fz),
    new THREE.Vector3(-0.62, 0.14, rz),
    new THREE.Vector3(0.62, 0.14, rz)
  ];
  const frameArmMounts = [
    new THREE.Vector3(-0.52, -0.02, -0.45),
    new THREE.Vector3(0.52, -0.02, -0.45),
    new THREE.Vector3(-0.52, -0.02, 0.45),
    new THREE.Vector3(0.52, -0.02, 0.45)
  ];

  const corners = [0, 1, 2, 3].map(() => {
    const shockUpper = createUnitCylinder(0.042, shockBodyMat, false);
    const shockLower = createUnitCylinder(0.026, pistonMat, false);
    const spring = createCoilSpring(springMat);
    const arm = createUnitCylinder(0.036, armMat, false);
    scene.add(shockUpper, shockLower, spring, arm);
    return { shockUpper, shockLower, spring, arm };
  });

  function update() {
    const wPos = wheelMeshes.map((w) => w.position);

    // Update front (0-1) and rear (2-3) solid axle beams
    for (let a = 0; a < 2; a++) {
      const left = wPos[a * 2];
      const right = wPos[a * 2 + 1];
      orientBetween(axles[a].tube, left, right, true);
      axles[a].diff.position.copy(left).lerp(right, 0.5);
    }

    // Update shocks, coil springs, and control arms for each wheel
    for (let i = 0; i < 4; i++) {
      const topShock = frameShockMounts[i].clone()
        .applyQuaternion(chassisMesh.quaternion)
        .add(chassisMesh.position);
      const topArm = frameArmMounts[i].clone()
        .applyQuaternion(chassisMesh.quaternion)
        .add(chassisMesh.position);

      // Attach bottom of shock/arm slightly inboard of the wheel hub on the axle
      const sideSign = i % 2 === 0 ? 1 : -1;
      const axleAttach = wPos[i].clone().add(
        new THREE.Vector3(sideSign * 0.24, 0.04, 0).applyQuaternion(chassisMesh.quaternion)
      );

      const dir = new THREE.Vector3().subVectors(axleAttach, topShock);
      const len = Math.max(0.15, dir.length());
      const unitDir = dir.clone().normalize();

      // Upper shock body (fixed length 0.34m from top mount)
      const upperEnd = topShock.clone().addScaledVector(unitDir, Math.min(len * 0.65, 0.34));
      orientBetween(corners[i].shockUpper, topShock, upperEnd, true);

      // Lower chrome piston (from axle up into shock body)
      const lowerEnd = axleAttach.clone().addScaledVector(unitDir, -Math.min(len * 0.65, 0.34));
      orientBetween(corners[i].shockLower, axleAttach, lowerEnd, true);

      // Coil spring stretches/compresses along full shock span
      orientBetween(corners[i].spring, topShock, axleAttach, true);

      // Control arm from frame center mount to axle
      orientBetween(corners[i].arm, topArm, axleAttach, true);
    }
  }

  function destroy() {
    for (const a of axles) scene.remove(a.tube, a.diff);
    for (const c of corners) scene.remove(c.shockUpper, c.shockLower, c.spring, c.arm);
  }

  return { update, destroy };
}
