// Timeline of "Two Ships Raced 14,000 Miles From China and Finished Half an Hour Apart": shots timed to words.json.
// Two sets in one world, far apart so nothing of one shows in another:
//   the Channel at the origin: open sea, the clipper Ariel always at the origin (bow toward +z, sailing east), the
//   Taeping placed per shot; the English shore to her left (+x): the shingle spit of Dungeness with its lighthouse and,
//   further on, white chalk cliffs;
//   London at DOCK: the Thames along x (river for local z > 0, a far bank beyond), the stone quay (local z < 0) with
//   warehouses and tea chests, the entrance channel of a dock (local x within +-CH_W) cut into the quay, its two lock
//   gates at local z = GATE_Z, and the dock basin behind it.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2010;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the water surface and the sea bed */
export const WATER_Y = -1.2, BED_Y = -7;
/** the clippers: how deep the hull sits, the deck height in the hull's frame, so the deck in the world */
export const SINK = 1.4, DECK_L = 3.8, DECK_Y = WATER_Y - SINK + DECK_L;
/** the English shore at sea: land starts at x = SHORE_X; Dungeness lighthouse; the chalk cliffs from z = CLIFF_Z0 */
export const SHORE_X = 170, LIGHT: V3 = [196, 0, 70], CLIFF_Z0 = 260;
/** London: origin, quay top height, the dock channel half-width, the gate line, the basin */
export const DOCK: V3 = [0, 0, -3000];
export const QY = 1.6, CH_W = 8, CH_Z = -46, GATE_Z = -14, BASIN_X = 70, BASIN_Z = -150, FAR_Z = 140;
export const D = (x: number, y: number, z: number): V3 => [DOCK[0] + x, DOCK[1] + y, DOCK[2] + z];

// story beats (seconds on the voice clock)
export const T_FOURTEEN = 1.34, T_HALF = 3.7, T_APART = 4.25;
export const T_SEPT = 5.28, T_CLIPPERS = 7.55, T_TEA = 9.88, T_DOCK = 11.12, T_BONUS = 11.7;
export const T_ARIEL = 12.76, T_TAEPING = 13.3, T_SAME = 14.41, T_NINETY = 14.88, T_LONDON = 16.35, T_BETTING = 16.8;
export const T_FORTY = 18.16, T_DAWN = 19.68, T_KEAY = 20.4, T_SAIL = 21.66, T_BEHIND = 21.98, T_INSTINCT = 22.86, T_TAEPING2 = 23.95;
export const T_FLY = 25.49, T_SIDE = 26.29;
export const T_EIGHTEEN = 28.0, T_DUNGENESS = 29.7, T_ROCKETS = 31.02, T_RACES = 32.52;
export const T_SIXTEEN = 33.76, T_PILOT = 36.12, T_TUG = 37.9, T_LEADS = 38.33;
export const T_FORTYSEVEN = 39.44, T_GATES = 42.23, T_FIRST = 42.5, T_LOW = 43.76;
export const T_ZERO = 45.02, T_HIGHER = 46.5, T_SLIPS = 47.49;
export const T_FOLLOWS = 49.69, T_LATER = 50.98;
export const T_OWNERS = 51.79, T_SPLIT = 53.61, T_BONUS2 = 54.02;
export const T_THREE = 55.49, T_TIDE = 56.85, T_FLOODED = 58.14, T_PRICE = 59.33, T_FELL = 59.64;
export const T_WORLD = 61.35, T_FIRST2 = 61.92, T_WON = 62.62, T_CHEAPER = 62.86, T_TEA2 = 63.26;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 150), mk(2, 150, 360), mk(3, 360, 530), mk(4, 530, 660, "golden"), mk(5, 660, 740, "golden"), mk(6, 740, 830),
  mk(7, 830, 1000, "golden"), mk(8, 1000, 1120, "golden"), mk(9, 1120, 1180), mk(10, 1180, 1348, "golden"),
  mk(11, 1348, 1470, "golden"), mk(12, 1470, 1540, "golden"), mk(13, 1540, 1650, "golden"), mk(14, 1650, 1800),
  mk(15, 1800, TOTAL, "golden"),
];
/** crossfades (frames): out to sea at dawn (4), to the day aerial (6), to Dungeness (7), up the Thames (9), to the dock
 *  gates at night (10), to the owners (13), to the tea market days later (14), to the moored ships at sunset (15) */
