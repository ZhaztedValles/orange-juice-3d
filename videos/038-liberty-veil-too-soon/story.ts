// Timeline of "Unveiled Too Soon": shots timed to words.json. New York harbor, 28 October 1886 (our cartoon version):
// Bedloe's Island in the middle of the water with its stone terrace, the tall pedestal and the copper statue on top
// (facing +z), her face under a French flag; the speakers' platform at the foot of the terrace, the crowd on the grass
// in front of it, steamboats all around, and the city's wharf and houses far behind the island (z = CITY_Z) in the fog.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2070;
export const D0 = 6.0; // ground level of the island (m)
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** harbor water level; the island's half size; the stone terrace (half size, top) */
export const WY = D0 - 1.2;
export const ISL = 36;
export const TER = 11, TER_Y = D0 + 3;
/** the pedestal top, the statue's base (top of her plinth) and her head centre; she faces +z */
export const P_TOP = D0 + 15.6;
export const SB = P_TOP + 1.2;
export const HEAD_Y = SB + 14.8;
/** the torch: where the hand holds it, and the cup on top */
export const TORCH: V3 = [-2.6, SB + 19.6, 0.3];
/** the speakers' platform in front of the terrace: x extent, z extent, deck height */
export const PLAT_X = 8, PLAT_Z0 = 11, PLAT_Z1 = 16.5, DECK = D0 + 1.6;
/** who stands where on the platform (x, z) */
export const EVARTS: [number, number] = [0.8, 14.7];
export const LECTERN: [number, number] = [0.8, 15.4];
export const BART: [number, number] = [4.2, 13.9];
export const PRES: [number, number] = [-2.6, 12.9];
export const LESSEPS: [number, number] = [-4.8, 13.4];
/** the man who gives the signal, on the grass at the platform's corner */
export const SIGNAL: [number, number] = [-5.8, 18.4];
/** the city: the wharf edge (z), far behind the island */
export const CITY_Z = -235;

