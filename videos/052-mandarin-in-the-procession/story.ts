// Timeline of "A Stranger Joined Queen Victoria's Royal Procession": shots timed to words.json. Hyde Park, London,
// 1 May 1851 (our cartoon version), built as four sets far apart in one world: the inside of the glass hall (HALL, at the
// origin: the throne dais, the rail around it, the crystal fountain, elms, the crowds), the outside of the palace of
// glass in Hyde Park (CP), the royal palace and the road the state coaches take (ROAD), and the Thames with the Chinese
// junk moored at a stone quay (RIV). Camera grammar of the bridge template: slow push-ins, smootherstep glides of
// 18-40 f, hard cuts on big reframes, flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2040;
export const D0 = 6.0; // ground level (m)
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the hall: half width (x) and half depth (z) of the glass walls, wall height; the throne dais (centre, half width,
 * half depth, top); the crystal fountain; the rail in front of the dais (z, half width) */
export const HW = 30, HD = 24, WALL_H = 20;
export const DAIS: [number, number] = [0, -10.5];
export const DAIS_W = 4.0, DAIS_D = 2.4, DAIS_Y = D0 + 0.6;
export const FOUNT: [number, number] = [-6.5, -2.0];
export const RAIL_Z = -6.6, RAIL_W = 6.0;
/** the palace of glass outside: centre x, front face z */
export const CP_X = -300, CP_Z = -10;
/** the royal palace and its road: palace front z, road centre z */
export const ROAD: [number, number] = [300, 0];
export const PAL_Z = -16;
/** the Thames: the quay edge z (water beyond it), the junk's centre */
export const RIV: [number, number] = [0, 300];
export const QUAY_Z = 300;
export const JUNK: [number, number] = [0, 309];

