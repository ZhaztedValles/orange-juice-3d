// Timeline of "The Thames Flooded Their Tunnel, So They Threw a Dinner Party Inside": shots timed to words.json.
// Two sets in one world. Outside: the Rotherhithe river bank (the quay runs along x at z = 0, land for z < 0 with the
// shaft and the town, the Thames for z > 0, the far Wapping bank at z = FAR_Z). Inside: the tunnel, built on its own
// far to the east at TUN (local x across, z along the bores): two brick bores side by side (centres at x = -BX and
// +BX), the central wall between them pierced by cross arches, the shaft end at z = 0, the workings and the iron
// shield at the face (z = TL). Nothing else stands near the tunnel set, so the sun reaches inside (its brick casts
// no shadow) and the camera never sees past its walls.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2025;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the river surface, the river bed, the far bank */
export const WATER_Y = -1.2, BED_Y = -6, FAR_Z = 150;
/** the Rotherhithe shaft (a round brick tower on the bank) and its engine chimney */
export const SHAFT: V3 = [-16, 0, -10];
export const SHAFT_R = 7.5;
/** the café of the analogy (a house in the street; its front at z + 4) */
export const CAFE: V3 = [36, 0, -15];
/** the tunnel set: its origin, bore centre offset, bore half width, spring line, crown, the face */
export const TUN: V3 = [1500, 0, 0];
export const BX = 3.4, BW = 2.3, SPRING = 3.6, CROWN = SPRING + BW, TL = 60, WORK_Z = 56;
/** tunnel local -> world */
export const T = (x: number, y: number, z: number): V3 => [TUN[0] + x, TUN[1] + y, TUN[2] + z];
/** the banquet table (west bore), the miners' table (east bore), the band */
export const TABLE_Z0 = 24, TABLE_Z1 = 42, MTABLE_Z0 = 24, MTABLE_Z1 = 40;
export const BAND_Z = 45.5;
/** the diving-bell barge and the clay boats on the river */
export const BARGE: V3 = [6, WATER_Y, 36];
export const CLAY_BOATS: V3[] = [[1.4, WATER_Y, 30.5], [4.8, WATER_Y, 33.5]];
/** boats and ships on the river: x, z, yaw, hull colour, size, sails */
export type Boat = { x: number; z: number; yaw: number; col: string; s: number; sail?: boolean };
export const BOATS: Boat[] = [
  { x: -20, z: 14, yaw: 0.3, col: "#b8463c", s: 1 },
  { x: -4.5, z: 61.2, yaw: 2.3, col: "#4a3a2e", s: 4, sail: true },
  { x: 22, z: 12, yaw: -0.5, col: "#3f6fb5", s: 1 },
  { x: 40, z: 70, yaw: 1.5, col: "#4a3a2e", s: 3.2, sail: true },
  { x: -30, z: 95, yaw: -1.6, col: "#3a3430", s: 3.6, sail: true },
  { x: 70, z: 110, yaw: 1.4, col: "#5a3a2a", s: 3, sail: true },
  { x: -70, z: 60, yaw: 1.7, col: "#e0b04a", s: 1.2 },
];

