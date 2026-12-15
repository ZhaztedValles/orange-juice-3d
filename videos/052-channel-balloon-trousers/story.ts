// Timeline of "The Last Hours of the First Flight Across the Sea": shots timed to words.json.
// One world laid out along x: the chalk cliffs of Dover (cliff top y = ENG for x < 0, the white face at x = 0), the
// sea from x = 0 to FR_X, the French cliffs at FR_X with the land at y = FRA beyond, and the big forest behind them
// with the landing clearing at CLEAR. Places are far apart (beyond the fog of each other). The balloon (the boat-
// shaped car's floor = its local origin, the hoop and the netted hydrogen sphere above) is posed per shot by
// balloonAt. Camera grammar of the bridge template: slow push-ins, smootherstep glides, hard cuts, flip kicks.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2060;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- places ----------------
/** sea level, the Dover cliff top, the French land height, the French cliff line (x) */
export const SEA = 0, ENG = 40, FRA = 30, FR_X = 1400;
/** the launch spot on the Dover cliff top; the forest clearing of the landing; the tall tree Jeffries grabs */
export const LAUNCH: V3 = [-34, ENG + 0.25, 0];
export const CLEAR: V3 = [1660, FRA, 0];
export const GRAB_TREE: V3 = [1585, FRA, -3.2];
export const GRAB_H = 13;
/** the forest: x from FOREST0 to FOREST1, the clearing radius */
export const FOREST0 = FR_X + 40, FOREST1 = 1900, CLEAR_R = 24;
/** the balloon (local, car floor at y = 0): car length (x), width (z), side height; hoop height; sphere centre and radius */
export const CAR_L = 3.2, CAR_W = 1.3, CAR_H = 0.8, HOOP = 4.0, SPH_Y = 9.4, SPH_R = 4.4;
/** where the two men stand in the car (local): Blanchard toward +x (the bow), Jeffries toward -x */
export const BLAN: V3 = [0.62, 0.02, 0], JEFF: V3 = [-0.62, 0.02, 0];

// story beats (seconds on the voice clock)
export const T_UNDER = 3.6, T_IT = 4.5, T_DOVER = 6.55, T_BLANCHARD = 8.82, T_BALLOON = 10.43;
export const T_BESIDE = 11.86, T_JEFFRIES = 13.05, T_DOCTOR = 14.47, T_PAID = 14.97, T_TRIP = 15.43;
export const T_LIFT = 17.3, T_FRANCE = 17.94, T_AWAY = 19.48;
export const T_90 = 20.31, T_SINKS = 22.09, T_OUT1 = 22.99, T_SAND = 24.09;
export const T_60 = 25.35, T_SINKS2 = 26.2, T_OUT2 = 26.91, T_BISCUITS = 27.61, T_APPLES = 28.31;
export const T_30 = 29.16, T_SKIM = 30.19, T_WAVES = 30.57, T_OARS = 32.34, T_COATS = 32.96, T_TROUSERS = 33.92;
export const T_LIGHTER = 34.94, T_FLOAT = 35.91, T_CLIFFS = 36.85;
export const T_10 = 37.66, T_SINK3 = 38.59, T_FOREST = 39.56, T_NOTHING = 40.12, T_EXCEPT = 41.42, T_DRANK = 42.02, T_BREAKFAST = 42.38;
export const T_YOUSEE = 43.39, T_SCALE = 45.58, T_POUND = 46.5, T_LIFTW = 47.44, T_TOSS = 48.38, T_BLADDERS = 49.23, T_TREES = 50.08;
export const T_1 = 51.45, T_BOBS = 52.7, T_GRABS = 53.77, T_TREETOP = 54.2, T_SLOW = 54.8;
export const T_ZERO = 56.08, T_BUMP = 56.88, T_CALAIS = 58.15, T_SHIVER = 58.91;
export const T_KIND = 59.86, T_CLOTHES = 61.35, T_ENDED = 63.91, T_HEROES = 64.71, T_BORROW = 65.19;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Scene = "air" | "dover" | "sea" | "france" | "forest" | "clearing";
export type ShotDef = { id: number; a: number; b: number; light: Light; scene: Scene };
const mk = (id: number, a: number, b: number, scene: Scene, light: Light = "day"): ShotDef => ({ id, a, b, light, scene });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 135, "forest"), mk(2, 135, 262, "dover"), mk(3, 262, 356, "dover"), mk(4, 356, 480, "dover"),
  mk(5, 480, 606, "dover"), mk(6, 606, 757, "sea"), mk(7, 757, 872, "sea"), mk(8, 872, 955, "sea"),
  mk(9, 955, 1045, "sea"), mk(10, 1045, 1127, "france"), mk(11, 1127, 1240, "forest"), mk(12, 1240, 1300, "forest"),
  mk(13, 1300, 1440, "forest"), mk(14, 1440, 1545, "forest"), mk(15, 1545, 1680, "forest"), mk(16, 1680, 1795, "clearing"),
  mk(17, 1795, 1905, "clearing"), mk(18, 1905, TOTAL, "clearing"),
];
/** crossfades (frames) at place / time changes: out over the sea (6), the landing (16) */
export const XFADE: Record<number, number> = { 6: 10, 16: 10 };
export const FLASH_AT = 135;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const fr = (t: number) => Math.round(t * FPS);

