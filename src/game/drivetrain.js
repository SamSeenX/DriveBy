const GEAR_CONFIG = {
  R: { ratio: -3.4, maxKmh: 22 },
  N: { ratio: 0, maxKmh: 0 },
  1: { ratio: 4.17, maxKmh: 18 },
  2: { ratio: 2.34, maxKmh: 36 },
  3: { ratio: 1.52, maxKmh: 58 },
  4: { ratio: 1.14, maxKmh: 84 },
  5: { ratio: 0.87, maxKmh: 112 },
  6: { ratio: 0.69, maxKmh: 142 }
};

const GEAR_ORDER = ['R', 'N', '1', '2', '3', '4', '5', '6'];
const IDLE_RPM = 850;
const REDLINE_RPM = 6500;
const MAX_RPM = 6800;

/**
 * Simulates a 5.0L V8 engine with progressive throttle, gear-limited speeds,
 * press-again-S-to-reverse, W-from-R-to-1st, and manual 1-6 shifting.
 */
export function createDrivetrain() {
  let gear = '1';
  let autoMode = false;
  let rpm = IDLE_RPM;
  let shiftTimer = 0;
  let smoothThrottle = 0;
  let readyForReverse = true;

  function getTorqueFactor(currentRpm) {
    const norm = (currentRpm - IDLE_RPM) / (REDLINE_RPM - IDLE_RPM);
    return Math.max(0.55, 1.0 - Math.pow(norm - 0.55, 2) * 0.95);
  }

  function shiftTo(nextGear) {
    if (nextGear === gear || !GEAR_ORDER.includes(nextGear)) return false;
    gear = nextGear;
    shiftTimer = 0.16;
    return true;
  }

  function shiftUp() {
    const idx = GEAR_ORDER.indexOf(gear);
    return idx < GEAR_ORDER.length - 1 ? shiftTo(GEAR_ORDER[idx + 1]) : false;
  }

  function shiftDown() {
    const idx = GEAR_ORDER.indexOf(gear);
    return idx > 0 ? shiftTo(GEAR_ORDER[idx - 1]) : false;
  }

  function toggleMode() {
    autoMode = !autoMode;
    return autoMode;
  }

  function reset() {
    gear = '1';
    rpm = IDLE_RPM;
    shiftTimer = 0;
    smoothThrottle = 0;
    readyForReverse = true;
  }

  function update(dt, rawThrottle, brake, forwardSpeedMs) {
    if (shiftTimer > 0) shiftTimer = Math.max(0, shiftTimer - dt);

    const speedKmh = Math.abs(forwardSpeedMs * 3.6);

    // S brakes to a stop; releasing and pressing S again engages Reverse
    if (brake <= 0.05) {
      readyForReverse = forwardSpeedMs < 0.6;
    } else if (gear !== 'R' && forwardSpeedMs < 0.6 && rawThrottle < 0.05 && readyForReverse) {
      shiftTo('R');
      readyForReverse = false;
    } else if (forwardSpeedMs >= 0.6) {
      readyForReverse = false;
    }

    // Pressing W while in Reverse brakes to stop, then shifts to 1st
    if (gear === 'R' && rawThrottle > 0.05 && forwardSpeedMs > -0.6) {
      shiftTo('1');
    }

    if (autoMode && gear !== 'R' && gear !== 'N') {
      const gNum = Number(gear);
      const maxG = GEAR_CONFIG[gear].maxKmh;
      if (speedKmh > maxG * 0.92 && gNum < 6 && smoothThrottle > 0.35) shiftUp();
      else if (gNum > 1 && speedKmh < GEAR_CONFIG[String(gNum - 1)].maxKmh * 0.65) shiftDown();
    }

    const activeInput = gear === 'R' ? brake : rawThrottle;
    const rampRate = activeInput > smoothThrottle ? 2.2 : 6.0;
    smoothThrottle += (activeInput - smoothThrottle) * Math.min(1, dt * rampRate);

    const cfg = GEAR_CONFIG[gear];
    const speedRatio = cfg.maxKmh > 0 ? Math.min(1.15, speedKmh / cfg.maxKmh) : 0;
    const gearRpm = IDLE_RPM + speedRatio * (REDLINE_RPM - IDLE_RPM);
    const freeRevRpm = IDLE_RPM + smoothThrottle * (REDLINE_RPM - IDLE_RPM);

    const desiredRpm = gear === 'N' || shiftTimer > 0
      ? Math.max(IDLE_RPM, freeRevRpm * 0.72)
      : Math.max(IDLE_RPM + smoothThrottle * 480, gearRpm);

    rpm += (Math.min(MAX_RPM, desiredRpm) - rpm) * Math.min(1, dt * 8);

    let driveForce = 0;
    if (shiftTimer <= 0 && cfg.ratio !== 0) {
      const headroom = Math.max(0, Math.min(1, (cfg.maxKmh - speedKmh) / Math.max(3, cfg.maxKmh * 0.18)));
      const baseForce = 1280;
      driveForce = smoothThrottle * baseForce * cfg.ratio * getTorqueFactor(rpm) * headroom;
    }

    return {
      gear,
      autoMode,
      rpm: Math.round(rpm),
      speedKmh: Math.round(speedKmh),
      isShifting: shiftTimer > 0,
      driveForce
    };
  }

  return { update, shiftUp, shiftDown, toggleMode, reset, getState: () => ({ gear, autoMode, rpm }) };
}
