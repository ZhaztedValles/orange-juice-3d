// Timeline of "A Girl Pressed One Key and New York's River Leapt a Hundred Feet": shots timed to words.json.
// Two sets in one world. Outside: the Manhattan shore of the East River (the stone quay runs along x at z = 0, land for
// z < 0 with the firing stand, the crowds, the houses, the sandbox of the analogy and a street further east standing in
// for far-off Princeton), the river for z > 0 with its hidden reefs and Flood Rock in mid-stream (an island of rock with
// the mine's shed, derrick and boiler chimney), the far Astoria bank at z = FAR_Z. Inside: the mine under the rock,
// built far to the east at TUN (local x across, z along): a low hall cut in the rock, its roof held up by a grid of
// square stone pillars (the honeycomb), the shaft at z = 0. Nothing else stands near it, so the sun reaches inside.
// Camera grammar of the bridge template: slow push-ins, smootherstep glides of 18-40 f, hard cuts on big reframes,
// flip kicks on impacts.
import { clamp01, smooth, easeOut } from "../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2030;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- the sets ----------------
/** the river surface, the river bed, the far bank */
export const WATER_Y = -1.2, BED_Y = -6, FAR_Z = 170;
/** Flood Rock: centre, half extents of its oval, the height of its top */
export const ROCK: V3 = [12, 0, 72];
export const RX = 24, RZ = 14, ROCK_TOP = 1.6;
/** the hidden reefs of Hell Gate (x, z, size): humps just breaking the surface */
export const REEFS: [number, number, number][] = [[30, 38, 3.2], [-24, 46, 2.6], [50, 104, 3.6], [-42, 112, 3], [-2, 128, 2.4], [-60, 70, 2.8]];
/** the ship that runs onto a reef in shot 3 (x, z of its keel centre) */
export const SHIP: V3 = [21, WATER_Y, 38];
/** the firing stand on the quay: its centre, the platform top, the table with the key */
export const STAND: V3 = [-14, 0, -4];
export const DECK = 0.45;
export const TABLE: V3 = [-13.1, DECK, -3.0];
/** the sandbox of the analogy (centre) and the street that stands in for Princeton */
export const SANDBOX: V3 = [-48, 0, -6];
export const STREET: V3 = [40, 0, -6];
/** the mine set: origin, hall half width, roof height, hall length, pillar grid */
export const TUN: V3 = [1500, 0, 0];
export const HX = 15, CEIL = 3.6, HL = 46, PIL = 2.4;
export const PX = [-12, -6, 0, 6, 12], PZ = [7, 13, 19, 25, 31, 37, 43];
/** mine local -> world */
export const T = (x: number, y: number, z: number): V3 => [TUN[0] + x, TUN[1] + y, TUN[2] + z];

// story beats (seconds on the voice clock)
export const T_KEY = 3.44, T_RIVER = 4.5, T_JUMPED = 4.84, T_SKY = 5.33;
export const T_HELL = 8.03, T_ROCKS = 9.28, T_CAUGHT = 9.6, T_FIFTY = 10.59;
export const T_ARMY = 11.71, T_NEWTON = 13.03, T_PROUD = 14.59, T_IDEA = 15.66, T_WORST = 16.77, T_BELOW = 17.52;
export const T_SHAFT = 19.18, T_TUNNELS = 20.74, T_FLOOD = 21.31, T_HONEY = 22.73, T_PILLARS = 24.77;
export const T_DRILLED = 26.23, T_HOLES = 27.07, T_PACKED = 27.98, T_TONS = 29.11, T_EXPLOSIVE = 29.54;
export const T_OCTOBER = 31.18, T_FIFTY2 = 32.14, T_CROWDED = 33.23;
export const T_MARY = 35.0, T_PRESSED = 35.33, T_KEY2 = 35.71;
export const T_BRACED = 36.88, T_THUNDER = 37.34, T_HEARD = 38.41, T_DULL = 39.05, T_BOOM = 40.05;
export const T_THEN = 40.79, T_ROSE = 42.15, T_FEET = 43.21;
export const T_YOU = 43.94, T_SANDCASTLE = 45.33, T_INSIDES = 46.36, T_SCOOPED = 46.94;
export const T_KICK = 48.38, T_PILLARS2 = 49.01, T_ROOF = 49.95, T_DROPS = 50.17;
export const T_RIVER2 = 51.21, T_MUFFLES = 52.11, T_BANG = 52.62, T_BLANKET = 53.49, T_DRUM = 54.11;
export const T_SHAKE = 55.19, T_PRINCETON = 56.58, T_TIMES = 57.52, T_FRONT = 59.06;
export const T_ARMY2 = 60.39, T_DUG = 61.15, T_END = 62.54, T_FINGER = 63.71, T_JOB = 64.36;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const mk = (id: number, a: number, b: number, light: Light = "day"): ShotDef => ({ id, a, b, light });
export const SHOTS: ShotDef[] = [
  mk(1, 0, 133), mk(2, 133, 184), mk(3, 184, 341), mk(4, 341, 468), mk(5, 468, 551), mk(6, 551, 678),
  mk(7, 678, 780), mk(8, 780, 916), mk(9, 916, 1033), mk(10, 1033, 1093), mk(11, 1093, 1222), mk(12, 1222, 1316),
  mk(13, 1316, 1449), mk(14, 1449, 1525), mk(15, 1525, 1649), mk(16, 1649, 1804), mk(17, 1804, TOTAL, "golden"),
];
/** crossfades (frames): down into the mine (6), back up to the shores (9), to the sandbox (13), to far-off Princeton
 *  (16), to the evening after (17) */