export const XFADE: Record<number, number> = { 4: 12, 6: 10, 7: 10, 9: 10, 10: 10, 13: 10, 14: 12, 15: 12 };
export const FLASH_AT = 150;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story physics ----------------
export const fr = (t: number) => Math.round(t * FPS);
/** shots at sea (the rest are in London) */
export const AT_SEA = new Set([1, 4, 5, 6, 7, 8]);
/** a ship pose: centre x, z, heading (rotation about y; 0 = bow toward +z), roll, and whether it is under sail */
export type ShipPose = { x: number; z: number; yaw: number; roll: number; sails: number; on: boolean };
const off: ShipPose = { x: 0, z: 0, yaw: 0, roll: 0, sails: 1, on: false };
const sea = (x: number, z: number, t: number, ph: number, sails = 1, yaw = 0): ShipPose => ({ x, z, yaw, roll: 0.035 * Math.sin(t * 1.1 + ph) - 0.05 * sails, sails, on: true });
/** the Ariel (at sea always at the origin) */
export const arielAt = (id: number, t: number): ShipPose => {
  if (AT_SEA.has(id)) return sea(0, 0, t, 0, id === 7 || id === 8 ? 0.15 : 1);
  if (id === 9) return { x: DOCK[0] - 222 + 2.4 * (t - 37.3), z: DOCK[2] + 66, yaw: Math.PI / 2, roll: 0, sails: 0, on: true };
  if (id === 10) return { x: DOCK[0], z: DOCK[2] + 26, yaw: Math.PI, roll: 0, sails: 0, on: true };
  if (id === 12) return { x: DOCK[0], z: DOCK[2] + 34 - 2.6 * (t - 49.0), yaw: Math.PI, roll: 0, sails: 0, on: true };
  if (id === 15) return { x: DOCK[0] + 12, z: DOCK[2] - 100, yaw: Math.PI, roll: 0, sails: 0, on: true };
  return off;
};
/** the Taeping per shot */
export const taepingAt = (id: number, t: number): ShipPose => {
  if (id === 1) return sea(-27, -7, t, 1.3);
  if (id === 4 || id === 5) return sea(-30, -330 + 9 * (t - 17.7), t, 1.3);
  if (id === 6) return sea(-28, -4 + 0.6 * (t - 24.7), t, 1.3);
  if (id === 7) return sea(-34, -150 + 13 * (t - 27.7), t, 1.3);
  if (id === 8) return sea(-58, -60 + 8 * (t - 33.3), t, 1.3, 0.15);
  if (id === 9) return { x: DOCK[0] - 150 + 2.4 * (t - 37.3), z: DOCK[2] + 46, yaw: Math.PI / 2, roll: 0, sails: 0, on: true };
  if (id === 11) return { x: DOCK[0], z: DOCK[2] + 12 - 4.2 * Math.max(0, t - 44.9), yaw: Math.PI, roll: 0, sails: 0, on: true };
  if (id === 15) return { x: DOCK[0] - 12, z: DOCK[2] - 100, yaw: Math.PI, roll: 0, sails: 0, on: true };
  return off;
};
/** the gentle heave of a hull (sails set: a bigger, quicker rise and fall) */
export const bobAt = (sails: number, t: number, ph: number) => (sails > 0.5 ? 0.12 * Math.sin(t * 1.3 + ph) : 0.04 * Math.sin(t * 0.9 + ph));
export const PH_ARIEL = 0, PH_TAEPING = 1.7;
/** the dock gates: 0 shut, 1 open (shut and waiting in 10, open for the Taeping in 11, opening for the Ariel in 12) */
export const gatesOpen = (id: number, t: number) => (id === 11 || id === 15 ? 1 : id === 12 ? smooth((t - 48.6) / 1.4) : 0);
/** the tide in the dock entrance: how far the water stands below its full level */
export const tideDrop = (id: number) => (id === 10 ? 1.5 : 0);
/** the water slides past the hulls at sea (texture scroll speed, m/s) */
export const seaSpeed = (id: number) => (id === 7 || id === 8 ? 1.2 : id === 4 || id === 5 ? 6 : 7);

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const Pp = (f: number, t: number) => pushK(f, fr(t) - 3, 0, 0.005, 30);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** where the people stand */
export const KEAY_DECK: V3 = [0.4, DECK_Y, -12.5];
export const QUAY_A: V3 = D(70, QY, -18); // the tea quay (shots 2, 3, 13, 14)
export const KEAY_QUAY: V3 = D(3, QY, -154); // Keay on the basin quay at sunset (15)

