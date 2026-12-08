import * as THREE from 'three';
import { createToonMat, makeRoundedBox } from '../toon-helpers.js';

function addSquaredFlare(group, mat, x, z) {
  group.add(makeRoundedBox(0.28, 0.12, 0.78, 0.04, mat, x, 0.44, z));
  const fLeg = makeRoundedBox(0.26, 0.12, 0.36, 0.04, mat, x, 0.32, z - 0.44);
  fLeg.rotation.x = 0.62;
  const rLeg = makeRoundedBox(0.26, 0.12, 0.36, 0.04, mat, x, 0.32, z + 0.44);
  rLeg.rotation.x = -0.62;
  group.add(fLeg, rLeg);
}

/**
 * Nomad 250: Modern-retro desert-sand 4-door boxy trail SUV
 * with heritage bar grille, rectangular LED headlights, and squared flares.
 */
export function createNomadMesh() {
  const rig = new THREE.Group();
  const bodyMat = createToonMat('#dfbe8f');
  const roofMat = createToonMat('#f8fafc');
  const trimMat = createToonMat('#262b34');
  const skidMat = createToonMat('#94a3b8');
  const glassMat = createToonMat('#5ec8ff');
  const headMat = createToonMat('#e0f2fe', '#bae6fd', 0.95);
  const amberMat = createToonMat('#fde047', '#facc15', 0.85);
  const brakeMat = createToonMat('#fb7185', '#f43f5e', 0.3);
  const reverseMat = createToonMat('#f8fafc', '#ffffff', 0.0);

  // Lower rocker sill & sculpted 4-door SUV body
  rig.add(makeRoundedBox(1.88, 0.54, 2.04, 0.08, bodyMat, 0, 0.24, 0.0));
  rig.add(makeRoundedBox(1.94, 0.12, 1.96, 0.03, trimMat, 0, -0.01, 0.0));
  rig.add(makeRoundedBox(1.88, 0.44, 1.26, 0.08, bodyMat, 0, 0.34, 1.6));
  rig.add(makeRoundedBox(1.84, 0.48, 1.32, 0.09, bodyMat, 0, 0.36, -1.6));

  // Squared-off dark fender flares
  for (const sx of [-0.99, 0.99]) {
    addSquaredFlare(rig, trimMat, sx, -1.6);
    addSquaredFlare(rig, trimMat, sx, 1.6);
  }

  // Front skid plate + rugged bumpers
  rig.add(makeRoundedBox(2.04, 0.24, 0.3, 0.06, trimMat, 0, 0.08, -2.32));
  rig.add(makeRoundedBox(1.06, 0.14, 0.22, 0.04, skidMat, 0, -0.02, -2.34));
  rig.add(makeRoundedBox(2.04, 0.24, 0.28, 0.06, trimMat, 0, 0.08, 2.26));

  // Wide heritage bar grille + rectangular LED headlights
  rig.add(makeRoundedBox(1.66, 0.36, 0.12, 0.04, trimMat, 0, 0.38, -2.26));
  rig.add(makeRoundedBox(0.92, 0.09, 0.14, 0.02, skidMat, 0, 0.38, -2.28));
  for (const sx of [-0.66, 0.66]) {
    rig.add(makeRoundedBox(0.32, 0.18, 0.12, 0.03, headMat, sx, 0.4, -2.28));
    rig.add(makeRoundedBox(0.28, 0.06, 0.12, 0.02, amberMat, sx, 0.28, -2.28));
  }

  // Modern boxy cabin + contrasting white roof cap
  rig.add(makeRoundedBox(1.82, 0.62, 3.06, 0.08, bodyMat, 0, 0.84, 0.64));
  rig.add(makeRoundedBox(1.86, 0.12, 3.12, 0.05, roofMat, 0, 1.18, 0.64));

  // Raked windshield & rear hatch glass
  const windshield = makeRoundedBox(1.58, 0.46, 0.08, 0.03, glassMat, 0, 0.86, -0.9);
  windshield.rotation.x = -0.22;
  rig.add(windshield);
  rig.add(makeRoundedBox(1.52, 0.42, 0.08, 0.03, glassMat, 0, 0.86, 2.18));

  // 3 distinct side windows per side + mirrors
  for (const sx of [-0.92, 0.92]) {
    const sign = Math.sign(sx);
    for (const [wz, wl] of [[-0.32, 0.8], [0.62, 0.8], [1.54, 0.78]]) {
      rig.add(makeRoundedBox(0.06, 0.42, wl + 0.08, 0.02, trimMat, sx, 0.86, wz));
      rig.add(makeRoundedBox(0.06, 0.34, wl, 0.02, glassMat, sx + sign * 0.02, 0.86, wz));
    }
    rig.add(makeRoundedBox(0.22, 0.18, 0.14, 0.04, trimMat, sx + sign * 0.12, 0.68, -0.7));
  }

  // Rear tailgate trim & vertical tail lights
  rig.add(makeRoundedBox(1.12, 0.12, 0.08, 0.02, trimMat, 0, 0.48, 2.24));
  rig.add(makeRoundedBox(0.15, 0.3, 0.08, 0.03, brakeMat, -0.84, 0.38, 2.24));
  rig.add(makeRoundedBox(0.15, 0.3, 0.08, 0.03, brakeMat, 0.84, 0.38, 2.24));
  rig.add(makeRoundedBox(0.13, 0.1, 0.08, 0.02, reverseMat, -0.84, 0.18, 2.24));
  rig.add(makeRoundedBox(0.13, 0.1, 0.08, 0.02, reverseMat, 0.84, 0.18, 2.24));

  rig.userData = { brakeMat, reverseMat };
  return rig;
}
