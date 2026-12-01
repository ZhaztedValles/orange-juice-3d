// Timeline of "The Lioness Who Wasn't There": shots timed to words.json. Our cartoon version of a green hillside
// suburb on the northern edge of a big city: a road along x through villas and gardens (z = 0), a forest road branching
// north at FX into the woods (the forest fills z < FOREST_Z), an open field east of the houses (x > FIELD_X) where the
// security camera looks, a chicken yard behind a villa (COOP). Far away on its own stand: the governor's office with its
// plaza, the podium and the picture board (OX).
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 1995;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** road top (a low curb above the grass), its half width; the forest road at x = FX going north; the forest edge */
export const RY = 0.15, RW = 3.5, FX = 30, FOREST_Z = -46;
/** the field east of the houses and the security camera on its pole looking over it */
export const FIELD_X = 46, SECCAM: V3 = [42, 4.2, -6];
/** the chicken yard behind a villa on the south side */
export const COOP: V3 = [-30, 0, 30];
/** the governor's office: plaza centre, building front at z = OFF_Z */
export const OX = 3000, OFF_Z = -12;
/** the barrier across the forest road */
export const BAR_Z = -44;

// story beats (seconds on the voice clock)
export const T_HUNTING = 1.95, T_LIONESS = 2.35, T_ANNOUNCED = 3.48, T_NEVER = 4.28, T_ALL = 4.97;
export const T_SUNDAY = 5.94, T_GREEN = 7.79, T_CITY = 8.94, T_SECURITY = 9.7, T_FILMS = 10.65, T_BIG = 11.29, T_SANDY = 11.81, T_FIELD = 12.61;
export const T_DRIVER = 13.9, T_JUMPED = 14.55, T_FRONT = 15.35, T_CAR = 15.78;
export const T_MONDAY = 16.73, T_GOVERNOR = 17.2, T_LION1 = 18.3, T_FOUND = 19.01, T_CAUGHT = 19.88, T_ALIVE = 20.1;
export const T_OVER = 21.04, T_SEVENTY = 21.31, T_VETS = 23.04, T_POLICE = 23.65, T_ROAD = 24.59, T_ARMY = 25.11, T_COMMANDOS = 25.43;
export const T_FAMILIES = 26.93, T_HOME = 28.07, T_BELGRADE = 29.18, T_FOREST = 29.71, T_SEALED = 30.89;
export const T_DRONES = 31.91, T_SWEEP = 32.31, T_HEAT = 33.12, T_TEAMS = 34.35, T_BAIT = 35.1, T_HIDE = 35.48, T_CAMERAS = 35.73, T_BUSHES = 36.33;
export const T_MAYOR = 37.25, T_CHICKENS = 38.89, T_NIGHT = 39.38, T_NEVER2 = 39.73, T_TOUCHED = 39.98;
export const T_THEN = 40.91, T_OFFICIALS = 42.1, T_LOOK = 42.55, T_PICTURES = 43.23, T_NOT = 44.52, T_LION2 = 44.8, T_BIGCAT = 45.98;
export const T_SOME = 46.96, T_DOG = 48.51, T_OTHERS = 49.3, T_VIDEOS = 49.98, T_CATS = 50.9, T_ASKING = 51.56, T_LIONESS2 = 52.6;
export const T_ONE = 54.05, T_BLURRY = 54.27, T_EMPTIED = 54.88, T_COMMANDOS2 = 56.15, T_TREES = 56.92;
export const T_SO = 57.84, T_LION3 = 59.11, T_DOG2 = 59.91, T_CONFIDENT = 61.08, T_CAT = 61.58, T_TELL = 62.24, T_COMMENTS = 62.8;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 168), mk(2, 168, 401, "golden"), mk(3, 401, 494, "golden"), mk(4, 494, 628), mk(5, 628, 805), mk(6, 805, 954),
  mk(7, 954, 1111), mk(8, 1111, 1224, "golden"), mk(9, 1224, 1406), mk(10, 1406, 1618), mk(11, 1618, 1732),
  mk(12, 1732, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: Sunday evening to Monday (4), into the night yard (8), back to the
 * office (9), the golden end (12) */
export const XFADE: Record<number, number> = { 4: 10, 8: 10, 9: 10, 12: 12 };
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
/** the sandy animal crossing the field in the security camera's view (shot 2): x along the field, z */
export const beastField = (t: number): V3 => [FIELD_X + 8 + (t - 9.3) * 2.6, RY, -24 + (t - 9.3) * 0.3];
/** the driver's car along the road (shot 3) and the animal bounding across in front of it */
export const carX = (t: number) => 6 + (t - 13.3) * 9 * (1 - 0.75 * smooth((t - T_JUMPED + 0.1) / 0.8));
export const leapU = (t: number) => clamp01((t - T_JUMPED + 0.2) / 0.9);
/** the drone over the forest (shot 7): position */
export const droneAt = (t: number): V3 => [FX - 6 + (t - 31.5) * 3.2, 14 + 1.2 * Math.sin(t * 1.3), FOREST_Z - 12 - (t - 31.5) * 0.6];
/** the dog trotting down the street (shot 10): x */
export const dogX = (t: number) => -18 + (t - 46.8) * 2.3;
/** the commandos walking into the trees (shot 11): how far along the forest road */
export const fileZ = (t: number) => BAR_Z - 4 - (t - 53.9) * 1.5;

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
/** the searchers' line at the forest edge in the hook, the bush they close in on */
export const BUSH: V3 = [FX + 9, RY, FOREST_Z + 6];
/** the governor's spokesman at the podium; the picture board */
export const PODIUM: [number, number] = [OX - 1.2, -3.0];
export const BOARD: V3 = [OX + 2.6, 0, -4.2];
/** the family at their villa door (shot 6), the cat owner at a garden gate (shot 10), the cat on the wall (12) */
export const DOOR: [number, number] = [FX - 8, 11.5];
export const OWNER: [number, number] = [6, 4.9];
export const WALL_CAT: V3 = [-2.2, 1.15, 6.2];

// shot 1 (hook): the searchers close in on a bush at the forest edge; a drone overhead; punch on "never"
const S1a = (f: number) => dolly([BUSH[0] - 1.5, 3.2, BUSH[2] + 16], [BUSH[0], 1.6, BUSH[2] + 1], pushK(f, 0, 0.0016) * pushK(f, fr(T_NEVER) - 3, 0, 0.005, 30), { fov: 46, roll: 0.03 });
// shot 2 (golden): the suburb at dusk from above the road; cut to the view past the security camera over the field
export const F_SECCAM = fr(T_SECURITY) - 3;
const S2a = (f: number) => dolly([-30, 21, 26], [6, 2.5, -10], pushK(f, 168, 0.0014), { fov: 48, roll: -0.03 });
const S2b = (f: number) => dolly([SECCAM[0] - 1.6, SECCAM[1] + 1.4, SECCAM[2] + 2.6], [FIELD_X + 15, 0.4, -21], pushK(f, F_SECCAM, 0.0016) * pushK(f, fr(T_SANDY) - 3, 0, 0.004, 30), { fov: 42, roll: 0.03 });
// shot 3 (golden): the driver's car on the road; the animal bounds across in front of it; punch on "jumped"
const S3a = (f: number) => track(carX(f / FPS), [1.8, 1.25, 12.4], [1.8, 1.75, -1.4], pushK(f, 401, 0.0016) * pushK(f, fr(T_JUMPED) - 3, 0, 0.006, 30), { fov: 46, roll: -0.03 });
// shot 4: the governor's office: the spokesman at the podium, a map; punch on "found"
const S4a = (f: number) => dolly([OX + 3.2, 2.2, 7.6], [OX - 0.9, 1.7, -3.0], pushK(f, 494, 0.0016) * pushK(f, fr(T_FOUND) - 3, 0, 0.005, 30), { fov: 44, roll: 0.03 });
// shot 5: the convoy on the suburb road: police cars, vets, the commandos jump down; punch on "commandos"
const S5a = (f: number) => dolly([13, 2.6, 5.6], [0, 1.3, -1.2], pushK(f, 628, 0.0016) * pushK(f, fr(T_COMMANDOS) - 3, 0, 0.005, 30), { fov: 48, roll: -0.03 });
// shot 6: a family hurries in at their door; the camera glides to the barrier across the forest road; punch on "sealed"
const S6a = (f: number) => dolly([DOOR[0] + 4.5, 2.0, DOOR[1] - 8.5], [DOOR[0], 1.4, DOOR[1]], pushK(f, 805, 0.0016), { fov: 46, roll: 0.03 });
const S6b = (f: number) => dolly([FX + 7, 3.0, BAR_Z + 13], [FX - 0.5, 1.6, BAR_Z - 4], pushK(f, 862, 0.0014) * pushK(f, fr(T_SEALED) - 3, 0, 0.005, 30), { fov: 48, roll: 0.03 });
// shot 7: drones over the forest; cut low to the bait and the camera trap at a tree; punch on "bushes"
export const F_BAIT = fr(T_TEAMS) - 3;
const S7a = (f: number) => dolly([FX - 9, 12, FOREST_Z - 2], [FX + 1, 13, FOREST_Z - 17], pushK(f, 954, 0.0014), { fov: 50, roll: -0.03 });
const S7b = (f: number) => dolly([FX + 3.6, 1.1, FOREST_Z - 1.0], [FX + 7.5, 0.9, FOREST_Z - 6.5], pushK(f, F_BAIT, 0.0016) * pushK(f, fr(T_BUSHES) - 3, 0, 0.004, 25), { fov: 46, roll: -0.03 });
// shot 8 (golden, night yard): the animal pads past the chickens by the coop; punch on "never"
const S8a = (f: number) => dolly([COOP[0] + 8.5, 2.2, COOP[2] - 8.5], [COOP[0] - 1.0, 0.8, COOP[2] + 0.2], pushK(f, 1111, 0.0016) * pushK(f, fr(T_NEVER2) - 3, 0, 0.005, 30), { fov: 46, roll: 0.03 });
// shot 9: the office: officials at the picture board; the red cross goes over the picture; punch on "not"
const S9a = (f: number) => dolly([OX + 0.4, 2.0, 6.6], [OX + 2.0, 1.9, -4.0], pushK(f, 1224, 0.0016) * pushK(f, fr(T_NOT) - 3, 0, 0.006, 30), { fov: 44, roll: -0.03 });
// shot 10: a big dog trots down the street; cut to a neighbour holding up a house cat for a phone video
export const F_OTHERS = fr(T_OTHERS) - 3;
const S10a = (f: number) => track(dogX(f / FPS), [2.2, 1.2, 5.0], [0, 0.7, 0.8], pushK(f, 1406, 0.0016) * pushK(f, fr(T_DOG) - 3, 0, 0.005, 25), { fov: 46, roll: 0.03 });
const S10b = (f: number) => dolly([OWNER[0] - 1.4, 1.5, OWNER[1] - 4.6], [OWNER[0] + 0.1, 1.15, OWNER[1]], pushK(f, F_OTHERS, 0.0016) * pushK(f, fr(T_LIONESS2) - 3, 0, 0.005, 30), { fov: 44, roll: -0.03 });
// shot 11: high over the empty forest road; the commandos file into the trees; punch on "emptied"
const S11a = (f: number) => dolly([FX + 26, 30, BAR_Z + 30], [FX - 2, 2, BAR_Z - 14], pushK(f, 1618, 0.0014) * pushK(f, fr(T_EMPTIED) - 3, 0, 0.004, 30), { fov: 46, roll: 0.03 });
// shot 12 (golden): the road at dusk: up the road a big cat shape, a dog, and the cat on the garden wall; the camera
// settles on the cat; punch on "confident"
const S12a = (f: number) => dolly([-6, 1.8, 4.6], [10, 1.2, -3], pushK(f, 1732, 0.0012), { fov: 44, roll: 0.03 });
const S12b = (f: number) => dolly([WALL_CAT[0] + 1.8, 1.7, WALL_CAT[2] + 4.2], [WALL_CAT[0], 1.5, WALL_CAT[2]], pushK(f, 1830, 0.0014) * pushK(f, fr(T_CONFIDENT) - 3, 0, 0.004, 30), { fov: 44, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 168, s: S2a }, { f: F_SECCAM, cut: true, s: S2b }],
  3: [{ f: 401, s: S3a }],
  4: [{ f: 494, s: S4a }],
  5: [{ f: 628, s: S5a }],
  6: [{ f: 805, s: S6a }, { f: 860, dur: 36, s: S6b }],
  7: [{ f: 954, s: S7a }, { f: F_BAIT, cut: true, s: S7b }],
  8: [{ f: 1111, s: S8a }],
  9: [{ f: 1224, s: S9a }],
  10: [{ f: 1406, s: S10a }, { f: F_OTHERS, cut: true, s: S10b }],
  11: [{ f: 1618, s: S11a }],
  12: [{ f: 1732, s: S12a }, { f: 1810, dur: 40, s: S12b }],
};

