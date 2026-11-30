// Timeline of "The Tunnel for Horses": shots timed to words.json. The English Channel in our cartoon version: the sea
// (y = WY) along x, the white cliffs of England at x = CLIFF_X with a beach and the coach ramp of the imagined tunnel
// at their foot, the artificial island halfway (the origin) with its inn, and the line of iron air chimneys standing
// out of the water along z = 0. Three interiors stand far away on their own: the hall of the French legislature (HALL),
// the lamp-lit coach tunnel of 1802 (TUN), and the concrete service tunnel of 1990 with its last wall of rock (SVC).
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2046;
export const D0 = 3.0; // the island's ground level (m)
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** sea level; the island's radius; the white cliffs (face at x = CLIFF_X, top at CY); the beach in front of them */
export const WY = 0;
export const ISR = 30;
export const CLIFF_X = 262, CY = 42, BEACH_X0 = 226, BEACH_Y = 2.2;
/** the coach ramp on the beach: from the top (x = RAMP_X1) down to the portal (x = RAMP_X0), half width RAMP_W */
export const RAMP_X0 = 232, RAMP_X1 = 250, RAMP_Y0 = 0.2, RAMP_W = 2.6;
/** the island's own ramp: the portal at ISL_PX, the road climbing out toward -x up to the island ground */
export const ISL_PX = 13, ISL_RX = 3;
/** the inn on the island (x, z of its front door, facing +z) */
export const INN: [number, number] = [-9, -9];
/** the air chimneys: x positions along z = 0 (none on the island) */
export const CHIMS: number[] = [];
for (let x = -220; x <= 220; x += 44) if (Math.abs(x) > 40) CHIMS.push(x);
export const CHIM_H = 15, CHIM_R = 1.3;
/** the interiors, far from the sea: the hall (back wall at HALL_Z - 6), the 1802 tunnel, the 1990 service tunnel */
export const HALL_Z = 3000, TUN_Z = -3000, SVC_Z = -4500;
/** the 1802 tunnel: half width, wall top, vault top, lamp height, lamp spacing */
export const TW = 2.8, TWALL = 3.2, TTOP = 4.6, LAMP_Y = 2.7, LAMP_DX = 7;
/** the 1990 tunnel: radius, floor level, the rock wall at x = 0 */
export const SR = 2.5, SFLOOR = 0.5;

