// Timeline of "They Dragged a Lifeboat 13 Miles Over the Hills to Reach the Sea": shots timed to words.json.
// Five sets in one world, far apart so nothing of one shows in another:
//   the coast at the origin: Lynmouth harbour (stone quay along x at z = 0, land for z < 0 with the lifeboat house and
//   the village, the sea for z > 0 with the harbour pier the storm breaks over) and, further east along the same coast,
//   the shingle beach of Porlock Weir (x > BEACH_X0) where the boat finally meets the sea, the ship offshore;
//   the hill road at HILL: a lane climbing one in four along +x (y = x / 4 in local metres), flat moor at the top;
//   the Porlock lane at LANE: a narrow lane between a cottage and a garden wall whose corner comes down;
//   the snowy slope of the analogy at SNOW: a slope falling along +x where a boy drags his sled.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2040;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the sea surface and the sea bed */
export const WATER_Y = -1.2, BED_Y = -6;
/** Lynmouth: the lifeboat house (centre of its door line), the harbour pier (x from, x to, z out to), its top */
export const BOATHOUSE: V3 = [-6, 0, -5];
export const PIER_X0 = 16, PIER_X1 = 21, PIER_Z = 40, PIER_TOP = 1.6;
/** Porlock Weir: the beach runs from x = BEACH_X0 east; the shingle falls from y 0 at z = SHORE_Z0 to SHORE_Y at z = SHORE_Z1 */
export const BEACH_X0 = 70, SHORE_Z0 = -10, SHORE_Z1 = 26, SHORE_Y = -3.4;
export const shoreY = (z: number) => (z <= SHORE_Z0 ? 0 : SHORE_Y * Math.min(1, (z - SHORE_Z0) / (SHORE_Z1 - SHORE_Z0)));
/** the launch spot on the beach and the ship in trouble offshore */
export const LAUNCH: V3 = [150, 0, -15];
export const SHIP: V3 = [172, WATER_Y, 92];
/** the hill road: origin, local y of the road at local x (one in four, flat moor beyond the top) */
export const HILL: V3 = [1200, 0, -600];
export const SLOPE = 0.25, TOP_X = 84, ROAD_W = 4.6;
export const roadY = (lx: number) => SLOPE * Math.max(0, Math.min(TOP_X, lx));
export const H = (x: number, dy: number, z: number): V3 => [HILL[0] + x, HILL[1] + roadY(x) + dy, HILL[2] + z];
/** the Porlock lane: origin; the garden wall along z = WALL_Z, its corner piece spans x within +-WALL_GAP */
export const LANE: V3 = [-1200, 0, -600];
export const WALL_Z = 1.9, WALL_GAP = 2.2, LANE_W = 3.6;
export const P = (x: number, y: number, z: number): V3 => [LANE[0] + x, LANE[1] + y, LANE[2] + z];
/** the snowy slope of the analogy: origin; the slope falls one in three along +x from x = -30 to x = 30 */
export const SNOW: V3 = [0, 0, -1500];
export const snowY = (lx: number) => -Math.max(-30, Math.min(30, lx)) / 3;
export const S = (x: number, dy: number, z: number): V3 => [SNOW[0] + x, SNOW[1] + snowY(x) + dy, SNOW[2] + z];

