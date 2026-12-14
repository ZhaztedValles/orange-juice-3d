// Chapter 2 "A Light on the Cliffs": the timeline. The building of the lighthouse (1895-1899), the first light, the
// problem of no radio, the watcher on Lewis, the shore station, the Hesperus, the keepers' work and the four keepers of
// December 1900. Shots keyed to words.json (frame = word start x 30, reactions 0-3 frames early); camera grammar as
// the worked example: smootherstep glides, hard cuts on big reframes, every hold creeps (pushK).
import { clamp01, smooth, easeOut } from "../../../src/engine/math";
import { heightAt } from "../shared/island";
export const FPS = 30;
export const TOTAL = 2964;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- places ----------------
/** Eilean Mor at the origin (shared island.ts frame: sea y = 0, the tower on the y axis, compound ground TOP) */
export const TOP = 62;
/** island spots (copied from eileanMor().spots, which builds meshes; these are its pure numbers) */
export const GATE: V3 = [0, TOP, 17];
export const DOOR_OUT: V3 = [8.2, TOP, 5.95];
export const GALLERY: V3 = [0, TOP + 23.3, 0];
export const EL: V3 = [211.6, 1.8, 26.66];          // east landing platform
export const EO: [number, number] = [0.967, 0.254]; // east landing outward normal
export const ET: [number, number] = [-0.254, 0.967]; // along the east cliff (south-going)
export const E_TOP: V3 = [205.56, 58.13, 29.93];    // the stair head on the east cliff
export const WL: V3 = [-188.24, 1.8, 108.3];        // west landing platform
export const WO: [number, number] = [-0.3176, 0.9482];
/** the east railway branch (x, z): stair head inland to the engine shed */
export const RAIL: [number, number][] = [[202.65, 29.17], [162.65, 25.17], [30, 4], [22, 4]];
/** the lighthouse rooms (shared rooms.ts) far away, the engineer's drawing office, the Lewis shore 2.6 km east */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
export const OFFICE: V3 = [-5000, 0, 0];
export const LEWIS_X = 2600;
/** Lewis ground: a shore rising east from the waterline at x ~ 2578 (gentle hills) */
export const lewisH = (x: number, z: number) => {
  const d = x - 2578 + 6 * Math.sin(z * 0.011 + 0.7);
  return Math.max(-3, Math.min(34, d * 0.13 + (d > 40 ? (d - 40) * 0.06 : 0))) + 0.7 * Math.sin(z * 0.03) * clamp01(d / 30);
};
/** MacKenzie's lookout hill and the Breasclete shore station (a row of keepers' cottages by the water) */
export const MACK: V3 = [2668, lewisH(2668, -40), -40];
export const SHORE: V3 = [2600, lewisH(2600, 120), 120];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
/** a point on Lewis dy above the ground (or the water), by offset from the shore station / the lookout */
export const SG = (dx: number, dy: number, dz: number): V3 => { const x = SHORE[0] + dx, z = SHORE[2] + dz; return [x, Math.max(0, lewisH(x, z)) + dy, z]; };
export const MG = (dx: number, dy: number, dz: number): V3 => { const x = MACK[0] + dx, z = MACK[2] + dz; return [x, Math.max(0, lewisH(x, z)) + dy, z]; };

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "island" | "office" | "rooms" | "lewis";
/** night: the first light (7 December 1899), a moonlit blue look; the grade still follows `light` */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; night?: boolean; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 100, light: "day", set: "island" },          // Eilean Mor from the sea (title card)
  { id: 2, a: 100, b: 218, light: "day", set: "office" },        // Stevenson's plans; Lawson the builder
  { id: 3, a: 218, b: 355, light: "day", set: "island" },        // 1895: hauling materials up from the boats
  { id: 4, a: 355, b: 493, light: "day", set: "island" },        // the two landings from above
  { id: 5, a: 493, b: 583, light: "day", set: "island" },        // a boat comes in to the west landing
  { id: 6, a: 583, b: 765, light: "day", set: "island" },        // the little railway, the wagon on its cable
  { id: 7, a: 765, b: 937, light: "day", set: "island" },        // the white tower and the keepers' house
  { id: 8, a: 937, b: 1072, light: "day", set: "rooms", night: true },   // 7 December 1899: the lamp is lit
  { id: 9, a: 1072, b: 1165, light: "day", set: "island", night: true }, // the flashes over the night sea
  { id: 10, a: 1165, b: 1232, light: "day", set: "island" },     // "a problem": the keepers at the gate
  { id: 11, a: 1232, b: 1347, light: "day", set: "island" },     // no radio, no cable: the rock alone in the ocean
  { id: 12, a: 1347, b: 1462, light: "day", set: "island" },     // no way to call for help
  { id: 13, a: 1462, b: 1686, light: "day", set: "lewis" },      // Roderick MacKenzie watching from Lewis
  { id: 14, a: 1686, b: 1750, light: "day", set: "island" },     // three keepers on the rock
  { id: 15, a: 1750, b: 1835, light: "day", set: "lewis" },      // the fourth ashore at Breasclete
  { id: 16, a: 1835, b: 1935, light: "day", set: "island" },     // the Hesperus
  { id: 17, a: 1935, b: 2018, light: "day", set: "island" },     // relief day at the east landing
  { id: 18, a: 2018, b: 2142, light: "day", set: "rooms" },      // the lens, the wicks, the clockwork
  { id: 19, a: 2142, b: 2205, light: "day", set: "rooms" },      // the weather in the log
  { id: 20, a: 2205, b: 2353, light: "day", set: "island" },     // James Ducat, Principal Keeper
  { id: 21, a: 2353, b: 2405, light: "day", set: "lewis" },      // his wife and four children
  { id: 22, a: 2405, b: 2466, light: "day", set: "island" },     // Thomas Marshall on the gallery
  { id: 23, a: 2466, b: 2642, light: "day", set: "rooms" },      // Donald McArthur in the kitchen
  { id: 24, a: 2642, b: 2808, light: "day", set: "lewis" },      // Joseph Moore ashore, waiting for the ship
  { id: 25, a: 2808, b: TOTAL, light: "day", set: "lewis" },     // the first to discover...
];
/** crossfades at the time jumps (to the office, to the night of the first light, back to day, to December 1900) */
export const XFADE: Record<number, number> = { 2: 8, 8: 10, 10: 10, 20: 8 };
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
/** the lamp is lit on "lit" (1031): the flame grows over 1027-1039 */
export const LIT = 1027;
export const flameK = (f: number) => smooth((f - LIT) / 12);
/** the crate hauled up the east cliff (shot 3): 0 on the platform .. 1 at the stair head */
export const haulK = (f: number) => smooth((f - 236) / 150) * 0.55;
/** the railway wagon (shot 6): metres along RAIL since the stair head */
const RAIL_LEN = (() => { let s = 0; for (let i = 1; i < RAIL.length; i++) s += Math.hypot(RAIL[i][0] - RAIL[i - 1][0], RAIL[i][1] - RAIL[i - 1][1]); return s; })();
export const railAt = (u: number): { x: number; z: number; yaw: number } => {
  let s = Math.max(0, Math.min(RAIL_LEN, u));
  for (let i = 1; i < RAIL.length; i++) {
    const [x0, z0] = RAIL[i - 1], [x1, z1] = RAIL[i], l = Math.hypot(x1 - x0, z1 - z0);
    if (s <= l || i === RAIL.length - 1) { const k = Math.min(1, s / l); return { x: x0 + (x1 - x0) * k, z: z0 + (z1 - z0) * k, yaw: Math.atan2(-(z1 - z0), x1 - x0) }; }
    s -= l;
  }
  return { x: RAIL[0][0], z: RAIL[0][1], yaw: 0 };
};
export const wagonS = (f: number) => 4 + 1.15 * ((f - 583) / FPS);
/** the landing boat rowing in to the west landing (shot 5): distance out from the platform (m) */
export const boatOut = (f: number) => 46 - 22 * smooth((f - 493) / 90);
/** the Hesperus (shot 16) steaming slowly toward the east landing, bow -x */
export const hesperusAt = (f: number): V3 => [330 - 2.6 * ((f - 1835) / FPS), 0, 70];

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
const T = (f: number) => f / FPS;
/** push-in factor since f0 (rate per frame; punch raises it for the first n frames with 8 f soft edges) */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** a sideways truck: pos and look slide together along (dx, dz) by u metres per frame since f0 */
const truck = (s: Shot, f: number, f0: number, dx: number, dz: number): Shot => {
  const u = f - f0;
  return { ...s, pos: [s.pos[0] + dx * u, s.pos[1], s.pos[2] + dz * u], look: [s.look[0] + dx * u, s.look[1], s.look[2] + dz * u] };
};
/** a slow orbit: pos swings around the look point (about the vertical) by `rate` radians per frame since f0, so the
 *  background keeps moving under a calm framing (a near-still frame turns every subtitle change into a pop) */
