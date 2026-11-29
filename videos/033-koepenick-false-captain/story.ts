// Timeline of "How a Broke Shoemaker Took Over a Whole Town Hall": shots timed to words.json. One place: the square
// of Koepenick in October 1906 running along x, the brick town hall (with its tower) on the north side, its porch and
// three steps where the false captain stands, houses along the square and the street to the east, the church tower
// closing the west end. Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard
// cuts on big reframes, flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2025;
export const D0 = 6.0; // ground level (m)
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** the town hall steps: three steps of RISE m in front of the porch (z from STEP_Z0 out), x from -STEP_W to STEP_W */
export const RISE = 0.2, STEP_W = 2.2, STEP_Z0 = -4.0, STEP_D = 0.45, TOP_D = 1.5;
export const TOP_Y = D0 + 3 * RISE;
/** the church clock face (on the tower's east side) */
export const CLOCK: V3 = [-34.85, D0 + 16, 0];
/** the statue's plinth (left of the steps): centre x, z, height */
export const PLINTH: V3 = [-5.2, 1.4, -1.3];
/** the junk cart where he gathers the uniform */
export const CART: [number, number] = [16.2, -3.0];
/** where the false captain stands on the top step; the two door guards; the two corner guards on the ground */
export const CAPT: [number, number] = [0, -3.0];
export const DOORG: [number, number][] = [[-1.45, -3.45], [1.45, -3.45]];
export const CORNERG: [number, number][] = [[-3.4, -0.9], [3.4, -0.9]];