// ---------------- the story physics ----------------
const [LX, LY, LZ] = LAUNCH, [CX, , CZ] = CLEAR, [GX, , GZ] = GRAB_TREE;
/** the car floor in world space per shot; null = not in the shot */
export const balloonAt = (id: number, t: number): V3 => {
  switch (id) {
    case 1: return [1548 + 0.5 * t, FRA + 17.5 + 0.15 * Math.sin(t * 1.3), 0];
    case 2: case 3: case 4: return LAUNCH;
    case 5: { const u = Math.max(0, t - T_LIFT + 0.1); return [LX + 0.55 * u * u, LY + 1.6 * u + 0.9 * u * u, LZ]; }
    case 6: return [420 + 1.2 * (t - 20), 62 - 7 * smooth((t - T_SINKS + 0.15) / 1.4) + 1.5 * smooth((t - 23.6) / 1.4), 0];
    case 7: return [640 + 2.5 * (t - 25), 48 - 4 * smooth((t - T_SINKS2 + 0.1) / 1.2), 0];
    case 8: return [1000 + 2.6 * (t - 29), SEA + 9.5 - 2.5 * smooth((t - T_SKIM + 0.2) / 1.5) + 0.25 * Math.sin(t * 1.4), 0];
    case 9: return [1012 + 2.6 * (t - 32), SEA + 7.2 + 0.25 * Math.sin(t * 1.4) + 1.2 * smooth((t - T_TROUSERS) / 1.2), 0];
    case 10: { const u = smooth((t - T_FLOAT + 0.6) / 1.6); return [FR_X - 46 + 4.2 * (t - 35), FRA + 10 + 34 * u, 0]; }
    case 11: return [1470 + 3 * (t - 37.5), FRA + 52 - 18 * smooth((t - T_SINK3 + 0.15) / 2.6), 0];
    case 12: case 13: return [1530 + 0.6 * (t - 41), FRA + 21.5 + 0.12 * Math.sin(t * 1.2), 0];
    case 14: return [1538 + 0.6 * (t - 48), FRA + 19.5 + 5 * smooth((t - T_BLADDERS + 0.1) / 1.6), 0];
    case 15: {
      // bobs up on "bobs", sinks to the crowns, then Jeffries holds the treetop: the drift stops by it
      const x = GX + 2.4 + 1.1 * (Math.min(t, T_TREETOP) - T_TREETOP) + 0.25 * easeOut(clamp01((t - T_TREETOP) / 1.5));
      const y = FRA + GRAB_H - 4.4 + 2.6 * smooth((t - T_BOBS + 0.1) / 0.6) - 2.6 * smooth((t - 53.2) / 1.1);
      return [x, y, GZ + 3.2];
    }
    case 16: { const u = clamp01((t - (T_BUMP - 2.4)) / 2.4); return [CX - 4 * (1 - u), FRA + 0.25 + 11 * (1 - u) * (1 - u), CZ]; }
    default: return [CX, FRA + 0.25, CZ];
  }
};
/** the sphere's height squash: 1 aloft, a little flat after the landing (gas let out) */
export const sagAt = (id: number, t: number) => (id === 16 ? 1 - 0.1 * smooth((t - T_BUMP) / 1.5) : id >= 17 ? 0.86 - 0.04 * smooth((t - 60) / 4) : 1);
/** the car tilts a little on the bump */
export const tiltAt = (id: number, t: number) => (id === 16 ? 0.08 * Math.sin(Math.max(0, t - T_BUMP) * 9) * Math.exp(-3 * Math.max(0, t - T_BUMP)) * (t > T_BUMP ? 1 : 0) : 0);
/** what the two men wear: 0 dressed, 1 coats off, 2 down to shirts and drawers, 3 borrowed clothes */
export const dressAt = (id: number, t: number, who: "b" | "j"): number => {
  if (id === 1) return 2;
  if (id <= 8) return 0;
  if (id === 9) return t >= T_TROUSERS - 0.07 + (who === "j" ? 0.5 : 0) ? 2 : t >= T_COATS - 0.07 ? 1 : 0;
  if (id === 18) return 3;
  return 2;
};
/** the silk oars are on the car until they are thrown */
export const oarsOn = (id: number, t: number) => (id > 1 && id < 9) || (id === 9 && t < T_OARS - 0.07);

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
const P = (f: number, a: number, t: number, punch = 0.005) => pushK(f, a, 0.0019, 0, 30) * pushK(f, fr(t) - 3, 0, punch, 25);
const add = (b: V3, o: V3): V3 => [b[0] + o[0], b[1] + o[1], b[2] + o[2]];
/** a camera riding with the balloon of shot id: lens and target as offsets from the car floor */
const rel = (id: number, f: number, pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot => {
  const b = balloonAt(id, f / FPS);
  return dolly(add(b, pos), add(b, look), k, rest);
};
/** a camera fixed in the world, aimed with offsets from the balloon of shot id at time t0 */
const fixedOn = (id: number, t0: number, pos: V3, look: V3) => { const b = balloonAt(id, t0); return { pos: add(b, pos), look: add(b, look) }; };
/** a fixed lens that keeps the moving balloon of shot id in frame (target = balloon + o) */
const follow = (id: number, f: number, pos: V3, o: V3, k: number, rest: Partial<Cam> = {}): Shot => dolly(pos, add(balloonAt(id, f / FPS), o), k, rest);

// shot 1 (hook): the two men in their underwear in the car over the forest, the sphere above
const S1 = (f: number) => rel(1, f, [1.2, 2.9, 6.6], [0.05, 1.45, 0], P(f, 0, T_UNDER, 0.006), { fov: 46, roll: 0.03 });
// shot 2: Dover from the sea: the white cliffs, the balloon on top, the little crowd
const S2 = (f: number) => dolly([LX + 112, ENG + 20, 84], [LX, ENG + 5, 0], P(f, 135, T_DOVER, 0.003), { fov: 34, roll: -0.03 });
// shot 3: Blanchard in the car on the cliff top, the sphere above him; tilt toward the gas balloon on "balloon"
const S3a = (f: number) => dolly([LX + 3.2, LY + 1.9, 6.2], [LX + BLAN[0], LY + 1.55, 0], P(f, 262, T_BLANCHARD, 0.005), { fov: 44, roll: 0.03 });
const S3b = (f: number) => dolly([LX + 4.4, LY + 1.6, 11.5], [LX + 0.4, LY + 5.0, 0], P(f, fr(T_BALLOON) - 3, 11.2, 0.004), { fov: 52, roll: 0.03 });
// shot 4: Jeffries beside him, paying for the trip
const S4 = (f: number) => dolly([LX - 2.6, LY + 1.85, 5.6], [LX + JEFF[0], LY + 1.55, 0], P(f, 356, T_PAID, 0.006), { fov: 44, roll: -0.03 });
// shot 5: behind the crowd on the cliff top: the ropes let go on "lift" and the balloon rises out over the sea
const S5 = (f: number) => follow(5, f, [LX - 30, ENG + 2.0, 34], [0, 6, 0], pushK(f, 480, 0.0015), { fov: 54, roll: -0.03 });
// shot 6: out over the sea, the balloon sinks on "sinks"; the sand goes over
const S6 = (f: number) => { const c = fixedOn(6, 22.6, [8, 2, 30], [0, 5.5, 0]); return dolly(c.pos, c.look, P(f, 606, T_SAND, 0.004), { fov: 50, roll: 0.03 }); };
// shot 7: close on the car: out go the biscuits and the apples
const S7 = (f: number) => rel(7, f, [-1.6, 2.4, 6.4], [-0.1, 1.5, 0], P(f, 757, T_APPLES, 0.006), { fov: 46, roll: -0.03 });
// shot 8: low over the waves: the balloon skims the sea
const S8 = (f: number) => follow(8, f, [1000 + 2.6 * 1.5 - 20, SEA + 2.6, 44], [0, 4.5, 0], P(f, 872, T_WAVES, 0.004), { fov: 52, roll: 0.03 });
// shot 9: close and low beside the car: oars, coats and trousers over the side
const S9 = (f: number) => rel(9, f, [1.6, 1.1, 6.0], [0.0, 1.7, 0], P(f, 955, T_TROUSERS, 0.006), { fov: 48, roll: 0.03 });
// shot 10: the French cliffs: the lighter balloon floats up over them
const S10 = (f: number) => follow(10, f, [FR_X - 118, FRA - 14, 72], [14, -6, 0], P(f, 1045, T_CLIFFS, 0.003), { fov: 58, roll: -0.03 });
// shot 11: high over the huge forest: the balloon sinks toward the trees
const S11 = (f: number) => { const c = fixedOn(11, 38.8, [-34, 34, 62], [6, -12, 0]); return dolly(c.pos, c.look, P(f, 1127, T_FOREST, 0.004), { fov: 54, roll: 0.03 }); };
// shot 12: the two men look at each other: nothing left except breakfast
const S12 = (f: number) => rel(12, f, [0.1, 1.75, 4.0], [0, 1.6, 0], P(f, 1240, T_BREAKFAST, 0.007), { fov: 42, roll: -0.03 });
// shot 13: beside the car over the forest: the balloon like a kitchen scale; Jeffries holds up a bladder
const S13 = (f: number) => rel(13, f, [3.2, 2.6, 11], [0.1, 3.2, 0], P(f, 1300, T_LIFTW, 0.004), { fov: 50, roll: 0.03 });
// shot 14: from the treetops: the two bladders drop into the trees and the balloon rises
const S14 = (f: number) => { const c = fixedOn(14, 48.5, [14, -6, 30], [0, 3.5, 0]); return dolly(c.pos, c.look, P(f, 1440, T_TREES, 0.004), { fov: 54, roll: -0.03 }); };
// shot 15: at the crowns: the balloon bobs up, sinks, and Jeffries grabs the treetop
const S15 = (f: number) => dolly([GX + 2.6, FRA + GRAB_H - 0.6, GZ + 12.5], [GX + 1.4, FRA + GRAB_H - 1.8, GZ + 2.0], P(f, 1545, T_TREETOP, 0.006), { fov: 50, roll: 0.03 });
// shot 16: the clearing: zero, the balloon bumps down among the trees
const S16 = (f: number) => dolly([CX + 7, FRA + 2.2, CZ + 30], [CX, FRA + 6.5, CZ], P(f, 1680, T_BUMP, 0.005), { fov: 54, roll: -0.03 });
// shot 17: golden: the villagers bring clothes to the two shivering men
const S17 = (f: number) => dolly([CX + 1.5, FRA + 1.75, CZ + 11.5], [CX - 0.6, FRA + 1.35, CZ + 3.0], P(f, 1795, T_CLOTHES, 0.005), { fov: 48, roll: 0.03 });
// shot 18: the two heroes in borrowed clothes, the villagers round them, the sagging balloon behind
const S18 = (f: number) => dolly([CX + 0.4, FRA + 1.8, CZ + 10.5], [CX, FRA + 1.45, CZ + 3.2], P(f, 1905, T_BORROW, 0.005), { fov: 46, roll: -0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }], 2: [{ f: 135, s: S2 }], 3: [{ f: 262, s: S3a }, { f: fr(T_BALLOON) - 3, dur: 30, s: S3b }], 4: [{ f: 356, s: S4 }],
  5: [{ f: 480, s: S5 }], 6: [{ f: 606, s: S6 }], 7: [{ f: 757, s: S7 }], 8: [{ f: 872, s: S8 }], 9: [{ f: 955, s: S9 }],
  10: [{ f: 1045, s: S10 }], 11: [{ f: 1127, s: S11 }], 12: [{ f: 1240, s: S12 }], 13: [{ f: 1300, s: S13 }], 14: [{ f: 1440, s: S14 }],
  15: [{ f: 1545, s: S15 }], 16: [{ f: 1680, s: S16 }], 17: [{ f: 1795, s: S17 }], 18: [{ f: 1905, s: S18 }],
};

