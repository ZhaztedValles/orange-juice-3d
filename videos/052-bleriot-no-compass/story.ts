// Timeline of "He Flew Across the Channel With No Compass: The Last 30 Minutes (1909)": shots timed to words.json.
// One world, laid out along x: the French coast in the west (x < -700: the beach of Les Baraques with its dunes, a few
// houses and the farm field inland), the open Channel in the middle (the sea everywhere for z > 0), the English coast in
// the east (x > 700: white chalk cliffs along z = 0 rising to CLIFF, the meadow on top and Dover Castle behind it). The
// plane flies along +x, so the English cliffs come up on the pilot's left (-z), as he saw them.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2010;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the sea surface */
export const WATER_Y = -1.0;
/** the French side: the beach runs along z = 0 for x < FR_X1; the sand slopes from y 0 at z = SAND_Z0 into the sea */
export const FR_X1 = -700, SAND_Z0 = -18, SAND_Z1 = 14, SAND_Y = -2.2;
export const sandY = (z: number) => (z <= SAND_Z0 ? 0 : SAND_Y * Math.min(1, (z - SAND_Z0) / (SAND_Z1 - SAND_Z0)));
/** the take-off spot on the beach; the farm field inland where an earlier machine lies wrecked; the village street */
export const BEACH: V3 = [-900, 0, -10];
export const FIELD: V3 = [-1120, 0, -240];
export const STREET: V3 = [-1000, 0, -96];
/** the rival's machine floating in the sea */
export const RIVAL: V3 = [-360, WATER_Y, 330];
/** the English side: cliffs along z = 0 for x > EN_X0, top at CLIFF; the meadow and the castle on top */
export const EN_X0 = 700, CLIFF = 26;
export const MEADOW: V3 = [1000, CLIFF, -60];
export const CASTLE: V3 = [1060, CLIFF, -210];
/** the plane's height of the fuselage centre above the ground when its wheels stand on it */
export const GEAR = 1.42;

// story beats (seconds on the voice clock)
export const T_NINETEEN = 0.65, T_FIRST = 1.84, T_PLANE = 2.73, T_CHANNEL = 3.84, T_WITHOUT = 4.44, T_COMPASS = 4.75;
export const T_LOUIS = 5.69, T_MONEY = 6.88, T_HEADLAMPS = 7.78, T_FLYING = 9.14, T_CRASHING = 10.32;
export const T_NEWSPAPER = 11.35, T_THOUSAND = 12.29, T_POUNDS = 12.72, T_RIVAL = 14.24, T_LANDED = 15.1, T_SEA = 15.69;
export const T_DAWN = 16.68, T_JULY = 17.75, T_TOOK = 18.8, T_OFF = 18.96, T_BEACH = 19.41, T_CALAIS = 19.9;
export const T_THIRTY = 20.69, T_BELOW = 22.21, T_DESTROYER = 23.45, T_DOVER = 24.56, T_WIFE = 25.27, T_BOARD = 25.7;
export const T_MEANT = 27.0, T_FOLLOW = 27.26, T_FASTER = 28.54, T_FELL = 29.43, T_BEHIND = 29.65;
export const T_TWENTY = 30.35, T_GREY = 32.4, T_COASTS = 33.05, T_VANISHED = 33.42;
export const T_MORE = 34.4, T_WROTE = 35.73, T_ALONE = 36.25, T_LOST = 36.73, T_SEA2 = 37.34;
export const T_TEN = 37.85, T_CLIFFS = 39.35, T_LEFT = 40.23, T_WIND = 40.76, T_PUSHED = 41.12, T_COURSE = 41.62;
export const T_TURNED = 42.59, T_COAST = 43.52, T_LOOKING = 43.88, T_LAND = 44.75;
export const T_SIXTY = 45.36, T_MEADOW = 47.05, T_CASTLE = 47.92, T_REPORTER = 48.85, T_WAVING = 49.52, T_FLAG = 50.29;
export const T_TENSEC = 51.04, T_METRES = 52.85, T_CUT = 54.08, T_ENGINE = 54.4, T_DROPPED = 54.85;
export const T_WHEELS = 55.81, T_BUCKLED = 56.21, T_SNAPPED = 57.34, T_CLIMBED = 58.31, T_UNHURT = 58.95;
export const T_WON = 60.08, T_PRIZE = 60.35, T_COMPASS2 = 61.92, T_FOUND = 62.5, T_ENGLAND = 62.84, T_FLAG2 = 63.94;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 168), mk(2, 168, 330), mk(3, 330, 420), mk(4, 420, 492), mk(5, 492, 618, "golden"), mk(6, 618, 752, "golden"),
  mk(7, 752, 802, "golden"), mk(8, 802, 906, "golden"), mk(9, 906, 1030), mk(10, 1030, 1132), mk(11, 1132, 1260),
  mk(12, 1260, 1358), mk(13, 1358, 1450), mk(14, 1450, 1528), mk(15, 1528, 1662), mk(16, 1662, 1800), mk(17, 1800, TOTAL),
];
/** crossfades (frames): to the dawn beach (5), from the golden sea into the grey (9), to the cliff-top meadow (13) */
export const XFADE: Record<number, number> = { 5: 12, 9: 14, 13: 12 };
export const FLASH_AT = 168;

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
/** the plane: fuselage centre, heading (yaw: 0 = +x, pi/2 = -z), pitch (nose up +), roll (right wing down +), whether
 *  the propeller turns, and how broken it is (0 whole, 1 after the landing) */
