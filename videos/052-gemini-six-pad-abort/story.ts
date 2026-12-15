// Timeline of "The Last 60 Seconds Before Gemini 6 Shut Down on the Pad": shots timed to words.json.
// Four sets in one world, far apart so nothing of one shows in another:
//   the launch pad at the origin: a concrete apron, the launch stand (four pillars and a deck, the engine bells hang
//   below it), the Titan rocket with the Gemini capsule on top, the red umbilical tower beside it with the cable to the
//   rocket's base, the lowered erector lying on the apron, scrub and sand around, the sea far off;
//   the bunker at BUNKER: an open-topped concrete room with a desk row, controllers, a slit window and the big clock;
//   the capsule at CAPSULE: two seats side by side in a dark cabin shell (open at the top for the light);
//   orbit at ORBIT: two capsules nose to nose over the curve of the Earth, a dark starry sky.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2010;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the launch stand: the rocket's base sits on the deck at STAND_Y; pillars at +-PILLAR */
export const STAND_Y = 5, PILLAR = 3;
/** the rocket: radius, top of the first stage, top of the second stage (the capsule sits above) */
export const ROCKET_R = 1.5, STAGE1 = STAND_Y + 21, STAGE2 = STAGE1 + 8;
/** the umbilical tower: its centre, its height; the cable runs from the tower at PLUG_TOWER to the rocket at PLUG_ROCKET */
export const TOWER: V3 = [9, 0, -2.5];
export const TOWER_H = 30;
export const PLUG_ROCKET: V3 = [ROCKET_R + 0.02, STAND_Y + 1.3, 0.3];
export const PLUG_TOWER: V3 = [TOWER[0] - 1.3, STAND_Y + 3.2, TOWER[2] + 0.8];
/** the concrete bunker the controllers watch from (the dome far off at BUNKER_OUT; the room set at BUNKER) */
export const BUNKER_OUT: V3 = [-150, 0, -110];
export const BUNKER: V3 = [0, 0, -1500];
export const B = (x: number, y: number, z: number): V3 => [BUNKER[0] + x, BUNKER[1] + y, BUNKER[2] + z];
/** the capsule cabin set: Schirra (left seat, -x) and Stafford (right seat, +x) */
export const CAPSULE: V3 = [1500, 0, 0];
export const C = (x: number, y: number, z: number): V3 => [CAPSULE[0] + x, CAPSULE[1] + y, CAPSULE[2] + z];
export const SEAT_X = 0.48, SEAT_Y = 0.42;
/** orbit: the two capsules nose to nose around ORBIT, the Earth's centre far below */
export const ORBIT: V3 = [-1500, 0, 0];
export const EARTH_R = 1300, EARTH_DOWN = 60;

