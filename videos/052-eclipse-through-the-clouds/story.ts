// Timeline of "The Last 302 Seconds Before Einstein Became Famous": shots timed to words.json.
// Three sets in one world, far apart so nothing of one shows in another:
//   the island at the origin: Principe's cocoa plantation on a green hillside (the telescope on its stand at TEL with
//   the plate table and the metronome beside it, an open-sided hut, the plantation house, palms, the sea for z > SHORE_Z);
//   the steamer far out at sea at STEAMER (the voyage of the hook);
//   the town at TOWN: a stone court and a street of houses (Cambridge in shots 3-4, London in shots 13-14).
// The eclipse darkness is a multiply layer over the frame (darkAt, Video.tsx); the eclipsed sun, the moon and the stars
// are placed per shot relative to the camera (SKY) so they sit where the frame needs them.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2010;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the sea surface and the sea bed; the island's shore line (land for z < SHORE_Z) */
export const WATER_Y = -1.2, BED_Y = -6, SHORE_Z = 46;
/** the telescope stand (centre of its base) and the people around it */
export const TEL: V3 = [0, 0, 0];
export const EDD_AT: V3 = [0.95, 0, 1.55];
export const COT_AT: V3 = [-1.05, 0, 1.45];
/** the plate table (right of the telescope) and the metronome table (left) */
export const PLATES: V3 = [2.05, 0, 1.15];
export const METRO: V3 = [-1.85, 0, 0.95];
export const TABLE_H = 0.92;
/** the open-sided hut behind the telescope (centre of its floor) */
export const HUT: V3 = [9.5, 0, -3.5];
/** the steamer out at sea (keel centre, bow toward +z) */
export const STEAMER: V3 = [-700, WATER_Y, 800];
export const DECK_Y = WATER_Y - 1.2 + 3.8;
/** the town: origin of the court and the street */
export const TOWN: V3 = [0, 0, -1500];
export const Tn = (x: number, y: number, z: number): V3 => [TOWN[0] + x, TOWN[1] + y, TOWN[2] + z];

