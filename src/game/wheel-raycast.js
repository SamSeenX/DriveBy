import * as CANNON from 'cannon-es';

// Dense near bottom contact patch, fanning up to +/-75 deg for round-tire climbing
const ARC_ANGLES = [-1.31, -0.95, -0.62, -0.32, 0, 0.32, 0.62, 0.95, 1.31];

const tmpFwd = new CANNON.Vec3();
const tmpStart = new CANNON.Vec3();
const tmpEnd = new CANNON.Vec3();
const tmpRes = new CANNON.RaycastResult();

/**
 * Overrides RaycastVehicle.castRay with a circular multi-ray tire arc
 * so wheels roll smoothly up onto square planks, rocks, and ledges.
 */
export function attachCurvedWheelRaycast(vehicle) {
  vehicle.castRay = function castCurvedWheelRay(wheel) {
    this.updateWheelTransformWorld(wheel);
    const chassisBody = this.chassisBody;
    const radius = wheel.radius;
    const minSusp = wheel.suspensionRestLength - wheel.maxSuspensionTravel;
    const maxSusp = wheel.suspensionRestLength + wheel.maxSuspensionTravel;

    this.getVehicleAxisWorld(this.indexForwardAxis, tmpFwd);
    const down = wheel.directionWorld;
    const source = wheel.chassisConnectionPointWorld;

    const oldResponse = chassisBody.collisionResponse;
    chassisBody.collisionResponse = false;

    const wheelIdx = this.wheelInfos.indexOf(wheel);
    const rayLog = this.debugEnabled ? (this.debugRays[wheelIdx] = []) : null;

    let bestSusp = Infinity;
    let bestBody = null;
    const bestNormal = new CANNON.Vec3();
    const bestHitPoint = new CANNON.Vec3();

    for (let i = 0; i < ARC_ANGLES.length; i++) {
      const alpha = ARC_ANGLES[i];
      const cosA = Math.cos(alpha);
      const sinA = Math.sin(alpha);
      const rayLen = wheel.suspensionRestLength + radius * cosA;

      tmpStart.set(
        source.x + tmpFwd.x * (radius * sinA),
        source.y + tmpFwd.y * (radius * sinA),
        source.z + tmpFwd.z * (radius * sinA)
      );
      tmpEnd.set(
        tmpStart.x + down.x * rayLen,
        tmpStart.y + down.y * rayLen,
        tmpStart.z + down.z * rayLen
      );

      tmpRes.reset();
      this.world.rayTest(tmpStart, tmpEnd, tmpRes);

      if (rayLog) {
        rayLog.push({
          sx: tmpStart.x, sy: tmpStart.y, sz: tmpStart.z,
          ex: tmpRes.hasHit ? tmpRes.hitPointWorld.x : tmpEnd.x,
          ey: tmpRes.hasHit ? tmpRes.hitPointWorld.y : tmpEnd.y,
          ez: tmpRes.hasHit ? tmpRes.hitPointWorld.z : tmpEnd.z,
          hit: Boolean(tmpRes.hasHit)
        });
      }

      if (tmpRes.hasHit && tmpRes.body) {
        const suspLen = tmpRes.distance - radius * cosA;
        if (suspLen <= maxSusp && suspLen < bestSusp) {
          bestSusp = suspLen;
          bestBody = tmpRes.body;
          bestNormal.copy(tmpRes.hitNormalWorld);
          bestHitPoint.copy(tmpRes.hitPointWorld);
        }
      }
    }

    chassisBody.collisionResponse = oldResponse;

    const raycastResult = wheel.raycastResult;
    raycastResult.reset();
    raycastResult.groundObject = 0;

    if (bestBody) {
      raycastResult.body = bestBody;
      raycastResult.hitPointWorld.copy(bestHitPoint);
      raycastResult.hitNormalWorld.copy(bestNormal);
      raycastResult.hasHit = true;

      wheel.raycastResult.hitNormalWorld = raycastResult.hitNormalWorld;
      wheel.isInContact = true;
      wheel.suspensionLength = Math.max(minSusp, bestSusp);

      const denom = raycastResult.hitNormalWorld.dot(down);
      const velAtHit = new CANNON.Vec3();
      chassisBody.getVelocityAtWorldPoint(bestHitPoint, velAtHit);
      const projVel = raycastResult.hitNormalWorld.dot(velAtHit);

      if (denom >= -0.1) {
        wheel.suspensionRelativeVelocity = 0;
        wheel.clippedInvContactDotSuspension = 10;
      } else {
        const inv = -1 / denom;
        wheel.suspensionRelativeVelocity = projVel * inv;
        wheel.clippedInvContactDotSuspension = inv;
      }
      return bestSusp + radius;
    }

    wheel.suspensionLength = wheel.suspensionRestLength;
    wheel.suspensionRelativeVelocity = 0;
    down.scale(-1, raycastResult.hitNormalWorld);
    wheel.clippedInvContactDotSuspension = 1;
    return -1;
  };
}
