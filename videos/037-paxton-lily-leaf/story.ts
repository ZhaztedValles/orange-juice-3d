// Timeline of "A Little Girl Stood on a Leaf": shots timed to words.json. Chatsworth, 1849-1850, and Hyde Park, 1851
// (our cartoon version), built as four sets far apart in one world: the estate (the great stone house with its front at
// HOUSE_Z, a lawn and gravel walk in front, and Paxton's new glass lily house GH to the east), the inside of the lily
// house with its round warm tank and the giant leaves (LILY), the railway boardroom (ROOM) and the Crystal Palace (CP)
// far to the west. Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on
// big reframes, flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2025;
export const D0 = 6.0; // ground level (m)
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the estate: the great house's front faces +z at HOUSE_Z; the new lily house: centre, width (x), depth (z), wall height */
export const HOUSE_Z = -10;
export const GH: [number, number] = [27, -4];
export const GH_W = 14, GH_D = 9, GH_H = 4.2;
/** the inside of the lily house: room centre; the round tank's centre, radius, water level and rim top */
export const LILY: [number, number] = [300, 0];
export const PC: [number, number] = [300, -2];
export const PR = 4.2, WY = D0 + 0.5, RIM_Y = D0 + 0.62;
/** the giant leaves: [dx, dz] from the tank's centre, full radius; leaf 0 is the one Annie stands on */
export const PADS: [number, number, number][] = [
  [0.0, 3.0, 0.75], [-2.2, 0.4, 0.72], [2.3, 0.2, 0.7], [-0.9, -1.9, 0.68], [1.4, -2.6, 0.62], [-2.6, -2.2, 0.6], [2.9, 2.4, 0.55], [-2.9, 2.6, 0.55], [0.6, 0.3, 0.6],
];
/** where the flower opens: between the leaves */
export const FLOWER: [number, number] = [PC[0] - 1.15, PC[1] + 1.85];
/** the leaf turned over to show its ribs (stands upright facing +z), centre height, radius */
export const UL: [number, number] = [308.5, -3.0];
export const UL_Y = D0 + 1.3, UL_R = 0.9;
/** the railway boardroom; the Crystal Palace: centre x, front face z */
export const ROOM: [number, number] = [0, 300];
export const CP_X = -300, CP_Z = -10;

