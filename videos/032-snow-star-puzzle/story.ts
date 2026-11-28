// Timeline of "Puzzle: Someone Stole the Christmas Tree Star": shots timed to words.json. One place: the square of
// Pinehollow (an invented town) running along x, the town hall on the north side with its steps (where the star
// stood), the giant fir tree in the square to the west of it, the church tower with its clock closing the west end.
// Before five the square is bare cobbles; from the snowfall on it lies white. Camera grammar of the bridge template:
// slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes, flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2010;
export const D0 = 6.0; // ground level (m)
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** the town hall steps: three steps of RISE m in front of the door (z from STEP_Z0 out to STEP_Z1), x from -STEP_W to STEP_W */
/** each lower step sticks out STEP_D further; the top step is TOP_D deep (the star lay on it) */
export const RISE = 0.2, STEP_W = 2.2, STEP_Z0 = -4.0, STEP_D = 0.45, TOP_D = 1.5;
export const TOP_Y = D0 + 3 * RISE;
/** where the star stood on the top step */
export const STAR: V3 = [0, TOP_Y, -3.05];
/** the snow on the ground and the steps (thickness) */
export const SNOW_H = 0.06;
/** the giant fir tree in the square */
export const TREE: V3 = [-10.5, D0, 2.0];
/** the church clock face (on the tower's east side) */
export const CLOCK: V3 = [-34.85, D0 + 16, 0];
/** where the three suspects stand (Bruno, Ada, Hugo) and the constable */
export const SUS: [number, number][] = [[5.6, -1.6], [6.9, -1.4], [8.2, -1.7]];
export const MOSS: [number, number] = [4.1, 1.0];

// story beats (seconds on the voice clock)
export const T_STOLE = 2.10;
export const T_STAR = 2.90;
export const T_SNOW = 3.61;
export const T_KNOWS = 4.33;
export const T_PINE = 6.55;
export const T_TREE = 7.66;
export const T_MAYOR = 9.18;
export const T_PROUD = 10.35;
export const T_GOLDEN = 10.88;
export const T_FOUR = 12.24;
export const T_SHE = 12.75;
export const T_POLISHED = 12.88;
export const T_SET = 13.84;
export const T_SEVEN = 16.36;
export const T_FIVE = 17.31;
export const T_THICK = 18.51;
export const T_WHITE = 20.55;
export const T_HALF = 21.45;
export const T_CAME = 22.93;
export const T_LADDER = 23.55;
export const T_GONE = 24.80;
export const T_TOP = 26.23;
export const T_STOOD = 27.12;
export const T_DRY = 28.25;
export const T_CONST = 30.11;
export const T_THREE = 31.36;
export const T_BRUNO = 33.66;
export const T_BFIVE = 35.31;
export const T_SNOWMAN = 36.61;
export const T_SAW = 38.14;
export const T_HOME = 39.25;
export const T_ADA = 40.34;
export const T_ASIX = 42.19;
export const T_CLOSED = 42.60;
export const T_BAKERY = 43.85;
export const T_ASK = 45.08;
export const T_HUGO = 46.31;
export const T_HSIX = 47.98;
export const T_RANG = 49.08;
export const T_HEARD = 51.20;
export const T_CHECKED = 53.14;
export const T_EVERY = 53.45;
export const T_TRUE = 54.91;
export const T_LOOKED = 56.10;
export const T_DRY2 = 56.48;
export const T_WALKED = 57.75;
export const T_WHO = 60.00;
export const T_GIVE = 61.98;
export const T_TELL = 63.01;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "golden"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 165), mk(2, 165, 359, "day"), mk(3, 359, 510, "day"), mk(4, 510, 636, "day"), mk(5, 636, 777), mk(6, 777, 900),
  mk(7, 900, 1007), mk(8, 1007, 1207), mk(9, 1207, 1386), mk(10, 1386, 1571), mk(11, 1571, 1670),
  mk(12, 1670, 1783), mk(13, 1783, TOTAL),
];
/** crossfades (frames) at time changes: the snowfall (4), half past six (5), the closing question (13) */
export const XFADE: Record<number, number> = { 4: 10, 5: 10, 13: 10 };
export const FLASH_AT = 165;
/** the square lies under snow in these shots (before the snowfall it is bare cobbles) */
export const snowy = (id: number) => id === 1 || id >= 4;
/** the church clock's time per shot (hours) */
export const clockAt = (id: number) => (id === 3 ? 4 : id === 4 ? 5 : 6.5);

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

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
export const fr = (t: number) => Math.round(t * FPS);
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