// story beats (seconds on the voice clock)
export const T_CAPTURED = 2.62;
export const T_UNIFORM = 5.60;
export const T_VOIGT = 6.61;
export const T_FIFTY = 7.54;
export const T_PRISON = 10.28;
export const T_TOWN = 10.81;
export const T_PROUD = 12.70;
export const T_BRICK = 13.70;
export const T_OCTOBER = 15.25;
export const T_CAPTAINS = 16.57;
export const T_JUNK = 18.32;
export const T_STOPPED = 19.32;
export const T_SOLDIERS = 20.46;
export const T_ORDERED = 21.76;
export const T_DID = 23.34;
export const T_QUESTION = 24.68;
export const T_KOEP = 26.02;
export const T_GUARD = 26.80;
export const T_DOOR = 27.57;
export const T_ARRESTED = 28.82;
export const T_CORRUPT = 29.75;
export const T_SENT = 30.35;
export const T_TOOK = 32.00;
export const T_CASH = 32.62;
export const T_THOUSAND = 33.71;
export const T_POLITE = 34.60;
export const T_RECEIPT = 35.42;
export const T_NOBODY = 36.31;
export const T_ORDERS = 37.38;
export const T_TOLD = 38.42;
export const T_HALF = 40.23;
export const T_VANISHED = 41.46;
export const T_YOUSEE = 42.51;
export const T_VEST = 45.10;
export const T_WEAR = 45.90;
export const T_HOLD = 47.60;
export const T_TRUST = 49.04;
export const T_PERSON = 50.23;
export const T_TEN = 51.70;
export const T_CELLMATE = 52.89;
export const T_TIPPED = 53.30;
export const T_POLICE = 53.77;
export const T_VOIGT2 = 54.71;
export const T_FOUR = 55.31;
export const T_KAISER = 56.55;
export const T_PARDONED = 56.95;
export const T_TWO = 58.29;
export const T_TODAY = 59.16;
export const T_BRONZE = 59.66;
export const T_STATUE = 60.08;
export const T_GUARD2 = 62.86;
export const T_ROBBED = 64.39;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 195), mk(2, 195, 321), mk(3, 321, 450), mk(4, 450, 573), mk(5, 573, 780), mk(6, 780, 860),
  mk(7, 860, 955), mk(8, 955, 1085), mk(9, 1085, 1270), mk(10, 1270, 1530, "golden"), mk(11, 1530, 1640),
  mk(12, 1640, 1770), mk(13, 1770, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: Koepenick (6), the analogy (10), ten days later (11), today (13) */
export const XFADE: Record<number, number> = { 6: 10, 10: 10, 11: 10, 13: 10 };
export const FLASH_AT = 195;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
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
export const fr = (t: number) => Math.round(t * FPS);
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

const Y = D0, TY = TOP_Y, [CX, CZ] = CAPT;
/** the shabby Voigt by a house wall (shot 2) */
export const SHABBY2: [number, number] = [9.2, -2.6];
/** the street (shot 5): the false captain and the four soldiers he stops */
export const STREET_V: [number, number] = [21.3, -1.4];
export const STREET_S: [number, number][] = [[22.5, -1.6], [23.3, -1.5], [24.1, -1.7], [24.9, -1.5]];
/** the analogy (shot 10a): the doorman by a house door, the vest man walking in */
export const DOORMAN: [number, number] = [-17.8, -3.3];
export const VEST0: [number, number] = [-14.2, 0.2], VEST1: [number, number] = [-16.6, -3.2];
/** the salute (shot 10b) */
export const SALUTE_V: [number, number] = [3.7, 1.0];
export const SALUTE_S: [number, number][] = [[4.6, 0.5], [5.3, 0.3], [6.0, 0.5]];
/** the tip-off (shot 11) */
export const COP: [number, number] = [-7.0, 3.0], MATE: [number, number] = [-8.3, 3.2];
/** behind bars (shot 12), against the church tower's wall */
export const CELL: [number, number] = [-33.4, 0.0];

// shot 1 (hook): low on the square, looking up at the false captain on the top step; punches on "captured", "uniform"
export const F_CAPTURED = fr(T_CAPTURED) - 3, F_UNIFORM = fr(T_UNIFORM) - 3;
const S1a = (f: number) => dolly([1.3, Y + 1.25, 5.6], [CX, TY + 1.55, CZ], pushK(f, 0, 0.0016, 0, 30) * pushK(f, F_CAPTURED, 0, 0.005, 30) * pushK(f, F_UNIFORM, 0, 0.006, 25), { fov: 46, roll: 0.04 });
// shot 2: the shabby Voigt by a wall; slow push, a punch on "prison"
const S2a = (f: number) => dolly([SHABBY2[0] + 0.4, Y + 2.0, SHABBY2[1] + 4.6], [SHABBY2[0], Y + 1.6, SHABBY2[1]], pushK(f, 195, 0.0018) * pushK(f, fr(T_PRISON) - 3, 0, 0.005, 30), { fov: 46, roll: -0.03 });
// shot 3: the square of Koepenick, then a glide toward the town hall on "proud"
export const F_PROUD = fr(T_PROUD) - 3;
const S3a = (f: number) => dolly([-15, Y + 5.5, 17], [-1, Y + 4.6, -5], pushK(f, 321, 0.0008), { fov: 50, roll: -0.03 });
const S3b = (f: number) => dolly([6.5, Y + 2.6, 10.5], [0, Y + 5.0, -5], pushK(f, F_PROUD, 0.0012), { fov: 50, roll: 0.03 });
// shot 4: the junk cart; cut on "captain's" to him in the uniform, from lower
export const F_CAPTAINS = fr(T_CAPTAINS) - 3;
export const VOIGT4: [number, number] = [14.6, -2.0];
const S4a = (f: number) => dolly([VOIGT4[0] + 0.6, Y + 2.0, VOIGT4[1] + 4.6], [VOIGT4[0] + 0.5, Y + 1.5, VOIGT4[1] - 0.3], pushK(f, 450, 0.0018), { fov: 46, roll: 0.03 });
const S4b = (f: number) => dolly([VOIGT4[0] - 0.5, Y + 1.3, VOIGT4[1] + 4.0], [VOIGT4[0], Y + 1.75, VOIGT4[1]], pushK(f, F_CAPTAINS, 0.0018, 0.005, 30), { fov: 46, roll: -0.04 });
// shot 5: the street, side on: he stops the squad; cut on "they did" to the column marching behind him
export const F_DID = fr(T_DID) - 3;
const S5a = (f: number) => dolly([23.0, Y + 2.1, 7.4], [23.0, Y + 1.45, -1.5], pushK(f, 573, 0.0012, 0, 30) * pushK(f, fr(T_ORDERED) - 3, 0, 0.004, 30), { fov: 52, roll: 0.03 });
const S5b = (f: number) => dolly([17.2, Y + 1.5, 4.2], [22.4, Y + 1.5, -1.4], pushK(f, F_DID, 0.0012), { fov: 48, roll: -0.04 });
// shot 6: Koepenick town hall, the guards at every door; slow push
const S6a = (f: number) => dolly([7.5, Y + 3.2, 13.5], [0, Y + 3.4, -4], pushK(f, 780, 0.0016, 0.004, 30), { fov: 50, roll: -0.03 });
// shot 7: the top step: the mayor arrested; cut on "sent" to the mayor marched off between two soldiers
export const F_SENT = fr(T_SENT) - 3;
const S7a = (f: number) => dolly([0.4, Y + 2.3, 2.8], [0, TY + 1.45, -2.9], pushK(f, 860, 0.0018, 0.005, 30), { fov: 46, roll: 0.03 });
const S7b = (f: number) => dolly([2.0, Y + 2.0, 8.6], [4.2, Y + 1.4, 1.0], pushK(f, F_SENT, 0.0016), { fov: 48, roll: -0.03 });
// shot 8: the top step: the treasurer hands over the cash; a punch on "receipt"
const S8a = (f: number) => dolly([0.3, Y + 2.3, 2.2], [0, TY + 1.35, -2.8], pushK(f, 955, 0.0018) * pushK(f, fr(T_RECEIPT) - 3, 0, 0.006, 30), { fov: 46, roll: -0.03 });
// shot 9: the porch a little wider: the guards stand stiff, the half hour, he vanishes
export const F_VANISHED = fr(T_VANISHED) - 3;
const S9a = (f: number) => dolly([0.9, Y + 2.4, 5.8], [0, TY + 1.55, -3.0], pushK(f, 1085, 0.0014) * pushK(f, F_VANISHED, 0, 0.006, 30), { fov: 48, roll: 0.03 });
// shot 10 (golden): the vest man walks in, the doorman holds the door; cut on "trust" to the soldiers saluting the coat
export const F_TRUST = fr(T_TRUST) - 3;
const S10a = (f: number) => dolly([-14.6, Y + 2.0, 4.4], [-16.9, Y + 1.6, -3.4], pushK(f, 1270, 0.0012), { fov: 48, roll: -0.03 });
const S10b = (f: number) => dolly([4.7, Y + 1.8, 7.4], [4.85, Y + 1.5, 0.6], pushK(f, F_TRUST, 0.0018, 0.004, 30), { fov: 48, roll: 0.03 });
// shot 11: ten days later: the cellmate whispers to a policeman
const S11a = (f: number) => dolly([-7.5, Y + 1.95, 7.4], [-7.65, Y + 1.55, 3.1], pushK(f, 1530, 0.0018, 0, 30) * pushK(f, fr(T_TIPPED) - 3, 0, 0.004, 30), { fov: 46, roll: 0.03 });
// shot 12: behind bars against a stone wall; a punch on "pardoned"
const S12a = (f: number) => dolly([CELL[0] + 4.4, Y + 1.9, CELL[1] + 0.4], [CELL[0], Y + 1.55, CELL[1]], pushK(f, 1640, 0.0018) * pushK(f, fr(T_PARDONED) - 3, 0, 0.005, 30), { fov: 46, roll: -0.03 });
// shot 13 (golden): today: the bronze statue by the town hall; slow push-in, a punch on "robbed"
const [PX, PH, PZ] = PLINTH;
const S13a = (f: number) => dolly([PX + 3.0, Y + 1.5, PZ + 7.2], [PX + 0.3, Y + PH + 1.4, PZ], pushK(f, 1770, 0.0016, 0, 30) * pushK(f, fr(T_ROBBED) - 3, 0, 0.006, 30), { fov: 46, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 195, s: S2a }],
  3: [{ f: 321, s: S3a }, { f: F_PROUD, dur: 36, s: S3b }],
  4: [{ f: 450, s: S4a }, { f: F_CAPTAINS, cut: true, s: S4b }],
  5: [{ f: 573, s: S5a }, { f: F_DID, cut: true, s: S5b }],
  6: [{ f: 780, s: S6a }],
  7: [{ f: 860, s: S7a }, { f: F_SENT, cut: true, s: S7b }],
  8: [{ f: 955, s: S8a }],
  9: [{ f: 1085, s: S9a }],
  10: [{ f: 1270, s: S10a }, { f: F_TRUST, cut: true, s: S10b }],
  11: [{ f: 1530, s: S11a }],
  12: [{ f: 1640, s: S12a }],
  13: [{ f: 1770, s: S13a }],
};

