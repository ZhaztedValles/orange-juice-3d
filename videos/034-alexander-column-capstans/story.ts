// Timeline of "How 3,000 People Stood Up a 600-Tonne Stone": shots timed to words.json. One place: Palace Square in
// Saint Petersburg, 1832 (our cartoon version): the granite pedestal at the origin, the shaft lying on timber cribs along
// +x until it is raised, a timber scaffold tower around the pedestal (open on its +x face so the shaft can swing up
// through it), a ring of capstans on the square, long palace facades around it. The sea crossing (shot 3) is a
// separate patch of sea far to the west. Camera grammar of the bridge template: slow push-ins, smootherstep glides of
// 18-40 f, hard cuts on big reframes, flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 1995;
export const D0 = 6.0; // ground level (m)
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** the pedestal: plinth step PL_W wide, block PED_W wide, top at PED_TOP */
export const PL_W = 7.2, PED_W = 5.6, PED_TOP = D0 + 3.5;
/** the shaft: length, bottom and top radius; the capital block on top */
export const COL_L = 25.5, COL_R0 = 1.8, COL_R1 = 1.6, CAP_H = 1.3;
/** the scaffold: posts at +-SC_HALF, height SC_H above the ground */
export const SC_HALF = 5.2, SC_H = 33;
/** the capstans: a ring around the scaffold, leaving the +x sector free for the lying shaft */
export const CAPSTANS: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (const [r, n, off] of [[19, 14, 0], [27, 18, 0.5]] as const)
    for (let k = 0; k < n; k++) {
      const a = ((42 + ((k + off) / n) * 276) * Math.PI) / 180;
      out.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  return out;
})();
/** the hero capstan of shot 5 (index into CAPSTANS) */
export const HERO = 4;
/** the sea crossing: sea level, the barge's lane x, the far west patch where the sea begins */
export const SEA_Y = D0 - 1.0, LANE_X = -900, SEA_X1 = -300;
/** the piles (shot 4): a 3 x 3 grid at the pedestal */
export const PILES: [number, number][] = [-1.7, 0, 1.7].flatMap((x) => [-1.7, 0, 1.7].map((z) => [x, z] as [number, number]));
/** the analogy (shot 9): a table on a flat railway wagon at x, z; the table top's height above the ground */
export const TABLE: [number, number] = [42, -30];
export const TABLE_H = 1.7;
/** the wagon deck height and where on the deck the table and the sailor stand (local z) */
export const DECK_H = 0.95, TABLE_DZ = 0.35, SAILOR_DZ = -0.55, SAILOR_DX = -0.6;