const Y = D0, [BX, BZ] = SUS[0], [AX, AZ] = SUS[1], [HX, HZ] = SUS[2], [MX, MZ] = MOSS;
const [SX, SY, SZ] = STAR;
// shot 1 (hook, dusk): the top step under snow with the dry star shape; push-in, a punch on "knows"
export const F_KNOWS = fr(T_KNOWS) - 3;
const S1a = (f: number) => dolly([SX + 0.5, SY + 1.25, SZ + 2.3], [SX, SY + 0.12, SZ], pushK(f, 0, 0.0016, 0, 30) * pushK(f, F_KNOWS, 0, 0.006, 30), { fov: 44, roll: 0.04 });
// shot 2 (day): the square with the fir tree, then a glide to the mayor with the star at the town hall
const S2a = (f: number) => dolly([-20, Y + 5.0, 17], [-6, Y + 4.0, -1], pushK(f, 165, 0.0008), { fov: 50, roll: -0.03 });
export const F_MAYOR = fr(T_MAYOR) - 3;
const S2b = (f: number) => dolly([0.7, Y + 2.0, 4.6], [-0.6, Y + 1.5, -1.2], pushK(f, F_MAYOR, 0.0018, 0.004, 30), { fov: 46, roll: -0.03 });
// shot 3: the church clock at four; cut to the steps where she sets the star down
export const F_SHE = fr(T_SHE) - 3;
const CLK = (f0: number) => (f: number) => dolly([-23, Y + 13.0, 4], [CLOCK[0], CLOCK[1] + 0.3, CLOCK[2]], pushK(f, f0, 0.0016, 0.005, 30), { fov: 40, roll: 0.04 });
const S3b = (f: number) => dolly([1.7, Y + 2.4, 1.6], [-0.45, Y + 1.25, -2.9], pushK(f, F_SHE, 0.0018, 0, 30) * pushK(f, fr(T_SET) - 3, 0, 0.004, 30), { fov: 46, roll: 0.03 });
// shot 4: the clock at five in the falling snow; cut to the square turning white
export const F_THICK = fr(T_THICK) - 3;
const S4b = (f: number) => dolly([-17, Y + 6.5, 16], [-4, Y + 2.6, -1.5], pushK(f, F_THICK, 0.0012), { fov: 50, roll: -0.03 });
// shot 5 (dusk): the mayor comes out with her ladder; the step is empty
const S5a = (f: number) => dolly([3.8, Y + 2.1, 4.2], [0.3, Y + 1.3, -2.6], pushK(f, 636, 0.0018, 0, 30) * pushK(f, fr(T_GONE) - 3, 0, 0.006, 30), { fov: 46, roll: 0.03 });
// shot 6: low over the top step: the dry star shape in the snow; punch on "dry"
export const F_DRY = fr(T_DRY) - 3;
const S6a = (f: number) => dolly([SX - 0.4, SY + 1.0, SZ + 1.9], [SX, SY + 0.05, SZ], pushK(f, 777, 0.0016, 0, 30) * pushK(f, F_DRY, 0, 0.006, 30), { fov: 42, roll: -0.04 });
// shot 7: the constable and the three suspects in the square
const S7a = (f: number) => dolly([6.0, Y + 2.0, 11.0], [6.2, Y + 1.25, -0.5], pushK(f, 900, 0.0012, 0, 30), { fov: 50, roll: -0.03 });
// shots 8-10: each suspect in a medium shot (the alibi bubble above them)
const MS = (x: number, z: number, f0: number, roll: number) => (f: number) => dolly([x + 0.3, Y + 2.0, z + 4.6], [x, Y + 1.65, z], pushK(f, f0, 0.0018), { fov: 46, roll });
// shot 11: the constable and his notebook, three ticks
const S11a = (f: number) => dolly([MX - 0.4, Y + 1.9, MZ + 3.6], [MX, Y + 1.6, MZ], pushK(f, 1571, 0.0018, 0, 30) * pushK(f, fr(T_TRUE) - 3, 0, 0.005, 30), { fov: 44, roll: 0.03 });
// shot 12: he looks back at the step (over his shoulder), then a cut as he walks over to them
export const F_WALKED = fr(T_WALKED) - 3;
const S12a = (f: number) => dolly([SX + 1.4, SY + 2.0, SZ + 3.2], [SX + 0.1, SY + 0.15, SZ], pushK(f, 1670, 0.0018, 0.004, 30), { fov: 46, roll: -0.03 });
const S12b = (f: number) => dolly([0.6, Y + 2.2, 7.6], [5.2, Y + 1.4, -1.0], pushK(f, F_WALKED, 0.0016), { fov: 48, roll: 0.03 });
// shot 13: the three suspects in a row, a question over each; slow push-in
const S13a = (f: number) => dolly([AX - 0.2, Y + 2.0, AZ + 7.6], [AX, Y + 1.55, AZ], pushK(f, 1783, 0.0012, 0, 30), { fov: 46, roll: 0 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 165, s: S2a }, { f: F_MAYOR, dur: 36, s: S2b }],
  3: [{ f: 359, s: CLK(359) }, { f: F_SHE, cut: true, s: S3b }],
  4: [{ f: 510, s: CLK(510) }, { f: F_THICK, cut: true, s: S4b }],
  5: [{ f: 636, s: S5a }],
  6: [{ f: 777, s: S6a }],
  7: [{ f: 900, s: S7a }],
  8: [{ f: 1007, s: MS(BX, BZ, 1007, 0.03) }],
  9: [{ f: 1207, s: MS(AX, AZ, 1207, -0.03) }],
  10: [{ f: 1386, s: MS(HX, HZ, 1386, 0.03) }],
  11: [{ f: 1571, s: S11a }],
  12: [{ f: 1670, s: S12a }, { f: F_WALKED, cut: true, s: S12b }],
  13: [{ f: 1783, s: S13a }],
};
void BZ; void AZ; void HZ;