// impact kicks: [seconds, strength]: "captured", "arrested", "vanished"
const KICKS: [number, number][] = [[T_CAPTURED - 2 / 30, 0.3], [T_ARRESTED - 2 / 30, 0.35], [T_VANISHED - 2 / 30, 0.35]];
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
  { f: 0, cInf: 12, focus: at([CX, TY + 1.7, CZ]) },
  { f: 195, cInf: 12, focus: at([SHABBY2[0], Y + 1.7, SHABBY2[1]]) },
  { f: 321, cInf: 0 },
  { f: 450, cInf: 12, focus: at([VOIGT4[0], Y + 1.7, VOIGT4[1]]) },
  { f: 573, cInf: 7, focus: at([STREET_V[0] + 1.5, Y + 1.7, STREET_V[1]]) },
  { f: F_DID, cInf: 10, focus: at([STREET_V[0] - 0.4, Y + 1.7, STREET_V[1]]) },
  { f: 780, cInf: 0 },
  { f: 860, cInf: 11, focus: at([0, TY + 1.7, -2.9]) },
  { f: F_SENT, cInf: 7, focus: at([3.6, Y + 1.7, 1.0]) },
  { f: 955, cInf: 12, focus: at([0, TY + 1.7, -2.8]) },
  { f: 1085, cInf: 10, focus: at([CX, TY + 1.7, CZ]) },
  { f: 1270, cInf: 7, focus: at([-16.6, Y + 1.7, -3.0]) },
  { f: F_TRUST, cInf: 10, focus: at([SALUTE_V[0], Y + 1.7, SALUTE_V[1]]) },
  { f: 1530, cInf: 12, focus: at([-7.6, Y + 1.7, 3.1]) },
  { f: 1640, cInf: 12, focus: at([CELL[0], Y + 1.7, CELL[1]]) },
  { f: 1770, cInf: 5, focus: at([PX, Y + PH + 1.7, PZ]) },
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
  { a: 780, b: 860, kit: "lantern", pos: [4.8, Y, 9.6], s: 2.6 },
  { a: 1770, b: TOTAL, kit: "lantern", pos: [-0.9, Y, 3.4], s: 2.6 },
];
