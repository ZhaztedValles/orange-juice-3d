// Chapter 3 "The Night the Light Went Out": the timeline. Saturday 15 December 1900: the morning on Eilean Mor, the
// weather chalked onto the slate, the logbook, the lamp cleaned and filled, the last sight of the three keepers; that
// night the Archtor passes the dark light and logs it; Joseph Moore waits at Breasclete while storms keep the Hesperus
// in harbour past Christmas; on 26 December Captain Harvie sails, and the rock rises out of the grey water. Shots keyed
// to words.json (frame = word start x 30, reactions 0-3 frames early); camera grammar as the worked example:
// smootherstep glides, hard cuts on big reframes, every hold creeps (pushK).
import { clamp01, smooth, easeOut } from "../../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2780;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- places ----------------
/** Eilean Mor at the origin (shared island.ts frame: sea y = 0, the tower on the y axis, compound ground TOP) */
export const TOP = 62;
export const GALLERY: V3 = [0, TOP + 23.3, 0];
export const FLAGSTAFF: V3 = [-11, TOP, 11];
/** the lighthouse rooms (shared rooms.ts) far away, the Lewis shore 2.6 km east */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
export const LEWIS_X = 2600;
/** Lewis ground: a shore rising east from the waterline at x ~ 2578 (gentle hills); the same shore as chapters 1-2 */
export const lewisH = (x: number, z: number) => {
  const d = x - 2578 + 6 * Math.sin(z * 0.011 + 0.7);
  return Math.max(-3, Math.min(34, d * 0.13 + (d > 40 ? (d - 40) * 0.06 : 0))) + 0.7 * Math.sin(z * 0.03) * clamp01(d / 30);
};
/** the Breasclete shore station: a row of keepers' cottages by the water (doors toward -x, the sea) */
export const SHORE: V3 = [2600, lewisH(2600, 120), 120];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
/** a point on Lewis dy above the ground (or the water), by offset from the shore station */
export const SG = (dx: number, dy: number, dz: number): V3 => { const x = SHORE[0] + dx, z = SHORE[2] + dz; return [x, Math.max(0, lewisH(x, z)) + dy, z]; };

