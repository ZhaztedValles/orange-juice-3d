// Timeline of "A Burglar Stole Billiard Balls and Left His Thumb in the Wet Paint (1902)": shots timed to words.json.
// London, 1902 (our cartoon version), built as four sets far apart in one world: Denmark Hill (a street along x with
// a row of houses on each side; the smart cream villa at x = 0 on the north side, its front at N_Z, with the freshly
// painted window at WIN), the billiard room inside it (ROOM), the fingerprint office at Scotland Yard with its cabinets
// of cards (OFFICE) and the courtroom with the jury box and the dock (COURT). Camera grammar of the bridge template:
// slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes, flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2030;
export const D0 = 6.0; // ground level (m)
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the street: north fronts at N_Z face +z, south fronts at SOUTH_Z face -z */
export const N_Z = -10, SOUTH_Z = 11;
/** the villa's freshly painted window: centre x, the sill's top, how far the sill stands out of the wall */
export const WIN: V3 = [3.0, D0 + 1.0, N_Z];
export const SILL_OUT = 0.34;
/** the billiard room, the fingerprint office, the courtroom (centres; each open toward +z) */
export const ROOM: [number, number] = [0, 300];
export const OFFICE: [number, number] = [300, 0];
export const COURT: [number, number] = [0, -300];
/** the billiard table: centre (x, z), half sizes, height of the cloth */
export const TABLE: V3 = [ROOM[0], D0 + 0.82, ROOM[1] - 0.6];
export const TW = 1.15, TD = 0.62;
/** the office desk (centre x, z) and its top */
export const DESK: V3 = [OFFICE[0] + 0.2, D0 + 0.78, OFFICE[1] - 0.6];
/** the courtroom: the jury box along the west wall, the dock in the middle */
export const JURY_X = COURT[0] - 3.4, DOCK: V3 = [COURT[0] + 1.4, D0, COURT[1] - 1.6];

// story beats (seconds on the voice clock)
export const T_BALLS = 3.75, T_THUMB = 5.04, T_JAIL = 5.79;
export const T_JUNE = 6.92, T_CLIMBED = 8.12, T_WINDOW = 8.93, T_SMART = 9.46, T_DENMARK = 10.3, T_SLIPPED = 11.14, T_BALLS2 = 11.75;
export const T_BUT = 12.55, T_PAINTED = 13.8, T_SOFT = 14.91, T_LEFT = 15.95, T_PRINT = 16.55, T_THUMB2 = 17.02;
export const T_SCOTLAND = 17.9, T_OFFICE = 19.24, T_ONE = 20.06, T_OLD = 20.52, T_NO = 21.32, T_TRUSTED = 22.55;
export const T_SERGEANT = 24.1, T_COLLINS = 24.82, T_PHOTO = 25.49, T_MARK = 25.98, T_CARDS = 26.8, T_CROOKS = 27.57, T_MATCHED = 28.38;
export const T_LABOURER = 29.19, T_HARRY = 29.85, T_JACKSON = 30.12, T_JAIL2 = 31.29, T_BURGLARY = 31.77;
export const T_WHEN = 32.77, T_PRINTS = 33.65, T_RIDGE = 35.0, T_LINED = 35.25;
export const T_TWELVE = 36.42, T_JURY = 37.11, T_SMUDGE = 38.34, T_NAME = 39.2, T_MAN = 39.48;
export const T_LAWYER = 40.5, T_CROWN = 41.11, T_MUIR = 42.0, T_FOUR = 42.94, T_DAYS = 43.2, T_COLLINS2 = 44.17;
export const T_TOLD = 45.17, T_FINGER = 45.71, T_LIE = 46.67;
export const T_GOT = 48.3, T_SEVEN = 48.51, T_FIRST = 49.51, T_BRITAIN = 50.2, T_FINGER2 = 51.36;
export const T_ANGRY = 52.54, T_MAGISTRATE = 52.9, T_TIMES = 53.88, T_MOCKING = 54.62, T_POLICE = 54.95, T_ODD = 56.3, T_RIDGES = 56.62, T_SKIN = 57.29;
export const T_WALKED = 58.73, T_BAG = 59.42, T_SMOOTH = 60.42, T_LEFT2 = 61.77, T_THING = 62.73, T_NOT = 63.62, T_SMOOTH2 = 63.89, T_ALL = 64.26;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 192, "golden"), mk(2, 192, 331, "golden"), mk(3, 331, 374, "golden"), mk(4, 374, 534, "golden"),
  mk(5, 534, 720), mk(6, 720, 787), mk(7, 787, 869), mk(8, 869, 980), mk(9, 980, 1084), mk(10, 1084, 1203),
  mk(11, 1203, 1348), mk(12, 1348, 1433), mk(13, 1433, 1569), mk(14, 1569, 1744),
  mk(15, 1744, 1850, "golden"), mk(16, 1850, TOTAL, "golden"),
];
/** crossfades (frames) at place / time changes: into the billiard room (3), back out to the sill (4), the office (5),
 *  the window by day (6), the office (7), the street (8), the office (9), the court (10), the office (11), the court
 *  (12), the street (14), the evening (15) */
