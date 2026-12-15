// Chapter 3 "The Night the Light Went Out": the timeline. Saturday 15 December 1900 on Eilean Mor (the morning, the
// slate, the logbook, the lamp cleaned and filled), the Archtor passing the dark island near midnight, her log, Leith,
// the shore station at Breasclete, the storm that keeps the Hesperus in harbour, Christmas, the families waiting, and
// the relief voyage of 26 December. Shots keyed to words.json (frame = word start x 30, reactions 0-3 frames early);
// camera grammar as the worked example: smootherstep glides, hard cuts on big reframes, every hold creeps (pushK).
import { clamp01, smooth, easeOut } from "../../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2780;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- places ----------------
/** Eilean Mor at the origin (shared island.ts frame: sea y = 0, the tower on the y axis, compound ground TOP) */
export const TOP = 62;
export const DOOR_OUT: V3 = [8.2, TOP, 5.95];
export const FLAGSTAFF: V3 = [-11, TOP, 11];
/** the lighthouse rooms (shared rooms.ts) far away; Leith harbour far to the north; the Lewis shore 2.6 km east */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
export const LEITH: V3 = [1500, 0, -3600]; // the quay face runs along x at this z; the town lies to -z
export const LEWIS_X = 2600;
/** Lewis ground: a shore rising east from the waterline at x ~ 2578 (gentle hills); the same ground as chapter 2 */
export const lewisH = (x: number, z: number) => {
  const d = x - 2578 + 6 * Math.sin(z * 0.011 + 0.7);
  return Math.max(-3, Math.min(34, d * 0.13 + (d > 40 ? (d - 40) * 0.06 : 0))) + 0.7 * Math.sin(z * 0.03) * clamp01(d / 30);
};
/** the waterline of Lewis at z */
export const shoreX = (z: number) => 2578 - 6 * Math.sin(z * 0.011 + 0.7);
/** the Breasclete shore station (a row of keepers' cottages by the water, built in places.ts as in chapter 2) */
export const SHORE: V3 = [2600, lewisH(2600, 120), 120];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
/** a point on Lewis dy above the ground (or the water), by offset from the shore station */
export const SG = (dx: number, dy: number, dz: number): V3 => { const x = SHORE[0] + dx, z = SHORE[2] + dz; return [x, Math.max(0, lewisH(x, z)) + dy, z]; };
/** the Hesperus moored at the Breasclete pier (bow -x, the pier on her starboard side) */
export const HES_PIER: V3 = [2540, 0, 84];

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "island" | "rooms" | "lewis" | "leith";
/** look: night = the moonlit blue (the Archtor's night, Christmas night); storm = the grey gale over Lewis. The grade
 *  still follows `light`. */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; look?: "night" | "storm" };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 100, light: "day", set: "island" },                    // Saturday 15 December: the rock (title card)
  { id: 2, a: 100, b: 184, light: "day", set: "island" },                  // the morning like any other: the compound
  { id: 3, a: 184, b: 305, light: "day", set: "rooms" },                   // nine o'clock: the readings on the slate
  { id: 4, a: 305, b: 472, light: "day", set: "rooms" },                   // the slate and the big logbook
  { id: 5, a: 472, b: 637, light: "day", set: "rooms" },                   // the lamp cleaned, the oil fountain filled
  { id: 6, a: 637, b: 737, light: "day", set: "rooms" },                   // the last notes: the empty desk
  { id: 7, a: 737, b: 858, light: "day", set: "island", look: "night" },   // that night: the Archtor heading east
  { id: 8, a: 858, b: 980, light: "day", set: "island", look: "night" },   // from Philadelphia, bound for Leith
  { id: 9, a: 980, b: 1102, light: "day", set: "island", look: "night" },  // the lookouts at the bow
  { id: 10, a: 1102, b: 1185, light: "day", set: "island", look: "night" }, // near midnight: passing the Flannan Isles
  { id: 11, a: 1185, b: 1301, light: "day", set: "island", look: "night" }, // the light should be flashing; nothing
  { id: 12, a: 1301, b: 1399, light: "day", set: "island", look: "night" }, // the mate writes it in the log
  { id: 13, a: 1399, b: 1469, light: "day", set: "island", look: "night" }, // the Archtor sails on
  { id: 14, a: 1469, b: 1515, light: "day", set: "leith" },                // three days later: Leith
  { id: 15, a: 1515, b: 1579, light: "day", set: "island" },               // no boat sets out for the island
  { id: 16, a: 1579, b: 1698, light: "day", set: "lewis" },                // Breasclete: Moore packing his bag
  { id: 17, a: 1698, b: 1849, light: "day", set: "lewis" },                // the Hesperus at the pier; the far rock
  { id: 18, a: 1849, b: 1989, light: "day", set: "lewis", look: "storm" }, // the sea has other plans
  { id: 19, a: 1989, b: 2030, light: "day", set: "lewis", look: "storm" }, // the twentieth passes: Moore at his door
  { id: 20, a: 2030, b: 2060, light: "golden", set: "lewis", look: "storm" }, // the twenty first: the pier at dusk
  { id: 21, a: 2060, b: 2092, light: "day", set: "lewis", look: "storm" }, // the twenty second: Moore, close
  { id: 22, a: 2092, b: 2139, light: "day", set: "lewis", look: "night" }, // Christmas night: the lit windows
  { id: 23, a: 2139, b: 2240, light: "day", set: "lewis", look: "storm" }, // the families wait for news
  { id: 24, a: 2240, b: 2380, light: "day", set: "lewis" }, // 26 December: the weather eases
  { id: 25, a: 2380, b: 2506, light: "day", set: "island" }, // Harvie takes her out, Moore on board
  { id: 26, a: 2506, b: 2626, light: "day", set: "island" },               // midday: Eilean Mor rises ahead
  { id: 27, a: 2626, b: TOTAL, light: "day", set: "island" },              // the captain sees something is wrong
];
/** crossfades at the time and place jumps (into the night, to Leith, to Christmas night, to the morning of the 26th) */
export const XFADE: Record<number, number> = { 7: 10, 14: 10, 16: 8, 22: 8, 23: 8, 24: 10 };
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
/** the light that should be flashing (shot 11): lit until the cut on "Instead" */
export const DARK_CUT = 1251;
/** the Archtor (bow +x, heading east at about nine knots): far out on the ocean (shots 7-9), passing south of the
 *  island (10-12), sailing on (13), moored at Leith (14) */