// impact kicks: [seconds, strength]: the sink, the bladders' lift, the grab, the bump
const KICKS: [number, number][] = [[T_SINKS - 2 / 30, 0.2], [T_TREETOP - 2 / 30, 0.25], [T_BUMP - 2 / 30, 0.35]];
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
const on = (id: number, o: V3) => (f: number) => add(balloonAt(id, f / FPS), o);
const at = (p: V3) => () => p;
export const DOF: Dof[] = [
  { f: 0, cInf: 15, focus: on(1, [0, 1.75, 0]) },
  { f: 135, cInf: 0 },
  { f: 262, cInf: 12, focus: at([LX + BLAN[0], LY + 1.75, 0]) },
  { f: fr(T_BALLOON) - 3, dur: 24, cInf: 7, focus: at([LX, LY + 4, 0]) },
  { f: 356, cInf: 12, focus: at([LX + JEFF[0], LY + 1.75, 0]) },
  { f: 480, cInf: 0 },
  { f: 757, cInf: 12, focus: on(7, [0, 1.75, 0]) },
  { f: 872, cInf: 0 },
  { f: 955, cInf: 11, focus: on(9, [0, 1.75, 0]) },
  { f: 1045, cInf: 0 },
  { f: 1240, cInf: 14, focus: on(12, [0, 1.75, 0]) },
  { f: 1300, cInf: 7, focus: on(13, [0, 1.75, 0]) },
  { f: 1440, cInf: 0 },
  { f: 1545, cInf: 10, focus: on(15, [JEFF[0], 1.75, 0]) },
  { f: 1680, cInf: 0 },
  { f: 1795, cInf: 11, focus: at([CX, FRA + 1.7, CZ + 2.4]) },
  { f: 1905, cInf: 11, focus: at([CX, FRA + 1.7, CZ + 2.8]) },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** near framing objects: Kenney models just in front of the lens for a few shots */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 480, b: 606, kit: "plant_bush", pos: [LX - 27, ENG, 30.5], s: 1.1 },
  { a: 1795, b: 1905, kit: "plant_bush", pos: [CX + 3.2, FRA, CZ + 8.6], s: 0.9 },
];
