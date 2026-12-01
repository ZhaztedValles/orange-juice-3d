// Timeline of "The Legend of the Christmas Thorn": shots timed to words.json. Our cartoon version of Glastonbury in
// winter: Wearyall Hill, a round snowy hill (centre HILL, top TOP_Y) with the thorn on its crown (TREE); south of it the
// flooded levels (water for z > SHORE) where Joseph's boat lands; north of it the little town with its church tower and
// the churchyard thorn (CYT); far to the north-west the Tor with its tower.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2010;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** Wearyall Hill: a round mound of height HILL_H and radius HILL_R; its surface meets the flat ground at a slant */
export const HILL_H = 12, HILL_R = 40;
export const hillY = (x: number, z: number) => Math.max(0, HILL_H * (1 - (x * x + z * z) / (HILL_R * HILL_R)) - 0.3);
export const TOP_Y = hillY(0, 0);
export const TREE: V3 = [0, TOP_Y, 0];
/** the shore of the flooded levels (water for z > SHORE, its surface WATER_Y) */
export const SHORE = 46, WATER_Y = -0.45;
/** the town to the north: the church (tower centre), the churchyard thorn and the school children's row */
export const CHURCH: V3 = [30, 0, -82];
export const CYT: V3 = [18, 0, -66];
/** grafts of the thorn in the town's gardens */
export const GRAFTS: [number, number][] = [[-30, -88], [24, -112], [60, -88], [84, -112], [-2, -88], [-46, -112], [-16, -112]];
/** the Tor far away: centre, height, radius */
export const TOR: V3 = [-210, 0, -340];
export const TOR_H = 62, TOR_R = 120;

