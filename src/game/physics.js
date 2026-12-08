import * as CANNON from 'cannon-es';

/**
 * Creates the Cannon-es physics world and contact materials
 * tuned for realistic 4x4 tire grip and rigid-body box collisions.
 */
export function createPhysicsWorld() {
  const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -9.82, 0)
  });
  world.broadphase = new CANNON.SAPBroadphase(world);
  world.defaultContactMaterial.friction = 0.4;
  world.defaultContactMaterial.restitution = 0.1;

  const groundMat = new CANNON.Material('ground');
  const wheelMat = new CANNON.Material('wheel');
  const boxMat = new CANNON.Material('box');
  const chassisMat = new CANNON.Material('chassis');

  world.addContactMaterial(new CANNON.ContactMaterial(wheelMat, groundMat, {
    friction: 1.5,
    restitution: 0.05,
    contactEquationStiffness: 1e7
  }));

  world.addContactMaterial(new CANNON.ContactMaterial(boxMat, groundMat, {
    friction: 0.65,
    restitution: 0.12
  }));

  world.addContactMaterial(new CANNON.ContactMaterial(chassisMat, boxMat, {
    friction: 0.35,
    restitution: 0.2
  }));

  world.addContactMaterial(new CANNON.ContactMaterial(boxMat, boxMat, {
    friction: 0.6,
    restitution: 0.15
  }));

  return {
    world,
    materials: { groundMat, wheelMat, boxMat, chassisMat }
  };
}

export function syncMeshToBody(mesh, body) {
  mesh.position.set(body.position.x, body.position.y, body.position.z);
  mesh.quaternion.set(
    body.quaternion.x,
    body.quaternion.y,
    body.quaternion.z,
    body.quaternion.w
  );
}
