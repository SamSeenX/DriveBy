import * as CANNON from 'cannon-es';
import * as THREE from 'three';
import { createF150Mesh, createWheelMesh } from './f150-model.js';
import { createSuspensionRig } from './suspension-rig.js';
import { attachCurvedWheelRaycast } from './wheel-raycast.js';
import { syncMeshToBody } from './physics.js';

const CHASSIS_MASS = 1950;
const WHEEL_RADIUS = 0.46;
const MAX_STEER = 0.5;

/**
 * Creates the 4x4 Wrangler RaycastVehicle tuned with soft, long-travel
 * off-road coil suspension, body roll, and live axle/shock hardware rig.
 */
export function createF150Vehicle(scene, physics) {
  const chassisBody = new CANNON.Body({
    mass: CHASSIS_MASS,
    material: physics.materials.chassisMat,
    position: new CANNON.Vec3(0, 1.65, 0)
  });
  chassisBody.addShape(
    new CANNON.Box(new CANNON.Vec3(0.95, 0.38, 2.05)),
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
    radius: WHEEL_RADIUS,
    directionLocal: new CANNON.Vec3(0, -1, 0),
    suspensionStiffness: 28,
    suspensionRestLength: 0.54,
    frictionSlip: 3.4,
    dampingRelaxation: 2.4,
    dampingCompression: 3.0,
    maxSuspensionForce: 140000,
    rollInfluence: 0.24,
    axleLocal: new CANNON.Vec3(1, 0, 0),
    chassisConnectionPointLocal: new CANNON.Vec3(),
    maxSuspensionTravel: 0.42
  };

  const trackX = 0.98;
  const frontZ = -1.38;
  const rearZ = 1.32;
  const wheelCoords = [
    [-trackX, -0.02, frontZ],
    [trackX, -0.02, frontZ],
    [-trackX, -0.02, rearZ],
    [trackX, -0.02, rearZ]
  ];

  for (const [x, y, z] of wheelCoords) {
    vehicle.addWheel({
      ...wheelOptions,
      chassisConnectionPointLocal: new CANNON.Vec3(x, y, z)
    });
  }
  attachCurvedWheelRaycast(vehicle);
  vehicle.addToWorld(physics.world);

  const chassisMesh = createF150Mesh();
  scene.add(chassisMesh);

  const wheelMeshes = wheelCoords.map(() => {
    const mesh = createWheelMesh(WHEEL_RADIUS, 0.35);
    scene.add(mesh);
    return mesh;
  });

  const suspensionRig = createSuspensionRig(scene, chassisMesh, wheelMeshes);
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
    // Negative X rotation rolls top of tire (-Z) forward when forwardSpeed > 0
    wheelSpinAngle -= (forwardSpeed * dt) / WHEEL_RADIUS;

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

  return { chassisBody, chassisMesh, vehicle, applyControls, syncVisuals, getForwardSpeed, reset };
}