// story beats (seconds on the voice clock)
export const T_TOURISTS = 2.67, T_QUEEN0 = 4.33, T_PARADE = 5.50;
export const T_MAY = 7.05, T_GLASS = 10.32, T_PARK = 11.12;
export const T_HOUR = 12.12, T_CROWD = 13.28, T_SHOVES = 14.84, T_RAIL = 15.50, T_THRONE = 16.21;
export const T_DUKE = 17.15, T_EARLY = 18.43, T_BIRTHDAY = 20.18;
export const T_ROBES = 22.05, T_MANDARIN = 23.09, T_WALKS = 23.57, T_SEE = 25.11, T_BIG = 26.52;
export const T_THIRTY = 27.65, T_NINE = 28.85, T_COACHES = 29.40, T_PALACE = 30.32;
export const T_FEW = 31.23, T_TRUMPETS = 32.30, T_QUEEN = 33.35, T_ALBERT = 34.08, T_FOUNTAIN = 35.44;
export const T_ZERO = 36.33, T_PRAYER = 36.95, T_CHOIR = 37.85, T_BURSTS = 38.24, T_HALLELUJAH = 38.85;
export const T_MIDDLE = 40.62, T_MANDARIN2 = 41.67, T_PUSHES = 42.12, T_BOWS = 43.36, T_QUEEN2 = 44.27;
export const T_NOONE = 45.14, T_WISH = 47.10, T_PARADE2 = 47.92, T_ARCH = 49.05;
export const T_OFF = 50.06, T_MARCHES = 50.39, T_CHEER = 51.54;
export const T_LATER = 52.98, T_HESING = 54.24, T_JUNK = 55.71, T_KEYING = 56.04, T_THAMES = 57.30;
export const T_CHINA = 59.23, T_NO = 60.05, T_ALL = 60.58;
export const T_ONE = 61.58, T_CHINA2 = 62.46, T_TOURIST = 63.89, T_BOAT = 64.30;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 192), mk(2, 192, 356), mk(3, 356, 510), mk(4, 510, 634), mk(5, 634, 829), mk(6, 829, 934),
  mk(7, 934, 1087), mk(8, 1087, 1207), mk(9, 1207, 1354), mk(10, 1354, 1501), mk(11, 1501, 1581),
  mk(12, 1581, 1776), mk(13, 1776, 1837), mk(14, 1837, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: back inside (3), the palace road (6), back inside (7), the Thames (12),
 * back inside (13), the junk at sunset (14) */
export const XFADE: Record<number, number> = { 3: 10, 6: 10, 7: 10, 12: 10, 13: 10, 14: 10 };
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
/** the front rail of the barrier: 0 upright .. 1 knocked aside (tipped back, slid), in shot 3 on "shoves" */
export const railK = (id: number, t: number) => id === 3 ? smooth((t - T_SHOVES + 0.1) / 0.6) : id > 3 ? 1 : 0;
/** the procession walk: metres walked along +x from its start, at the slow pace of a ceremony */
export const PROC_Z = 3.2, PROC_X0 = -13;
export const procX = (t: number, t0: number, x0 = PROC_X0) => x0 + 0.85 * Math.max(0, t - t0);
/** where people stand inside: the Queen and Albert on the dais; the Archbishop; the diplomats' line; the Duke */
export const QUEEN_P: [number, number] = [DAIS[0] - 0.55, DAIS[1] + 1.6];
export const ALBERT_P: [number, number] = [DAIS[0] + 0.6, DAIS[1] + 1.5];
export const ARCH_P: [number, number] = [DAIS[0] - 2.3, DAIS[1] + 3.3];
export const DIP_Z = DAIS[1] + 4.3;
export const DIP_X = [2.3, 3.4, 4.5, 5.6, 6.7];
export const DUKE_P: [number, number] = [6.2, -2.6];
/** the mandarin in shot 5: from the crowd to the Duke */
export const MAN5_A: [number, number] = [11.5, -0.4], MAN5_B: [number, number] = [7.5, -2.2];
export const man5U = (t: number) => smooth((t - T_WALKS + 0.1) / 1.6);
/** the mandarin in shot 9: through the diplomats' line to the foot of the dais, then the bow */
export const MAN9_A: [number, number] = [4.0, DIP_Z + 1.4], MAN9_B: [number, number] = [1.2, DAIS[1] + 3.0];
export const man9U = (t: number) => smooth((t - T_PUSHES + 0.2) / 1.2);
export const bowK = (t: number) => smooth((t - T_BOWS + 0.1) / 0.35) * (1 - 0.5 * smooth((t - T_BOWS - 1.4) / 0.5));
/** the state coaches on the palace road: x of coach k at time t (they roll toward +x) */
export const coachX = (k: number, t: number) => ROAD[0] - 6 - k * 9.5 + 4.2 * (t - T_THIRTY);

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

const Y = D0;
const [DX, DZ] = DAIS, [RX] = ROAD, [JX, JZ] = JUNK;

// shot 1 (hook): the procession passes the fountain, the mandarin in blue among the grandees; punch on "parade"
const S1a = (f: number) => dolly([-4.0, Y + 2.0, 10.4], [-5.4, Y + 1.5, PROC_Z], pushK(f, 0, 0.0012) * pushK(f, fr(T_PARADE) - 3, 0, 0.005, 30), { fov: 50, roll: 0.04 });
// shot 2: Hyde Park: the palace of glass and the crowds outside; punch on "glass"
const S2a = (f: number) => dolly([CP_X + 46, Y + 2.4, 52], [CP_X + 6, Y + 14, CP_Z - 6], pushK(f, 192, 0.0010) * pushK(f, fr(T_GLASS) - 3, 0, 0.004, 30), { fov: 56, roll: 0.03 });
// shot 3: the crowd floods in and shoves the rail around the throne aside; punch on "shoves"
const S3a = (f: number) => dolly([7.5, Y + 3.6, 6.0], [DX + 0.5, Y + 1.0, RAIL_Z + 0.5], pushK(f, 356, 0.0012) * pushK(f, fr(T_SHOVES) - 3, 0, 0.005, 30), { fov: 52, roll: -0.03 });
// shot 4: the Duke of Wellington arrives early, cheered; punch on "birthday"
const S4a = (f: number) => dolly([DUKE_P[0] - 1.6, Y + 1.7, DUKE_P[1] + 6.4], [DUKE_P[0] + 0.3, Y + 1.45, DUKE_P[1]], pushK(f, 510, 0.0016) * pushK(f, fr(T_BIRTHDAY) - 3, 0, 0.005, 30), { fov: 46, roll: 0.03 });
// shot 5: the mandarin walks up to the Duke; punch on "big"
const S5a = (f: number) => dolly([DUKE_P[0] + 1.4, Y + 1.8, DUKE_P[1] + 7.6], [DUKE_P[0] + 0.7, Y + 1.4, DUKE_P[1] + 0.2], pushK(f, 634, 0.0014) * pushK(f, fr(T_BIG) - 3, 0, 0.005, 30), { fov: 48, roll: -0.03 });
// shot 6: the palace road: nine state coaches roll out; a slow pan with them
const S6a = (f: number) => ({ pos: [RX - 6 + 0.06 * (f - 829), Y + 2.2, 15.5] as V3, look: [RX - 4 + 0.08 * (f - 829), Y + 2.4, 0] as V3, fov: 50, roll: 0.03 });
// shot 7: trumpets; the Queen and Albert at the dais, the fountain at the left; punch on "Queen"
const S7a = (f: number) => dolly([DX + 4.0, Y + 2.4, DZ + 13.0], [DX - 1.6, Y + 1.8, DZ + 1.4], pushK(f, 934, 0.0012) * pushK(f, fr(T_TRUMPETS) - 3, 0, 0.004, 25) * pushK(f, fr(T_QUEEN) - 3, 0, 0.004, 30), { fov: 52, roll: 0.03 });
// shot 8: zero: the Archbishop prays, the choir bursts into song; punch on "bursts"
const S8a = (f: number) => dolly([DX - 2.2, Y + 3.2, DZ + 11.0], [DX - 3.4, Y + 1.5, DZ + 0.5], pushK(f, 1087, 0.0014) * pushK(f, fr(T_BURSTS) - 3, 0, 0.005, 30), { fov: 56, roll: -0.03 });
// shot 9: the mandarin pushes through the diplomats; cut on "bows" to the bow before the Queen
export const F_BOW = fr(T_BOWS) - 4;
const S9a = (f: number) => dolly([DX + 7.4, Y + 2.0, DIP_Z + 6.8], [DX + 3.2, Y + 1.4, DIP_Z - 0.6], pushK(f, 1207, 0.0014) * pushK(f, fr(T_PUSHES) - 3, 0, 0.004, 25), { fov: 50, roll: 0.03 });
const S9b = (f: number) => dolly([DX + 0.8, Y + 1.5, DZ + 9.0], [DX + 0.7, Y + 1.3, DZ + 1.9], pushK(f, F_BOW, 0.0016) * pushK(f, F_BOW + 1, 0, 0.006, 30), { fov: 44, roll: -0.04 });
// shot 10: the Queen gestures; he joins the line next to the Archbishop; punch on "Archbishop"
const S10a = (f: number) => dolly([DX - 3.6, Y + 1.9, DZ + 9.6], [DX - 1.2, Y + 1.4, DZ + 2.8], pushK(f, 1354, 0.0016) * pushK(f, fr(T_ARCH) - 3, 0, 0.005, 30), { fov: 48, roll: 0.03 });
// shot 11: high and wide: the procession marches as thousands cheer; punch on "cheer"
const S11a = (f: number) => dolly([2.0, Y + 7.5, 17.0], [-1.0, Y + 1.0, PROC_Z], pushK(f, 1501, 0.0014) * pushK(f, fr(T_CHEER) - 3, 0, 0.005, 25), { fov: 54, roll: -0.03 });
// shot 12: the Thames: the junk Keying at the quay, visitors on board; punches on "Hesing" and "junk"
const S12a = (f: number) => dolly([JX - 7, Y + 3.6, QUAY_Z - 24], [JX - 1.5, Y + 5.5, JZ], pushK(f, 1581, 0.0012), { fov: 54, roll: 0.03 });
const S12b = (f: number) => dolly([JX - 6.8, Y + 3.0, QUAY_Z - 1.5], [JX - 5.0, Y + 2.0, JZ - 1.6], pushK(f, fr(T_HESING) + 27, 0.0014) * pushK(f, fr(T_JUNK) - 3, 0, 0.004, 25), { fov: 48, roll: 0.03 });
// shot 13: the diplomats' line again: no one from China among them but him; punch on "no"
const S13a = (f: number) => dolly([DX + 4.6, Y + 1.8, DIP_Z + 6.0], [DX + 4.3, Y + 1.4, DIP_Z], pushK(f, 1776, 0.0018) * pushK(f, fr(T_NO) - 3, 0, 0.005, 25), { fov: 46, roll: -0.03 });
// shot 14 (golden): the junk at sunset, Hesing on the gangway; punch on "boat"
const S14a = (f: number) => dolly([JX + 1.5, Y + 2.0, QUAY_Z - 8.0], [JX - 4.5, Y + 2.0, QUAY_Z + 1.0], pushK(f, 1837, 0.0012) * pushK(f, fr(T_BOAT) - 3, 0, 0.005, 30), { fov: 50, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 192, s: S2a }],
  3: [{ f: 356, s: S3a }],
  4: [{ f: 510, s: S4a }],
  5: [{ f: 634, s: S5a }],
  6: [{ f: 829, s: S6a }],
  7: [{ f: 934, s: S7a }],
  8: [{ f: 1087, s: S8a }],
  9: [{ f: 1207, s: S9a }, { f: F_BOW, cut: true, s: S9b }],
  10: [{ f: 1354, s: S10a }],
  11: [{ f: 1501, s: S11a }],
  12: [{ f: 1581, s: S12a }, { f: fr(T_HESING) - 3, dur: 30, s: S12b }],
  13: [{ f: 1776, s: S13a }],
  14: [{ f: 1837, s: S14a }],
};

