// Timeline of "How Nadar Photographed the Pitch-Black Paris Catacombs in 1861": shots timed to words.json.
// Two sets in one world. Outside: a Paris street (cobbles along x at z = 0, houses on both sides), Nadar's studio on
// the north side with its glass top floor, the stone pavilion over the catacomb stairs, the battery cart, and a wall
// fountain with its tap (the analogy). Inside: the catacomb set built far to the east at TUN (local x across, z along):
// a long quarry gallery (x within +-GW) from the stairs (z = 0) to a wider crypt room (z from ROOM_Z0 to ROOM_Z1),
// its walls lined with stacked bones to chest height. Nothing outside stands near it, so the light reaches inside.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 1950;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the studio (house centre; its front at z + 4), the catacomb pavilion (its door at z + 2.5), the fountain on a house front */
export const STUDIO: V3 = [0, 0, -15];
export const PAVILION: V3 = [21, 0, -11];
export const FOUNTAIN: V3 = [-24, 0, -11];
/** the battery cart in the street, in front of the pavilion */
export const CART: V3 = [17.2, 0, -5.2];
/** the catacomb set: origin, gallery half width, ceiling, the crypt room */
export const TUN: V3 = [1500, 0, 0];
export const GW = 2.2, CEIL = 3.3, ROOM_Z0 = 24, ROOM_Z1 = 42, RW = 5.5, GL = 64;
/** catacomb local -> world */
export const T = (x: number, y: number, z: number): V3 => [TUN[0] + x, TUN[1] + y, TUN[2] + z];
/** in the crypt: the quarry cart the dummies haul, the electric lamp, Nadar's camera on its tripod */
export const QCART: V3 = [1.6, 0, 37.4];
export const LAMP: V3 = [-3.6, 0, 29.5];
export const CAMERA: V3 = [-1.2, 0, 28.6];

// story beats (seconds on the voice clock)
export const T_DARKEST = 3.1, T_STILL = 5.55, T_EIGHTEEN = 5.97, T_MINUTES = 6.375;
export const T_NADAR = 7.16, T_BORED = 9.34, T_SUNSHINE = 9.71;
export const T_CATACOMBS = 11.72, T_BONES = 15.25;
export const T_CANDLES = 17.14, T_WEAK = 18.01, T_SUN = 19.76;
export const T_JARS = 20.89, T_ACID = 21.95, T_POWER = 22.76, T_BLAZING = 23.3;
export const T_STREET = 26.4, T_WIRES = 27.1, T_STAIRS = 27.78;
export const T_GLARE = 29.1, T_WALLS = 29.54, T_CAP = 30.3, T_LENS = 30.8;
export const T_EIGHTEEN2 = 32.83, T_STILL2 = 34.67, T_GRUMBLED = 36.1, T_GROWING = 36.75, T_OLD = 37.12;
export const T_YOU = 38.29, T_BUCKET = 40.66, T_TAP = 41.25, T_GUSHES = 43.02, T_SECOND = 44.11;
export const T_DRIPS = 45.31, T_MOVE = 46.35, T_BLUR = 48.12;
export const T_DUMMIES = 50.35, T_DRESSED = 50.98, T_QUARRY = 51.64, T_HAULING = 53.31, T_CARTS = 53.67;
export const T_CROWDS = 55.44, T_TOURS = 57.55, T_BELOW = 58.08;
export const T_PATIENT = 59.31, T_NEVER = 60.66, T_BREATH = 61.58;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "golden"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 118), mk(2, 118, 212), mk(3, 212, 318, "day"), mk(4, 318, 511), mk(5, 511, 610), mk(6, 610, 745, "day"),
  mk(7, 745, 858, "day"), mk(8, 858, 946), mk(9, 946, 1146), mk(10, 1146, 1333, "day"), mk(11, 1333, 1479),
  mk(12, 1479, 1527), mk(13, 1527, 1634), mk(14, 1634, 1723, "day"), mk(15, 1723, 1769), mk(16, 1769, TOTAL),
];
/** crossfades (frames): the street down into the catacombs (4), later, the crowds at the studio (14) */
export const XFADE: Record<number, number> = { 4: 14, 14: 12 };
export const FLASH_AT = 212;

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
/** which shots are underground */
export const INSIDE = new Set([1, 2, 4, 5, 8, 9, 11, 12, 13, 15, 16]);
/** the electric lamp is burning */
export const LAMP_ON = (id: number, t: number) => [1, 2, 8, 9, 11, 13, 16].includes(id) || (id === 5 && t >= T_SUN - 2 / 30);
/** the frame the lamp blazes up (on the impact kick of "sun") */
export const F_SUN = Math.floor((T_SUN - 2 / 30) * FPS + 1e-6);
/** light level of the set: candle-lit shots are dim, the lamp brings it up to full (in one step, on the kick) */
export const dimAt = (id: number, f: number) => {
  if (id === 4) return 0.6;
  if (id === 15) return 0.7;
  if (id === 5) return f >= F_SUN ? 1 : 0.5;
  return 1;
};
/** the bucket under the tap: fill level 0..1 (the yard: gushes, full in a second; the catacomb: drips) */
export const fillAt = (id: number, t: number) => id === 10 ? 0.12 + 0.86 * smooth((t - T_GUSHES + 0.1) / 1.0) : id === 11 ? 0.1 + 0.02 * (t - 44.4) : 0;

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

