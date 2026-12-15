// Chapter 3 "The Night the Light Went Out": the timeline. Saturday 15 December 1900 on Eilean Mor: an ordinary
// morning, the nine o'clock readings chalked on the slate, the logbook, the lamp cleaned and filled in the afternoon,
// the last notes; that night the steamer Archtor passes the island and sees no light; three days later no boat sets
// out; at Breasclete Joseph Moore waits while the storm keeps the Hesperus in harbour, day after day, past Christmas;
// on the 26th she finally sails, and Eilean Mor rises ahead. Shots keyed to words.json (frame = word start x 30,
// reactions 0-3 frames early); camera grammar as the worked example: smootherstep glides, hard cuts on big reframes,
// every hold creeps (pushK).
import { clamp01, smooth, easeOut } from "../../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2780;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- places ----------------
/** Eilean Mor at the origin (shared island.ts frame: sea y = 0, the tower on the y axis, compound ground TOP) */
export const TOP = 62;
/** island spots (the pure numbers of eileanMor().spots) */
export const GATE: V3 = [0, TOP, 17];
export const DOOR_OUT: V3 = [8.2, TOP, 5.95];
export const GALLERY: V3 = [0, TOP + 23.3, 0];
export const EL: V3 = [211.6, 1.8, 26.66];          // east landing platform
export const EO: [number, number] = [0.967, 0.254]; // east landing outward normal
export const ET: [number, number] = [-0.254, 0.967]; // along the east cliff (south-going)
/** the lighthouse rooms (shared rooms.ts) far away; the Lewis shore 2.6 km east */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
export const LEWIS_X = 2600;
/** Lewis ground: a shore rising east from the waterline at x ~ 2578 (gentle hills) */
export const lewisH = (x: number, z: number) => {
  const d = x - 2578 + 6 * Math.sin(z * 0.011 + 0.7);
  return Math.max(-3, Math.min(34, d * 0.13 + (d > 40 ? (d - 40) * 0.06 : 0))) + 0.7 * Math.sin(z * 0.03) * clamp01(d / 30);
};
/** the Breasclete shore station: a row of keepers' cottages by the water (doors toward -x, the sea) */
export const SHORE: V3 = [2600, lewisH(2600, 120), 120];
/** the stone pier below the cottages: x 2564..2586, z 90..93.5, top y 0.9 */
export const PIER_TOP = 0.9;
/** the smaller Flannan Isles around Eilean Mor: [x, z, radius, height] */
export const ISLETS: [number, number, number, number][] = [
  [430, -520, 105, 38], [-640, -430, 80, 30], [-790, 430, 70, 26], [-1380, 60, 120, 34], [1150, -950, 60, 22], [-1150, -700, 55, 20],
];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
/** a point on Lewis dy above the ground (or the water), by offset from the shore station */
export const SG = (dx: number, dy: number, dz: number): V3 => { const x = SHORE[0] + dx, z = SHORE[2] + dz; return [x, Math.max(0, lewisH(x, z)) + dy, z]; };

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "island" | "rooms" | "lewis" | "ocean";
/** night: the dark, overcast night of 15 December (no moon); storm: the gale that kept the Hesperus in harbour */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; night?: boolean; storm?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 103, light: "day", set: "island" },                  // Saturday 15 December 1900: the rock (title card)
  { id: 2, a: 103, b: 186, light: "day", set: "island" },                // a morning like any other: the three keepers
  { id: 3, a: 186, b: 307, light: "day", set: "rooms" },                 // nine o'clock; the readings chalked on the slate
  { id: 4, a: 307, b: 474, light: "day", set: "rooms" },                 // the slate; Ducat copies into the logbook
  { id: 5, a: 474, b: 639, light: "golden", set: "rooms" },              // later: the lamp cleaned, the oil fountain filled
  { id: 6, a: 639, b: 739, light: "golden", set: "rooms" },              // the last notes
  { id: 7, a: 739, b: 860, light: "day", set: "ocean", night: true },    // that night: the Archtor heading east
  { id: 8, a: 860, b: 982, light: "day", set: "ocean", night: true },    // from Philadelphia, bound for Leith
  { id: 9, a: 982, b: 1104, light: "day", set: "ocean", night: true },   // poor weather; the lookout on the bow
  { id: 10, a: 1104, b: 1187, light: "day", set: "island", night: true }, // near midnight: passing the Flannan Isles
  { id: 11, a: 1187, b: 1253, light: "day", set: "island", night: true }, // the light should be flashing
  { id: 12, a: 1253, b: 1303, light: "day", set: "island", night: true }, // instead, nothing
  { id: 13, a: 1303, b: 1401, light: "day", set: "island", night: true }, // the officer notes it in the ship's log
  { id: 14, a: 1401, b: 1471, light: "day", set: "island", night: true }, // the Archtor sails on
  { id: 15, a: 1471, b: 1581, light: "day", set: "island" },              // three days later; no boat sets out
  { id: 16, a: 1581, b: 1700, light: "day", set: "lewis" },              // Breasclete: Moore packing his bag
  { id: 17, a: 1700, b: 1851, light: "day", set: "lewis" },              // the Hesperus due on the twentieth; the rock
  { id: 18, a: 1851, b: 1905, light: "day", set: "lewis", storm: true }, // the sea has other plans
  { id: 19, a: 1905, b: 1991, light: "day", set: "lewis", storm: true }, // the Hesperus kept in harbour
  { id: 20, a: 1991, b: 2094, light: "day", set: "lewis", storm: true }, // the twentieth, the twenty first, the twenty second
  { id: 21, a: 2094, b: 2242, light: "golden", set: "lewis" },           // Christmas; the families wait for news
  { id: 22, a: 2242, b: 2382, light: "day", set: "lewis" },              // the 26th: the weather eases, she sails
  { id: 23, a: 2382, b: 2508, light: "day", set: "island" },             // Harvie takes her out, Moore on board
  { id: 24, a: 2508, b: 2628, light: "day", set: "island" },             // Eilean Mor rises out of the grey water
  { id: 25, a: 2628, b: TOTAL, light: "day", set: "island" },            // the captain sees that something is wrong
];
/** crossfades at the time jumps (day to night, the imagined light going out, night to day, the storm easing) */
export const XFADE: Record<number, number> = { 7: 14, 12: 12, 15: 12, 22: 10 };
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
/** the Archtor at night, steaming east (bow +x) about 700 m south of Eilean Mor; abeam of the tower at frame 1140 */
export const archAt = (f: number): V3 => [5.5 * ((f - 1140) / FPS), 0, 700];
/** the Archtor by day, three days on, far out on the open sea (shot 15) */
export const archDayAt = (f: number): V3 => [-1500 + 5.5 * ((f - 1471) / FPS), 0, -1500];
/** a point on the Archtor in her own frame (bow +x, starboard +z, deck y 5.5, bridge roof y 10.3) */
export const archPt = (f: number, lx: number, ly: number, lz: number): V3 => { const p = archAt(f); return [p[0] + lx, ly, p[2] + lz]; };
/** the Hesperus moored at the Breasclete pier, bow -x toward the open sea (shots 17-21) */
export const HARB: V3 = [2540, 0, 99];
/** the 26th: she casts off and steams out (shot 22) */
export const hesLeaveAt = (f: number): V3 => [HARB[0] - 10 * smooth((f - 2262) / 120) - 3.2 * Math.max(0, (f - 2382) / FPS), 0, HARB[2]];
/** at sea, heading west for the island (shot 23), then closing on it (shots 24-25); bow -x */
export const hesSeaAt = (f: number): V3 => f < 2508 ? [1500 - 4.5 * ((f - 2382) / FPS), 0, 92] : [720 - 4.5 * ((f - 2508) / FPS), 0, 92];
/** a point on the Hesperus (bow -x in the world: her local +x is world -x, local +z is world -z; deck y 3.2) */
export const hesPt = (o: V3, lx: number, ly: number, lz: number): V3 => [o[0] - lx, ly, o[2] - lz];
/** Marshall walking across the compound in the morning (shot 2) */
export const marshallAt = (f: number): V3 => [5.5 - 1.1 * ((f - 103) / FPS), TOP, 9.5];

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
const R = (x: number, y: number, z: number) => at(ROOMS, x, y, z);
const A = archPt;

