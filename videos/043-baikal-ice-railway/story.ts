// Timeline of "Russia Laid a Railway Across a Frozen Lake, and Horses Pulled the Trains": shots timed to words.json.
// One place: Lake Baikal in February 1904 (our cartoon version). The shore is the line x = 0: snowy land for x < 0 with
// Baikal station, the frozen lake for x > 0 (both at y = D0, abutting). The railway runs along z = 0: on the land coming
// in from the west, and from shot 5 on also out across the ice toward the east (+x). The icebreaker ferry sits frozen in the
// ice south of the line, warm huts stand along the ice line, the analogy's trampoline stands in a yard behind the
// station and the Japanese print hangs in a paper-walled room far off the set. Camera grammar of the bridge
// template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes, flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 1950;
export const D0 = 6.0; // ice and ground level (m)
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** rail top (the ties sit on the ground / ice, the rails on the ties) */
export const RAIL_Y = D0 + 0.2;
/** where the land rails end before the ice line exists (the buffer stop), and the end of the first ice section (shot 5) */
export const STOP_X = -2.0, LAY_X = 48;
/** the frozen ferry (centre of its hull), the huts on the ice line, the trampoline yard, the print room */
export const FERRY: [number, number] = [62, -46];
export const HUT_Z = 8.5, HUTS = [210, 520, 830, 1140, 1450, 1760];
export const TRAMP: [number, number] = [-70, -34];
export const PRINT: [number, number] = [-420, -260];

