const toRad = Math.PI / 180, toDeg = 180 / Math.PI;
const clip = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
export const horizontalFov = (vertical, aspect) => 2 * Math.atan(Math.tan(vertical * toRad / 2) * aspect) * toDeg;

export function lens(aspect, mode, speed = 0) {
  const drive = mode === 'drive', extra = drive ? clip(Math.abs(speed) * .16, 0, 4) : 0;
  // Treat the phone as a wide camera, not a 49-degree vertical lens stretched to 2.2:1.
  const vertical = (mode === 'intro' ? 50 : drive ? 49 : 51) + extra;
  const horizontal = (mode === 'intro' ? 82 : drive ? 82 : 77) + extra;
  return Math.min(vertical, 2 * Math.atan(Math.tan(horizontal * toRad / 2) / Math.max(.35, aspect)) * toDeg);
}
export const CAMERA_MODES = ['chase', 'bonnet', 'cockpit', 'cinematic'];
export const CAMERA_LABELS = { chase: 'Chase', bonnet: 'Bonnet', cockpit: 'Cockpit', cinematic: 'Cinematic' };

export function followRig(mode, speed = 0) {
  const v = clip(Math.abs(speed), 0, 32);
  if (mode === 'drive') return { distance: 7.1 + .048 * v, height: 2.75 + .022 * v, lead: 5.6 + .11 * v, aimHeight: 1.12 };
  return { distance: 5.45, height: 3.30, lead: 2.1, aimHeight: 1.12 };
}

// A lower, closer walking camera keeps enough road and objective in the frame.
export function walkingRig(aspect, energy = 0) {
  const wide = clip((aspect - 1.2) * .65, 0, 1);
  return {
    distance: 4.28 + wide * .24, height: 2.33 + clip(energy, 0, 1) * .04,
    shoulder: .49 + wide * .23, lead: 1.65, aimHeight: 1.16
  };
}
export function softenHeading(from, to, dt) {
  return from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * (1 - Math.exp(-12 * Math.max(0, dt)));
}

export function cityDriveRig(speed, height, camMode = 'chase') {
  if (camMode === 'bonnet') return { distance: -.78, height: 1.25, lead: 15.5, aimHeight: .98, shoulder: 0, fovOffset: 7 };
  if (camMode === 'cockpit') return { distance: -.08, height: 1.27, lead: 13.5, aimHeight: 1.12, shoulder: -.34, fovOffset: 11 };
  if (camMode === 'cinematic') {
    const v = clip(Math.abs(speed), 0, 32);
    return { distance: 13.8 + .07 * v, height: 6.9 + .05 * v, lead: 7.2 + .12 * v, aimHeight: 1.15, shoulder: 1.6, fovOffset: -2 };
  }
  const base = followRig('drive', speed), compact = clip((415 - height) / 155, 0, 1);
  return {
    distance: base.distance - compact * 1.85, height: base.height + .12 - compact * .72,
    lead: base.lead - compact * 1.10, aimHeight: base.aimHeight - compact * .12, shoulder: 0, fovOffset: 0
  };
}