const arc = (s: Shot, f: number, f0: number, rate: number): Shot => {
  const a = rate * (f - f0), c = Math.cos(a), sn = Math.sin(a), dx = s.pos[0] - s.look[0], dz = s.pos[2] - s.look[2];
  return { ...s, pos: [s.look[0] + dx * c - dz * sn, s.pos[1], s.look[2] + dx * sn + dz * c] };
};
const R = (x: number, y: number, z: number) => at(ROOMS, x, y, z);
const O = (x: number, y: number, z: number) => at(OFFICE, x, y, z);
/** east landing frame: a along the cliff (ET), o out to sea (EO) */
export const ELp = (a: number, y: number, o: number): V3 => [EL[0] + ET[0] * a + EO[0] * o, y, EL[2] + ET[1] * a + EO[1] * o];
export const WLp = (a: number, y: number, o: number): V3 => [WL[0] - WO[1] * a + WO[0] * o, y, WL[2] + WO[0] * a + WO[1] * o];

const CAMS: Record<number, Key[]> = {
  // 1: the rock from the sea, grey winter day, slow push (title card on top)
  1: [{ f: 0, s: (f) => dolly([520, 70, 720], [-30, 52, 20], pushK(f, 0, 0.0012), { fov: 20 }) }],
  // 2: the drawing office: Stevenson over his plans; cut to the two-shot as Lawson steps in
  2: [
    { f: 96, s: (f) => dolly(O(-1.4, 1.62, 2.6), O(-1.9, 1.45, -0.8), pushK(f, 96, 0.0025), { fov: 30 }) },
    { f: 122, cut: true, s: (f) => dolly(O(0.1, 1.6, 5.8), O(-0.2, 1.3, -0.8), pushK(f, 122, 0.0018), { fov: 32 }) },
  ],
  // 3: the east landing in 1895: low from the water, tilting up as the crate rises
  3: [
    { f: 218, s: (f) => dolly(ELp(4, 4.2, 24), ELp(-1, 5.5, -2), pushK(f, 218, 0.0015), { fov: 30 }) },
    { f: 262, dur: 80, s: (f) => dolly(ELp(5, 3.4, 30), ELp(-1, 7.5, -2), pushK(f, 262, 0.0012), { fov: 34 }) },
  ],
  // 4: the island from high in the south: from the east landing across to the west landing
  4: [
    { f: 355, s: (f) => arc(dolly([80, 300, 640], [150, 20, 30], pushK(f, 355, 0.0015), { fov: 22 }), f, 355, 0.0012) },
    { f: 455, dur: 40, s: (f) => arc(truck({ pos: [-20, 300, 640], look: [-150, 20, 90], fov: 22 }, f, 455, -0.5, 0), f, 455, 0.0012) },
  ],
  // 5: low on the water behind the landing boat rowing in to the west landing
  5: [{ f: 493, s: (f) => dolly(WLp(9, 2.4, 52), WLp(1, 5, 8), pushK(f, 493, 0.0018), { fov: 30 }) }],
  // 6: the railway: alongside the wagon as it is hauled inland on its cable
  6: [
    {
      f: 583, s: (f) => {
        const w = railAt(wagonS(f)), y = heightAt(w.x, w.z);
        return { pos: [w.x + 3, y + 2.6, w.z + 12], look: [w.x - 2.5, y + 1.0, w.z], fov: 32 };
      },
    },
    {
      f: 708, cut: true, s: (f) => {
        const w = railAt(wagonS(f)), y = heightAt(w.x, w.z);
        return { pos: [w.x + 0.5, y + 1.7, w.z + 6.0], look: [w.x - 1.2, y + 1.0, w.z], fov: 32 };
      },
    },
  ],
  // 7: the white tower from its foot, then back to the tower with the house attached
  7: [
    // (a tilt up from the workers at its foot to the gallery: a symmetric white tower on flat sky alone reads as a still)
    { f: 765, s: (f) => arc(dolly([-6, TOP + 1.4, 11], [0, TOP + 3 + 18 * glide((f - 768) / 100), 0], pushK(f, 765, 0.0012), { fov: 40 }), f, 765, 0.0015) },
    { f: 855, dur: 40, s: (f) => arc(dolly([-34, TOP + 7, 52], [4, TOP + 9, 2], pushK(f, 855, 0.0012), { fov: 30 }), f, 855, 0.0025) },
  ],
  // 8: night, the lamp room: the burner is lit; push on the flame
  8: [
    { f: 933, s: (f) => dolly(R(LX + 0.4, 1.7, 7.2), R(LX - 0.3, 1.6, 0), pushK(f, 933, 0.0016), { fov: 34 }) },
    { f: 1020, dur: 30, s: (f) => dolly(R(LX + 0.3, 1.85, 5.6), R(LX - 0.2, 1.8, 0), pushK(f, 1020, 0.002), { fov: 32 }) },
  ],
  // 9: the flashes over the dark sea, far out
  9: [{ f: 1072, s: (f) => dolly([620, 40, 760], [0, 70, 0], pushK(f, 1072, 0.0012), { fov: 22 }) }],
  // 10: the three keepers at the gate
  10: [{ f: 1161, s: (f) => dolly([1.2, TOP + 1.7, 27], [0, TOP + 1.5, 18.6], pushK(f, 1161, 0.0022), { fov: 30 }) }],
  // 11: no radio, no cable: high and far, the island alone in the ocean, pulling away
  11: [{ f: 1232, s: (f) => dolly([-600, 230, -900], [-40, 30, 10], 1 / pushK(f, 1232, 0.0016), { fov: 26 }) }],
  // 12: Ducat at the gate, close, the empty sea behind
  12: [
    { f: 1347, s: (f) => dolly([0.6, TOP + 1.65, 21.8], [0, TOP + 1.55, 18.8], pushK(f, 1347, 0.002), { fov: 30 }) },
    { f: 1404, cut: true, s: (f) => dolly([0.25, TOP + 1.62, 20.6], [0, TOP + 1.6, 18.8], pushK(f, 1404, 0.0025), { fov: 30, roll: -0.03 }) },
  ],
  // 13: Lewis: MacKenzie on his hill; then over his shoulder to the far rock on the horizon
  13: [
    { f: 1462, s: (f) => arc(dolly(MG(-3.4, 1.7, 1.2), MG(0, 1.45, 0), pushK(f, 1462, 0.002), { fov: 30 }), f, 1462, 0.0075) },
    { f: 1578, cut: true, s: (f) => dolly(MG(1.6, 2.0, 3.2), [-40, 52, 10], pushK(f, 1578, 0.0004), { fov: 9 }) },
  ],
  // 14: three keepers on the turf below the tower
  14: [{ f: 1686, s: (f) => dolly([-6, heightAt(-6, 44) + 2.2, 44], [0, TOP + 3.2, 22], pushK(f, 1686, 0.0018), { fov: 36 }) }],
  // 15: the shore station at Breasclete: Moore at his door
  15: [{ f: 1750, s: (f) => dolly(SG(-9, 2.2, 7), SG(2, 1.5, -1), pushK(f, 1750, 0.0015), { fov: 32 }) }],
  // 16: the Hesperus steaming toward the island
  16: [{ f: 1835, s: (f) => { const h = hesperusAt(f); return dolly([h[0] + 40, 9, h[2] + 70], [h[0] - 30, 14, h[2] - 10], pushK(f, 1835, 0.0012), { fov: 30 }); } }],
  // 17: relief day at the east landing: stores up, a keeper off, a keeper on
  17: [{ f: 1935, s: (f) => dolly(ELp(7, 4.6, 15), ELp(-0.4, 2.6, 1.2), pushK(f, 1935, 0.002), { fov: 32 }) }],
  // 18: the lamp room by day: the lens, the wicks (cut), the clockwork (cut)
  18: [
    { f: 2018, s: (f) => dolly(R(LX - 0.4, 1.8, 4.6), R(LX - 0.2, 1.6, 0), pushK(f, 2018, 0.002), { fov: 32 }) },
    { f: 2058, cut: true, s: (f) => dolly(R(LX + 2.2, 1.75, 3.6), R(LX + 0.6, 1.45, 0.6), pushK(f, 2058, 0.0025), { fov: 30 }) },
    { f: 2090, cut: true, s: (f) => dolly(R(LX - 2.0, 1.5, 3.4), R(LX - 0.9, 1.2, 0.3), pushK(f, 2090, 0.0022), { fov: 32 }) },
  ],
  // 19: the kitchen desk: the weather in the log
  19: [{ f: 2142, s: (f) => dolly(R(3.0, 1.55, 4.6), R(3.45, 1.15, 1.6), pushK(f, 2142, 0.0025), { fov: 30 }) }],
  // 20: James Ducat at the house door; closer on his name
  20: [
    { f: 2201, s: (f) => dolly([4.0, TOP + 1.75, 10.4], [8.0, TOP + 1.45, 6.0], pushK(f, 2201, 0.002), { fov: 30 }) },
    { f: 2278, cut: true, s: (f) => dolly([5.6, TOP + 1.7, 8.6], [8.0, TOP + 1.62, 6.0], pushK(f, 2278, 0.0025), { fov: 30, roll: 0.03 }) },
  ],
  // 21: Lewis: Mary Ducat and the four children at their door
  21: [{ f: 2353, s: (f) => dolly(SG(-3.2, 1.6, 13.4), SG(2.6, 1.1, 13), pushK(f, 2353, 0.0025), { fov: 32 }) }],
  // 22: Thomas Marshall on the gallery, the sea far below
  22: [{ f: 2405, s: (f) => dolly([1.5, GALLERY[1] + 1.9, 8.6], [0, GALLERY[1] + 1.4, 3.1], pushK(f, 2405, 0.0025), { fov: 30 }) }],
  // 23: Donald McArthur in the kitchen; closer on "standing in"
  23: [
    { f: 2466, s: (f) => dolly(R(0.8, 1.6, 4.6), R(0.2, 1.3, -0.5), pushK(f, 2466, 0.0018), { fov: 32 }) },
    { f: 2566, cut: true, s: (f) => dolly(R(0.4, 1.6, 2.4), R(0.05, 1.5, -0.5), pushK(f, 2566, 0.0025), { fov: 30, roll: -0.03 }) },
  ],
  // 24: Moore at the shore with his bag, looking out to sea; cut to his profile and the far horizon
  24: [
    { f: 2642, s: (f) => arc(dolly(SG(-26, 1.9, 4.5), SG(-19.5, 1.5, 0), pushK(f, 2642, 0.002), { fov: 30 }), f, 2642, -0.003) },
    { f: 2748, cut: true, s: (f) => arc(dolly(SG(-14.5, 1.9, 3.5), SG(-24, 1.4, -0.5), pushK(f, 2748, 0.0015), { fov: 30 }), f, 2748, 0.003) },
  ],
  // 25: close on Moore; cut to the far rock on the grey horizon, the slowest push
  25: [
    { f: 2808, s: (f) => arc(dolly(SG(-22.3, 1.5, 1.1), SG(-19.5, 1.3, 0), pushK(f, 2808, 0.0025), { fov: 30 }), f, 2808, 0.003) },
    { f: 2864, cut: true, s: (f) => dolly(SG(-21, 3.2, 0.5), [-40, 50, 10], pushK(f, 2864, 0.0006), { fov: 8 }) },
  ],
};

