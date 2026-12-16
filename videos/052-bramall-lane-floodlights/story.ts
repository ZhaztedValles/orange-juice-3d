// Timeline of "The Last Minutes Before the First Football Match Under Electric Lights": shots timed to words.json.
// One set: the Bramall Lane ground in 1878. The pitch runs along x (goal lines at x = +-PX, goals at z = 0), the four
// lamp towers stand at the corners (x = +-TX, z = +-TZ), a portable steam engine and its dynamo stand behind each
// goal, the earth terrace rises along the north touchline (z > 0) up to the north wall, the wooden pavilion stand is
// on the south side (z < 0), the west wall (x = WALL_X) has the pay gate and the stretch the crowd climbs over.
// Terraced houses and works chimneys of Sheffield stand outside the walls.
// Three looks: dusk before the switch-on (golden preset under a deep evening sky, the lamps dark), the lit night
// after it (day preset on the ground under a navy night sky, the lamps blazing) and plain daylight (shot 13).
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 1990;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** the pitch: half length along x, half width along z */
export const PX = 48, PZ = 30;
/** the lamp towers at the corners (x = +-TX, z = +-TZ), the height of the lamp's centre */
export const TX = 53, TZ = 35, LAMP_Y = 9.9;
export const TOWERS: V3[] = [[-TX, 0, -TZ], [TX, 0, -TZ], [-TX, 0, TZ], [TX, 0, TZ]];
/** the steam engines behind the goals (centre of the boiler), the dynamos beside them */
export const ENGINES: V3[] = [[-60, 0, 3], [60, 0, -3]];
export const DYNAMOS: V3[] = [[-60, 0, -2.6], [60, 0, 2.6]];
/** the north terrace: from z = TER_Z0 (ground) up to TER_Z1 (TER_H high), the north wall beyond it */
export const TER_Z0 = 36, TER_Z1 = 50, TER_H = 2.4, NORTH_Z = 50.2;
export const terY = (z: number) => TER_H * clamp01((z - TER_Z0) / (TER_Z1 - TER_Z0));
/** the pavilion stand on the south side: rows of benches from z = PAV_Z0 back to PAV_Z1, PAV_H at the back */
export const PAV_Z0 = -38, PAV_Z1 = -46, PAV_H = 3.6, PAV_X = 22;
export const pavY = (z: number) => PAV_H * clamp01((PAV_Z0 - z) / (PAV_Z0 - PAV_Z1));
/** the west wall: inner face at x = WALL_X, WALL_H high; the pay gate opening and the stretch people climb */
export const WALL_X = -76, WALL_H = 2.7, GATE_Z0 = 16, GATE_Z1 = 20.5;
export const BOOTH: V3 = [-73.2, 0, 22.6];
/** the ball's spot */
export const CENTRE: V3 = [0, 0, 0];

// story beats (seconds on the voice clock)
export const T_TWENTY = 1.93, T_CROWDED = 3.0, T_DARK = 4.6, T_STARE = 6.2, T_FOUR = 6.66, T_LAMPS = 6.78;
export const T_OCTOBER = 7.99, T_SHEFFIELD = 8.69, T_BRAMALL = 9.72, T_REDS = 10.86, T_BLUES = 11.4, T_FIRST = 12.51, T_ELECTRIC = 14.32, T_LIGHT = 14.8;
export const T_TEN = 15.66, T_TOWERS = 17.57, T_CORNERS = 18.45, T_LAMP = 19.55, T_STEAM = 21.54, T_PUFFS = 22.39, T_GOAL = 23.38;
export const T_FIVE = 24.6, T_TWELVE = 25.85, T_PAID = 27.02, T_SIXPENCE = 27.31, T_THOUSANDS = 28.24, T_CLIMB = 29.12, T_WALLS = 29.65;
export const T_ONE = 30.56, T_ENGINEER = 31.85, T_TASKER = 32.6, T_SHINE = 34.16, T_EIGHT = 34.65, T_CANDLES = 35.23;
export const T_SECONDS = 36.4, T_ONLY = 37.39, T_MOON = 38.0, T_GRASS = 38.62;
export const T_ZERO = 39.5, T_BLAZE = 40.77, T_BRIGHT = 41.34, T_WHITE = 42.94, T_DAY = 43.3;
export const T_PLAYERS = 44.17, T_DAZZLED = 44.94, T_STRANGE = 45.88, T_BLUNDERS = 46.33;
export const T_LADIES = 47.65, T_UMBRELLAS = 48.36, T_MIDDAY = 49.98, T_SUN = 50.41;
export const T_CROWD = 51.98, T_FORGETS = 52.38, T_MATCH = 53.33, T_STARES = 54.05, T_LIGHTS = 54.65;
export const T_DECADES = 55.73, T_FOOTBALL = 56.96, T_KEPT = 57.48, T_DAYLIGHT = 58.7;
export const T_TODAY = 59.66, T_BIGGEST = 60.14, T_UNDER = 61.51, T_LIGHTS2 = 61.75, T_NOBODY = 62.45, T_LOOKS = 63.27, T_UP = 63.52;