export const XFADE: Record<number, number> = { 6: 12, 9: 12, 13: 12, 16: 12, 17: 14 };
export const FLASH_AT = 184;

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
/** which shots are inside the mine */
export const INSIDE = new Set([6, 7, 8]);
/** the great heave of water over the rock: 0 = calm, rising to 1 (about a hundred feet), then falling back */
export const heaveAt = (id: number, t: number) => {
  if (id === 2) return smooth((t - (T_RIVER - 0.12)) / 1.0);
  if (id === 12) return smooth((t - (T_THEN - 0.05)) / 2.3);
  return 0;
};
/** the hump of water in the dull boom (shot 11): a low swell over the rock as the sound arrives */
export const swellAt = (id: number, t: number) => (id === 11 ? smooth((t - (T_BOOM - 0.12)) / 0.5) : 0);
/** Flood Rock still stands: gone in the evening shot; hidden once the water has heaved over it */
export const rockShown = (id: number, t: number) => id !== 17 && heaveAt(id, t) < 0.3;
/** the ship of shot 3: rolls hard when it runs onto the reef */
export const shipRoll = (t: number) => (t < T_CAUGHT - 0.07 ? 0.02 * Math.sin(t * 1.4) : 0.2 * (1 - Math.exp(-6 * (t - T_CAUGHT + 0.07))) + 0.04 * Math.exp(-1.5 * (t - T_CAUGHT)) * Math.sin((t - T_CAUGHT) * 11));
/** the ship sails east onto the reef until it strikes (x of its keel centre) */
export const shipX = (t: number) => SHIP[0] - 1.6 * (T_CAUGHT - Math.min(t, T_CAUGHT));
/** the sandcastle roof: 0 standing, 1 dropped flat (after the kick knocks out its thin pillars) */
export const roofDrop = (id: number, t: number) => (id === 14 ? smooth((t - (T_DROPS - 0.2)) / 0.22) : 0);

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
export const MARY_AT: V3 = [-14.2, DECK, -3.3];
export const NEWTON_AT: V3 = [-13.0, DECK, -4.9];
export const NEWTON_QUAY: V3 = [21.6, 0, -4.6];
export const KID_AT: V3 = [SANDBOX[0] - 1.4, 0, SANDBOX[2] - 1.55];
export const KID_AT2: V3 = [SANDBOX[0] + 0.3, 0, SANDBOX[2] - 1.6];
export const DRUMMER_AT: V3 = [SANDBOX[0] - 3.6, 0, SANDBOX[2] + 1.2];
export const NEWSBOY: V3 = [STREET[0] - 1.6, 0, STREET[2] - 0.8];
/** the sandcastle (on the sand, its centre) */
export const CASTLE: V3 = [SANDBOX[0] - 0.4, 0.3, SANDBOX[2] - 0.6];

