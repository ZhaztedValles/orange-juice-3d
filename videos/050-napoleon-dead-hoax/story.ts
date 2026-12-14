// Timeline of "A Fake Colonel Killed Napoleon for One Morning": shots timed to words.json.
// One world, four sets side by side along x. The middle: a stone quay along x at z = 0 (land for z < 0 with a row of
// houses, the sea or river for z > 0): Dover with the Ship Inn at its west end, the Thames in the middle, the quay of
// Leith at its east end. To the east (x > 160): the country, a dirt road along x at z = 0 through fields and hedges, a
// park pond (the analogy) and Napoleon's camp in France (tents and a flag). To the west (x < -160): a London street
// along x at z = 0 between two rows of houses, with the turnpike of the Marsh Gate at its west end, the Stock Exchange
// (a portico and the board of prices), the plotters' doorway and Lord Cochrane's house in Green Street.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2010;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the water surface, its bed, the far bank; the quay set spans x within +-QX */
export const WATER_Y = -1.2, BED_Y = -6, FAR_Z = 150, QX = 160;
/** the Ship Inn at Dover (house centre; its front faces +z at z = -11) and its door */
export const INN: V3 = [-40, 0, -15];
export const DOOR: V3 = [-40.3, 0, -10.2];
/** the fisherman's boat on the Thames, Leith quay */
export const BOAT: V3 = [8, WATER_Y, 13];
export const LEITH: V3 = [60, 0, -3];
/** the country road (along x at z = 0, half width) and the pond, Napoleon's camp */
export const ROAD_W = 3;
export const POND: V3 = [300, 0, -30];
export const POND_R = 6;
export const CAMP: V3 = [450, 0, -20];
/** London: the street (along x at z = 0, house fronts at z = +-7), the Marsh Gate, the Exchange, the plotters' door,
 *  Cochrane's house */
export const MARSH_X = -560, EXCH: V3 = [-330, 0, -7], PLOT: V3 = [-270, 0, -7], GREEN: V3 = [-230, 0, -7];

// story beats (seconds on the voice clock)
export const T_KILLED = 2.67, T_NAPOLEON = 2.94, T_ONLY = 3.65, T_MORNING = 4.3;
export const T_SOAKING = 6.09, T_SCARLET = 7.31, T_BANGED = 8.06, T_DOOR = 8.88, T_DOVER = 9.22;
export const T_COLONEL = 10.75, T_COSSACKS = 12.38, T_KILLED2 = 13.05, T_OVER = 14.45;
export const T_RACED = 15.38, T_COACH = 16.36, T_TIPPING = 17.5, T_GOLD = 18.82, T_COINS = 19.48;
export const T_EDGE = 20.66, T_SLIPPED = 21.71, T_CAB = 22.77, T_VANISHED = 23.11;
export const T_SECOND = 24.76, T_ROLLED = 25.38, T_OFFICERS = 26.93, T_COCKADES = 27.73, T_NOTES = 29.18, T_VICTORY = 29.73;
export const T_EXCHANGE = 31.14, T_JUMPED = 32.55, T_HIGHER = 33.2;
export const T_AFTERNOON = 34.2, T_CONFIRM = 35.25, T_CRASHED = 36.33, T_DOWN = 36.92;
export const T_SOLD = 38.05, T_FORTUNE = 38.39, T_TOP = 39.15;
export const T_YOU = 39.83, T_STONE = 41.21, T_POND = 42.25, T_PLOTTERS = 42.85, T_BOUGHT = 43.3, T_RIPPLES = 43.58, T_THREW = 44.36;
export const T_CAB2 = 45.33, T_STOP = 46.55, T_HOUSE = 47.27, T_HERO = 48.12, T_COCHRANE = 48.8, T_NOTHING = 50.2;
export const T_FISHERMAN = 51.69, T_THAMES = 52.62, T_PULLED = 53.02, T_UNIFORM = 53.98, T_PIECES = 55.17;
export const T_CHARLES = 56.86, T_CAUGHT = 58.15, T_BANKNOTES = 59.21, T_BACK = 60.2, T_PLOTTERS2 = 60.65;
export const T_NAPOLEON2 = 61.69, T_ALIVE = 62.42, T_TIME = 63.23;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 80, "golden"), mk(2, 80, 150), mk(3, 150, 298, "golden"), mk(4, 298, 455, "golden"), mk(5, 455, 609), mk(6, 609, 733),
  mk(7, 733, 916), mk(8, 916, 1015), mk(9, 1015, 1126), mk(10, 1126, 1192), mk(11, 1192, 1354), mk(12, 1354, 1540),
  mk(13, 1540, 1681), mk(14, 1681, 1843), mk(15, 1843, TOTAL, "golden"),
];
/** crossfades (frames): to Dover by night (3), to the road by day (5), to the pond (11), to Napoleon's evening (15) */
export const XFADE: Record<number, number> = { 3: 12, 5: 14, 11: 12, 15: 14 };
export const FLASH_AT = 80;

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
/** the colonel walks up from the quay steps to the inn door in shot 3 (x, z) */
export const colonelWalk = (t: number): [number, number] => {
  const u = smooth((t - 5.2) / 2.7);
  return [-36.2 + (DOOR[0] + 0.1 - -36.2) * u, -1.6 + (DOOR[2] - -1.6) * u];
};
/** the chaise on the country road (shot 5): racing toward -x (London) */
export const chaiseX5 = (t: number) => 330 - 9 * (t - 15.17);
/** the chaise at the Marsh Gate (shot 6): pulls up at x = MARSH_X + 6 */
export const chaiseX6 = (t: number) => MARSH_X + 8.2 + 7 * Math.max(0, 20.95 - t) ** 1.4;
/** the colonel walks in from the chaise (off the right edge), along the near side of the street, and steps round
 *  behind the cab's body (x, z); he is hidden behind it from T_CAB - 0.12 */
