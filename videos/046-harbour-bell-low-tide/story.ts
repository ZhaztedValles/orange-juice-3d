// Timeline of "Puzzle: Someone Stole the Harbour Bell on Lantern Night": shots timed to words.json. Our invented
// fishing village of Gullhaven: the stone quay runs along x at z = 0 (land for z < 0, top at y = 0), the harbour basin
// south of it (mud at MUD_Y, or water at WATER_HI when the tide is in) between two breakwaters, the open sea beyond,
// the bell frame on the quay (BELL), Agnes's net shed (SHED) and Tomas's bakery (BAKERY) in front of the row of houses,
// and the hill behind the village.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2010;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** the mud of the harbour floor, the water level at high tide, the far edge of the mud (open sea beyond) */
export const MUD_Y = -2.6, WATER_HI = -0.9, MUD_Z1 = 70;
/** the bell frame on the quay: posts either side of x, the pivot under the cross beam */
export const BELL: V3 = [0, 0, -2.5];
export const PIVOT_Y = 3.25;
/** Agnes's net shed, Tomas's bakery (house centre; its front is at z + 4), the lighthouse on the east breakwater */
export const SHED: V3 = [-11, 0, -6];
export const BAKERY: V3 = [13, 0, -15];
export const LIGHT: V3 = [34, 0.3, 54];
/** the boats in the basin: x, z, yaw, hull colour, which way they lean on the mud */
export type Boat = { x: number; z: number; yaw: number; col: string; lean: 1 | -1; mast?: boolean };
export const BOATS: Boat[] = [
  { x: -7, z: 9, yaw: 0.25, col: "#b8463c", lean: 1 },
  { x: 5, z: 12, yaw: -0.4, col: "#3f6fb5", lean: -1, mast: true },
  { x: 17, z: 8, yaw: 0.1, col: "#e0b04a", lean: 1 },
  { x: -19, z: 16, yaw: -0.2, col: "#3f8a6a", lean: -1, mast: true },
  { x: 12, z: 25, yaw: 0.5, col: "#f1ece2", lean: 1 },
  { x: -4, z: 30, yaw: -0.15, col: "#8c3b4a", lean: 1, mast: true },
  { x: 24, z: 36, yaw: 0.3, col: "#3f6fb5", lean: -1 },
  { x: -25, z: 40, yaw: 0.6, col: "#b5653f", lean: 1 },
];