// story beats (seconds on the voice clock)
export const T_STOOD = 2.79, T_SIX = 3.79, T_NOTHING = 6.55;
export const T_SAINT = 7.88, T_MONT = 9.32, T_PROUD = 10.06, T_PIECE = 11.18, T_RED = 11.56, T_EIGHT = 12.99;
export const T_BARGE = 14.49, T_STEAM = 16.49, T_SEA = 17.54, T_VYBORG = 18.60;
export const T_UNDER = 19.52, T_DROVE = 20.65, T_TWELVE = 21.10, T_PILES = 22.23, T_HOLD = 22.77;
export const T_AUGUST = 24.89, T_SOLDIERS = 26.34, T_SAILORS = 27.59, T_SIXTY = 28.61, T_CAPSTANS = 28.98, T_WINCHES = 29.88, T_WALKING = 30.85, T_RING = 31.34;
export const T_WALKED = 32.34, T_ROPES = 32.92, T_GROANED = 33.20, T_GIANT = 34.44, T_ROSE = 35.20;
export const T_LESS = 36.15, T_STOOD2 = 37.27, T_STRAIGHT = 37.55, T_BASE = 38.25;
export const T_STRANGE = 39.58, T_BOLTS = 40.59, T_PINS = 41.24, T_THING = 42.06, T_HOLDING = 42.42;
export const T_YOUSEE = 43.31, T_WEIGHT = 44.06, T_GLUE = 44.86;
export const T_MUG = 46.41, T_BUMPY = 46.90, T_TRAIN = 47.23, T_STAYS = 47.60, T_EMPTY = 48.56, T_CUP = 48.90, T_TIPS = 49.15;
export const T_PUSH = 50.33, T_LIFT = 51.70, T_SIDE = 52.21, T_SIXH = 52.61, T_TONNES = 53.20;
export const T_TWO = 54.11, T_UNVEILED = 55.21, T_ANGEL = 56.09, T_TOP = 56.70;
export const T_ALMOST = 57.49, T_STILL = 59.30, T_STANDS = 59.58, T_PALACE = 60.10, T_HELD = 61.17, T_NOTHING2 = 61.96, T_OWN = 62.62, T_WEIGHT2 = 62.88;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 228), mk(2, 228, 428), mk(3, 428, 583), mk(4, 583, 722), mk(5, 722, 961), mk(6, 961, 1077),
  mk(7, 1077, 1169), mk(8, 1169, 1296), mk(9, 1296, 1501, "golden"), mk(10, 1501, 1620, "golden"), mk(11, 1620, 1722),
  mk(12, 1722, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: the sea (3), back to the square (4), the analogy (9), two years later (11), today (12) */
export const XFADE: Record<number, number> = { 3: 10, 4: 10, 9: 10, 11: 10, 12: 10 };
export const FLASH_AT = 228;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story physics ----------------
/** the raising: 0 = lying along +x, 1 = upright. Shot 1 (the hook) shows it already standing. */
export const T_RAISE0 = 32.2;
export const raiseU = (id: number, t: number) => {
  if (id === 1 || id >= 9) return 1;
  const u = clamp01((t - T_RAISE0) / (T_STOOD2 - 0.05 - T_RAISE0));
  return u * u * (3 - 2 * u) * 0.35 + u * 0.65;
};
/** capstan bar angle (rad): they turn while the shaft rises (and slowly in shot 5) */
export const capAngle = (t: number) => 0.28 * t + 0.9 * Math.max(0, Math.min(t, T_STOOD2) - T_RAISE0);
/** pile top above the ground: each blow drives them a little */
export const pileTop = (t: number, k: number) => {
  const blows = [T_DROVE, T_TWELVE + 0.15, T_PILES, T_HOLD + 0.3, 23.5];
  let n = 0; for (const b of blows) n += smooth((t - b - (k % 3) * 0.05) / 0.12);
  return 1.7 - n * 0.28 - (k % 2) * 0.1;
};
/** the barge's position along its lane (z) */
export const bargeZ = (t: number) => -30 + (t - 14.2) * 2.2;
/** the analogy table: shake (m, x) and the paper cup's tip (0 upright .. 1 on its side) */
export const shakeAt = (t: number) => (t < T_BUMPY - 0.05 || t > T_PUSH ? 0 : 0.012 * Math.sin(t * 61) + 0.008 * Math.sin(t * 97 + 1));
export const cupTip = (t: number) => { const u = clamp01((t - T_TIPS + 0.1) / 0.35); return u * u; };
/** scaffold shown while the shaft is raised (shots 2, 5-8) */
export const scaffoldOn = (id: number) => id === 2 || (id >= 5 && id <= 8);
/** the capstans and their ropes (shots 5-8) */
export const capstansOn = (id: number) => id >= 5 && id <= 8;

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

const Y = D0, PT = PED_TOP;
export const C_HERO = CAPSTANS[HERO];
/** Montferrand by the lying shaft (shot 2) */
export const MONT2: [number, number] = [6.2, 4.6];
/** the strange part (shot 8): Montferrand and a foreman by the pedestal */
export const MONT8: [number, number] = [-0.9, 5.3], FORE8: [number, number] = [1.3, 5.0];
/** the push (shot 10): a sailor on the pedestal top, leaning on the shaft */
export const PUSHER: [number, number] = [-2.0, -1.0];

// shot 1 (hook): low on the square, the shaft already standing; punches on "stood", "nothing"
export const F_STOOD = fr(T_STOOD) - 3, F_NOTHING = fr(T_NOTHING) - 3;
const S1a = (f: number) => dolly([-20, Y + 2.5, 34], [0, Y + 13, 0], pushK(f, 0, 0.0007, 0, 30) * pushK(f, F_STOOD, 0, 0.003, 30) * pushK(f, F_NOTHING, 0, 0.0035, 25), { fov: 56, roll: 0.04 });
// shot 2: Montferrand with his plan by the lying stone; cut on "piece" to the length of it
export const F_PIECE = fr(T_PIECE) - 3;
const S2a = (f: number) => dolly([MONT2[0] + 1.2, Y + 2.0, MONT2[1] + 4.6], [MONT2[0], Y + 1.75, MONT2[1]], pushK(f, 228, 0.0018) * pushK(f, fr(T_PROUD) - 3, 0, 0.005, 30), { fov: 46, roll: -0.03 });
const S2b = (f: number) => dolly([33, Y + 1.6, 10], [13, Y + 3.6, 0], pushK(f, F_PIECE, 0.0014) * pushK(f, fr(T_EIGHT) - 3, 0, 0.004, 30), { fov: 50, roll: 0.03 });
// shot 3: the sea: the barge and its two steamships, the camera travelling with them
const S3a = (f: number) => { const z = bargeZ(f / FPS); return dolly([LANE_X + 14, SEA_Y + 11, z - 30], [LANE_X + 1, SEA_Y + 2, z + 22], pushK(f, 428, 0.0012), { fov: 50, roll: -0.03 }); };
// shot 4: the piles driven in where the pedestal will stand
const S4a = (f: number) => dolly([3.4, Y + 2.3, 7.6], [0, Y + 1.0, 0], pushK(f, 583, 0.0016) * pushK(f, fr(T_TWELVE) - 3, 0, 0.004, 30), { fov: 48, roll: 0.03 });
// shot 5: one capstan, soldiers and sailors at the bars; cut on "sixty" to the whole ring from high up
export const F_SIXTY = fr(T_SIXTY) - 3;
const [HX, HZ] = C_HERO;
const S5a = (f: number) => dolly([HX + 4.2, Y + 2.3, HZ + 5.4], [HX, Y + 1.1, HZ], pushK(f, 722, 0.0016) * pushK(f, fr(T_SAILORS) - 3, 0, 0.004, 30), { fov: 48, roll: -0.03 });
const S5b = (f: number) => dolly([-34, Y + 30, 40], [0, Y + 3, 2], pushK(f, F_SIXTY, 0.0012), { fov: 52, roll: 0.03 });
// shot 6: side on, the giant rises; a punch on "rose"
const S6a = (f: number) => dolly([10, Y + 7, 50], [5, Y + 13, 0], pushK(f, 961, 0.0012) * pushK(f, fr(T_ROSE) - 3, 0, 0.004, 30), { fov: 54, roll: 0.03 });
// shot 7: low, looking up: it stands up straight; a punch on "stood"
export const F_STOOD2 = fr(T_STOOD2) - 3;
const S7a = (f: number) => dolly([-5.5, Y + 1.8, 13], [0, Y + 12, 0], pushK(f, 1077, 0.0016) * pushK(f, F_STOOD2, 0, 0.006, 30), { fov: 60, roll: -0.04 });
// shot 8: the joint of shaft and pedestal: no bolts, no pins
const S8a = (f: number) => dolly([3.0, Y + 2.2, 14.0], [-0.2, Y + 2.7, 2.5], pushK(f, 1169, 0.0010) * pushK(f, fr(T_BOLTS) - 3, 0, 0.004, 30) * pushK(f, fr(T_THING) - 3, 0, 0.005, 30), { fov: 50, roll: 0.03 });
// shot 9 (golden): the analogy: the table on the bumpy train, the full mug and the empty cup
const [TX, TZ] = TABLE;
const S9a = (f: number) => dolly([TX + 0.2, Y + TABLE_H + 0.45, TZ + TABLE_DZ + 2.1], [TX + 0.06, Y + TABLE_H + 0.12, TZ + TABLE_DZ], pushK(f, 1296, 0.0008) * pushK(f, fr(T_TIPS) - 3, 0, 0.0025, 30), { fov: 44, roll: -0.03 });
// shot 10 (golden): a sailor tries to push the column over; a punch on "tonnes"
const S10a = (f: number) => dolly([-6.8, PT + 1.4, 5.8], [-1.7, PT + 1.6, -0.8], pushK(f, 1501, 0.0016) * pushK(f, fr(T_TONNES) - 3, 0, 0.006, 30), { fov: 48, roll: 0.03 });
// shot 11: two years later: the parade, the angel on top
const S11a = (f: number) => dolly([20, Y + 2.5, 33], [0, Y + 13, 0], pushK(f, 1620, 0.0014) * pushK(f, fr(T_ANGEL) - 3, 0, 0.004, 30), { fov: 56, roll: -0.03 });
// shot 12 (golden): today; slow push-in, a punch on "weight"
const S12a = (f: number) => dolly([-22, Y + 2.5, 33], [0, Y + 13, 0], pushK(f, 1722, 0.0007, 0, 30) * pushK(f, fr(T_WEIGHT2) - 3, 0, 0.004, 30), { fov: 56, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 228, s: S2a }, { f: F_PIECE, cut: true, s: S2b }],
  3: [{ f: 428, s: S3a }],
  4: [{ f: 583, s: S4a }],
  5: [{ f: 722, s: S5a }, { f: F_SIXTY, cut: true, s: S5b }],
  6: [{ f: 961, s: S6a }],
  7: [{ f: 1077, s: S7a }],
  8: [{ f: 1169, s: S8a }],
  9: [{ f: 1296, s: S9a }],
  10: [{ f: 1501, s: S10a }],
  11: [{ f: 1620, s: S11a }],
  12: [{ f: 1722, s: S12a }],
};