// story beats (seconds on the voice clock)
export const T_PUSHED = 2.0, T_HILL = 2.92, T_BLOOMS = 3.73, T_CHRISTMAS = 4.4;
export const T_GLASTON = 5.88, T_SOMERSET = 6.79, T_JOSEPH = 8.44, T_BIBLE = 9.8;
export const T_SAILED = 10.76, T_FOLLOWERS = 11.96, T_LANDED = 12.57, T_XMAS2 = 13.1;
export const T_WORN = 14.24, T_CLIMBED = 14.82, T_SIGHED = 15.54, T_WEARY = 16.4, T_WEARYALL = 17.49;
export const T_PUSH2 = 19.35, T_STAFF = 19.73, T_GROUND = 20.75, T_LAY = 21.27, T_SLEEP = 21.86;
export const T_MORNING = 22.85, T_ROOTS = 24.26, T_BRANCHES = 24.95, T_THORNS = 26.24;
export const T_EVERY = 27.9, T_BARE = 28.9, T_BURST = 30.06, T_WHITE = 30.59;
export const T_PILGRIMS = 31.74, T_CENTURIES = 32.59;
export const T_CIVIL = 34.25, T_CROMWELL = 35.0, T_SUPER = 36.74, T_TOOK = 37.54, T_AXE = 37.76;
export const T_THORN = 39.4, T_FLEW = 39.74, T_BLINDED = 40.33, T_EYE = 41.15;
export const T_GRAFTS = 41.9, T_TOWN = 43.73;
export const T_REAL = 44.62, T_HAWTHORN = 46.55, T_TWICE = 47.62, T_SPRING = 48.69, T_WINTER = 49.4;
export const T_HOW = 50.24, T_NOBODY = 51.38;
export const T_OLDEST = 54.11, T_SCHOOL = 55.38, T_CUTS = 55.88, T_SPRIG = 56.19, T_KING = 57.88;
export const T_SOLDIER = 58.79, T_FORGOTTEN = 60.4, T_TIRED = 61.38, T_STICK = 62.61, T_STILL = 63.08, T_BLOOMING = 63.35;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 157), mk(2, 157, 315), mk(3, 315, 424), mk(4, 424, 574), mk(5, 574, 678, "golden"), mk(6, 678, 824, "golden"),
  mk(7, 824, 949), mk(8, 949, 1014), mk(9, 1014, 1159), mk(10, 1159, 1249), mk(11, 1249, 1332), mk(12, 1332, 1504),
  mk(13, 1504, 1589, "golden"), mk(14, 1589, 1756), mk(15, 1756, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: evening to morning (6), the Civil War (9), the town (11), today's
 * churchyard (14), the golden end (15) */
export const XFADE: Record<number, number> = { 6: 12, 9: 10, 11: 10, 14: 10, 15: 12 };
export const FLASH_AT = 157;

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
/** Joseph's boat sailing in across the flooded levels toward the landing (z of its centre) */
export const LAND_X = -10;
export const boatZ = (t: number) => SHORE + 3.2 + 30 * (1 - smooth((t - 9.0) / 4.0));
/** the climb (shot 4): how far up the slope the group has walked, 0..1; they stop on "sighed" */
export const climbU = (t: number) => { const u = clamp01((t - 13.9) / (T_SIGHED + 0.25 - 13.9)); return u * (2 - u); };
/** the walk line up the south slope (shot 4): from (CX, CZ0) to (CX, CZ1) */
export const CLIMB_X = -6, CLIMB_Z0 = 30, CLIMB_Z1 = 13;
export const climbZ = (t: number) => CLIMB_Z0 + (CLIMB_Z1 - CLIMB_Z0) * Math.min(1, climbU(t));
/** the staff pushed in (shot 5): how far it has sunk, 0..1 */
export const sinkU = (t: number) => smooth((t - T_PUSH2 + 0.1) / 0.35);
/** the tree's growth for a shot at time t: roots, branches, thorns, blossom (0..1 each), size and whether it lies felled */
export type TreeState = { roots: number; branches: number; thorns: number; blossom: number; size: number; felled: number; stick: number };
export const treeState = (id: number, t: number): TreeState => {
  if (id <= 1) return { roots: 1, branches: 1, thorns: 1, blossom: 1, size: 1.5, felled: 0, stick: 0 };
  if (id <= 5) return { roots: 0, branches: 0, thorns: 0, blossom: 0, size: 1, felled: 0, stick: 1 };
  if (id === 6) return { roots: smooth((t - T_ROOTS + 0.25) / 0.7), branches: smooth((t - T_BRANCHES + 0.2) / 1.1), thorns: smooth((t - T_THORNS + 0.2) / 0.7), blossom: 0, size: 1, felled: 0, stick: 1 };
  if (id === 7) return { roots: 1, branches: 1, thorns: 1, blossom: smooth((t - T_BURST + 0.1) / 0.45), size: 1, felled: 0, stick: 1 };
  if (id === 8) return { roots: 1, branches: 1, thorns: 1, blossom: 1, size: 1.35, felled: 0, stick: 0 };
  if (id === 9) return { roots: 1, branches: 1, thorns: 1, blossom: 0.6, size: 1.5, felled: 0, stick: 0 };
  if (id === 10) return { roots: 1, branches: 1, thorns: 1, blossom: 0.6, size: 1.5, felled: 1, stick: 0 };
  return { roots: 1, branches: 1, thorns: 1, blossom: 1, size: 1.5, felled: 0, stick: 0 };
};
/** the axe's swing in the trunk close-up (shot 9): 0 raised .. 1 in the wood */
export const swingU = (t: number) => clamp01((t - T_AXE + 0.3) / 0.3);
/** the flying thorn (shot 10): 0 on the fallen branch .. 1 at the soldier's eye */
export const thornU = (t: number) => clamp01((t - T_FLEW + 0.15) / 0.55);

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
/** a point on the hill's surface, lifted by dy */
export const onHill = (x: number, z: number, dy = 0): V3 => [x, hillY(x, z) + dy, z];

/** where the people stand */
/** the visitors at the tree today (shots 1, 12, 15): x, z around the crown */
export const VISIT: [number, number][] = [[-2.4, 3.2], [2.6, 3.0], [0.4, 4.2]];
/** Joseph by the staff (shot 5) and lying asleep beside it (shots 5-7) */
export const JOE: [number, number] = [-0.5, 0.35];
export const SLEEP: V3 = [2.0, TOP_Y - 0.05, 0.9];
/** the soldiers at the tree (shots 9, 10) */
export const SOLD: [number, number] = [-1.3, 2.4];
/** the children's row in the churchyard (shot 14) */
export const ROW_Z = CYT[2] + 4.2;

// shot 1 (hook): the thorn in full blossom on the snowy crown, visitors under it; punch on "blooms"
const S1a = (f: number) => dolly(onHill(4.5, 15.5, 2.2), [0, TOP_Y + 2.6, 0.5], pushK(f, 0, 0.0016) * pushK(f, fr(T_BLOOMS) - 3, 0, 0.005, 30), { fov: 46, roll: 0.03 });
// shot 2: the whole place from above the levels; cut to Joseph standing in his boat on "Joseph"
export const F_JOE = fr(T_JOSEPH) - 3;
const S2a = (f: number) => dolly([62, 44, 104], [-4, 4, -24], pushK(f, 157, 0.0012), { fov: 50, roll: -0.03 });
const S2b = (f: number) => dolly([LAND_X + 3.6, 1.7, boatZ(f / FPS) - 5.6], [LAND_X, 0.85, boatZ(f / FPS) - 1.2], pushK(f, F_JOE, 0.0016) * pushK(f, fr(T_BIBLE) - 3, 0, 0.004, 25), { fov: 44, roll: 0.03 });
// shot 3: from the shore, the boat sails in and lands; punch on "landed"
const S3a = (f: number) => dolly([LAND_X + 7, 2.4, SHORE - 7], [LAND_X - 1, 1.2, SHORE + 7], pushK(f, 315, 0.0016) * pushK(f, fr(T_LANDED) - 3, 0, 0.004, 30), { fov: 48, roll: -0.03 });
// shot 4: the group trudges up the south slope and stops; punch on "weary"
const S4a = (f: number) => { const z = climbZ(f / FPS); return dolly(onHill(CLIMB_X - 15, z + 2.6, 1.8), onHill(CLIMB_X, z + 1.9, 1.2), pushK(f, 424, 0.0016) * pushK(f, fr(T_WEARY) - 3, 0, 0.005, 30), { fov: 46, roll: 0.03 }); };
// shot 5 (golden evening): Joseph pushes the staff into the frozen crown; cut wider as he lies down to sleep
export const F_LAY = fr(T_LAY) - 3;
const S5a = (f: number) => dolly([JOE[0] + 1.8, TOP_Y + 1.5, JOE[1] + 5.4], [-0.2, TOP_Y + 1.1, 0.3], pushK(f, 574, 0.0016) * pushK(f, fr(T_PUSH2) - 3, 0, 0.006, 30), { fov: 44, roll: -0.03 });
const S5b = (f: number) => dolly([5.5, TOP_Y + 2.6, 8.5], [0.8, TOP_Y + 0.6, 0.4], pushK(f, F_LAY, 0.0018), { fov: 46, roll: -0.03 });
// shot 6 (golden morning): low beside the staff, it grows roots, branches and thorns; punch on "thorns"
const S6a = (f: number) => dolly([1.6, TOP_Y + 1.3, 7.0], [0, TOP_Y + 1.9, 0], pushK(f, 678, 0.0018) * pushK(f, fr(T_BRANCHES) - 3, 0, 0.003, 25) * pushK(f, fr(T_THORNS) - 3, 0, 0.005, 25), { fov: 48, roll: 0.03 });
// shot 7: the crown among the bare trees below; it bursts into blossom; punch on "burst"
const S7a = (f: number) => dolly(onHill(-9, 14, 3.4), [0, TOP_Y + 2.0, 0], pushK(f, 824, 0.0016) * pushK(f, fr(T_BURST) - 3, 0, 0.006, 30), { fov: 50, roll: -0.03 });
// shot 8: pilgrims climb to the tree; glide up the slope
const S8a = (f: number) => dolly(onHill(10, 18, 2.2), [2.5, TOP_Y + 0.6, 6.5], pushK(f, 949, 0.0022), { fov: 50, roll: 0.03 });
// shot 9: Cromwell's soldiers at the tree; cut to the trunk as the axe swings in on "took"
export const F_TOOK = fr(T_TOOK) - 3;
const S9a = (f: number) => dolly([SOLD[0] - 3.5, TOP_Y + 1.7, SOLD[1] + 7.5], [-0.4, TOP_Y + 1.6, 0.6], pushK(f, 1014, 0.0016) * pushK(f, fr(T_SUPER) - 3, 0, 0.005, 30), { fov: 46, roll: 0.03 });
const S9b = (f: number) => dolly([0.9, TOP_Y + 1.0, 3.2], [0, TOP_Y + 0.75, 0], pushK(f, F_TOOK, 0.002), { fov: 44, roll: -0.04 });
// shot 10: the felled tree, the soldier; a thorn flies into his eye; punch on "blinded"
const S10a = (f: number) => dolly([SOLD[0] + 1.5, TOP_Y + 1.8, SOLD[1] + 5.2], [SOLD[0] + 0.35, TOP_Y + 1.4, SOLD[1] - 0.8], pushK(f, 1159, 0.0016) * pushK(f, fr(T_BLINDED) - 3, 0, 0.006, 30), { fov: 44, roll: -0.03 });
// shot 11: over the town's gardens, the grafted thorns in bloom
const S11a = (f: number) => dolly([-54, 5.5, -83], [-6, 2.2, -90], pushK(f, 1249, 0.0016), { fov: 50, roll: 0.03 });
// shot 12: today, under the thorn: a guide shows the blossom; spring and winter signs; punch on "twice"
const S12a = (f: number) => dolly(onHill(5.0, 8.8, 1.8), [0.3, TOP_Y + 1.9, 1.2], pushK(f, 1332, 0.0014) * pushK(f, fr(T_TWICE) - 3, 0, 0.004, 30), { fov: 48, roll: -0.03 });
// shot 13 (golden dusk): the crown against the evening sky, a question mark over it; punch on "nobody"
const S13a = (f: number) => dolly(onHill(-6, 26, 1.8), [0, TOP_Y + 3.4, 0], pushK(f, 1504, 0.0016) * pushK(f, fr(T_NOBODY) - 3, 0, 0.004, 30), { fov: 46, roll: 0.03 });
// shot 14: the churchyard thorn, the children singing; the oldest cuts a sprig; punch on "cuts"
const S14a = (f: number) => dolly([CYT[0] + 6.5, 2.0, ROW_Z + 8.5], [CYT[0] + 0.3, 1.6, CYT[2] + 2.4], pushK(f, 1589, 0.0016) * pushK(f, fr(T_CUTS) - 3, 0, 0.005, 30), { fov: 48, roll: 0.03 });
// shot 15 (golden end): the old axe head in the snow at the hill's foot, then up to the blooming crown
export const AXE_AT: V3 = [-3.0, hillY(-3.0, 31.5) + 0.4, 31.5];
const S15a = (f: number) => dolly([AXE_AT[0] + 2.2, AXE_AT[1] + 1.1, AXE_AT[2] + 3.4], [AXE_AT[0], AXE_AT[1] + 0.15, AXE_AT[2]], pushK(f, 1756, 0.0016), { fov: 44, roll: 0.03 });
const S15b = (f: number) => dolly(onHill(3.5, 22, 2.4), [0, TOP_Y + 2.6, 0], pushK(f, fr(T_TIRED), 0.0014) * pushK(f, fr(T_BLOOMING) - 3, 0, 0.004, 30), { fov: 46, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 157, s: S2a }, { f: F_JOE, cut: true, s: S2b }],
  3: [{ f: 315, s: S3a }],
  4: [{ f: 424, s: S4a }],
  5: [{ f: 574, s: S5a }, { f: F_LAY, cut: true, s: S5b }],
  6: [{ f: 678, s: S6a }],
  7: [{ f: 824, s: S7a }],
  8: [{ f: 949, s: S8a }],
  9: [{ f: 1014, s: S9a }, { f: F_TOOK, cut: true, s: S9b }],
  10: [{ f: 1159, s: S10a }],
  11: [{ f: 1249, s: S11a }],
  12: [{ f: 1332, s: S12a }],
  13: [{ f: 1504, s: S13a }],
  14: [{ f: 1589, s: S14a }],
  15: [{ f: 1756, s: S15a }, { f: fr(T_TIRED) - 6, dur: 40, s: S15b }],
};

