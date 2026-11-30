// Timeline of "Ten Thousand Skaters Started This Race in 1963": shots timed to words.json. One place: a frozen Frisian
// canal in January 1963 (our cartoon version). The canal ice is the plane y = D0 for |z| < CW; both banks are snowy
// shelves BANK_H high; the canal runs along +x. Leeuwarden (start and finish line at x = 0) and Franeker (FR_X) are
// rows of gabled houses on the banks; windmills and farms stand between them. The skaters race along +x (the finish
// shots come back toward the line along -x). The analogy (shot 8) is a hot-drink stall on the ice. Camera grammar
// of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes, flip kicks.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2010;
export const D0 = 6.0; // ice level (m)
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the set ----------------
/** canal half width (the ice ends at |z| = CW); the snowy banks beyond are BANK_H high */
export const CW = 9, BANK_H = 1.0, TOP = D0 + BANK_H;
/** Franeker; the bank spot where Paping lies down (shot 12); the hot-drink stall (shot 8); the bank of shot 7 */
export const FR_X = 1100, LIE: [number, number] = [FR_X + 2, 12.2], STALL: [number, number] = [760, -5.6], SHIV: [number, number] = [700, 12.4];
/** the thin-ice canal of shot 14 (twenty-two years later) */
export const THIN_X = 1600;

// story beats (seconds on the voice clock)
export const T_NINETEEN = 0.68, T_THOUSAND = 2.62, T_STARTED = 3.38, T_ONLY = 4.94, T_HUNDRED = 5.83, T_END = 6.94;
export const T_ELEVEN = 8.10, T_TWOH = 9.45, T_FROZEN = 10.59, T_FRIES = 11.84;
export const T_ONE = 12.91, T_JANUARY = 13.15, T_EIGHTEEN = 14.57, T_ZERO = 15.35, T_DEEP = 16.19;
export const T_THEN = 17.15, T_WIND = 17.80, T_EAST = 18.69, T_BLEW = 19.07, T_ICE = 20.10;
export const T_EYEBROWS = 20.79, T_WHITE = 21.71, T_TOES = 22.30, T_NUMB = 22.82, T_GLARE = 23.68, T_BLIND = 25.90;
export const T_BY = 27.23, T_FOUR = 28.09, T_WHY = 29.07, T_COLDER = 29.49, T_DAWN = 30.38;
export const T_YOU = 31.20, T_WIND2 = 32.01, T_SOUP = 33.91, T_BLOWING = 34.33;
export const T_SO = 35.27, T_GUST = 35.67, T_STRIPS = 35.92, T_SKIN = 37.29, T_BITES = 38.42, T_FROST = 38.96;
export const T_ONEBY = 39.91, T_THOUSANDS = 40.60, T_STEPPED = 41.25, T_BUT = 42.25, T_SKATER = 42.64;
export const T_REINIER = 43.35, T_BROKE = 44.20, T_ALONE = 46.17;
export const T_NEAR = 47.04, T_AHEAD = 48.45, T_LAY = 48.80, T_LEGS = 50.16, T_AIR = 50.74, T_STRANGER = 51.48, T_COAT = 52.45;
export const T_HE = 53.55, T_WON = 53.69, T_TWENTY = 54.21;
export const T_AND = 55.42, T_THICK = 56.51, T_ANOTHER = 57.15, T_YEARS = 58.50;
export const T_SO2 = 59.39, T_HARDEST = 59.69, T_WON2 = 61.49, T_STOPPED = 62.50, T_LIEDOWN = 63.08;

export const fr = (t: number) => Math.round(t * FPS);
/** a cut lands 3 frames before its word */
const cutAt = (t: number) => fr(t) - 3;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const B = [0, cutAt(T_ONLY), cutAt(7.72), cutAt(T_ONE), cutAt(T_THEN), cutAt(T_EYEBROWS), cutAt(T_BY), cutAt(T_YOU), cutAt(T_SO),
  cutAt(T_ONEBY), cutAt(T_REINIER), cutAt(T_NEAR), cutAt(T_HE), cutAt(T_AND), cutAt(T_SO2), TOTAL];
