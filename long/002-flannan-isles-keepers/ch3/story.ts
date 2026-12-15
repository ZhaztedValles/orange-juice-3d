// Chapter 3 "The Night the Light Went Out": the timeline. Saturday 15 December 1900 on Eilean Mor (the nine o'clock
// readings chalked on the slate, the logbook, the lamp cleaned and filled: the last notes); that night the steamer
// Archtor passes the islands and sees no light; three days later she reaches Leith; at Breasclete Joseph Moore packs
// his bag, but storms keep the Hesperus in harbour past the twentieth and past Christmas; on 26 December she sails
// with Captain Harvie and Moore, and around midday the island rises ahead. Shots keyed to words.json (frame = word
// start x 30, reactions 0-3 frames early); camera grammar: smootherstep glides, hard cuts on big reframes, every hold
// creeps (pushK).
import { clamp01, smooth, easeOut } from "../../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2780;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- places ----------------
/** Eilean Mor at the origin (shared island.ts frame: sea y = 0, the tower on the y axis, compound ground TOP) */
export const TOP = 62;
/** the east landing platform (where the Hesperus calls) */
export const EL: V3 = [211.6, 1.8, 26.66];
/** the lighthouse rooms (shared rooms.ts) far away; the Lewis shore 2.6 km east */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
export const LEWIS_X = 2600;
/** Lewis ground: a shore rising east from the waterline at x ~ 2578 (gentle hills) */
export const lewisH = (x: number, z: number) => {
  const d = x - 2578 + 6 * Math.sin(z * 0.011 + 0.7);
  return Math.max(-3, Math.min(34, d * 0.13 + (d > 40 ? (d - 40) * 0.06 : 0))) + 0.7 * Math.sin(z * 0.03) * clamp01(d / 30);
};
/** the Breasclete shore station (the middle of the row of keepers' cottages, their doors facing the sea, -x) */
export const SHORE: V3 = [2600, lewisH(2600, 120), 120];
/** the smaller Flannan Isles around Eilean Mor: [x, z, radius, height] */
export const ISLETS: [number, number, number, number][] = [
  [430, -520, 105, 38], [-640, -430, 80, 30], [-790, 430, 70, 26], [-1380, 60, 120, 34], [1150, -950, 60, 22], [-1150, -700, 55, 20],
];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
/** a point on Lewis dy above the ground (or the water), by offset from the shore station */
export const SG = (dx: number, dy: number, dz: number): V3 => { const x = SHORE[0] + dx, z = SHORE[2] + dz; return [x, Math.max(0, lewisH(x, z)) + dy, z]; };
/** the cottages (front wall x, centre z) and their chimney tops, for the Christmas smoke and the lit windows */
export const COTTAGES: number[] = [SHORE[2] - 13, SHORE[2], SHORE[2] + 13];
export const COT_X = SHORE[0] + 4;

