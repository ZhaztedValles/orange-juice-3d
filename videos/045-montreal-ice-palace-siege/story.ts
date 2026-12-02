// Timeline of "The Ice Castle Montreal Attacked With Fireworks": shots timed to words.json. Our cartoon version of
// Montreal in the winter of 1885: Dominion Square (the palace of river-ice blocks at the origin, its gate facing +z,
// houses round three sides), the snowshoe club's table west of the square (CLUB), Hutchison's stone yard east of it
// (YARD), the frozen river to the south (ice for z > RIVER_Z) where the blocks are cut (CUT), and far to the east the
// Saint Paul palace among the pines (SP).
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2020;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** the Montreal palace: half-extents of the curtain wall, wall height, corner towers, the keep with its tall tower */
export const PAL = { hx: 18, hz: 12, wallH: 7, towerR: 3.2, towerH: 11, keepH: 13, keepHx: 6.5, keepHz: 5, spireH: 21 };
/** the frozen river (ice for z > RIVER_Z, its surface ICE_Y) and the cutting field on it */
export const RIVER_Z = 150, ICE_Y = -0.5;
export const CUT: V3 = [0, ICE_Y, 178];
/** the snowshoe club's table, Hutchison's stone yard, the Saint Paul palace */
export const CLUB: V3 = [-82, 0, 58];
export const YARD: V3 = [78, 0, 58];
export const SP: V3 = [420, 0, -160];