export const XFADE: Record<number, number> = { 3: 10, 4: 10, 5: 10, 6: 10, 7: 10, 8: 10, 9: 10, 10: 10, 11: 10, 12: 10, 14: 10, 15: 14 };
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
export const fr = (t: number) => Math.round(t * FPS);
/** the burglar walks along the street to the window (shot 2): x at time t, stops below the window */
export const burglarX = (t: number) => WIN[0] + 0.9 + Math.max(0, 7.9 - t) * 1.25;
/** the thumbprint in the paint: 0 before he leaves it, fading in to 1 (shot 4); always there afterwards */
export const printAt = (id: number, t: number) => (id === 4 ? smooth((t - (T_LEFT - 0.07)) / 0.45) : id === 6 || id === 16 ? 1 : 0);
/** the two big prints of shot 9 slide together until their ridges line up: 0 apart, 1 on top of each other */
export const lineUp = (t: number) => smooth((t - (T_RIDGE - 0.6)) / 0.75);
/** Jackson walks off along the street in the evening (shot 15) */
export const leaveX = (t: number) => -2.0 - (t - 57.6) * 1.05;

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
/** a punch-in on a word */
const P = (f: number, t: number, k = 0.005) => pushK(f, fr(t) - 3, 0, k, 30);

const Y = D0;
const [RX, RZ] = ROOM, [OX, OZ] = OFFICE, [CX, CZ] = COURT;
/** where people stand */
export const AT_WIN: [number, number] = [WIN[0] + 0.9, N_Z + 1.0];
export const AT_TABLE: [number, number] = [RX + 0.25, TABLE[2] - TD - 0.5];
export const COLLINS_D: [number, number] = [DESK[0] - 0.7, DESK[2] - 1.0];
export const CLERK_D: [number, number] = [DESK[0] + 1.5, DESK[2] - 1.2];
export const CAMERA_AT: V3 = [WIN[0] + 0.55, Y, N_Z + 1.55];
export const COLLINS_W: [number, number] = [WIN[0] + 1.35, N_Z + 2.1];
export const JACK_ST: [number, number] = [-30, SOUTH_Z - 3.2];
export const JACK_D: [number, number] = [DESK[0] + 0.5, DESK[2] + 1.2];
export const COP_D: [number, number] = [DESK[0] - 0.45, DESK[2] + 0.95];
export const MUIR_D: [number, number] = [DESK[0] + 0.45, DESK[2] - 1.05];
export const MUIR_C: [number, number] = [CX - 1.2, CZ + 0.4];
export const MAG: [number, number] = [22, N_Z + 4.4];
export const COP_ST: [number, number] = [23.6, N_Z + 4.0];