// story beats (seconds on the voice clock)
export const T_ROCKET = 1.95, T_ROARED = 3.27, T_LIFE = 3.65, T_STOPPED = 4.56;
export const T_DECEMBER = 5.7, T_FLORIDA = 6.41, T_WALLY = 7.1, T_STAFFORD = 8.22, T_CHASE = 9.07, T_SEVEN = 9.78;
export const T_NOONE = 10.56, T_ORBIT = 12.07, T_CREW = 12.9, T_SURE = 13.26, T_DAY = 14.07;
export const T_SIXTY = 14.66, T_CLEAR = 16.34, T_TEAM = 16.91, T_BUNKER = 18.25;
export const T_TEN = 18.89, T_SCHIRRA = 20.0, T_HAND = 20.85, T_RING = 21.38, T_SEATS = 22.88;
export const T_ZERO = 23.62, T_ENGINES = 25.04, T_LIT = 25.49, T_FIRE = 25.89, T_ROLLED = 26.25, T_PAD = 26.95;
export const T_ONE = 27.7, T_SECOND = 27.93, T_SILENT = 28.81;
export const T_PLUG = 29.77, T_FELL = 30.09, T_BASE = 31.0, T_SOON = 31.48, T_CLOCK = 32.73, T_STARTED = 33.02, T_LIFTED = 33.95;
export const T_RULES = 35.08, T_PULL = 35.6, T_FALLING = 36.6, T_BLOWS = 37.33;
export const T_BUT = 38.15, T_FELT = 38.67, T_MOVEMENT = 38.95, T_KEPT = 39.95, T_STILL = 40.23;
export const T_STAFF2 = 41.12, T_SEATS2 = 42.26, T_OXYGEN = 43.59, T_FIRE2 = 44.61;
export const T_FOUND = 46.06, T_PLASTIC = 46.4, T_COVER = 47.17, T_ENGINE = 48.26, T_FACTORY = 48.79;
export const T_THREE = 50.15, T_FLEW = 51.1, T_PARKED = 51.8, T_FOOT = 52.42, T_SEVEN2 = 53.35;
export const T_NEXT = 54.35, T_PLAYED = 55.17, T_JINGLE = 55.49, T_HARMONICA = 56.77, T_MUSIC = 58.15, T_SPACE = 58.71;
export const T_REFUSED = 60.13, T_LEAVE = 60.83, T_SAVED = 61.36, T_PILOT = 62.01, T_TOO = 63.46;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 160), mk(2, 160, 314), mk(3, 314, 436), mk(4, 436, 564), mk(5, 564, 706), mk(6, 706, 800),
  mk(7, 800, 888), mk(8, 888, 970), mk(9, 970, 1046), mk(10, 1046, 1142), mk(11, 1142, 1231), mk(12, 1231, 1359),
  mk(13, 1359, 1501), mk(14, 1501, 1552), mk(15, 1552, 1625), mk(16, 1625, 1785), mk(17, 1785, TOTAL, "golden"),
];
/** crossfades (frames): three days later on the pad (14), up into orbit (15), back to the pad at evening (17) */
export const XFADE: Record<number, number> = { 14: 10, 15: 10, 17: 14 };
export const FLASH_AT = 160;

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
/** which shots are on the pad, in the bunker, in the capsule, in orbit */
export const ON_PAD = new Set([1, 2, 3, 6, 7, 8, 13, 14, 17]);
export const IN_BUNKER = new Set([4, 10]);
export const IN_CAPSULE = new Set([5, 9, 11, 12, 16]);
export const IN_ORBIT = new Set([15]);
/** engine fire 0..1: the hook (lights on "roared", dies on "stopped"), the abort (lights on "engines", out on
 *  "silent"), the launch three days later (on from the start of shot 14) */
export const fireAt = (id: number, t: number) => {
  if (id === 1) return smooth((t - (T_ROARED - 0.1)) / 0.25) * (1 - smooth((t - (T_STOPPED - 0.12)) / 0.25));
  if (id === 6 || id === 7) return smooth((t - (T_ENGINES - 0.08)) / 0.3) * (1 - smooth((t - (T_SILENT - 0.12)) / 0.25));
  if (id === 14) return 1;
  return 0;
};
/** smoke left on the pad after a shutdown: 0 none .. 1 thick, thinning over a few seconds */
export const smokeAt = (id: number, t: number) => {
  if (id === 1) return smooth((t - T_ROARED) / 0.5);
  if (id === 6 || id === 7) return smooth((t - T_ENGINES) / 0.6);
  if (id === 8) return 1 - 0.5 * smooth((t - 29.4) / 4);
  if (id === 14) return 1;
  return 0;
};
/** the rocket's lift above the stand: only in shot 14 (three days later) */
export const riseAt = (id: number, t: number) => (id === 14 ? 4.5 * Math.max(0, t - 50.25) ** 2 : 0);
/** the umbilical plug: 0 in the rocket, 1 fallen (dangling from the tower) */
export const plugOut = (id: number, t: number) => {
  if (id === 1 || id === 2 || id === 3 || id === 6) return 0;
  if (id === 7) return 0;
  if (id === 8) return smooth((t - (T_FELL - 0.12)) / 0.45);
  return 1;
};
/** the capsule clock: seconds shown by the sweep hand (starts on "started" in shot 9) */
export const clockAt = (t: number) => Math.max(0, t - (T_STARTED - 0.1));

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

/** where the people stand on the pad */
export const WALK_Z = 11;
export const walkX = (t: number) => 11.5 - 1.05 * (t - 5.3);
export const CREW_AT: V3 = [0, 0, 7.4];
export const COVER_AT: V3 = [1.3, 0, 2.6];
export const END_AT: V3 = [5.2, 0, 14.6];