export type Pose = { p: V3; yaw: number; pitch: number; roll: number; spin: boolean; broken: number };
const V_AIR = 18; // metres per second, about forty miles an hour
/** height of the landing approach above the meadow in shot 15: down to twenty metres, the engine cut, the drop */
export const approachH = (t: number) => {
  const s = t - 50.83;
  if (t < T_CUT) return 27 - 3.9 * s;
  const u = clamp01((t - T_CUT) / (T_DROPPED - T_CUT));
  return (27 - 3.9 * (T_CUT - 50.83)) * (1 - u * u);
};
export const LAND_AT: V3 = [MEADOW[0] - 6, CLIFF + GEAR, MEADOW[2] + 14];
export const planeAt = (id: number, t: number): Pose | null => {
  const P = (p: V3, yaw = 0, pitch = 0.03, roll = 0, spin = true, broken = 0): Pose => ({ p, yaw, pitch, roll, spin, broken });
  switch (id) {
    case 1: return P([-260 + V_AIR * t, 38, 180], 0, 0.03, 0.05 * Math.sin(t * 0.9));
    case 5: { // the take-off run along the beach and the lift-off
      const x = BEACH[0] + 3 * Math.max(0, t - 18.2) ** 2, y = GEAR + 0.9 * Math.max(0, t - 19.3) ** 2;
      return P([x, y, BEACH[2]], 0, 0.12 * smooth((t - 19.0) / 0.6), 0, t > 16.9);
    }
    case 6: return P([-640 + V_AIR * (t - 20.67), 36, 150], 0, 0.03, 0.04 * Math.sin(t));
    case 7: return P([-560 + V_AIR * (t - 25.0), 36, 150]);
    case 8: return P([-530 + V_AIR * (t - 26.7), 36, 150], 0, 0.03, 0.04 * Math.sin(t * 1.1));
    case 9: return P([-430 + V_AIR * (t - 30.2), 36, 170], 0, 0.03, 0.05 * Math.sin(t * 0.8));
    case 10: return P([V_AIR * (t - 34.3), 36, 170], 0, 0.02, 0.06 * Math.sin(t * 1.3));
    case 11: { // the wind pushes him off course: a yaw drift and a wobble starting on the word wind
      const w = smooth((t - (T_WIND - 0.1)) / 0.6);
      return P([480 + V_AIR * (t - 37.7), 34, 170 + 4 * w * (t - T_WIND)], -0.12 * w, 0.03, 0.05 * Math.sin(t) + 0.14 * w * Math.sin((t - T_WIND) * 5) * (1 - smooth((t - T_WIND - 0.8) / 0.6)));
    }
    case 12: { // turning in toward the coast, then along it
      const k = smooth((t - 42.0) / 1.4);
      return P([690 + V_AIR * (t - 42.0), 32, 70 - 20 * k], 0.25 * (1 - k), 0.03, -0.32 * (1 - k) + 0.04 * Math.sin(t));
    }
    case 14: return P([MEADOW[0] - 116, CLIFF + 28, 150 - 14 * (t - 48.33)], Math.PI / 2 + 0.5, 0.02, -0.1);
    case 15: { // over the cliff edge, down to twenty metres, engine off, the drop
      const s = t - 50.83, z = Math.max(LAND_AT[2], MEADOW[2] + 82 - 17 * s), h = approachH(t), down = t >= T_DROPPED;
      const bump = down ? 0.12 * Math.exp(-(t - T_DROPPED) * 6) * Math.sin((t - T_DROPPED) * 30) : 0;
      return P([LAND_AT[0], CLIFF + GEAR + h, z], Math.PI / 2, down ? -0.06 + bump : 0.05, 0.03 * Math.sin(t * 1.4), t < T_CUT - 0.07, down ? 1 : 0);
    }
    case 16: case 17: return P(LAND_AT, Math.PI / 2, -0.06, 0.05, false, 1);
  }
  return null;
};
/** the rival's machine (shot 4) and the earlier wreck in the farm field (shot 2): the second plane */
export const plane2At = (id: number, t: number): Pose | null => {
  if (id === 2) return { p: [FIELD[0] + 3.5, 1.2, FIELD[2] - 7], yaw: 2.4, pitch: -0.42, roll: 0.36, spin: false, broken: 1 };
  if (id === 4) return { p: [RIVAL[0], WATER_Y + 0.55 + 0.12 * Math.sin(t * 1.8), RIVAL[2]], yaw: 0.5, pitch: -0.05 + 0.03 * Math.sin(t * 1.5), roll: 0.06 * Math.sin(t * 1.2), spin: false, broken: 0 };
  return null;
};
/** the destroyer Escopette steaming for Dover (+x) at about seven metres a second */
export const shipAt = (id: number, t: number): V3 | null => {
  if (id === 6) return [-610 + 7 * (t - 20.67), WATER_Y, 150];
  if (id === 7) return [-580 + 7 * (t - 25.0), WATER_Y, 150];
  if (id === 8) return [-545 + 7 * (t - 26.7), WATER_Y, 150];
  return null;
};
/** grey haze over the sea, 0 clear .. 1 lost: closes in on "grey" (shot 9), stays through 10, lifts on "cliffs" (11) */
export const greyAt = (id: number, t: number) => {
  if (id === 9) return smooth((t - (T_GREY - 0.6)) / 1.6);
  if (id === 10) return 1;
  if (id === 11) return 1 - 0.75 * smooth((t - (T_CLIFFS - 1.2)) / 1.4);
  if (id === 12) return 0.25;
  return 0;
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
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const Pp = (f: number, t: number) => pushK(f, fr(t) - 3, 0, 0.005, 30);
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** a point offset from the plane of shot id at frame f */
const onPlane = (id: number, f: number, d: V3): V3 => add(planeAt(id, f / FPS)!.p, d);
const onShip = (id: number, f: number, d: V3): V3 => add(shipAt(id, f / FPS)!, d);

/** where the people stand */
export const BLERIOT_FIELD: V3 = [FIELD[0] - 0.8, 0, FIELD[2] + 1.6];
export const NEWSBOY_AT: V3 = [STREET[0], 0, STREET[2]];
export const FONTAINE_AT: V3 = [MEADOW[0] - 6, CLIFF, MEADOW[2] + 2];
export const ALICE_DECK: V3 = [-6, 2.9, 1.4]; // on the destroyer, relative to its centre at the waterline

// shot 1 (hook): beside the little monoplane over the open sea; punch on "Channel", "compass"
const S1a = (f: number) => dolly(onPlane(1, f, [9.5, 3.2, 13]), onPlane(1, f, [-0.8, 0.3, 0]), pushK(f, 0, 0.0016) * Pp(f, T_CHANNEL) * Pp(f, T_COMPASS), { fov: 44, roll: 0.03 });
// shot 2: the farm field: Bleriot with one of his car headlamps beside a wrecked machine; punch on "headlamps", "crashing"
const S2a = (f: number) => dolly(add(BLERIOT_FIELD, [3.0, 1.6, 6.6]), add(BLERIOT_FIELD, [0.5, 1.3, -1.0]), pushK(f, 168, 0.0016) * Pp(f, T_HEADLAMPS) * Pp(f, T_CRASHING), { fov: 46, roll: -0.03 });
// shot 3: the village street: a newsboy holds up the paper with the prize; punch on "thousand"
const S3a = (f: number) => dolly(add(NEWSBOY_AT, [1.0, 1.2, 4.6]), add(NEWSBOY_AT, [0.3, 1.25, 0]), pushK(f, 330, 0.0018) * Pp(f, T_THOUSAND), { fov: 44, roll: 0.03 });
// shot 4: the rival sits on his machine floating in the sea; punch on "landed"
const S4a = (f: number) => dolly(add(RIVAL, [6.5, 2.8, 8.5]), add(RIVAL, [0, 1.2, 0]), pushK(f, 420, 0.0016) * Pp(f, T_LANDED), { fov: 46, roll: -0.03 });
// shot 5 (golden, dawn): low on the beach, the crowd behind, the plane runs and lifts off; punch on "off", "Calais"
const S5a = (f: number) => dolly([BEACH[0] + 24, 2.2, BEACH[2] + 10], [BEACH[0] + 5, 2.4, BEACH[2] - 3], pushK(f, 492, 0.0012) * Pp(f, T_OFF) * Pp(f, T_CALAIS), { fov: 50, roll: 0.03 });
// shot 6 (golden): from the side, high: the plane above, the destroyer below; punch on "destroyer", "Dover"
const S6a = (f: number) => {
  const pl = planeAt(6, f / FPS)!.p, sh = shipAt(6, f / FPS)!, mid: V3 = [(pl[0] + sh[0]) / 2, 19, 150];
  return dolly(add(mid, [-6, 2, 60]), mid, pushK(f, 618, 0.0012) * Pp(f, T_DESTROYER) * Pp(f, T_DOVER), { fov: 50, roll: -0.03 });
};
// shot 7 (golden): on the destroyer's deck: his wife looks up and waves; punch on "board"
const S7a = (f: number) => dolly(onShip(7, f, add(ALICE_DECK, [4.4, 1.0, 4.8])), onShip(7, f, add(ALICE_DECK, [0, 1.6, 0])), pushK(f, 752, 0.002) * Pp(f, T_BOARD), { fov: 46, roll: 0.03 });
// shot 8 (golden): level with the plane, the ship sliding back below; punch on "faster", "behind"
const S8a = (f: number) => dolly(onPlane(8, f, [-6, -2, 44]), onPlane(8, f, [-4, -8, 0]), pushK(f, 802, 0.0012) * Pp(f, T_FASTER) * Pp(f, T_BEHIND), { fov: 50, roll: 0.03 });
// shot 9: ahead of the plane, looking back at France: the grey closes in; punch on "grey", "vanished"
const S9a = (f: number) => dolly([-300, 40, 196], onPlane(9, f, [0, 0.2, 0]), pushK(f, 906, 0.0014) * Pp(f, T_GREY) * Pp(f, T_VANISHED), { fov: 42, roll: -0.03 });
// shot 10: close on Bleriot in the cockpit, nothing but grey around; punch on "alone", "lost"
const S10a = (f: number) => dolly(onPlane(10, f, [-3.4, 1.9, 2.9]), onPlane(10, f, [0.2, 0.55, 0]), pushK(f, 1030, 0.002) * Pp(f, T_ALONE) * Pp(f, T_LOST), { fov: 42, roll: 0.03 });
// shot 11: behind and beside: the white cliffs come out of the haze on the left; punch on "cliffs", "wind"
const S11a = (f: number) => dolly(onPlane(11, f, [-15, 4.5, 8]), onPlane(11, f, [30, -3, -16]), pushK(f, 1132, 0.0012) * Pp(f, T_CLIFFS) * Pp(f, T_WIND), { fov: 50, roll: -0.03 });
// shot 12: from out at sea: he turns and flies along the cliffs; punch on "turned", "land"
const S12a = (f: number) => dolly(onPlane(12, f, [-8, 3, 34]), onPlane(12, f, [8, -2, -12]), pushK(f, 1260, 0.0012) * Pp(f, T_TURNED) * Pp(f, T_LAND), { fov: 50, roll: 0.03 });
// shot 13: the cliff-top meadow, Dover Castle on the hill behind, a man with a flag; punch on "meadow", "castle"
const S13a = (f: number) => dolly([MEADOW[0] - 2, CLIFF + 4.5, MEADOW[2] + 34], [MEADOW[0] + 2, CLIFF + 6, MEADOW[2] - 60], pushK(f, 1358, 0.0012) * Pp(f, T_MEADOW) * Pp(f, T_CASTLE), { fov: 50, roll: -0.03 });
// shot 14: low, close on the reporter waving the huge flag at the sky; punch on "waving", "flag"
const S14a = (f: number) => dolly(add(FONTAINE_AT, [2.4, 1.3, -9.0]), add(FONTAINE_AT, [-1.4, 2.3, 0]), pushK(f, 1450, 0.002) * Pp(f, T_WAVING) * Pp(f, T_FLAG), { fov: 48, roll: 0.03 });
// shot 15: on the meadow, side on: the plane comes in over the cliff edge, the engine stops, it drops; punch on "cut"
const S15a = (f: number) => {
  const pl = planeAt(15, f / FPS)!.p;
  return dolly([MEADOW[0] + 40, CLIFF + 2.2, MEADOW[2] + 36], [pl[0], CLIFF + 1 + 0.5 * (pl[1] - CLIFF), pl[2]], pushK(f, 1528, 0.0012) * Pp(f, T_CUT), { fov: 50, roll: -0.03 });
};
// shot 16: closer: the bent wheels, the broken propeller; cut to Bleriot standing beside it; punch on "snapped", "unhurt"
const S16a = (f: number) => dolly(add(LAND_AT, [6.5, 0.6, 5.5]), add(LAND_AT, [-0.6, -0.4, 0.6]), pushK(f, 1662, 0.0016) * Pp(f, T_BUCKLED) * Pp(f, T_SNAPPED), { fov: 46, roll: 0.03 });
export const F_CLIMB = fr(T_CLIMBED) - 3;
const S16b = (f: number) => dolly(add(LAND_AT, [5.2, 0.4, 5.4]), add(LAND_AT, [1.8, -0.2, 2.6]), pushK(f, F_CLIMB, 0.002) * Pp(f, T_UNHURT), { fov: 44, roll: -0.03 });
// shot 17 (end): the meadow fills with people: Bleriot and the reporter with the flag; then close on the two of them
// and the flag; punch on "prize", "flag"
const S17a = (f: number) => dolly(add(LAND_AT, [12, 1.6, 12]), add(LAND_AT, [-1.0, 0.2, 2.6]), pushK(f, 1800, 0.0012) * Pp(f, T_PRIZE), { fov: 50, roll: 0.03 });
export const F_END_CLOSE = fr(T_FOUND) - 3;
export const DUO_AT: V3 = [LAND_AT[0] + 2.6, CLIFF, LAND_AT[2] + 4.4];
const S17b = (f: number) => dolly(add(DUO_AT, [1.2, 1.5, 6.8]), add(DUO_AT, [0, 1.85, 0]), pushK(f, F_END_CLOSE, 0.002) * Pp(f, T_FLAG2), { fov: 44, roll: -0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 168, s: S2a }],
  3: [{ f: 330, s: S3a }],
  4: [{ f: 420, s: S4a }],
  5: [{ f: 492, s: S5a }],
  6: [{ f: 618, s: S6a }],
  7: [{ f: 752, s: S7a }],
  8: [{ f: 802, s: S8a }],
  9: [{ f: 906, s: S9a }],
  10: [{ f: 1030, s: S10a }],
  11: [{ f: 1132, s: S11a }],
  12: [{ f: 1260, s: S12a }],
  13: [{ f: 1358, s: S13a }],
  14: [{ f: 1450, s: S14a }],
  15: [{ f: 1528, s: S15a }],
  16: [{ f: 1662, s: S16a }, { f: F_CLIMB, cut: true, s: S16b }],
  17: [{ f: 1800, s: S17a }, { f: F_END_CLOSE, cut: true, s: S17b }],
};

