// Timeline of "A Sailboat With No Water Under It Raced an Express Train": shots timed to words.json. One place: the
// frozen Hudson in winter, 1871 (our cartoon version). The river ice is the plane y = D0 for z < BANK_Z; the east bank
// is a raised snowy shelf with the railway along it at RAIL_Z; the race runs along +x from the start line (x = 0,
// Poughkeepsie) to the finish at X_FIN (Ossining). The yacht Icicle runs on the ice at z = YZ, the Chicago Express on
// the rails. The analogy (shot 10) is a washtub on the snowy bank behind Poughkeepsie. Camera grammar of the bridge
// template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes, flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2045;
export const D0 = 6.0; // ice level (m)
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** the bank: the ice ends at BANK_Z; the snowy shelf beyond it is BANK_H high; the rails run along RAIL_Z on it */
export const BANK_Z = 10, BANK_H = 1.2, RAIL_Z = 17, RAIL_Y = D0 + BANK_H + 0.2;
/** the far (west) shore of the river */
export const FAR_Z = -300;
/** Icicle's lane on the ice; its size (backbone half length, runner plank half width) */
export const YZ = -5, Y_HALF = 10.5, PLANK = 4.6;
/** the flatcar siding (shot 5) and the washtub of the analogy (shot 10) */
export const FLAT_X = -330, TUB: [number, number] = [-140, 34];