// shot 1 (hook): Mary at the key on the stand, the general beside her; punch on "key"
const S1a = (f: number) => dolly([-12.2, 1.55, 2.2], [-13.7, 1.05, -3.2], pushK(f, 0, 0.0016) * P(f, T_KEY), { fov: 42, roll: 0.03 });
// shot 2: from behind the crowd on the quay: the whole river heaves up over the rock; punch on "sky"
const S2a = (f: number) => dolly([-6, 4.6, -13.5], [12, 5.2, 72], pushK(f, 133, 0.00035), { fov: 52, roll: -0.03 });
// shot 3: high over Hell Gate: the reefs and their eddies; a ship runs onto a reef on "caught"
const S3a = (f: number) => dolly([78, 52, -26], [8, 0, 66], pushK(f, 184, 0.0014) * P(f, T_CAUGHT), { fov: 50, roll: 0.03 });
// shot 4: General Newton on the quay with his plan, the river and the rock behind him; punch on "proud"
const S4a = (f: number) => dolly([25.2, 1.75, -10.2], [21.4, 1.6, -4.6], pushK(f, 341, 0.0016) * P(f, T_NEWTON) * P(f, T_PROUD), { fov: 46, roll: -0.03 });
// shot 5: low across the water at Flood Rock, its shed and derrick; punch on "below"
const S5a = (f: number) => dolly([-10, 0.6, 26], [12, 3.0, 72], pushK(f, 468, 0.0016) * P(f, T_WORST) * P(f, T_BELOW), { fov: 44, roll: 0.03 });
// shot 6: in the mine at the foot of the shaft: the men dig out the first gallery; punch on "tunnels"
const S6a = (f: number) => dolly(T(-2.4, 1.7, 2.0), T(-3.1, 1.3, 15.6), pushK(f, 551, 0.0016) * P(f, T_TUNNELS), { fov: 52, roll: -0.03 });
// shot 7: high in a corner of the hall: rows and rows of pillars under the rock; punch on "honeycomb", "pillars"
const S7a = (f: number) => dolly(T(-9.4, 3.0, 0.9), T(-7.6, 0.9, 40), pushK(f, 678, 0.0016) * P(f, T_HONEY) * P(f, T_PILLARS), { fov: 58, roll: 0.03 });
// shot 8: miners drill a pillar and pack the holes; punch on "packed" and "explosive"
const S8a = (f: number) => dolly(T(-3.3, 1.7, 11.6), T(0.1, 1.4, 17.6), pushK(f, 780, 0.0016) * P(f, T_PACKED) * P(f, T_EXPLOSIVE), { fov: 46, roll: -0.03 });
// shot 9: high over the packed quay, the river and the rock beyond; punch on "thousand", "crowded"
const S9a = (f: number) => dolly([-30, 8, -13], [2, 0, 1], pushK(f, 916, 0.0012) * P(f, T_FIFTY2) * P(f, T_CROWDED), { fov: 50, roll: 0.03 });
// shot 10: Mary close at the key; punch on "key"
const S10a = (f: number) => dolly([-12.9, 1.4, 0.2], [-13.8, 1.05, -3.2], pushK(f, 1033, 0.0018) * P(f, T_KEY2), { fov: 40, roll: -0.03 });
// shot 11: in the crowd, hands over ears, the rock out on the water behind them; punch on "dull", "boom"
const S11a = (f: number) => dolly([5.4, 1.85, -10.8], [8.2, 1.5, -3.6], pushK(f, 1093, 0.0012) * P(f, T_THUNDER) * P(f, T_BOOM), { fov: 50, roll: 0.03 });
// shot 12: from the stand: nine acres of river rise; punch on "rose", "feet"
const S12a = (f: number) => dolly([-27, 4.6, -13.5], [12, 6, 72], pushK(f, 1222, 0.0003) * pushK(f, fr(T_ROSE) - 3, 0, 0.0015, 30), { fov: 54, roll: -0.03 });
// shot 13: the analogy: a girl's sandcastle with its insides scooped out; punch on "sandcastle", "scooped"
const S13a = (f: number) => dolly([CASTLE[0] + 1.9, 1.05, CASTLE[2] + 3.4], [CASTLE[0], 0.55, CASTLE[2]], pushK(f, 1316, 0.0018) * P(f, T_SANDCASTLE) * P(f, T_SCOOPED), { fov: 42, roll: 0.03 });
// shot 14: lower and closer: the kick, the roof drops; punch on "drops"
const S14a = (f: number) => dolly([CASTLE[0] - 1.4, 0.75, CASTLE[2] + 2.7], [CASTLE[0], 0.45, CASTLE[2]], pushK(f, 1449, 0.0018) * P(f, T_DROPS), { fov: 42, roll: -0.03 });
// shot 15: a boy beats a drum under a thick blanket; punch on "bang", "drum"
const S15a = (f: number) => dolly([DRUMMER_AT[0] + 1.7, 0.85, DRUMMER_AT[2] + 4.3], [DRUMMER_AT[0], 0.42, DRUMMER_AT[2]], pushK(f, 1525, 0.0008) * P(f, T_BANG) * P(f, T_DRUM), { fov: 46, roll: 0.03 });
// shot 16: a quiet street far away: the shake rattles it; then a newsboy holds up the front page
const S16a = (f: number) => dolly([STREET[0] + 5.5, 2.2, STREET[2] + 5.5], [STREET[0] - 1.0, 2.6, STREET[2] - 5], pushK(f, 1649, 0.0016) * P(f, T_SHAKE) * P(f, T_PRINCETON), { fov: 50, roll: -0.03 });
const S16b = (f: number) => dolly([NEWSBOY[0] + 1.4, 1.35, NEWSBOY[2] + 3.6], [NEWSBOY[0], 1.1, NEWSBOY[2]], pushK(f, fr(T_TIMES) - 3, 0.0018) * P(f, T_FRONT), { fov: 44, roll: 0.03 });
// shot 17 (end, golden): calm water where the rock stood, then down to Mary on the stand; punch on "finger"
const S17a = (f: number) => dolly([-30, 7, -13], [0, 0, 3], pushK(f, 1804, 0.0012), { fov: 50, roll: 0.03 });
const S17b = (f: number) => dolly([-12.4, 1.35, 0.8], [-13.9, 1.1, -3.2], pushK(f, 1866, 0.0016) * P(f, T_FINGER), { fov: 42, roll: -0.03 });