export const archAt = (id: number, f: number): V3 => {
  const u = (f - 739) / FPS;
  if (id <= 9) return [-2500 + 4.5 * u, 0, 900];
  if (id <= 12) return [-300 + 4.5 * ((f - 1102) / FPS), 0, 560];
  if (id === 13) return [120 + 4.5 * ((f - 1399) / FPS), 0, 560];
  return [LEITH[0], 0, LEITH[2] + 7.5];
};
/** a point on the Archtor in her own frame (bow +x, port -z, deck y 5.5) */
export const AL = (id: number, f: number, lx: number, ly: number, lz: number): V3 => { const p = archAt(id, f); return [p[0] + lx, ly, p[2] + lz]; };
/** the Hesperus: at the pier (16-24), under way west past Lewis (25), approaching the island (26), lying off (27) */
export const hesAt = (id: number, f: number): V3 => {
  if (id === 25) return [2330 - 3.2 * ((f - 2380) / FPS), 0, 84];
  if (id === 26) return [1250 - 3.2 * ((f - 2506) / FPS), 0, 60];
  if (id === 27) return [560 - 1.2 * ((f - 2626) / FPS), 0, 80];
  return HES_PIER;
};
/** a point on the Hesperus in her own frame (bow +x, starboard +z, deck y 3.2); she always heads west (yaw PI) */
export const HL = (id: number, f: number, lx: number, ly: number, lz: number): V3 => { const p = hesAt(id, f); return [p[0] - lx, ly, p[2] - lz]; };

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
const LE = (x: number, y: number, z: number) => at(LEITH, x, y, z);
/** a gentle sea roll for the cameras on board */
const sway = (f: number, a: number) => a * Math.sin(f / FPS * 0.9);