// story beats (seconds on the voice clock)
export const T_RACED = 3.50, T_TRAINS = 4.55, T_WON = 5.60;
export const T_WINTER = 6.62, T_FROZE = 7.44, T_RICH = 8.38, T_PROUD = 9.70, T_SAILBOATS = 11.16, T_SKATES = 12.25;
export const T_PROUDEST = 13.22, T_ROOSEVELT = 14.50, T_UNCLE = 15.49, T_PRESIDENT = 16.40;
export const T_ICICLE = 17.54, T_SEVENTY = 18.48, T_LONG = 19.15, T_THOUSAND = 20.15, T_SAIL = 21.29;
export const T_BIG = 22.57, T_TRAVEL = 23.40, T_FLATCAR = 24.59;
export const T_SHORE = 26.59, T_RAILWAY = 27.23, T_CHICAGO = 28.73, T_EXPRESS = 29.20;
export const T_WINTER2 = 30.55, T_GIANT = 31.15, T_TRAIN = 31.95, T_SET = 32.30, T_SIDE = 32.65, T_POUGH = 33.52;
export const T_ENGINE = 34.60, T_ROARED = 34.98, T_SAILS = 35.69, T_FILLED = 36.11, T_SKATES2 = 36.73, T_SANG = 37.06, T_ICE = 37.55;
export const T_HOW = 38.40, T_BOAT = 38.75, T_BREEZE = 39.90, T_STEAM = 40.77, T_ENGINE2 = 41.08;
export const T_YOUSEE = 41.85, T_SAIL2 = 42.80, T_SOAP = 44.71, T_HAND = 45.15;
export const T_SQUEEZE = 45.91, T_SIDE2 = 46.54, T_SHOOTS = 47.06, T_FORWARD = 47.39;
export const T_BECAUSE = 48.05, T_ALONG = 49.10, T_NEVER = 49.62, T_SIDEWAYS = 49.94;
export const T_OUTRUNS = 52.67, T_WIND = 53.41, T_PUSHES = 53.88, T_SEVENTYFIVE = 55.01, T_HOUR = 56.19;
export const T_OSSINING = 57.19, T_ICICLE2 = 57.89, T_AHEAD = 58.55, T_EXPRESS2 = 59.90, T_LOST = 60.52, T_BOAT2 = 61.05;
export const T_HOW2 = 61.95, T_GIANT2 = 62.54, T_RIVER = 63.26, T_BACK = 64.12, T_TRAIN2 = 64.54;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 192), mk(2, 192, 390), mk(3, 390, 517), mk(4, 517, 658), mk(5, 658, 778), mk(6, 778, 901), mk(7, 901, 1030),
  mk(8, 1030, 1144), mk(9, 1144, 1252), mk(10, 1252, 1438, "golden"), mk(11, 1438, 1541), mk(12, 1541, 1706), mk(13, 1706, 1851),
  mk(14, 1851, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: the flatcar (5) and back (6), the analogy (10) and back (11), the ride home (14) */
export const XFADE: Record<number, number> = { 5: 10, 6: 10, 10: 10, 11: 10, 14: 10 };
export const FLASH_AT = 192;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story physics ----------------
/** the race clock of a shot: the hook (shot 1) shows the overtaking from later in the race */
export const raceT = (id: number, t: number) => (id === 1 ? t + 50.2 : t);
/** the start */
export const T_GO = T_SET - 0.05;
const run = (d: number, v: number, k: number) => (d <= 0 ? 0 : v * (d - k * (1 - Math.exp(-d / k))));
/** the locomotive's x (its smokebox front): it rolls in along the shore and stops at the line, then races at about 24 m/s */
export const trainX = (tau: number) => {
  if (tau < T_GO - 0.9) { const d = T_GO - 0.9 - tau; return -0.5 * 6 * d * d; }
  return run(tau - T_GO, 24, 1.6);
};
/** Icicle's x (the centre of its backbone): 22 m/s, then from T_SURGE the wind freshens and it runs up to 30 m/s */
export const T_SURGE = 44;
export const yachtX = (tau: number) => run(tau - T_GO, 22, 2.2) + run(tau - T_SURGE, 8, 3) - 4;
/** the finish line at Ossining: where Icicle's bow is at about T_AHEAD */
export const X_FIN = Math.round(yachtX(T_AHEAD - 0.2) + Y_HALF);
/** mainsail / jib fill: slack at the line, full by "filled" */
export const sailFill = (tau: number) => 0.14 + 0.86 * smooth((tau - T_GO) / (T_FILLED - T_GO));
/** heel (rad): the windward runner lifts off the ice as it picks up speed */
export const heelAt = (tau: number) => 0.075 * smooth((tau - T_GO - 1.5) / 3) + 0.03 * smooth((tau - T_SURGE) / 3) + 0.006 * Math.sin(tau * 2.3);
/** the boom angle out to leeward (rad, toward +z: the wind blows from the river side) */
export const BOOM_A = 0.32;
/** the ride home (shot 14): the train with the flatcar steams off along the shore */
export const homeX = (t: number) => -40 + (t - 61.7) * 9;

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
/** a tracking shot: camera and target offset from a moving x */
const track = (x: number, pos: V3, look: V3, k: number, rest: Partial<Cam> = {}) =>
  dolly([x + pos[0], pos[1], pos[2]], [x + look[0], look[1], look[2]], k, rest);

const Y = D0;
/** the small yachts of Poughkeepsie (shot 2): x, z, yaw */
export const SMALL: [number, number, number][] = [[-78, -16, 0.2], [-58, -30, -0.15], [-44, -12, 0.35], [-96, -34, 0.1]];
/** the families on the ice (shot 2) */
export const FAMS: [number, number, number][] = [[-56, -7.9, 0], [-57.6, -6.4, 1], [-58.4, -10.9, 2], [-60.6, -9.0, 3], [-55.2, -10.2, 4], [-62.2, -12.2, 5]];
/** John Roosevelt beside Icicle (shots 3, 4) */
export const JOHN: [number, number] = [-6.6, YZ + 2.4];
/** the starter with his flag (shot 7) */
export const STARTER: [number, number] = [16, YZ + 5.2];

// shot 1 (hook): tracking on the ice beside Icicle as it overtakes the express; punches on "raced", "won"
export const F_RACED = fr(T_RACED) - 3, F_WON = fr(T_WON) - 3;
const S1a = (f: number) => {
  const x = yachtX(raceT(1, f / FPS));
  return track(x, [24, Y + 3.0, YZ - 30], [-3, Y + 6.0, YZ + 8], pushK(f, 0, 0.0008) * pushK(f, F_RACED, 0, 0.003, 30) * pushK(f, F_WON, 0, 0.004, 25), { fov: 58, roll: 0.04 });
};
// shot 2: the river at Poughkeepsie, families and their small ice yachts; cut on "sailboats" to a runner close up
export const F_SAILBOATS = fr(T_SAILBOATS) - 3;
const S2a = (f: number) => dolly([-48, Y + 4.5, -2], [-70, Y + 2.6, -18], pushK(f, 192, 0.0014) * pushK(f, fr(T_PROUD) - 3, 0, 0.004, 30), { fov: 54, roll: -0.03 });
const [S0x, S0z] = SMALL[2];
const S2b = (f: number) => dolly([S0x + 9, Y + 1.6, S0z + 8], [S0x + 0.5, Y + 0.8, S0z + 0.5], pushK(f, F_SAILBOATS, 0.0018) * pushK(f, fr(T_SKATES) - 3, 0, 0.005, 30), { fov: 46, roll: 0.03 });
// shot 3: John Roosevelt by Icicle's stern
const [JX, JZ] = JOHN;
const S3a = (f: number) => dolly([JX + 2.2, Y + 1.9, JZ + 5.6], [JX - 0.4, Y + 1.7, JZ], pushK(f, 390, 0.0016) * pushK(f, fr(T_ROOSEVELT) - 3, 0, 0.004, 30) * pushK(f, fr(T_PRESIDENT) - 3, 0, 0.004, 30), { fov: 46, roll: -0.03 });
// shot 4: the whole of Icicle from ahead and to the side; glides up to the sail on "thousand"
export const F_THOUSAND = fr(T_THOUSAND) - 3;
const S4a = (f: number) => dolly([24, Y + 1.6, YZ + 12], [-1, Y + 3.0, YZ], pushK(f, 517, 0.0012) * pushK(f, fr(T_SEVENTY) - 3, 0, 0.003, 30), { fov: 54, roll: 0.03 });
const S4b = (f: number) => dolly([22, Y + 3.5, YZ + 13], [-1, Y + 8.5, YZ + 1], pushK(f, F_THOUSAND, 0.0012) * pushK(f, fr(T_SAIL) - 3, 0, 0.004, 30), { fov: 56, roll: 0.03 });
// shot 5: the flatcar on the siding, Icicle riding on it
const S5a = (f: number) => dolly([FLAT_X + 12, Y + 2.2, RAIL_Z - 17], [FLAT_X + 1, RAIL_Y + 3.0, RAIL_Z], pushK(f, 658, 0.0014) * pushK(f, fr(T_FLATCAR) - 3, 0, 0.005, 30), { fov: 52, roll: -0.03 });
// shot 6: from the ice: the railway along the shore; the Chicago Express rolls in
const S6a = (f: number) => dolly([-50, Y + 1.8, YZ - 8], [-26, RAIL_Y + 1.5, RAIL_Z], pushK(f, 778, 0.0012) * pushK(f, fr(T_CHICAGO) - 3, 0, 0.004, 30), { fov: 56, roll: 0.03 });
// shot 7: the start line from ahead: yacht and train side by side; they set off toward the lens
const S7a = (f: number) => dolly([58, Y + 3.2, YZ - 12], [0, Y + 3.0, YZ + 8], pushK(f, 901, 0.0012) * pushK(f, fr(T_SET) - 3, 0, 0.003, 30), { fov: 50, roll: -0.03 });
// shot 8: the race: the roaring engine; cut on "sails" to the filling sail; cut on "skates" to the runner on the ice
export const F_SAILS = fr(T_SAILS) - 3, F_SKATES = fr(T_SKATES2) - 3;
const S8a = (f: number) => { const x = trainX(f / FPS); return track(x, [5, Y + 2.0, BANK_Z - 3.5], [-2, RAIL_Y + 2.4, RAIL_Z], pushK(f, 1030, 0.0016) * pushK(f, fr(T_ROARED) - 3, 0, 0.005, 30), { fov: 54, roll: 0.04 }); };
const S8b = (f: number) => { const x = yachtX(f / FPS); return track(x, [2, Y + 1.4, YZ + 13], [1, Y + 8.0, YZ], pushK(f, F_SAILS, 0.0016) * pushK(f, fr(T_FILLED) - 3, 0, 0.005, 30), { fov: 58, roll: -0.04 }); };
const S8c = (f: number) => { const x = yachtX(f / FPS); return track(x, [17, Y + 0.9, YZ + PLANK + 2.6], [2.5, Y + 0.9, YZ + PLANK - 0.3], pushK(f, F_SKATES, 0.0018) * pushK(f, fr(T_SANG) - 3, 0, 0.005, 30), { fov: 48, roll: 0.03 }); };
// shot 9: ahead of them on the ice: boat and train together; how can a breeze keep up with steam?
const S9a = (f: number) => { const x = yachtX(f / FPS); return track(x, [30, Y + 2.6, YZ - 12], [0, Y + 4.0, YZ + 9], pushK(f, 1144, 0.0012) * pushK(f, fr(T_HOW) - 3, 0, 0.003, 30) * pushK(f, fr(T_ENGINE2) - 3, 0, 0.004, 30), { fov: 52, roll: 0.03 }); };
// shot 10 (golden): the analogy: a washerwoman squeezes a wet bar of soap and it shoots out of her hands
const [TBX, TBZ] = TUB;
const S10a = (f: number) => dolly([TBX + 0.2, RAIL_Y - 0.2 + 2.2, TBZ + 5.6], [TBX + 0.1, RAIL_Y - 0.2 + 1.4, TBZ], pushK(f, 1252, 0.0010) * pushK(f, fr(T_SQUEEZE) - 3, 0, 0.004, 30) * pushK(f, fr(T_SHOOTS) - 3, 0, 0.005, 30), { fov: 46, roll: -0.03 });
// shot 11: high over Icicle: the skates slide along, never sideways (arrows on the ice)
const S11a = (f: number) => { const x = yachtX(f / FPS); return track(x, [-14, Y + 30, YZ - 15], [2, Y, YZ], pushK(f, 1438, 0.0010) * pushK(f, fr(T_NEVER) - 3, 0, 0.004, 30), { fov: 52, roll: 0.03 }); };
// shot 12: low on the ice, ahead and to windward: Icicle overtakes the express; a punch on "seventy-five"
const S12a = (f: number) => { const x = yachtX(f / FPS); return track(x, [18, Y + 1.3, YZ - 31], [-2, Y + 6, YZ + 6], pushK(f, 1541, 0.0012) * pushK(f, fr(T_OUTRUNS) - 3, 0, 0.003, 30) * pushK(f, fr(T_SEVENTYFIVE) - 3, 0, 0.006, 30), { fov: 56, roll: -0.04 }); };
// shot 13: the finish at Ossining (tracking Icicle, coming to a soft stop at the line): Icicle flies past the flag, the express arrives behind it
const S13a = (f: number) => { const yx = yachtX(f / FPS), xm = X_FIN - 6, x = -8 * Math.log(Math.exp(-yx / 8) + Math.exp(-xm / 8)); return track(x, [30, Y + 2.4, YZ - 16], [-2, Y + 3.4, YZ + 6], pushK(f, 1706, 0.0012) * pushK(f, fr(T_AHEAD) - 3, 0, 0.003, 30) * pushK(f, fr(T_BOAT2) - 3, 0, 0.005, 30), { fov: 54, roll: 0.03 }); };
// shot 14 (golden): the ride home: Icicle on its flatcar behind the engine; a punch on "train"
const S14a = (f: number) => track(homeX(f / FPS) - 15, [6, Y + 3.0, BANK_Z - 16], [0, RAIL_Y + 2.4, RAIL_Z], pushK(f, 1851, 0.0010) * pushK(f, fr(T_BACK) - 3, 0, 0.003, 30) * pushK(f, fr(T_TRAIN2) - 3, 0, 0.005, 30), { fov: 54, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 192, s: S2a }, { f: F_SAILBOATS, cut: true, s: S2b }],
  3: [{ f: 390, s: S3a }],
  4: [{ f: 517, s: S4a }, { f: F_THOUSAND, dur: 30, s: S4b }],
  5: [{ f: 658, s: S5a }],
  6: [{ f: 778, s: S6a }],
  7: [{ f: 901, s: S7a }],
  8: [{ f: 1030, s: S8a }, { f: F_SAILS, cut: true, s: S8b }, { f: F_SKATES, cut: true, s: S8c }],
  9: [{ f: 1144, s: S9a }],
  10: [{ f: 1252, s: S10a }],
  11: [{ f: 1438, s: S11a }],
  12: [{ f: 1541, s: S12a }],
  13: [{ f: 1706, s: S13a }],
  14: [{ f: 1851, s: S14a }],
};

