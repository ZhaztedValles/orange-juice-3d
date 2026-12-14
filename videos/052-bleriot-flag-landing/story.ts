// Timeline of "The Last 37 Minutes Before the First Plane Landed in England": shots timed to words.json.
// One world, sea level y = 0, with sets far apart (beyond each other's fog):
//   Dover (x ~ 0): white chalk cliffs whose face runs along x at z = CLIFF_Z, the sea for z > CLIFF_Z, the grass
//   meadow on top at y = CL with Dover Castle inland, the landing spot WRECK and Fontaine's place at the edge;
//   Calais (x ~ 2000): a sandy beach sloping into the sea at z = 0, the shed where Bleriot made car lamps, the dawn
//   take-off strip, the destroyer offshore;
//   the open Channel (x ~ -600 / 800, z ~ 900-1300): Latham's ditching and the ten minutes alone in the mist;
//   London (x ~ -2000, z ~ -1500): a street with the newsboy and the department store where the plane went on show.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2061;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** Dover: cliff top height, the cliff face line, the meadow's landing spot, Fontaine with his flag, the castle */
export const CL = 34, CLIFF_Z = -40;
export const WRECK: V3 = [0, CL, -92];
export const FON: V3 = [-9, CL, -60];
export const CASTLE: V3 = [16, CL, -215];
/** Calais: the beach (sand at SAND_Y for z < 0, sloping to the sea by z = 24), the take-off spot, the lamp shed */
export const CAL_X = 2000, SAND_Y = 1.0;
export const sandY = (z: number) => (z <= 0 ? SAND_Y : SAND_Y - 2.6 * Math.min(1, z / 24));
export const PAD: V3 = [CAL_X, SAND_Y, -34];
export const SHED: V3 = [CAL_X - 60, SAND_Y, -120];
/** London: the street runs along x at z = LON[2]; the store front faces +z on its north side */
export const LON: V3 = [-2000, 0, -1500];
export const STORE: V3 = [LON[0] + 30, 0, LON[2] - 12];
export const NEWS: V3 = [LON[0] - 40, 0, LON[2] - 4];
/** the open Channel: Latham's ditching, the ten minutes alone */
export const LATHAM: V3 = [800, 0, 1200];
export const ALONE: V3 = [-700, 0, 1000];

// story beats (seconds on the voice clock)
export const T_NINETEEN = 0.65, T_FLEW = 2.19, T_COMPASS = 3.23, T_STRANGER = 4.25, T_FLAG = 4.91, T_LAND = 5.95;
export const T_BLERIOT = 7.08, T_LAMPS = 7.80, T_FAMOUS = 9.31, T_CRASHING = 9.85, T_PLANES = 10.60;
export const T_PAPER = 12.07, T_THOUSAND = 12.84, T_FIRST = 13.86, T_CHANNEL = 14.89;
export const T_RIVAL = 16.76, T_ENGINE = 17.24, T_DIED = 17.80, T_DROPPING = 18.49, T_SEA = 19.31;
export const T_THIRTY = 20.04, T_LIFTS = 22.30, T_CALAIS = 23.00, T_PASSES = 23.80, T_DESTROYER = 24.27, T_GUIDE = 25.20;
export const T_TWENTY = 26.45, T_GONE = 27.82, T_FRANCE = 28.23, T_TEN = 29.59, T_GREY = 30.65;
export const T_FIFTEEN = 31.71, T_CLIFFS = 32.58, T_LEFT = 33.40, T_WIND = 33.94, T_EAST = 34.77, T_DOVER = 35.08;
export const T_FIVE = 35.90, T_MEADOW = 36.98, T_WAVING = 37.73, T_FLAG2 = 38.80;
export const T_FRIEND = 39.99, T_FONTAINE = 40.34, T_REPORTER = 40.92, T_PICKED = 41.55, T_CASTLE = 42.62;
export const T_ONE = 43.54, T_CIRCLES = 44.26, T_CUTS = 45.30, T_DROPS = 46.20;
export const T_WHEELS = 47.16, T_SNAP = 48.31, T_CLIMBS = 48.98, T_UNHURT = 49.52;
export const T_WEEK = 51.08, T_SHOW = 52.49, T_STORE = 53.85;
export const T_CUSTOMS = 54.66, T_FORM = 55.55, T_LOGGED = 57.56, T_MASTER = 59.11, T_YACHT = 60.79;
export const T_CROSS = 62.52, T_OFFICIALLY = 63.67, T_ARRIVED = 64.51, T_BOAT = 65.11;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 196), mk(2, 196, 342), mk(3, 342, 468), mk(4, 468, 600), mk(5, 600, 708, "golden"), mk(6, 708, 790, "golden"),
  mk(7, 790, 948), mk(8, 948, 1074), mk(9, 1074, 1196), mk(10, 1196, 1303), mk(11, 1303, 1411), mk(12, 1411, 1523),
  mk(13, 1523, 1637), mk(14, 1637, 1846), mk(15, 1846, TOTAL, "golden"),
];
/** crossfades (frames): to the dawn of the flight (5), into the mist (7), to the store that week (13), back to the
 *  meadow (14), to the evening (15) */