// story beats (seconds on the voice clock)
export const T_NINETEEN = 0.64, T_RUSSIA = 1.76, T_FROZEN = 3.26, T_LAKE = 3.70, T_TRAINS = 4.55, T_PULLED = 5.10, T_HORSES = 5.53;
export const T_WAR = 6.49, T_JAPAN = 6.88, T_BEGUN = 7.60, T_RAILWAY = 8.82, T_STOPS = 9.75, T_DEAD = 10.14, T_BAIKAL = 11.10;
export const T_EVERY = 11.96, T_GUN = 13.00, T_ACROSS = 13.59, T_ICE = 14.69, T_THICK = 15.32, T_FERRY = 16.54, T_BREAK = 17.00;
export const T_PRINCE = 18.07, T_KHILKOV = 18.65, T_RUNS = 19.60, T_AMERICAN = 21.48, T_SIMPLE = 22.56, T_WORKMAN = 22.93;
export const T_RAILS = 23.84, T_LAID = 24.27, T_ICE2 = 25.10;
export const T_CREWS = 26.27, T_HUTS = 27.25, T_MEN = 28.73, T_MARCH = 29.07, T_HOT = 29.98, T_TEA = 30.23;
export const T_FIRST = 31.29, T_WAGONS = 31.62, T_ROLL = 32.06, T_NO = 33.62, T_ENGINE = 33.86, T_FRONT = 34.41;
export const T_HORSES2 = 35.21, T_CARS = 35.95, T_ONE = 36.65, T_ENGINES = 37.84, T_PIECES = 38.77;
export const T_YOUSEE = 39.71, T_TRAMPOLINE = 41.52, T_SPREAD = 42.61, T_BENDS = 43.84, T_PUT = 44.40, T_TONS = 44.86, T_WHEELS = 46.06, T_TEARS = 46.70;
export const T_WEEKS = 48.36, T_LONGEST = 49.15, T_EARTH = 50.25, T_HORSE = 50.95, T_POWER = 51.23;
export const T_JAPAN2 = 52.12, T_PRINTS = 53.17, T_RUSSIAN = 53.86, T_TRAIN = 54.25, T_SINKING = 54.69, T_ICE3 = 55.40;
export const T_PRINCE2 = 56.42, T_AMERICAN2 = 57.88, T_OWN = 59.51, T_RAILWAY2 = 59.80, T_SPEED = 60.75, T_HORSE2 = 61.15;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 189), mk(2, 189, 357), mk(3, 357, 534), mk(4, 534, 706), mk(5, 706, 785), mk(6, 785, 927), mk(7, 927, 1053),
  mk(8, 1053, 1189), mk(9, 1189, 1437, "golden"), mk(10, 1437, 1554), mk(11, 1554, 1683), mk(12, 1683, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: the analogy (9) and back (10), the print (11) and back (12) */
export const XFADE: Record<number, number> = { 9: 10, 10: 10, 11: 10, 12: 10 };
export const FLASH_AT = 189;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story physics ----------------
/** a horse team walks at about 1.6 m/s */
export const WALK = 1.6;
/** the x of a horse-drawn wagon's centre per shot (the horses walk ahead of it) */
export const wagonX = (id: number, t: number) => {
  if (id === 1) return 140 + (t - 0) * WALK;
  if (id === 7) return -8 + Math.max(0, t - 30.6) * WALK * 1.1; // the first wagon rolls out from the station onto the lake
  if (id === 8) return 300 + (t - 35.1) * WALK;
  if (id === 12) return 640 + (t - 56.1) * WALK;
  return 0;
};
/** the far wagons of the aerial (shot 10), one horse team each, 130 m apart */
export const N_FAR = 6;
export const farX = (k: number, t: number) => 250 + k * 130 + (t - 48) * WALK;
/** the sledge with the engine in pieces (shot 8, after "engines") */
export const sledX = (t: number) => 380 + (t - 37.7) * WALK;
/** the horses' distance ahead of the wagon centre */
export const HORSE_DX = 10.4;
/** the train in shot 2 rolls in to the buffer stop and stops dead: the locomotive's x (its smokebox front at +4.6, pilot +5.9) */
export const LOCO_STOP = STOP_X - 6.4;
export const locoX = (t: number) => {
  const T1 = T_DEAD - 0.08;
  if (t >= T1) return LOCO_STOP;
  const d = T1 - t;
  return LOCO_STOP - 5.5 * d - 0.6 * d * d;
};
/** the walking step phase of a horse at time t */
export const gait = (t: number) => (t * 1.25) % 1;
/** the trampoline mat dip (m) and the weight cart's run onto it (shot 9) */
export const cartU = (t: number) => clamp01((t - T_PUT + 0.1) / 1.4);
export const torn = (t: number) => t >= T_TEARS - 0.07;
export const kidY = (t: number) => (t < T_PUT - 0.2 ? Math.abs(Math.sin((t - T_YOUSEE) * 3.0)) * 0.55 : 0);
export const matDip = (t: number) => {
  if (torn(t)) return 0.05;
  const kid = t < T_PUT - 0.2 ? 0.22 * (1 - Math.min(1, kidY(t) / 0.2)) : 0.0;
  const load = smooth((cartU(t) - 0.55) / 0.45) * 0.55 + 0.12 * smooth((t - T_WHEELS) / 0.5);
  return Math.max(kid, load);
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
const runKeys = (keys: Key[], f: number) => {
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
const track = (x: number, pos: V3, look: V3, k: number, rest: Partial<Cam> = {}) =>
  dolly([x + pos[0], pos[1], pos[2]], [x + look[0], look[1], look[2]], k, rest);

const Y = D0;
/** Khilkov on the shore (shot 4) and the rail gang on the ice (shot 5) */
export const KHIL: [number, number] = [-7, -7.5];
// shot 1 (hook): tracking beside a horse-drawn wagon out on the ice; punches on "frozen" and "horses"
const S1a = (f: number) => track(wagonX(1, f / FPS), [HORSE_DX + 0.4, Y + 1.5, -10], [HORSE_DX - 0.4, Y + 1.2, 0], pushK(f, 0, 0.0010) * pushK(f, fr(T_FROZEN) - 3, 0, 0.003, 30) * pushK(f, fr(T_HORSES) - 3, 0, 0.004, 25), { fov: 52, roll: 0.04 });
// shot 2: from the ice, the train rolls in at Baikal station and stops dead at the buffer stop by the shore
const S2a = (f: number) => dolly([24, Y + 2.4, -13], [-6, Y + 2.6, 1], pushK(f, 189, 0.0012) * pushK(f, fr(T_DEAD) - 3, 0, 0.005, 30), { fov: 54, roll: -0.03 });
// shot 3: the soldiers on the shore look out at the ferry frozen in the ice; a glide toward it on "ice"
export const F_ICE = fr(T_ICE) - 3;
const [FX, FZ] = FERRY;
const S3a = (f: number) => dolly([-22, Y + 2.6, -18], [20, Y + 2.2, -40], pushK(f, 357, 0.0012) * pushK(f, fr(T_GUN) - 3, 0, 0.003, 30), { fov: 54, roll: 0.03 });
const S3b = (f: number) => dolly([2, Y + 3.0, -12], [FX - 22, Y + 5.0, FZ + 2], pushK(f, F_ICE, 0.0014) * pushK(f, fr(T_THICK) - 3, 0, 0.004, 30) * pushK(f, fr(T_BREAK) - 3, 0, 0.005, 25), { fov: 50, roll: 0.03 });
// shot 4: Prince Khilkov on the shore, a close medium shot; his memory of America grows beside him
const [KX, KZ] = KHIL;
const S4a = (f: number) => dolly([KX + 1.6, Y + 1.6, KZ - 6.2], [KX, Y + 1.5, KZ], pushK(f, 534, 0.0016) * pushK(f, fr(T_KHILKOV) - 3, 0, 0.004, 30) * pushK(f, fr(T_WORKMAN) - 3, 0, 0.004, 30), { fov: 44, roll: -0.03 });
// shot 5: low on the ice: the rail gang lays rails out from the shore; punch on "ice"
const S5a = (f: number) => dolly([LAY_X + 6, Y + 1.6, -10], [LAY_X - 1, Y + 1.2, -1.5], pushK(f, 706, 0.0018) * pushK(f, fr(T_LAID) - 3, 0, 0.004, 30), { fov: 52, roll: 0.04 });
// shot 6: a warm hut by the ice line: soldiers march past, one stops for tea
const H1 = HUTS[0];
const S6a = (f: number) => dolly([H1 + 8, Y + 2.0, -12], [H1 + 1, Y + 2.0, 3], pushK(f, 785, 0.0014) * pushK(f, fr(T_HOT) - 3, 0, 0.004, 30), { fov: 52, roll: -0.03 });
// shot 7: from the station platform: the first wagon rolls out onto the lake, no engine at its head
const S7a = (f: number) => dolly([24, Y + 3.0, -15], [8, Y + 2.2, 0], pushK(f, 927, 0.0012) * pushK(f, fr(T_NO) - 3, 0, 0.004, 30), { fov: 52, roll: 0.03 });
// shot 8: close beside the horses pulling a car; cut on "engines" to the sledge with the engine in pieces
export const F_ENGINES = fr(T_ENGINES) - 3;
const S8a = (f: number) => track(wagonX(8, f / FPS), [HORSE_DX + 1.0, Y + 1.8, -10.5], [HORSE_DX + 0.5, Y + 1.6, 0], pushK(f, 1053, 0.0016) * pushK(f, fr(T_HORSES2) - 3, 0, 0.004, 30), { fov: 50, roll: 0.03 });
const S8b = (f: number) => track(sledX(f / FPS), [3.0, Y + 2.6, -12.5], [1.2, Y + 1.5, 0], pushK(f, F_ENGINES, 0.0016) * pushK(f, fr(T_PIECES) - 3, 0, 0.005, 25), { fov: 52, roll: -0.03 });
// shot 9 (golden): the analogy: a trampoline in the yard behind the station
const [TX, TZ] = TRAMP;
const S9a = (f: number) => dolly([TX + 1.0, Y + 2.6, TZ - 6.4], [TX, Y + 1.2, TZ], pushK(f, 1189, 0.0010) * pushK(f, fr(T_SPREAD) - 3, 0, 0.003, 30) * pushK(f, fr(T_TEARS) - 3, 0, 0.006, 25), { fov: 46, roll: -0.03 });
// shot 10: high over the line: wagons, huts and columns stretch away across the lake
const S10a = (f: number) => dolly([226, Y + 9, -28], [272, Y + 1, 0], pushK(f, 1437, 0.0010) * pushK(f, fr(T_LONGEST) - 3, 0, 0.003, 30), { fov: 52, roll: 0.03 });
// shot 11: the Japanese war print on a paper wall
const [PX, PZ] = PRINT;
const S11a = (f: number) => dolly([PX + 0.8, Y + 2.2, PZ - 10.5], [PX + 0.3, Y + 2.3, PZ], pushK(f, 1554, 0.0012) * pushK(f, fr(T_SINKING) - 3, 0, 0.005, 30), { fov: 44, roll: 0.03 });
// shot 12 (golden): Khilkov walks beside a horse-drawn car at sunset; punch on "horse"
const S12a = (f: number) => track(wagonX(12, f / FPS), [HORSE_DX - 0.8, Y + 1.9, -12.5], [HORSE_DX - 1.0, Y + 1.7, 0], pushK(f, 1683, 0.0012) * pushK(f, fr(T_OWN) - 3, 0, 0.003, 30) * pushK(f, fr(T_HORSE2) - 3, 0, 0.005, 25), { fov: 50, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 189, s: S2a }],
  3: [{ f: 357, s: S3a }, { f: F_ICE, dur: 34, s: S3b }],
  4: [{ f: 534, s: S4a }],
  5: [{ f: 706, s: S5a }],
  6: [{ f: 785, s: S6a }],
  7: [{ f: 927, s: S7a }],
  8: [{ f: 1053, s: S8a }, { f: F_ENGINES, cut: true, s: S8b }],
  9: [{ f: 1189, s: S9a }],
  10: [{ f: 1437, s: S10a }],
  11: [{ f: 1554, s: S11a }],
  12: [{ f: 1683, s: S12a }],
};

// impact kicks: [seconds, strength]: "dead", "break", "pieces", "tears"
const KICKS: [number, number][] = [[T_DEAD - 2 / 30, 0.3], [T_BREAK - 2 / 30, 0.25], [T_PIECES - 2 / 30, 0.2], [T_TEARS - 2 / 30, 0.3]];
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
  const c = runKeys(CAMS[id], f), a = kickAt(f / FPS);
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
  { f: 189, cInf: 0 },
  { f: 357, cInf: 0 },
  { f: 534, cInf: 13, focus: at([KX, Y + 1.75, KZ]) },
  { f: 706, cInf: 11, focus: at([LAY_X + 1.5, Y + 1.5, -1.6]) },
  { f: 785, cInf: 10, focus: at([H1 + 1.5, Y + 1.6, -2.6]) },
  { f: 927, cInf: 0 },
  { f: 1053, cInf: 11, focus: (f) => [wagonX(8, f / FPS) + HORSE_DX - 0.2, Y + 1.6, -1.0] },
  { f: F_ENGINES, cInf: 0 },
  { f: 1189, cInf: 12, focus: at([TX, Y + 1.4, TZ - 0.3]) },
  { f: 1437, cInf: 0 },
  { f: 1554, cInf: 10, focus: at([PX, Y + 2.3, PZ - 0.2]) },
  { f: 1683, cInf: 5, focus: (f) => [wagonX(12, f / FPS) + HORSE_DX - 4.2, Y + 1.7, -3.2] },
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
  { a: 534, b: 706, kit: "lantern", pos: [KX + 3.6, Y, KZ - 2.6], s: 1.6 },
  { a: 1189, b: 1437, kit: "tree_cone", pos: [TX + 4.4, Y, TZ - 3.4], s: 5.0 },
];
