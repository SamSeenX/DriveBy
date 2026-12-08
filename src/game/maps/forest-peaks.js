import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { createToonMat } from '../toon-helpers.js';

const GRID_RES = 72;
const WORLD_SIZE = 288;
const STEP = WORLD_SIZE / GRID_RES;

export function getForestHeight(x, z) {
  // Keep flat clearings at driving spawn (0,0) and showroom stage (0,38)
  const dSpawn = Math.hypot(x, z);
  const dStage = Math.hypot(x, z - 38);
  const flatMask = Math.min(
    Math.max(0, (dSpawn - 10) / 14),
    Math.max(0, (dStage - 14) / 14)
  );

  const hills =
    Math.sin(x * 0.042) * Math.cos(z * 0.038) * 3.4 +
    Math.sin(x * 0.09 + 1.2) * Math.sin(z * 0.085) * 1.4;

  const radial = Math.hypot(x, z);
  const rim = Math.max(0, (radial - 68) / 48);
  const mountains = rim * rim * (14 + Math.sin(x * 0.07) * 5 + Math.cos(z * 0.07) * 5);

  return Math.max(0, (hills + 2.4) * Math.min(1, flatMask) + mountains);
}

function addPineTree(group, physics, x, y, z, scale) {
  const trunkMat = createToonMat('#8d6e63');
  const leafMat = createToonMat(scale > 1.15 ? '#68b08a' : '#81c79c');

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.3 * scale, 1.8 * scale, 8), trunkMat);
  trunk.position.set(x, y + 0.9 * scale, z);
  trunk.castShadow = true;

  const cone1 = new THREE.Mesh(new THREE.ConeGeometry(1.5 * scale, 2.6 * scale, 8), leafMat);
  cone1.position.set(x, y + 2.5 * scale, z);
  cone1.castShadow = true;

  const cone2 = new THREE.Mesh(new THREE.ConeGeometry(1.1 * scale, 2.2 * scale, 8), leafMat);
  cone2.position.set(x, y + 3.9 * scale, z);
  cone2.castShadow = true;

  group.add(trunk, cone1, cone2);

  const body = new CANNON.Body({
    mass: 0,
    material: physics.materials.groundMat,
    shape: new CANNON.Cylinder(0.32 * scale, 0.32 * scale, 2.4 * scale, 8),
    position: new CANNON.Vec3(x, y + 1.2 * scale, z)
  });
  physics.world.addBody(body);
  return body;
}

/**
 * Procedurally generated pastel forest + rolling hills and mountains map.
 */
export function createForestPeaks(scene, physics) {
  const group = new THREE.Group();
  scene.add(group);
  const bodies = [];

  // Build Cannon Heightfield matrix (X across rows, -Z across cols after -PI/2 X rotation)
  const matrix = [];
  const half = WORLD_SIZE / 2;
  for (let i = 0; i <= GRID_RES; i++) {
    const col = [];
    const wx = -half + i * STEP;
    for (let j = 0; j <= GRID_RES; j++) {
      const wz = half - j * STEP;
      col.push(getForestHeight(wx, wz));
    }
    matrix.push(col);
  }

  const hfShape = new CANNON.Heightfield(matrix, { elementSize: STEP });
  const hfBody = new CANNON.Body({ mass: 0, material: physics.materials.groundMat });
  hfBody.addShape(hfShape);
  hfBody.position.set(-half, 0, half);
  hfBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  physics.world.addBody(hfBody);
  bodies.push(hfBody);

  // Build matching Three.js terrain mesh with pastel elevation vertex colors
  const geo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, GRID_RES, GRID_RES);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cFlat = new THREE.Color('#d8e6c8');
  const cHill = new THREE.Color('#a8d5ba');
  const cPeak = new THREE.Color('#e2e8f0');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = getForestHeight(vx, vz);
    pos.setY(i, vy);

    if (vy < 2.2) tmp.copy(cFlat).lerp(cHill, vy / 2.2);
    else if (vy < 12) tmp.copy(cHill);
    else tmp.copy(cHill).lerp(cPeak, Math.min(1, (vy - 12) / 14));

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0.02 })
  );
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // Scatter procedural pine trees & crawlable pastel boulders
  const rockMat = createToonMat('#b8c0cc');
  for (let k = 0; k < 55; k++) {
    const angle = k * 2.39996;
    const dist = 16 + (k * 1.85);
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;
    if (Math.hypot(tx, tz - 38) < 14) continue;
    const ty = getForestHeight(tx, tz);
    if (ty > 16) continue;
    bodies.push(addPineTree(group, physics, tx, ty, tz, 0.85 + (k % 4) * 0.18));
  }

  for (let r = 0; r < 18; r++) {
    const angle = r * 1.9 + 0.5;
    const dist = 11 + r * 3.1;
    const rx = Math.cos(angle) * dist;
    const rz = Math.sin(angle) * dist;
    if (Math.hypot(rx, rz - 38) < 13) continue;
    const ry = getForestHeight(rx, rz);
    const size = 0.55 + (r % 3) * 0.25;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(size, 0), rockMat);
    rock.position.set(rx, ry + size * 0.4, rz);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  }

  function update() {}
  function destroy() {
    scene.remove(group);
    for (const b of bodies) physics.world.removeBody(b);
  }

  return { update, destroy };
}