// shot 1 (hook): low and wide on the pad: the rocket lights up and stops; punch on "roared", "stopped"
const S1a = (f: number) => dolly([20, 1.8, 52], [0, 17, 0], pushK(f, 0, 0.0012) * Pp(f, T_ROARED) * Pp(f, T_STOPPED), { fov: 52, roll: 0.03 });
// shot 2: on the apron: Schirra and Stafford walk to the stand; punch on "Wally", "Seven"
const S2a = (f: number) => dolly([walkX(f / FPS) + 7.5, 1.5, 21.5], [walkX(f / FPS) - 0.5, 2.6, 8.5], pushK(f, 160, 0.0014) * Pp(f, T_WALLY) * Pp(f, T_SEVEN), { fov: 48, roll: -0.03 });
// shot 3: under the rocket: the pad crew look up at it, proud; punch on "orbit", "day"
const S3a = (f: number) => dolly([4.2, 1.2, 15.5], [0, 3.6, 4], pushK(f, 314, 0.0014) * Pp(f, T_ORBIT) * Pp(f, T_DAY), { fov: 52, roll: 0.03 });
// shot 4: the bunker: controllers at the desk, the clock and the slit window on the side wall; punch on "sixty", "bunker"
const S4a = (f: number) => dolly(B(3.4, 2.4, 6.2), B(-1.4, 1.5, -1.8), pushK(f, 436, 0.0016) * Pp(f, T_SIXTY) * Pp(f, T_BUNKER), { fov: 46, roll: -0.03 });
// shot 5: the capsule: the two astronauts side by side, Schirra's hand by the ring; punch on "ten", "ring"
const S5a = (f: number) => dolly(C(0.2, 1.3, 4.3), C(-0.1, 0.95, 0), pushK(f, 564, 0.0016) * Pp(f, T_TEN) * Pp(f, T_RING), { fov: 42, roll: 0.03 });
// shot 6: far and wide: fire rolls across the pad; punch on "lit", "rolled"
const S6a = (f: number) => dolly([30, 4, 66], [0, 12, 0], pushK(f, 706, 0.0012) * Pp(f, T_LIT) * Pp(f, T_ROLLED), { fov: 46, roll: -0.03 });
// shot 7: close on the stand: the fire under the engines, then silence; punch on "silent"
const S7a = (f: number) => dolly([9, 2.2, 19], [0, 5, 0], pushK(f, 800, 0.0016) * Pp(f, T_SILENT), { fov: 46, roll: 0.03 });
// shot 8: at the rocket's base: the plug drops out; punch on "fell"
const S8a = (f: number) => dolly([4.6, 4.8, 16.5], [4.6, 5.9, -1], pushK(f, 888, 0.0016) * Pp(f, T_FELL), { fov: 48, roll: -0.03 });
// shot 9: in the capsule: the clock in the foreground starts to run; punch on "started"
const S9a = (f: number) => dolly(C(1.0, 1.35, 2.7), C(0.3, 1.25, 0), pushK(f, 970, 0.0016) * Pp(f, T_STARTED), { fov: 44, roll: 0.03 });
// shot 10: the bunker: the controllers stare at the window; punch on "pull", "blows"
const S10a = (f: number) => dolly(B(1.8, 2.1, 4.2), B(-1.2, 1.35, -1.8), pushK(f, 1046, 0.0016) * Pp(f, T_PULL) * Pp(f, T_BLOWS), { fov: 44, roll: 0.03 });
// shot 11: close on Schirra: his hand stays still by the ring; punch on "movement", "still"
const S11a = (f: number) => dolly(C(-0.35, 1.2, 1.75), C(-SEAT_X, 1.0, 0), pushK(f, 1142, 0.0016) * Pp(f, T_MOVEMENT) * Pp(f, T_STILL), { fov: 42, roll: -0.03 });
// shot 12: close on Stafford: "the seats could have set the cabin on fire"; punch on "oxygen", "fire"
const S12a = (f: number) => dolly(C(0.55, 1.2, 1.9), C(SEAT_X, 1.0, 0), pushK(f, 1231, 0.0016) * Pp(f, T_OXYGEN) * Pp(f, T_FIRE2), { fov: 42, roll: 0.03 });
// shot 13: under the stand: a technician holds up the dust cover; punch on "cover", "factory"
const S13a = (f: number) => dolly([4.4, 1.5, 9.4], [0.7, 2.4, 2.2], pushK(f, 1359, 0.0016) * Pp(f, T_COVER) * Pp(f, T_FACTORY), { fov: 46, roll: -0.03 });
// shot 14: three days later: lift-off, low and wide; the camera tilts up after the rocket; punch on "flew"
const S14a = (f: number) => dolly([26, 1.6, 64], [0, 20 + 0.75 * riseAt(14, f / FPS), 0], pushK(f, 1501, 0.0012) * Pp(f, T_FLEW), { fov: 54, roll: 0.03 });
// shot 15: orbit: the two capsules nose to nose over the Earth; punch on "foot"
const S15a = (f: number) => dolly(add(ORBIT, [0.3, 3.4, 15]), add(ORBIT, [0, -2.6, 0]), pushK(f, 1552, 0.0016) * Pp(f, T_FOOT), { fov: 50, roll: -0.04 });
// shot 16: the capsule: Schirra plays the harmonica, Stafford rings the bells; punch on "jingle", "space"
const S16a = (f: number) => dolly(C(0.05, 1.3, 4.3), C(-0.05, 0.95, 0), pushK(f, 1625, 0.0016) * Pp(f, T_JINGLE) * Pp(f, T_SPACE), { fov: 42, roll: 0.03 });
// shot 17 (end, golden): evening on the pad: the two astronauts look up at the rocket that would not leave; then a
// cut to Schirra close; punch on "too"
const S17a = (f: number) => dolly([9, 1.4, 21], [0, 6, 2], pushK(f, 1785, 0.0012) * Pp(f, T_SAVED), { fov: 52, roll: 0.03 });
export const F_END_CU = fr(T_PILOT) - 3;
const S17b = (f: number) => dolly(add(END_AT, [1.7, 1.55, 3.6]), add(END_AT, [-0.1, 1.5, 0]), pushK(f, F_END_CU, 0.0016) * Pp(f, T_TOO), { fov: 44, roll: -0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 160, s: S2a }],
  3: [{ f: 314, s: S3a }],
  4: [{ f: 436, s: S4a }],
  5: [{ f: 564, s: S5a }],
  6: [{ f: 706, s: S6a }],
  7: [{ f: 800, s: S7a }],
  8: [{ f: 888, s: S8a }],
  9: [{ f: 970, s: S9a }],
  10: [{ f: 1046, s: S10a }],
  11: [{ f: 1142, s: S11a }],
  12: [{ f: 1231, s: S12a }],
  13: [{ f: 1359, s: S13a }],
  14: [{ f: 1501, s: S14a }],
  15: [{ f: 1552, s: S15a }],
  16: [{ f: 1625, s: S16a }],
  17: [{ f: 1785, s: S17a }, { f: F_END_CU, cut: true, s: S17b }],
};

