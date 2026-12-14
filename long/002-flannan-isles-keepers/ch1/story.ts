// Chapter 1 "The Island That Did Not Answer": the timeline. Boxing Day 1900: the Hesperus reaches Eilean Mor, the
// landing is empty, the flagpole bare, the horn and the rocket go unanswered, Joseph Moore climbs to the station and
// finds it shut and empty; the promise of the story; then the islands themselves, their cliffs, the ships in the dark,
// the Board's decision and the four years of building. Shots keyed to words.json (frame = word start x 30, reactions
// 0-3 frames early); camera grammar as the worked example: smootherstep glides, hard cuts on big reframes, every hold
// creeps (pushK).
import { clamp01, smooth, easeOut } from "../../../src/engine/math";
import { heightAt } from "../shared/island";
export const FPS = 30;
export const TOTAL = 2994;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- places ----------------
/** Eilean Mor at the origin (shared island.ts frame: sea y = 0, the tower on the y axis, compound ground TOP) */
export const TOP = 62;
export const GALLERY: V3 = [0, TOP + 23.3, 0];
export const FLAGSTAFF: V3 = [-11, TOP, 11];
export const EL: V3 = [211.6, 1.8, 26.66];          // east landing platform
export const EO: [number, number] = [0.967, 0.254]; // east landing outward normal
export const ET: [number, number] = [-0.254, 0.967]; // along the east cliff (south-going)
export const E_TOP: V3 = [205.56, 58.13, 29.93];    // the stair head on the east cliff
/** the east railway branch (x, z): stair head inland toward the compound (Moore's way up in shot 8) */
export const RAIL: [number, number][] = [[202.65, 29.17], [162.65, 25.17], [30, 4]];
/** the lighthouse rooms (shared rooms.ts) far away, the Board's drawing office, the Lewis shore 2.6 km east */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
export const OFFICE: V3 = [-5000, 0, 0];
export const LEWIS_X = 2600;
/** Lewis ground: a shore rising east from the waterline at x ~ 2578 (gentle hills) */
export const lewisH = (x: number, z: number) => {
  const d = x - 2578 + 6 * Math.sin(z * 0.011 + 0.7);
  return Math.max(-3, Math.min(34, d * 0.13 + (d > 40 ? (d - 40) * 0.06 : 0))) + 0.7 * Math.sin(z * 0.03) * clamp01(d / 30);
};
export const SHORE: V3 = [2600, lewisH(2600, 120), 120];
/** the smaller Flannan Isles around Eilean Mor: [x, z, radius, height] */
export const ISLETS: [number, number, number, number][] = [
  [430, -520, 105, 38], [-640, -430, 80, 30], [-790, 430, 70, 26], [-1380, 60, 120, 34], [1150, -950, 60, 22], [-1150, -700, 55, 20],
];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
/** the south cliff foot: the first z (coming north from the sea) where the island begins, at x */
export const cliffZ = (x: number) => { let z = 260; while (z > 0 && heightAt(x, z) === -Infinity) z -= 0.5; return z; };

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "island" | "office" | "rooms" | "lewis";
/** night: a moonlit blue look (the spooky later tales, the ships passing in the dark); the grade still follows `light` */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; night?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 92, light: "day", set: "island" },           // Boxing Day: the grey sea, the rock far off (title card)
  { id: 2, a: 92, b: 225, light: "day", set: "island" },         // the Hesperus pushes through grey waves toward the rock
  { id: 3, a: 225, b: 327, light: "day", set: "island" },        // the lighthouse on top of the rock, barely a year old
  { id: 4, a: 327, b: 477, light: "golden", set: "island" },     // what should be: three keepers waving at the landing
  { id: 5, a: 477, b: 568, light: "day", set: "island" },        // the landing is empty; the flagpole is bare
  { id: 6, a: 568, b: 673, light: "day", set: "island" },        // Captain Harvie sounds the horn; the rocket
  { id: 7, a: 673, b: 726, light: "day", set: "island" },        // nobody answers
  { id: 8, a: 726, b: 800, light: "day", set: "island" },        // one man climbs up to the lighthouse
  { id: 9, a: 800, b: 851, light: "day", set: "island" },        // the gate shut (thumbnail)
  { id: 10, a: 851, b: 1030, light: "day", set: "rooms" },       // the lamp ready, the clock stopped, the empty kitchen
  { id: 11, a: 1030, b: 1185, light: "day", set: "island" },     // "the Flannan Isles mystery": the rock from the sea
  { id: 12, a: 1185, b: 1248, light: "day", set: "island" },     // the searchers cross the island
  { id: 13, a: 1248, b: 1314, light: "day", set: "rooms" },      // the logbook and the slate: the official answer
  { id: 14, a: 1314, b: 1374, light: "day", set: "island" },     // Moore on the gallery: the doubts
  { id: 15, a: 1374, b: 1527, light: "day", set: "island", night: true }, // the spooky details added later
  { id: 16, a: 1527, b: 1590, light: "day", set: "island" },     // it starts with the islands: from high above
  { id: 17, a: 1590, b: 1692, light: "day", set: "lewis" },      // twenty miles west of Lewis
  { id: 18, a: 1692, b: 1858, light: "day", set: "island" },     // the group of steep green rocks; the Flannan Isles
  { id: 19, a: 1858, b: 1965, light: "day", set: "island" },     // Eilean Mor, the big island
  { id: 20, a: 1965, b: 2169, light: "day", set: "island" },     // the cliffs; the swell crashing
  { id: 21, a: 2169, b: 2272, light: "day", set: "island", night: true }, // ships passing in the dark
  { id: 22, a: 2272, b: 2435, light: "day", set: "office" },     // the Northern Lighthouse Board decides
  { id: 23, a: 2435, b: 2676, light: "day", set: "island" },     // everything by boat, then lifted up the cliffs
  { id: 24, a: 2676, b: 2767, light: "day", set: "island" },     // four years of hard and risky work
  { id: 25, a: 2767, b: TOTAL, light: "day", set: "island" },    // something else entirely
];
/** crossfades at the time jumps (into and out of the imagined welcome, the night tales, the 1890s, back to 1900) */
export const XFADE: Record<number, number> = { 4: 10, 5: 10, 15: 10, 16: 8, 21: 8, 22: 8, 25: 12 };
export const FLASH_AT = -100; // no white flash in this chapter

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story beats ----------------
/** the Hesperus steaming slowly west toward the island (shots 1-2), bow -x */
export const hesperusAt = (f: number): V3 => [640 - 2.4 * (f / FPS), 0, 92];
/** where she lies off the east landing (shots 6-7, 11) */
export const HES_STOP: V3 = [330, 0, 66];
export const HES_YAW = Math.PI + 0.25;
/** a point on the stopped Hesperus in her own frame (bow +x, starboard +z, deck y 3.2) */
export const shipPt = (lx: number, ly: number, lz: number): V3 => {
  const c = Math.cos(HES_YAW), s = Math.sin(HES_YAW);
  return [HES_STOP[0] + lx * c + lz * s, HES_STOP[1] + ly, HES_STOP[2] - lx * s + lz * c];
};
/** the horn: a jet of steam from the funnel on "sounds" (584) */
export const HORN = 582;
/** the rocket: fired on "fires" (615) from the bow, the flare bursts at ROCKET_TOP and sinks slowly */
export const ROCKET = 614, ROCKET_TOP = 650;
const R0 = shipPt(20, 4.5, 0), R1: V3 = [170, 150, 40];
export const rocketAt = (f: number): V3 => {
  const k = easeOut(clamp01((f - ROCKET) / (ROCKET_TOP - ROCKET)));
  if (f <= ROCKET_TOP) return [R0[0] + (R1[0] - R0[0]) * k, R0[1] + (R1[1] - R0[1]) * k, R0[2] + (R1[2] - R0[2]) * k];
  const u = (f - ROCKET_TOP) / FPS;
  return [R1[0] - 2 * u, R1[1] - 5 * u, R1[2]];
};
/** the flare's size: grows on the burst, then shrinks away over about three seconds */
export const flareK = (f: number) => f < ROCKET_TOP - 2 ? 0 : smooth((f - ROCKET_TOP + 2) / 6) * (1 - smooth((f - ROCKET_TOP - 20) / 70));
/** Moore walking up from the stair head along the railway (shot 8): metres along RAIL */
export const mooreS = (f: number) => 7 + 1.25 * ((f - 726) / FPS);
/** the searchers crossing the plateau west of the compound (shot 12) */
export const searchAt = (f: number): V3 => { const x = -34 - 1.2 * ((f - 1185) / FPS), z = 34; return [x, heightAt(x, z), z]; };
/** the landing boat bringing the stores in to the east landing (shot 23): distance out from the platform (m) */
export const boatOut = (f: number) => 34 - 24 * smooth((f - 2420) / 120);
/** the crate hauled up the east cliff (shot 23b): 0 on the platform .. 1 at the stair head */
export const haulK = (f: number) => smooth((f - 2520) / 170) * 0.6;
/** the steamer passing in the dark (shot 21), bow +x */
export const steamerAt = (f: number): V3 => [-260 + 5.5 * ((f - 2169) / FPS), 0, 640];
export const railAt = (u: number): { x: number; z: number; yaw: number } => {
  let s = Math.max(0, u);
  for (let i = 1; i < RAIL.length; i++) {
    const [x0, z0] = RAIL[i - 1], [x1, z1] = RAIL[i], l = Math.hypot(x1 - x0, z1 - z0);
    if (s <= l || i === RAIL.length - 1) { const k = Math.min(1, s / l); return { x: x0 + (x1 - x0) * k, z: z0 + (z1 - z0) * k, yaw: Math.atan2(-(z1 - z0), x1 - x0) }; }
    s -= l;
  }
  return { x: RAIL[0][0], z: RAIL[0][1], yaw: 0 };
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
const full = (c: Shot): Cam => ({ fov: 30, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
/** push-in factor since f0 (rate per frame) */
const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** a sideways truck: pos and look slide together along (dx, dz) by u metres per frame since f0 */
const truck = (s: Shot, f: number, f0: number, dx: number, dz: number): Shot => {
  const u = f - f0;
  return { ...s, pos: [s.pos[0] + dx * u, s.pos[1], s.pos[2] + dz * u], look: [s.look[0] + dx * u, s.look[1], s.look[2] + dz * u] };
};
const R = (x: number, y: number, z: number) => at(ROOMS, x, y, z);
const O = (x: number, y: number, z: number) => at(OFFICE, x, y, z);
/** east landing frame: a along the cliff (ET), o out to sea (EO) */
export const ELp = (a: number, y: number, o: number): V3 => [EL[0] + ET[0] * a + EO[0] * o, y, EL[2] + ET[1] * a + EO[1] * o];
/** orbit around the island centre: angle a (radians from +x toward +z), radius r, height y */
const orb = (a: number, r: number, y: number): V3 => [-30 + r * Math.cos(a), y, 10 + r * Math.sin(a)];
const CZ20 = cliffZ(-60), CZ20b = cliffZ(-40);

const CAMS: Record<number, Key[]> = {
  // 1: far out on the grey sea: the rock on the horizon, the little ship in the middle distance (title card)
  1: [{ f: 0, s: (f) => dolly([1080, 26, 520], [120, 34, 40], pushK(f, 0, 0.0009), { fov: 18 }) }],
  // 2: low alongside the Hesperus, the island ahead past her bow
  2: [{ f: 88, s: (f) => { const h = hesperusAt(f); return { pos: [h[0] + 34, 6.5, h[2] + 46], look: [h[0] - 70, 16, h[2] - 14], fov: 30 }; } }],
  // 3: low from the sea under the east cliffs, looking up at the white tower
  3: [{ f: 225, s: (f) => dolly([760, 22, 360], [20, 62, 4], pushK(f, 225, 0.0014), { fov: 17 }) }],
  // 4-5: the east landing from the ship's boat: (4) three keepers waving; (5) nobody; cut to the bare flagstaff
  4: [{ f: 322, s: (f) => dolly(ELp(2.6, 3.6, 13), ELp(0, 3.1, -1.0), pushK(f, 322, 0.0012), { fov: 30 }) }],
  5: [
    { f: 472, s: (f) => dolly(ELp(2.6, 3.6, 13), ELp(0, 3.1, -1.0), pushK(f, 322, 0.0012), { fov: 30 }) },
    { f: 520, cut: true, s: (f) => dolly([-3.2, TOP + 1.4, 19.5], [-11, TOP + 6.8, 11], pushK(f, 520, 0.0018), { fov: 36 }) },
  ],
  // 6: Captain Harvie on deck, the funnel behind him (the horn); cut wide as the rocket goes up over the island
  6: [
    { f: 568, s: (f) => dolly(shipPt(15.5, 5.0, 6.2), shipPt(9, 4.55, 2.6), pushK(f, 568, 0.002), { fov: 30 }) },
    { f: 614, cut: true, s: (f) => dolly(shipPt(-14, 7.5, 16), [110, 105, 30], pushK(f, 614, 0.0012), { fov: 34 }) },
  ],
  // 7: nobody answers: the silent rock, the flare sinking over it
  7: [{ f: 673, s: (f) => dolly([620, 30, 360], [60, 92, 14], pushK(f, 673, 0.0016), { fov: 28 }) }],
  // 8: Joseph Moore walks up from the stair head toward the station, seen from the side
  8: [{
    f: 726, s: (f) => {
      const w = railAt(mooreS(f)), y = heightAt(w.x, w.z);
      return { pos: [w.x - 3.5, y + 2.2, w.z + 9.5], look: [w.x - 1.2, y + 1.2, w.z], fov: 32 };
    },
  }],
  // 9: through the bars of the shut gate: Moore outside, the grey sea behind him (the thumbnail frame 842)
  9: [{ f: 800, s: (f) => dolly([0.35, TOP + 1.62, 14.2], [-0.55, TOP + 1.42, 19.6], pushK(f, 800, 0.0022), { fov: 30 }) }],
  // 10: the lamp room (the lens cleaned, the lamp ready); cut to the stopped clock; cut to the empty kitchen
  10: [
    { f: 851, s: (f) => dolly(R(LX + 0.6, 1.9, 4.6), R(LX - 0.1, 1.85, 0), pushK(f, 851, 0.0022), { fov: 32 }) },
    { f: 892, cut: true, s: (f) => dolly(R(-0.45, 2.02, -1.55), R(-0.6, 2.12, -2.9), pushK(f, 892, 0.003), { fov: 30 }) },
    { f: 930, cut: true, s: (f) => dolly(R(1.6, 1.75, 5.6), R(-0.6, 1.15, -0.6), pushK(f, 930, 0.0018), { fov: 34 }) },
  ],
  // 11: the title line: the rock from the sea, the Hesperus lying off, a slow arc
  11: [{ f: 1030, s: (f) => { const a = 0.32 + 0.0007 * (f - 1030); return { pos: orb(a, 980, 70), look: [-20, 42, 10], fov: 22 }; } }],
  // 12: the searchers crossing the turf, tracked from the side
  12: [{ f: 1185, s: (f) => { const p = searchAt(f); return { pos: [p[0] - 2.5, p[1] + 2.4, p[2] + 11], look: [p[0] - 1.5, p[1] + 1.3, p[2]], fov: 32 }; } }],
  // 13: the kitchen desk: the logbook and the slate
  13: [{ f: 1248, s: (f) => dolly(R(3.0, 1.6, 4.2), R(3.45, 1.0, 1.6), pushK(f, 1248, 0.0025), { fov: 28 }) }],
  // 14: Moore on the gallery, the empty sea below
  14: [{ f: 1314, s: (f) => dolly([1.6, GALLERY[1] + 1.9, 8.4], [0, GALLERY[1] + 1.4, 3.1], pushK(f, 1314, 0.0025), { fov: 30 }) }],
  // 15: night: the dark lighthouse on its rock under the moon; cut low to the tower against the moon
  15: [
    { f: 1369, s: (f) => dolly([470, 46, 420], [0, 62, 0], pushK(f, 1369, 0.0014), { fov: 22 }) },
    { f: 1432, cut: true, s: (f) => dolly([36, TOP + 1.8, 50], [-4, TOP + 21, -2], pushK(f, 1432, 0.0016), { fov: 40 }) },
  ],
  // 16: it starts with the islands: from high above the ocean, rising away
  16: [{ f: 1523, s: (f) => dolly([380, 620, 860], [-40, 20, 10], 1 / pushK(f, 1523, 0.0022), { fov: 28 }) }],
  // 17: from the Lewis shore: the rock on the western horizon across the sea
  17: [{ f: 1590, s: (f) => dolly([2690, 34, 230], [-40, 30, 10], pushK(f, 1590, 0.0006), { fov: 12 }) }],
  // 18: low on the ocean: the group of steep green rocks; cut high above the whole group
  18: [
    { f: 1692, s: (f) => truck({ pos: [900, 16, 1150], look: [-150, 22, -60], fov: 34 }, f, 1692, -0.35, 0) },
    { f: 1804, cut: true, s: (f) => dolly([520, 1200, 1700], [-200, 0, -120], pushK(f, 1804, 0.0016), { fov: 36 }) },
  ],
  // 19: Eilean Mor, the big island: an aerial arc over the plateau and its lighthouse
  19: [{ f: 1858, s: (f) => { const a = 2.0 - 0.0012 * (f - 1858); return { pos: orb(a, 430, 210), look: [-30, 46, 10], fov: 30 }; } }],
  // 20: under the south cliffs, looking up; cut close on the swell crashing at their foot
  20: [
    { f: 1965, s: (f) => dolly([10, 9, CZ20 + 300], [-60, 34, CZ20], pushK(f, 1965, 0.0015), { fov: 26 }) },
    { f: 2070, cut: true, s: (f) => dolly([-6, 5, CZ20b + 170], [-46, 16, CZ20b], pushK(f, 2070, 0.0018), { fov: 24 }) },
  ],
  // 21: night, before the light: a steamer feels her way past the dark rocks
  21: [{ f: 2165, s: (f) => { const p = steamerAt(f); return { pos: [p[0] + 70, 12, p[2] + 120], look: [p[0] - 40, 14, p[2] - 120], fov: 30 }; } }],
  // 22: the Board's drawing office: the engineer and a Board man over the plan; cut to the plan of the light
  22: [
    { f: 2268, s: (f) => dolly(O(0.1, 1.6, 5.8), O(-0.4, 1.3, -0.8), pushK(f, 2268, 0.0018), { fov: 32 }) },
    { f: 2370, cut: true, s: (f) => dolly(O(-0.15, 1.72, 0.9), O(-0.3, 1.62, -1.25), pushK(f, 2370, 0.0022), { fov: 30 }) },
  ],
  // 23: low on the water behind the loaded boat; cut to the crate rising up the east cliff on its rope
  23: [
    { f: 2435, s: (f) => dolly(ELp(9, 2.6, 52), ELp(-1, 5, 6), pushK(f, 2435, 0.0016), { fov: 28 }) },
    { f: 2532, cut: true, s: (f) => dolly(ELp(5, 3.6, 30), ELp(-1, 6.5, -2), pushK(f, 2532, 0.0012), { fov: 32 }) },
    { f: 2580, dur: 80, s: (f) => dolly(ELp(5, 3.4, 30), ELp(-1, 14, -2), pushK(f, 2532, 0.0012), { fov: 36 }) },
  ],
  // 24: close on the men hauling on the rope, the spray behind them
  24: [{ f: 2676, s: (f) => dolly(ELp(1.4, 2.9, 5.2), ELp(-1.9, 2.7, -0.4), pushK(f, 2676, 0.0024), { fov: 30 }) }],
  // 25: back to 1900: the lighthouse on its rock from the sea; cut to the dark lantern, the slowest push
  25: [
    { f: 2761, s: (f) => dolly(orb(0.55, 760, 40), [-10, 60, 6], pushK(f, 2761, 0.0012), { fov: 22 }) },
    { f: 2865, cut: true, s: (f) => dolly([46, TOP + 24, 66], [0, TOP + 24.5, 0], pushK(f, 2865, 0.0016), { fov: 20 }) },
  ],
};

/** every in-shot cut frame (for shots.json) */
export const CUT_FRAMES = Object.values(CAMS).flatMap((ks) => ks.filter((k) => k.cut).map((k) => k.f));
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);

// ---------------- lens ----------------
/** thin-lens DOF per beat: cInf px at 1080 for infinity (0 = sharp); focus = world point (else the look point) */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },                                           // the sea, the ship, the tower
  { f: 327, cInf: 5, focus: () => ELp(0, 3.3, -0.8) },         // the landing
  { f: 520, cInf: 6, focus: () => [-11, TOP + 6, 11] },        // the flagstaff
  { f: 568, cInf: 9, focus: () => shipPt(9, 4.55, 2.6) },      // Harvie
  { f: 614, cInf: 0 },                                         // the rocket, the silent rock
  { f: 726, cInf: 6, focus: (f) => { const w = railAt(mooreS(f)); return [w.x, heightAt(w.x, w.z) + 1.2, w.z]; } }, // Moore walking
  { f: 800, cInf: 10, focus: () => [-0.55, TOP + 1.5, 19.6] }, // Moore at the gate
  { f: 851, cInf: 10, focus: () => R(LX, 1.9, 0.4) },          // the lamp
  { f: 892, cInf: 12, focus: () => R(-0.6, 2.12, -2.9) },      // the clock
  { f: 930, cInf: 7, focus: () => R(-1.0, 1.2, -0.4) },        // the kitchen
  { f: 1030, cInf: 0 },                                        // the rock
  { f: 1185, cInf: 6, focus: (f) => { const p = searchAt(f); return [p[0] - 1.5, p[1] + 1.2, p[2]]; } },
  { f: 1248, cInf: 11, focus: () => R(3.45, 1.1, 1.5) },       // the log
  { f: 1314, cInf: 9, focus: () => [0, GALLERY[1] + 1.4, 3.1] }, // Moore on the gallery
  { f: 1374, cInf: 0 },                                        // night, the aerials, Lewis, the cliffs
  { f: 2272, cInf: 7, focus: () => O(-0.6, 1.45, -0.8) },      // the office
  { f: 2370, cInf: 10, focus: () => O(-0.3, 1.62, -1.25) },    // the plan
  { f: 2435, cInf: 3, focus: () => ELp(-1, 3, 12) },           // the boat
  { f: 2532, cInf: 0 },                                        // the haul
  { f: 2676, cInf: 8, focus: () => ELp(-1.9, 2.7, -0.4) },     // the men on the rope
  { f: 2767, cInf: 0 },                                        // the rock, the lantern
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