// story beats (seconds on the voice clock)
export const T_ARMY = 2.06, T_ATTACKED = 3.08, T_FIREWORKS = 4.71, T_ICE = 6.7;
export const T_DINNER = 8.78, T_LAWYER = 9.64, T_ASKED = 10.04, T_CARNIVAL = 10.9;
export const T_HUTCH = 13.0, T_STONE = 14.49, T_CUTTER = 14.88, T_DESIGN = 16.07;
export const T_RIVER = 19.48, T_CUT = 20.1, T_POUNDS = 22.02, T_HAULED = 22.7, T_SQUARE = 23.7;
export const T_TWELVE = 25.93, T_DOLLARS = 28.62, T_MELT = 29.95, T_SPRING = 30.35;
export const T_NIGHT = 31.74, T_MARCHED = 32.73, T_TORCHES = 33.35;
export const T_WALLS = 34.62, T_SHOT = 34.94, T_BACK = 37.1, T_GLOWED = 38.62;
export const T_YOUSEE = 39.54, T_LAMPS = 41.1, T_SHADE = 43.16, T_SPREADS = 45.05, T_SHINES = 46.54;
export const T_WON = 48.02, T_HAPPY = 49.35;
export const T_SMALLPOX = 51.17, T_OFF = 53.9, T_SAINT = 54.91, T_HIRED = 56.21, T_HUTCH2 = 56.6, T_PALACE2 = 58.01;
export const T_FELL = 60.94, T_SNOWSHOERS = 61.36, T_FELL2 = 63.14, T_MINNESOTA = 63.55;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 220, "golden"), mk(2, 220, 354), mk(3, 354, 522), mk(4, 522, 678), mk(5, 678, 748), mk(6, 748, 937),
  mk(7, 937, 1023, "golden"), mk(8, 1023, 1186, "golden"), mk(9, 1186, 1422, "golden"), mk(10, 1422, 1515, "golden"),
  mk(11, 1515, 1647), mk(12, 1647, 1776), mk(13, 1776, 1872, "golden"), mk(14, 1872, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: the river to the square (5), day to evening (7), the next winter (11),
 * Saint Paul (12), the callback evening (13) */
export const XFADE: Record<number, number> = { 5: 10, 7: 12, 11: 12, 12: 10, 13: 12 };
export const FLASH_AT = 220;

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
/** how brightly the palace glows from inside in a shot at time t (emissive strength) */
export const glowAt = (id: number, t: number) => {
  if (id === 1 || id === 13) return 1.5;
  if (id === 7) return 0.9;
  if (id === 8) return 0.7 + 1.0 * smooth((t - T_GLOWED + 0.3) / 0.6);
  if (id === 9) return 1.4 + 0.8 * smooth((t - T_SPREADS) / 1.2);
  if (id === 10 || id === 14) return 1.7;
  return 0;
};
/** the cut block rising out of the river (shot 4): 0 in the water .. 1 lifted onto the ice */
export const liftU = (t: number) => smooth((t - T_CUT + 0.1) / 1.0);
/** the sled hauled across the square toward the gate (shot 5): x of the sled (it runs along +x at z = SLED_Z) */
export const SLED_Z = 27;
export const sledX = (t: number) => -13 + 2.0 * (t - 22.3);
/** the column of snowshoers marching on the palace (shot 7): how far along x they have come */
export const marchX = (t: number) => -40 + 1.6 * (t - 31.0);
/** the rockets: [launch time, from, to] in world space; drawn as small cards on an arc in cast.ts */
export type Rocket = { t0: number; a: V3; b: V3 };
const W = PAL.wallH;
export const ROCKETS: Rocket[] = [
  // the defenders fire down from the walls (shot 8)
  { t0: T_SHOT - 0.05, a: [-1, W + 1.6, PAL.hz], b: [-2.5, 2.5, 18] },
  { t0: T_SHOT + 0.35, a: [2.5, W + 1.6, PAL.hz], b: [1.5, 2.5, 18.5] },
  { t0: T_SHOT + 0.8, a: [5, W + 1.6, PAL.hz], b: [3.5, 3, 17.5] },
  // the attackers fire back up (shot 8)
  { t0: T_BACK - 0.05, a: [-2.0, 1.9, 17.5], b: [-3, W + 5, PAL.hz - 1] },
  { t0: T_BACK + 0.3, a: [-1.6, 1.9, 20.5], b: [1, W + 6, PAL.hz - 1] },
  { t0: T_BACK + 0.6, a: [2.0, 1.9, 17], b: [5, W + 4, PAL.hz - 1] },
];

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

/** where the people stand */
/** the attackers' front row south of the gate (shots 1, 8, 13) */
export const FRONT_Z = 27;
/** the defenders on the south wall walk (x positions, shots 8, 10) */
export const DEF_X = [-4, -1, 2.5, 5];
/** the club table: centre and length along x */
export const TABLE: V3 = [CLUB[0], 0, CLUB[2] + 6];
/** the river workers (shot 4) and the sled */
export const SAW: [number, number][] = [[CUT[0] - 1.4, CUT[2] - 1.0], [CUT[0] + 1.7, CUT[2] - 0.7]];

// shot 1 (hook, golden): behind the front row of snowshoers, the glowing ice palace ahead; punch on "fireworks" and "ice"
const S1a = (f: number) => dolly([-15, 1.8, 44], [1, 5.5, 6], pushK(f, 0, 0.0016) * pushK(f, fr(T_FIREWORKS) - 3, 0, 0.005, 30) * pushK(f, fr(T_ICE) - 3, 0, 0.005, 20), { fov: 50, roll: 0.03 });
// shot 2: the club table in the snow; the lawyer stands up; punch on "carnival"
const S2a = (f: number) => dolly([TABLE[0] + 2.5, 1.7, TABLE[2] + 8.5], [TABLE[0] + 0.2, 1.7, TABLE[2] - 0.6], pushK(f, 220, 0.0016) * pushK(f, fr(T_CARNIVAL) - 3, 0, 0.005, 30), { fov: 46, roll: -0.03 });
// shot 3: Hutchison in his stone yard with his mallet; punch on "stone cutter" and "design"
const S3a = (f: number) => dolly([YARD[0] - 3.5, 1.9, YARD[2] + 9], [YARD[0] + 0.3, 1.5, YARD[2] + 1.2], pushK(f, 354, 0.0016) * pushK(f, fr(T_STONE) - 3, 0, 0.004, 25) * pushK(f, fr(T_DESIGN) - 3, 0, 0.005, 30), { fov: 46, roll: 0.03 });
// shot 4: the frozen river: men saw the ice; a block rises out of the water; punch on "pounds"
const S4a = (f: number) => dolly([CUT[0] + 2.5, ICE_Y + 2.0, CUT[2] + 7.0], [CUT[0] + 0.2, ICE_Y + 1.0, CUT[2] - 1.0], pushK(f, 522, 0.0018) * pushK(f, fr(T_POUNDS) - 3, 0, 0.005, 30), { fov: 46, roll: -0.03 });
// shot 5: the sled hauled into the square, the palace going up behind
const S5a = (f: number) => { const x = sledX(f / FPS); return dolly([x + 2.2, 1.9, 36], [x + 1.2, 2.9, 14], pushK(f, 678, 0.0022), { fov: 48, roll: 0.03 }); };
// shot 6: the finished palace in the square on a winter day, crowds admiring; crane up; punch on "melt"
const S6a = (f: number) => dolly([9, 2.2, 40], [1.5, 5.0, 6], pushK(f, 748, 0.0016) * pushK(f, fr(T_TWELVE) - 3, 0, 0.004, 30), { fov: 54, roll: -0.03 });
const S6b = (f: number) => dolly([20, 13, 40], [0, 10, 0], pushK(f, fr(T_DOLLARS), 0.0016) * pushK(f, fr(T_MELT) - 3, 0, 0.005, 30), { fov: 50, roll: -0.03 });
// shot 7 (golden): the column of snowshoers with torches marching across the square, the palace glowing behind
const S7a = (f: number) => { const x = marchX(f / FPS); return dolly([x - 1, 1.9, 51], [x - 4, 2.4, 36], pushK(f, 937, 0.002) * pushK(f, fr(T_TORCHES) - 3, 0, 0.004, 25), { fov: 48, roll: 0.03 }); };
// shot 8 (golden): the south wall with the defenders on it; rockets down, rockets back; the castle glows; punch on "glowed"
const S8a = (f: number) => dolly([-1.5, 1.6, 31], [0, 3.8, 12], pushK(f, 1023, 0.0016) * pushK(f, fr(T_SHOT) - 3, 0, 0.004, 25) * pushK(f, fr(T_GLOWED) - 3, 0, 0.006, 30), { fov: 54, roll: -0.03 });
// shot 9 (golden): close along the glowing ice wall; the lamp and its shade; punch on "shines"
const S9a = (f: number) => dolly([PAL.hx - 9, 2.6, PAL.hz + 9.5], [PAL.hx - 4, 4.2, PAL.hz], pushK(f, 1186, 0.0016), { fov: 46, roll: 0.03 });
const S9b = (f: number) => dolly([PAL.hx - 13, 2.4, PAL.hz + 11], [PAL.hx - 6, 4.6, PAL.hz], pushK(f, fr(T_SPREADS), 0.0016) * pushK(f, fr(T_SHINES) - 3, 0, 0.005, 30), { fov: 50, roll: 0.03 });
// shot 10 (golden): the attackers on the walls cheer; punch on "won"
const S10a = (f: number) => dolly([3, 3.5, 30], [0, 8.6, PAL.hz], pushK(f, 1422, 0.0016) * pushK(f, fr(T_WON) - 3, 0, 0.005, 30), { fov: 48, roll: -0.03 });
// shot 11: the next winter, the empty square; punch on "off"
const S11a = (f: number) => dolly([16, 3.2, 44], [0, 2.4, 6], pushK(f, 1515, 0.0016) * pushK(f, fr(T_OFF) - 3, 0, 0.005, 30), { fov: 48, roll: 0.03 });
// shot 12: Saint Paul: Hutchison with his plans before the new palace; punch on "palace"
const S12a = (f: number) => dolly([SP[0] + 8, 1.9, SP[2] + 40], [SP[0] + 2.5, 4.6, SP[2] + 10], pushK(f, 1647, 0.0016) * pushK(f, fr(T_PALACE2) - 3, 0, 0.005, 30), { fov: 50, roll: -0.03 });
// shot 13 (golden): Montreal, the snowshoers storm again; punch on "fell"
const S13a = (f: number) => dolly([-6, 1.8, 33], [0, 5.4, 8], pushK(f, 1776, 0.0016) * pushK(f, fr(T_FELL) - 3, 0, 0.006, 30), { fov: 50, roll: 0.03 });
// shot 14 (golden end): the Saint Paul palace glowing, its crowd cheering; punch on "Minnesota"
const S14a = (f: number) => dolly([SP[0] - 6, 1.8, SP[2] + 40], [SP[0], 7, SP[2]], pushK(f, 1872, 0.0014) * pushK(f, fr(T_MINNESOTA) - 3, 0, 0.004, 30), { fov: 52, roll: -0.03 });

export const F_CRANE = fr(T_DOLLARS) - 12;
export const F_SPREAD = fr(T_SPREADS) - 10;
export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 220, s: S2a }],
  3: [{ f: 354, s: S3a }],
  4: [{ f: 522, s: S4a }],
  5: [{ f: 678, s: S5a }],
  6: [{ f: 748, s: S6a }, { f: F_CRANE, dur: 36, s: S6b }],
  7: [{ f: 937, s: S7a }],
  8: [{ f: 1023, s: S8a }],
  9: [{ f: 1186, s: S9a }, { f: F_SPREAD, dur: 36, s: S9b }],
  10: [{ f: 1422, s: S10a }],
  11: [{ f: 1515, s: S11a }],
  12: [{ f: 1647, s: S12a }],
  13: [{ f: 1776, s: S13a }],
  14: [{ f: 1872, s: S14a }],
};