// story beats (seconds on the voice clock)
export const T_STOLE = 1.9, T_BELL = 2.67, T_SEA = 3.41;
export const T_PROUD = 6.7, T_BRASS = 8.32, T_POLISHED = 9.6, T_BRAM = 10.5;
export const T_RANG = 13.05, T_PARADE = 14.2, T_MARCHED = 15.54, T_FISH = 16.81;
export const T_TIDE = 19.3, T_OUT = 20.1, T_MIDNIGHT = 21.68, T_TILTED = 23.54, T_MUD = 24.12;
export const T_NINE = 25.4, T_RING = 26.68, T_GONE = 28.59;
export const T_ROPE = 29.88, T_SWING = 30.91;
export const T_THREE = 32.26, T_TWO = 34.01, T_TRUTH = 34.84;
export const T_AGNES = 35.66, T_NETS = 37.83, T_LAMP = 40.05;
export const T_TOMAS = 41.39, T_BUNS = 43.76, T_SMELL = 45.59;
export const T_SILAS = 47.27, T_ROWED = 50.0, T_POTS = 51.38, T_NOT = 52.16, T_NINE2 = 53.1;
export const T_LOOKED = 54.3, T_HARBOUR = 56.35;
export const T_SMILED = 57.48, T_WALKED = 58.12, T_LIAR = 59.08;
export const T_WHO = 60.3, T_SEA2 = 61.84, T_COMMENTS = 63.58;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "golden"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 154), mk(2, 154, 236, "day"), mk(3, 236, 360, "day"), mk(4, 360, 446), mk(5, 446, 554), mk(6, 554, 755),
  mk(7, 755, 878), mk(8, 878, 965), mk(9, 965, 1067), mk(10, 1067, 1239), mk(11, 1239, 1415), mk(12, 1415, 1615),
  mk(13, 1615, 1712), mk(14, 1712, 1792), mk(15, 1792, TOTAL),
];
/** crossfades (frames): the day of polishing to the evening of the parade (4) */
export const XFADE: Record<number, number> = { 4: 12 };
export const FLASH_AT = 154;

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
/** the harbour water level in a shot at time t: in by day, draining away in shot 6, gone (below the mud) after */
export const waterY = (id: number, t: number) => {
  if (id === 2 || id === 3) return WATER_HI;
  if (id === 6) return WATER_HI + (MUD_Y - 0.6 - WATER_HI) * smooth((t - T_TIDE + 0.4) / 2.2);
  return MUD_Y - 0.6;
};
/** a boat's height and roll for a water level: afloat (draft 0.3) or sitting tilted on the mud */
export const boatPose = (wy: number, lean: number): [number, number] => {
  const floatY = wy - 0.3, restY = MUD_Y - 0.12;
  const k = clamp01((restY - floatY) / 0.5);
  return [Math.max(floatY, restY), lean * 0.3 * smooth(k)];
};
/** is the bell still hanging? (it is there by day and while it rings; gone in the hook and from Bram's return on) */
export const bellThere = (id: number) => id >= 2 && id <= 6;
/** the bell's swing (radians): it rings in shot 4 */
export const bellSwing = (id: number, t: number) => (id === 4 ? 0.42 * Math.sin((t - T_RANG + 0.05) * 2 * Math.PI * 0.9) * clamp01((t - T_RANG + 0.08) / 0.15) * Math.exp(-0.25 * Math.max(0, t - T_RANG)) : 0);
/** the empty rope swinging in the wind */
export const ropeSwing = (id: number, t: number) => (bellThere(id) ? bellSwing(id, t) : 0.2 * Math.sin(t * 2.4) + 0.06 * Math.sin(t * 5.1 + 1));
/** the parade walking along the quay toward the hill (-x) */
export const paradeX = (t: number) => 9 - 1.25 * (t - 14.9);
/** Bram returning along the quay with his lantern (shot 7) */
export const bramX = (t: number) => -7.5 + 5.6 * smooth((t - 25.0) / 3.0);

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
const P = (f: number, t: number) => pushK(f, fr(t) - 3, 0, 0.005, 30);

/** where the people stand */
export const BRAM_AT: V3 = [-1.7, 0, -1.9];
export const LINE_Z = -5.2;
export const SUSPECT_X = [7.8, 9, 10.2];
export const AGNES_AT: V3 = [SHED[0] + 1.9, 0, SHED[2] + 2.3];
export const TOMAS_AT: V3 = [BAKERY[0] - 1.7, 0, BAKERY[2] + 5.4];
export const SILAS_AT: V3 = [-5.2, 0, -1.4];