export const XFADE: Record<number, number> = { 5: 12, 7: 12, 13: 12, 14: 12, 15: 14 };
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
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** an aeroplane pose: position of the point under the wheels, heading yaw (nose along +x at 0), pitch, bank, the
 *  propeller turning (rad), broken = after the pancake landing (wheels folded, a blade gone: 0..1 for the blade) */
export type PlanePose = { p: V3; yaw: number; pitch: number; roll: number; spin: number; broken: number; blade: number };
const YAW_PZ = -Math.PI / 2, YAW_MZ = Math.PI / 2, YAW_MX = Math.PI;
const fly = (p: V3, yaw: number, t: number, pitch = 0, roll = 0): PlanePose => ({ p, yaw, pitch, roll, spin: t * 40, broken: 0, blade: 0 });
/** the wreck on the meadow: nose down a little, settled on its folded wheels */
export const WRECK_POSE = (t: number, blade: number): PlanePose => ({ p: [WRECK[0], WRECK[1] - 0.25, WRECK[2]], yaw: YAW_MX, pitch: -0.1, roll: 0.06, spin: 0.4, broken: 1, blade });
/** the final glide (shot 11): a quarter circle in from the sea edge, the engine cut, the drop onto the meadow */
const ARC_R = 35, ARC_T0 = 43.3, CUT_T = T_CUTS, DROP_T = T_DROPS - 0.03;
const P1: V3 = add(WRECK, [18, 16, 0]);
export const landing = (t: number): PlanePose => {
  if (t < CUT_T) {
    const ph = (Math.PI / 2) * clamp01((CUT_T - t) / (CUT_T - ARC_T0));
    const p: V3 = [P1[0] + ARC_R * Math.sin(ph), P1[1], P1[2] + ARC_R - ARC_R * Math.cos(ph)];
    // moving with decreasing ph: direction -(cos ph, 0, sin ph)
    return fly(p, Math.atan2(Math.sin(ph), -Math.cos(ph)), t, 0, -0.42);
  }
  if (t < DROP_T) {
    const u = (t - CUT_T) / (DROP_T - CUT_T);
    const p: V3 = [P1[0] - 18 * u, WRECK[1] + 16 * (1 - u * u), P1[2]];
    return { p, yaw: YAW_MX, pitch: -0.12 - 0.15 * u, roll: -0.42 * (1 - smooth(u * 2)), spin: CUT_T * 40 + 6 * (1 - Math.exp(-(t - CUT_T) * 3)), broken: 0, blade: 0 };
  }
  const s = smooth((t - DROP_T) / 0.35);
  const w = WRECK_POSE(t, 0);
  return { ...w, p: [WRECK[0] - 1.6 * s, w.p[1], w.p[2]], broken: s };
};
export const planeAt = (id: number, t: number): PlanePose | null => {
  if (id === 1) return fly([20, CL + 16, 190 - 20 * t], YAW_MZ, t, 0.02, 0.05 * Math.sin(t * 1.3));
  if (id === 5) { // the take-off run along +z, lifting off on "lifts"
    const u = Math.max(0, t - 20.4), z = PAD[2] + 3 * u * u, lift = Math.max(0, t - (T_LIFTS - 0.1));
    return fly([PAD[0], SAND_Y + 2.4 * lift ** 1.6, z], YAW_PZ, t, -0.08 * smooth(lift / 0.5) - 0.1, 0);
  }
  if (id === 6) { const d = desAt(t); return fly([d[0] + 3, 10, d[2] - 18 + 10 * (t - 23.6)], YAW_PZ, t, 0, 0.04 * Math.sin(t)); }
  if (id === 7) return fly([ALONE[0], 9, ALONE[2] - 20 * (t - 26)], YAW_MZ, t, 0.02 * Math.sin(t * 1.1), 0.06 * Math.sin(t * 0.9));
  if (id === 8) { // the cliffs come up on the left; the wind pushes him east (+x) and he banks into it
    const w = Math.max(0, t - (T_WIND - 0.1));
    return fly([380 + 3.2 * w * w, CL + 12, 250 - 20 * (t - 31.6)], YAW_MZ + 0.05 * w, t, 0, 0.12 * Math.sin(t * 0.8) - 0.22 * smooth(w / 0.8));
  }
  if (id === 9) return fly([80 - 19 * (t - 35.8), CL + 22, 46], YAW_MX, t, 0, -0.08);
  if (id === 11) return landing(t);
  if (id >= 12 && id <= 15 && id !== 13) return WRECK_POSE(t, id === 12 ? smooth((t - (T_SNAP - 0.05)) / 0.45) : 1);
  return null;
};
/** Latham's monoplane (shot 4): flying low, the engine dies, it drops onto the sea and floats */
export const lathamAt = (t: number): PlanePose => {
  const t0 = T_DIED, t1 = T_DROPPING - 0.03;
  if (t < t0) return fly([LATHAM[0] + 18 * (t - 16), 7, LATHAM[2]], 0, t, 0, 0.03 * Math.sin(t * 2));
  const x0 = LATHAM[0] + 18 * (t0 - 16);
  if (t < t1) { const u = (t - t0) / (t1 - t0); return { p: [x0 + 12 * u, 7 - 7.4 * u * u, LATHAM[2]], yaw: 0, pitch: -0.3 * u, roll: 0.05, spin: t0 * 40 + 3 * u, broken: 0, blade: 0 }; }
  const s = 1 - Math.exp(-(t - t1) * 2.5);
  return { p: [x0 + 12 + 6 * s, -0.55 + 0.08 * Math.sin(t * 2.1), LATHAM[2]], yaw: 0, pitch: 0.04 * Math.sin(t * 1.7), roll: 0.05 + 0.04 * Math.sin(t * 1.3), spin: t0 * 40 + 3, broken: 0, blade: 0 };
};
/** the wreck by the lamp shed (shot 2): an earlier crash, nose in the grass */
export const SHED_WRECK: V3 = [SHED[0] + 13, SAND_Y, SHED[2] + 10];
/** the destroyer Escopette, steaming out from Calais along +z */
/** deck height of the destroyer above the sea */
export const DES_DECK = -1.2 + 0.75 * 7 * 0.55 - 0.3;
export const desAt = (t: number): V3 => [CAL_X + 30, 0, 170 + 4 * (t - 20)];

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
const pl = (id: number, f: number, d: V3): V3 => add(planeAt(id, f / FPS)!.p, d);