// ---------------- shots ----------------
export type Light = "day" | "golden";
/** ocean: the open Atlantic (the sea only, no island in view) */
export type SetName = "island" | "rooms" | "lewis" | "ocean";
/** night: the moonlit blue look of the Archtor's passage; storm: the low grey days the Hesperus stays in harbour */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; night?: boolean; storm?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 100, light: "day", set: "island" },                    // Saturday 15 December: the rock at dawn (title card)
  { id: 2, a: 100, b: 183, light: "day", set: "island" },                  // a morning like any other: the keepers outside
  { id: 3, a: 183, b: 303, light: "day", set: "rooms" },                   // nine o'clock: the readings chalked on the slate
  { id: 4, a: 303, b: 471, light: "day", set: "rooms" },                   // the slate and the big logbook
  { id: 5, a: 471, b: 636, light: "day", set: "rooms" },                   // the lamp cleaned, the oil fountain filled
  { id: 6, a: 636, b: 736, light: "golden", set: "island" },               // the last notes: the three keepers at the gate
  { id: 7, a: 736, b: 857, light: "day", set: "ocean", night: true },      // that night: the Archtor heading east
  { id: 8, a: 857, b: 979, light: "day", set: "ocean", night: true },      // from Philadelphia, bound for Leith
  { id: 9, a: 979, b: 1101, light: "day", set: "ocean", night: true },     // poor weather, a sharp lookout
  { id: 10, a: 1101, b: 1185, light: "day", set: "island", night: true },  // near midnight: passing the Flannan Isles
  { id: 11, a: 1185, b: 1301, light: "day", set: "island", night: true },  // the light should be flashing; instead nothing
  { id: 12, a: 1301, b: 1399, light: "day", set: "island", night: true },  // the crew note it in the log
  { id: 13, a: 1399, b: 1469, light: "day", set: "island", night: true },  // the Archtor sails on
  { id: 14, a: 1469, b: 1579, light: "day", set: "island" },               // three days later: no boat sets out
  { id: 15, a: 1579, b: 1698, light: "day", set: "lewis" },                // Breasclete: Moore packing his bag
  { id: 16, a: 1698, b: 1849, light: "day", set: "lewis" },                // the Hesperus at her pier, due on the twentieth
  { id: 17, a: 1849, b: 1989, light: "day", set: "lewis", storm: true },   // the sea has other plans: storm in the harbour
  { id: 18, a: 1989, b: 2091, light: "day", set: "lewis", storm: true },   // the twentieth, the twenty first, the twenty second
  { id: 19, a: 2091, b: 2139, light: "golden", set: "lewis" },             // Christmas comes and goes
  { id: 20, a: 2139, b: 2240, light: "day", set: "lewis", storm: true },   // the families wait for news
  { id: 21, a: 2240, b: 2380, light: "day", set: "lewis" },                // 26 December: the weather eases, she sails
  { id: 22, a: 2380, b: 2506, light: "day", set: "island" },               // Captain Harvie, Joseph Moore on board
  { id: 23, a: 2506, b: 2626, light: "day", set: "island" },               // midday: the rock rises out of the grey water
  { id: 24, a: 2626, b: TOTAL, light: "day", set: "island" },              // the captain sees something is wrong
];
/** crossfades at the time and place jumps (dusk, night, the next days, the storm, Christmas, the sailing) */
export const XFADE: Record<number, number> = { 6: 10, 7: 12, 14: 12, 15: 8, 17: 8, 19: 8, 20: 8, 21: 12 };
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
/** the light goes out on "Instead" (1253): before it, the light as it should have been (lit, beams sweeping) */
export const DARK_AT = 1251;
/** the Archtor steaming east (bow +x), 640 m south of the rock at midnight */
export const archAt = (f: number): V3 => [-90 + 5.5 * ((f - 1140) / FPS), 0, 640];
/** a point on the Archtor in her own frame (bow +x, port -z; bridge top y 10.3) */
export const archPt = (f: number, lx: number, ly: number, lz: number): V3 => { const a = archAt(f); return [a[0] + lx, ly, a[2] + lz]; };
export const ARCH_BRIDGE = 10.3;
/** the Hesperus at her pier on Lewis, bow toward the sea (-x) */
export const HES_PIER: V3 = [2548, 0, 85];
/** 26 December: she casts off (2300) and steams out */
export const hesLeave = (f: number): V3 => { const u = Math.max(0, f - 2290) / FPS; return [HES_PIER[0] - 0.9 * u * u / (1 + 0.25 * u), 0, HES_PIER[2] - 0.6 * u]; };
/** at sea, heading west for the rock (bow -x) */
export const hesSea = (f: number): V3 => [1150 - 2.6 * ((f - 2380) / FPS), 0, 92];
/** a point on the Hesperus at sea in her own frame (bow +x, starboard +z, deck y 3.2); she heads -x */
export const hesPt = (f: number, lx: number, ly: number, lz: number): V3 => { const h = hesSea(f); return [h[0] - lx, ly, h[2] - lz]; };
/** the same on the Hesperus at her pier */
export const pierPt = (lx: number, ly: number, lz: number): V3 => [HES_PIER[0] - lx, ly, HES_PIER[2] - lz];
/** the ship's slow roll and heave (rough = the storm days) */
export const heave = (t: number, rough = false) => (rough ? 0.35 : 0.12) * Math.sin(t * (rough ? 1.3 : 0.9));
/** Harvie's face changes on "something" (2694), behind a blink */
export const WORRY = 2692;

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
/** orbit around the island centre: angle a (radians from +x toward +z), radius r, height y */
const orb = (a: number, r: number, y: number): V3 => [-30 + r * Math.cos(a), y, 10 + r * Math.sin(a)];

