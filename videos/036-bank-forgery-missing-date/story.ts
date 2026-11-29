// Timeline of "Four Men Robbed the Bank of England With a Pen": shots timed to words.json. London, 1873 (our cartoon
// version), built as five sets far apart in one world: the street (a cobbled street along x with the grand bank on its
// north side, its front at z = BANK_Z, and a second, smaller bank and a merchant firm on the south side), the banking
// hall with its long counter (HALL), the forgers' rented room (ROOM), the quay at Havana by the sea (QUAY, west, golden
// light) and the prison cell (CELL). Camera grammar of the bridge template: slow push-ins, smootherstep glides of
// 18-40 f, hard cuts on big reframes, flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2010;
export const D0 = 6.0; // ground level (m)
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the street: the bank's front (portico) faces +z at BANK_Z; the south row's fronts at SOUTH_Z face -z */
export const BANK_Z = -10, SOUTH_Z = 11;
/** the second bank (south side, where Noyes is arrested) and the merchant firm's door (south side) */
export const BANK2_X = -42, FIRM_X = 30;
/** the banking hall: centre of the room; the counter's front edge is at z = HALL[1] + CTR_Z */
export const HALL: [number, number] = [300, 0];
export const CTR_Z = -1.8, CTR_H = 0.95;
/** the forgers' room, the prison cell (bars at CELL[1] + 3), the quay's edge (the sea lies west of it) */
export const ROOM: [number, number] = [0, 300];
export const CELL: [number, number] = [0, -300];
export const SEA_Y = D0 - 1.0, SEA_X1 = -300;