export const F_NEWSBOY = fr(T_TIMES) - 10;
export const F_MARY_END = 1866;
export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 133, s: S2a }],
  3: [{ f: 184, s: S3a }],
  4: [{ f: 341, s: S4a }],
  5: [{ f: 468, s: S5a }],
  6: [{ f: 551, s: S6a }],
  7: [{ f: 678, s: S7a }],
  8: [{ f: 780, s: S8a }],
  9: [{ f: 916, s: S9a }],
  10: [{ f: 1033, s: S10a }],
  11: [{ f: 1093, s: S11a }],
  12: [{ f: 1222, s: S12a }],
  13: [{ f: 1316, s: S13a }],
  14: [{ f: 1449, s: S14a }],
  15: [{ f: 1525, s: S15a }],
  16: [{ f: 1649, s: S16a }, { f: F_NEWSBOY, dur: 32, s: S16b }],
  17: [{ f: 1804, s: S17a }, { f: 1866, cut: true, s: S17b }],
};

// impact kicks: [seconds, strength]: the key, the river jumping, the reef, the key again, the boom, the heave, the
// kick and the drop of the sandcastle, the shake far away
const KICKS: [number, number][] = [
  [T_KEY - 2 / 30, 0.1], [T_JUMPED - 2 / 30, 0.22], [T_CAUGHT - 2 / 30, 0.14], [T_KEY2 - 2 / 30, 0.1], [T_BOOM - 2 / 30, 0.16],
  [T_THEN - 2 / 30, 0.24], [T_KICK - 2 / 30, 0.08], [T_DROPS - 2 / 30, 0.14], [T_SHAKE - 2 / 30, 0.18],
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
  { f: 0, cInf: 15, focus: at([MARY_AT[0], 1.25, MARY_AT[2]]) },
  { f: 133, cInf: 0 },
  { f: 341, cInf: 11, focus: at([NEWTON_QUAY[0], 1.7, NEWTON_QUAY[2]]) },
  { f: 468, cInf: 0 },
  { f: 551, cInf: 10, focus: at(T(-3.0, 1.5, 14.6)) },
  { f: 678, cInf: 0 },
  { f: 780, cInf: 12, focus: at(T(-0.2, 1.6, 17.0)) },
  { f: 916, cInf: 0 },
  { f: 1033, cInf: 14, focus: at([MARY_AT[0], 1.25, MARY_AT[2]]) },
  { f: 1093, cInf: 10, focus: at([7.6, 1.7, -4.4]) },
  { f: 1222, cInf: 0 },
  { f: 1316, cInf: 12, focus: at([CASTLE[0], 0.6, CASTLE[2]]) },
  { f: 1449, cInf: 13, focus: at([CASTLE[0], 0.5, CASTLE[2]]) },
  { f: 1525, cInf: 12, focus: at([DRUMMER_AT[0], 1.1, DRUMMER_AT[2]]) },
  { f: 1649, cInf: 0 },
  { f: F_NEWSBOY, dur: 30, cInf: 12, focus: at([NEWSBOY[0], 1.3, NEWSBOY[2]]) },
  { f: 1804, cInf: 0 },
  { f: F_MARY_END, cInf: 13, focus: at([MARY_AT[0], 1.25, MARY_AT[2]]) },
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
  { a: 341, b: 468, kit: "lantern", pos: [26.6, 0, -7.6], s: 0.6, yaw: 0.3 },
  { a: 551, b: 678, kit: "lantern", pos: T(-3.0, 0, 4.4), s: 0.5, yaw: 0.4 },
  { a: 780, b: 916, kit: "lantern", pos: T(-4.4, 0, 13.4), s: 0.5, yaw: -0.3 },
  { a: 1525, b: 1649, kit: "lantern", pos: [DRUMMER_AT[0] + 3.0, 0, DRUMMER_AT[2] + 2.0], s: 0.55, yaw: 0.2 },
];