// story beats (seconds on the voice clock)
export const T_NINETY = 1.07, T_CREW = 2.48, T_SHIP = 3.06, T_DRAGGING = 3.92, T_MILES = 5.1, T_HILLS = 5.7;
export const T_LYNMOUTH = 6.56, T_DEVON = 7.47, T_PRIDE = 8.65, T_LOUISA = 9.32, T_TEN = 10.12, T_ROWED = 11.12, T_LOCALS = 11.5;
export const T_JANUARY = 12.62, T_TELEGRAM = 13.53, T_BIG = 14.34, T_SHIP2 = 15.01, T_RUDDER = 15.75, T_GALE = 16.15;
export const T_STORM = 17.18, T_WILD = 17.99, T_LOUISA2 = 18.48, T_LEAVE = 19.15, T_HARBOUR = 19.65;
export const T_COXSWAIN = 20.65, T_JACK = 21.07, T_LAUNCH = 22.73, T_PORLOCK = 23.23, T_FAR = 24.09, T_MOOR = 24.77;
export const T_HUNDRED = 26.2, T_VILLAGERS = 26.57, T_HORSES = 27.55, T_HAULED = 28.0, T_COUNTISBURY = 28.68, T_RISES = 30.43, T_FOUR = 31.66;
export const T_WHEEL = 32.55, T_OFF = 33.0, T_DARK = 33.38, T_FIXED = 33.94, T_RAIN = 34.45;
export const T_PORLOCK2 = 35.35, T_LANE = 35.92, T_NARROW = 36.58, T_KNOCKED = 37.24, T_DOWN = 37.52, T_WALL = 38.16;
export const T_STEEP = 39.15, T_ROAD = 39.42, T_BEGAN = 40.27, T_PULLING = 40.58;
export const T_YOU = 41.46, T_HEAVY = 42.3, T_HILL = 43.0, T_SLED = 43.77, T_SNOW = 44.29;
export const T_GOING = 45.11, T_DRAG = 45.83, T_GOING2 = 46.48, T_DRAGS = 47.1;
export const T_TWENTY = 48.12, T_HUNG = 48.65, T_BEHIND = 49.0, T_BACK = 49.8;
export const T_SIX = 51.64, T_ELEVEN = 52.8, T_TOUCHED = 54.25, T_SEA = 54.64;
export const T_ROWED2 = 55.61, T_STORM2 = 56.19, T_TUGS = 56.89, T_ALL = 58.12, T_EIGHTEEN = 58.34, T_SAVED = 59.79;
export const T_BUILT = 61.39, T_WAVES = 61.91, T_LONGEST = 62.89, T_NIGHT = 63.35, T_ROAD2 = 64.22;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 100), mk(2, 100, 196), mk(3, 196, 360), mk(4, 360, 490), mk(5, 490, 612), mk(6, 612, 770),
  mk(7, 770, 960), mk(8, 960, 1050), mk(9, 1050, 1160), mk(10, 1160, 1240), mk(11, 1240, 1390), mk(12, 1390, 1438),
  mk(13, 1438, 1520), mk(14, 1520, 1660, "golden"), mk(15, 1660, 1800, "golden"), mk(16, 1800, TOTAL, "golden"),
];
/** crossfades (frames): up onto the hill road (7), to the Porlock lane (9), back onto the hill (10), to the snowy slope
 *  (11), back to the hill (13), to dawn at Porlock Weir (14), to the evening after on the road (16) */
export const XFADE: Record<number, number> = { 7: 12, 9: 12, 10: 10, 11: 12, 13: 10, 14: 14, 16: 14 };
export const FLASH_AT = 196;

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
/** which shots are on the hill road, on the lane, on the snow */
export const ON_HILL = new Set([1, 2, 7, 8, 10, 13]);
export const ON_LANE = new Set([9]);
export const ON_SNOW = new Set([11, 12]);
/** the boat on its carriage: local x along the hill road (centre of the carriage) and its heading (+1 uphill, -1 down) */
export const CLIMB_V = 0.55, DESC_V = 0.9;
export const boatOnHill = (id: number, t: number): { x: number; dir: 1 | -1 } => {
  if (id === 1) return { x: 30 + CLIMB_V * t, dir: 1 };
  if (id === 2) return { x: 44 + CLIMB_V * (t - 3.3), dir: 1 };
  if (id === 7) return { x: 18 + CLIMB_V * (t - 25.7), dir: 1 };
  if (id === 8) return { x: 46, dir: 1 };
  if (id === 10) { // the descent: steady, then it starts to run on "pulling"
    const u = Math.max(0, t - (T_BEGAN - 0.1));
    return { x: 60 - DESC_V * (t - 38.7) - 1.4 * u * u, dir: -1 };
  }
  if (id === 13) return { x: 48 - 0.45 * (t - 47.9), dir: -1 };
  return { x: 0, dir: 1 };
};
/** the wheel that comes off in shot 8: 0 on, 1 lying in the road */
export const wheelOff = (id: number, t: number) => (id === 8 ? smooth((t - (T_OFF - 0.25)) / 0.3) * (1 - smooth((t - (T_RAIN - 0.35)) / 0.3)) : 0);
/** the garden wall's corner in shot 9: 1 standing, 0 knocked down */
export const wallUp = (id: number, t: number) => (id === 9 ? 1 - smooth((t - (T_DOWN - 0.12)) / 0.55) : id === 16 ? 0 : 1);
/** the sled of the analogy: local x along the slope, and the boy beside it. Shot 11: dragged uphill (-x) slowly. Shot
 *  12: the sled runs downhill and pulls the boy after it */