// ---------------- shots ----------------
export type Light = "day" | "golden";
/** the sky over a shot: dusk before the switch-on, night with the lamps lit, or plain day */
export type Sky = "dusk" | "night" | "day";
export type ShotDef = { id: number; a: number; b: number; light: Light; sky: Sky };
const mk = (id: number, a: number, b: number, sky: Sky): ShotDef => ({ id, a, b, light: sky === "dusk" ? "golden" : "day", sky });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 230, "night"), mk(2, 230, 467, "dusk"), mk(3, 467, 636, "dusk"), mk(4, 636, 735, "dusk"), mk(5, 735, 845, "dusk"),
  mk(6, 845, 914, "dusk"), mk(7, 914, 1081, "dusk"), mk(8, 1081, 1182, "dusk"), mk(9, 1182, 1320, "night"), mk(10, 1320, 1415, "night"),
  mk(11, 1415, 1545, "night"), mk(12, 1545, 1664, "night"), mk(13, 1664, 1787, "day"), mk(14, 1787, TOTAL, "night"),
];
/** crossfades (frames): into the daylight years (13) and back to tonight's lit ground (14) */
export const XFADE: Record<number, number> = { 13: 14, 14: 14 };
export const FLASH_AT = 230;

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
/** the lamps: 0 dark, 1 blazing. Lit in the hook, after the word zero, and in the end shot; dark before; no towers in 13 */
export const lampOn = (id: number, t: number) => (id === 9 ? smooth((t - (T_ZERO - 0.1)) / 0.12) : SHOTS[id - 1].sky === "night" ? 1 : 0);
/** the towers stand in every shot but the daylight years */
export const towersUp = (id: number) => id !== 13;
/** the ball: where it is on the pitch (y is its centre) for a shot at time t, or null */
export const ballAt = (id: number, t: number): V3 | null => {
  if (id === 2 || id === 8) return [0, 0.11, 0];
  if (id === 9) return [0.3, 0.11, -0.2];
  if (id === 10) { const u = clamp01((t - (T_STRANGE - 0.4)) / 1.6); return [1.6 - 4.4 * u, 0.11, -0.5 + 1.2 * u]; }
  if (id === 12) { const u = clamp01((t - 51.7) / 3.2); return [-9 + 18 * u, 0.11, 31.5]; }
  if (id === 13) return [10 + 6 * Math.sin(t * 0.7), 0.11, -4 + 5 * Math.cos(t * 0.5)];
  if (id === 14) { const u = clamp01((t - 60.0) / 1.1); return [44 + 3.6 * u, 0.11 + 0.9 * Math.sin(Math.PI * u), 6 - 5.6 * u]; }
  return null;
};
/** the climbers on the west wall (shot 6): progress 0 outside below the top .. 1 dropped inside */
export const climbU = (k: number, t: number) => clamp01((t - (27.7 + k * 0.24)) / 2.2);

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
const Pp = (f: number, t: number) => pushK(f, fr(t) - 3, 0, 0.005, 30);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** where the people stand */
export const TASKER_AT: V3 = [55.6, 0, -0.6];
export const STOKER_AT: V3 = [-57.4, 0, 6.2];
export const GATEMAN_AT: V3 = [BOOTH[0] + 1.4, 0, BOOTH[2] + 0.9];
const NE_TOWER: V3 = [TX, 0, TZ], SW_TOWER: V3 = [-TX, 0, -TZ];

