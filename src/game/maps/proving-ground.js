import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { syncMeshToBody } from '../physics.js';
import { spawnObstacles } from '../obstacles.js';

function createPastelGroundTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e7efe8';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(100, 130, 120, 0.22)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(100, 130, 120, 0.1)';
  ctx.lineWidth = 1.5;
  for (let i = 128; i < 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0); ctx.lineTo(i, 512);
    ctx.moveTo(0, i); ctx.lineTo(512, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(90, 90);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Flat pastel proving ground with staggered planks, slabs, and blocks.
 */
export function createProvingGround(scene, physics) {
  const group = new THREE.Group();
  scene.add(group);

  const groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(520, 520),
    new THREE.MeshStandardMaterial({ map: createPastelGroundTexture(), roughness: 0.85, metalness: 0.02 })
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  const groundBody = new CANNON.Body({
    mass: 0,
    material: physics.materials.groundMat,
    shape: new CANNON.Box(new CANNON.Vec3(260, 2, 260)),
    position: new CANNON.Vec3(0, -2, 0)
  });
  physics.world.addBody(groundBody);

  const dynamicBoxes = spawnObstacles(group, physics);

  function update() {
    for (const item of dynamicBoxes) syncMeshToBody(item.mesh, item.body);
  }

  function destroy() {
    scene.remove(group);
    physics.world.removeBody(groundBody);
    for (const item of dynamicBoxes) physics.world.removeBody(item.body);
    // Remove static obstacle bodies created in spawnObstacles
    for (let i = physics.world.bodies.length - 1; i >= 0; i--) {
      const b = physics.world.bodies[i];
      if (b.mass === 0 && b.material === physics.materials.groundMat) {
        physics.world.removeBody(b);
      }
    }
  }

  return { update, destroy };
}
