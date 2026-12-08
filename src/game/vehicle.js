import * as CANNON from 'cannon-es';
import * as THREE from 'three';
import { createWheelMesh } from './vehicles/wheel-mesh.js';
import { createSuspensionRig } from './suspension-rig.js';
import { attachCurvedWheelRaycast } from './wheel-raycast.js';
import { syncMeshToBody } from './physics.js';

const CHASSIS_MASS = 1950;
const MAX_STEER = 0.5;

/**
 * Spawns a 4x4 RaycastVehicle from the selected catalog spec with
 * curved multi-ray wheel climbing and live axle/shock hardware rig.
 */
export function createF150Vehicle(scene, physics, spec) {
  const wheelRadius = spec.wheelRadius;
  const chassisBody = new CANNON.Body({
    mass: CHASSIS_MASS,
    material: physics.materials.chassisMat,
    position: new CANNON.Vec3(0, 1.65, 0)
  });
  const [hx, hy, hz] = spec.chassisHalf;
  chassisBody.addShape(
    new CANNON.Box(new CANNON.Vec3(hx, hy, hz)),
    new CANNON.Vec3(0, 0.32, 0)
  );
  chassisBody.angularDamping = 0.25;
  chassisBody.linearDamping = 0.04;

  const vehicle = new CANNON.RaycastVehicle({
    chassisBody,
    indexRightAxis: 0,
    indexUpAxis: 1,
    indexForwardAxis: 2
  });

  const wheelOptions = {
    radius: wheelRadius,
    directionLocal: new CANNON.Vec3(0, -1, 0),
    suspensionStiffness: spec.stiffness,
    suspensionRestLength: spec.suspensionRest,
    frictionSlip: 3.4,
    dampingRelaxation: 2.4,
    dampingCompression: 3.0,
    maxSuspensionForce: 140000,
    rollInfluence: 0.24,
    axleLocal: new CANNON.Vec3(1, 0, 0),
    chassisConnectionPointLocal: new CANNON.Vec3(),
    maxSuspensionTravel: 0.42
  };

  const wheelCoords = [
    [-spec.trackX, -0.02, spec.frontZ],
    [spec.trackX, -0.02, spec.frontZ],
    [-spec.trackX, -0.02, spec.rearZ],
    [spec.trackX, -0.02, spec.rearZ]
  ];

  for (const [x, y, z] of wheelCoords) {
    vehicle.addWheel({
      ...wheelOptions,
      chassisConnectionPointLocal: new CANNON.Vec3(x, y, z)
    });
  }
  attachCurvedWheelRaycast(vehicle);
  vehicle.addToWorld(physics.world);

  const chassisMesh = spec.createMesh();
  scene.add(chassisMesh);

  const wheelMeshes = wheelCoords.map(() => {
    const mesh = createWheelMesh(wheelRadius, spec.wheelWidth, spec.rimColor);
    scene.add(mesh);
    return mesh;
  });

  const suspensionRig = createSuspensionRig(scene, chassisMesh, wheelMeshes, spec);
  let currentSteer = 0;
  let wheelSpinAngle = 0;

  function getForwardSpeed() {
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(chassisMesh.quaternion);
    const vel = new THREE.Vector3(
      chassisBody.velocity.x,
      chassisBody.velocity.y,
      chassisBody.velocity.z
    );
    return vel.dot(forward);
  }

  function applyControls(dt, input, driveState) {
    const speedMs = Math.abs(getForwardSpeed());
    const speedSteerScale = Math.max(0.42, 1 - speedMs / 55);
    const targetSteer = input.steer * MAX_STEER * speedSteerScale;
    currentSteer += (targetSteer - currentSteer) * Math.min(1, dt * 8.5);

    vehicle.setSteeringValue(currentSteer, 0);
    vehicle.setSteeringValue(currentSteer, 1);

    const frontForce = driveState.driveForce * 0.4;
    const rearForce = driveState.driveForce * 0.6;
    vehicle.applyEngineForce(frontForce, 0);
    vehicle.applyEngineForce(frontForce, 1);
    vehicle.applyEngineForce(rearForce, 2);
    vehicle.applyEngineForce(rearForce, 3);

    const inReverse = driveState.gear === 'R';
    const brakeForce = ((!inReverse && input.brake > 0) || (inReverse && input.throttle > 0))
      ? Math.max(input.brake, input.throttle) * 95
      : 0;
    const handbrakeForce = input.handbrake ? 150 : 0;

    vehicle.setBrake(brakeForce, 0);
    vehicle.setBrake(brakeForce, 1);
    vehicle.setBrake(Math.max(brakeForce, handbrakeForce), 2);
    vehicle.setBrake(Math.max(brakeForce, handbrakeForce), 3);

    const { brakeMat, reverseMat } = chassisMesh.userData;
    brakeMat.emissiveIntensity = (brakeForce > 0 || input.handbrake) ? 2.2 : 0.3;
    reverseMat.emissiveIntensity = driveState.gear === 'R' ? 1.8 : 0.0;
  }

  function syncVisuals(dt = 1 / 60, forwardSpeed = 0) {
    syncMeshToBody(chassisMesh, chassisBody);
    wheelSpinAngle -= (forwardSpeed * dt) / wheelRadius;

    const spinQuat = new THREE.Quaternion();
    const spinEuler = new THREE.Euler();

    for (let i = 0; i < vehicle.wheelInfos.length; i++) {
      vehicle.updateWheelTransform(i);
      const t = vehicle.wheelInfos[i].worldTransform;
      const steer = i < 2 ? currentSteer : 0;
      spinEuler.set(wheelSpinAngle, steer, 0, 'YXZ');
      spinQuat.setFromEuler(spinEuler);

      wheelMeshes[i].position.set(t.position.x, t.position.y, t.position.z);
      wheelMeshes[i].quaternion.copy(chassisMesh.quaternion).multiply(spinQuat);
    }
    suspensionRig.update();
  }

  function reset() {
    chassisBody.position.set(0, 1.65, 0);
    chassisBody.velocity.set(0, 0, 0);
    chassisBody.angularVelocity.set(0, 0, 0);
    chassisBody.quaternion.set(0, 0, 0, 1);
    currentSteer = 0;
    wheelSpinAngle = 0;
  }

  function destroy() {
    vehicle.removeFromWorld(physics.world);
    scene.remove(chassisMesh);
    for (const w of wheelMeshes) scene.remove(w);
    suspensionRig.destroy();
  }

  return { chassisBody, chassisMesh, vehicle, applyControls, syncVisuals, getForwardSpeed, reset, destroy };
}