/** every in-shot cut frame (for shots.json) */
export const CUT_FRAMES = Object.values(CAMS).flatMap((ks) => ks.filter((k) => k.cut).map((k) => k.f));
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);

// ---------------- lens ----------------
/** thin-lens DOF per beat: cInf px at 1080 for infinity (0 = sharp); focus = world point (else the look point) */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },                                           // the rock
  { f: 100, cInf: 10, focus: () => O(-1.9, 1.5, -0.8) },      // Stevenson
  { f: 122, cInf: 7, focus: () => O(-0.2, 1.45, -0.8) },        // the two-shot
  { f: 218, cInf: 4, focus: () => ELp(-1, 3.5, -1) },          // the landing
  { f: 355, cInf: 0 },                                         // from above, the boat, the railway
  { f: 708, cInf: 8, focus: (f) => { const w = railAt(wagonS(f)); return [w.x, heightAt(w.x, w.z) + 1.2, w.z]; } }, // the wagon close
  { f: 765, cInf: 0 },                                         // the tower
  { f: 937, cInf: 10, focus: () => R(LX, 1.9, 0.6) },          // the lamp
  { f: 1072, cInf: 0 },                                        // night sea
  { f: 1165, cInf: 8, focus: () => [0, TOP + 1.5, 19] },       // the keepers at the gate
  { f: 1232, cInf: 0 },                                        // the lonely rock
  { f: 1347, cInf: 12, focus: () => [0, TOP + 1.6, 18.8] },    // Ducat CU
  { f: 1462, cInf: 10, focus: () => MG(0, 1.5, 0) },     // MacKenzie
  { f: 1578, cInf: 0 },                                        // the far rock
  { f: 1686, cInf: 4, focus: () => [0, TOP + 1.5, 31] },       // three keepers
  { f: 1750, cInf: 6, focus: () => SG(3.2, 1.5, 0) },   // Moore at his door
  { f: 1835, cInf: 0 },                                        // the Hesperus
  { f: 1935, cInf: 6, focus: () => ELp(-0.6, 3.2, -0.6) },     // relief day
  { f: 2018, cInf: 10, focus: () => R(LX - 0.9, 1.6, 0.5) },   // lamp room
  { f: 2058, cInf: 12, focus: () => R(LX + 0.35, 1.8, 0.5) },
  { f: 2090, cInf: 10, focus: () => R(LX - 1.0, 1.4, 0.4) },
  { f: 2142, cInf: 11, focus: () => R(3.45, 1.3, 1.4) },       // the log
  { f: 2205, cInf: 8, focus: () => [8.0, TOP + 1.5, 6.0] },    // Ducat
  { f: 2278, cInf: 12, focus: () => [8.0, TOP + 1.6, 6.0] },
  { f: 2353, cInf: 9, focus: () => SG(2.6, 1.2, 13) },  // the family
  { f: 2405, cInf: 9, focus: () => [0, GALLERY[1] + 1.4, 3.1] }, // Marshall
  { f: 2466, cInf: 9, focus: () => R(0.2, 1.4, -0.5) },        // McArthur
  { f: 2566, cInf: 12, focus: () => R(0.05, 1.5, -0.5) },
  { f: 2642, cInf: 7, focus: () => SG(-19.5, 1.5, 0) }, // Moore at the shore
  { f: 2748, cInf: 5, focus: () => SG(-19.5, 1.5, 0) },
  { f: 2808, cInf: 12, focus: () => SG(-19.5, 1.6, 0) },
  { f: 2864, cInf: 0 },                                        // the far rock
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export { T };