// impact kicks: [seconds, strength]: "blooms", the staff pushed in, "thorns", the axe, "blinded"
const KICKS: [number, number][] = [[T_BLOOMS - 2 / 30, 0.15], [T_PUSH2 - 2 / 30, 0.2], [T_AXE - 2 / 30, 0.35], [T_BLINDED - 2 / 30, 0.25]];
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
  { f: 0, cInf: 10, focus: at([0.4, TOP_Y + 1.6, 3.4]) },
  { f: 157, cInf: 0 },
  { f: F_JOE, cInf: 12, focus: (f) => [LAND_X, 1.1, boatZ(f / FPS) - 1.2] },
  { f: 315, cInf: 0 },
  { f: 424, cInf: 8, focus: (f) => onHill(CLIMB_X, climbZ(f / FPS) + 1.5, 1.6) },
  { f: 574, cInf: 13, focus: at([JOE[0], TOP_Y + 1.6, JOE[1]]) },
  { f: F_LAY, cInf: 0 },
  { f: 678, cInf: 14, focus: at([0, TOP_Y + 1.2, 0]) },
  { f: 824, cInf: 0 },
  { f: 1014, cInf: 11, focus: at([SOLD[0], TOP_Y + 1.6, SOLD[1]]) },
  { f: F_TOOK, cInf: 14, focus: at([0, TOP_Y + 0.75, 0]) },
  { f: 1159, cInf: 13, focus: at([SOLD[0], TOP_Y + 1.6, SOLD[1]]) },
  { f: 1249, cInf: 0 },
  { f: 1332, cInf: 11, focus: at([1.6, TOP_Y + 1.6, 2.6]) },
  { f: 1504, cInf: 0 },
  { f: 1589, cInf: 10, focus: at([CYT[0] + 0.8, 1.2, ROW_Z]) },
  { f: 1756, cInf: 13, focus: at(AXE_AT) },
  { f: fr(T_TIRED) - 6, dur: 40, cInf: 5, focus: at([0, TOP_Y + 2.4, 0]) },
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
  { a: 315, b: 424, kit: "plant_bushDetailed", pos: [LAND_X + 9.6, 0, SHORE - 5.2], s: 1.4 },
  { a: 1589, b: 1756, kit: "hedge", pos: [CYT[0] + 8.6, 0, ROW_Z + 5.6], s: 1.2 },
];