/** people on the meadow and elsewhere */
export const BLE_SHED: V3 = [SHED[0] + 5.5, SAND_Y, SHED[2] + 6.5];
export const OFFICER: V3 = [WRECK[0] - 4.2, CL, WRECK[2] + 2.6];
export const BLE_MEADOW: V3 = [WRECK[0] - 2.2, CL, WRECK[2] + 2.0];

export const F_HOOK_CUT = fr(T_STRANGER) - 3;
// shot 1 (hook): chasing the little monoplane low over the grey sea toward the white cliffs; punch on "compass"
const S1a = (f: number) => dolly(pl(1, f, [3.5, 2.2, 13]), pl(1, f, [-1, 0.6, -8]), pushK(f, 0, 0.0012) * Pp(f, T_COMPASS), { fov: 46, roll: 0.03 });
// shot 1, cut on "stranger": on the cliff top behind a man waving a big French flag, the plane coming in; punch on "flag"
const S1b = (f: number) => dolly(add(FON, [-3.4, 1.9, -6.5]), add(FON, [3, 1.7, 10]), pushK(f, F_HOOK_CUT, 0.0016) * Pp(f, T_FLAG), { fov: 50, roll: -0.03 });
// shot 2: by the lamp shed at Calais: Bleriot and his car lamps, then the glide over to the crashed plane; punch on "crashing"
const S2a = (f: number) => dolly(add(BLE_SHED, [-3.6, 1.6, 6.4]), add(BLE_SHED, [0.6, 1.3, 0]), pushK(f, 196, 0.0016) * Pp(f, T_LAMPS), { fov: 44, roll: 0.03 });
const S2b = (f: number) => dolly(add(BLE_SHED, [-2.0, 2.6, 13]), add(SHED_WRECK, [-3.0, 1.0, 0]), pushK(f, fr(T_FAMOUS) - 6, 0.0014) * Pp(f, T_CRASHING), { fov: 46, roll: 0.03 });
// shot 3: London: the newsboy and his poster; punch on "thousand", "Channel"
const S3a = (f: number) => dolly(add(NEWS, [-2.4, 1.7, 7.4]), add(NEWS, [0.6, 1.5, 0]), pushK(f, 342, 0.0016) * Pp(f, T_THOUSAND) * Pp(f, T_CHANNEL), { fov: 44, roll: -0.03 });
// shot 4: low over the sea beside Latham's plane: the engine dies, it drops onto the water; punch on "died"
const S4a = (f: number) => {
  const x = lathamAt(Math.min(f / FPS, T_DROPPING)).p[0];
  return dolly([x - 6, 3.2, LATHAM[2] + 24], [x + 4, 2.4, LATHAM[2]], pushK(f, 468, 0.0012) * Pp(f, T_DIED) * Pp(f, T_DROPPING), { fov: 46, roll: 0.03 });
};
// shot 5 (golden): Calais beach at dawn, side on to the take-off run; punch on "lifts"
const S5a = (f: number) => {
  const z = Math.min(planeAt(5, f / FPS)!.p[2], 6);
  return dolly([PAD[0] - 15, SAND_Y + 2.2, z - 3], [PAD[0], SAND_Y + 2.0, z + 1], pushK(f, 600, 0.0012) * Pp(f, T_LIFTS), { fov: 48, roll: 0.03 });
};
// shot 6 (golden): on the destroyer's deck, the plane overhead and away; punch on "destroyer", "guide"
const S6a = (f: number) => { const d = desAt(f / FPS); return dolly(add(d, [-16, DES_DECK + 1.2, -10]), add(d, [0, DES_DECK + 4, -4]), pushK(f, 708, 0.0014) * Pp(f, T_DESTROYER) * Pp(f, T_GUIDE), { fov: 50, roll: -0.03 }); };
// shot 7: alongside him in the mist: nothing but grey sea; punch on "ten", "grey"
const S7a = (f: number) => dolly(pl(7, f, [8.5, 2.0, 2.5]), pl(7, f, [0.2, 1.7, -0.6]), pushK(f, 790, 0.0016) * Pp(f, T_TEN) * Pp(f, T_GREY), { fov: 46, roll: 0.03 });
// shot 8: behind him: the cliffs on his left, the wind pushing him east; punch on "cliffs", "east"
const S8a = (f: number) => dolly(pl(8, f, [9, 4.5, 20]), pl(8, f, [-4, -0.6, -12]), pushK(f, 948, 0.0012) * Pp(f, T_CLIFFS) * Pp(f, T_EAST), { fov: 50, roll: -0.03 });
// shot 9: on the meadow, low behind Fontaine and his flag, the plane along the coast; punch on "meadow", "flag"
const S9a = (f: number) => dolly(add(FON, [-2.5, 1.4, -9]), add(FON, [4.5, 3.0, 12]), pushK(f, 1074, 0.0014) * Pp(f, T_MEADOW) * Pp(f, T_FLAG2), { fov: 48, roll: 0.03 });
// shot 10: Fontaine close, the castle behind him; punch on "reporter", "castle"
const S10a = (f: number) => dolly(add(FON, [1.3, 1.65, 6.2]), add(FON, [0.1, 1.5, 0]), pushK(f, 1196, 0.0016) * Pp(f, T_REPORTER) * Pp(f, T_CASTLE), { fov: 42, roll: -0.03 });
// shot 11: wide on the meadow: the turn in from the sea, the engine cut, the drop; punch on "drops"
const S11a = (f: number) => dolly(add(WRECK, [-30, 2.6, 20]), add(WRECK, [2, 5, 2]), pushK(f, 1303, 0.0012) * Pp(f, T_CIRCLES) * Pp(f, T_DROPS), { fov: 52, roll: 0.03 });
// shot 12: low and close by the broken plane: the blade snaps off, Bleriot climbs out; punch on "snap", "unhurt"
const S12a = (f: number) => dolly(add(WRECK, [-9.4, 1.4, 7]), add(WRECK, [-3.4, 1.4, 0.8]), pushK(f, 1411, 0.0016) * Pp(f, T_SNAP) * Pp(f, T_UNHURT), { fov: 46, roll: -0.03 });
// shot 13: London that week: the crowd at the store front, the plane inside; punch on "show", "store"
const S13a = (f: number) => dolly(add(STORE, [-4, 2.0, 15]), add(STORE, [0, 2.4, -3]), pushK(f, 1523, 0.0012) * Pp(f, T_SHOW) * Pp(f, T_STORE), { fov: 48, roll: 0.03 });
// shot 14: the customs officer writes in his ledger by the plane; punch on "logged", "yacht"
const S14a = (f: number) => dolly(add(OFFICER, [0.4, 1.7, 7.2]), add(OFFICER, [0.3, 1.8, 0]), pushK(f, 1637, 0.0016) * Pp(f, T_LOGGED) * Pp(f, T_YACHT), { fov: 44, roll: 0.03 });
// shot 15 (end, golden): from just off the cliff edge back over the meadow: the plane, the people, the castle; punch on "boat"
const S15a = (f: number) => dolly(add(WRECK, [-5, 2.8, 21]), add(WRECK, [-1.3, 1.7, 3]), pushK(f, 1846, 0.0012) * Pp(f, T_OFFICIALLY) * Pp(f, T_BOAT), { fov: 50, roll: -0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: F_HOOK_CUT, cut: true, s: S1b }],
  2: [{ f: 196, s: S2a }, { f: fr(T_FAMOUS) - 6, dur: 30, s: S2b }],
  3: [{ f: 342, s: S3a }],
  4: [{ f: 468, s: S4a }],
  5: [{ f: 600, s: S5a }],
  6: [{ f: 708, s: S6a }],
  7: [{ f: 790, s: S7a }],
  8: [{ f: 948, s: S8a }],
  9: [{ f: 1074, s: S9a }],
  10: [{ f: 1196, s: S10a }],
  11: [{ f: 1303, s: S11a }],
  12: [{ f: 1411, s: S12a }],
  13: [{ f: 1523, s: S13a }],
  14: [{ f: 1637, s: S14a }],
  15: [{ f: 1846, s: S15a }],
};

