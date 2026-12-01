// Timeline of "The Houseboat Aerodrome": shots timed to words.json. The Potomac in our cartoon version: the river
// (y = WY) along x with wooded banks, the houseboat at the origin with its shed and the launching track on its roof,
// and the tandem-winged flying machine posed per frame (aeroAt). Far away on their own stand the hall of the
// Smithsonian (HALL), a street of houses for the newspapers (STX), the sand of Kitty Hawk (KHX) and a country road for
// the car-window analogy (ROADZ). The 1914 lake is a quiet stretch of the same river (LAKEX), the dock of the golden
// end another (DOCKX).
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2025;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** river level; the banks (north edge at -BANK_N, south edge at BANK_S); the bank top */
export const WY = 0, BANK_N = 70, BANK_S = 90, BANK_Y = 2.2;
/** the houseboat: hull half length / half width, deck level, the shed (half sizes) and its flat roof */
export const HULL_X = 15, HULL_Z = 7, DECK = 1.2, SHED_X0 = -13, SHED_X1 = 9, SHED_Z = 4, ROOF = 5.6;
/** the launching track on the roof: rails' top, from TR0 to the open end TR1 */
export const TRY = 6.4, TR0 = -11, TR1 = 12;
/** the machine on the track: its frame at AY, nose toward +x, resting at AX0 */
export const AX0 = -4, AY = TRY + 1.5;
/** the far sets */
export const HALL_Z = 3000, STX = 3000, KHX = -3000, ROADZ = -3000, LAKEX = 420, DOCKX = -420;
/** the dock of the golden end: its deck level and its front edge (the ship lies off it toward -z) */
export const DOCK_Y = 1.3, DOCK_Z = 9;