// impact kicks: [seconds, strength]: "stood", "groaned", "stood" (upright), "tips"
const KICKS: [number, number][] = [[T_STOOD - 2 / 30, 0.3], [T_GROANED - 2 / 30, 0.25], [T_STOOD2 - 2 / 30, 0.4], [T_TIPS - 2 / 30, 0.2]];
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
  { f: 228, cInf: 12, focus: at([MONT2[0], Y + 1.7, MONT2[1]]) },
  { f: F_PIECE, cInf: 0 },
  { f: 583, cInf: 11, focus: at([0, Y + 1.2, 0]) },
  { f: 722, cInf: 11, focus: at([HX, Y + 1.5, HZ]) },
  { f: F_SIXTY, cInf: 0 },
  { f: 1077, cInf: 5, focus: at([0, Y + 3, 4]) },
  { f: 1169, cInf: 12, focus: at([MONT8[0], Y + 1.7, MONT8[1]]) },
  { f: 1296, cInf: 14, focus: at([TX, Y + TABLE_H + 0.1, TZ + TABLE_DZ]) },
  { f: 1501, cInf: 10, focus: at([PUSHER[0], PT + 1.6, PUSHER[1]]) },
  { f: 1620, cInf: 0 },
  { f: 1722, cInf: 5, focus: at([0, Y + 3, 6]) },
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
  { a: 0, b: 228, kit: "lantern", pos: [-16.6, Y, 31.4], s: 3.0 },
  { a: 1620, b: 1722, kit: "banner-red", pos: [19.3, Y, 28.8], s: 3.2 },
  { a: 1722, b: TOTAL, kit: "lantern", pos: [-21.0, Y, 28.9], s: 3.0 },
];