const [bx, , bz] = BELL;
// shot 1 (hook, golden): on the quay behind the bell frame, the empty rope swinging, the harbour of mud beyond; punch on "bell", "sea"
const S1a = (f: number) => dolly([-1.8, 1.6, -9.5], [0.3, 2.2, 3], pushK(f, 0, 0.0016) * P(f, T_BELL) * P(f, T_SEA), { fov: 50, roll: 0.03 });
// shot 2 (day): high over the harbour at high tide, looking back at the village and the hill
const S2a = (f: number) => dolly([20, 13, 46], [0, 3, -10], pushK(f, 154, 0.0016) * P(f, T_PROUD), { fov: 50, roll: -0.03 });
// shot 3 (day): Bram polishing the bell; punch on "brass" and "Bram"
const S3a = (f: number) => dolly([2.4, 1.9, 4.6], [-0.6, 2.2, -2.4], pushK(f, 236, 0.0016) * P(f, T_BRASS) * P(f, T_BRAM), { fov: 44, roll: 0.03 });
// shot 4 (golden): Bram rings the bell; punch on "rang"
const S4a = (f: number) => dolly([-1.4, 1.6, 5.6], [-0.6, 2.2, -2.4], pushK(f, 360, 0.0018) * P(f, T_RANG), { fov: 46, roll: -0.03 });
// shot 5 (golden): the lantern parade along the quay toward the hill; punch on "fish"
const S5a = (f: number) => { const x = paradeX(f / FPS); return dolly([x - 3, 1.5, 5.5], [x + 4, 2.2, -4.5], pushK(f, 446, 0.0018) * P(f, T_FISH), { fov: 50, roll: 0.03 }); };
// shot 6 (golden): high over the harbour as the tide runs out; then down among the stranded boats; punch on "mud"
const S6a = (f: number) => dolly([-8, 10, -6], [3, -1.5, 26], pushK(f, 554, 0.0016) * P(f, T_OUT), { fov: 52, roll: -0.03 });
const S6b = (f: number) => dolly([-3.5, 2.4, 1.5], [6, -2.4, 13], pushK(f, fr(T_MIDNIGHT), 0.0018) * P(f, T_MUD), { fov: 48, roll: 0.03 });
// shot 7 (golden): Bram comes back along the quay with his lantern: the bell is gone; punch on "gone"
const S7a = (f: number) => dolly([-6.5, 1.7, -8.0], [0.2, 2.1, -0.8], pushK(f, 755, 0.0018) * P(f, T_GONE), { fov: 48, roll: 0.03 });
// shot 8 (golden): close on the empty rope swinging against the sky
const S8a = (f: number) => dolly([1.2, 2.1, -6.6], [0, 2.6, -2.5], pushK(f, 878, 0.0022) * P(f, T_SWING), { fov: 44, roll: -0.03 });
// shot 9 (golden): the three suspects in a row on the quay; punch on "two"
const S9a = (f: number) => dolly([9.2, 1.7, 3.6], [9, 1.5, LINE_Z], pushK(f, 965, 0.0018) * P(f, T_TWO), { fov: 48, roll: 0.03 });
// shot 10 (golden): Agnes at her net shed, its window lit; punch on "lamp"
const S10a = (f: number) => dolly([AGNES_AT[0] + 2.2, 1.7, AGNES_AT[2] + 5.0], [AGNES_AT[0] - 0.9, 1.6, SHED[2]], pushK(f, 1067, 0.0016) * P(f, T_NETS) * P(f, T_LAMP), { fov: 46, roll: -0.03 });
// shot 11 (golden): Tomas at the bakery door with a tray of buns; punch on "smell"
const S11a = (f: number) => dolly([TOMAS_AT[0] - 2.0, 1.7, TOMAS_AT[2] + 5.0], [TOMAS_AT[0] + 1.0, 1.7, BAKERY[2] + 4], pushK(f, 1239, 0.0016) * P(f, T_BUNS) * P(f, T_SMELL), { fov: 46, roll: 0.03 });
// shot 12 (golden): Silas on the quay with his oars, the harbour behind him; punch on "rowed" and "nine"
const S12a = (f: number) => dolly([SILAS_AT[0] - 1.4, 1.9, SILAS_AT[2] - 6.2], [SILAS_AT[0] + 1.6, 1.3, SILAS_AT[2] + 4.0], pushK(f, 1415, 0.0012) * pushK(f, fr(T_ROWED) - 3, 0, 0.003, 25) * pushK(f, fr(T_NINE2) - 3, 0, 0.003, 25), { fov: 48, roll: -0.03 });
// shot 13 (golden): Bram looks along the three faces, then out at the harbour; punch on "harbour"
const S13a = (f: number) => dolly([10.6, 1.7, -0.4], [8.4, 1.7, LINE_Z - 1], pushK(f, 1615, 0.0022), { fov: 46, roll: 0.03 });
const S13b = (f: number) => dolly([8.4, 2.4, -3.2], [11, -2.2, 16], pushK(f, fr(T_HARBOUR) - 3, 0.0016, 0.005, 30), { fov: 50, roll: -0.03 });
// shot 14 (golden): Bram smiles and walks straight at the lens (the liar's point of view); punch on "liar"
const S14a = (f: number) => dolly([9.2, 1.65, LINE_Z], [9, 1.6, 0], pushK(f, 1712, 0.0024) * P(f, T_LIAR), { fov: 46, roll: 0.03 });
// shot 15 (golden end): the three suspects with question marks, the stranded boats and the sea behind, fireworks
const S15a = (f: number) => dolly([9.1, 2.0, -10.4], [9, 1.75, LINE_Z], pushK(f, 1792, 0.0005) * pushK(f, fr(T_COMMENTS) - 3, 0, 0.002, 20), { fov: 66, roll: -0.03 });