/** where the people stand (catacomb local unless named otherwise) */
export const NADAR_CAM: V3 = [-1.9, 0, 28.0];
export const NADAR_DOOR: V3 = [STUDIO[0] + 1.2, 0, STUDIO[2] + 5.4];
/** the dummies at the quarry cart (local) */
export const DUMMIES: V3[] = [[0.4, 0, 35.4], [2.6, 0, 35.8]];

// shot 1 (hook): over Nadar's shoulder at the camera into the lit crypt; punch on "darkest"
const S1a = (f: number) => dolly(T(-2.4, 2.0, 25.2), T(0.8, 1.2, 35.5), pushK(f, 0, 0.0016) * P(f, T_DARKEST), { fov: 52, roll: 0.03 });
// shot 2: the workmen at the cart, perfectly still; punch on "still" and "minutes"
const S2a = (f: number) => dolly(T(-0.4, 1.75, 30.2), T(1.5, 1.35, 35.6), pushK(f, 118, 0.0018) * P(f, T_STILL) * P(f, T_MINUTES), { fov: 48, roll: -0.03 });
// shot 3: the street, Nadar at the door of his glass-roofed studio; punch on "bored"
const S3a = (f: number) => dolly([STUDIO[0] - 4.2, 1.9, 4.6], [STUDIO[0] + 0.6, 2.4, STUDIO[2] + 4], pushK(f, 212, 0.0016) * P(f, T_BORED), { fov: 50, roll: 0.03 });
// shot 4: down the gallery between the walls of bones, Nadar and his helper come with a candle; punch on "bones"
const S4a = (f: number) => dolly(T(0.3, 1.8, 19.5), T(-0.2, 1.3, 6), pushK(f, 318, 0.0016) * P(f, T_BONES), { fov: 50, roll: -0.03 });
// shot 5: Nadar close with the weak candle; the lamp blazes up on "sun"
const S5a = (f: number) => dolly(T(0.6, 1.7, 15.2), T(-0.2, 1.55, 11.0), pushK(f, 511, 0.0018) * P(f, T_SUN), { fov: 46, roll: 0.03 });
// shot 6: the battery cart in the street: rows of jars; punch on "acid", "blazing"
const S6a = (f: number) => dolly([CART[0] + 0.9, 2.5, CART[2] + 3.6], [CART[0] + 0.5, 1.0, CART[2] - 0.1], pushK(f, 610, 0.0018) * P(f, T_ACID) * P(f, T_BLAZING), { fov: 46, roll: -0.03 });
// shot 7: wider: the cart left in the street, wires run in at the pavilion door and down the stairs; punch on "stairs"
const S7a = (f: number) => dolly([CART[0] + 9.5, 2.5, CART[2] + 9.5], [PAVILION[0] - 1.6, 1.4, PAVILION[2] + 2.6], pushK(f, 745, 0.0016) * P(f, T_STAIRS), { fov: 48, roll: 0.03 });
// shot 8: Nadar at his camera, the lamp aimed at the walls; punch on "glare" and "lens"
const S8a = (f: number) => dolly(T(-4.0, 1.75, 24.6), T(-1.5, 1.45, 28.6), pushK(f, 858, 0.0018) * P(f, T_GLARE) * P(f, T_LENS), { fov: 46, roll: -0.03 });
// shot 9: the helper posing at the cart for eighteen minutes, Nadar with his watch; punch on "still", "old"
const S9a = (f: number) => dolly(T(-0.6, 1.75, 29.8), T(1.0, 1.35, 35.6), pushK(f, 946, 0.0016) * P(f, T_STILL2) * P(f, T_OLD), { fov: 48, roll: 0.03 });
// shot 10: the analogy: the wall fountain in the sun, a girl's bucket under the tap; punch on "gushes", "second"
const S10a = (f: number) => dolly([FOUNTAIN[0] + 2.6, 1.55, FOUNTAIN[2] + 5.2], [FOUNTAIN[0], 0.9, FOUNTAIN[2] + 0.6], pushK(f, 1146, 0.0016) * P(f, T_GUSHES) * P(f, T_SECOND), { fov: 46, roll: -0.03 });
// shot 11: in the crypt a bucket under a dripping pipe; the helper who moves turns into a blur; punch on "blur"
const S11a = (f: number) => dolly(T(-1.6, 1.6, 30.0), T(1.0, 1.15, 35.0), pushK(f, 1333, 0.0016) * P(f, T_MOVE) * P(f, T_BLUR), { fov: 48, roll: 0.03 });
// shot 12: Nadar carries in the dummies down the gallery; punch on "dummies"
const S12a = (f: number) => dolly(T(0.4, 1.7, 21.0), T(-0.3, 1.35, 14.0), pushK(f, 1479, 0.0024) * P(f, T_DUMMIES), { fov: 48, roll: -0.03 });
// shot 13: the dummies dressed as quarry workers, posed hauling the cart; punch on "carts"
const S13a = (f: number) => dolly(T(-1.0, 1.8, 29.6), T(1.4, 1.3, 35.6), pushK(f, 1527, 0.0018) * P(f, T_QUARRY) * P(f, T_CARTS), { fov: 48, roll: 0.03 });
// shot 14: later: crowds at the studio window full of the catacomb pictures; punch on "crowds"
const S14a = (f: number) => dolly([STUDIO[0] + 3.8, 2.0, 5.2], [STUDIO[0] - 0.6, 1.6, STUDIO[2] + 4.2], pushK(f, 1634, 0.0016) * P(f, T_CROWDS), { fov: 50, roll: -0.03 });
// shot 15: a tour comes down the gallery by candlelight; punch on "tours"
const S15a = (f: number) => dolly(T(-0.4, 1.8, 20.5), T(0.2, 1.35, 8.0), pushK(f, 1723, 0.0024) * P(f, T_TOURS), { fov: 50, roll: 0.03 });
// shot 16 (end): the crypt: the dummies still hauling, the tourists stare; push in, punch on "never" and "breath"
const S16a = (f: number) => dolly(T(-1.6, 1.85, 29.0), T(1.4, 1.35, 35.6), pushK(f, 1769, 0.0018) * P(f, T_NEVER) * P(f, T_BREATH), { fov: 50, roll: -0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 118, s: S2a }],
  3: [{ f: 212, s: S3a }],
  4: [{ f: 318, s: S4a }],
  5: [{ f: 511, s: S5a }],
  6: [{ f: 610, s: S6a }],
  7: [{ f: 745, s: S7a }],
  8: [{ f: 858, s: S8a }],
  9: [{ f: 946, s: S9a }],
  10: [{ f: 1146, s: S10a }],
  11: [{ f: 1333, s: S11a }],
  12: [{ f: 1479, s: S12a }],
  13: [{ f: 1527, s: S13a }],
  14: [{ f: 1634, s: S14a }],
  15: [{ f: 1723, s: S15a }],
  16: [{ f: 1769, s: S16a }],
};