const LIGHT: Light[] = ["day", "golden", "day", "golden", "day", "day", "day", "golden", "day", "day", "day", "day", "golden", "day", "golden"];
export const SHOTS: ShotDef[] = LIGHT.map((l, i) => mk(i + 1, B[i], B[i + 1], l));
/** crossfades (frames) at place / time changes: the stall (8) and back (9), Franeker (12), years later (14), the payoff (15) */
export const XFADE: Record<number, number> = { 8: 10, 9: 10, 12: 10, 14: 10, 15: 10 };
export const FLASH_AT = B[2];

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story physics ----------------
const hsh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** a skater of a pack: lane z, start offset, speed, stroke phase offset, outfit */
export type Sk = { x0: number; z: number; v: number; ph: number; o: number };
/** the mass start of the hook (shot 1): forty skaters filling the canal */
export const PACK: Sk[] = Array.from({ length: 40 }, (_, i) => ({
  x0: -6 - (i % 10) * 6.2 - hsh(i, 1) * 3, z: -6.6 + (Math.floor(i / 10) * 4.4 + hsh(i, 2) * 2.2) % 13.2, v: 4.2 + hsh(i, 3) * 0.8, ph: hsh(i, 4), o: i % 8,
}));
/** the string of skaters along the canal in the aerial (shot 3) */
export const STRING: Sk[] = Array.from({ length: 24 }, (_, i) => ({ x0: 170 + i * 7.5 + hsh(i, 5) * 4, z: -4.5 + hsh(i, 6) * 9, v: 4.8 + hsh(i, 7) * 0.6, ph: hsh(i, 8), o: (i + 3) % 8 }));
/** the dawn start (shot 4): skaters setting off away from the lens */
export const DAWN: Sk[] = Array.from({ length: 16 }, (_, i) => ({ x0: -1 - (i % 4) * 3.2 - hsh(i, 9) * 1.5, z: -5 + (i % 5) * 2.4 + hsh(i, 10) * 0.8, v: 2.6 + hsh(i, 11) * 0.6, ph: hsh(i, 12), o: (i + 5) % 8 }));
/** the group in the wind (shot 5) */
export const WINDG: Sk[] = [[0.0, -3.4], [1.0, 0.0], [-1.4, 1.6], [1.8, -1.4], [-2.0, -0.8], [2.4, 2.6]].map(([dx, z], i) => ({ x0: dx, z, v: 0, ph: hsh(i, 13), o: (i + 1) % 8 }));
/** the leading group Paping leaves behind (shot 11): offsets behind him */
export const LEADERS: [number, number][] = [[-5, -2.2], [-6.4, 1.6], [-8.2, -0.4]];
/** Paping's x in shot 11 and the leaders' x */
export const papX = (t: number) => 860 + (t - T_REINIER) * 5.4 + 0.9 * Math.max(0, t - T_BROKE) ** 1.5;
export const leadX = (t: number, k: number) => 860 + LEADERS[k][0] + (t - T_REINIER) * 5.2;
/** pack speed in the wind (shot 5) and the tracking base */
export const windX = (t: number) => 480 + (t - T_THEN) * 3.2;
/** the close-ups of shot 6 / 9 track a skater at this x */
export const cuX = (t: number) => 560 + (t - T_EYEBROWS) * 3.0;
export const guX = (t: number) => 820 + (t - T_SO) * 2.6;
/** the finish (shots 2, 13): skaters come back toward the line at x = 0 along -x */
export const fin2X = (t: number, k: number) => 15 - (t - T_ONLY) * 2.4 + k * 3.2;
export const fin13X = (t: number) => 12 - (t - T_HE) * 4.6;
/** the mercury of the thermometer: 0 = minus eighteen, 1 = minus four */
export const merc = (t: number) => smooth((t - T_BY - 0.2) / (T_FOUR + 0.4 - T_BY));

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
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const P = (t: number) => fr(t) - 3;
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const track = (x: number, pos: V3, look: V3, k: number, rest: Partial<Cam> = {}) =>
  dolly([x + pos[0], pos[1], pos[2]], [x + look[0], look[1], look[2]], k, rest);

const Y = D0;
/** in-shot cuts: shot 6 to the second skater on "glare", shot 12 to the stranger on "stranger" */
export const F_GLARE = P(T_GLARE), F_STRANGER = P(T_STRANGER);