export const F_DOWN = fr(T_MIDNIGHT) - 10;
export const F_HARB = fr(T_HARBOUR) - 26;
export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 154, s: S2a }],
  3: [{ f: 236, s: S3a }],
  4: [{ f: 360, s: S4a }],
  5: [{ f: 446, s: S5a }],
  6: [{ f: 554, s: S6a }, { f: F_DOWN, dur: 40, s: S6b }],
  7: [{ f: 755, s: S7a }],
  8: [{ f: 878, s: S8a }],
  9: [{ f: 965, s: S9a }],
  10: [{ f: 1067, s: S10a }],
  11: [{ f: 1239, s: S11a }],
  12: [{ f: 1415, s: S12a }],
  13: [{ f: 1615, s: S13a }, { f: F_HARB, dur: 34, s: S13b }],
  14: [{ f: 1712, s: S14a }],
  15: [{ f: 1792, s: S15a }],
};

// impact kicks: [seconds, strength]: the bell rings on "rang", "gone", "liar"
const KICKS: [number, number][] = [[T_RANG - 2 / 30, 0.2], [T_GONE - 2 / 30, 0.15], [T_LIAR - 2 / 30, 0.15]];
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
void bx; void bz;

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const at = (p: V3) => () => p;
export const DOF: Dof[] = [
  { f: 0, cInf: 15, focus: at([0.4, 1.7, -0.6]) },
  { f: 154, cInf: 0 },
  { f: 236, cInf: 12, focus: at([BRAM_AT[0], 1.7, BRAM_AT[2]]) },
  { f: 360, cInf: 11, focus: at([BRAM_AT[0], 1.7, BRAM_AT[2]]) },
  { f: 446, cInf: 0 },
  { f: 878, cInf: 13, focus: at([0, 2.4, -2.5]) },
  { f: 965, cInf: 10, focus: at([9, 1.7, LINE_Z]) },
  { f: 1067, cInf: 12, focus: at([AGNES_AT[0], 1.7, AGNES_AT[2]]) },
  { f: 1239, cInf: 12, focus: at([TOMAS_AT[0], 1.7, TOMAS_AT[2]]) },
  { f: 1415, cInf: 10, focus: at([SILAS_AT[0], 1.7, SILAS_AT[2]]) },
  { f: 1615, cInf: 12, focus: at([8.1, 1.7, -1.9]) },
  { f: F_HARB, dur: 30, cInf: 0 },
  { f: 1712, cInf: 13, focus: (f) => [9, 1.7, -1.2 - 2.6 * smooth((f / FPS - T_WALKED + 0.1) / 1.4)] },
  { f: 1792, cInf: 7, focus: at([9, 1.7, LINE_Z]) },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus ?? (k < 1 ? p.focus : undefined) };
};

/** near framing objects: Kenney models just in front of the lens for a few shots */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