// story beats (seconds on the voice clock)
export const T_TOOK = 2.52, T_HOUSEBOAT = 3.08, T_RIVER = 4.6;
export const T_NINETEEN = 5.55, T_LANGLEY = 7.3, T_SMITHSONIAN = 8.25, T_FIFTY = 9.43, T_DOLLARS = 10.15, T_BUILD = 11.38;
export const T_BIG = 12.28, T_CATAPULT = 13.45, T_FLOATING = 14.46;
export const T_OCTOBER = 15.72, T_MANLY = 17.38, T_ABOARD = 18.07, T_DIVES = 19.4, T_WATER = 20.88;
export const T_BLAMES = 22.12, T_CATAPULT2 = 22.62, T_REBUILD = 23.57;
export const T_EIGHTH = 25.2, T_GUESTS = 26.05, T_CROWD = 26.4, T_TRY = 27.5;
export const T_THROWS = 28.82, T_FORWARD = 29.59, T_WINGS = 30.24, T_FOLD = 30.59, T_AIR = 31.56;
export const T_FLIPS = 32.76, T_OVER = 33.08, T_TRAPPED = 34.02, T_ICY = 35.02;
export const T_SEE = 36.03, T_STIFF = 37.49, T_LIGHT = 38.24, T_HOLD = 38.92, T_FAN = 39.56, T_WIND = 40.99, T_FOLDS = 41.29, T_FLAT = 41.76, T_LIFT = 42.62;
export const T_NEWSPAPERS = 43.8, T_LAUGHED = 44.3, T_MONEY = 45.02, T_STOPPED = 45.31;
export const T_NINE = 46.19, T_BICYCLE = 47.69, T_FLEW = 48.61, T_KITTY = 48.95;
export const T_1914 = 50.4, T_CURTISS = 52.02, T_ENGINE = 53.69, T_HOPPED = 54.4, T_LAKE = 55.0;
export const T_SMITH2 = 55.88, T_FIRST = 57.06, T_CAPABLE = 57.77, T_MAN = 58.83;
export const T_ORVILLE = 59.86, T_SENT = 60.56, T_FLYER = 61.3, T_LONDON = 61.85, T_HOME = 63.34, T_DIED = 64.08;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 157), mk(2, 157, 363), mk(3, 363, 466), mk(4, 466, 650), mk(5, 650, 747), mk(6, 747, 845),
  mk(7, 845, 966), mk(8, 966, 1078), mk(9, 1078, 1309), mk(10, 1309, 1384), mk(11, 1384, 1507), mk(12, 1507, 1668),
  mk(13, 1668, 1788), mk(14, 1788, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: October to December (6), out to the analogy road (9), to Kitty Hawk
 * (11), to the 1914 lake (12), the golden dock (14) */
export const XFADE: Record<number, number> = { 6: 10, 9: 10, 11: 10, 12: 10, 14: 12 };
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
/** the flying machine: frame centre (x, y), pitch (radians, nose up > 0), rear-wing fold 0..1, propeller angle */
export type Aero = { x: number; y: number; pitch: number; fold: number; prop: number; wreck: boolean };
/** a launch: start L, leaves the track at E; "dive" falls nose first to the water at S; "rear" rears up, folds, hangs,
 * flips over backwards from F and hits the water at S */
type Launch = { L: number; E: number; S: number; kind: "dive" | "rear"; F?: number; foldAt?: number };
const OCT_HOOK: Launch = { L: 2.4, E: 3.3, S: 4.5, kind: "dive" };
const OCT: Launch = { L: 18.45, E: 19.35, S: 20.75, kind: "dive" };
const DEC: Launch = { L: 28.75, E: 29.65, S: 33.15, kind: "rear", F: 32.62, foldAt: T_FOLD - 0.06 };
export const SPLASHES = [OCT_HOOK.S, OCT.S, DEC.S];
const restAero = (t: number): Aero => ({ x: AX0, y: AY, pitch: 0, fold: 0, prop: t * 7, wreck: false });
const launch = (l: Launch, t: number): Aero => {
  if (t < l.L) return restAero(t);
  const spin = t * 7 + Math.max(0, t - l.L) * 6;
  if (t < l.E) { const u = (t - l.L) / (l.E - l.L); return { x: AX0 + (TR1 - AX0) * u * u, y: AY, pitch: 0, fold: 0, prop: spin, wreck: false }; }
  if (l.kind === "dive") {
    if (t < l.S) {
      const s = (t - l.E) / (l.S - l.E);
      return { x: TR1 + 14 * (1 - (1 - s) * (1 - s)), y: AY + 0.8 * Math.sin(s * Math.PI * 0.6) - (AY - 0.7) * s * s, pitch: -0.75 * smooth(s * 1.2), fold: 0, prop: spin, wreck: false };
    }
    const k = smooth((t - l.S) / 1.2);
    return { x: TR1 + 14 + 0.6 * k, y: 0.7 - 0.5 * k, pitch: -0.75 + 0.3 * k, fold: 0.35 * k, prop: l.S * 13, wreck: true };
  }
  const F = l.F ?? l.S - 0.5, s1 = t - l.E;
  const fold = smooth((t - (l.foldAt ?? l.E)) / 0.45);
  const x = TR1 + 10 * (1 - Math.exp(-s1 / 0.6)), yUp = AY + 1.6 * smooth(s1 / 0.8) - 0.5 * clamp01((t - l.E - 1) / (F - l.E - 1));
  const pitch = 0.8 * smooth(s1 / 0.7) + 0.15 * clamp01((t - l.E - 1) / (F - l.E - 1));
  if (t < F) return { x, y: yUp, pitch, fold, prop: spin, wreck: false };
  if (t < l.S) {
    const k = (t - F) / (l.S - F);
    return { x: x - 3 * k, y: yUp + (0.4 - yUp) * k * k, pitch: pitch + (Math.PI - pitch) * smooth(k * 1.1), fold: 1, prop: spin, wreck: false };
  }
  const k = smooth((t - l.S) / 1.5), xs = TR1 + 10 * (1 - Math.exp(-(l.S - l.E) / 0.6)) - 3;
  return { x: xs + 0.4 * k, y: 0.4 - 0.15 * k, pitch: Math.PI - 0.08 * k, fold: 1, prop: l.S * 13, wreck: true };
};
/** the machine on the river per shot (null: not on the river in that shot) */
export const aeroAt = (id: number, t: number): Aero | null => {
  if (id === 1) return launch(OCT_HOOK, t);
  if (id === 3 || id === 5 || id === 6) return restAero(t);
  if (id === 4) return launch(OCT, t);
  if (id === 7 || id === 8) return launch(DEC, t);
  return null;
};
/** world position of the pilot's seat under the frame for a pose */
export const seatOf = (a: Aero): V3 => {
  const dx = 0.4, dy = -1.15, c = Math.cos(a.pitch), s = Math.sin(a.pitch);
  return [a.x + dx * c - dy * s, a.y + dx * s + dy * c, 0];
};
/** the 1914 machine on the lake: its height over the water (the hop) */
export const hopY = (t: number) => 1.5 * Math.sin(Math.PI * clamp01((t - T_HOPPED + 0.1) / 1.3));
/** the car of the analogy: x along the road */
export const carX = (t: number) => (t - 36) * 7;
/** the Flyer at Kitty Hawk: x, height */
export const flyX = (t: number) => KHX - 18 + (t - 46) * 5.5;
export const flyY = (t: number) => 0.3 + 1.3 * smooth((t - T_FLEW + 0.4) / 1.2);
/** the crate of the golden end: height over the dock (it is swung aboard), and the ship sailing off */
export const crateU = (t: number) => smooth((t - T_SENT + 0.2) / 1.4);
export const shipX = (t: number) => DOCKX - 4 - 1.2 * Math.max(0, t - T_LONDON - 0.3) ** 1.5;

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
const track = (sx: number, off: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  dolly([sx + off[0], off[1], off[2]], [sx + look[0], look[1], look[2]], k, rest);

/** where the people stand */
export const DESK: [number, number] = [0, HALL_Z - 1.4];
export const LANGLEY: [number, number] = [-1.5, HALL_Z - 0.4];
export const NEWSBOY: [number, number] = [STX - 0.6, 2.0];

// shot 1 (hook): the houseboat from across the water; the machine leaves the roof and dives into the river
const S1a = (f: number) => dolly([-17, 17, 44], [-2, 5.6, 0], pushK(f, 0, 0.0014), { fov: 46, roll: 0.03 });
const S1b = (f: number) => dolly([4, 15, 46], [18, 3.4, 0], pushK(f, 72, 0.0014) * pushK(f, fr(T_RIVER) - 4, 0, 0.004, 25), { fov: 46, roll: 0.03 });
// shot 2: the Smithsonian: Langley behind his desk with the army's money; punch on "fifty"
const S2a = (f: number) => dolly([2.2, 2.1, HALL_Z + 7.8], [-0.6, 1.35, HALL_Z - 1.4], pushK(f, 157, 0.0016) * pushK(f, fr(T_FIFTY) - 3, 0, 0.005, 30), { fov: 44, roll: -0.03 });
// shot 3: the houseboat three-quarter: the machine on the spring catapult on the roof; punch on "catapult"
const S3a = (f: number) => dolly([-30, 12, 26], [-2, 7.2, 0], pushK(f, 363, 0.0016) * pushK(f, fr(T_CATAPULT) - 3, 0, 0.005, 30), { fov: 46, roll: 0.03 });
// shot 4: October: Manly aboard; the launch, the dive nose first
const S4a = (f: number) => dolly([-6, 13, 38], [1, 7.0, 0], pushK(f, 466, 0.0016) * pushK(f, fr(T_MANLY) - 3, 0, 0.004, 30), { fov: 46, roll: -0.03 });
const S4b = (f: number) => dolly([10, 12, 44], [20, 3.6, 0], pushK(f, 560, 0.0014), { fov: 46, roll: -0.03 });
// shot 5: on the deck: Langley blames the catapult, the men rebuild; punch on "rebuild"
const S5a = (f: number) => dolly([5.5, DECK + 3.6, 14], [-0.2, DECK + 1.5, 5.6], pushK(f, 650, 0.0016) * pushK(f, fr(T_BLAMES) - 3, 0, 0.005, 30), { fov: 48, roll: 0.03 });
// shot 6: December: the guests crowd the deck, the machine waits on the roof; punch on "crowd"
const S6a = (f: number) => dolly([-8, 9, 24], [-2, 4.6, 2], pushK(f, 747, 0.0016) * pushK(f, fr(T_CROWD) - 3, 0, 0.004, 30), { fov: 50, roll: -0.03 });
// shot 7: the second launch, the camera running along with it; punch on "fold"
export const camX7 = (t: number) => AX0 + (TR1 + 8 - AX0) * smooth((t - 28.6) / 1.5);
const S7a = (f: number) => track(camX7(f / FPS), [-9, 13.5, 28], [3, 8.4, 0], pushK(f, 845, 0.0016) * pushK(f, fr(T_FOLD) - 3, 0, 0.006, 30), { fov: 46, roll: 0.04 });
// shot 8: low on the water: it flips over and falls; then close on Manly under the wreck (cut on "trapped")
export const F_TRAPPED = fr(T_TRAPPED) - 3;
const S8a = (f: number) => dolly([38, 4.0, 30], [20, 5.0, 0], pushK(f, 966, 0.0016), { fov: 48, roll: -0.03 });
const S8b = (f: number) => dolly([27, 1.8, 9.0], [20.4, 0.6, 0.8], pushK(f, F_TRAPPED, 0.0016) * pushK(f, fr(T_ICY) - 3, 0, 0.005, 25), { fov: 44, roll: 0.03 });
// shot 9: the analogy: a car on a country road, a hand holds a paper fan out of the window; punch on "folds"
const S9a = (f: number) => track(carX(f / FPS), [-0.4, 1.7, ROADZ + 8.8], [0.5, 1.6, ROADZ], pushK(f, 1078, 0.0016) * pushK(f, fr(T_FOLDS) - 3, 0, 0.006, 30), { fov: 44, roll: 0.03 });
// shot 10: the street: the newsboy waves the paper, the gentlemen laugh; punch on "laughed"
const S10a = (f: number) => dolly([STX + 3.0, 2.2, 11.5], [STX + 0.4, 1.4, 0.2], pushK(f, 1309, 0.0016) * pushK(f, fr(T_LAUGHED) - 3, 0, 0.006, 30), { fov: 46, roll: -0.03 });
// shot 11: Kitty Hawk: the Flyer lifts off the sand, a brother running beside; the camera runs with it
const S11a = (f: number) => track(flyX(f / FPS), [-0.5, 2.0, 20], [0.6, 1.9, 0], pushK(f, 1384, 0.0016) * pushK(f, fr(T_FLEW) - 3, 0, 0.004, 30), { fov: 50, roll: 0.03 });
// shot 12: 1914, the lake: the rebuilt machine on floats, Curtiss aboard; it hops; punch on "hopped"
const S12a = (f: number) => dolly([LAKEX - 12, 3.6, 30], [LAKEX + 1, 3.2, 0], pushK(f, 1507, 0.0016) * pushK(f, fr(T_HOPPED) - 3, 0, 0.005, 30), { fov: 46, roll: -0.03 });
// shot 13: the Smithsonian hall: the machine hangs under the ceiling, a ribbon goes on it; punch on "first"
const S13a = (f: number) => dolly([5.5, 2.0, HALL_Z + 16.5], [0, 4.6, HALL_Z + 2.5], pushK(f, 1668, 0.0016) * pushK(f, fr(T_FIRST) - 3, 0, 0.005, 30), { fov: 52, roll: 0.03 });
// shot 14 (golden): the dock at sunset: Orville watches the crate go aboard; the ship sails for London; punch on "home"
const S14a = (f: number) => dolly([DOCKX + 6.5, DOCK_Y + 2.4, DOCK_Z + 11.5], [DOCKX + 0.6, DOCK_Y + 1.9, DOCK_Z + 1.0], pushK(f, 1788, 0.0012) * pushK(f, fr(T_HOME) - 3, 0, 0.004, 25), { fov: 46, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 70, dur: 34, s: S1b }],
  2: [{ f: 157, s: S2a }],
  3: [{ f: 363, s: S3a }],
  4: [{ f: 466, s: S4a }, { f: 553, dur: 36, s: S4b }],
  5: [{ f: 650, s: S5a }],
  6: [{ f: 747, s: S6a }],
  7: [{ f: 845, s: S7a }],
  8: [{ f: 966, s: S8a }, { f: F_TRAPPED, cut: true, s: S8b }],
  9: [{ f: 1078, s: S9a }],
  10: [{ f: 1309, s: S10a }],
  11: [{ f: 1384, s: S11a }],
  12: [{ f: 1507, s: S12a }],
  13: [{ f: 1668, s: S13a }],
  14: [{ f: 1788, s: S14a }],
};

// impact kicks: [seconds, strength]: the three splashes, the laugh, the hop
const KICKS: [number, number][] = [[OCT_HOOK.S - 1 / 30, 0.3], [OCT.S - 1 / 30, 0.3], [DEC.S - 1 / 30, 0.4], [T_LAUGHED - 2 / 30, 0.15], [T_HOPPED - 2 / 30, 0.15]];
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
  { f: 157, cInf: 11, focus: at([LANGLEY[0], 1.75, LANGLEY[1]]) },
  { f: 363, cInf: 0 },
  { f: 650, cInf: 11, focus: at([-0.6, DECK + 1.75, 5.4]) },
  { f: 747, cInf: 0 },
  { f: F_TRAPPED, cInf: 14, focus: at([20.9, 0.7, 1.6]) },
  { f: 1078, cInf: 12, focus: (f) => [carX(f / FPS), 1.4, ROADZ] },
  { f: 1309, cInf: 11, focus: at([NEWSBOY[0], 1.7, NEWSBOY[1]]) },
  { f: 1384, cInf: 0 },
  { f: 1788, cInf: 5, focus: at([DOCKX + 1.6, DOCK_Y + 1.7, DOCK_Z + 3.2]) },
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
  { a: 650, b: 747, kit: "lantern", pos: [4.6, DECK, 10.4], s: 2.2 },
  { a: 1309, b: 1384, kit: "lantern", pos: [STX + 4.6, 0, 7.6], s: 2.8 },
];
