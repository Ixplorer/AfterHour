const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, t) => {
  const x = clamp((t - a) / Math.max(1e-5, b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
const shortestAngle = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const lerpAngle = (from, to, t) => from + shortestAngle(from, to) * clamp(t, 0, 1);

export function carWorldPoint(carX, carZ, yaw, lx, lz) {
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  return {
    x: carX + lx * cos - lz * sin,
    z: carZ + lx * sin + lz * cos,
  };
}

function vehicleAnchors(vehicleKind, side) {
  const isBike = vehicleKind === 'bike';
  const suv = vehicleKind === 'prado';
  return {
    isBike,
    seatLocal: isBike ? { x: 0, z: 0.14 } : { x: -0.34, z: -0.10 },
    sillLocal: isBike ? { x: side * 0.56, z: 0.10 } : { x: side * (suv ? 1.24 : 1.16), z: -0.14 },
    standLocal: isBike ? { x: side * 0.96, z: 0.08 } : { x: side * (suv ? 1.62 : 1.54), z: -0.16 },
    seatY: isBike ? 0.24 : suv ? 0.16 : 0.02,
    groundY: 0.11,
  };
}

export function planCarExit({ parkX, parkZ, parkYaw, vehicleKind = 'taxi', isBlocked = () => false, site = null, spot = null }) {
  const candidates = vehicleKind === 'bike'
    ? [[-1, 0.96, 0.08], [1, 0.96, 0.08], [-1, 0.96, -0.45]]
    : [[-1, 1.54, -0.16], [-1, 1.54, 0.34], [-1, 1.54, -0.62], [1, 1.54, -0.16], [1, 1.54, 0.34]];
  let chosenSide = -1;
  let end = carWorldPoint(parkX, parkZ, parkYaw, -1.54, -0.16);
  for (const [side, dist, zOff] of candidates) {
    const lx = side * (vehicleKind === 'prado' && vehicleKind !== 'bike' ? dist + 0.08 : dist);
    const pt = carWorldPoint(parkX, parkZ, parkYaw, lx, zOff);
    if (!isBlocked(pt.x, pt.z)) {
      chosenSide = side;
      end = pt;
      break;
    }
  }
  const a = vehicleAnchors(vehicleKind, chosenSide);
  const seat = carWorldPoint(parkX, parkZ, parkYaw, a.seatLocal.x, a.seatLocal.z);
  const sill = carWorldPoint(parkX, parkZ, parkYaw, a.sillLocal.x, a.sillLocal.z);
  return {
    kind: 'exit',
    vehicleKind,
    isBike: a.isBike,
    side: chosenSide,
    age: 0,
    dur: a.isBike ? 0.82 : 1.04,
    parkX,
    parkZ,
    parkYaw,
    seat,
    sill,
    end,
    seatY: a.seatY,
    groundY: a.groundY,
    site,
    spot,
    openedSfx: false,
    closedSfx: false,
    weightSfx: false,
  };
}

export function planCarEnter({ startX, startZ, startYaw, parkX, parkZ, parkYaw, vehicleKind = 'taxi', hadCourtyard = false }) {
  const localDx = (startX - parkX) * Math.cos(parkYaw) + (startZ - parkZ) * Math.sin(parkYaw);
  const side = vehicleKind === 'bike' && localDx > 0.25 ? 1 : -1;
  const a = vehicleAnchors(vehicleKind, side);
  const stand = carWorldPoint(parkX, parkZ, parkYaw, a.standLocal.x, a.standLocal.z);
  const sill = carWorldPoint(parkX, parkZ, parkYaw, a.sillLocal.x, a.sillLocal.z);
  const seat = carWorldPoint(parkX, parkZ, parkYaw, a.seatLocal.x, a.seatLocal.z);
  const walkDist = Math.hypot(stand.x - startX, stand.z - startZ);
  return {
    kind: 'enter',
    vehicleKind,
    isBike: a.isBike,
    side,
    age: 0,
    dur: a.isBike ? 0.90 : clamp(1.04 + walkDist * 0.09, 1.06, 1.32),
    parkX,
    parkZ,
    parkYaw,
    start: { x: startX, z: startZ },
    startYaw,
    stand,
    sill,
    seat,
    seatY: a.seatY,
    groundY: a.groundY,
    walkDist,
    hadCourtyard,
    openedSfx: false,
    closedSfx: false,
    weightSfx: false,
  };
}

export function sampleCarTransition(state) {
  const p = clamp(state.age / Math.max(0.05, state.dur), 0, 1);
  const { side, parkYaw, seat, sill, seatY, groundY, isBike } = state;
  const doorFaceYaw = parkYaw - side * (Math.PI * 0.5);
  const outFaceYaw = parkYaw + side * (Math.PI * 0.55);

  if (state.kind === 'exit') {
    const openIn = isBike ? 0 : smoothstep(0.02, 0.28, p);
    const shutOut = isBike ? 0 : 1 - smoothstep(0.68, 0.95, p);
    const doorVal = Math.min(openIn, shutOut);
    const moveT = smoothstep(0.26, 0.68, p);
    let x, z;
    if (moveT < 0.48) {
      const k = smoothstep(0, 0.48, moveT);
      x = lerp(seat.x, sill.x, k);
      z = lerp(seat.z, sill.z, k);
    } else {
      const k = smoothstep(0.48, 1, moveT);
      x = lerp(sill.x, state.end.x, k);
      z = lerp(sill.z, state.end.z, k);
    }
    const y = lerp(seatY, groundY, smoothstep(0.30, 0.66, p));
    const seatAmt = 1 - smoothstep(0.24, 0.62, p);
    const duck = isBike ? Math.sin(Math.PI * smoothstep(0.20, 0.62, p)) * 0.45 : Math.sin(Math.PI * smoothstep(0.18, 0.64, p));
    const doorReach = isBike ? 0 : smoothstep(0.04, 0.24, p) * (1 - smoothstep(0.30, 0.44, p))
      + smoothstep(0.68, 0.78, p) * (1 - smoothstep(0.86, 0.96, p));
    const turnOut = lerpAngle(parkYaw, outFaceYaw, smoothstep(0.18, 0.56, p));
    const yaw = p < 0.66
      ? turnOut
      : lerpAngle(outFaceYaw, lerpAngle(doorFaceYaw, parkYaw, smoothstep(0.86, 1, p)), smoothstep(0.66, 0.86, p));
    const stepPulse = Math.sin(Math.PI * smoothstep(0.30, 0.72, p));
    return {
      p,
      x,
      y,
      z,
      yaw,
      speed: stepPulse * 1.85,
      gesture: { seat: seatAmt, duck, door: doorReach, side },
      driverDoor: side < 0 && !isBike ? doorVal : 0,
      paxDoor: side > 0 && !isBike ? doorVal : 0,
      doorOpenTrigger: !isBike && p >= 0.03,
      weightTrigger: p >= 0.46,
      doorCloseTrigger: !isBike && p >= 0.92,
      done: p >= 1,
    };
  }

  // Enter sequence: walk to door -> open door -> duck & sit -> pull door shut.
  const openIn = isBike ? 0 : smoothstep(0.16, 0.38, p);
  const shutOut = isBike ? 0 : 1 - smoothstep(0.72, 0.96, p);
  const doorVal = Math.min(openIn, shutOut);
  const approachYaw = Math.hypot(state.stand.x - state.start.x, state.stand.z - state.start.z) > 0.14
    ? Math.atan2(state.stand.x - state.start.x, -(state.stand.z - state.start.z))
    : doorFaceYaw;

  let x, z, y = groundY, yaw = approachYaw, speed = 0;
  if (p < 0.34) {
    const k = smoothstep(0.0, 0.34, p);
    x = lerp(state.start.x, state.stand.x, k);
    z = lerp(state.start.z, state.stand.z, k);
    yaw = lerpAngle(state.startYaw, lerpAngle(approachYaw, doorFaceYaw, smoothstep(0.16, 0.34, p)), smoothstep(0, 0.25, p));
    speed = state.walkDist > 0.15 ? 2.25 * Math.sin(Math.PI * Math.min(0.95, 0.18 + k * 0.8)) : 0.7;
  } else {
    const moveT = smoothstep(0.34, 0.74, p);
    if (moveT < 0.5) {
      const k = smoothstep(0, 0.5, moveT);
      x = lerp(state.stand.x, sill.x, k);
      z = lerp(state.stand.z, sill.z, k);
    } else {
      const k = smoothstep(0.5, 1, moveT);
      x = lerp(sill.x, seat.x, k);
      z = lerp(sill.z, seat.z, k);
    }
    y = lerp(groundY, seatY, smoothstep(0.38, 0.72, p));
    yaw = lerpAngle(doorFaceYaw, parkYaw, smoothstep(0.36, 0.72, p));
    speed = Math.sin(Math.PI * moveT) * 1.35;
  }

  const seatAmt = smoothstep(0.38, 0.74, p);
  const duck = isBike ? Math.sin(Math.PI * smoothstep(0.34, 0.74, p)) * 0.45 : Math.sin(Math.PI * smoothstep(0.32, 0.76, p));
  const doorReach = isBike ? 0 : smoothstep(0.12, 0.28, p) * (1 - smoothstep(0.36, 0.48, p))
    + smoothstep(0.70, 0.82, p) * (1 - smoothstep(0.90, 0.99, p));

  return {
    p,
    x,
    y,
    z,
    yaw,
    speed,
    gesture: { seat: seatAmt, duck, door: doorReach, side },
    driverDoor: side < 0 && !isBike ? doorVal : 0,
    paxDoor: side > 0 && !isBike ? doorVal : 0,
    doorOpenTrigger: !isBike && p >= 0.16,
    weightTrigger: p >= 0.62,
    doorCloseTrigger: !isBike && p >= 0.92,
    done: p >= 1,
  };
}