export const crossAt = (t: number): [number, number] => {
  const u = smooth((t - 21.05) / 1.25), v = smooth((t - 22.3) / 0.3);
  return [MARSH_X + 8.6 - 7.6 * u - 1.5 * v, 1.4 - 2.4 * v];
};
/** the hired cab: waits at MARSH_X - 1, pulls away toward -x after T_CAB */
export const cabX = (t: number) => MARSH_X - 1 - 4.5 * Math.max(0, t - (T_CAB - 0.1)) ** 1.6;
/** the officers' chaise through the City (shot 7), rolling toward +x */
export const chaiseX7 = (t: number) => -462 + 2.6 * (t - 24.4);
/** the price of the stock on the board, 0 (Saturday's price) .. 1 (the top) */
export const priceAt = (t: number) => {
  if (t < T_JUMPED - 1.2) return 0.08;
  if (t < T_CRASHED - 0.1) return 0.08 + 0.92 * smooth((t - (T_JUMPED - 1.2)) / 2.0);
  return 1 - 0.92 * smooth((t - (T_CRASHED - 0.1)) / 0.5);
};
/** the stone thrown into the pond (shot 11): 0..1 of its flight, splash at T_STONE + 0.45 */
export const T_SPLASH = T_STONE + 0.45;
/** the bundle hauled out of the Thames (shot 13): 0 under water .. 1 in the boat */
export const haulAt = (t: number) => smooth((t - (T_PULLED - 0.15)) / 0.8);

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

/** where the people stand */
export const COL_AT: V3 = [DOOR[0] + 0.1, 0, DOOR[2] + 0.2];
export const LANDLORD_AT: V3 = [DOOR[0] - 1.15, 0, DOOR[2] + 0.1];
export const NAP_AT: V3 = [CAMP[0], 0, CAMP[2]];
export const KID_AT: V3 = [POND[0] - 2.0, 0, POND[2] - 6.7];
export const GENT_AT: V3 = [POND[0] + 2.6, 0, POND[2] - 6.8];
export const TOY_AT: V3 = [POND[0] + 2.0, 0, POND[2] - 4.4];
export const PLOT_AT: V3 = [PLOT[0], 0, PLOT[2] + 0.9];
export const COCH_AT: V3 = [GREEN[0] + 0.4, 0, GREEN[2] + 0.5];
export const DRIVER_AT: V3 = [GREEN[0] - 1.8, 0, GREEN[2] + 4.2];
export const FISHER_AT: V3 = [BOAT[0], WATER_Y + 0.25, BOAT[2]];
export const BERENGER_AT: V3 = [LEITH[0], 0, LEITH[2]];