// impact kicks: [seconds, strength]: the hook ignition, the abort ignition, the plug, the warning, the lift-off
const KICKS: [number, number][] = [
  [T_ROARED - 2 / 30, 0.16], [T_LIT - 2 / 30, 0.18], [T_FELL - 2 / 30, 0.1], [T_BLOWS - 2 / 30, 0.1], [T_FLEW - 2 / 30, 0.14],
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
  { f: 160, cInf: 10, focus: (f) => [walkX(f / FPS), 1.6, WALK_Z] },
  { f: 314, cInf: 7, focus: at(add(CREW_AT, [0, 1.6, 0])) },
  { f: 436, cInf: 10, focus: at(B(-1.1, 1.5, -2.4)) },
  { f: 564, cInf: 13, focus: at(C(-0.2, 1.1, 0.1)) },
  { f: 706, cInf: 0 },
  { f: 800, cInf: 7, focus: at([0, 4, 0]) },
  { f: 888, cInf: 8, focus: at([4.6, 5.6, -1]) },
  { f: 970, cInf: 11, focus: at(C(0.6, 1.2, 0.6)) },
  { f: 1046, cInf: 11, focus: at(B(-1.1, 1.5, -2.4)) },
  { f: 1142, cInf: 14, focus: at(C(-SEAT_X, 1.15, 0.1)) },
  { f: 1231, cInf: 14, focus: at(C(SEAT_X, 1.15, 0.1)) },
  { f: 1359, cInf: 11, focus: at(add(COVER_AT, [0, 1.5, 0])) },
  { f: 1501, cInf: 0 },
  { f: 1552, cInf: 0 },
  { f: 1625, cInf: 13, focus: at(C(-0.1, 1.1, 0.1)) },
  { f: 1785, cInf: 0 },
  { f: F_END_CU, cInf: 13, focus: at(add(END_AT, [0, 1.5, 0])) },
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
  { a: 0, b: 160, kit: "plant_bush", pos: [24.5, 0, 47], s: 1.3, yaw: 0.3 },
  { a: 706, b: 800, kit: "plant_bush", pos: [41, 0, 86], s: 1.6, yaw: 0.8 },
  { a: 1501, b: 1552, kit: "plant_bush", pos: [30.5, 0, 59], s: 1.4, yaw: -0.4 },
];