// ---------------- ships ----------------
/** a point on a ship at `p` with heading `yaw` (bow local +x, starboard +z): local (lx, ly, lz) to world */
export const onShip = (p: V3, yaw: number, lx: number, ly: number, lz: number): V3 => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [p[0] + lx * c + lz * s, p[1] + ly, p[2] - lx * s + lz * c];
};
/** the Archtor on the night of 15 December (shots 6-12): steaming east (bow +x) south of the islands */
export const ARCH_YAW = 0;
export const steamerAt = (f: number): V3 => [-420 + 6 * ((f - 737) / FPS), 0, 640];
export const archPt = (f: number, lx: number, ly: number, lz: number) => onShip(steamerAt(f), ARCH_YAW, lx, ly, lz);
/** the Archtor's slow roll: her deck height offset */
export const archBob = (t: number) => 0.15 * Math.sin(t * 0.7);
/** the Hesperus at anchor off the Breasclete pier (shots 15, 17, 21), bow west into the weather */
export const HES_ANCHOR: V3 = [2500, 0, 75];
export const HES_ANCHOR_YAW = Math.PI - 0.3;
/** 26 December: steaming out from Lewis (shot 22), then nearing Eilean Mor around midday (shots 23-24) */
export const HES_OUT_YAW = Math.PI - 0.2;
export const hesOutAt = (f: number): V3 => {
  const d = 3.5 * ((f - 2380) / FPS);
  return [HES_ANCHOR[0] - 4 + Math.cos(HES_OUT_YAW) * d, 0, HES_ANCHOR[2] - Math.sin(HES_OUT_YAW) * d];
};
export const HES_NEAR_YAW = Math.PI - 0.06;
export const hesNearAt = (f: number): V3 => {
  const d = 4 * ((f - 2505) / FPS);
  return [1300 + Math.cos(HES_NEAR_YAW) * d, 0, 110 - Math.sin(HES_NEAR_YAW) * d];
};
/** where the Hesperus is and which way she points in shot `id` */
export const hesOf = (id: number, f: number): { p: V3; yaw: number } =>
  id === 22 ? { p: hesOutAt(f), yaw: HES_OUT_YAW } : id >= 23 ? { p: hesNearAt(f), yaw: HES_NEAR_YAW } : { p: HES_ANCHOR, yaw: HES_ANCHOR_YAW };
export const hesPt = (id: number, f: number, lx: number, ly: number, lz: number) => { const h = hesOf(id, f); return onShip(h.p, h.yaw, lx, ly, lz); };

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "island" | "rooms" | "lewis";
/** night: the moonlit blue look (the Archtor passing the dark rock); storm: the dark grey days at Breasclete.
 *  The grade still follows `light`. */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; night?: boolean; storm?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 182, light: "day", set: "island" },                 // Saturday 15 December: the rock in the morning (title card)
  { id: 2, a: 182, b: 305, light: "day", set: "rooms" },                // nine o'clock: the readings chalked on the slate
  { id: 3, a: 305, b: 472, light: "day", set: "rooms" },                // the slate, then the big logbook
  { id: 4, a: 472, b: 637, light: "day", set: "rooms" },                // the lamp cleaned, the oil fountain filled
  { id: 5, a: 637, b: 737, light: "golden", set: "island" },            // the last notes: the station in the late light
  { id: 6, a: 737, b: 858, light: "day", set: "island", night: true },  // that night: the Archtor heading east
  { id: 7, a: 858, b: 980, light: "day", set: "island", night: true },  // from Philadelphia, bound for Leith
  { id: 8, a: 980, b: 1102, light: "day", set: "island", night: true }, // poor weather, a sharp lookout
  { id: 9, a: 1102, b: 1253, light: "day", set: "island", night: true },// near midnight, the Flannan Isles; the light should flash
  { id: 10, a: 1253, b: 1303, light: "day", set: "island", night: true },// instead, nothing
  { id: 11, a: 1303, b: 1401, light: "day", set: "island", night: true },// the crew note it in the ship's log
  { id: 12, a: 1401, b: 1471, light: "day", set: "island", night: true },// the Archtor sails on
  { id: 13, a: 1471, b: 1578, light: "day", set: "island" },            // three days later: no boat sets out
  { id: 14, a: 1578, b: 1700, light: "day", set: "lewis" },             // Breasclete: Moore packing his bag
  { id: 15, a: 1700, b: 1851, light: "day", set: "lewis" },             // the Hesperus, due on the twentieth
  { id: 16, a: 1851, b: 1905, light: "day", set: "lewis", storm: true },// the sea has other plans
  { id: 17, a: 1905, b: 1991, light: "day", set: "lewis", storm: true },// the Hesperus kept in harbour
  { id: 18, a: 1991, b: 2094, light: "day", set: "lewis", storm: true },// the twentieth, the twenty first, the twenty second
  { id: 19, a: 2094, b: 2141, light: "golden", set: "lewis" },          // Christmas comes and goes
  { id: 20, a: 2141, b: 2242, light: "day", set: "lewis", storm: true },// the families wait for news
  { id: 21, a: 2242, b: 2380, light: "day", set: "lewis" },             // 26 December: the weather eases
  { id: 22, a: 2380, b: 2505, light: "day", set: "lewis" },             // Captain Harvie takes her out, Moore on board
  { id: 23, a: 2505, b: 2628, light: "day", set: "island" },            // around midday, Eilean Mor ahead
  { id: 24, a: 2628, b: TOTAL, light: "day", set: "island" },           // the captain sees something is wrong
];
/** crossfades at the time and place jumps (into the night, out of it, to Lewis, into and out of Christmas, the 26th at sea) */
export const XFADE: Record<number, number> = { 6: 10, 13: 10, 14: 8, 19: 8, 20: 8, 23: 10 };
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
/** Harvie's face turns from calm to worried behind a blink on "something" (2694) */
export const WORRY = 2690;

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
const A = archPt;
const H = hesPt;