// impact kicks: [seconds, strength]: "parade" (hook), "shoves", "Zero", "bows", "boat"
const KICKS: [number, number][] = [[T_PARADE - 2 / 30, 0.25], [T_SHOVES - 2 / 30, 0.3], [T_ZERO - 2 / 30, 0.25], [T_BOWS - 2 / 30, 0.25], [T_BOAT - 2 / 30, 0.2]];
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
  { f: 0, cInf: 7, focus: (f) => [procX(f / FPS, -2) - 2.2, Y + 1.6, PROC_Z] },
  { f: 192, cInf: 0 },
  { f: 356, cInf: 0 },
  { f: 510, cInf: 12, focus: at([DUKE_P[0], Y + 1.75, DUKE_P[1]]) },
  { f: 634, cInf: 11, focus: at([MAN5_B[0], Y + 1.75, MAN5_B[1]]) },
  { f: 829, cInf: 0 },
  { f: 934, cInf: 7, focus: at([QUEEN_P[0], DAIS_Y + 1.6, QUEEN_P[1]]) },
  { f: 1087, cInf: 10, focus: at([ARCH_P[0], Y + 1.75, ARCH_P[1]]) },
  { f: 1207, cInf: 10, focus: at([MAN9_A[0], Y + 1.75, MAN9_A[1] - 0.6]) },
  { f: F_BOW, cInf: 13, focus: at([MAN9_B[0], Y + 1.4, MAN9_B[1]]) },
  { f: 1354, cInf: 11, focus: at([ARCH_P[0] + 0.8, Y + 1.75, ARCH_P[1]]) },
  { f: 1501, cInf: 0 },
  { f: 1581, cInf: 0 },
  { f: fr(T_HESING) - 3, dur: 30, cInf: 9, focus: at([JX - 5.0, Y + 2.3, JZ - 1.6]) },
  { f: 1776, cInf: 12, focus: at([DIP_X[2], Y + 1.75, DIP_Z]) },
  { f: 1837, cInf: 5, focus: at([JX - 4.0, Y + 1.9, QUAY_Z + 1.0]) },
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
  { a: 829, b: 934, kit: "lantern", pos: [RX - 1.5, Y, 10.5], s: 3.4 },
  { a: 1581, b: 1776, kit: "lantern", pos: [JX - 7.6, Y, QUAY_Z - 17.0], s: 3.0 },
];
