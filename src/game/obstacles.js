import * as THREE from 'three';
import * as CANNON from 'cannon-es';

const PASTEL_PALETTE = ['#ffb5a7', '#fcd5ce', '#b8e0d2', '#d6eadf', '#fde4cf', '#cdb4db', '#a2d2ff'];

function addStaticBox(scene, physics, w, h, d, x, y, z, color, rx = 0) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0.05 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.x = rx;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  const body = new CANNON.Body({
    mass: 0,
    material: physics.materials.groundMat,
    shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)),
    position: new CANNON.Vec3(x, y, z)
  });
  body.quaternion.setFromEuler(rx, 0, 0);
  physics.world.addBody(body);
}

function addDynamicBox(scene, physics, w, h, d, x, y, z, mass, color) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.05 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  const body = new CANNON.Body({
    mass,
    material: physics.materials.boxMat,
    shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)),
    position: new CANNON.Vec3(x, y, z)
  });
  physics.world.addBody(body);
  return { mesh, body };
}

/**
 * Spawns anime-pastel drive-over planks, staggered suspension articulation lanes,
 * stepped concrete slabs, small toy blocks, and larger smashable crates.
 */
export function spawnObstacles(scene, physics) {
  const dynamicItems = [];

  // 1. Staggered left-right articulation planks ahead of spawn (-Z)
  for (let i = 0; i < 6; i++) {
    const side = i % 2 === 0 ? -1.1 : 1.1;
    const z = -12 - i * 3.2;
    addStaticBox(scene, physics, 2.2, 0.16, 0.65, side, 0.08, z, '#f4a261');
  }

  // 2. Drive-over stepped slabs & low bridge
  addStaticBox(scene, physics, 4.4, 0.18, 2.6, 8.5, 0.09, -16, '#b8e0d2');
  addStaticBox(scene, physics, 4.2, 0.32, 2.4, 8.5, 0.16, -19.2, '#95d5b2');
  addStaticBox(scene, physics, 4.4, 0.18, 2.6, 8.5, 0.09, -22.4, '#b8e0d2');

  // 3. Gentle twin speed-bump ramps on the left lane
  addStaticBox(scene, physics, 4.0, 0.22, 3.0, -9.5, 0.05, -20, '#cdb4db', 0.14);
  addStaticBox(scene, physics, 4.0, 0.22, 3.0, -9.5, 0.05, -23.5, '#cdb4db', -0.14);

  // 4. Scattered small drive-over planks & toy blocks
  const smallBlocks = [
    [-3.5, 0.12, -7.5, 1.8, 0.16, 0.45],
    [3.8, 0.12, -9.0, 1.6, 0.18, 0.5],
    [-1.2, 0.18, -36, 0.65, 0.36, 0.65],
    [1.8, 0.18, -37.5, 0.65, 0.36, 0.65],
    [0.2, 0.22, -39, 0.75, 0.44, 0.75],
    [-6, 0.14, 14, 2.0, 0.2, 0.55],
    [5.5, 0.14, 16, 2.0, 0.2, 0.55],
    [-2.5, 0.2, 21, 0.6, 0.4, 0.6],
    [2.5, 0.2, 22, 0.6, 0.4, 0.6]
  ];
  smallBlocks.forEach(([x, y, z, w, h, d], idx) => {
    const color = PASTEL_PALETTE[idx % PASTEL_PALETTE.length];
    dynamicItems.push(addDynamicBox(scene, physics, w, h, d, x, y, z, 12, color));
  });

  // 5. Larger pastel cargo crate stacks to bash through
  const bigCrates = [
    [-14, 0.65, -30, 1.3], [-12.5, 0.65, -30, 1.3], [-13.25, 1.95, -30, 1.3],
    [15, 0.7, -30, 1.4], [16.6, 0.7, -30, 1.4], [15.8, 2.1, -30, 1.4],
    [0, 0.6, -48, 1.2], [1.4, 0.6, -48, 1.2], [-1.4, 0.6, -48, 1.2]
  ];
  bigCrates.forEach(([x, y, z, size], idx) => {
    const color = PASTEL_PALETTE[(idx + 2) % PASTEL_PALETTE.length];
    dynamicItems.push(addDynamicBox(scene, physics, size, size, size, x, y, z, size * 38, color));
  });

  return dynamicItems;
}
