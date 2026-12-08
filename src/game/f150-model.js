import * as THREE from 'three';
import { createToonMat, makeRoundedBox, makeToonCyl } from './toon-helpers.js';

function addWheelArchFlare(group, mat, x, z) {
  // Prominent Wrangler trapezoidal wheel-arch flare wrapping over the tire
  group.add(makeRoundedBox(0.32, 0.11, 0.72, 0.04, mat, x, 0.44, z));
  const frontLeg = makeRoundedBox(0.3, 0.11, 0.38, 0.04, mat, x, 0.32, z - 0.44);
  frontLeg.rotation.x = 0.68;
  const rearLeg = makeRoundedBox(0.3, 0.11, 0.38, 0.04, mat, x, 0.32, z + 0.44);
  rearLeg.rotation.x = -0.68;
  group.add(frontLeg, rearLeg);
}

/**
 * Builds a bold, toyish 2-door Jeep Wrangler 4x4 with low center rocker panels,
 * prominent arched wheel flares, raked windshield, and visible side windows.
 */
export function createF150Mesh() {
  const jeep = new THREE.Group();

  const bodyMat = createToonMat('#fb8533');
  const roofMat = createToonMat('#2b313d');
  const bumperMat = createToonMat('#cbd5e1');
  const trimMat = createToonMat('#1e242d');
  const glassMat = createToonMat('#5ec8ff');
  const headMat = createToonMat('#e0f2fe', '#bae6fd', 0.9);
  const amberMat = createToonMat('#fde047', '#facc15', 0.8);
  const brakeMat = createToonMat('#fb7185', '#f43f5e', 0.3);
  const reverseMat = createToonMat('#f8fafc', '#ffffff', 0.0);

  // Lower center tub & rocker sill between the front and rear wheels
  jeep.add(makeRoundedBox(1.82, 0.56, 1.54, 0.08, bodyMat, 0, 0.22, -0.03));
  jeep.add(makeRoundedBox(1.9, 0.12, 1.48, 0.04, trimMat, 0, -0.02, -0.03));

  // Rear tub above rear axle + front hood/engine bay above front axle
  jeep.add(makeRoundedBox(1.82, 0.4, 1.12, 0.08, bodyMat, 0, 0.34, 1.3));
  jeep.add(makeRoundedBox(1.66, 0.42, 1.32, 0.1, bodyMat, 0, 0.36, -1.38));

  // Prominent arched Wrangler wheel flares on all 4 corners
  for (const sx of [-0.98, 0.98]) {
    addWheelArchFlare(jeep, bodyMat, sx, -1.38);
    addWheelArchFlare(jeep, bodyMat, sx, 1.32);
  }

  // Silver front & rear bumpers with chunky vertical bumperettes
  jeep.add(makeRoundedBox(2.04, 0.22, 0.28, 0.06, bumperMat, 0, 0.08, -2.14));
  jeep.add(makeRoundedBox(0.16, 0.34, 0.32, 0.05, bumperMat, -0.45, 0.12, -2.18));
  jeep.add(makeRoundedBox(0.16, 0.34, 0.32, 0.05, bumperMat, 0.45, 0.12, -2.18));
  jeep.add(makeRoundedBox(2.04, 0.22, 0.26, 0.06, bumperMat, 0, 0.08, 1.98));

  // Iconic 7-slot Wrangler grille, round headlights & amber turn signals
  jeep.add(makeRoundedBox(1.58, 0.44, 0.12, 0.05, bodyMat, 0, 0.36, -2.02));
  for (let i = -3; i <= 3; i++) {
    jeep.add(makeRoundedBox(0.075, 0.28, 0.08, 0.02, trimMat, i * 0.135, 0.36, -2.06));
  }
  for (const sx of [-0.6, 0.6]) {
    jeep.add(makeToonCyl(0.15, 0.09, bumperMat, sx, 0.38, -2.04, Math.PI / 2));
    jeep.add(makeToonCyl(0.105, 0.11, headMat, sx, 0.38, -2.05, Math.PI / 2));
    jeep.add(makeToonCyl(0.055, 0.09, amberMat, sx, 0.2, -2.04, Math.PI / 2));
  }

  // Upper 2-door cabin + flat charcoal hardtop roof
  jeep.add(makeRoundedBox(1.74, 0.64, 2.34, 0.08, bodyMat, 0, 0.84, 0.66));
  jeep.add(makeRoundedBox(1.82, 0.13, 2.42, 0.05, roofMat, 0, 1.2, 0.66));

  // Raked front windshield & rear glass
  const windshield = makeRoundedBox(1.5, 0.46, 0.08, 0.03, glassMat, 0, 0.86, -0.54);
  windshield.rotation.x = -0.18;
  jeep.add(windshield);
  jeep.add(makeRoundedBox(1.48, 0.42, 0.08, 0.03, glassMat, 0, 0.86, 1.84));

  // Distinct left & right door windows + rear quarter windows with dark frames
  for (const sx of [-0.88, 0.88]) {
    const sign = Math.sign(sx);
    jeep.add(makeRoundedBox(0.06, 0.46, 0.86, 0.02, trimMat, sx, 0.86, 0.1));
    jeep.add(makeRoundedBox(0.06, 0.38, 0.78, 0.02, glassMat, sx + sign * 0.02, 0.86, 0.1));
    jeep.add(makeRoundedBox(0.06, 0.46, 0.84, 0.02, trimMat, sx, 0.86, 1.18));
    jeep.add(makeRoundedBox(0.06, 0.38, 0.76, 0.02, glassMat, sx + sign * 0.02, 0.86, 1.18));
    jeep.add(makeRoundedBox(0.06, 0.05, 0.16, 0.02, bumperMat, sx + sign * 0.02, 0.44, 0.36));
    jeep.add(makeRoundedBox(0.22, 0.18, 0.14, 0.04, trimMat, sx + sign * 0.12, 0.66, -0.34));
  }

  // Rear tailgate spare tire & tail lights
  jeep.add(makeToonCyl(0.4, 0.24, trimMat, 0, 0.52, 1.98, Math.PI / 2, Math.PI / 2, false, 20));
  jeep.add(makeToonCyl(0.23, 0.26, bumperMat, 0, 0.52, 1.99, Math.PI / 2, Math.PI / 2, false, 16));
  const leftBrake = makeRoundedBox(0.15, 0.24, 0.09, 0.03, brakeMat, -0.82, 0.36, 1.88);
  const rightBrake = makeRoundedBox(0.15, 0.24, 0.09, 0.03, brakeMat, 0.82, 0.36, 1.88);
  const leftRev = makeRoundedBox(0.13, 0.1, 0.09, 0.02, reverseMat, -0.82, 0.18, 1.88);
  const rightRev = makeRoundedBox(0.13, 0.1, 0.09, 0.02, reverseMat, 0.82, 0.18, 1.88);
  jeep.add(leftBrake, rightBrake, leftRev, rightRev);

  jeep.userData = { brakeMat, reverseMat };
  return jeep;
}

/**
 * Creates a chunky off-road Wrangler tire with raised tread lugs.
 */
export function createWheelMesh(radius = 0.46, width = 0.35) {
  const wheel = new THREE.Group();
  const tireMat = createToonMat('#2b2d34');
  const rimMat = createToonMat('#cbd5e1');
  const hubMat = createToonMat('#475569');

  wheel.add(makeToonCyl(radius, width, tireMat, 0, 0, 0, 0, Math.PI / 2, false, 22));
  wheel.add(makeToonCyl(radius * 0.58, width + 0.02, rimMat, 0, 0, 0, 0, Math.PI / 2, false, 16));
  wheel.add(makeToonCyl(0.13, width + 0.05, hubMat, 0, 0, 0, 0, Math.PI / 2, false, 12));

  const lugGeo = new THREE.BoxGeometry(width * 0.92, 0.06, 0.09);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, tireMat);
    lug.position.set(0, Math.cos(angle) * radius, Math.sin(angle) * radius);
    lug.rotation.x = angle;
    wheel.add(lug);
  }

  return wheel;
}