// impact kicks: [seconds, strength]: "never", the leap, "found", "sealed", the red cross
const KICKS: [number, number][] = [[T_NEVER - 2 / 30, 0.2], [T_JUMPED - 2 / 30, 0.3], [T_FOUND - 2 / 30, 0.15], [T_SEALED - 2 / 30, 0.2], [T_NOT - 2 / 30, 0.2]];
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
  { f: F_SECCAM, cInf: 0 },
  { f: 401, cInf: 10, focus: (f) => [carX(f / FPS), 1.4, -0.9] },
  { f: 494, cInf: 11, focus: at([PODIUM[0], 1.75, PODIUM[1]]) },
  { f: 628, cInf: 0 },
  { f: 805, cInf: 11, focus: at([DOOR[0], 1.6, DOOR[1] - 0.6]) },
  { f: 860, cInf: 0 },
  { f: F_BAIT, cInf: 13, focus: at([FX + 6.2, 0.6, FOREST_Z - 5.0]) },
  { f: 1111, cInf: 12, focus: at([COOP[0] + 0.6, 0.6, COOP[2] - 0.4]) },
  { f: 1224, cInf: 10, focus: at([BOARD[0] - 1.0, 1.75, BOARD[2] + 1.6]) },
  { f: 1406, cInf: 10, focus: (f) => [dogX(f / FPS), 0.6, 0.8] },
  { f: F_OTHERS, cInf: 13, focus: at([OWNER[0], 1.6, OWNER[1]]) },
  { f: 1618, cInf: 0 },
  { f: 1732, cInf: 5, focus: at([WALL_CAT[0], 1.5, WALL_CAT[2]]) },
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
  { a: 805, b: 860, kit: "hedge", pos: [DOOR[0] + 5.6, RY, DOOR[1] - 6.4], s: 1.3 },
  { a: 1111, b: 1224, kit: "plant_bushLarge", pos: [COOP[0] + 6.2, 0, COOP[2] - 4.6], s: 1.1 },
];