// shot 1 (hook, golden): the scarlet colonel close at the inn door, lantern light; punch on "killed"
const S1a = (f: number) => dolly([COL_AT[0] + 1.3, 1.62, COL_AT[2] + 3.9], [COL_AT[0], 1.5, COL_AT[2]], pushK(f, 0, 0.0018) * P(f, T_KILLED), { fov: 40, roll: 0.03 });
// shot 2: Napoleon in his camp in France, alive and puzzled; punch on "morning"
const S2a = (f: number) => dolly([NAP_AT[0] + 1.5, 1.6, NAP_AT[2] + 4.2], [NAP_AT[0], 1.45, NAP_AT[2]], pushK(f, 80, 0.0018) * P(f, T_MORNING), { fov: 40, roll: -0.03 });
// shot 3 (golden): from over the harbour: the soaked colonel walks up to the inn and bangs on the door
const S3a = (f: number) => dolly([-34.2, 2.6, 1.8], [-39.4, 1.7, -8.2], pushK(f, 150, 0.0012) * P(f, T_BANGED), { fov: 46, roll: 0.03 });
// shot 4 (golden): at the door: the landlord and the woken town hear the news; punch on "Cossacks", "over"
const S4a = (f: number) => dolly([COL_AT[0] + 2.6, 1.75, COL_AT[2] + 6.6], [COL_AT[0] - 0.4, 1.45, COL_AT[2]], pushK(f, 298, 0.0014) * P(f, T_COSSACKS) * P(f, T_OVER), { fov: 44, roll: -0.03 });
// shot 5: the chaise races along the country road; the lens runs beside it; punch on "gold"
const S5a = (f: number) => { const x = chaiseX5(f / FPS); return { pos: [x - 2.6, 2.4, 13.5] as V3, look: [x - 1.2, 1.5, 0] as V3, fov: 44, roll: 0.03 * (1 - 0.3 * (1 - P(f, T_GOLD))) }; };
// shot 6: the turnpike of the Marsh Gate: the chaise pulls up, the colonel slips into the cab, it is gone
const S6a = (f: number) => dolly([MARSH_X + 4.0, 2.4, 22], [MARSH_X + 2.0, 1.7, 0], pushK(f, 609, 0.0012) * P(f, T_SLIPPED) * P(f, T_VANISHED), { fov: 44, roll: -0.03 });
// shot 7: a London street: the officers' chaise rolls through the cheering crowd, notes flying; punch on "notes"
const S7a = (f: number) => { const x = chaiseX7(f / FPS) + 1.2; return dolly([x + 2.2, 2.0, 12], [x, 2.0, 0], pushK(f, 733, 0.001) * P(f, T_COCKADES) * P(f, T_NOTES), { fov: 46, roll: 0.03 }); };
// shot 8: the Stock Exchange: brokers before the portico and the board; the price climbs; punch on "jumped", "higher"
const S8a = (f: number) => dolly([EXCH[0] + 5.0, 2.0, EXCH[2] + 14], [EXCH[0] + 1.4, 2.6, EXCH[2] + 0.5], pushK(f, 916, 0.0014) * P(f, T_JUMPED) * P(f, T_HIGHER), { fov: 48, roll: -0.03 });
// shot 9: closer: the brokers wait, the price crashes; punch on "crashed"
const S9a = (f: number) => dolly([EXCH[0] - 0.6, 1.8, EXCH[2] + 12.5], [EXCH[0] + 2.2, 2.0, EXCH[2] + 2.0], pushK(f, 1015, 0.0016) * P(f, T_CONFIRM) * P(f, T_CRASHED), { fov: 44, roll: 0.03 });
// shot 10: the plotters in their doorway, a fat money bag; punch on "fortune"
const S10a = (f: number) => dolly([PLOT_AT[0] + 1.5, 1.6, PLOT_AT[2] + 4.4], [PLOT_AT[0], 1.4, PLOT_AT[2]], pushK(f, 1126, 0.002) * P(f, T_FORTUNE), { fov: 42, roll: -0.03 });
// shot 11: the analogy: a boy throws a stone into the park pond; the ripples rock a gentleman's toy boat
const S11a = (f: number) => dolly([POND[0] + 0.3, 2.8, POND[2] + 15.5], [POND[0] + 0.3, 0.7, POND[2] - 2.5], pushK(f, 1192, 0.0008) * P(f, T_STONE), { fov: 46, roll: 0.03 });
// shot 12: Green Street: the cab driver points at the house; Lord Cochrane at his door shakes his head
const S12a = (f: number) => dolly([GREEN[0] - 1.2, 2.2, GREEN[2] + 15], [GREEN[0] - 2.6, 1.5, GREEN[2] + 1.0], pushK(f, 1354, 0.0012) * P(f, T_HOUSE), { fov: 50, roll: -0.03 });
const S12b = (f: number) => dolly([COCH_AT[0] + 1.2, 1.62, COCH_AT[2] + 4.2], [COCH_AT[0], 1.5, COCH_AT[2]], pushK(f, fr(T_HERO) - 6, 0.0018) * P(f, T_NOTHING), { fov: 40, roll: 0.03 });
// shot 13: the Thames: a fisherman dredging from his boat hauls up the bundle; punch on "uniform", "pieces"
const S13a = (f: number) => dolly([BOAT[0] - 3.2, 2.2, BOAT[2] - 9.5], [BOAT[0], 0.4, BOAT[2]], pushK(f, 1540, 0.0016) * P(f, T_UNIFORM) * P(f, T_PIECES), { fov: 42, roll: 0.03 });
// shot 14: the quay at Leith: the officer collars de Berenger, banknotes fly from his case; punch on "caught"
const S14a = (f: number) => dolly([LEITH[0] - 1.6, 1.7, LEITH[2] + 6.6], [LEITH[0] + 0.5, 1.45, LEITH[2]], pushK(f, 1681, 0.0016) * P(f, T_CAUGHT) * P(f, T_BANKNOTES), { fov: 42, roll: -0.03 });
// shot 15 (end, golden): Napoleon's camp at evening, the emperor laughing; punch on "alive"
const S15a = (f: number) => dolly([NAP_AT[0] - 0.2, 1.8, NAP_AT[2] + 7.0], [NAP_AT[0] - 0.6, 1.4, NAP_AT[2] - 0.6], pushK(f, 1843, 0.0016) * P(f, T_ALIVE), { fov: 44, roll: 0.03 });