// story beats (seconds on the voice clock)
export const T_TOOK = 2.52, T_BANK = 4.15, T_LOST = 5.35, T_MISSING = 6.38, T_DATE = 6.70;
export const T_LEADER = 7.67, T_CHARMER = 8.49, T_AUSTIN = 9.21, T_OPENED = 10.32, T_BUSINESS = 11.47, T_WARREN = 12.75;
export const T_MONTHS = 13.80, T_REAL = 14.65, T_BILLS = 14.93, T_PAPER = 16.15, T_FAMOUS = 17.19, T_LATER = 18.35;
export const T_TRUSTED = 19.40, T_EVERY = 20.18;
export const T_MOVED = 22.07, T_BIRMINGHAM = 22.50, T_POST = 25.04, T_EVERY2 = 25.73, T_FAKE = 26.46;
export const T_BROTHER = 27.75, T_GEORGE = 28.06, T_MAC = 29.18, T_FORGED = 29.69, T_FINEST = 30.61, T_LONDON = 31.45;
export const T_EDWIN = 32.23, T_TURNED = 32.95, T_GOLD = 33.77;
export const T_SIX = 34.79, T_PAID = 35.73, T_HUNDRED = 36.15, T_NOBODY = 37.77, T_SUSPECTED = 38.12;
export const T_TWO = 39.64, T_ARRIVED = 40.40, T_BOTH = 41.42, T_DATE2 = 42.02, T_BLANK = 42.85;
export const T_SENT = 44.12, T_FIRM = 44.69, T_FILL = 45.11, T_FIRM2 = 45.88, T_NEVER = 46.52, T_BEFORE = 47.20;
export const T_NEXT = 48.25, T_NOYES = 48.73, T_ANOTHER = 49.60, T_MONEY = 50.65, T_ARRESTED = 51.50, T_SPOT = 52.12;
export const T_GEORGE2 = 53.40, T_EDINBURGH = 54.31, T_MAC2 = 55.05, T_NEWYORK = 55.75, T_AUSTIN2 = 56.52, T_HAVANA = 57.67;
export const T_ALL = 58.64, T_LIFE = 59.33, T_PRISON = 59.73;
export const T_COPIED = 60.80, T_SIGNATURES = 61.66, T_PERFECTLY = 62.73, T_FORGOT = 63.70, T_WRITE = 64.20, T_DATE3 = 64.53;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 222), mk(2, 222, 307), mk(3, 307, 636), mk(4, 636, 822), mk(5, 822, 964), mk(6, 964, 1032),
  mk(7, 1032, 1176), mk(8, 1176, 1306), mk(9, 1306, 1442), mk(10, 1442, 1596), mk(11, 1596, 1688),
  mk(12, 1688, 1755, "golden"), mk(13, 1755, 1812), mk(14, 1812, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: into the street with the post (4), the forgers' room (5), Havana (12),
 * the prison (13), the payoff (14) */
export const XFADE: Record<number, number> = { 4: 10, 5: 10, 12: 10, 13: 10, 14: 10 };
export const FLASH_AT = 222;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story physics ----------------
/** the four walking out of the bank in the hook: their x, z at time t (k = 0..3) */
export const hookPos = (k: number, t: number): [number, number] => [-3.6 + k * 1.9 + 0.25 * Math.sin(k * 2.1), BANK_Z + 4.0 + t * 0.5 + (k % 2) * 0.7];
/** the postman walking along the street toward the bank's door (shot 4) */
export const postX = (t: number) => 15 - Math.min(t - 21.0, 4.0) * 1.15 - Math.max(0, t - 25.0) * 0.25;
/** the bank's messenger walking to the firm (shot 9) */
export const messX = (t: number) => FIRM_X - 12 + (t - 43.6) * 1.2;
/** Noyes walking to the second bank's door (shot 10): stops at the door before "arrested" */
export const noyesX = (t: number) => BANK2_X + 9.5 - 1.3 * Math.min(t - 48.0, 3.3);
/** money bags stacked on the counter in shot 7: how many by time t */
export const bagsAt = (t: number) => Math.max(0, Math.min(9, Math.floor((t - 34.6) / 0.42)));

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
const [HX, HZ] = HALL, [RX, RZ] = ROOM, [CX, CZ] = CELL;
/** where people stand: Austin at the counter, the clerk behind it, the forgers, the firm's partner, the arrests */
export const AT_CTR: [number, number] = [HX - 0.6, HZ + CTR_Z + 1.05], CLERK: [number, number] = [HX - 0.4, HZ + CTR_Z - 1.0];
export const GEO_R: [number, number] = [RX - 0.85, RZ - 2.2], MAC_R: [number, number] = [RX + 0.95, RZ - 2.15];
export const PARTNER: [number, number] = [FIRM_X, SOUTH_Z - 1.4];
export const EDIN: [number, number] = [58, 3.5], NY: [number, number] = [-70, -3.0];
export const QUAY: [number, number] = [SEA_X1 + 4.5, 2.0];

// shot 1 (hook): low on the street: the four come down the bank's steps with their bags; punches on "lost" and "date"
const S1a = (f: number) => dolly([3.2, Y + 1.5, 5.5], [0, Y + 2.3, BANK_Z + 4], pushK(f, 0, 0.0009) * pushK(f, fr(T_LOST) - 3, 0, 0.003, 30) * pushK(f, fr(T_DATE) - 3, 0, 0.004, 25), { fov: 54, roll: 0.04 });
// shot 2: Austin Bidwell, close, on the street in front of the bank
const S2a = (f: number) => dolly([1.6, Y + 1.75, BANK_Z + 9.4], [0.3, Y + 1.55, BANK_Z + 5.6], pushK(f, 222, 0.0018) * pushK(f, fr(T_CHARMER) - 3, 0, 0.005, 30), { fov: 46, roll: -0.03 });
// shot 3: the banking hall: Austin at the counter, the clerk behind it; cut on "paper" to the bill in the clerk's hands
export const F_PAPER = fr(T_PAPER) - 3;
const S3a = (f: number) => dolly([HX + 3.2, Y + 2.0, HZ + 4.6], [HX - 0.5, Y + 1.45, HZ + CTR_Z], pushK(f, 307, 0.0012) * pushK(f, fr(T_WARREN) - 3, 0, 0.004, 30), { fov: 48, roll: 0.03 });
const S3b = (f: number) => dolly([HX + 1.6, Y + 1.75, HZ + 1.2], [HX - 0.3, Y + 1.5, HZ + CTR_Z - 0.8], pushK(f, F_PAPER, 0.0016) * pushK(f, fr(T_TRUSTED) - 3, 0, 0.005, 30), { fov: 46, roll: -0.03 });
// shot 4: the street: the postman brings the letters sent by post to the bank; a punch on "fake"
const S4a = (f: number) => dolly([20, Y + 1.9, 0.5], [8, Y + 1.9, BANK_Z + 4.5], pushK(f, 636, 0.0012) * pushK(f, fr(T_FAKE) - 3, 0, 0.006, 30), { fov: 50, roll: 0.03 });
// shot 5: the forgers' room: George and Macdonnell at the table with pens and ink
const S5a = (f: number) => dolly([RX + 0.9, Y + 1.8, RZ + 3.3], [RX + 0.05, Y + 1.3, RZ - 2.0], pushK(f, 822, 0.0014) * pushK(f, fr(T_FORGED) - 3, 0, 0.004, 30), { fov: 54, roll: -0.03 });
// shot 6: Edwin Noyes on the street with the bags of gold
const S6a = (f: number) => dolly([-12.4, Y + 1.7, 7.2], [-15, Y + 1.5, 3.2], pushK(f, 964, 0.0018) * pushK(f, fr(T_GOLD) - 3, 0, 0.006, 30), { fov: 46, roll: 0.03 });
// shot 7: the whole hall: the clerks pay out bag after bag
const S7a = (f: number) => dolly([HX + 3.4, Y + 2.3, HZ + 3.6], [HX - 0.6, Y + 1.3, HZ + CTR_Z - 0.8], pushK(f, 1032, 0.0012) * pushK(f, fr(T_NOBODY) - 3, 0, 0.004, 30), { fov: 54, roll: -0.03 });
// shot 8: the clerk with the two new bills: the date is blank; punch on "blank"
const S8a = (f: number) => dolly([HX + 0.9, Y + 1.7, HZ + 1.2], [HX - 0.4, Y + 1.55, HZ + CTR_Z - 0.9], pushK(f, 1176, 0.0016) * pushK(f, fr(T_BOTH) - 3, 0, 0.004, 30) * pushK(f, fr(T_BLANK) - 3, 0, 0.007, 30), { fov: 46, roll: 0.03 });
// shot 9: the messenger takes them to the firm; cut on "and the firm" to the partner at his door: never seen them
export const F_FIRM2 = fr(T_FIRM2) - 3;
const S9a = (f: number) => dolly([FIRM_X - 3, Y + 2.0, -3.5], [FIRM_X - 10, Y + 1.5, 4.0], pushK(f, 1306, 0.0012), { fov: 52, roll: -0.03 });
const S9b = (f: number) => dolly([FIRM_X - 1.3, Y + 1.8, SOUTH_Z - 5.4], [FIRM_X, Y + 1.6, SOUTH_Z - 1.4], pushK(f, F_FIRM2, 0.0018) * pushK(f, fr(T_NEVER) - 3, 0, 0.007, 30), { fov: 46, roll: 0.04 });
// shot 10: Noyes walks into the second bank: the police are waiting; punch on "arrested"
const S10a = (f: number) => dolly([BANK2_X + 8.5, Y + 1.8, 0.5], [BANK2_X + 4, Y + 1.5, SOUTH_Z - 4.7], pushK(f, 1442, 0.0012) * pushK(f, fr(T_ARRESTED) - 3, 0, 0.007, 30), { fov: 50, roll: 0.03 });
// shot 11: Edinburgh: George and a constable; cut on "Macdonnell" to New York
export const F_MAC2 = fr(T_MAC2) - 3;
const S11a = (f: number) => dolly([EDIN[0] + 2.0, Y + 1.8, EDIN[1] + 4.4], [EDIN[0] + 0.6, Y + 1.5, EDIN[1]], pushK(f, 1596, 0.0018), { fov: 48, roll: -0.03 });
const S11b = (f: number) => dolly([NY[0] - 2.0, Y + 1.8, NY[1] + 4.4], [NY[0] - 0.6, Y + 1.5, NY[1]], pushK(f, F_MAC2, 0.0018), { fov: 48, roll: 0.03 });
// shot 12 (golden): Havana: Austin caught on the quay, a steamer behind
const S12a = (f: number) => dolly([QUAY[0] + 4.2, Y + 2.0, QUAY[1] + 5.2], [QUAY[0] - 0.2, Y + 2.2, QUAY[1] - 0.6], pushK(f, 1688, 0.0018), { fov: 54, roll: -0.03 });
// shot 13: the four behind bars
const S13a = (f: number) => dolly([CX + 0.6, Y + 1.7, CZ + 6.6], [CX, Y + 1.45, CZ - 1.4], pushK(f, 1755, 0.0016) * pushK(f, fr(T_LIFE) - 3, 0, 0.005, 30), { fov: 58, roll: 0.03 });
// shot 14 (golden): the bank in the evening: the perfect bill and the empty date; punch on "date"
const S14a = (f: number) => dolly([-3.6, Y + 1.6, 7.0], [0.3, Y + 3.4, BANK_Z + 5], pushK(f, 1812, 0.0009) * pushK(f, fr(T_FORGOT) - 3, 0, 0.003, 30) * pushK(f, fr(T_DATE3) - 3, 0, 0.005, 25), { fov: 54, roll: -0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 222, s: S2a }],
  3: [{ f: 307, s: S3a }, { f: F_PAPER, cut: true, s: S3b }],
  4: [{ f: 636, s: S4a }],
  5: [{ f: 822, s: S5a }],
  6: [{ f: 964, s: S6a }],
  7: [{ f: 1032, s: S7a }],
  8: [{ f: 1176, s: S8a }],
  9: [{ f: 1306, s: S9a }, { f: F_FIRM2, cut: true, s: S9b }],
  10: [{ f: 1442, s: S10a }],
  11: [{ f: 1596, s: S11a }, { f: F_MAC2, cut: true, s: S11b }],
  12: [{ f: 1688, s: S12a }],
  13: [{ f: 1755, s: S13a }],
  14: [{ f: 1812, s: S14a }],
};

