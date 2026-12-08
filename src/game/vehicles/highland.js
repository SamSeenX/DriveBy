import * as THREE from 'three';
import { createToonMat, makeRoundedBox, makeToonCyl } from '../toon-helpers.js';

function addArchFlare(group, mat, x, z) {
  group.add(makeRoundedBox(0.26, 0.1, 0.72, 0.04, mat, x, 0.42, z));
  const fLeg = makeRoundedBox(0.24, 0.1, 0.36, 0.04, mat, x, 0.3, z - 0.42);
  fLeg.rotation.x = 0.65;
  const rLeg = makeRoundedBox(0.24, 0.1, 0.36, 0.04, mat, x, 0.3, z + 0.42);
  rLeg.rotation.x = -0.65;
  group.add(fLeg, rLeg);
}

/**
 * Highland 110: British expedition-inspired 4-door sage-green 4x4
 * with cream Alpine roof, roof rack, rectangular grille, and rear spare.
 */
export function createHighlandMesh() {
  const rig = new THREE.Group();
  const bodyMat = createToonMat('#74a882');
  const roofMat = createToonMat('#fff8eb');
  const trimMat = createToonMat('#1f242c');
  const rackMat = createToonMat('#334155');
  const glassMat = createToonMat('#5ec8ff');
  const headMat = createToonMat('#fef9c3', '#fde047', 0.9);
  const brakeMat = createToonMat('#fb7185', '#f43f5e', 0.3);
  const reverseMat = createToonMat('#f8fafc', '#ffffff', 0.0);

  // Lower rocker sill & full-length boxy expedition body
  rig.add(makeRoundedBox(1.84, 0.52, 2.08, 0.07, bodyMat, 0, 0.24, 0.0));
  rig.add(makeRoundedBox(1.92, 0.11, 2.0, 0.03, trimMat, 0, 0.0, 0.0));
  rig.add(makeRoundedBox(1.84, 0.42, 1.24, 0.08, bodyMat, 0, 0.34, 1.62));
  rig.add(makeRoundedBox(1.78, 0.46, 1.28, 0.08, bodyMat, 0, 0.36, -1.62));

  // Dark expedition wheel arches
  for (const sx of [-0.97, 0.97]) {
    addArchFlare(rig, trimMat, sx, -1.62);
    addArchFlare(rig, trimMat, sx, 1.62);
  }

  // Heavy-duty black steel bumpers
  rig.add(makeRoundedBox(2.04, 0.22, 0.28, 0.05, trimMat, 0, 0.08, -2.32));
  rig.add(makeRoundedBox(2.04, 0.22, 0.26, 0.05, trimMat, 0, 0.08, 2.28));

  // Signature recessed rectangular grille + round headlights
  rig.add(makeRoundedBox(1.1, 0.36, 0.1, 0.03, trimMat, 0, 0.36, -2.26));
  for (const sx of [-0.68, 0.68]) {
    rig.add(makeToonCyl(0.14, 0.08, trimMat, sx, 0.38, -2.26, Math.PI / 2));
    rig.add(makeToonCyl(0.1, 0.1, headMat, sx, 0.38, -2.27, Math.PI / 2));
  }

  // Long 4-door boxy cabin + cream Alpine roof + expedition roof rack
  rig.add(makeRoundedBox(1.8, 0.66, 3.18, 0.07, bodyMat, 0, 0.84, 0.62));
  rig.add(makeRoundedBox(1.86, 0.14, 3.24, 0.05, roofMat, 0, 1.21, 0.62));
  rig.add(makeRoundedBox(1.66, 0.08, 2.7, 0.02, rackMat, 0, 1.32, 0.68));

  // Flat upright windshield & rear glass
  const windshield = makeRoundedBox(1.56, 0.48, 0.08, 0.03, glassMat, 0, 0.86, -0.98);
  windshield.rotation.x = -0.12;
  rig.add(windshield);
  rig.add(makeRoundedBox(1.5, 0.44, 0.08, 0.03, glassMat, 0, 0.86, 2.22));

  // 3 side windows per side (front door, rear door, alpine quarter)
  for (const sx of [-0.91, 0.91]) {
    const sign = Math.sign(sx);
    for (const [wz, wl] of [[-0.38, 0.82], [0.58, 0.82], [1.56, 0.86]]) {
      rig.add(makeRoundedBox(0.06, 0.44, wl + 0.08, 0.02, trimMat, sx, 0.86, wz));
      rig.add(makeRoundedBox(0.06, 0.36, wl, 0.02, glassMat, sx + sign * 0.02, 0.86, wz));
    }
    rig.add(makeRoundedBox(0.22, 0.18, 0.14, 0.04, trimMat, sx + sign * 0.12, 0.68, -0.74));
  }

  // Rear spare tire & tail lights
  rig.add(makeToonCyl(0.4, 0.24, trimMat, 0, 0.54, 2.34, Math.PI / 2, Math.PI / 2, false, 20));
  rig.add(makeToonCyl(0.23, 0.26, roofMat, 0, 0.54, 2.35, Math.PI / 2, Math.PI / 2, false, 16));
  rig.add(makeRoundedBox(0.14, 0.26, 0.08, 0.03, brakeMat, -0.82, 0.38, 2.24));
  rig.add(makeRoundedBox(0.14, 0.26, 0.08, 0.03, brakeMat, 0.82, 0.38, 2.24));
  rig.add(makeRoundedBox(0.12, 0.1, 0.08, 0.02, reverseMat, -0.82, 0.18, 2.24));
  rig.add(makeRoundedBox(0.12, 0.1, 0.08, 0.02, reverseMat, 0.82, 0.18, 2.24));

  rig.userData = { brakeMat, reverseMat };
  return rig;
}