export const sledX = (id: number, t: number) => (id === 11 ? 8 - 0.9 * (t - 41.3) : -6 + 2.2 * Math.max(0, t - 46.4) ** 1.4);
/** the lifeboat on the beach: z of its keel (on the carriage at the waterline, then afloat out to sea) */
export const launchZ = (t: number) => LAUNCH[2] + 16.5 * smooth((t - 51.0) / (T_TOUCHED - 51.0)) + 1.2 * Math.max(0, t - T_TOUCHED);
/** the carriage in the Porlock lane (local x of its centre): it waits at the jutting corner, then rolls on once it is down */
export const laneX = (t: number) => -9.6 + 0.9 * Math.max(0, t - (T_WALL + 0.2));
/** the ship rolls in the storm (shot 15) */
export const shipRoll = (t: number) => 0.07 * Math.sin(t * 1.3);
/** the tug steams in from the east on "tugs" */
export const tugX = (t: number) => SHIP[0] + 26 - 6 * smooth((t - (T_TUGS - 1.2)) / 2.2);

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
/** a point that follows the boat on the hill: local x offset dx, height dy above the road there, z */
const onBoat = (id: number, f: number, dx: number, dy: number, z: number): V3 => H(boatOnHill(id, f / FPS).x + dx, dy, z);

/** where the people stand */
export const JACK_AT: V3 = [BOATHOUSE[0] + 6.2, 0, BOATHOUSE[2] + 3.0];
export const RUNNER_AT: V3 = [BOATHOUSE[0] + 8.6, 0, BOATHOUSE[2] + 3.8];
/** the Louisa on her carriage outside the lifeboat house (shots 3-6) */
export const HOME_BOAT: V3 = [BOATHOUSE[0] - 1.5, 0, BOATHOUSE[2] + 2.6];