// impact kicks: [seconds, strength]: the crash in the field, the rival's splash, the drop onto the meadow, the propeller
const KICKS: [number, number][] = [
  [T_CRASHING - 2 / 30, 0.12], [T_LANDED - 2 / 30, 0.12], [T_DROPPED - 2 / 30, 0.2], [T_SNAPPED - 2 / 30, 0.12],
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
  { f: 0, cInf: 10, focus: (f) => onPlane(1, f, [0, 0.6, 0]) },
  { f: 168, cInf: 12, focus: at(add(BLERIOT_FIELD, [0, 1.6, 0])) },
  { f: 330, cInf: 13, focus: at(add(NEWSBOY_AT, [0, 1.2, 0])) },
  { f: 420, cInf: 7, focus: at(add(RIVAL, [0, 1.4, 0])) },
  { f: 492, cInf: 0 },
  { f: 752, cInf: 13, focus: (f) => onShip(7, f, add(ALICE_DECK, [0, 1.6, 0])) },
  { f: 802, cInf: 0 },
  { f: 1030, cInf: 12, focus: (f) => onPlane(10, f, [-0.3, 0.6, 0]) },
  { f: 1132, cInf: 0 },
  { f: 1450, cInf: 13, focus: at(add(FONTAINE_AT, [0, 1.6, 0])) },
  { f: 1528, cInf: 0 },
  { f: 1662, cInf: 10, focus: at(add(LAND_AT, [0, -0.4, 0.6])) },
  { f: F_CLIMB, cInf: 12, focus: at(add(LAND_AT, [1.8, 0.2, 2.6])) },
  { f: 1800, cInf: 5, focus: at(add(LAND_AT, [-1.0, 0.2, 2.6])) },
  { f: F_END_CLOSE, cInf: 13, focus: at(add(DUO_AT, [0, 1.6, 0])) },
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
  { a: 168, b: 330, kit: "plant_bush", pos: add(BLERIOT_FIELD, [4.6, 0, 4.2]), s: 0.9, yaw: 0.4 },
  { a: 330, b: 420, kit: "lantern", pos: add(NEWSBOY_AT, [-1.5, 0, 2.6]), s: 0.6, yaw: 0.3 },
  { a: 1358, b: 1450, kit: "plant_bush", pos: [MEADOW[0] - 6.5, CLIFF, MEADOW[2] + 27], s: 1.0, yaw: -0.3 },
  { a: 1662, b: 1800, kit: "plant_bush", pos: add(LAND_AT, [5.4, -GEAR, 2.2]), s: 0.8, yaw: 0.2 },
];

/** a point given in the plane's own frame (+x nose, +y up, z along the span) placed in the world by a pose
 *  (the same Euler order "YZX" world.ts uses: roll about x, then pitch about z, then yaw about y) */
export const planePoint = (q: Pose, l: V3): V3 => {
  let [x, y, z] = l;
  const cr = Math.cos(q.roll), sr = Math.sin(q.roll);
  [y, z] = [y * cr - z * sr, y * sr + z * cr];
  const cp = Math.cos(q.pitch), sp = Math.sin(q.pitch);
  [x, y] = [x * cp - y * sp, x * sp + y * cp];
  const cy = Math.cos(q.yaw), sy = Math.sin(q.yaw);
  [x, z] = [x * cy + z * sy, -x * sy + z * cy];
  return [q.p[0] + x, q.p[1] + y, q.p[2] + z];
};