// story beats (seconds on the voice clock)
export const T_UNVEILED = 2.34, T_EARLY = 3.16, T_MIDDLE = 3.73, T_SPEECH = 4.85;
export const T_YORK = 6.15, T_ISLAND = 8.86, T_COPPER = 10.10, T_FRANCE = 11.01, T_FACE = 11.66, T_FLAG = 13.36;
export const T_HER = 14.30, T_CORD = 16.35, T_SENATOR = 17.36, T_SIGNAL = 19.48, T_PULL = 20.57;
export const T_TEN = 21.73, T_POURING = 22.84, T_BARELY = 25.02, T_THREE = 26.69, T_WHISTLES = 28.65;
export const T_FIVE = 29.77, T_PRESIDENT = 30.90, T_BEGINS = 32.92;
export const T_ONE = 33.86, T_PLAN = 34.92, T_BREATH = 37.04;
export const T_SOMEBODY = 37.56, T_PAUSE = 38.49, T_SIGNAL2 = 39.64, T_UP = 40.30;
export const T_BARTHOLDI = 40.96, T_PULLS = 41.51, T_SOAKING = 42.14, T_SLIDES = 42.94, T_FACE2 = 43.64;
export const T_ZERO = 44.48, T_SOON = 45.56;
export const T_CANNONS = 46.578, T_BANDS = 47.52, T_WHISTLES2 = 48.30, T_HARBOR = 49.60;
export const T_EVARTS3 = 50.44, T_NOBODY = 51.75, T_WORD = 52.61;
export const T_GUEST = 53.92, T_GRUMBLED = 54.31, T_STEAM = 54.96, T_HARM = 57.64;
export const T_TORCH = 58.92, T_DARK = 59.66, T_RAIN = 60.56, T_FIREWORKS = 61.49;
export const T_LADY = 62.92, T_SHIP = 64.15, T_INTERRUPTING = 65.283, T_SENATOR2 = 66.09;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 169), mk(2, 169, 300), mk(3, 300, 427), mk(4, 427, 519), mk(5, 519, 649), mk(6, 649, 798),
  mk(7, 798, 890), mk(8, 890, 1013), mk(9, 1013, 1124), mk(10, 1124, 1226), mk(11, 1226, 1332), mk(12, 1332, 1394),
  mk(13, 1394, 1507), mk(14, 1507, 1602), mk(15, 1602, 1751), mk(16, 1751, 1876), mk(17, 1876, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: to the city wharf (6), back out on the water (7), the calm golden end (17) */
export const XFADE: Record<number, number> = { 6: 10, 7: 10, 17: 12 };
export const FLASH_AT = 169;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story physics ----------------
/** the flag over her face: 0 on the face .. 1 slid down to her feet. Falls in the hook (a flash-forward) and for real
 * in shot 11; on in shots 2-10, off from shot 12 on */
export const unveilU = (id: number, t: number) =>
  id === 1 ? smooth((t - T_UNVEILED + 0.1) / 1.1) : id < 11 ? 0 : id === 11 ? smooth((t - T_SLIDES + 0.35) / 1.4) : 1;
/** how hard it rains (0..1) per shot: pouring on the wharf, lighter on the island, none at the golden end */
export const rainK = (id: number) => (id === 17 ? 0 : id === 6 ? 1 : id === 2 || id === 7 || id === 13 ? 0.7 : 0.55);
/** fog [near, far] per shot: thick over the water (the city can barely see the island), thinner on the island */
export const fogAt = (id: number): [number, number] =>
  id === 6 ? [12, 330] : id === 2 || id === 7 || id === 13 ? [30, 520] : id === 17 ? [60, 700] : [25, 420];
/** Evarts speaking (mouth moving) at t */
export const talking = (t: number) => (t > 30.6 && t < 36.4) || (t < 4.3) || (t > 50.2 && t < 53.4);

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

const [EX, EZ] = EVARTS, [BX, BZ] = BART, [LX, LZ] = LESSEPS, [GX, GZ] = SIGNAL;
// shot 1 (hook): her face as the flag slides off; cut on "middle" to Evarts at the lectern, open-mouthed
export const F_MIDDLE = fr(T_MIDDLE) - 3;
const S1a = (f: number) => dolly([3.2, HEAD_Y - 2.6, 17], [0, HEAD_Y - 0.4, 1.0], pushK(f, 0, 0.0012) * pushK(f, fr(T_UNVEILED) - 3, 0, 0.004, 30), { fov: 34, roll: 0.04 });
const S1b = (f: number) => dolly([EX + 1.8, DECK + 2.0, EZ + 5.6], [EX - 0.1, DECK + 1.55, EZ], pushK(f, F_MIDDLE, 0.0016) * pushK(f, fr(T_SPEECH) - 3, 0, 0.006, 30), { fov: 40, roll: -0.04 });
// shot 2: high over the harbor: the island, the statue, the boats, the city in the fog behind
const S2a = (f: number) => dolly([78, D0 + 46, 150], [0, D0 + 14, -10], pushK(f, 169, 0.0016) * pushK(f, fr(T_ISLAND) - 3, 0, 0.003, 30), { fov: 50, roll: 0.03 });
// shot 3: the copper giant, her face under the flag; punches on "face" and "flag"
const S3a = (f: number) => dolly([9, SB + 7.5, 38], [0, SB + 11.5, 0], pushK(f, 300, 0.0014) * pushK(f, fr(T_FACE) - 3, 0, 0.003, 30) * pushK(f, fr(T_FLAG) - 3, 0, 0.006, 25), { fov: 44, roll: -0.03 });
// shot 4: Bartholdi on the platform with the cord running up to her face; punch on "cord"
const S4a = (f: number) => dolly([BX + 2.6, DECK + 1.5, BZ + 5.2], [BX - 0.2, DECK + 2.1, BZ], pushK(f, 427, 0.0016) * pushK(f, fr(T_CORD) - 3, 0, 0.005, 30), { fov: 42, roll: 0.03 });
// shot 5: Evarts at the lectern and the signal man at the corner of the platform; punch on "signal"
const S5a = (f: number) => dolly([-3.6, D0 + 3.0, 38], [-2.6, DECK + 0.4, 16], pushK(f, 519, 0.0014) * pushK(f, fr(T_SIGNAL) - 3, 0, 0.004, 30), { fov: 52, roll: -0.03 });
// shot 6: the city wharf in the rain, the island a grey shape in the fog; punch on "barely"
export const WH: [number, number] = [18, CITY_Z - 6];
const S6a = (f: number) => dolly([WH[0] + 9, D0 + 2.0, WH[1] - 7], [WH[0] - 4, D0 + 3.4, WH[1] + 30], pushK(f, 649, 0.0012) * pushK(f, fr(T_BARELY) - 3, 0, 0.004, 30), { fov: 50, roll: 0.03 });
// shot 7: low on the water among the steamboats, the island behind
const S7a = (f: number) => dolly([46, WY + 4.5, 92], [2, D0 + 10, 0], pushK(f, 798, 0.0016) * pushK(f, fr(T_WHISTLES) - 3, 0, 0.004, 30), { fov: 48, roll: -0.03 });
// shot 8: the platform: the president takes his seat, Evarts begins
const S8a = (f: number) => dolly([-3.5, DECK + 2.4, 25], [-1.0, DECK + 1.3, 13.6], pushK(f, 890, 0.0014) * pushK(f, fr(T_BEGINS) - 3, 0, 0.004, 30), { fov: 46, roll: 0.03 });
// shot 9: close on Evarts: he stops for a breath
const S9a = (f: number) => dolly([EX + 1.4, DECK + 1.9, EZ + 3.9], [EX, DECK + 1.6, EZ], pushK(f, 1013, 0.0016) * pushK(f, fr(T_BREATH) - 3, 0, 0.006, 30), { fov: 38, roll: -0.03 });
// shot 10: the signal man waves his handkerchief; punch on "up"
const S10a = (f: number) => dolly([GX + 2.6, D0 + 1.9, GZ + 4.6], [GX, D0 + 1.7, GZ], pushK(f, 1124, 0.0016) * pushK(f, fr(T_UP) - 3, 0, 0.007, 30), { fov: 40, roll: 0.03 });
// shot 11: Bartholdi pulls; cut on "soaking" to her face as the wet flag slides off
export const F_SOAKING = fr(T_SOAKING) - 3;
const S11a = (f: number) => dolly([BX + 2.3, DECK + 1.3, BZ + 4.4], [BX - 0.3, DECK + 2.2, BZ], pushK(f, 1226, 0.0014) * pushK(f, fr(T_PULLS) - 3, 0, 0.006, 30), { fov: 44, roll: -0.03 });
const S11b = (f: number) => dolly([-3.4, HEAD_Y - 3.0, 16], [0, HEAD_Y - 0.8, 1.0], pushK(f, F_SOAKING, 0.0016) * pushK(f, fr(T_FACE2) - 3, 0, 0.005, 30), { fov: 36, roll: 0.04 });
// shot 12: "Zero": Evarts mid-word, the bare-faced statue towering behind
const S12a = (f: number) => dolly([EX + 2.2, DECK + 0.7, EZ + 5.2], [EX - 0.5, DECK + 3.4, EZ - 3], pushK(f, 1332, 0.0016) * pushK(f, fr(T_SOON) - 3, 0, 0.006, 25), { fov: 52, roll: -0.04 });
// shot 13: the harbor erupts: cannon smoke from the warships, steam from every boat
const S13a = (f: number) => dolly([84, WY + 14, 118], [0, D0 + 12, 6], pushK(f, 1394, 0.0018) * pushK(f, fr(T_CANNONS) - 3, 0, 0.004, 25) * pushK(f, fr(T_WHISTLES2) - 3, 0, 0.004, 25), { fov: 52, roll: 0.03 });
// shot 14: Evarts still talking, the crowd holding its ears
const S14a = (f: number) => dolly([-1.6, D0 + 2.6, 22.5], [0.4, DECK + 1.3, 14.8], pushK(f, 1507, 0.0016) * pushK(f, fr(T_WORD) - 3, 0, 0.005, 30), { fov: 42, roll: -0.03 });
// shot 15: the French guest grumbles, steam drifting behind him; punch on "harm"
const S15a = (f: number) => dolly([LX + 1.6, DECK + 1.9, LZ + 4.2], [LX, DECK + 1.75, LZ], pushK(f, 1602, 0.0016) * pushK(f, fr(T_HARM) - 3, 0, 0.006, 30), { fov: 38, roll: 0.03 });
// shot 16: up at the dark torch in the rain; punch on "dark"
const S16a = (f: number) => dolly([TORCH[0] - 9, TORCH[1] - 4.5, 16], [TORCH[0], TORCH[1] + 0.4, TORCH[2]], pushK(f, 1751, 0.0014) * pushK(f, fr(T_DARK) - 3, 0, 0.005, 30), { fov: 40, roll: -0.04 });
// shot 17 (golden): years of ships: a steamboat passes the statue; punch on "senator"
const S17a = (f: number) => dolly([-40, WY + 13, 86], [-6, D0 + 10, 10], pushK(f, 1876, 0.0012) * pushK(f, fr(T_SENATOR2) - 3, 0, 0.004, 25), { fov: 50, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: F_MIDDLE, cut: true, s: S1b }],
  2: [{ f: 169, s: S2a }],
  3: [{ f: 300, s: S3a }],
  4: [{ f: 427, s: S4a }],
  5: [{ f: 519, s: S5a }],
  6: [{ f: 649, s: S6a }],
  7: [{ f: 798, s: S7a }],
  8: [{ f: 890, s: S8a }],
  9: [{ f: 1013, s: S9a }],
  10: [{ f: 1124, s: S10a }],
  11: [{ f: 1226, s: S11a }, { f: F_SOAKING, cut: true, s: S11b }],
  12: [{ f: 1332, s: S12a }],
  13: [{ f: 1394, s: S13a }],
  14: [{ f: 1507, s: S14a }],
  15: [{ f: 1602, s: S15a }],
  16: [{ f: 1751, s: S16a }],
  17: [{ f: 1876, s: S17a }],
};