// story beats (seconds on the voice clock)
export const T_SAILED = 2.29, T_AFRICA = 3.31, T_WATCH = 3.88, T_ECLIPSE = 4.09, T_BARELY = 5.26, T_LOOKED = 5.6;
export const T_ARTHUR = 6.54, T_CAMBRIDGE = 7.38, T_EINSTEIN = 8.51, T_BENDS = 10.3, T_STARS = 10.93, T_TOTAL = 12.53, T_SHOW = 13.43;
export const T_PRINCIPE = 15.5, T_CLOCKMAKER = 16.4, T_COTTINGHAM = 17.3, T_TELESCOPE = 18.23, T_FARM = 19.34;
export const T_RAIN = 21.45, T_NOON = 22.52, T_HALF = 23.57, T_SUN = 24.84, T_CLOUD = 25.75;
export const T_MOON = 27.18, T_SLID = 27.46, T_COUNT = 28.45, T_THREE = 29.36, T_DARK = 30.77;
export const T_300 = 31.56, T_METRONOME = 32.5, T_TICKED = 33.02, T_SLID2 = 33.91, T_PLATE = 35.0;
export const T_200 = 35.71, T_CLOUDS = 36.35, T_BLACK = 37.62, T_FAITH = 39.24;
export const T_100 = 40.04, T_PLATE2 = 40.73, T_SIXTEEN = 41.62, T_NEVER = 42.62, T_UP = 43.35;
export const T_10 = 44.04, T_THINNED = 45.04, T_STARS2 = 46.23, T_DAYLIGHT = 48.42, T_BURST = 48.88, T_ISLAND = 49.79;
export const T_NOVEMBER = 51.16, T_LONDON = 52.77, T_NEWSPAPER = 53.64, T_ASKEW = 55.3, T_HEAVENS = 55.95;
export const T_EINSTEIN2 = 56.89, T_FAMOUS = 57.64, T_OVERNIGHT = 58.55;
export const T_MAN = 59.8, T_CAUGHT = 60.23, T_STARS3 = 60.67, T_WEIRD = 62.21, T_HUSH = 63.35, T_NATURE = 63.7;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 112), mk(2, 112, 194), mk(3, 194, 292), mk(4, 292, 443), mk(5, 443, 604), mk(6, 604, 808),
  mk(7, 808, 945), mk(8, 945, 1070), mk(9, 1070, 1200), mk(10, 1200, 1320), mk(11, 1320, 1450), mk(12, 1450, 1530),
  mk(13, 1530, 1700, "golden"), mk(14, 1700, 1786, "golden"), mk(15, 1786, TOTAL, "golden"),
];
/** crossfades (frames): from the town to the island (5), from the island to London (13), back to the island (15) */
export const XFADE: Record<number, number> = { 5: 14, 13: 14, 15: 14 };
export const FLASH_AT = 194;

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
/** shots on the island, at sea, in town */
export const ON_ISLAND = new Set([2, 5, 6, 7, 8, 9, 10, 11, 12, 15]);
export const AT_SEA = new Set([1]);
export const IN_TOWN = new Set([3, 4, 13, 14]);
/** how far the moon covers the sun: 0 clear .. 1 total (frame based, so crossfades agree) */
export const cover = (id: number, t: number) => {
  if (id === 7) return smooth((t - (T_MOON - 0.1)) / (T_DARK - 0.05 - T_MOON));
  if (id === 2 || (id >= 8 && id <= 11)) return 1;
  if (id === 12) return 1 - smooth((t - (T_DAYLIGHT - 0.1)) / 0.35);
  return 0;
};
/** eclipse darkness 0..1 and rain greyness 0..1 over the whole frame (Video.tsx multiplies the frame by them) */
export const darkAt = (f: number) => {
  const t = f / FPS, id = shotAt(f).id;
  if (id === 2 || (id >= 8 && id <= 11)) return id === 11 ? 1 - 0.12 * smooth((t - T_THINNED) / 1.0) : 1;
  if (id === 7) { const c = cover(7, t); return 0.35 * smooth(c / 0.9) + 0.65 * smooth((t - (T_DARK - 0.15)) / 0.25); }
  if (id === 12) return 0.88 * (1 - smooth((t - (T_DAYLIGHT - 0.1)) / 0.5));
  return 0;
};
export const greyAt = (f: number) => {
  const t = f / FPS, id = shotAt(f).id;
  if (id !== 6) return 0;
  return 1 - 0.55 * smooth((t - (T_NOON - 0.1)) / 0.6) - 0.45 * smooth((t - (T_SUN - 0.2)) / 0.7);
};
/** rain falls in shot 6 until noon */
export const rainAt = (id: number, t: number) => (id === 6 ? 1 - smooth((t - (T_NOON - 0.3)) / 0.5) : 0);
/** the metronome arm angle (radians) */
export const metroArm = (t: number) => 0.42 * Math.sin(t * Math.PI * 2 * 1.0);
/** the glass plate going into the holder in shot 8 (0 out, 1 in) and the stack of used plates per shot */
export const plateIn = (id: number, t: number) => (id === 8 ? smooth((t - (T_SLID2 - 0.25)) / 0.6) : 0);
export const usedPlates = (id: number, t: number) => {
  if (id === 2) return 6;
  if (id === 8) return 0;
  if (id === 9) return 3;
  if (id === 10) return Math.min(16, 7 + Math.floor(Math.max(0, t - 40.2) * 2.5));
  if (id === 11) return 14;
  if (id === 12 || id === 15) return 16;
  return 0;
};
/** the steamer's roll and the clouds' drift over the sun */
export const steamRoll = (t: number) => 0.03 * Math.sin(t * 1.1);
export const cloudDrift = (id: number, t: number) => (id === 9 ? (t - 37.2) * 1.2 : id === 11 ? 2.6 + (t - 45.6) * 4.0 : id === 7 ? (t - 28.5) * 0.7 : (t - 25) * 0.6);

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