const CAMS: Record<number, Key[]> = {
  // 1: Saturday morning: the rock from the sea, calm grey light, slow push (title card on top)
  1: [{ f: 0, s: (f) => dolly([-520, 50, 780], [-30, 50, 10], pushK(f, 0, 0.0012), { fov: 20 }) }],
  // 2: inside the compound wall: the house door, the tower, the keepers at their morning work
  2: [{ f: 96, s: (f) => dolly([-6.5, TOP + 2.3, 15.4], [4, TOP + 2.4, 3.5], pushK(f, 96, 0.0018), { fov: 36 }) }],
  // 3: the kitchen desk: Marshall chalks the readings; cut close on the slate
  3: [
    { f: 184, s: (f) => dolly(R(3.0, 1.55, 4.6), R(3.45, 1.2, 1.4), pushK(f, 184, 0.0022), { fov: 30 }) },
    { f: 279, cut: true, s: (f) => dolly(R(3.55, 1.5, 2.75), R(3.45, 0.8, 1.65), pushK(f, 279, 0.003), { fov: 30 }) },
  ],
  // 4: the desk from the side, sliding from the slate toward the logbook; cut to Ducat copying into the logbook
  4: [
    { f: 305, s: (f) => truck({ pos: R(2.2, 1.45, 3.4), look: R(3.3, 0.85, 1.75), fov: 30 }, f, 305, 0.004, 0) },
    { f: 398, cut: true, s: (f) => dolly(R(0.7, 1.5, 3.0), R(0, 1.2, -0.9), pushK(f, 398, 0.0025), { fov: 30 }) },
  ],
  // 5: the lamp room by day: McArthur polishes the lens; cut closer on Ducat filling the oil fountain
  5: [
    { f: 472, s: (f) => dolly(R(LX - 0.4, 1.8, 4.6), R(LX - 0.2, 1.6, 0), pushK(f, 472, 0.002), { fov: 32 }) },
    { f: 584, cut: true, s: (f) => dolly(R(LX + 2.2, 1.75, 3.6), R(LX + 0.6, 1.45, 0.6), pushK(f, 584, 0.0025), { fov: 30 }) },
  ],
  // 6: the empty desk, the slate in the last of the light: the slowest push
  6: [{ f: 637, s: (f) => dolly(R(2.3, 1.6, 4.1), R(3.45, 0.85, 1.7), pushK(f, 637, 0.003), { fov: 30 }) }],
  // 7: night, far out on the Atlantic: low alongside the Archtor
  7: [{ f: 732, s: (f) => ({ pos: AL(7, f, -40, 9 + sway(f, 0.4), 78), look: AL(7, f, 18, 9, 0), fov: 32 }) }],
  // 8: ahead of her, low on the water: she comes on toward us
  8: [{ f: 858, s: (f) => { const p = AL(8, 858, 120, 6, 46); return { pos: p, look: AL(8, f, 0, 10, 0), fov: 30 - 0.01 * (f - 858) }; } }],
  // 9: on the bow: the two lookouts peering ahead into the dark
  9: [{ f: 980, s: (f) => dolly(AL(9, f, 43.6, 7.3 + sway(f, 0.06), 0.5), AL(9, f, 39.2, 6.8, 0), pushK(f, 980, 0.002), { fov: 34 }) }],
  // 10: near midnight: the steamer passes the dark island, the moon behind
  10: [{ f: 1102, s: (f) => truck({ pos: [270, 34, 1150], look: [-230, 24, 420], fov: 22 }, f, 1102, 0.08, 0) }],
  // 11: the tower from its foot: it should be flashing (the beams); cut on "Instead": dark
  11: [
    { f: 1185, s: (f) => dolly([36, TOP + 1.8, 50], [-4, TOP + 21, -2], pushK(f, 1185, 0.0014), { fov: 40 }) },
    { f: DARK_CUT, cut: true, s: (f) => dolly([22, TOP + 3, 56], [0, TOP + 24, 0], pushK(f, DARK_CUT, 0.0016), { fov: 34 }) },
  ],
  // 12: on deck by the lantern: the mate writes in the ship's log
  12: [{ f: 1301, s: (f) => dolly(AL(12, f, 17.2, 7.2 + sway(f, 0.05), 3.8), AL(12, f, 11.5, 6.8, 2.0), pushK(f, 1301, 0.0022), { fov: 30 }) }],
  // 13: from the dark island: the Archtor sails on, her lights going away
  13: [{ f: 1399, s: (f) => ({ pos: [30, TOP + 9, 42], look: AL(13, f, 4, 8, 0), fov: 11 }) }],
  // 14: three days later: Leith, the Archtor alongside the quay
  14: [{ f: 1464, s: (f) => dolly(LE(70, 9, 125), LE(-5, 9, -12), pushK(f, 1464, 0.0018), { fov: 34 }) }],
  // 15: the island alone in the grey: no boat sets out
  15: [{ f: 1515, s: (f) => dolly([980, 26, 820], [-30, 42, 10], pushK(f, 1515, 0.0008), { fov: 13 }) }],
  // 16: Breasclete: the row of cottages by the water; cut to Moore at his door with his bag
  16: [
    { f: 1575, s: (f) => truck({ pos: SG(-42, 6, 34), look: SG(4, 2.5, 0), fov: 32 }, f, 1575, 0, -0.03) },
    { f: 1660, cut: true, s: (f) => dolly(SG(-2.6, 1.7, 3.4), SG(3.0, 1.2, 0.8), pushK(f, 1660, 0.0022), { fov: 30 }) },
  ],
  // 17: the Hesperus at the pier; cut on "swap": the far rock on the horizon across the sea
  17: [
    { f: 1698, s: (f) => dolly([2592, 6.5, 62], [2538, 6, 88], pushK(f, 1698, 0.0014), { fov: 34 }) },
    { f: 1794, cut: true, s: (f) => dolly(SG(-21, 3.2, 0.5), [-40, 50, 10], pushK(f, 1794, 0.0006), { fov: 8 }) },
  ],
  // 18: the gale: breakers on the Lewis shore; cut to the Hesperus straining at her ropes
  18: [
    { f: 1849, s: (f) => dolly([2540, 5, 150], [2578, 2.5, 108], pushK(f, 1849, 0.0016), { fov: 34, roll: 0.02 }) },
    { f: 1943, cut: true, s: (f) => dolly([2566, 4.6, 58], [2540, 5, 86], pushK(f, 1943, 0.0018), { fov: 32 }) },
  ],
  // 19: the twentieth passes: Moore at his door, watching the storm
  19: [{ f: 1989, s: (f) => dolly(SG(-4.8, 1.8, -1.4), SG(3.0, 1.5, 0.2), pushK(f, 1989, 0.002), { fov: 30 }) }],
  // 20: the twenty first: the pier and the ship at dusk, high
  20: [{ f: 2030, s: (f) => dolly([2492, 14, 36], [2546, 3, 90], pushK(f, 2030, 0.002), { fov: 32 }) }],
  // 21: the twenty second: Moore, close
  21: [{ f: 2060, s: (f) => dolly(SG(-0.6, 1.72, 0.9), SG(3.0, 1.62, 0.2), pushK(f, 2060, 0.0025), { fov: 30 }) }],
  // 22: Christmas night: the cottages with lit windows
  22: [{ f: 2088, s: (f) => dolly(SG(-32, 4, -14), SG(4, 2.5, 0), pushK(f, 2088, 0.002), { fov: 34 }) }],
  // 23: Mary Ducat and the children at the shore, looking west; cut close on her
  23: [
    { f: 2135, s: (f) => dolly(SG(-27.5, 1.8, 4.0), SG(-19.5, 1.2, 0.4), pushK(f, 2135, 0.0018), { fov: 32 }) },
    { f: 2186, cut: true, s: (f) => dolly(SG(-22.8, 1.55, 1.2), SG(-19.5, 1.42, 0), pushK(f, 2186, 0.0022), { fov: 30 }) },
  ],
  // 24: the morning of the twenty sixth: calm water, the Hesperus at the pier
  24: [{ f: 2235, s: (f) => dolly([2468, 14, 150], [2545, 6, 86], pushK(f, 2235, 0.0014), { fov: 30 }) }],
  // 25: on deck: Captain Harvie and Joseph Moore, the ship under way
  25: [{ f: 2380, s: (f) => dolly(HL(25, f, 18.2, 5.0 + sway(f, 0.05), 2.4), HL(25, f, 12, 4.5, 0.1), pushK(f, 2380, 0.002), { fov: 30 }) }],
  // 26: from above the bridge: the bow, the foremast and the island rising out of the grey water ahead
  26: [{ f: 2506, s: (f) => dolly(HL(26, f, 6, 9.0 + sway(f, 0.12), 1.5), [-40, 40, 10], pushK(f, 2506, 0.0012), { fov: 16 }) }],
  // 27: through the glass: the bare flagstaff, the empty island; cut to Harvie: something is wrong
  27: [
    { f: 2626, s: (f) => dolly([760, 10, 160], [-6, TOP + 5, 10], pushK(f, 2626, 0.001), { fov: 6 }) },
    { f: 2690, cut: true, s: (f) => dolly(HL(27, f, 15.6, 4.95 + sway(f, 0.04), 1.6), HL(27, f, 12, 4.62, -0.8), pushK(f, 2690, 0.0028), { fov: 30 }) },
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
  { f: 100, cInf: 5, focus: () => [4, TOP + 1.5, 6] },         // the compound
  { f: 184, cInf: 10, focus: () => R(3.45, 1.3, 1.3) },        // Marshall at the desk
  { f: 279, cInf: 12, focus: () => R(3.45, 0.8, 1.65) },       // the slate
  { f: 305, cInf: 10, focus: () => R(3.45, 0.85, 1.8) },       // the desk
  { f: 398, cInf: 10, focus: () => R(0, 1.3, -0.9) },          // Ducat
  { f: 472, cInf: 10, focus: () => R(LX - 0.9, 1.6, 0.5) },    // the lamp room
  { f: 584, cInf: 12, focus: () => R(LX + 0.6, 1.5, 0.8) },
  { f: 637, cInf: 11, focus: () => R(3.45, 0.85, 1.7) },       // the empty desk
  { f: 737, cInf: 0 },                                         // the night sea
  { f: 980, cInf: 7, focus: (f) => AL(9, f, 39.2, 6.9, 0) },   // the lookouts
  { f: 1102, cInf: 0 },                                        // the island, the tower
  { f: 1301, cInf: 10, focus: (f) => AL(12, f, 11.5, 6.8, 2.0) }, // the mate
  { f: 1399, cInf: 0 },                                        // sails on, Leith, the island
  { f: 1660, cInf: 8, focus: () => SG(3.0, 1.3, 0.4) },        // Moore and his bag
  { f: 1698, cInf: 0 },                                        // the pier, the rock, the gale
  { f: 1989, cInf: 8, focus: () => SG(3.0, 1.5, 0.2) },        // Moore at the door
  { f: 2030, cInf: 0 },                                        // the pier at dusk
  { f: 2060, cInf: 12, focus: () => SG(3.0, 1.6, 0.2) },       // Moore close
  { f: 2092, cInf: 0 },                                        // the lit windows
  { f: 2139, cInf: 7, focus: () => SG(-19.5, 1.3, 0.4) },      // the family
  { f: 2186, cInf: 12, focus: () => SG(-19.5, 1.45, 0) },      // Mary Ducat
  { f: 2240, cInf: 0 },                                        // the calm morning
  { f: 2380, cInf: 9, focus: (f) => HL(25, f, 12, 4.4, 0.1) }, // Harvie and Moore
  { f: 2506, cInf: 0 },                                        // the bow, the island
  { f: 2690, cInf: 12, focus: (f) => HL(27, f, 12, 4.6, -0.8) }, // Harvie close
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