// impact kicks: [seconds, strength]: "won", "roared", "shoots", "seventy-five", "boat"
const KICKS: [number, number][] = [[T_WON - 2 / 30, 0.3], [T_ROARED - 2 / 30, 0.3], [T_SHOOTS - 2 / 30, 0.25], [T_SEVENTYFIVE - 2 / 30, 0.3], [T_BOAT2 - 2 / 30, 0.25]];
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
/** a focus point that rides with Icicle */
const onYacht = (dx: number, y: number, dz: number) => (f: number): V3 => [yachtX(f / FPS) + dx, y, dz];
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 192, cInf: 0 },
  { f: F_SAILBOATS, cInf: 12, focus: at([S0x + 4.6, Y + 1.4, S0z + 4.9]) },
  { f: 390, cInf: 12, focus: at([JX, Y + 1.7, JZ]) },
  { f: 517, cInf: 0 },
  { f: 658, cInf: 0 },
  { f: 1030, cInf: 10, focus: (f) => [trainX(f / FPS) - 5, RAIL_Y + 2.4, RAIL_Z - 1] },
  { f: F_SAILS, cInf: 0 },
  { f: F_SKATES, cInf: 13, focus: onYacht(3, Y + 0.4, YZ + PLANK) },
  { f: 1144, cInf: 0 },
  { f: 1252, cInf: 13, focus: at([TBX - 0.2, RAIL_Y - 0.2 + 1.5, TBZ + 0.2]) },
  { f: 1438, cInf: 0 },
  { f: 1541, cInf: 0 },
  { f: 1706, cInf: 0 },
  { f: 1851, cInf: 0 },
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
  { a: 390, b: 517, kit: "lantern", pos: [JX + 3.4, Y, JZ + 3.6], s: 1.6 },
  { a: 1706, b: 1851, kit: "banner-red", pos: [X_FIN + 17.5, D0, YZ - 12.5], s: 3.0 },
];