// 1 (hook, day): ahead of the mass start, the pack comes toward the lens; punches on "thousand", "started"
const S1 = (f: number) => dolly([34, Y + 4.2, -9], [-14, Y + 1.2, 1.5], pushK(f, 0, 0.0012) * pushK(f, P(T_THOUSAND), 0, 0.004, 30) * pushK(f, P(T_STARTED), 0, 0.003, 30), { fov: 50, roll: 0.035 });
// 2 (golden): low at the finish line: three worn-out skaters come in; punch on "hundred"
const S2 = (f: number) => dolly([-12, Y + 1.7, -0.6], [14, Y + 1.5, 0.4], pushK(f, B[1], 0.0016) * pushK(f, P(T_HUNDRED), 0, 0.005, 30), { fov: 54, roll: -0.03 });
// 3: high over the canal, tracking a string of skaters past farms and windmills; punch on "Friesland"
const S3 = (f: number) => track(200 + (f / FPS - 7.6) * 5.0, [-30, Y + 17, -24], [20, Y, 2], pushK(f, B[2], 0.0010) * pushK(f, P(T_FRIES), 0, 0.003, 30), { fov: 52, roll: 0.03 });
// 4 (golden dawn): low behind the start: the skaters set off into the sunrise; punch on "eighteen" and "deep"
const S4 = (f: number) => dolly([-15, Y + 1.9, -3.2], [10, Y + 1.6, 1.2], pushK(f, B[3], 0.0014) * pushK(f, P(T_EIGHTEEN), 0, 0.004, 30) * pushK(f, P(T_DEEP), 0, 0.004, 30), { fov: 50, roll: 0.035 });
// 5: tracking beside the group bent into the wind; kick on "wind"
const S5 = (f: number) => track(windX(f / FPS), [3.4, Y + 2.2, -8.4], [0.6, Y + 1.3, 0.2], pushK(f, B[4], 0.0014) * pushK(f, P(T_BLEW), 0, 0.004, 30), { fov: 56, roll: -0.04 });
// 6: close beside a skater (frosted eyebrows), cut on "glare" to a second, snow-blind skater
const S6a = (f: number) => track(cuX(f / FPS), [2.6, Y + 1.85, -3.4], [0, Y + 1.7, 0], pushK(f, B[5], 0.0018) * pushK(f, P(T_WHITE), 0, 0.005, 30) * pushK(f, P(T_NUMB), 0, 0.004, 30), { fov: 44, roll: 0.03 });
const S6b = (f: number) => track(cuX(f / FPS), [-2.4, Y + 1.8, -3.2 + 3.0], [0, Y + 1.7, 3.0], pushK(f, F_GLARE, 0.0018) * pushK(f, P(T_BLIND), 0, 0.005, 30), { fov: 44, roll: -0.03 });
// 7: a frozen skater on the bank beside a giant thermometer; punch on "why"
const [SVX, SVZ] = SHIV;
const S7 = (f: number) => dolly([SVX + 3.4, Y + 2.2, 4.2], [SVX + 0.6, TOP + 1.3, SVZ], pushK(f, B[6], 0.0016) * pushK(f, P(T_WHY), 0, 0.005, 30), { fov: 46, roll: -0.03 });
// 8 (golden): the analogy at the hot-drink stall: a man blows on his soup; punch on "blowing"
const [STX, STZ] = STALL;
const S8 = (f: number) => dolly([STX + 0.6, Y + 1.85, STZ + 4.6], [STX + 0.1, Y + 1.55, STZ + 0.9], pushK(f, B[7], 0.0014) * pushK(f, P(T_SOUP), 0, 0.004, 30) * pushK(f, P(T_BLOWING), 0, 0.005, 30), { fov: 44, roll: 0.03 });
// 9: back on the canal: a skater's warm glow is stripped away by the gusts; punch on "frost"
const S9 = (f: number) => track(guX(f / FPS), [2.6, Y + 1.95, -4.4], [0, Y + 1.45, 0], pushK(f, B[8], 0.0016) * pushK(f, P(T_STRIPS), 0, 0.004, 30) * pushK(f, P(T_FROST), 0, 0.006, 30), { fov: 46, roll: -0.03 });
// 10: wide: skaters giving up, sitting on the bank; a few still skating
const S10 = (f: number) => dolly([945, Y + 2.8, -2.0], [931, TOP + 0.9, 10.5], pushK(f, B[9], 0.0012) * pushK(f, P(T_THOUSANDS), 0, 0.003, 30), { fov: 50, roll: 0.03 });
// 11: low ahead of Paping as he breaks away; kick on "broke", punch on "alone"
const S11 = (f: number) => track(papX(f / FPS), [6.4, Y + 1.4, -3.6], [-2.0, Y + 1.5, 0.2], pushK(f, B[10], 0.0014) * pushK(f, P(T_ALONE), 0, 0.005, 30), { fov: 50, roll: -0.04 });
// 12: Franeker: Paping lies in the snow, legs in the air; cut on "stranger" to the man who hands him a coat
const [LX, LZ] = LIE;
const S12a = (f: number) => dolly([LX + 6.5, Y + 2.6, 2.0], [LX, TOP + 0.9, LZ - 0.4], pushK(f, B[11], 0.0012) * pushK(f, P(T_LAY), 0, 0.004, 30) * pushK(f, P(T_LEGS), 0, 0.005, 30), { fov: 48, roll: 0.03 });
const S12b = (f: number) => dolly([LX - 2.2, TOP + 1.6, LZ - 4.6], [LX + 1.1, TOP + 1.0, LZ + 0.4], pushK(f, F_STRANGER, 0.0018) * pushK(f, P(T_COAT), 0, 0.005, 30), { fov: 44, roll: -0.03 });
// 13 (golden): the finish line at Leeuwarden: Paping comes in alone, the crowd cheers; kick on "won"
const S13 = (f: number) => dolly([-8, Y + 1.7, -1.6], [10, Y + 1.6, 0.6], pushK(f, B[12], 0.0018) * pushK(f, P(T_TWENTY), 0, 0.005, 30), { fov: 54, roll: 0.03 });
// 14: years later: the canal with thin, cracked ice and nobody on it; a boy taps it from the bank
const S14 = (f: number) => dolly([THIN_X + 9, Y + 3.0, -5.5], [THIN_X - 1, Y + 0.8, 5.5], pushK(f, B[13], 0.0012) * pushK(f, P(T_THICK), 0, 0.004, 30) * pushK(f, P(T_YEARS), 0, 0.004, 30), { fov: 48, roll: -0.03 });
// 15 (golden): the payoff at the finish: the hero flat on his back in the snow, legs up, the crowd laughing; kick on "lie-down"
const S15 = (f: number) => dolly([7.5, TOP + 1.7, 3.2], [1.6, TOP + 0.7, 11.6], pushK(f, B[14], 0.0012) * pushK(f, P(T_HARDEST), 0, 0.003, 30) * pushK(f, P(T_LIEDOWN), 0, 0.006, 30), { fov: 50, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }], 2: [{ f: B[1], s: S2 }], 3: [{ f: B[2], s: S3 }], 4: [{ f: B[3], s: S4 }], 5: [{ f: B[4], s: S5 }],
  6: [{ f: B[5], s: S6a }, { f: F_GLARE, cut: true, s: S6b }], 7: [{ f: B[6], s: S7 }], 8: [{ f: B[7], s: S8 }], 9: [{ f: B[8], s: S9 }],
  10: [{ f: B[9], s: S10 }], 11: [{ f: B[10], s: S11 }], 12: [{ f: B[11], s: S12a }, { f: F_STRANGER, cut: true, s: S12b }],
  13: [{ f: B[12], s: S13 }], 14: [{ f: B[13], s: S14 }], 15: [{ f: B[14], s: S15 }],
};