// shot 1 (hook, lit night): high over the south-west corner: the lit ground, the packed terrace, all four lamps; punch on "lamps"
const S1a = (f: number) => dolly([-64, 21, -66], [4, 1.5, 8], pushK(f, 0, 0.0012) * Pp(f, T_TWENTY) * Pp(f, T_LAMPS), { fov: 52, roll: 0.03 });
// shot 2 (dusk): on the pitch at the centre: the Reds and the Blues lined up either side of the ball; punch on "Reds", "Blues", "electric"
const S2a = (f: number) => dolly([1.0, 1.9, -9.5], [0, 1.3, 3.0], pushK(f, 230, 0.0014) * Pp(f, T_REDS) * Pp(f, T_BLUES) * Pp(f, T_ELECTRIC), { fov: 46, roll: 0.03 });
// shot 3 (dusk): low under the south-west tower, looking up its legs to the dark lamp; punch on "towers", "lamp"
const S3a = (f: number) => dolly(add(SW_TOWER, [13, 1.6, 10]), add(SW_TOWER, [1.5, 4.4, 1.2]), pushK(f, 467, 0.0014) * Pp(f, T_TOWERS) * Pp(f, T_LAMP), { fov: 54, roll: -0.04 });
// shot 4 (dusk): behind the west goal: the steam engine puffing, the stoker, the belt to the dynamo; punch on "steam", "puffs"
const S4a = (f: number) => dolly([-50.5, 2.2, 12.5], [-59.0, 2.4, 3.6], pushK(f, 636, 0.0016) * Pp(f, T_STEAM) * Pp(f, T_PUFFS), { fov: 46, roll: 0.03 });
// shot 5 (dusk): inside the west wall: the queue through the gate pays the gateman at his booth; punch on "twelve", "sixpence"
const S5a = (f: number) => dolly([-64.0, 2.2, 33.0], [-73.0, 1.5, 21.5], pushK(f, 735, 0.0016) * Pp(f, T_TWELVE) * Pp(f, T_SIXPENCE), { fov: 46, roll: -0.03 });
// shot 6 (dusk): further along the wall: men climb over the top and drop inside; punch on "climb", "walls"
const S6a = (f: number) => dolly([-65.5, 2.6, 27.0], [-75.5, 2.6, 35.0], pushK(f, 845, 0.0016) * Pp(f, T_CLIMB) * Pp(f, T_WALLS), { fov: 46, roll: 0.03 });
// shot 7 (dusk): behind the east goal: John Tasker with his hand on the switch by the dynamo; punch on "Tasker", "candles"
const S7a = (f: number) => dolly(add(TASKER_AT, [-4.6, 1.6, -3.4]), add(TASKER_AT, [0.6, 1.45, 0.4]), pushK(f, 914, 0.0016) * Pp(f, T_TASKER) * Pp(f, T_CANDLES), { fov: 44, roll: 0.03 });
// shots 8 + 9: low behind the west goal across the whole pitch, the full moon over the terrace; the same view lit on
// "zero"; punch on "moon" (8), "blaze", "white" (9)
const S89 = (f0: number, punches: number[]) => (f: number) => dolly([-66, 3.4, -13], [-6, 4.2, 9], pushK(f, f0, 0.0012) * punches.reduce((k, t) => k * Pp(f, t), 1), { fov: 50, roll: -0.03 });
const S8a = S89(1081, [T_MOON]);
const S9a = (f: number) => S89(1081, [T_MOON, T_BLAZE, T_WHITE])(f);
// shot 10 (lit): close on the players: hands over their eyes, a Blue swings at the ball and misses; punch on "dazzled", "blunders"
const S10a = (f: number) => dolly([3.2, 1.55, -8.6], [0.2, 1.25, 0.2], pushK(f, 1320, 0.0016) * Pp(f, T_DAZZLED) * Pp(f, T_BLUNDERS), { fov: 44, roll: 0.03 });
// shot 11 (lit): the pavilion stand from the touchline: the ladies put their umbrellas up; punch on "umbrellas", "sun"
const S11a = (f: number) => dolly([5.5, 2.4, -27.5], [2.5, 2.4, -42.5], pushK(f, 1415, 0.0016) * Pp(f, T_UMBRELLAS) * Pp(f, T_SUN), { fov: 46, roll: -0.03 });
// shot 12 (lit): the north terrace from the touchline: every face turned up to the lamps while the ball rolls by; punch on "stares", "lights"
const S12a = (f: number) => dolly([3.5, 2.2, 24.0], [1.5, 2.6, 40.5], pushK(f, 1545, 0.0016) * Pp(f, T_STARES) * Pp(f, T_LIGHTS), { fov: 46, roll: 0.03 });
// shot 13 (day): high over the south-east corner: an ordinary match by daylight, no towers; punch on "daylight"
const S13a = (f: number) => dolly([62, 16, -58], [0, 0.5, 4], pushK(f, 1664, 0.0012) * Pp(f, T_DAYLIGHT), { fov: 50, roll: -0.03 });
// shot 14 (end, lit): by the north-east tower: the crowd on the terrace cheers a goal, eyes on the game; then up to
// the blazing lamp nobody looks at; punch on "lights", "nobody"
export const F_LAMP_UP = fr(T_NOBODY) - 18;
const S14a = (f: number) => dolly([38.5, 2.4, 22.5], [47.5, 2.6, 41], pushK(f, 1787, 0.0016) * Pp(f, T_LIGHTS2), { fov: 48, roll: 0.03 });
const S14b = (f: number) => dolly([41.0, 2.2, 21.5], add(NE_TOWER, [0, LAMP_Y - 0.6, 0]), pushK(f, F_LAMP_UP, 0.0018) * Pp(f, T_NOBODY), { fov: 46, roll: -0.04 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 230, s: S2a }],
  3: [{ f: 467, s: S3a }],
  4: [{ f: 636, s: S4a }],
  5: [{ f: 735, s: S5a }],
  6: [{ f: 845, s: S6a }],
  7: [{ f: 914, s: S7a }],
  8: [{ f: 1081, s: S8a }],
  9: [{ f: 1182, s: S9a }],
  10: [{ f: 1320, s: S10a }],
  11: [{ f: 1415, s: S11a }],
  12: [{ f: 1545, s: S12a }],
  13: [{ f: 1664, s: S13a }],
  14: [{ f: 1787, s: S14a }, { f: F_LAMP_UP, dur: 36, s: S14b }],
};

