import * as THREE from 'three';
import * as CANNON from 'cannon-es';

/**
 * Toggles real-time physics wireframe bounding boxes and 9-ray wheel arcs.
 */
export function createDebugView(scene, physics, vehicle) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  const boxMeshes = [];
  const boxMat = new THREE.LineBasicMaterial({ color: '#00ff88' });
  const rayHitMat = new THREE.LineBasicMaterial({ color: '#22c55e' });
  const rayMissMat = new THREE.LineBasicMaterial({ color: '#ef4444' });
  const rayGroup = new THREE.Group();
  group.add(rayGroup);

  vehicle.debugEnabled = false;
  vehicle.debugRays = [[], [], [], []];

  function buildBoxWireframes() {
    for (const item of boxMeshes) group.remove(item.wire);
    boxMeshes.length = 0;

    for (const body of physics.world.bodies) {
      if (body.mass === 0 && body.shapes[0]?.halfExtents?.x > 200) continue;
      for (let i = 0; i < body.shapes.length; i++) {
        const shape = body.shapes[i];
        if (!(shape instanceof CANNON.Box)) continue;
        const { x, y, z } = shape.halfExtents;
        const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(x * 2, y * 2, z * 2));
        const wire = new THREE.LineSegments(edges, boxMat);
        group.add(wire);
        boxMeshes.push({ wire, body, offset: body.shapeOffsets[i] });
      }
    }
  }

  function toggle() {
    group.visible = !group.visible;
    vehicle.debugEnabled = group.visible;
    if (group.visible && boxMeshes.length === 0) buildBoxWireframes();
    return group.visible;
  }

  function update() {
    if (!group.visible) return;

    for (const { wire, body, offset } of boxMeshes) {
      const worldOff = body.quaternion.vmult(offset);
      wire.position.set(
        body.position.x + worldOff.x,
        body.position.y + worldOff.y,
        body.position.z + worldOff.z
      );
      wire.quaternion.set(
        body.quaternion.x,
        body.quaternion.y,
        body.quaternion.z,
        body.quaternion.w
      );
    }

    while (rayGroup.children.length > 0) {
      const child = rayGroup.children.pop();
      child.geometry.dispose();
    }

    for (const wheelRays of vehicle.debugRays) {
      if (!wheelRays) continue;
      for (const r of wheelRays) {
        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(r.sx, r.sy, r.sz),
          new THREE.Vector3(r.ex, r.ey, r.ez)
        ]);
        rayGroup.add(new THREE.Line(geo, r.hit ? rayHitMat : rayMissMat));
      }
    }
  }

  function setVehicle(nextVehicle) {
    vehicle = nextVehicle;
    vehicle.debugEnabled = group.visible;
    vehicle.debugRays = [[], [], [], []];
    if (group.visible) buildBoxWireframes();
  }

  return { toggle, update, setVehicle };
}