// impact kicks: [seconds, strength]: "fireworks", the mallet on "stone", "pounds", rockets down, rockets back, "fell"
const KICKS: [number, number][] = [[T_FIREWORKS - 2 / 30, 0.2], [T_STONE - 2 / 30, 0.15], [T_POUNDS - 2 / 30, 0.2], [T_SHOT + 0.5, 0.2], [T_BACK + 0.45, 0.2], [T_FELL - 2 / 30, 0.25]];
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
  { f: 220, cInf: 11, focus: at([TABLE[0] - 0.5, 1.6, TABLE[2] + 1.2]) },
  { f: 354, cInf: 12, focus: at([YARD[0] - 0.4, 1.6, YARD[2] + 2.4]) },
  { f: 522, cInf: 10, focus: at([CUT[0], ICE_Y + 1.4, CUT[2] - 1]) },
  { f: 678, cInf: 0 },
  { f: 937, cInf: 8, focus: (f) => [marchX(f / FPS) - 4, 1.6, 36.6] },
  { f: 1023, cInf: 0 },
  { f: 1186, cInf: 6, focus: at([PAL.hx - 4, 4, PAL.hz]) },
  { f: 1422, cInf: 0 },
  { f: 1647, cInf: 7, focus: at([SP[0] + 1.5, 1.6, SP[2] + 30]) },
  { f: 1776, cInf: 0 },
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
  { a: 678, b: 748, kit: "tree_cone", pos: [-13.5, 0, 47.5], s: 4.5 },
  { a: 1515, b: 1647, kit: "tree_cone", pos: [20.5, 0, 45], s: 4.2 },
  { a: 1647, b: 1776, kit: "tree_cone", pos: [SP[0] + 14, 0, SP[2] + 41], s: 5 },
];