// shot 1 (hook): low on the water ahead of the two clippers racing side by side; punch on "fourteen", "half"
const S1a = (f: number) => dolly([26, 3.2, 74], [-12, 13, 0], pushK(f, 0, 0.0012) * Pp(f, T_FOURTEEN) * Pp(f, T_HALF), { fov: 52, roll: 0.03 });
// shot 2: the London tea quay: chests, a merchant with the bonus purse, the warehouses; punch on "clippers", "bonus"
const S2a = (f: number) => dolly(add(QUAY_A, [-6, 2.0, 13]), add(QUAY_A, [1.2, 1.5, -3]), pushK(f, 150, 0.0014) * Pp(f, T_CLIPPERS) * Pp(f, T_BONUS), { fov: 46, roll: -0.03 });
// shot 3: the betting crowd round the bookmaker's board on the quay; punch on "Taeping", "betting"
const S3a = (f: number) => dolly(add(QUAY_A, [9, 2.2, 10]), add(QUAY_A, [3.2, 1.5, -2.4]), pushK(f, 360, 0.0014) * Pp(f, T_TAEPING) * Pp(f, T_BETTING), { fov: 46, roll: 0.03 });
// shot 4 (golden): on the Ariel's deck at dawn: Captain Keay at the stern rail; punch on "dawn", "sail"
const S4a = (f: number) => dolly(add(KEAY_DECK, [-2.4, 1.6, 6.2]), add(KEAY_DECK, [0, 1.35, 0]), pushK(f, 530, 0.0016) * Pp(f, T_DAWN) * Pp(f, T_SAIL), { fov: 44, roll: -0.03 });
// shot 5 (golden): over his shoulder, astern: the far sail on the horizon; punch on "Taeping"
const S5a = (f: number) => dolly(add(KEAY_DECK, [1.2, 2.3, 2.0]), [-26, 7, -300], pushK(f, 660, 0.0022) * Pp(f, T_TAEPING2), { fov: 30, roll: 0.02 });
// shot 6: high over the Channel: both ships side by side, the white cliffs far off; punch on "side"
const S6a = (f: number) => dolly([-92, 44, 78], [-8, 6, 6], pushK(f, 740, 0.0016) * Pp(f, T_SIDE), { fov: 50, roll: -0.03 });
// shot 7 (golden): off Dungeness: the Ariel hove to firing rockets, the lighthouse, the Taeping coming up; punch on
// "rockets", "races"
const S7a = (f: number) => dolly([-58, 7, -46], [40, 16, 40], pushK(f, 830, 0.0012) * Pp(f, T_ROCKETS) * Pp(f, T_RACES), { fov: 54, roll: 0.03 });
// shot 8 (golden): the pilot's boat alongside the Ariel, Keay at the rail; punch on "pilot"
export const PILOT_BOAT: V3 = [-7.6, WATER_Y, 3];
const S8a = (f: number) => dolly([-24, 3.2, 17], [-4.5, 2.6, 1.5], pushK(f, 1000, 0.0014) * Pp(f, T_PILOT), { fov: 46, roll: -0.03 });
// shot 9: up the Thames: the tugs tow the Taeping ahead, the Ariel behind; punch on "tug"
const S9a = (f: number) => dolly(D(-96, 8, -4), D(-176, 9, 62), pushK(f, 1120, 0.0016) * Pp(f, T_TUG), { fov: 48, roll: 0.03 });
// shot 10 (golden): inside the dock looking out: the gates shut, the tide low, the Ariel waiting; punch on "first", "low"
const S10a = (f: number) => dolly(D(-15, 6.5, -40), D(0, 2.4, 4), pushK(f, 1180, 0.0014) * Pp(f, T_FIRST) * Pp(f, T_LOW), { fov: 50, roll: -0.03 });
// shot 11 (golden): the Taeping glides in through her open gates, the crowd cheers; punch on "Zero", "slips"
const S11a = (f: number) => dolly(D(22, 5.5, -42), D(0, 4.5, -12), pushK(f, 1348, 0.0014) * Pp(f, T_ZERO) * Pp(f, T_SLIPS), { fov: 50, roll: 0.03 });
// shot 12 (golden): from the river quay: the gates swing open and the Ariel follows; punch on "later"
const S12a = (f: number) => dolly(D(30, 9, -20), D(0, 6, 16), pushK(f, 1470, 0.0016) * Pp(f, T_LATER), { fov: 54, roll: -0.03 });
// shot 13 (golden): the two owners on the quay split the purse; punch on "split"
export const OWNERS_AT: V3 = add(QUAY_A, [-1.0, 0, 0.6]);
const S13a = (f: number) => dolly(add(OWNERS_AT, [0.6, 1.5, 6.2]), add(OWNERS_AT, [0, 1.35, 0]), pushK(f, 1540, 0.0016) * Pp(f, T_SPLIT), { fov: 44, roll: 0.03 });
// shot 14: days later: the quay heaped with tea chests, the price board's arrow drops; punch on "flooded", "fell"
const S14a = (f: number) => dolly(add(QUAY_A, [-10, 3.4, 15]), add(QUAY_A, [1.5, 2.0, -3]), pushK(f, 1650, 0.0012) * Pp(f, T_FLOODED) * Pp(f, T_FELL), { fov: 50, roll: -0.03 });
// shot 15 (end, golden): the two clippers moored side by side in the basin at sunset, Keay on the quay with a cup of
// tea; then close on Keay tasting it; punch on "cheaper"
export const F_CLOSE = fr(T_WON) - 22;
const S15a = (f: number) => dolly(add(KEAY_QUAY, [-2.2, 3.0, -10]), add(KEAY_QUAY, [0, 7, 40]), pushK(f, 1800, 0.0012) * Pp(f, T_WORLD), { fov: 56, roll: 0.03 });
const S15b = (f: number) => dolly(add(KEAY_QUAY, [-1.2, 1.55, -3.6]), add(KEAY_QUAY, [0.15, 1.42, 0]), pushK(f, F_CLOSE, 0.0016) * Pp(f, T_CHEAPER), { fov: 44, roll: -0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 150, s: S2a }],
  3: [{ f: 360, s: S3a }],
  4: [{ f: 530, s: S4a }],
  5: [{ f: 660, s: S5a }],
  6: [{ f: 740, s: S6a }],
  7: [{ f: 830, s: S7a }],
  8: [{ f: 1000, s: S8a }],
  9: [{ f: 1120, s: S9a }],
  10: [{ f: 1180, s: S10a }],
  11: [{ f: 1348, s: S11a }],
  12: [{ f: 1470, s: S12a }],
  13: [{ f: 1540, s: S13a }],
  14: [{ f: 1650, s: S14a }],
  15: [{ f: 1800, s: S15a }, { f: F_CLOSE, cut: true, s: S15b }],
};