// story beats (seconds on the voice clock)
export const T_TWO = 0.53, T_TRAINS = 1.68, T_FRENCHMAN = 3.36, T_HORSES = 4.62, T_CHIMNEYS = 5.56, T_WAVES = 6.58;
export const T_IT = 7.47, T_EIGHTEEN = 7.81, T_PEACE = 10.55, T_ALBERT = 12.56, T_PLANS = 13.88, T_LEGISLATURE = 14.78;
export const T_COACHES = 15.94, T_SEABED = 17.11, T_LAMPS = 19.30;
export const T_HUGE = 20.11, T_STAND = 21.50, T_AIR = 23.04;
export const T_AND = 24.18, T_SANDBANK = 25.36, T_ISLAND = 26.76, T_CHANGE = 28.40;
export const T_THEN = 29.60, T_WAR = 29.82, T_PLANS2 = 30.98, T_DRAWER = 31.84;
export const T_BUT = 32.55, T_PEACE2 = 33.05, T_DIGGERS = 33.95, T_STARTED = 34.42;
export const T_PICTURE = 35.20, T_TROTTING = 36.30, T_RAMP = 36.88, T_INTO = 37.61, T_FLAMES = 38.56;
export const T_HALFWAY = 39.49, T_DAYLIGHT = 40.75, T_ISLAND2 = 41.34, T_INN = 43.06, T_HORSES2 = 43.75, T_SEAGULLS = 44.34, T_BREAD = 45.30;
export const T_SAILORS = 46.12, T_STEER = 46.77, T_CHIMNEYS2 = 47.46, T_LAMPPOSTS = 48.12;
export const T_IN = 50.02, T_REAL = 50.21, T_YEARS = 52.17;
export const T_ON = 53.05, T_DECEMBER = 53.67, T_BRITISH = 55.34, T_FRENCH = 56.31, T_BROKE = 57.08, T_ROCK = 58.54, T_SHOOK = 59.02;
export const T_TODAY = 60.79, T_TRAINS2 = 61.20, T_DARK = 62.23, T_STOPS = 63.58, T_HORSES3 = 64.42;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 222), mk(2, 222, 375), mk(3, 375, 476), mk(4, 476, 601), mk(5, 601, 723), mk(6, 723, 886),
  mk(7, 886, 975), mk(8, 975, 1054), mk(9, 1054, 1183), mk(10, 1183, 1382), mk(11, 1382, 1499), mk(12, 1499, 1590),
  mk(13, 1590, 1822), mk(14, 1822, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: back to the hall (7), out to the cliffs (8), back to the real sea (12),
 * the calm golden end (14) */
export const XFADE: Record<number, number> = { 7: 10, 8: 10, 12: 10, 14: 12 };
export const FLASH_AT = 222;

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
/** the imagined world (chimneys, island, ramp, portal) exists in the hook and the plan / what-if shots, not in the real
 * sea of shot 12 or the golden end */
export const imagined = (id: number) => id !== 12 && id !== 14;
/** coach in the 1802 tunnel: x at time t per shot (it trots toward -x at 3.2 m/s) */
export const tunX = (id: number, t: number) => (id === 1 ? 6 - (t - 0) * 3.2 : id === 4 ? 10 - (t - 15.9) * 3.2 : 6 - (t - 37.5) * 3.6);
/** the coach on the beach ramp (shot 9): x along the road, y on the slope */
export const rampX = (t: number) => RAMP_X1 + 4 - (t - 35.1) * 6.0;
export const roadY = (x: number) => (x >= RAMP_X1 ? BEACH_Y : x <= RAMP_X0 ? RAMP_Y0 : RAMP_Y0 + ((x - RAMP_X0) / (RAMP_X1 - RAMP_X0)) * (BEACH_Y - RAMP_Y0));
/** the coach coming up out of the island's ramp (shot 10): x and y */
export const islX = (t: number) => ISL_PX + 2 - (t - 39.4) * 3.0;
export const islY = (x: number) => (x >= ISL_PX ? D0 - 1.6 : x <= ISL_RX ? D0 : D0 - 1.6 + ((ISL_PX - x) / (ISL_PX - ISL_RX)) * 1.6);
/** the sailing boat of shot 11: x at t (it sails toward -x between the chimneys) */
export const sailX = (t: number) => 104 - (t - 46.0) * 2.6;
/** the last wall of rock (shot 13): radius of the hole, 0 until "broke" */
export const holeR = (t: number) => 0.12 + 0.95 * easeOut(clamp01((t - T_BROKE + 0.1) / 0.5));
/** the plans on the easel: 1 shown, rolled up and gone into the drawer by "drawer" (shot 7) */
export const drawerU = (t: number) => smooth((t - T_PLANS2 + 0.1) / 0.9);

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
/** a camera that travels along x with a moving subject at sx */
const track = (sx: number, off: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  dolly([sx + off[0], off[1], off[2]], [sx + look[0], look[1], look[2]], k, rest);

/** where the people stand in the hall: Mathieu at the easel, the drawer cabinet beside him */
export const MATHIEU: [number, number] = [-0.6, HALL_Z - 2.6];
export const EASEL: [number, number] = [1.3, HALL_Z - 3.0];
export const CABINET: [number, number] = [-3.4, HALL_Z - 4.2];
/** the 1990 workers either side of the wall */
export const BRIT: [number, number] = [0.75, SVC_Z + 0.8];
export const FRENCHW: [number, number] = [-1.0, SVC_Z - 0.45];
/** the coachman and his horse on the clifftop at the golden end */
export const TOP: [number, number] = [CLIFF_X + 9, 12];

// shot 1 (hook): inside the lamp-lit tunnel beside the trotting coach; cut on "chimneys" to the sea and its chimneys
export const F_CHIM = fr(T_CHIMNEYS) - 2;
const S1a = (f: number) => track(tunX(1, f / FPS), [7.2, 1.9, TUN_Z + 1.7], [-2.6, 1.7, TUN_Z - 0.2], pushK(f, 0, 0.0012) * pushK(f, fr(T_HORSES) - 3, 0, 0.005, 30), { fov: 46, roll: 0.04 });
const S1b = (f: number) => dolly([176, 24, 44], [40, 5, -4], pushK(f, F_CHIM, 0.0016) * pushK(f, fr(T_WAVES) - 3, 0, 0.004, 30), { fov: 48, roll: -0.04 });
// shot 2: the hall of the legislature, lawmakers on their benches, Mathieu at his easel; punch on "peace"
const S2a = (f: number) => dolly([5.5, 3.4, HALL_Z + 9.5], [-0.4, 1.7, HALL_Z - 3.0], pushK(f, 222, 0.0016) * pushK(f, fr(T_PEACE) - 3, 0, 0.004, 30), { fov: 46, roll: 0.03 });
// shot 3: close on Mathieu and the drawing of his tunnel; punch on "plans"
const S3a = (f: number) => dolly([1.5, 1.9, HALL_Z + 2.6], [0.0, 1.7, HALL_Z - 2.8], pushK(f, 375, 0.0016) * pushK(f, fr(T_PLANS) - 3, 0, 0.006, 30), { fov: 42, roll: -0.03 });
// shot 4: the coach rolls under the seabed past the oil lamps; punch on "lamps"
const S4a = (f: number) => track(tunX(4, f / FPS), [-12.5, 1.8, TUN_Z + 1.9], [-1.4, 1.7, TUN_Z - 0.3], pushK(f, 476, 0.0014) * pushK(f, fr(T_LAMPS) - 3, 0, 0.005, 30), { fov: 50, roll: -0.03 });
// shot 5: low on the water at the foot of a huge iron chimney, a rowing boat beside it; punch on "huge"
export const CH5 = CHIMS.find((x) => x > 60) ?? 88;
const S5a = (f: number) => dolly([CH5 - 7.5, 2.4, 15.5], [CH5 - 0.5, 5.2, 0], pushK(f, 601, 0.0016) * pushK(f, fr(T_HUGE) - 3, 0, 0.005, 30), { fov: 50, roll: 0.03 });
// shot 6: over the island halfway across: coaches at the inn, fresh horses; punch on "island"
const S6a = (f: number) => dolly([46, 30, 62], [-2, D0, -2], pushK(f, 723, 0.0016) * pushK(f, fr(T_ISLAND) - 3, 0, 0.004, 30), { fov: 46, roll: -0.03 });
// shot 7: back in the hall: the plans roll up into the drawer; punch on "drawer"
const S7a = (f: number) => dolly([-0.6, 1.9, HALL_Z + 3.6], [-1.9, 1.5, HALL_Z - 3.4], pushK(f, 886, 0.0016) * pushK(f, fr(T_DRAWER) - 3, 0, 0.006, 25), { fov: 44, roll: 0.03 });
// shot 8: under the white cliffs the diggers start on the beach; punch on "started"
const S8a = (f: number) => dolly([RAMP_X1 + 6, BEACH_Y + 4.2, 0.8], [RAMP_X0 + 4, 1.0, 0], pushK(f, 975, 0.0016) * pushK(f, fr(T_STARTED) - 3, 0, 0.006, 30), { fov: 46, roll: -0.03 });
// shot 9: the coach to Paris trots down the ramp into the portal; cut on "into" to the tunnel of little flames
export const F_INTO = fr(T_INTO) - 2;
const S9a = (f: number) => dolly([RAMP_X1 + 14, BEACH_Y + 5, 12], [RAMP_X0 + 6, 1.4, 0], pushK(f, 1054, 0.0016) * pushK(f, fr(T_RAMP) - 3, 0, 0.005, 30), { fov: 46, roll: 0.03 });
const S9b = (f: number) => track(tunX(9, f / FPS), [6.5, 1.8, TUN_Z + 0.9], [-4, 1.7, TUN_Z - 0.2], pushK(f, F_INTO, 0.0014) * pushK(f, fr(T_FLAMES) - 3, 0, 0.004, 30), { fov: 50, roll: -0.03 });
// shot 10: the island: the coach climbs into daylight; cut on "inn" to the inn door: a traveller, his bread, a seagull
export const F_INN = fr(T_INN) - 2;
const S10a = (f: number) => dolly([-4, D0 + 2.2, 7], [10, D0 + 0.2, 0], pushK(f, 1183, 0.0016) * pushK(f, fr(T_DAYLIGHT) - 3, 0, 0.004, 30), { fov: 48, roll: -0.03 });
const S10b = (f: number) => dolly([INN[0] + 2.6, D0 + 1.9, INN[1] + 6.2], [INN[0] + 0.2, D0 + 1.8, INN[1] + 1.6], pushK(f, F_INN, 0.0016) * pushK(f, fr(T_BREAD) - 3, 0, 0.006, 30), { fov: 44, roll: 0.03 });
// shot 11: low on the water: the sailing boat steers between the chimneys; punch on "lampposts"
const S11a = (f: number) => dolly([118, 3.2, 26], [88, 5, 4], pushK(f, 1382, 0.0016) * pushK(f, fr(T_LAMPPOSTS) - 3, 0, 0.005, 30), { fov: 48, roll: 0.03 });
// shot 12: the real sea: no chimneys, no island, only the white cliffs
const S12a = (f: number) => dolly([150, 7, -60], [CLIFF_X, 18, 6], pushK(f, 1499, 0.0014) * pushK(f, fr(T_YEARS) - 3, 0, 0.004, 30), { fov: 50, roll: -0.03 });
// shot 13: the service tunnel of 1990, the last wall of rock; punches on "broke" and "shook"
const S13a = (f: number) => dolly([5.0, SFLOOR + 1.8, SVC_Z - 0.6], [-0.3, SFLOOR + 1.6, SVC_Z + 0.1], pushK(f, 1590, 0.0016) * pushK(f, fr(T_BROKE) - 3, 0, 0.005, 30) * pushK(f, fr(T_SHOOK) - 3, 0, 0.005, 30), { fov: 64, roll: 0.03 });
// shot 14 (golden): the clifftop at sunset, a coachman and his horse looking out over the empty sea; punch on "horses"
const S14a = (f: number) => dolly([TOP[0] + 9, CY + 2.8, TOP[1] + 1.5], [TOP[0] - 4, CY + 1.0, TOP[1] - 1], pushK(f, 1822, 0.0012) * pushK(f, fr(T_HORSES3) - 3, 0, 0.004, 25), { fov: 46, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: F_CHIM, cut: true, s: S1b }],
  2: [{ f: 222, s: S2a }],
  3: [{ f: 375, s: S3a }],
  4: [{ f: 476, s: S4a }],
  5: [{ f: 601, s: S5a }],
  6: [{ f: 723, s: S6a }],
  7: [{ f: 886, s: S7a }],
  8: [{ f: 975, s: S8a }],
  9: [{ f: 1054, s: S9a }, { f: F_INTO, cut: true, s: S9b }],
  10: [{ f: 1183, s: S10a }, { f: F_INN, cut: true, s: S10b }],
  11: [{ f: 1382, s: S11a }],
  12: [{ f: 1499, s: S12a }],
  13: [{ f: 1590, s: S13a }],
  14: [{ f: 1822, s: S14a }],
};

// impact kicks: [seconds, strength]: "horses" (hook), "war", "started", "broke", "shook"
const KICKS: [number, number][] = [[T_HORSES - 2 / 30, 0.2], [T_WAR - 2 / 30, 0.3], [T_STARTED - 2 / 30, 0.25], [T_BROKE - 2 / 30, 0.35], [T_SHOOK - 2 / 30, 0.2]];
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
  { f: 0, cInf: 12, focus: (f) => [tunX(1, f / FPS), 1.7, TUN_Z - 0.2] },
  { f: F_CHIM, cInf: 0 },
  { f: 222, cInf: 7, focus: at([MATHIEU[0], 1.75, MATHIEU[1]]) },
  { f: 375, cInf: 13, focus: at([MATHIEU[0], 1.75, MATHIEU[1]]) },
  { f: 476, cInf: 11, focus: (f) => [tunX(4, f / FPS), 1.8, TUN_Z - 0.3] },
  { f: 601, cInf: 0 },
  { f: 886, cInf: 13, focus: at([MATHIEU[0], 1.75, MATHIEU[1]]) },
  { f: 975, cInf: 7, focus: at([RAMP_X0 + 6, BEACH_Y + 1.7, 0]) },
  { f: 1054, cInf: 0 },
  { f: F_INTO, cInf: 10, focus: (f) => [tunX(9, f / FPS), 1.7, TUN_Z - 0.2] },
  { f: 1183, cInf: 0 },
  { f: F_INN, cInf: 13, focus: at([INN[0] + 0.2, D0 + 1.75, INN[1] + 1.6]) },
  { f: 1382, cInf: 0 },
  { f: 1590, cInf: 12, focus: at([BRIT[0], SFLOOR + 1.75, BRIT[1]]) },
  { f: 1822, cInf: 5, focus: at([TOP[0], CY + 1.7, TOP[1]]) },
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
  { a: 1183, b: F_INN, kit: "lantern", pos: [-5.6, D0, 11.4], s: 2.8 },
  { a: 975, b: 1054, kit: "tree_fat", pos: [RAMP_X1 + 7.5, BEACH_Y, 6.5], s: 2.4 },
];