// shot 1 (hook): at sea, side on to the steamer: Eddington at the rail; punch on "Africa"
const S1a = (f: number) => dolly(add(STEAMER, [9.5, 4.4, 9.5]), add(STEAMER, [2.0, 3.4, 5.6]), pushK(f, 0, 0.0016) * Pp(f, T_AFRICA), { fov: 46, roll: 0.03 });
// shot 2 (hook): the eclipse: Eddington bent over his plates under the black sun; punch on "barely"
const S2a = (f: number) => dolly([3.4, 1.55, 6.0], [0.55, 1.75, 0.9], pushK(f, 112, 0.0018) * Pp(f, T_BARELY), { fov: 50, roll: -0.03 });
// shot 3: the Cambridge court: Eddington with Einstein's paper; punch on "Einstein's"
const S3a = (f: number) => dolly(Tn(1.8, 1.65, 5.6), Tn(0, 1.5, 0), pushK(f, 194, 0.0016) * Pp(f, T_EINSTEIN), { fov: 44, roll: 0.03 });
// shot 4: the blackboard: the drawing of light bending round the sun; punch on "bends", "show"
const S4a = (f: number) => dolly(Tn(5.2, 1.85, 4.6), Tn(4.1, 1.7, -1.9), pushK(f, 292, 0.0014) * Pp(f, T_BENDS) * Pp(f, T_SHOW), { fov: 44, roll: -0.03 });
// shot 5: the island: the plantation, the telescope going up; punch on "Cottingham", "telescope"
const S5a = (f: number) => dolly([10, 4.8, 15], [0, 1.6, -0.5], pushK(f, 443, 0.0012) * Pp(f, T_COTTINGHAM) * Pp(f, T_TELESCOPE), { fov: 50, roll: 0.03 });
// shot 6: under the hut roof in the rain; the rain stops, the sun shows; punch on "noon", "sun"
const S6a = (f: number) => dolly(add(HUT, [1.8, 1.7, 9.0]), add(HUT, [-0.4, 1.5, 0.8]), pushK(f, 604, 0.0012) * Pp(f, T_NOON) * Pp(f, T_SUN), { fov: 48, roll: -0.03 });
// shot 7: low under the telescope, looking up: the moon slides over the sun; punch on "count", "dark"
const S7a = (f: number) => dolly([1.6, 0.9, 5.0], [0.0, 4.6, -2.4], pushK(f, 808, 0.0012) * Pp(f, T_COUNT) * Pp(f, T_DARK), { fov: 52, roll: 0.03 });
// shot 8: close: the metronome ticks, Eddington slides in the first plate; punch on "metronome", "plate"
const S8a = (f: number) => dolly([3.6, 1.6, 3.8], [0.0, 1.2, 1.0], pushK(f, 945, 0.0016) * Pp(f, T_METRONOME) * Pp(f, T_PLATE), { fov: 44, roll: -0.03 });
// shot 9: wide and low: clouds drift over the black sun above the two men; punch on "black", "faith"
const S9a = (f: number) => dolly([-5.0, 1.1, 8.0], [-0.3, 3.4, 0.0], pushK(f, 1070, 0.0012) * Pp(f, T_BLACK) * Pp(f, T_FAITH), { fov: 54, roll: 0.03 });
// shot 10: close on Eddington and the growing pile of plates; he never looks up; punch on "sixteen", "never"
const S10a = (f: number) => dolly([2.4, 1.5, 4.6], [1.0, 1.35, 1.5], pushK(f, 1200, 0.0016) * Pp(f, T_SIXTEEN) * Pp(f, T_NEVER), { fov: 42, roll: 0.03 });
// shot 11: the sky: the cloud thins, stars come out round the black sun; punch on "stars"
const S11a = (f: number) => dolly([0.6, 1.6, 5.0], [0.0, 6.4, -1.8], pushK(f, 1320, 0.0012) * Pp(f, T_THINNED) * Pp(f, T_STARS2), { fov: 46, roll: -0.03 });
// shot 12: daylight bursts back over the island; punch on "daylight"
const S12a = (f: number) => dolly([9.5, 3.8, 12.5], [0.2, 2.2, -0.5], pushK(f, 1450, 0.0012) * Pp(f, T_DAYLIGHT), { fov: 50, roll: 0.03 });
// shot 13 (golden): a London street in November: the newsboy waves the paper; punch on "newspaper", "askew"
const S13a = (f: number) => dolly(Tn(-17.6, 1.7, 9.6), Tn(-20, 1.45, 4.0), pushK(f, 1530, 0.0014) * Pp(f, T_NEWSPAPER) * Pp(f, T_ASKEW), { fov: 46, roll: 0.03 });
// shot 14 (golden): the crowd reads and cheers; punch on "famous"
const S14a = (f: number) => dolly(Tn(-25.4, 1.9, 8.2), Tn(-21.6, 1.4, 2.4), pushK(f, 1700, 0.0016) * Pp(f, T_FAMOUS), { fov: 46, roll: -0.03 });
// shot 15 (end, golden): the island at evening: Eddington alone by the telescope, then closer as he looks up at last
const S15a = (f: number) => dolly([4.4, 1.5, 6.6], [0.6, 1.7, 0.8], pushK(f, 1786, 0.0012) * Pp(f, T_CAUGHT), { fov: 46, roll: 0.03 });
export const F_END_CUT = fr(T_WEIRD) - 3;
const S15b = (f: number) => dolly([2.7, 1.5, 4.2], [0.9, 1.75, 1.45], pushK(f, F_END_CUT, 0.0016) * Pp(f, T_HUSH), { fov: 40, roll: -0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 112, s: S2a }],
  3: [{ f: 194, s: S3a }],
  4: [{ f: 292, s: S4a }],
  5: [{ f: 443, s: S5a }],
  6: [{ f: 604, s: S6a }],
  7: [{ f: 808, s: S7a }],
  8: [{ f: 945, s: S8a }],
  9: [{ f: 1070, s: S9a }],
  10: [{ f: 1200, s: S10a }],
  11: [{ f: 1320, s: S11a }],
  12: [{ f: 1450, s: S12a }],
  13: [{ f: 1530, s: S13a }],
  14: [{ f: 1700, s: S14a }],
  15: [{ f: 1786, s: S15a }, { f: F_END_CUT, cut: true, s: S15b }],
};

