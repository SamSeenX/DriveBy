import * as THREE from 'three';
import { createToonMat, makeToonCyl } from '../toon-helpers.js';

/**
 * Creates a chunky off-road tire with raised tread lugs and alloy rim.
 */
export function createWheelMesh(radius = 0.46, width = 0.35, rimColor = '#cbd5e1') {
  const wheel = new THREE.Group();
  const tireMat = createToonMat('#2b2d34');
  const rimMat = createToonMat(rimColor);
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
