import * as THREE from 'three';
import { VEHICLES } from './vehicles/catalog.js';
import { createWheelMesh } from './vehicles/wheel-mesh.js';
import { createToonMat } from './toon-helpers.js';

const SPACING_X = 7.4;
const STAGE_Z = 38;

/**
 * Creates a 3D vehicle-select showroom with 3 slowly spinning display platforms.
 */
export function createShowroom(scene, camera, canvas) {
  const group = new THREE.Group();
  scene.add(group);

  const plinthMat = createToonMat('#f8fafc');
  const trimMat = createToonMat('#334155');
  const activeRingMat = new THREE.MeshBasicMaterial({ color: '#0f766e' });
  const idleRingMat = new THREE.MeshBasicMaterial({ color: '#cbd5e1' });

  const turntables = [];
  const camPos = new THREE.Vector3(4.2, 2.8, STAGE_Z + 7.2);
  const camLook = new THREE.Vector3(0, 0.95, STAGE_Z);
  let selectedIndex = 0;
  let active = true;
  let onSelectCb = null;

  VEHICLES.forEach((spec, idx) => {
    const pivot = new THREE.Group();
    const xPos = (idx - 1) * SPACING_X;
    pivot.position.set(xPos, 0, STAGE_Z);

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.95, 0.24, 40), plinthMat);
    plinth.position.y = 0.12;
    plinth.receiveShadow = true;
    plinth.castShadow = true;

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.98, 3.02, 0.06, 40), trimMat);
    rim.position.y = 0.03;

    const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.82, 2.82, 0.04, 40), idx === 0 ? activeRingMat : idleRingMat);
    ring.position.y = 0.23;

    const body = spec.createMesh();
    body.position.y = 0.72;

    const wheelCoords = [
      [-spec.trackX, spec.wheelRadius + 0.24, spec.frontZ],
      [spec.trackX, spec.wheelRadius + 0.24, spec.frontZ],
      [-spec.trackX, spec.wheelRadius + 0.24, spec.rearZ],
      [spec.trackX, spec.wheelRadius + 0.24, spec.rearZ]
    ];
    for (const [wx, wy, wz] of wheelCoords) {
      const w = createWheelMesh(spec.wheelRadius, spec.wheelWidth, spec.rimColor);
      w.position.set(wx, wy, wz);
      pivot.add(w);
    }

    pivot.userData.vehicleIndex = idx;
    pivot.add(plinth, rim, ring, body);
    group.add(pivot);
    turntables.push({ pivot, ring, xPos });
  });

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function select(idx) {
    selectedIndex = (idx + VEHICLES.length) % VEHICLES.length;
    turntables.forEach((t, i) => {
      t.ring.material = i === selectedIndex ? activeRingMat : idleRingMat;
    });
    onSelectCb?.(VEHICLES[selectedIndex], selectedIndex);
  }

  function onCanvasClick(e) {
    if (!active) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(group.children, true);
    if (hits.length === 0) return;

    let obj = hits[0].object;
    while (obj && obj.userData.vehicleIndex === undefined) obj = obj.parent;
    if (obj && obj.userData.vehicleIndex !== undefined) {
      select(obj.userData.vehicleIndex);
    }
  }

  canvas?.addEventListener('click', onCanvasClick);

  function setVisible(val) {
    active = val;
    group.visible = val;
  }

  function update(dt) {
    if (!active) return;
    turntables.forEach((t, i) => {
      t.pivot.rotation.y += dt * (i === selectedIndex ? 0.52 : 0.28);
    });

    const targetX = turntables[selectedIndex].xPos;
    const desiredPos = new THREE.Vector3(targetX + 3.8, 2.75, STAGE_Z + 7.2);
    const desiredLook = new THREE.Vector3(targetX, 0.95, STAGE_Z);

    camPos.lerp(desiredPos, Math.min(1, dt * 5.5));
    camLook.lerp(desiredLook, Math.min(1, dt * 6.5));
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }

  function destroy() {
    canvas?.removeEventListener('click', onCanvasClick);
  }

  return {
    select,
    next: () => select(selectedIndex + 1),
    prev: () => select(selectedIndex - 1),
    getSelected: () => VEHICLES[selectedIndex],
    onSelect: (cb) => { onSelectCb = cb; },
    setVisible,
    update,
    destroy
  };
}