const CAMS: Record<number, Key[]> = {
  // 1: dawn on the grey sea: the rock and its tower far off, the slowest push (title card)
  1: [{ f: 0, s: (f) => dolly([900, 40, 620], [-20, 52, 10], pushK(f, 0, 0.0009), { fov: 20 }) }],
  // 2: inside the compound: the keepers outside the house in the morning
  2: [{ f: 100, s: (f) => dolly([1.0, TOP + 2.1, 17.0], [6.6, TOP + 1.3, 6.8], pushK(f, 100, 0.0018), { fov: 34 }) }],
  // 3: the kitchen: the clock at nine, Marshall at the desk; cut close on the slate
  3: [
    { f: 183, s: (f) => dolly(R(-1.7, 1.75, 5.0), R(1.4, 1.35, 0.2), pushK(f, 183, 0.0016), { fov: 36 }) },
    { f: 262, cut: true, s: (f) => dolly(R(3.0, 1.6, 4.4), R(3.45, 1.1, 1.6), pushK(f, 262, 0.0025), { fov: 30 }) },
  ],
  // 4: Ducat at the table with the big logbook, Marshall at the desk behind; cut close on Ducat writing
  4: [
    { f: 303, s: (f) => dolly(R(0.9, 1.65, 5.0), R(1.2, 1.2, -0.2), pushK(f, 303, 0.0016), { fov: 34 }) },
    { f: 446, cut: true, s: (f) => dolly(R(0.4, 1.6, 2.4), R(0.05, 1.42, -0.55), pushK(f, 446, 0.0025), { fov: 30 }) },
  ],
  // 5: the lamp room: McArthur polishing the lens; cut to Ducat filling the oil fountain
  5: [
    { f: 471, s: (f) => dolly(R(LX - 0.4, 1.8, 4.6), R(LX - 0.4, 1.6, 0), pushK(f, 471, 0.002), { fov: 32 }) },
    { f: 585, cut: true, s: (f) => dolly(R(LX + 2.2, 1.6, 3.6), R(LX + 0.7, 1.3, 0.8), pushK(f, 585, 0.0025), { fov: 30 }) },
  ],
  // 6: dusk: the three keepers at the gate, the camera slowly drawing away
  6: [{ f: 631, s: (f) => dolly([1.4, TOP + 1.75, 24.5], [0, TOP + 1.5, 18.8], 1 / pushK(f, 631, 0.0022), { fov: 30 }) }],
  // 7: night, the open Atlantic: the Archtor crosses the frame low on the water
  7: [{ f: 730, s: (f) => { const a = archAt(f); return { pos: [a[0] + 120, 9, a[2] + 170], look: [a[0] - 10, 12, a[2]], fov: 28 }; } }],
  // 8: alongside her lit portholes, travelling with her
  8: [{ f: 857, s: (f) => { const a = archAt(f), k = (f - 857) / 122; return { pos: [a[0] + 26 - 14 * k, 9, a[2] + 46], look: [a[0] - 6 - 10 * k, 9.5, a[2]], fov: 34 }; } }],
  // 9: on the bridge: the lookout and the officer peering ahead into the rain
  9: [{ f: 979, s: (f) => { const k = pushK(f, 979, 0.002); return dolly(archPt(f, 12.2, 11.9, 3.2), archPt(f, 7.8, 11.4, -0.1), k, { fov: 32 }); } }],
  // 10: near midnight: the steamer passes, the dark rock beyond her
  10: [{ f: 1101, s: (f) => { const a = archAt(1101); return dolly([a[0] + 70, 26, 1010], [a[0] - 40, 30, 300], pushK(f, 1101, 0.0012), { fov: 30 }); } }],
  // 11: from her bridge across the water to the rock: the light as it should be; cut tighter: nothing
  11: [
    { f: 1181, s: (f) => dolly(archPt(1185, 4, 13, -8), [-6, 72, 0], pushK(f, 1181, 0.0006), { fov: 13 }) },
    { f: DARK_AT, cut: true, s: (f) => dolly(archPt(1185, 4, 13, -8), [-4, 74, 0], pushK(f, DARK_AT, 0.0006), { fov: 10 }) },
  ],
  // 12: the officer writes it in the ship's log by his lantern
  12: [{ f: 1301, s: (f) => dolly(archPt(f, 10.5, 11.7, -3.4), archPt(f, 6.5, 11.3, -1.5), pushK(f, 1301, 0.0022), { fov: 30 }) }],
  // 13: the Archtor sails on, away into the dark
  13: [{ f: 1399, s: (f) => { const a = archAt(1399); return dolly([a[0] - 150, 22, 760], [a[0] + 30, 10, 640], pushK(f, 1399, 0.001), { fov: 30 }); } }],
  // 14: three days later: the rock by day, the empty sea, a slow arc
  14: [{ f: 1463, s: (f) => { const a = 0.35 + 0.0007 * (f - 1463); return { pos: orb(a, 900, 60), look: [-20, 44, 10], fov: 22 }; } }],
  // 15: Breasclete: Moore at his cottage door packing his bag; cut closer
  15: [
    { f: 1575, s: (f) => dolly(SG(-9, 2.2, 7), SG(2.4, 1.4, -0.4), pushK(f, 1575, 0.0016), { fov: 32 }) },
    { f: 1660, cut: true, s: (f) => dolly(SG(-2.6, 1.8, 3.4), SG(3.2, 1.3, 0.4), pushK(f, 1660, 0.0025), { fov: 30 }) },
  ],
  // 16: the Hesperus at her pier, from the water
  16: [{ f: 1698, s: (f) => dolly(SG(-120, 13, -95), pierPt(-4, 6, 0), pushK(f, 1698, 0.0012), { fov: 28 }) }],
  // 17: storm: the sea breaking over the pier; cut to Captain Harvie on his rolling deck
  17: [
    { f: 1845, s: (f) => dolly(SG(-8, 4.5, -14), SG(-34, 1.5, -29), pushK(f, 1845, 0.0015), { fov: 34 }) },
    { f: 1903, cut: true, s: (f) => dolly(pierPt(15, 5.6, 3.4), pierPt(9, 4.7, 1.2), pushK(f, 1903, 0.0022), { fov: 32 }) },
  ],
  // 18: the days pass: Moore at his door; cut to his profile; cut to him at the shore in the rain
  18: [
    { f: 1985, s: (f) => dolly(SG(-5.5, 1.9, 4.2), SG(3.0, 1.4, 0.2), pushK(f, 1985, 0.002), { fov: 30 }) },
    { f: 2028, cut: true, s: (f) => dolly(SG(0.6, 1.75, -3.6), SG(3.1, 1.55, 0.2), pushK(f, 2028, 0.0025), { fov: 30 }) },
    { f: 2058, cut: true, s: (f) => dolly(SG(-26, 1.9, 4.5), SG(-19.5, 1.5, 0), pushK(f, 2058, 0.002), { fov: 30 }) },
  ],
  // 19: Christmas dusk: the cottages, lamps in the windows
  19: [{ f: 2087, s: (f) => dolly(SG(-22, 4.0, 30), SG(3, 2.2, 13), pushK(f, 2087, 0.0018), { fov: 32 }) }],
  // 20: Mary Ducat and the children at the shore, looking west; cut past them to the far rock
  20: [
    { f: 2135, s: (f) => dolly(SG(-28, 1.8, 13.5), SG(-18.5, 1.2, 10.5), pushK(f, 2135, 0.002), { fov: 30 }) },
    { f: 2175, cut: true, s: (f) => dolly(SG(-15, 3.0, 11), [-40, 50, 10], pushK(f, 2175, 0.0005), { fov: 9 }) },
  ],
  // 21: 26 December, calm: the Hesperus casts off and steams out past the pier
  21: [{ f: 2234, s: (f) => dolly(SG(-8, 7, -62), SG(-62, 5, -32), pushK(f, 2234, 0.0012), { fov: 34 }) }],
  // 22: at sea: Captain Harvie and Joseph Moore on the fore deck; cut close on Moore
  22: [
    { f: 2380, s: (f) => dolly(hesPt(f, 16.5, 5.0, 0.6), hesPt(f, 9, 4.5, 0), pushK(f, 2380, 0.0018), { fov: 32 }) },
    { f: 2454, cut: true, s: (f) => dolly(hesPt(f, 12.4, 4.85, -2.0), hesPt(f, 9, 4.6, -1.2), pushK(f, 2454, 0.0025), { fov: 30 }) },
  ],
  // 23: behind the ship: Eilean Mor rises out of the grey water ahead
  23: [{ f: 2506, s: (f) => dolly(hesPt(f, -45, 13, 14), [-30, 40, 10], pushK(f, 2506, 0.0006), { fov: 20 }) }],
  // 24: close on Harvie; cut along his gaze to the rock: no flag, no light, nobody
  24: [
    { f: 2626, s: (f) => dolly(hesPt(f, 12.6, 4.9, 1.9), hesPt(f, 9, 4.6, 1.2), pushK(f, 2626, 0.0025), { fov: 30 }) },
    { f: 2708, cut: true, s: (f) => dolly(hesPt(2708, 12, 6, 1.2), [-6, 74, 6], pushK(f, 2708, 0.0006), { fov: 6 }) },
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
  { f: 100, cInf: 5, focus: () => [7.0, TOP + 1.4, 7.0] },     // the keepers by the house
  { f: 183, cInf: 7, focus: () => R(2.6, 1.3, 1.4) },          // the kitchen
  { f: 262, cInf: 11, focus: () => R(3.45, 1.2, 1.5) },        // the slate
  { f: 303, cInf: 8, focus: () => R(0.6, 1.4, -0.3) },         // the logbook
  { f: 446, cInf: 12, focus: () => R(0.05, 1.45, -0.55) },
  { f: 471, cInf: 10, focus: () => R(LX - 0.9, 1.6, 0.5) },    // the lamp room
  { f: 585, cInf: 12, focus: () => R(LX + 0.9, 1.4, 1.0) },
  { f: 636, cInf: 8, focus: () => [0, TOP + 1.5, 18.9] },      // the gate
  { f: 736, cInf: 0 },                                         // the night sea
  { f: 979, cInf: 6, focus: (f) => archPt(f, 8.6, 11.5, 1.0) }, // the lookout
  { f: 1101, cInf: 0 },                                        // the passing, the rock
  { f: 1301, cInf: 9, focus: (f) => archPt(f, 6.5, 11.3, -1.5) }, // the log
  { f: 1399, cInf: 0 },                                        // the ship, the rock by day
  { f: 1579, cInf: 6, focus: () => SG(3.0, 1.4, 0.2) },        // Moore at his door
  { f: 1698, cInf: 0 },                                        // the Hesperus, the storm
  { f: 1903, cInf: 8, focus: () => pierPt(9, 4.7, 1.2) },      // Harvie
  { f: 1989, cInf: 8, focus: () => SG(3.0, 1.45, 0.2) },       // Moore waiting
  { f: 2058, cInf: 6, focus: () => SG(-19.5, 1.5, 0) },
  { f: 2091, cInf: 0 },                                        // Christmas
  { f: 2139, cInf: 6, focus: () => SG(-18.5, 1.2, 10.5) },     // the family
  { f: 2175, cInf: 0 },                                        // the far rock, the sailing
  { f: 2380, cInf: 7, focus: (f) => hesPt(f, 9, 4.5, 0) },     // on deck
  { f: 2454, cInf: 10, focus: (f) => hesPt(f, 9, 4.6, -1.2) },
  { f: 2506, cInf: 0 },                                        // the rock ahead
  { f: 2626, cInf: 10, focus: (f) => hesPt(f, 9, 4.6, 1.2) },  // Harvie
  { f: 2708, cInf: 0 },                                        // the rock
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