// impact kicks: [seconds, strength]: the rockets, the gates that will not open, zero, the split, the price falling
const KICKS: [number, number][] = [
  [T_ROCKETS - 2 / 30, 0.12], [T_LOW - 2 / 30, 0.1], [T_ZERO - 2 / 30, 0.16], [T_SPLIT - 2 / 30, 0.08], [T_FELL - 2 / 30, 0.14],
];
export const KICK_FRAMES = KICKS.map(([t]) => Math.floor(t * FPS + 1e-6));
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f / FPS);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const Ln = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * Ln * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const at = (p: V3) => () => p;
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 150, cInf: 10, focus: at(add(QUAY_A, [0, 1.6, -1])) },
  { f: 360, cInf: 10, focus: at(add(QUAY_A, [3.2, 1.6, -2.4])) },
  { f: 530, cInf: 13, focus: at(add(KEAY_DECK, [0, 1.6, 0])) },
  { f: 660, cInf: 0 },
  { f: 1000, cInf: 7, focus: at([-5.6, 2.2, 3]) },
  { f: 1120, cInf: 0 },
  { f: 1540, cInf: 13, focus: at(add(OWNERS_AT, [0, 1.6, 0])) },
  { f: 1650, cInf: 7, focus: at(add(QUAY_A, [1.5, 1.6, -3])) },
  { f: 1800, cInf: 0 },
  { f: F_CLOSE, cInf: 14, focus: at(add(KEAY_QUAY, [0, 1.6, 0])) },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus ?? (k < 1 ? p.focus : undefined) };
};

/** near framing objects: Kenney models just in front of the lens for a few shots */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 150, b: 360, kit: "lantern", pos: add(QUAY_A, [-4.6, 0, 9.0]), s: 0.7, yaw: 0.3 },
  { a: 1348, b: 1470, kit: "lantern", pos: D(18, QY, -37), s: 0.8, yaw: -0.3 },
  { a: 1540, b: 1650, kit: "lantern", pos: add(OWNERS_AT, [2.4, 0, 3.4]), s: 0.6, yaw: 0.4 },
];