export const F_COCH = fr(T_HERO) - 6;
export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 80, s: S2a }],
  3: [{ f: 150, s: S3a }],
  4: [{ f: 298, s: S4a }],
  5: [{ f: 455, s: S5a }],
  6: [{ f: 609, s: S6a }],
  7: [{ f: 733, s: S7a }],
  8: [{ f: 916, s: S8a }],
  9: [{ f: 1015, s: S9a }],
  10: [{ f: 1126, s: S10a }],
  11: [{ f: 1192, s: S11a }],
  12: [{ f: 1354, s: S12a }, { f: F_COCH, cut: true, s: S12b }],
  13: [{ f: 1540, s: S13a }],
  14: [{ f: 1681, s: S14a }],
  15: [{ f: 1843, s: S15a }],
};

// impact kicks: [seconds, strength]: the bang on the door, the gold coins, the crash of prices, the stone's splash,
// the bundle out of the water, the arrest
const KICKS: [number, number][] = [
  [T_BANGED - 2 / 30, 0.1], [T_GOLD - 2 / 30, 0.06], [T_CRASHED - 2 / 30, 0.16], [T_SPLASH - 2 / 30, 0.06], [T_PULLED - 2 / 30, 0.08],
  [T_CAUGHT - 2 / 30, 0.12],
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
const eyes = (p: V3, y = 1.5): V3 => [p[0], y, p[2]];
export const DOF: Dof[] = [
  { f: 0, cInf: 15, focus: at(eyes(COL_AT)) },
  { f: 80, cInf: 13, focus: at(eyes(NAP_AT, 1.45)) },
  { f: 150, cInf: 0 },
  { f: 298, cInf: 11, focus: at(eyes(COL_AT)) },
  { f: 455, cInf: 0 },
  { f: 733, cInf: 0 },
  { f: 916, cInf: 0 },
  { f: 1015, cInf: 10, focus: at([EXCH[0] - 0.6, 1.5, EXCH[2] + 3.4]) },
  { f: 1126, cInf: 13, focus: at(eyes(PLOT_AT)) },
  { f: 1192, cInf: 7, focus: at([POND[0], 0.4, POND[2]]) },
  { f: 1354, cInf: 0 },
  { f: F_COCH, cInf: 13, focus: at(eyes(COCH_AT)) },
  { f: 1540, cInf: 10, focus: at([BOAT[0], 0.4, BOAT[2]]) },
  { f: 1681, cInf: 12, focus: at(eyes(BERENGER_AT)) },
  { f: 1843, cInf: 5, focus: at(eyes(NAP_AT, 1.45)) },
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
  { a: 298, b: 455, kit: "lantern", pos: [COL_AT[0] + 3.4, 0, COL_AT[2] + 3.2], s: 0.6, yaw: 0.3 },
  { a: 1126, b: 1192, kit: "lantern", pos: [PLOT_AT[0] + 1.7, 0, PLOT_AT[2] + 1.6], s: 0.55, yaw: -0.3 },
  { a: 1681, b: 1843, kit: "lantern", pos: [LEITH[0] - 3.0, 0, LEITH[2] + 2.6], s: 0.6, yaw: 0.2 },
];