// story beats (seconds on the voice clock)
export const T_LITTLE = 2.50, T_DAUGHTER = 2.73, T_LEAF = 3.23, T_SHAPE = 4.70, T_PALACE = 4.95, T_GLASS = 5.60;
export const T_PAXTON = 7.53, T_HOUSES = 8.65, T_DUKE = 10.04, T_PRIDE = 11.68;
export const T_SEEDLING = 13.75, T_GIANT = 14.39, T_NOBODY = 16.60, T_FLOWER = 18.16;
export const T_TWO = 19.19, T_LEAVES = 19.94, T_WIDE = 21.04, T_MAN = 21.55, T_TALL = 22.04;
export const T_MONTH = 22.95, T_FLOWERED = 23.66, T_ALL = 24.46, T_SEE = 25.54;
export const T_THEN = 26.70, T_STRANGE = 27.84, T_STOOD = 28.60, T_ANNIE = 29.30, T_FLOATING = 29.74;
export const T_EVERYONE = 30.86, T_SINK = 31.99, T_HELD = 32.83;
export const T_YOUSEE = 33.84, T_UNDER = 34.60, T_THICK = 36.04, T_RIBS = 36.29, T_TIED = 37.77, T_THINNER = 38.61;
export const T_WORKS = 40.17, T_UMBRELLA = 41.34, T_WEAK = 42.02, T_STRONG = 43.19, T_HOLD = 44.25;
export const T_COPIED = 45.88, T_ROOF = 47.09, T_NEW = 47.56;
export const T_NEXT = 49.55, T_RAILWAY = 50.61, T_DOODLED = 51.91, T_HALL = 53.15, T_PINK = 53.69;
export const T_CRYSTAL = 55.75, T_THREE = 57.50, T_PANES = 58.58, T_GLASS2 = 59.02;
export const T_BURNED = 60.10, T_NINETEEN = 60.95;
export const T_STARTED = 62.81, T_GIRL = 63.71, T_LEAF3 = 64.70;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 191), mk(2, 191, 386), mk(3, 386, 567), mk(4, 567, 682), mk(5, 682, 798), mk(6, 798, 1012),
  mk(7, 1012, 1198), mk(8, 1198, 1359), mk(9, 1359, 1482), mk(10, 1482, 1653), mk(11, 1653, 1795),
  mk(12, 1795, 1867, "golden"), mk(13, 1867, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: the umbrella on the lawn (8), the new lily house (9), the boardroom
 * (10), Hyde Park (11), the fire years later (12), back to the leaf (13) */
export const XFADE: Record<number, number> = { 8: 10, 9: 10, 10: 10, 11: 10, 12: 10, 13: 10 };
export const FLASH_AT = 191;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story physics ----------------
/** how big the giant leaves are (0..1 of full) in shot id at time t: tiny in the seedling shot, growing in shot 4 */
export const padK = (id: number, t: number) => id === 3 ? 0.16 : id === 4 ? 0.16 + 0.84 * smooth((t - 19.3) / 2.9) : 1;
/** the flower: 0 closed / absent .. 1 open (opens on "flowered"; open in every later shot of the lily house) */
export const flowerK = (id: number, t: number) => id < 5 && id !== 1 ? 0 : id === 5 ? smooth((t - 23.45) / 0.9) : 1;
/** Annie in shot 6: from beside the tank (u = 0) onto the leaf (u = 1), a hop with Paxton's help on "stood" */
export const hopU = (t: number) => smooth((t - 28.55) / 0.75);
export const ANNIE_RIM: [number, number] = [PC[0] + 0.15, PC[1] + 4.75];
export const ANNIE_PAD: [number, number] = [PC[0] + PADS[0][0], PC[1] + PADS[0][1]];
export const PAX_RIM: [number, number] = [PC[0] - 1.05, PC[1] + 4.9];
/** the leaf sinks a little under her and comes back up (m) */
export const padDip = (id: number, t: number) => id === 6 ? -0.035 * smooth((t - 29.1) / 0.3) * (1 - 0.6 * smooth((t - 32.6) / 0.6)) : id === 1 || id === 13 ? -0.014 : 0;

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

const Y = D0;
const [LX, LZ] = LILY, [RX, RZ] = ROOM, [PX, PZ] = PC;
/** where people stand outside: Paxton and the Duke on the gravel walk; Annie with the umbrella; Paxton at the new house */
export const PAX_EST: [number, number] = [16, 2.4], DUKE_EST: [number, number] = [17.3, 1.9];
export const LAWN: [number, number] = [-14, 3.0];
export const PAX_GH: [number, number] = [24.0, 3.0];
export const PAX_UL: [number, number] = [UL[0] - 1.45, UL[1] + 0.55];
export const PAX_ROOM: [number, number] = [RX - 1.05, RZ - 0.1];

// shot 1 (hook): the lily house: Annie on the leaf, Paxton at the tank; punches on "leaf" and "glass"
const S1a = (f: number) => dolly([PX + 3.2, Y + 2.7, PZ + 10.2], [PX + 0.1, Y + 1.0, PZ + 2.2], pushK(f, 0, 0.0009) * pushK(f, fr(T_LEAF) - 3, 0, 0.003, 30) * pushK(f, fr(T_GLASS) - 3, 0, 0.004, 25), { fov: 50, roll: 0.04 });
// shot 2: Paxton and the Duke on the walk, the great house and the glass house behind
const S2a = (f: number) => dolly([11.4, Y + 1.8, 9.2], [16.4, Y + 1.7, 2.0], pushK(f, 191, 0.0016) * pushK(f, fr(T_PRIDE) - 3, 0, 0.005, 30), { fov: 46, roll: -0.03 });
// shot 3: Paxton with the seedling at the tank (the leaves still tiny)
const S3a = (f: number) => dolly([PX - 0.2, Y + 1.85, PZ + 9.2], [PX - 1.0, Y + 1.2, PZ + 4.6], pushK(f, 386, 0.0016) * pushK(f, fr(T_NOBODY) - 3, 0, 0.005, 30), { fov: 46, roll: 0.03 });
// shot 4: high over the tank: the leaves grow; a punch on "tall"
const S4a = (f: number) => dolly([PX + 1.2, Y + 4.6, PZ + 8.4], [PX, Y + 0.3, PZ + 0.4], pushK(f, 567, 0.0014) * pushK(f, fr(T_TALL) - 3, 0, 0.006, 30), { fov: 52, roll: -0.03 });
// shot 5: the flower opens, the visitors arrive
const S5a = (f: number) => dolly([PX - 3.6, Y + 2.7, PZ + 11.2], [PX - 0.4, Y + 0.9, PZ + 1.6], pushK(f, 682, 0.0014) * pushK(f, fr(T_FLOWERED) - 3, 0, 0.004, 30), { fov: 50, roll: 0.03 });
// shot 6: Annie hops onto the leaf; cut on "Everyone" to her on the leaf with the visitors watching; punch on "held"
export const F_EVERYONE = fr(T_EVERYONE) - 3;
const S6a = (f: number) => dolly([PX + 2.6, Y + 2.0, PZ + 9.4], [PX + 0.1, Y + 1.0, PZ + 3.9], pushK(f, 798, 0.0014) * pushK(f, fr(T_STOOD) - 3, 0, 0.004, 30), { fov: 48, roll: -0.03 });
const S6b = (f: number) => dolly([PX + 1.1, Y + 1.4, PZ + 6.6], [PX + 0.0, Y + 1.05, PZ + 3.0], pushK(f, F_EVERYONE, 0.0016) * pushK(f, fr(T_HELD) - 3, 0, 0.006, 30), { fov: 44, roll: 0.03 });
// shot 7: the leaf turned over: its ribs; punches on "ribs" and "across"
const S7a = (f: number) => dolly([UL[0] + 0.3, Y + 1.5, UL[1] + 3.9], [UL[0] - 0.35, Y + 1.25, UL[1]], pushK(f, 1012, 0.0016) * pushK(f, fr(T_RIBS) - 3, 0, 0.004, 30) * pushK(f, fr(T_THINNER) - 3, 0, 0.004, 30), { fov: 46, roll: 0.03 });
// shot 8: the lawn: Annie and the umbrella; punch on "strong"
const S8a = (f: number) => dolly([LAWN[0] + 0.3, Y + 1.4, LAWN[1] + 4.6], [LAWN[0] + 0.25, Y + 1.3, LAWN[1]], pushK(f, 1198, 0.0016) * pushK(f, fr(T_STRONG) - 3, 0, 0.006, 30), { fov: 46, roll: -0.03 });
// shot 9: the new lily house with its ridged glass roof; punch on "roof"
const S9a = (f: number) => dolly([19.6, Y + 1.9, 11.5], [26.0, Y + 2.6, -1.5], pushK(f, 1359, 0.0012) * pushK(f, fr(T_ROOF) - 3, 0, 0.004, 30), { fov: 52, roll: 0.03 });
// shot 10: the boardroom: Paxton doodles on the blotting paper; punch on "hall"
const S10a = (f: number) => dolly([RX - 0.2, Y + 1.9, RZ + 3.7], [RX - 0.55, Y + 1.3, RZ - 1.4], pushK(f, 1482, 0.0014) * pushK(f, fr(T_HALL) - 3, 0, 0.005, 30), { fov: 54, roll: -0.03 });
// shot 11: Hyde Park: the Crystal Palace and the crowds; punches on "Crystal" and "glass"
const S11a = (f: number) => dolly([CP_X + 46, Y + 2.4, 52], [CP_X + 6, Y + 14, CP_Z - 6], pushK(f, 1653, 0.0010) * pushK(f, fr(T_CRYSTAL) - 3, 0, 0.004, 30) * pushK(f, fr(T_GLASS2) - 3, 0, 0.004, 25), { fov: 56, roll: 0.03 });
// shot 12 (golden): years later: smoke over the palace
const S12a = (f: number) => dolly([CP_X - 44, Y + 2.6, 56], [CP_X - 6, Y + 17, CP_Z - 8], pushK(f, 1795, 0.0014), { fov: 54, roll: -0.03 });
// shot 13 (golden): back to Annie on the leaf; punch on "leaf"
const S13a = (f: number) => dolly([PX + 1.7, Y + 1.9, PZ + 8.8], [PX - 0.3, Y + 1.05, PZ + 3.0], pushK(f, 1867, 0.0012) * pushK(f, fr(T_GIRL) - 3, 0, 0.003, 30) * pushK(f, fr(T_LEAF3) - 3, 0, 0.005, 25), { fov: 50, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 191, s: S2a }],
  3: [{ f: 386, s: S3a }],
  4: [{ f: 567, s: S4a }],
  5: [{ f: 682, s: S5a }],
  6: [{ f: 798, s: S6a }, { f: F_EVERYONE, cut: true, s: S6b }],
  7: [{ f: 1012, s: S7a }],
  8: [{ f: 1198, s: S8a }],
  9: [{ f: 1359, s: S9a }],
  10: [{ f: 1482, s: S10a }],
  11: [{ f: 1653, s: S11a }],
  12: [{ f: 1795, s: S12a }],
  13: [{ f: 1867, s: S13a }],
};