const CAMS: Record<number, Key[]> = {
  // 1: the rock from the sea on a grey Saturday morning (title card): calm, the slowest creep
  1: [{ f: 0, s: (f) => dolly([540, 64, 760], [-30, 52, 18], pushK(f, 0, 0.0011), { fov: 20 }) }],
  // 2: inside the compound: Ducat at the house door, Marshall crossing toward the tower, McArthur by the gate
  2: [{ f: 99, s: (f) => dolly([-6.5, TOP + 1.9, 15.2], [4.2, TOP + 1.55, 7.6], pushK(f, 99, 0.0018), { fov: 36 }) }],
  // 3: nine o'clock on the kitchen clock; cut to Marshall chalking the readings onto the slate
  3: [
    { f: 186, s: (f) => dolly(R(-0.45, 2.02, -1.55), R(-0.6, 2.12, -2.9), pushK(f, 186, 0.003), { fov: 30 }) },
    { f: 216, cut: true, s: (f) => dolly(R(2.2, 1.65, 4.6), R(3.45, 1.2, 1.4), pushK(f, 216, 0.0022), { fov: 30 }) },
  ],
  // 4: close on the slate on the desk; cut to Ducat copying the notes neatly into the logbook
  4: [
    { f: 307, s: (f) => dolly(R(3.0, 1.45, 3.05), R(3.45, 0.82, 1.9), pushK(f, 307, 0.0022), { fov: 30 }) },
    { f: 390, cut: true, s: (f) => dolly(R(2.5, 1.62, 4.3), R(3.45, 1.3, 1.25), pushK(f, 390, 0.0024), { fov: 30 }) },
  ],
  // 5: the lamp room in the afternoon: McArthur polishing the lens, Ducat beside him; cut close on the lens and burner
  5: [
    { f: 474, s: (f) => dolly(R(LX + 0.8, 1.9, 4.8), R(LX - 0.3, 1.7, 0), pushK(f, 474, 0.0016), { fov: 32 }) },
    { f: 585, cut: true, s: (f) => dolly(R(LX + 0.35, 1.85, 2.3), R(LX, 1.7, 0), pushK(f, 585, 0.0022), { fov: 30 }) },
  ],
  // 6: the last notes: the empty kitchen, the slate on the desk, a slow push
  6: [{ f: 639, s: (f) => dolly(R(1.4, 1.75, 5.4), R(3.3, 0.95, 1.9), pushK(f, 639, 0.0026), { fov: 30 }) }],
  // 7: that night, far out in the Atlantic: the steamer's lights crossing the dark sea, tracked from afar
  7: [{ f: 732, s: (f) => { const p = archAt(f); return dolly([p[0] + 150, 18, p[2] + 210], [p[0] - 10, 9, p[2]], pushK(f, 732, 0.0009), { fov: 28 }); } }],
  // 8: high off her stern quarter: the smoke from the funnel streaming back
  8: [{ f: 860, s: (f) => dolly(A(f, -78, 26, 46), A(f, 8, 9, 0), pushK(f, 860, 0.0012), { fov: 30 }) }],
  // 9: the lookout on the bow, staring into the dark; cut round to his face
  9: [
    { f: 982, s: (f) => dolly(A(f, 30, 7.4, 4.6), A(f, 39, 6.7, -0.4), pushK(f, 982, 0.0016), { fov: 32 }) },
    { f: 1042, cut: true, s: (f) => dolly(A(f, 44.2, 7.0, 1.4), A(f, 38, 6.6, 0), pushK(f, 1042, 0.002), { fov: 30 }) },
  ],
  // 10: near midnight: over the ship toward the dark island in the north
  10: [{ f: 1104, s: (f) => { const p = archAt(f); return dolly([p[0] - 70, 34, p[2] + 230], [-20, 44, 180], pushK(f, 1104, 0.0011), { fov: 34 }); } }],
  // 11-12: the same view of the tower from the sea: the light as it should be, then the dark lantern
  11: [{ f: 1187, s: (f) => dolly([70, 16, 640], [0, 74, 0], pushK(f, 1187, 0.0012), { fov: 22 }) }],
  12: [{ f: 1247, s: (f) => dolly([70, 16, 640], [0, 74, 0], pushK(f, 1187, 0.0012), { fov: 22 }) }],
  // 13: on the bridge: the officer writes it in the log, the lookout points at the dark island behind them
  13: [{ f: 1303, s: (f) => dolly(A(f, 5.6, 12.3, 6.4), A(f, 4.6, 11.4, -1.4), pushK(f, 1303, 0.0018), { fov: 30 }) }],
  // 14: the Archtor sails on: her stern lights draw away east past the dark rock
  14: [{ f: 1401, s: (f) => { const p = archAt(f); return dolly([-160, 22, 790], [p[0] + 20, 8, p[2]], pushK(f, 1401, 0.0008), { fov: 30 }); } }],
  // 15: three days later, by day: the Archtor far away on the open sea; cut to the island alone, no boat coming
  15: [
    { f: 1465, s: (f) => { const p = archDayAt(f); return dolly([p[0] + 120, 14, p[2] + 160], [p[0] - 10, 8, p[2]], pushK(f, 1465, 0.001), { fov: 28 }); } },
    { f: 1520, cut: true, s: (f) => dolly([760, 22, 520], [-30, 40, 10], pushK(f, 1520, 0.0012), { fov: 22 }) },
  ],
  // 16: Breasclete: Moore at his cottage door with his kit bag
  16: [{ f: 1581, s: (f) => dolly(SG(-5.6, 1.8, 3.6), SG(2.6, 1.2, 0), pushK(f, 1581, 0.0018), { fov: 30 }) }],
  // 17: the Hesperus at the pier below the cottages; cut to the far rock on the western horizon
  17: [
    { f: 1700, s: (f) => dolly([2604, 13, 150], [2545, 4, 97], pushK(f, 1700, 0.0014), { fov: 32 }) },
    { f: 1809, cut: true, s: (f) => dolly(SG(-21, 3.2, 0.5), [-40, 50, 10], pushK(f, 1809, 0.0006), { fov: 8 }) },
  ],
  // 18: the gale: waves bursting over the end of the pier
  18: [{ f: 1851, s: (f) => dolly([2591, 3.2, 108], [2566, 1.6, 90], pushK(f, 1851, 0.002), { fov: 34 }) }],
  // 19: the Hesperus straining at her ropes in the harbour, spray over her bow
  19: [{ f: 1905, s: (f) => dolly([2520, 7, 160], [2540, 5, 99], pushK(f, 1905, 0.0016), { fov: 30 }) }],
  // 20: the days pass: Moore at his door; on the pier; at the shore (a cut on each day)
  20: [
    { f: 1991, s: (f) => dolly(SG(-6, 1.8, 3.2), SG(3, 1.3, 0.2), pushK(f, 1991, 0.002), { fov: 30 }) },
    { f: 2028, cut: true, s: (f) => dolly([2589, 2.9, 95.2], [2566, 2.0, 89.5], pushK(f, 2028, 0.0018), { fov: 32 }) },
    { f: 2055, cut: true, s: (f) => dolly(SG(-14.5, 1.9, 3.5), SG(-24, 1.4, -0.5), pushK(f, 2055, 0.0018), { fov: 30 }) },
  ],
  // 21: Christmas: lamplit windows at dusk; cut to the families on the shore, looking west for news
  21: [
    { f: 2094, s: (f) => dolly(SG(-34, 7, 40), SG(4, 2.6, 2), pushK(f, 2094, 0.0016), { fov: 34 }) },
    { f: 2139, cut: true, s: (f) => dolly(SG(-11, 2.3, 9.5), SG(-22, 1.3, 0.5), pushK(f, 2139, 0.0016), { fov: 32 }) },
  ],
  // 22: the 26th: the weather eases, the Hesperus casts off and steams out
  22: [{ f: 2237, s: (f) => dolly([2600, 19, 205], [2528, 5, 99], pushK(f, 2237, 0.0012), { fov: 30 }) }],
  // 23: at sea, on deck: Captain Harvie at the rail before the bridge, Joseph Moore beside him
  23: [
    { f: 2382, s: (f) => { const o = hesSeaAt(f); return dolly(hesPt(o, 15.5, 5.2, 4.2), hesPt(o, 8.6, 4.55, 0.4), pushK(f, 2382, 0.0016), { fov: 30 }); } },
    { f: 2450, dur: 36, s: (f) => { const o = hesSeaAt(f); return dolly(hesPt(o, 13.5, 5.0, 2.2), hesPt(o, 8.6, 4.6, -0.6), pushK(f, 2450, 0.0016), { fov: 30 }); } },
  ],
  // 24: over the bow: Eilean Mor rising out of the grey water ahead
  24: [{ f: 2508, s: (f) => { const o = hesSeaAt(f); return { pos: hesPt(o, 17, 5.0 + 0.004 * (f - 2508), 3.4), look: [-20, 40, 10], fov: 26 }; } }],
  // 25: close on Harvie; cut to the empty east landing through his glass, tilting up to the dark tower
  25: [
    { f: 2628, s: (f) => { const o = hesSeaAt(f); return dolly(hesPt(o, 11.6, 4.95, 1.9), hesPt(o, 8.6, 4.75, 1.2), pushK(f, 2628, 0.002), { fov: 30 }); } },
    { f: 2692, cut: true, s: (f) => { const o = hesSeaAt(f); return { pos: hesPt(o, 32, 7, 0), look: [EL[0], EL[1] + 4, EL[2]], fov: 5.5 }; } },
    { f: 2722, dur: 50, s: (f) => { const o = hesSeaAt(f); return { pos: hesPt(o, 32, 7, 0), look: [40, 78, 6], fov: 8 }; } },
  ],
};