// impact kicks: [seconds, strength]: the lamp blazing up
const KICKS: [number, number][] = [[T_SUN - 2 / 30, 0.18]];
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
  { f: 118, cInf: 13, focus: at(T(DUMMIES[0][0], 1.7, DUMMIES[0][2])) },
  { f: 212, cInf: 10, focus: at([NADAR_DOOR[0], 1.7, NADAR_DOOR[2]]) },
  { f: 318, cInf: 7, focus: at(T(0, 1.6, 9.5)) },
  { f: 511, cInf: 13, focus: at(T(-0.2, 1.7, 11.6)) },
  { f: 610, cInf: 12, focus: at([CART[0], 1.0, CART[2] + 0.4]) },
  { f: 745, cInf: 0 },
  { f: 858, cInf: 11, focus: at(T(NADAR_CAM[0], 1.7, NADAR_CAM[2])) },
  { f: 946, cInf: 12, focus: at(T(DUMMIES[0][0], 1.7, DUMMIES[0][2])) },
  { f: 1146, cInf: 12, focus: at([FOUNTAIN[0], 1.0, FOUNTAIN[2] + 1.1]) },
  { f: 1333, cInf: 10, focus: at(T(0.6, 1.4, 35.0)) },
  { f: 1479, cInf: 7, focus: at(T(-0.3, 1.6, 15.0)) },
  { f: 1527, cInf: 13, focus: at(T(DUMMIES[0][0], 1.7, DUMMIES[0][2])) },
  { f: 1634, cInf: 0 },
  { f: 1723, cInf: 7, focus: at(T(0, 1.6, 10.5)) },
  { f: 1769, cInf: 12, focus: at(T(DUMMIES[0][0], 1.7, DUMMIES[0][2])) },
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
  { a: 212, b: 318, kit: "lantern", pos: [STUDIO[0] - 5.6, 0, 1.6], s: 0.6, yaw: 0.3 },
  { a: 858, b: 946, kit: "lantern", pos: T(-4.2, 0, 26.4), s: 0.5, yaw: 0.4 },
  { a: 1333, b: 1479, kit: "lantern", pos: T(-2.6, 0, 31.6), s: 0.5, yaw: -0.3 },
  { a: 1634, b: 1723, kit: "lantern", pos: [STUDIO[0] + 5.4, 0, 2.4], s: 0.6, yaw: 0.2 },
  { a: 1769, b: TOTAL, kit: "lantern", pos: T(-2.7, 0, 31.0), s: 0.5, yaw: 0.5 },
];