// impact kicks: [seconds, strength]: the crash puff, Latham hitting the sea, the drop onto the meadow, the blade snapping
const KICKS: [number, number][] = [
  [T_CRASHING - 2 / 30, 0.08], [T_DROPPING - 2 / 30, 0.14], [T_DROPS - 2 / 30, 0.2], [T_SNAP - 2 / 30, 0.1],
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
  { f: F_HOOK_CUT, cInf: 10, focus: at(add(FON, [0, 1.6, 0])) },
  { f: 196, cInf: 12, focus: at(add(BLE_SHED, [0, 1.5, 0])) },
  { f: fr(T_FAMOUS) - 6, dur: 30, cInf: 7, focus: at(add(SHED_WRECK, [-3, 1.2, 0])) },
  { f: 342, cInf: 13, focus: at(add(NEWS, [0, 1.6, 0])) },
  { f: 468, cInf: 0 },
  { f: 708, cInf: 0 },
  { f: 790, cInf: 10, focus: (f) => pl(7, f, [0, 1.8, 0]) },
  { f: 948, cInf: 0 },
  { f: 1074, cInf: 7, focus: at(add(FON, [0, 1.6, 0])) },
  { f: 1196, cInf: 14, focus: at(add(FON, [0, 1.7, 0])) },
  { f: 1303, cInf: 0 },
  { f: 1411, cInf: 12, focus: at(add(WRECK, [-1.6, 1.4, 0.4])) },
  { f: 1523, cInf: 0 },
  { f: 1637, cInf: 13, focus: at(add(OFFICER, [0.6, 1.6, 0])) },
  { f: 1846, cInf: 0 },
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
  { a: 342, b: 468, kit: "lantern", pos: add(NEWS, [-3.6, 0, 4.4]), s: 2.4, yaw: 0.3 },
  { a: 1523, b: 1637, kit: "lantern", pos: add(STORE, [-6.4, 0, 11.6]), s: 2.6, yaw: 0.2 },
  { a: 1411, b: 1523, kit: "grass_large", pos: add(WRECK, [-7.0, 0, 4.6]), s: 0.7, yaw: 0.2 },
  { a: 1637, b: 1846, kit: "plant_bush", pos: add(OFFICER, [3.4, 0, 4.4]), s: 0.9, yaw: -0.3 },
];