// impact kicks: [seconds, strength]: "stole", "gone", "dry"
const KICKS: [number, number][] = [[T_STOLE - 2 / 30, 0.3], [T_GONE - 2 / 30, 0.4], [T_DRY - 2 / 30, 0.35]];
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
  { f: 0, cInf: 15, focus: at([SX, SY + 0.05, SZ]) },
  { f: 165, cInf: 0 },
  { f: F_MAYOR, cInf: 11, focus: at([-0.6, Y + 1.7, -1.2]) },
  { f: 359, cInf: 0 },
  { f: F_SHE, cInf: 11, focus: at([-0.9, SY + 1.7, -2.7]) },
  { f: 510, cInf: 0 },
  { f: 636, cInf: 10, focus: at([1.0, SY + 1.7, -2.75]) },
  { f: 777, cInf: 14, focus: at([SX, SY + 0.05, SZ]) },
  { f: 900, cInf: 0 },
  { f: 1007, cInf: 12, focus: at([BX, Y + 1.7, BZ]) },
  { f: 1207, cInf: 12, focus: at([AX, Y + 1.7, AZ]) },
  { f: 1386, cInf: 12, focus: at([HX, Y + 1.7, HZ]) },
  { f: 1571, cInf: 12, focus: at([MX, Y + 1.7, MZ]) },
  { f: 1670, cInf: 10, focus: at([SX, SY + 0.1, SZ]) },
  { f: F_WALKED, cInf: 7, focus: at([3.8, Y + 1.6, 0.5]) },
  { f: 1783, cInf: 5, focus: at([AX, Y + 1.6, AZ]) },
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
  { a: 900, b: 1007, kit: "lantern", pos: [3.2, Y, 8.6], s: 2.6 },
  { a: 1783, b: TOTAL, kit: "lantern", pos: [4.4, Y, 4.6], s: 2.6 },
];

// ---------------- the star ----------------
/** the mayor's spot in shots 2 and 3 */
export const HAZEL2: [number, number] = [-0.6, -1.2];
/** on the top step in shots 3 and 5 */
export const HAZEL3: [number, number] = [-0.95, -2.7];
export const HAZEL5: [number, number] = [1.0, -2.75];
export type StarPose = { pos: V3; rx: number; ry: number } | null;
const FLAT: StarPose = { pos: [SX, SY + 0.07, SZ], rx: -Math.PI / 2, ry: 0.25 };
/** where the star is: in the mayor's hands (2, 3), laid flat on the top step (3 after "set", 4), gone (later) */
export const starPose = (id: number, t: number): StarPose => {
  if (id === 2) return { pos: [HAZEL2[0] + 0.5, Y + 0.95, HAZEL2[1] + 0.3], rx: 0, ry: 0.15 * Math.sin(t * 1.3) };
  if (id === 3) {
    const held: V3 = [HAZEL3[0] + 0.5, SY + 0.95, HAZEL3[1] + 0.3], u = glide((t - T_SET + 0.1) / 0.7);
    const p = FLAT!.pos, lift = 0.35 * Math.sin(Math.PI * u);
    return { pos: [held[0] + (p[0] - held[0]) * u, held[1] + (p[1] - held[1]) * u + lift, held[2] + (p[2] - held[2]) * u], rx: FLAT!.rx * u, ry: 0.25 * u };
  }
  if (id === 4) return FLAT;
  return null;
};
/** the dry star shape on the top step: wherever the snow lies and the star has gone */
export const dryPatch = (id: number) => snowy(id) && id !== 4;