/** every in-shot cut frame (for shots.json) */
export const CUT_FRAMES = Object.values(CAMS).flatMap((ks) => ks.filter((k) => k.cut).map((k) => k.f));
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);

// ---------------- lens ----------------
/** thin-lens DOF per beat: cInf px at 1080 for infinity (0 = sharp); focus = world point (else the look point) */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },                                             // the rock
  { f: 103, cInf: 5, focus: (f) => [marshallAt(f)[0], TOP + 1.4, 9.5] }, // the compound
  { f: 186, cInf: 12, focus: () => R(-0.6, 2.12, -2.9) },        // the clock
  { f: 216, cInf: 9, focus: () => R(3.45, 1.25, 1.4) },          // Marshall at the desk
  { f: 307, cInf: 11, focus: () => R(3.45, 0.82, 1.9) },         // the slate
  { f: 390, cInf: 9, focus: () => R(3.45, 1.3, 1.25) },          // Ducat and the logbook
  { f: 474, cInf: 8, focus: () => R(LX - 0.6, 1.6, 0.8) },       // the lamp room
  { f: 585, cInf: 11, focus: () => R(LX, 1.7, 0.4) },            // the lens
  { f: 639, cInf: 8, focus: () => R(3.35, 0.9, 1.9) },           // the slate on the empty desk
  { f: 739, cInf: 0 },                                           // the night sea
  { f: 982, cInf: 6, focus: (f) => A(f, 39, 6.6, 0) },           // the lookout
  { f: 1104, cInf: 0 },                                          // the ship and the island
  { f: 1303, cInf: 7, focus: (f) => A(f, 4.6, 11.4, -1.2) },     // the bridge
  { f: 1401, cInf: 0 },                                          // the sea, the island
  { f: 1581, cInf: 7, focus: () => SG(3, 1.3, 0) },              // Moore at his door
  { f: 1700, cInf: 0 },                                          // the harbour, the far rock, the gale
  { f: 1991, cInf: 7, focus: () => SG(3, 1.3, 0.2) },            // Moore at his door
  { f: 2028, cInf: 6, focus: () => [2568, 2.0, 91.7] },          // Moore on the pier
  { f: 2055, cInf: 6, focus: () => SG(-19.5, 1.4, 0) },          // Moore on the shore
  { f: 2094, cInf: 0 },                                          // the cottages
  { f: 2139, cInf: 6, focus: () => SG(-19.5, 1.3, 1.5) },        // the families
  { f: 2242, cInf: 0 },                                          // the harbour
  { f: 2382, cInf: 8, focus: (f) => hesPt(hesSeaAt(f), 8.6, 4.6, 0) }, // Harvie and Moore on deck
  { f: 2508, cInf: 0 },                                          // the island ahead
  { f: 2628, cInf: 9, focus: (f) => hesPt(hesSeaAt(f), 8.6, 4.75, 1.2) }, // Harvie close
  { f: 2692, cInf: 0 },                                          // the landing, the tower
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
