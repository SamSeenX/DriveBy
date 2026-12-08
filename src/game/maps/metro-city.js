import * as THREE from 'three';
import { createToonMat } from '../toon-helpers.js';

const BUILDING_COLORS = ['#ffb5a7', '#a2d2ff', '#cdb4db', '#b8e0d2', '#fde4cf', '#f1f5f9'];

/**
 * Procedural pastel city skyline preview for the "Coming Soon" Metro Grid map.
 */
export function createMetroCity(scene) {
  const group = new THREE.Group();
  scene.add(group);

  const roadMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(320, 320),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.9 })
  );
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  const sidewalkMat = createToonMat('#e2e8f0');
  const stripeMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });

  // Procedural grid blocks and pastel buildings around the showroom stage
  const blockSize = 18;
  const roadGap = 28;
  let idx = 0;

  for (let gx = -3; gx <= 3; gx++) {
    for (let gz = -3; gz <= 2; gz++) {
      const cx = gx * roadGap;
      const cz = gz * roadGap;
      if (Math.hypot(cx, cz - 38) < 18) continue;

      const pad = new THREE.Mesh(new THREE.BoxGeometry(blockSize, 0.25, blockSize), sidewalkMat);
      pad.position.set(cx, 0.12, cz);
      pad.receiveShadow = true;
      group.add(pad);

      const h = 6 + ((idx * 7) % 16);
      const w = 9 + ((idx * 3) % 5);
      const d = 9 + ((idx * 5) % 5);
      const bMat = createToonMat(BUILDING_COLORS[idx % BUILDING_COLORS.length]);
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
      bldg.position.set(cx, h / 2 + 0.25, cz);
      bldg.castShadow = true;
      bldg.receiveShadow = true;
      group.add(bldg);
      idx++;
    }
  }

  // Dashed center road stripes
  for (let s = -90; s <= 90; s += 8) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 3.6), stripeMat);
    stripe.position.set(14, 0.02, s);
    group.add(stripe);
  }

  return { update() {}, destroy() { scene.remove(group); } };
}