/** where the sun stands in a shot's frame: degrees right of and above the camera's mean view direction */
export const SKY: Record<number, { rt: number; up: number; size: number }> = {
  2: { rt: -7, up: 15, size: 2.6 }, 7: { rt: 5, up: 4, size: 3.2 }, 9: { rt: 8, up: 13, size: 2.6 }, 11: { rt: 0, up: 3, size: 3.6 },
  12: { rt: -10, up: 16, size: 2.2 }, 15: { rt: -14, up: 9, size: 2.0 },
};

// impact kicks: [seconds, strength]: the darkness falls, the plate goes in, daylight bursts back, the headline
const KICKS: [number, number][] = [
  [T_DARK - 2 / 30, 0.14], [T_PLATE - 2 / 30, 0.08], [T_DAYLIGHT - 2 / 30, 0.16], [T_ASKEW - 2 / 30, 0.1],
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
  { f: 0, cInf: 7, focus: at(add(STEAMER, [2.4, DECK_Y + 1.5, 3.5])) },
  { f: 112, cInf: 12, focus: at(add(EDD_AT, [0, 1.5, 0])) },
  { f: 194, cInf: 12, focus: at(Tn(0, 1.6, 0)) },
  { f: 292, cInf: 10, focus: at(Tn(4.1, 1.7, -1.9)) },
  { f: 443, cInf: 0 },
  { f: 604, cInf: 10, focus: at(add(HUT, [0.7, 1.5, 0.9])) },
  { f: 808, cInf: 0 },
  { f: 945, cInf: 13, focus: at(add(EDD_AT, [0, 1.5, 0])) },
  { f: 1070, cInf: 0 },
  { f: 1200, cInf: 13, focus: at(add(EDD_AT, [0, 1.4, 0])) },
  { f: 1320, cInf: 0 },
  { f: 1530, cInf: 11, focus: at(Tn(-20, 1.5, 4.0)) },
  { f: 1700, cInf: 10, focus: at(Tn(-21.6, 1.5, 2.4)) },
  { f: 1786, cInf: 5, focus: at(add(EDD_AT, [0, 1.5, 0])) },
  { f: F_END_CUT, cInf: 13, focus: at(add(EDD_AT, [0, 1.6, 0])) },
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
  { a: 443, b: 604, kit: "plant_bush", pos: [6.6, 0, 11.2], s: 1.0, yaw: 0.3 },
  { a: 1070, b: 1200, kit: "plant_bush", pos: [-3.4, 0, 6.0], s: 0.9, yaw: 0.4 },
  { a: 1530, b: 1700, kit: "lantern", pos: Tn(-16.4, 0, 7.4), s: 0.6, yaw: -0.3 },
];