// impact kicks: [seconds, strength]: "wind", "broke", "won", "lie-down"
const KICKS: [number, number][] = [[T_WIND - 2 / 30, 0.3], [T_BROKE - 2 / 30, 0.25], [T_WON - 2 / 30, 0.3], [T_LIEDOWN - 2 / 30, 0.3]];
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
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: B[1], cInf: 10, focus: (f) => [fin2X(f / FPS, 0), Y + 1.6, 0] },
  { f: B[2], cInf: 0 },
  { f: B[3], cInf: 0 },
  { f: B[4], cInf: 0 },
  { f: B[5], cInf: 13, focus: (f) => [cuX(f / FPS), Y + 1.7, 0] },
  { f: F_GLARE, cInf: 13, focus: (f) => [cuX(f / FPS), Y + 1.7, 3.0] },
  { f: B[6], cInf: 11, focus: at([SVX, TOP + 1.4, SVZ]) },
  { f: B[7], cInf: 13, focus: at([STX, Y + 1.6, STZ + 0.9]) },
  { f: B[8], cInf: 12, focus: (f) => [guX(f / FPS), Y + 1.65, 0] },
  { f: B[9], cInf: 0 },
  { f: B[10], cInf: 10, focus: (f) => [papX(f / FPS), Y + 1.6, 0] },
  { f: B[11], cInf: 0 },
  { f: F_STRANGER, cInf: 12, focus: at([LX + 0.3, TOP + 1.0, LZ]) },
  { f: B[12], cInf: 10, focus: (f) => [fin13X(f / FPS), Y + 1.6, 0] },
  { f: B[13], cInf: 0 },
  { f: B[14], cInf: 11, focus: at([1.6, TOP + 0.8, 11.6]) },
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
  { a: B[6], b: B[7], kit: "lantern", pos: [SVX + 3.6, TOP, 10.0], s: 2.0 },
  { a: B[14], b: TOTAL, kit: "lantern", pos: [5.2, TOP, 9.6], s: 2.0 },
];