// story beats (seconds on the voice clock)
export const T_THAMES = 1.75, T_BURST = 2.14, T_DINNER = 4.67, T_INSIDE = 5.3;
export const T_NEVER = 6.72, T_RIVER = 8.05, T_MARC = 8.68, T_SHIELD = 10.01, T_CELLS = 11.04, T_MINER = 12.0, T_INCH = 13.44;
export const T_ISAMBARD = 15.03, T_TWENTY = 15.72, T_RAN = 16.35;
export const T_SHIPS = 18.76, T_DRIPPED = 19.9, T_ROOF = 20.43;
export const T_MAY = 21.6, T_FEET = 23.51, T_POURING = 25.02;
export const T_BELL = 27.93, T_HOLE = 28.6, T_ISAMBARD2 = 29.35, T_FLOODED = 30.51, T_FELL = 32.09;
export const T_BAGS = 33.04, T_PLUGGED = 33.73, T_PUMPED = 35.02;
export const T_YOU = 35.95, T_MONEY = 38.2, T_NEWS = 39.65;
export const T_CAFE = 40.75, T_FIRE = 41.89, T_SAFE = 43.49, T_EVERYONE = 44.39, T_DINNER2 = 45.17;
export const T_NOV = 46.26, T_DRAPES = 47.38, T_LAMPS = 48.17, T_FEASTED = 49.94, T_BAND = 51.3;
export const T_NEXT = 52.85, T_HUNDRED = 53.85, T_PICKAXE = 55.1, T_SPADE = 55.81, T_TOAST = 56.38;
export const T_TWO = 57.26, T_AGAIN = 59.08;
export const T_OPENED = 60.1, T_SIXTEEN = 60.5, T_TRAINS = 62.24, T_RUMBLE = 62.74, T_ROOM = 64.05;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 138), mk(2, 138, 186, "golden"), mk(3, 186, 297), mk(4, 297, 435), mk(5, 435, 520), mk(6, 520, 594),
  mk(7, 594, 634), mk(8, 634, 790), mk(9, 790, 873), mk(10, 873, 988), mk(11, 988, 1075), mk(12, 1075, 1209),
  mk(13, 1209, 1375), mk(14, 1375, 1536, "golden"), mk(15, 1536, 1582, "golden"), mk(16, 1582, 1714, "golden"),
  mk(17, 1714, 1795, "golden"), mk(18, 1795, TOTAL),
];
/** crossfades (frames): the street to the November banquet (14), sixteen years on (18) */
export const XFADE: Record<number, number> = { 14: 12, 18: 14 };
export const FLASH_AT = 186;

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
/** which tunnel shots: the inside set */
export const INSIDE = new Set([1, 2, 4, 5, 7, 8, 10, 14, 15, 16, 17, 18]);
/** the banquet dressing (drapes, tables, gas candelabra) */
export const DRESSED = new Set([2, 14, 15, 16, 17]);
/** the tunnel finished (rails, no shield, no workings) */
export const FINISHED = (id: number) => id === 18;
/** the water inside the tunnel at time t (local y of its surface; below 0 = dry) */
export const tunnelWater = (id: number, t: number) => {
  if (id === 1) return -0.5 + 1.6 * smooth((t - T_BURST) / 2.6);
  if (id === 8) return -0.5 + 1.7 * smooth((t - T_POURING) / 1.8);
  if (id === 10) return 2.5;
  if (id === 17) return -0.5 + 0.9 * smooth((t - T_AGAIN) / 1.6);
  return -1;
};
/** the punt in the flooded tunnel, coming toward the lens (local z) */
export const puntZ = (t: number) => 41 - 2.2 * (t - 29.1);
/** the diving bell: lowered on its chain into the river (y of its top) */
export const bellY = (t: number) => 2.6 - 3.6 * smooth((t - 26.6) / 2.4);
/** the train in the finished tunnel (local z of its nose), rolling toward the lens */
export const trainZ = (t: number) => 74 - 38 * smooth((t - 61.2) / 4.4);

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
const P = (f: number, t: number) => pushK(f, fr(t) - 3, 0, 0.005, 30);

/** where the people stand (tunnel local unless named otherwise) */
export const MARC_AT: V3 = [-6.6, 0, -3.2];
export const ISAMBARD_AT: V3 = [-3.0, 0, 50.5];
export const INVESTORS_AT: V3[] = [[18.6, 0, -5.4], [20.2, 0, -5.9], [21.8, 0, -5.3]];
export const OWNER_AT: V3 = [CAFE[0] + 0.6, 0, CAFE[2] + 5.3];