// shot 1 (hook): low on the hill road, side on: horses and villagers haul the boat up the slope; punch on "dragging"
const S1a = (f: number) => dolly(add(onBoat(1, f, 0, 0, 0), [2.5, 2.8, 13]), onBoat(1, f, 7.0, 1.6, 0.6), pushK(f, 0, 0.0016) * Pp(f, T_DRAGGING), { fov: 46, roll: 0.03 });
// shot 2: high over the moor: the tiny boat on the long road up the hill; punch on "hills"
const S2a = (f: number) => dolly(H(-30, 46, 70), onBoat(2, f, 4, 0, 0), pushK(f, 100, 0.0012) * Pp(f, T_HILLS), { fov: 48, roll: -0.03 });
// shot 3: Lynmouth harbour: the Louisa outside her house, the village behind; punch on "Louisa", "ten"
const S3a = (f: number) => dolly(add(HOME_BOAT, [10, 3.2, 13]), add(HOME_BOAT, [0.6, 1.6, 0]), pushK(f, 196, 0.0012) * Pp(f, T_LOUISA) * Pp(f, T_TEN), { fov: 46, roll: 0.03 });
// shot 4: the runner brings the telegram to Jack at the boathouse; punch on "telegram", "rudder"
const S4a = (f: number) => dolly(add(JACK_AT, [2.2, 1.55, 4.6]), add(JACK_AT, [0.7, 1.45, 0]), pushK(f, 360, 0.0016) * Pp(f, T_TELEGRAM) * Pp(f, T_RUDDER), { fov: 44, roll: -0.03 });
// shot 5: from the quay: the storm breaks right over the harbour pier; punch on "wild", "harbour"
const S5a = (f: number) => dolly([3, 3.4, -7], [18, 2.4, 22], pushK(f, 490, 0.0012) * Pp(f, T_WILD) * Pp(f, T_HARBOUR), { fov: 52, roll: 0.03 });
// shot 6: Jack turns to the crew and points over the moor; punch on "Porlock", "moor"
const S6a = (f: number) => dolly(add(JACK_AT, [-2.0, 1.5, 6.6]), add(JACK_AT, [1.4, 1.35, -1.0]), pushK(f, 612, 0.0016) * Pp(f, T_PORLOCK) * Pp(f, T_MOOR), { fov: 44, roll: 0.03 });
// shot 7: the climb, side on and lower: the whole line of horses and people; punch on "horses", "four"
const S7a = (f: number) => dolly(add(onBoat(7, f, 0, 0, 0), [6, 3.0, 17]), onBoat(7, f, 8.5, 1.4, 0.4), pushK(f, 770, 0.0012) * Pp(f, T_HORSES) * Pp(f, T_FOUR), { fov: 50, roll: -0.03 });
// shot 8: closer: a wheel comes off, men kneel to fix it; punch on "off", "rain"
const S8a = (f: number) => dolly(H(42.5, 2.0, 7.8), H(45.4, 1.0, 1.6), pushK(f, 960, 0.0016) * Pp(f, T_OFF) * Pp(f, T_RAIN), { fov: 46, roll: 0.03 });
// shot 9: the Porlock lane: the corner of the garden wall comes down; punch on "narrow", "wall"
const S9a = (f: number) => dolly(P(-12, 2.8, 10), P(-3.2, 1.2, 0.6), pushK(f, 1050, 0.0016) * Pp(f, T_NARROW) * Pp(f, T_WALL), { fov: 48, roll: -0.03 });
// shot 10: the steep road down: the boat starts to run and pulls the team; punch on "steep", "pulling"
const S10a = (f: number) => dolly(add(onBoat(10, f, 0, 0, 0), [-5, 3.0, 15]), onBoat(10, f, -4, 1.4, 0.4), pushK(f, 1160, 0.0014) * Pp(f, T_STEEP) * Pp(f, T_PULLING), { fov: 48, roll: 0.03 });
// shot 11: the analogy: a boy drags his sled up a snowy slope; punch on "sled", "drag"
const S11a = (f: number) => dolly(add(S(sledX(11, f / FPS) - 1.3, 0, 0), [1.0, 1.6, 8.6]), add(S(sledX(11, f / FPS) - 1.3, 0, 0), [0, 0.8, 0]), pushK(f, 1240, 0.0016) * Pp(f, T_SLED) * Pp(f, T_DRAG), { fov: 44, roll: -0.03 });
// shot 12: wider: the sled runs down the slope and pulls the boy after it; punch on "drags"
const S12a = (f: number) => dolly(S(1.5, 2.6, 13), S(-1.8, 0.8, 0), pushK(f, 1390, 0.0016) * Pp(f, T_DRAGS), { fov: 50, roll: 0.03 });
// shot 13: back on the hill: twenty men hang on the ropes behind the boat; punch on "behind", "back"
const S13a = (f: number) => dolly(add(onBoat(13, f, 0, 0, 0), [6, 3.0, 12]), onBoat(13, f, 7.4, 1.2, 0.3), pushK(f, 1438, 0.0016) * Pp(f, T_BEHIND) * Pp(f, T_BACK), { fov: 48, roll: -0.03 });
// shot 14 (golden): Porlock Weir at dawn: the boat rolls off its carriage into the sea; punch on "touched"
const S14a = (f: number) => dolly([LAUNCH[0] + 21, 3.6, -6], [LAUNCH[0], 0.3, -3.5], pushK(f, 1520, 0.0012) * Pp(f, T_ELEVEN) * Pp(f, T_TOUCHED), { fov: 50, roll: 0.03 });
// shot 15 (golden): out at sea by the ship: the crew rows, the tug arrives; punch on "tugs", "saved"
const S15a = (f: number) => dolly([SHIP[0] - 32, 4.5, SHIP[2] - 34], [SHIP[0] - 10, 1.8, SHIP[2] - 5], pushK(f, 1660, 0.0012) * Pp(f, T_TUGS) * Pp(f, T_SAVED), { fov: 50, roll: -0.03 });
// shot 16 (end, golden): morning on the beach: the empty carriage, the tired horses and villagers, the Louisa far out by
// the ship; then closer on a girl patting a horse by the carriage wheel; punch on "road"
export const GIRL_AT: V3 = [LAUNCH[0] - 1.9, 0, LAUNCH[2] - 1.6];
const S16a = (f: number) => dolly([LAUNCH[0] - 15, 3.4, LAUNCH[2] - 8], [LAUNCH[0] + 2, 1.4, LAUNCH[2] + 8], pushK(f, 1800, 0.0012), { fov: 50, roll: 0.03 });
const S16b = (f: number) => dolly([GIRL_AT[0] - 3.2, 1.45, GIRL_AT[2] - 4.4], [GIRL_AT[0] + 0.2, 1.05, GIRL_AT[2]], pushK(f, F_JACK_END, 0.0016) * Pp(f, T_ROAD2), { fov: 44, roll: -0.03 });