// impact kicks: [seconds, strength]: "date", "fake", "blank", "never", "arrested", "date" (payoff)
const KICKS: [number, number][] = [[T_DATE - 2 / 30, 0.3], [T_FAKE - 2 / 30, 0.25], [T_BLANK - 2 / 30, 0.3], [T_NEVER - 2 / 30, 0.25], [T_ARRESTED - 2 / 30, 0.35], [T_DATE3 - 2 / 30, 0.3]];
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
  { f: 222, cInf: 14, focus: at([0.3, Y + 1.8, BANK_Z + 5.6]) },
  { f: 307, cInf: 11, focus: at([AT_CTR[0], Y + 1.7, AT_CTR[1]]) },
  { f: F_PAPER, cInf: 13, focus: at([CLERK[0], Y + 1.7, CLERK[1]]) },
  { f: 636, cInf: 0 },
  { f: 822, cInf: 12, focus: at([RX, Y + 1.7, RZ - 2.2]) },
  { f: 964, cInf: 13, focus: at([-15, Y + 1.7, 3.2]) },
  { f: 1032, cInf: 0 },
  { f: 1176, cInf: 14, focus: at([CLERK[0], Y + 1.7, CLERK[1]]) },
  { f: 1306, cInf: 0 },
  { f: F_FIRM2, cInf: 13, focus: at([PARTNER[0], Y + 1.7, PARTNER[1]]) },
  { f: 1442, cInf: 0 },
  { f: 1596, cInf: 12, focus: at([EDIN[0], Y + 1.7, EDIN[1]]) },
  { f: F_MAC2, cInf: 12, focus: at([NY[0], Y + 1.7, NY[1]]) },
  { f: 1688, cInf: 5, focus: at([QUAY[0], Y + 1.7, QUAY[1]]) },
  { f: 1755, cInf: 10, focus: at([CX, Y + 1.7, CZ - 1.4]) },
  { f: 1812, cInf: 0 },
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
  { a: 0, b: 222, kit: "lantern", pos: [3.0, Y, 0.2], s: 3.0 },
  { a: 1812, b: TOTAL, kit: "lantern", pos: [-3.1, Y, 2.0], s: 3.0 },
];