// shot 1 (hook, golden): the burglar by the window with his bag of balls; punches on "balls", "thumb", "jail"
const S1a = (f: number) => dolly([6.6, Y + 1.7, N_Z + 6.4], [WIN[0] + 0.5, Y + 1.45, N_Z + 0.6], pushK(f, 0, 0.0012) * P(f, T_BALLS, 0.004) * P(f, T_THUMB) * P(f, T_JAIL, 0.004), { fov: 48, roll: 0.03 });
// shot 2 (golden): the street on Denmark Hill: he walks up to the smart house and stops under its window
const S2a = (f: number) => dolly([16, Y + 3.2, 7.5], [3.5, Y + 2.6, N_Z + 0.5], pushK(f, 192, 0.0012) * P(f, T_WINDOW, 0.004) * P(f, T_DENMARK, 0.004), { fov: 52, roll: -0.03 });
// shot 3 (golden): the billiard room: he scoops up the balls
const S3a = (f: number) => dolly([RX + 2.2, Y + 1.9, RZ + 3.6], [RX - 0.2, Y + 1.15, TABLE[2]], pushK(f, 331, 0.002), { fov: 50, roll: 0.03 });
// shot 4 (golden): close on the freshly painted sill: the print of his thumb; punches on "painted", "left", "thumb"
const S4a = (f: number) => dolly([WIN[0] + 0.75, Y + 2.0, N_Z + 1.55], [WIN[0] - 0.1, Y + 1.0, N_Z + 0.17], pushK(f, 374, 0.0016) * P(f, T_PAINTED, 0.004) * P(f, T_LEFT) * P(f, T_THUMB2), { fov: 44, roll: -0.03 });
// shot 5: the fingerprint office at Scotland Yard: cabinets of cards; punches on "one", "trusted"
const S5a = (f: number) => dolly([OX + 3.0, Y + 2.2, OZ + 4.8], [OX - 0.2, Y + 1.4, OZ - 1.6], pushK(f, 534, 0.0012) * P(f, T_ONE) * P(f, T_TRUSTED), { fov: 52, roll: 0.03 });
// shot 6: back at the window by day: Collins photographs the mark; punch on "photo"
const S6a = (f: number) => dolly([WIN[0] + 4.2, Y + 1.8, N_Z + 5.2], [WIN[0] + 0.6, Y + 1.25, N_Z + 0.9], pushK(f, 720, 0.0018) * P(f, T_PHOTO), { fov: 46, roll: -0.03 });
// shot 7: the office: Collins goes through the cards until one matches; punch on "matched"
const S7a = (f: number) => dolly([OX + 1.2, Y + 1.85, OZ + 2.6], [OX - 0.6, Y + 1.55, OZ - 1.7], pushK(f, 787, 0.0018) * P(f, T_CROOKS, 0.003) * P(f, T_MATCHED, 0.007), { fov: 46, roll: 0.03 });
// shot 8: Harry Jackson on the street; punches on "Jackson", "burglary"
const S8a = (f: number) => dolly([JACK_ST[0] + 2.2, Y + 1.75, JACK_ST[1] - 4.3], [JACK_ST[0], Y + 1.5, JACK_ST[1]], pushK(f, 869, 0.0018) * P(f, T_JACKSON) * P(f, T_BURGLARY), { fov: 46, roll: -0.03 });
// shot 9: the office: his prints taken again; the two prints slide together; punch on "lined"
const S9a = (f: number) => dolly([DESK[0] + 0.6, Y + 2.0, DESK[2] + 4.6], [DESK[0], Y + 1.55, DESK[2] + 0.6], pushK(f, 980, 0.0014) * P(f, T_LINED, 0.007), { fov: 50, roll: 0.03 });
// shot 10: the courtroom: twelve men in the jury box; punches on "smudge", "man"
const S10a = (f: number) => dolly([JURY_X + 5.6, Y + 2.2, CZ + 1.6], [JURY_X - 1.0, Y + 1.5, CZ - 0.1], pushK(f, 1084, 0.0012) * P(f, T_SMUDGE) * P(f, T_MAN, 0.004), { fov: 56, roll: -0.03 });
// shot 11: the office: Muir learns it all from Collins; punches on "Muir", "four"
const S11a = (f: number) => dolly([DESK[0] + 1.6, Y + 1.9, DESK[2] + 3.4], [DESK[0], Y + 1.45, DESK[2] - 0.9], pushK(f, 1203, 0.0014) * P(f, T_MUIR, 0.004) * P(f, T_FOUR), { fov: 48, roll: 0.03 });
// shot 12: the court: Muir shows the jury the print; punch on "lie"
const S12a = (f: number) => dolly([MUIR_C[0] + 2.6, Y + 1.8, MUIR_C[1] + 3.6], [MUIR_C[0] - 0.6, Y + 1.6, MUIR_C[1] - 0.4], pushK(f, 1348, 0.0018) * P(f, T_FINGER, 0.004) * P(f, T_LIE, 0.007), { fov: 48, roll: -0.03 });
// shot 13: the court: Jackson in the dock gets seven years; punches on "seven", "first"
const S13a = (f: number) => dolly([DOCK[0] - 1.2, Y + 2.0, DOCK[2] + 4.4], [DOCK[0], Y + 1.7, DOCK[2]], pushK(f, 1433, 0.0014) * P(f, T_SEVEN, 0.007) * P(f, T_FIRST), { fov: 46, roll: 0.03 });
// shot 14: the street: the magistrate laughs over his Times at a constable studying his own thumb; punches on
// "mocking", "ridges"
const S14a = (f: number) => dolly([MAG[0] + 3.4, Y + 1.85, MAG[1] + 5.2], [MAG[0] + 0.8, Y + 1.55, MAG[1] - 0.2], pushK(f, 1569, 0.0014) * P(f, T_MOCKING) * P(f, T_RIDGES), { fov: 48, roll: -0.03 });
// shot 15 (golden): Jackson walks off down the street with his bag; punch on "smooth"
const S15a = (f: number) => dolly([-0.6, Y + 1.75, 1.2], [-5.0, Y + 1.4, -3.5], pushK(f, 1744, 0.0012) * P(f, T_SMOOTH, 0.004), { fov: 48, roll: 0.03 });
// shot 16 (golden): the sill again, the thumbprint still in the paint; punches on "thing", "smooth"
const S16a = (f: number) => dolly([WIN[0] + 0.7, Y + 1.95, N_Z + 1.5], [WIN[0] - 0.1, Y + 1.0, N_Z + 0.17], pushK(f, 1850, 0.0014) * P(f, T_THING, 0.004) * P(f, T_SMOOTH2, 0.006), { fov: 44, roll: 0.03 });

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }], 2: [{ f: 192, s: S2a }], 3: [{ f: 331, s: S3a }], 4: [{ f: 374, s: S4a }],
  5: [{ f: 534, s: S5a }], 6: [{ f: 720, s: S6a }], 7: [{ f: 787, s: S7a }], 8: [{ f: 869, s: S8a }],
  9: [{ f: 980, s: S9a }], 10: [{ f: 1084, s: S10a }], 11: [{ f: 1203, s: S11a }], 12: [{ f: 1348, s: S12a }],
  13: [{ f: 1433, s: S13a }], 14: [{ f: 1569, s: S14a }], 15: [{ f: 1744, s: S15a }], 16: [{ f: 1850, s: S16a }],
};