// impact kicks: [seconds, strength]: "leaf" (hook), "tall", "held", "strong", "hall"
const KICKS: [number, number][] = [[T_LEAF - 2 / 30, 0.25], [T_TALL - 2 / 30, 0.25], [T_HELD - 2 / 30, 0.25], [T_STRONG - 2 / 30, 0.3], [T_HALL - 2 / 30, 0.25]];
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
  { f: 191, cInf: 12, focus: at([PAX_EST[0], Y + 1.8, PAX_EST[1]]) },
  { f: 386, cInf: 12, focus: at([PAX_RIM[0], Y + 1.8, PAX_RIM[1]]) },
  { f: 567, cInf: 0 },
  { f: 682, cInf: 7, focus: at([PX - 0.6, Y + 1.0, PZ + 1.8]) },
  { f: 798, cInf: 10, focus: at([ANNIE_PAD[0], Y + 1.5, ANNIE_PAD[1]]) },
  { f: F_EVERYONE, cInf: 13, focus: at([ANNIE_PAD[0], Y + 1.6, ANNIE_PAD[1]]) },
  { f: 1012, cInf: 13, focus: at([UL[0], UL_Y, UL[1]]) },
  { f: 1198, cInf: 12, focus: at([LAWN[0], Y + 1.3, LAWN[1]]) },
  { f: 1359, cInf: 0 },
  { f: 1482, cInf: 11, focus: at([PAX_ROOM[0], Y + 1.7, PAX_ROOM[1]]) },
  { f: 1653, cInf: 0 },
  { f: 1867, cInf: 5, focus: at([ANNIE_PAD[0], Y + 1.4, ANNIE_PAD[1]]) },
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
  { a: 1653, b: 1795, kit: "lantern", pos: [CP_X + 41.5, Y, 44.0], s: 3.4 },
];