// impact kicks: [seconds, strength]: "early" (hook), "pulls", "Zero", "Cannons", "harm"
const KICKS: [number, number][] = [[T_EARLY - 2 / 30, 0.25], [T_PULLS - 2 / 30, 0.25], [T_ZERO - 2 / 30, 0.3], [T_CANNONS - 2 / 30, 0.35], [T_HARM - 2 / 30, 0.2]];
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
  { f: 0, cInf: 14, focus: at([0, HEAD_Y - 0.2, 1.3]) },
  { f: F_MIDDLE, cInf: 13, focus: at([EX, DECK + 1.75, EZ]) },
  { f: 169, cInf: 0 },
  { f: 427, cInf: 11, focus: at([BX, DECK + 1.75, BZ]) },
  { f: 519, cInf: 7, focus: at([EX, DECK + 1.75, EZ]) },
  { f: 649, cInf: 0 },
  { f: 890, cInf: 7, focus: at([EX, DECK + 1.75, EZ]) },
  { f: 1013, cInf: 13, focus: at([EX, DECK + 1.75, EZ]) },
  { f: 1124, cInf: 12, focus: at([GX, D0 + 1.75, GZ]) },
  { f: 1226, cInf: 11, focus: at([BX, DECK + 1.75, BZ]) },
  { f: F_SOAKING, cInf: 12, focus: at([0, HEAD_Y - 0.2, 1.3]) },
  { f: 1332, cInf: 10, focus: at([EX, DECK + 1.75, EZ]) },
  { f: 1394, cInf: 0 },
  { f: 1507, cInf: 8, focus: at([EX, DECK + 1.75, EZ]) },
  { f: 1602, cInf: 13, focus: at([LX, DECK + 1.75, LZ]) },
  { f: 1751, cInf: 0 },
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
  { a: 649, b: 798, kit: "lantern", pos: [WH[0] + 6.4, D0, WH[1] - 3.4], s: 3.2 },
  { a: 1507, b: 1602, kit: "banner-red", pos: [-5.2, D0, 24.5], s: 3.6 },
];