// shot 1 (hook): in the west bore, the shield ahead; the river bursts in at the top; punch on "burst"
const S1a = (f: number) => dolly(T(-3.6, 1.7, 46), T(-1.6, 3.0, TL), pushK(f, 0, 0.0016) * P(f, T_BURST), { fov: 52, roll: 0.03 });
// shot 2 (golden): the banquet down the table; punch on "inside"
const S2a = (f: number) => dolly(T(-3.4, 2.3, 18.5), T(-3.4, 1.2, 33), pushK(f, 138, 0.0018) * P(f, T_INSIDE), { fov: 52, roll: -0.03 });
// shot 3: high over the Thames toward the Rotherhithe bank and its shaft; then down to Marc on the quay
const S3a = (f: number) => dolly([34, 26, 64], [-10, 0, -6], pushK(f, 186, 0.0016), { fov: 50, roll: -0.03 });
const S3b = (f: number) => dolly([-3.6, 1.8, 3.6], [-6.8, 1.8, -3.6], pushK(f, fr(T_MARC) - 3, 0.0018), { fov: 46, roll: 0.03 });
// shot 4: the shield: thirty-six cells, a miner in each; punch on "cells" and "inch"
const S4a = (f: number) => dolly(T(-2.8, 3.1, 50.5), T(-1.8, 3.0, TL), pushK(f, 297, 0.0016) * P(f, T_CELLS) * P(f, T_INCH), { fov: 54, roll: 0.03 });
// shot 5: Isambard in the workings; punch on "twenty-one"
const S5a = (f: number) => dolly(T(-3.9, 1.75, 46.2), T(-2.9, 1.65, 50.5), pushK(f, 435, 0.0018) * P(f, T_TWENTY), { fov: 44, roll: -0.03 });
// shot 6: low over the river: ships sail over where the tunnel runs; punch on "ships"
const S6a = (f: number) => dolly([8, 0.6, 10], [8, 3.5, 80], pushK(f, 520, 0.0018) * P(f, T_SHIPS), { fov: 50, roll: 0.03 });
// shot 7: up at the dripping roof of the east bore
const S7a = (f: number) => dolly(T(3.4, 1.5, 37.5), T(3.3, 3.3, 44), pushK(f, 594, 0.0024), { fov: 50, roll: -0.03 });
// shot 8: the shield of the east bore; the Thames pours in; punch on "pouring"
const S8a = (f: number) => dolly(T(3.6, 1.9, 47), T(1.8, 2.8, TL), pushK(f, 634, 0.0016) * P(f, T_FEET) * P(f, T_POURING), { fov: 52, roll: 0.03 });
// shot 9: the diving bell lowered from a barge; punch on "hole"
const S9a = (f: number) => dolly([BARGE[0] + 9, 3.2, BARGE[2] - 9], [BARGE[0], -0.2, BARGE[2]], pushK(f, 790, 0.0018) * P(f, T_HOLE), { fov: 48, roll: -0.03 });
// shot 10: the flooded west bore: the punt comes toward the lens; punch on "fell"
const S10a = (f: number) => dolly(T(-3.4, 3.8, 29), T(-3.4, 3.2, 38), pushK(f, 873, 0.0016) * P(f, T_FELL), { fov: 50, roll: 0.03 });
// shot 11: boats drop bags of clay into the hole; punch on "plugged"
const S11a = (f: number) => dolly([3, 4.4, 21], [3, -0.4, 32], pushK(f, 988, 0.0018) * P(f, T_PLUGGED), { fov: 48, roll: -0.03 });
// shot 12: the investors on the quay with their newspapers; punch on "money", "news"
const S12a = (f: number) => dolly([20.4, 1.9, 4.6], [20.2, 1.6, -5.6], pushK(f, 1075, 0.0016) * P(f, T_MONEY) * P(f, T_NEWS), { fov: 48, roll: 0.03 });
// shot 13: the café after its kitchen fire; the owner waves everyone in; punch on "fire", "dinner"
const S13a = (f: number) => dolly([CAFE[0] - 2.6, 1.9, CAFE[2] + 13.5], [CAFE[0] + 0.4, 2.3, CAFE[2] + 4], pushK(f, 1209, 0.0016) * P(f, T_FIRE) * P(f, T_DINNER2), { fov: 48, roll: -0.03 });
// shot 14 (golden): high down the banquet table; punch on "lamps", "feasted"
const S14a = (f: number) => dolly(T(-3.4, 3.7, 19), T(-3.4, 0.9, 35), pushK(f, 1375, 0.0016) * P(f, T_LAMPS) * P(f, T_FEASTED), { fov: 52, roll: 0.03 });
// shot 15 (golden): the band in red at the end of the table
const S15a = (f: number) => dolly(T(-2.9, 1.8, 41.0), T(-3.4, 1.75, BAND_Z + 0.6), pushK(f, 1536, 0.0024), { fov: 48, roll: -0.03 });
// shot 16 (golden): the miners' table in the east bore; punch on "toast"
const S16a = (f: number) => dolly(T(3.4, 2.4, 16.5), T(3.4, 1.6, 30), pushK(f, 1582, 0.0016) * P(f, T_TOAST), { fov: 52, roll: 0.03 });
// shot 17 (golden): down the banquet table: the river breaks in again; punch on "again"
const S17a = (f: number) => dolly(T(-3.4, 2.7, 21), T(-3.4, 1.9, 42), pushK(f, 1714, 0.0018) * P(f, T_AGAIN), { fov: 50, roll: -0.03 });
// shot 18: sixteen years on: the finished bores, a train rolls through; punch on "trains", "room"
const S18a = (f: number) => dolly(T(-3.4, 1.9, 12), T(-3.4, 2.0, 40), pushK(f, 1795, 0.0014) * P(f, T_TRAINS) * P(f, T_ROOM), { fov: 50, roll: 0.03 });