// impact kicks: [seconds, strength]: the lamps blazing, the blunder, the goal
const KICKS: [number, number][] = [
  [T_BLAZE - 2 / 30, 0.16], [T_BLUNDERS - 2 / 30, 0.12], [T_LIGHTS2 - 2 / 30, 0.1],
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
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 230, cInf: 12, focus: at([0, 1.5, 0.4]) },
  { f: 467, cInf: 0 },
  { f: 636, cInf: 11, focus: at([STOKER_AT[0], 1.5, STOKER_AT[2]]) },
  { f: 735, cInf: 10, focus: at([GATEMAN_AT[0], 1.6, GATEMAN_AT[2]]) },
  { f: 845, cInf: 0 },
  { f: 914, cInf: 13, focus: at([TASKER_AT[0], 1.6, TASKER_AT[2]]) },
  { f: 1081, cInf: 0 },
  { f: 1320, cInf: 13, focus: at([0.2, 1.4, 0.2]) },
  { f: 1415, cInf: 10, focus: at([2.5, 3.4, -40.5]) },
  { f: 1545, cInf: 10, focus: at([1.5, 3.4, 39.0]) },
  { f: 1664, cInf: 0 },
  { f: 1787, cInf: 10, focus: at([46, 2.8, 39]) },
  { f: F_LAMP_UP, dur: 30, cInf: 7, focus: at([TX, LAMP_Y, TZ]) },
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
  { a: 914, b: 1081, kit: "lantern", pos: add(TASKER_AT, [-2.2, 0, -2.8]), s: 0.6, yaw: 0.3 },
  { a: 735, b: 845, kit: "lantern", pos: [-66.8, 0, 24.4], s: 0.6, yaw: 1.2 },
];