const CAMS: Record<number, Key[]> = {
  // 1: Saturday morning: the rock from the sea, calm, a slow push (title card)
  1: [{ f: 0, s: (f) => dolly([640, 44, 540], [-20, 50, 10], pushK(f, 0, 0.001), { fov: 20 }) }],
  // 2: the kitchen desk: a keeper chalks the readings; cut close on the slate
  2: [
    { f: 182, s: (f) => dolly(R(2.9, 1.6, 4.6), R(3.45, 1.2, 1.5), pushK(f, 182, 0.0022), { fov: 30 }) },
    { f: 260, cut: true, s: (f) => dolly(R(3.4, 1.45, 2.6), R(3.45, 0.8, 1.6), pushK(f, 260, 0.003), { fov: 30 }) },
  ],
  // 3: the kitchen: Ducat copying the notes into the logbook, Marshall reading the slate; closer on "copying"
  3: [
    { f: 305, s: (f) => dolly(R(0.8, 1.6, 4.6), R(0.0, 1.3, -0.5), pushK(f, 305, 0.0018), { fov: 32 }) },
    { f: 399, cut: true, s: (f) => dolly(R(0.45, 1.62, 2.3), R(0.05, 1.5, -0.6), pushK(f, 399, 0.0025), { fov: 30 }) },
  ],
  // 4: the lamp room: McArthur polishing the lens; cut to Ducat filling the oil fountain
  4: [
    { f: 472, s: (f) => dolly(R(LX - 0.4, 1.8, 4.6), R(LX - 0.3, 1.6, 0), pushK(f, 472, 0.002), { fov: 32 }) },
    { f: 585, cut: true, s: (f) => dolly(R(LX + 2.2, 1.75, 3.6), R(LX + 0.7, 1.4, 0.8), pushK(f, 585, 0.0025), { fov: 30 }) },
  ],
  // 5: the last notes: the station in the low afternoon light, pulling slowly away
  5: [{ f: 637, s: (f) => dolly([-34, TOP + 7, 52], [4, TOP + 9, 2], 1 / pushK(f, 637, 0.0016), { fov: 30 }) }],
  // 6: night: the Archtor steaming east, the dark islands beyond her
  6: [{ f: 732, s: (f) => { const p = steamerAt(f); return dolly([p[0] - 60, 12, p[2] + 130], [p[0] + 40, 14, p[2] - 100], pushK(f, 732, 0.0008), { fov: 30 }); } }],
  // 7: high off her bow quarter, looking back along the ship
  7: [{ f: 858, s: (f) => { const p = steamerAt(f); return dolly([p[0] + 170, 45, p[2] + 70], [p[0] - 10, 6, p[2]], pushK(f, 858, 0.0012), { fov: 30 }); } }],
  // 8: on deck at the bow: the lookout and the mate peering into the dark
  8: [{ f: 980, s: (f) => ({ pos: A(f, 35.2, 7.0, 4.6), look: A(f, 40, 6.7, -2.2), fov: 32 }) }],
  // 9: over the lookout's shoulder to the dark rock; cut to the long lens on the unlit tower
  9: [
    { f: 1102, s: (f) => ({ pos: A(f, 37.5, 7.7, 1.5), look: [-20, 45, 10], fov: 22 }) },
    { f: 1187, cut: true, s: (f) => dolly(A(f, 36, 8, -4), [0, TOP + 20, 0], pushK(f, 1187, 0.0012), { fov: 5 }) },
  ],
  // 10: instead, nothing: the black lantern up close
  10: [{ f: 1253, s: (f) => dolly([46, TOP + 24, 66], [0, TOP + 24.5, 0], pushK(f, 1253, 0.002), { fov: 20 }) }],
  // 11: the mate writes it in the ship's log by the deck lamp
  11: [{ f: 1303, s: (f) => ({ pos: A(f, 41.6, 7.0, 3.4), look: A(f, 38.6, 6.6, -1.6), fov: 30 }) }],
  // 12: the Archtor sails on, seen from the dark cliffs, pulling back
  12: [{ f: 1401, s: (f) => { const p = steamerAt(f); return dolly([40, 72, 160], [p[0] + 20, 8, p[2]], 1 / pushK(f, 1401, 0.0016), { fov: 24 }); } }],
  // 13: three days later, by day: the empty sea around the islands, nothing sets out
  13: [{ f: 1466, s: (f) => truck({ pos: [980, 170, -520], look: [-30, 30, 10], fov: 26 }, f, 1466, 0, 0.35) }],
  // 14: Breasclete: Moore at his cottage door with his kit bag; closer on his name
  14: [
    { f: 1574, s: (f) => dolly(SG(-9, 2.2, 7), SG(2, 1.5, -0.5), pushK(f, 1574, 0.0015), { fov: 32 }) },
    { f: 1640, cut: true, s: (f) => dolly(SG(-2.3, 1.8, 2.0), SG(3.0, 1.45, 0.4), pushK(f, 1640, 0.0022), { fov: 30 }) },
  ],
  // 15: the Hesperus at anchor off the pier, from the hill behind the cottages
  15: [{ f: 1700, s: (f) => truck({ pos: SG(28, 16, -8), look: [2500, 4, 75], fov: 30 }, f, 1700, 0, -0.04) }],
  // 16: the sea has other plans: low at the waterline, the waves on the rocks
  16: [{ f: 1851, s: (f) => dolly([2552, 2.6, 168], [2578, 2.2, 196], pushK(f, 1851, 0.0025), { fov: 34 }) }],
  // 17: from the pier: the Hesperus rolling at anchor in the weather
  17: [{ f: 1905, s: (f) => dolly([2563, 3.2, 96], [2500, 5, 75], pushK(f, 1905, 0.0018), { fov: 30 }) }],
  // 18: the days pass: Moore waiting at his door, three framings, one for each day
  18: [
    { f: 1991, s: (f) => dolly(SG(-7, 2.0, 4.5), SG(3, 1.5, 0.2), pushK(f, 1991, 0.0018), { fov: 30 }) },
    { f: 2030, cut: true, s: (f) => dolly(SG(-3.2, 1.75, -3.8), SG(3, 1.45, 0.4), pushK(f, 2030, 0.0022), { fov: 30 }) },
    { f: 2057, cut: true, s: (f) => dolly(SG(-1.4, 1.7, 1.6), SG(3, 1.55, 0.2), pushK(f, 2057, 0.0028), { fov: 30 }) },
  ],
  // 19: Christmas: the cottages at dusk, smoke from the chimneys, the windows lit
  19: [{ f: 2090, s: (f) => dolly(SG(-34, 4, 6), SG(5, 4, 0), pushK(f, 2090, 0.0015), { fov: 34 }) }],
  // 20: the families on Lewis waiting at their doors
  20: [{ f: 2137, s: (f) => dolly(SG(-3.4, 1.6, 13.6), SG(2.6, 1.1, 13), pushK(f, 2137, 0.0022), { fov: 32 }) }],
  // 21: the morning of the twenty sixth: the Hesperus raising steam in calmer water
  21: [{ f: 2242, s: (f) => dolly([2440, 3, 122], [2500, 8, 72], pushK(f, 2242, 0.0014), { fov: 30 }) }],
  // 22: on deck as she steams out: Captain Harvie; cut to Moore at the rail
  22: [
    { f: 2380, s: (f) => ({ pos: H(22, f, 15.5, 5.0, 6.2), look: H(22, f, 9, 4.55, 2.6), fov: 30 }) },
    { f: 2450, cut: true, s: (f) => ({ pos: H(22, f, 9.0, 4.9, 6.8), look: H(22, f, 5.5, 4.6, 3.0), fov: 30 }) },
  ],
  // 23: around midday: over the bow, the island rising from the grey water ahead
  23: [{ f: 2500, s: (f) => dolly(H(23, f, -8, 9, 0.5), [-20, 40, 10], pushK(f, 2500, 0.0004), { fov: 14 }) }],
  // 24: Harvie close, his face changing; cut to the long lens on the silent island
  24: [
    { f: 2628, s: (f) => ({ pos: H(24, f, 12.6, 4.95, 5.6), look: H(24, f, 9, 4.6, 2.6), fov: 30 }) },
    { f: 2705, cut: true, s: (f) => dolly(H(24, f, 14, 6, 0), [130, 44, 18], pushK(f, 2705, 0.0012), { fov: 7 }) },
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
  { f: 182, cInf: 10, focus: () => R(3.45, 1.4, 1.25) },       // the keeper at the desk
  { f: 260, cInf: 12, focus: () => R(3.45, 0.8, 1.65) },       // the slate
  { f: 305, cInf: 8, focus: () => R(0.05, 1.4, -0.6) },        // the logbook
  { f: 399, cInf: 12, focus: () => R(0.05, 1.5, -0.6) },
  { f: 472, cInf: 9, focus: () => R(LX - 1.0, 1.6, 0.6) },     // the lens
  { f: 585, cInf: 11, focus: () => R(LX + 1.0, 1.5, 1.0) },    // the oil
  { f: 637, cInf: 0 },                                         // the station, the night sea, the ship
  { f: 980, cInf: 8, focus: (f) => A(f, 40, 6.6, -2.2) },    // the lookout
  { f: 1102, cInf: 0 },                                        // the dark rock
  { f: 1303, cInf: 9, focus: (f) => A(f, 38.6, 6.5, -1.6) },    // the mate and the log
  { f: 1401, cInf: 0 },                                        // the ship sails on, the islands by day
  { f: 1578, cInf: 6, focus: () => SG(3.0, 1.5, 0.2) },        // Moore at his door
  { f: 1640, cInf: 11, focus: () => SG(3.0, 1.5, 0.2) },
  { f: 1700, cInf: 0 },                                        // the harbour, the waves, the ship
  { f: 1991, cInf: 7, focus: () => SG(3.0, 1.5, 0.2) },        // Moore waiting
  { f: 2057, cInf: 12, focus: () => SG(3.0, 1.55, 0.2) },
  { f: 2094, cInf: 0 },                                        // Christmas
  { f: 2141, cInf: 9, focus: () => SG(2.6, 1.2, 13) },         // the families
  { f: 2242, cInf: 0 },                                        // the ship in the morning
  { f: 2380, cInf: 9, focus: (f) => H(22, f, 9, 4.55, 2.6) },  // Harvie
  { f: 2450, cInf: 10, focus: (f) => H(22, f, 5.5, 4.6, 3.0) },// Moore
  { f: 2505, cInf: 0 },                                        // the island ahead
  { f: 2628, cInf: 11, focus: (f) => H(24, f, 9, 4.6, 2.6) },  // Harvie close
  { f: 2705, cInf: 0 },                                        // the silent island
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