export const F_JACK_END = fr(T_LONGEST) - 30;
export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 100, s: S2a }],
  3: [{ f: 196, s: S3a }],
  4: [{ f: 360, s: S4a }],
  5: [{ f: 490, s: S5a }],
  6: [{ f: 612, s: S6a }],
  7: [{ f: 770, s: S7a }],
  8: [{ f: 960, s: S8a }],
  9: [{ f: 1050, s: S9a }],
  10: [{ f: 1160, s: S10a }],
  11: [{ f: 1240, s: S11a }],
  12: [{ f: 1390, s: S12a }],
  13: [{ f: 1438, s: S13a }],
  14: [{ f: 1520, s: S14a }],
  15: [{ f: 1660, s: S15a }],
  16: [{ f: 1800, s: S16a }, { f: F_JACK_END, cut: true, s: S16b }],
};

// impact kicks: [seconds, strength]: the telegram, the wave over the pier, the wheel, the wall, the runaway, the sled,
// the boat meeting the sea
const KICKS: [number, number][] = [
  [T_TELEGRAM - 2 / 30, 0.08], [T_WILD - 2 / 30, 0.18], [T_OFF - 2 / 30, 0.14], [T_WALL - 2 / 30, 0.16],
  [T_PULLING - 2 / 30, 0.16], [T_DRAGS - 2 / 30, 0.1], [T_TOUCHED - 2 / 30, 0.16],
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
  { f: 0, cInf: 10, focus: (f) => onBoat(1, f, 6.0, 1.4, 1.6) },
  { f: 100, cInf: 0 },
  { f: 196, cInf: 7, focus: at(add(HOME_BOAT, [0.6, 1.4, 0])) },
  { f: 360, cInf: 13, focus: at(add(JACK_AT, [0, 1.6, 0])) },
  { f: 490, cInf: 0 },
  { f: 612, cInf: 13, focus: at(add(JACK_AT, [0, 1.6, 0])) },
  { f: 770, cInf: 0 },
  { f: 960, cInf: 11, focus: at(H(44.5, 1.2, 2.1)) },
  { f: 1050, cInf: 7, focus: at(P(-3.2, 1.4, 0.4)) },
  { f: 1160, cInf: 0 },
  { f: 1240, cInf: 12, focus: (f) => add(S(sledX(11, f / FPS) - 1.3, 0, 0), [0, 1.0, 0]) },
  { f: 1390, cInf: 0 },
  { f: 1438, cInf: 10, focus: (f) => onBoat(13, f, 8, 1.4, 1.3) },
  { f: 1520, cInf: 0 },
  { f: 1800, cInf: 0 },
  { f: F_JACK_END, cInf: 13, focus: at([GIRL_AT[0], 1.2, GIRL_AT[2]]) },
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
  { a: 360, b: 490, kit: "lantern", pos: add(JACK_AT, [3.9, 0, 2.6]), s: 0.6, yaw: 0.3 },
  { a: 960, b: 1050, kit: "plant_bush", pos: H(41.4, 0, 6.0), s: 0.9, yaw: 0.4 },
  { a: 1050, b: 1160, kit: "lantern", pos: P(-5.4, 0, 6.4), s: 0.6, yaw: -0.3 },
  { a: 1240, b: 1390, kit: "tree_cone", pos: S(2.5, 0, 5.4), s: 2.2, yaw: 0.2 },
];