// impact kicks: [seconds, strength]: "thumb", "jail", the print in the paint, "matched", the ridges lining up,
// "lie", "seven years", the payoff
const KICKS: [number, number][] = [
  [T_THUMB - 2 / 30, 0.25], [T_JAIL - 2 / 30, 0.2], [T_THUMB2 - 2 / 30, 0.25], [T_MATCHED - 2 / 30, 0.25], [T_LINED - 2 / 30, 0.25],
  [T_LIE - 2 / 30, 0.25], [T_SEVEN - 2 / 30, 0.3], [T_SMOOTH2 - 2 / 30, 0.25],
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
  { f: 0, cInf: 15, focus: at([AT_WIN[0], Y + 1.7, AT_WIN[1]]) },
  { f: 192, cInf: 0 },
  { f: 331, cInf: 11, focus: at([AT_TABLE[0], Y + 1.6, AT_TABLE[1]]) },
  { f: 374, cInf: 14, focus: at([WIN[0] - 0.1, WIN[1], N_Z + 0.17]) },
  { f: 534, cInf: 0 },
  { f: 720, cInf: 12, focus: at([COLLINS_W[0], Y + 1.6, COLLINS_W[1]]) },
  { f: 787, cInf: 13, focus: at([COLLINS_D[0], Y + 1.6, COLLINS_D[1]]) },
  { f: 869, cInf: 14, focus: at([JACK_ST[0], Y + 1.7, JACK_ST[1]]) },
  { f: 980, cInf: 11, focus: at([JACK_D[0], Y + 1.6, JACK_D[1]]) },
  { f: 1084, cInf: 0 },
  { f: 1203, cInf: 11, focus: at([MUIR_D[0], Y + 1.6, MUIR_D[1]]) },
  { f: 1348, cInf: 12, focus: at([MUIR_C[0], Y + 1.7, MUIR_C[1]]) },
  { f: 1433, cInf: 12, focus: at([DOCK[0], Y + 1.9, DOCK[2]]) },
  { f: 1569, cInf: 11, focus: at([MAG[0], Y + 1.7, MAG[1]]) },
  { f: 1744, cInf: 0 },
  { f: 1850, cInf: 14, focus: at([WIN[0] - 0.1, WIN[1], N_Z + 0.17]) },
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
  { a: 192, b: 331, kit: "lantern", pos: [12.2, Y, 4.2], s: 3.0 },
  { a: 869, b: 980, kit: "lantern", pos: [JACK_ST[0] + 1.9, Y, JACK_ST[1] - 2.6], s: 3.0 },
  { a: 1569, b: 1744, kit: "lantern", pos: [MAG[0] + 2.7, Y, MAG[1] + 2.9], s: 3.0 },
];