export const F_MARC = fr(T_MARC) - 8;
export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 138, s: S2a }],
  3: [{ f: 186, s: S3a }, { f: F_MARC, dur: 32, s: S3b }],
  4: [{ f: 297, s: S4a }],
  5: [{ f: 435, s: S5a }],
  6: [{ f: 520, s: S6a }],
  7: [{ f: 594, s: S7a }],
  8: [{ f: 634, s: S8a }],
  9: [{ f: 790, s: S9a }],
  10: [{ f: 873, s: S10a }],
  11: [{ f: 988, s: S11a }],
  12: [{ f: 1075, s: S12a }],
  13: [{ f: 1209, s: S13a }],
  14: [{ f: 1375, s: S14a }],
  15: [{ f: 1536, s: S15a }],
  16: [{ f: 1582, s: S16a }],
  17: [{ f: 1714, s: S17a }],
  18: [{ f: 1795, s: S18a }],
};

// impact kicks: [seconds, strength]: the bursts, Isambard's fall, the second flood
const KICKS: [number, number][] = [[T_BURST - 2 / 30, 0.2], [T_POURING - 2 / 30, 0.2], [T_FELL - 2 / 30, 0.15], [T_AGAIN - 2 / 30, 0.2]];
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
  { f: 0, cInf: 12, focus: at(T(-2.0, 2.5, 58.5)) },
  { f: 138, cInf: 13, focus: at(T(-3.4, 1.4, 27)) },
  { f: 186, cInf: 0 },
  { f: F_MARC, dur: 30, cInf: 12, focus: at([MARC_AT[0], 1.7, MARC_AT[2]]) },
  { f: 297, cInf: 10, focus: at(T(-1.0, 3.0, 58.8)) },
  { f: 435, cInf: 13, focus: at(T(ISAMBARD_AT[0], 1.7, ISAMBARD_AT[2])) },
  { f: 520, cInf: 0 },
  { f: 594, cInf: 11, focus: at(T(3.4, 3.6, 43)) },
  { f: 634, cInf: 10, focus: at(T(2.0, 2.6, 58.8)) },
  { f: 790, cInf: 0 },
  { f: 873, cInf: 12, focus: (f) => T(-3.4, 3.6, puntZ(f / FPS)) },
  { f: 988, cInf: 0 },
  { f: 1075, cInf: 10, focus: at([20.2, 1.7, -5.6]) },
  { f: 1209, cInf: 11, focus: at([OWNER_AT[0], 1.7, OWNER_AT[2]]) },
  { f: 1375, cInf: 7, focus: at(T(-3.4, 1.4, 28)) },
  { f: 1536, cInf: 13, focus: at(T(-3.4, 1.7, BAND_Z)) },
  { f: 1582, cInf: 11, focus: at(T(3.7, 1.6, 23.4)) },
  { f: 1714, cInf: 12, focus: at(T(-3.4, 1.4, 26)) },
  { f: 1795, cInf: 0 },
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
  { a: 435, b: 520, kit: "lantern", pos: T(-4.7, 0, 48.2), s: 0.55, yaw: 0.4 },
  { a: 594, b: 634, kit: "lantern", pos: T(4.5, 0, 39.6), s: 0.5, yaw: -0.3 },
  { a: 1075, b: 1209, kit: "lantern", pos: [18.7, 0, 2.0], s: 0.6, yaw: 0.2 },
  { a: 1582, b: 1714, kit: "lantern", pos: T(4.7, 0, 19.0), s: 0.55, yaw: 0.5 },
];
