// Chapter 3 "The Night the Light Went Out": the timeline. Saturday 15 December 1900 on Eilean Mor: the nine o'clock
// readings chalked on the slate, the lamp cleaned and filled, the last notes. That night the steamer Archtor passes
// the Flannans and sees no light, notes it in her log and sails on. On Lewis, Joseph Moore packs his bag; storms keep
// the Hesperus in harbour day after day, past Christmas, while the families wait. On 26 December the weather eases,
// Captain Harvie sails with Moore, Eilean Mor rises ahead, and something is wrong. Shots keyed to words.json (frame =
// word start x 30, reactions 0-3 frames early); camera grammar as the worked example: smootherstep glides, hard cuts
// on big reframes, every hold creeps (pushK).
import { clamp01, smooth, easeOut } from "../../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2780;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- places ----------------
/** Eilean Mor at the origin (shared island.ts frame: sea y = 0, the tower on the y axis, compound ground TOP) */
export const TOP = 62;
export const DOOR_OUT: V3 = [8.2, TOP, 5.95];
export const GALLERY: V3 = [0, TOP + 23.3, 0];
export const FLAGSTAFF: V3 = [-11, TOP, 11];
export const EL: V3 = [211.6, 1.8, 26.66];          // east landing platform
/** the lighthouse rooms (shared rooms.ts) far away; the Lewis shore 2.6 km east */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
export const LEWIS_X = 2600;
/** Lewis ground: a shore rising east from the waterline at x ~ 2578 (gentle hills) */
export const lewisH = (x: number, z: number) => {
  const d = x - 2578 + 6 * Math.sin(z * 0.011 + 0.7);
  return Math.max(-3, Math.min(34, d * 0.13 + (d > 40 ? (d - 40) * 0.06 : 0))) + 0.7 * Math.sin(z * 0.03) * clamp01(d / 30);
};
/** the Breasclete shore station (a row of keepers' cottages by the water, doors toward -x) */
export const SHORE: V3 = [2600, lewisH(2600, 120), 120];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
/** a point on Lewis dy above the ground (or the water), by offset from the shore station */
export const SG = (dx: number, dy: number, dz: number): V3 => { const x = SHORE[0] + dx, z = SHORE[2] + dz; return [x, Math.max(0, lewisH(x, z)) + dy, z]; };
/** the stone pier below the cottages: x 2564..2586, z 90..93.5, top y 0.9 */
export const PIER: V3 = [2575, 0.9, 91.75];
/** the cottage windows (front wall x = 2604, three cottages at z 107, 120, 133, windows at z +-2, y +1.1..2.1) */
export const WINDOWS: V3[] = [107, 120, 133].flatMap((cz) => [-2, 2].map((dz): V3 => [2603.85, lewisH(2604, cz) + 1.6, cz + dz]));

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "island" | "rooms" | "lewis";
/** night: the moonlit blue look; storm: the grey gale over Lewis. The grade still follows `light`. */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; night?: boolean; storm?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 100, light: "day", set: "island" },                // 15 December: Eilean Mor in the morning (title card)
  { id: 2, a: 100, b: 182, light: "day", set: "island" },              // the morning begins like any other
  { id: 3, a: 182, b: 305, light: "day", set: "rooms" },               // nine o'clock: the readings chalked on the slate
  { id: 4, a: 305, b: 470, light: "day", set: "rooms" },               // the slate; copied neatly into the logbook
  { id: 5, a: 470, b: 635, light: "day", set: "rooms" },               // the lamp cleaned, the oil fountain filled
  { id: 6, a: 635, b: 735, light: "day", set: "rooms" },               // the last notes any of them will leave
  { id: 7, a: 735, b: 855, light: "day", set: "island", night: true }, // that night: the Archtor far out in the Atlantic
  { id: 8, a: 855, b: 980, light: "day", set: "island", night: true }, // from Philadelphia, bound for Leith
  { id: 9, a: 980, b: 1100, light: "day", set: "island", night: true }, // a sharp lookout for the lights
  { id: 10, a: 1100, b: 1185, light: "day", set: "island", night: true }, // near midnight they pass the Flannans
  { id: 11, a: 1185, b: 1300, light: "day", set: "island", night: true }, // the light should be flashing; nothing
  { id: 12, a: 1300, b: 1400, light: "day", set: "island", night: true }, // noted in the ship's log
  { id: 13, a: 1400, b: 1470, light: "day", set: "island", night: true }, // the Archtor sails on
  { id: 14, a: 1470, b: 1580, light: "day", set: "lewis" },            // three days later; no boat sets out
  { id: 15, a: 1580, b: 1700, light: "day", set: "lewis" },            // Moore packing his bag at Breasclete
  { id: 16, a: 1700, b: 1850, light: "day", set: "lewis" },            // the Hesperus due on the twentieth; the rock
  { id: 17, a: 1850, b: 1990, light: "day", set: "lewis", storm: true }, // the sea has other plans: storm in harbour
  { id: 18, a: 1990, b: 2094, light: "day", set: "lewis", storm: true }, // the twentieth, twenty first, twenty second
  { id: 19, a: 2094, b: 2141, light: "day", set: "lewis", night: true }, // Christmas comes and goes
  { id: 20, a: 2141, b: 2240, light: "day", set: "lewis", storm: true }, // the families on Lewis wait
  { id: 21, a: 2240, b: 2380, light: "golden", set: "lewis" },         // 26 December: the weather eases
  { id: 22, a: 2380, b: 2505, light: "day", set: "island" },           // Captain Harvie takes the Hesperus out, Moore aboard
  { id: 23, a: 2505, b: 2625, light: "day", set: "island" },           // Eilean Mor rises out of the grey water ahead
  { id: 24, a: 2625, b: TOTAL, light: "day", set: "island" },          // the captain sees that something is wrong
];
/** crossfades at the time jumps (into the night, back to day on Lewis, into and out of Christmas night, 26 December) */
export const XFADE: Record<number, number> = { 7: 12, 14: 10, 19: 10, 20: 10, 21: 12 };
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
/** shot 11: the light as it should be (lit, sweeping) until "Instead" (1253): the cut at DARK shows the truth */
export const DARK = 1252;
/** the Archtor (bow +x, deck y 5.5) steaming east south of the islands; after the cut at 1400 she is past them */
export const archAt = (f: number): V3 => f < 1400 ? [-760 + 6 * ((f - 735) / FPS), 0, 560] : [140 + 6 * ((f - 1400) / FPS), 0, 560];
/** a point on the Archtor in her own frame (bow +x, starboard +z, deck y 5.5) */
export const arPt = (f: number, lx: number, ly: number, lz: number): V3 => { const p = archAt(f); return [p[0] + lx, ly, p[2] + lz]; };
/** the Archtor by day, three days on (shot 14 before the cut), far out on the open sea */
export const archDay = (f: number): V3 => [1500 + 6 * ((f - 1470) / FPS), 0, -900];
/** the Hesperus moored alongside the pier at Breasclete (bow -x, starboard +z toward the pier) */
export const HES_PIER: V3 = [2541, 0, 85.4];
/** 26 December: the Hesperus at sea, steaming west toward the island (bow -x) */
export const hesAt = (f: number): V3 => [1400 - 3.0 * ((f - 2380) / FPS), 0, 92];
export const HES_YAW = Math.PI;
/** a point on the Hesperus at sea in her own frame (bow +x, starboard +z, deck y 3.2) */
export const shipPt = (f: number, lx: number, ly: number, lz: number): V3 => {
  const h = hesAt(f), c = Math.cos(HES_YAW), s = Math.sin(HES_YAW);
  return [h[0] + lx * c + lz * s, h[1] + ly, h[2] - lx * s + lz * c];
};
/** shot 21: the Hesperus casting off at 2319 ("the weather eases") and backing slowly away from the pier */
export const hesPierAt = (f: number): V3 => { const k = smooth((f - 2325) / 120); return [HES_PIER[0] - 14 * k, 0, HES_PIER[2] - 10 * k]; };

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
  // 1: the rock in the morning from the sea, a slow arc (title card on top)
  1: [{ f: 0, s: (f) => { const a = 0.95 - 0.0006 * f; return { pos: orb(a, 820, 48), look: [-20, 46, 10], fov: 22 }; } }],
  // 2: inside the compound: the house door, Ducat stepping out into the morning, the tower beyond
  2: [{ f: 96, s: (f) => dolly([-2.5, TOP + 1.8, 17], [6.5, TOP + 2.2, 4.5], pushK(f, 96, 0.002), { fov: 34 }) }],
  // 3: the kitchen at nine: the clock, Ducat at the desk with the slate; cut close on the slate
  3: [
    { f: 182, s: (f) => dolly(R(0.9, 1.75, 5.6), R(2.3, 1.35, 0.4), pushK(f, 182, 0.0018), { fov: 40 }) },
    { f: 262, cut: true, s: (f) => dolly(R(2.75, 1.4, 3.5), R(3.45, 1.08, 1.4), pushK(f, 262, 0.0022), { fov: 32 }) },
  ],
  // 4: the slate on the desk from above; cut to Marshall copying into the logbook
  4: [
    { f: 305, s: (f) => dolly(R(3.65, 1.75, 2.75), R(3.45, 0.8, 1.68), pushK(f, 305, 0.0022), { fov: 30 }) },
    { f: 392, cut: true, s: (f) => dolly(R(2.5, 1.62, 3.9), R(3.4, 1.4, 1.25), pushK(f, 392, 0.002), { fov: 30 }) },
  ],
  // 5: the lamp room by day: McArthur polishing the lens; cut to Ducat at the burner ("oil fountain filled")
  5: [
    { f: 470, s: (f) => dolly(R(LX - 0.4, 1.8, 4.6), R(LX - 0.4, 1.6, 0), pushK(f, 470, 0.002), { fov: 32 }) },
    { f: 587, cut: true, s: (f) => dolly(R(LX + 2.2, 1.75, 3.6), R(LX + 0.6, 1.45, 0.6), pushK(f, 587, 0.0025), { fov: 30 }) },
  ],
  // 6: the last notes: the slate alone on the empty desk, the slowest push
  6: [{ f: 635, s: (f) => dolly(R(2.7, 1.5, 3.9), R(3.4, 0.85, 1.65), pushK(f, 635, 0.0024), { fov: 28 }) }],
  // 7: night, far out in the Atlantic: the Archtor's lights on the dark sea, the moon over her
  7: [{ f: 729, s: (f) => { const p = archAt(f); return dolly([p[0] - 230, 22, p[2] + 330], [p[0] + 30, 26, p[2] - 60], pushK(f, 729, 0.0012), { fov: 28 }); } }],
  // 8: low alongside her, keeping pace
  8: [{ f: 855, s: (f) => { const p = archAt(f); return { pos: [p[0] + 52, 7, p[2] + 58], look: [p[0] - 8, 9, p[2]], fov: 32 }; } }],
  // 9: on the foredeck: two lookouts at the bow rail; cut to one in profile, peering into the dark
  9: [
    { f: 980, s: (f) => dolly(arPt(f, 46, 7.6, 4.2), arPt(f, 38.5, 7.0, 0.2), pushK(f, 980, 0.002), { fov: 32 }) },
    { f: 1044, cut: true, s: (f) => dolly(arPt(f, 41.4, 7.2, 4.4), arPt(f, 39.6, 7.15, 1.4), pushK(f, 1044, 0.0024), { fov: 30 }) },
  ],
  // 10: near midnight: high and wide, the dark island and the steamer's lights passing
  10: [{ f: 1100, s: (f) => { const p = archAt(f); return dolly([p[0] - 380, 90, p[2] + 520], [(p[0] - 40) / 2, 20, (p[2] + 10) / 2], pushK(f, 1100, 0.0012), { fov: 30 }); } }],
  // 11: the lantern from the foot of the tower: lit and sweeping as it should be; cut at "Instead": dark
  11: [
    { f: 1185, s: (f) => dolly([30, TOP + 2.0, 44], [-3, TOP + 21, -2], pushK(f, 1185, 0.0016), { fov: 40 }) },
    { f: DARK, cut: true, s: (f) => dolly([22, TOP + 4.0, 30], [-1, TOP + 24, 0], pushK(f, DARK, 0.0018), { fov: 34 }) },
  ],
  // 12: the mate writes it in the ship's log by the light of a lantern
  12: [
    { f: 1300, s: (f) => dolly(arPt(f, 17.5, 7.3, 4.6), arPt(f, 11.6, 6.9, 1.6), pushK(f, 1300, 0.002), { fov: 32 }) },
    { f: 1349, cut: true, s: (f) => dolly(arPt(f, 14.6, 7.1, 3.0), arPt(f, 11.6, 7.0, 1.6), pushK(f, 1349, 0.0025), { fov: 30 }) },
  ],
  // 13: the Archtor sails on, away into the night, the dark rock behind
  13: [{ f: 1400, s: (f) => { const p = archAt(f); return dolly([p[0] - 170, 26, p[2] - 230], [p[0] + 60, 12, p[2] + 30], pushK(f, 1400, 0.0012), { fov: 30 }); } }],
  // 14: three days later the Archtor by day on the open sea; cut to the empty pier at Breasclete
  14: [
    { f: 1470, s: (f) => { const p = archDay(f); return { pos: [p[0] - 60, 14, p[2] + 160], look: [p[0] + 20, 10, p[2]], fov: 30 }; } },
    { f: 1518, cut: true, s: (f) => dolly([2512, 10, 136], [2562, 2, 90], pushK(f, 1518, 0.0015), { fov: 30 }) },
  ],
  // 15: the shore station: Moore at his cottage door with his kit bag; closer on "packing"
  15: [
    { f: 1576, s: (f) => dolly(SG(-9, 2.2, 7), SG(2, 1.5, -1), pushK(f, 1576, 0.0015), { fov: 32 }) },
    { f: 1663, cut: true, s: (f) => dolly(SG(-1.8, 1.75, 2.6), SG(3.0, 1.2, 0.2), pushK(f, 1663, 0.0022), { fov: 30 }) },
  ],
  // 16: the Hesperus at the pier, Moore watching; cut to the far rock on the horizon on "the men on the rock"
  16: [
    { f: 1700, s: (f) => dolly([2594, 4.2, 104], [2560, 3.2, 89], pushK(f, 1700, 0.0014), { fov: 32 }) },
    { f: 1813, cut: true, s: (f) => dolly(SG(-21, 3.2, 0.5), [-40, 50, 10], pushK(f, 1813, 0.0006), { fov: 8 }) },
  ],
  // 17: the gale: waves breaking over the pier, the Hesperus heaving at her ropes; cut closer on "Day after day"
  17: [
    { f: 1850, s: (f) => dolly(SG(-14, 7.5, -40), [2552, 3, 88], pushK(f, 1850, 0.0012), { fov: 34 }) },
    { f: 1905, cut: true, s: (f) => dolly(SG(-30, 2.2, -16), [2541, 5.5, 85.4], pushK(f, 1905, 0.0016), { fov: 30 }) },
  ],
  // 18: the days pass: Moore on the shore in the wind (20th); the cottages and the pier (21st); Moore at his door (22nd)
  18: [
    { f: 1990, s: (f) => dolly(SG(-26, 1.9, 4.5), SG(-19.5, 1.5, 0), pushK(f, 1990, 0.002), { fov: 30 }) },
    { f: 2036, cut: true, s: (f) => dolly(SG(-62, 9, 34), SG(0, 4, -8), pushK(f, 2036, 0.0016), { fov: 34 }) },
    { f: 2060, cut: true, s: (f) => dolly(SG(-1.8, 1.75, 2.6), SG(3.0, 1.2, 0.2), pushK(f, 2060, 0.0022), { fov: 30 }) },
  ],
  // 19: Christmas night: the cottages with their windows lit
  19: [{ f: 2089, s: (f) => dolly(SG(-30, 4.5, 30), SG(4, 2.6, 0), pushK(f, 2089, 0.0016), { fov: 32 }) }],
  // 20: the families on the shore, looking out to sea
  20: [
    { f: 2136, s: (f) => dolly(SG(-27, 2.0, 7.5), SG(-19.5, 1.3, 4), pushK(f, 2136, 0.0018), { fov: 32 }) },
    { f: 2189, cut: true, s: (f) => dolly(SG(-23.2, 1.55, 3.6), SG(-19.6, 1.05, 2.6), pushK(f, 2189, 0.0022), { fov: 30 }) },
  ],
  // 21: 26 December, the weather eases: the calm harbour from the hill; the Hesperus casts off
  21: [
    { f: 2234, s: (f) => dolly(SG(20, 10, -60), [2548, 3, 86], pushK(f, 2234, 0.0012), { fov: 30 }) },
    { f: 2319, cut: true, s: (f) => dolly([2592, 7, 44], [2532, 4, 80], pushK(f, 2319, 0.0014), { fov: 32 }) },
  ],
  // 22: on the foredeck at sea: Harvie, Moore beside him; cut to Moore on "Joseph Moore"
  22: [
    { f: 2380, s: (f) => dolly(shipPt(f, 16.5, 5.2, 4.8), shipPt(f, 10, 4.6, 1.8), pushK(f, 2380, 0.0018), { fov: 32 }) },
    { f: 2456, cut: true, s: (f) => dolly(shipPt(f, 14.2, 5.0, 3.6), shipPt(f, 10.6, 4.65, 0.5), pushK(f, 2456, 0.0024), { fov: 30 }) },
  ],
  // 23: past the bow: Eilean Mor rises out of the grey water ahead (the camera rises slowly over the rail)
  23: [{ f: 2505, s: (f) => { const p = shipPt(f, 30, 4.2 + 3.5 * smooth((f - 2505) / 110), 7), l = shipPt(f, 400, 26, -8); return { pos: p, look: l, fov: 22 }; } }],
  // 24: Harvie close, looking ahead; cut on "sees" to the rock through the glass: no flag, nobody
  24: [
    { f: 2625, s: (f) => dolly(shipPt(f, 14.4, 4.9, 3.0), shipPt(f, 10, 4.6, 1.8), pushK(f, 2625, 0.0024), { fov: 30 }) },
    { f: 2676, cut: true, s: (f) => { const p = shipPt(f, 12, 6, 0); return dolly(p, [-4, TOP + 9, 8], pushK(f, 2676, 0.0007), { fov: 3.4 }); } },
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
  { f: 100, cInf: 6, focus: () => [8.2, TOP + 1.5, 6.0] },     // Ducat at the house door
  { f: 182, cInf: 8, focus: () => R(3.2, 1.4, 1.25) },         // the kitchen
  { f: 262, cInf: 12, focus: () => R(3.45, 0.85, 1.65) },      // the slate
  { f: 392, cInf: 10, focus: () => R(3.4, 1.4, 1.25) },        // Marshall and the log
  { f: 470, cInf: 10, focus: () => R(LX - 1.0, 1.6, 0.6) },    // the lamp room
  { f: 587, cInf: 12, focus: () => R(LX + 0.6, 1.5, 0.6) },
  { f: 635, cInf: 12, focus: () => R(3.45, 0.85, 1.65) },      // the slate alone
  { f: 735, cInf: 0 },                                         // night sea, the steamer
  { f: 980, cInf: 8, focus: (f) => arPt(f, 38.5, 7.0, 0.2) },  // the lookouts
  { f: 1044, cInf: 11, focus: (f) => arPt(f, 39.6, 7.1, 1.4) },
  { f: 1100, cInf: 0 },                                        // the pass, the tower
  { f: 1300, cInf: 9, focus: (f) => arPt(f, 11.6, 7.0, 1.6) }, // the mate and the log
  { f: 1400, cInf: 0 },                                        // sails on; by day; the pier
  { f: 1580, cInf: 6, focus: () => SG(3.0, 1.5, 0.2) },        // Moore at his door
  { f: 1663, cInf: 11, focus: () => SG(3.0, 1.4, 0.2) },
  { f: 1700, cInf: 0 },                                        // the harbour, the storm
  { f: 1990, cInf: 7, focus: () => SG(-19.5, 1.5, 0) },        // Moore on the shore
  { f: 2036, cInf: 0 },
  { f: 2060, cInf: 11, focus: () => SG(3.0, 1.4, 0.2) },
  { f: 2094, cInf: 0 },                                        // Christmas night
  { f: 2141, cInf: 7, focus: () => SG(-19.5, 1.3, 3) },        // the families
  { f: 2189, cInf: 11, focus: () => SG(-19.6, 1.4, 2.6) },
  { f: 2240, cInf: 0 },                                        // the harbour
  { f: 2380, cInf: 8, focus: (f) => shipPt(f, 10, 4.6, 1.8) }, // Harvie and Moore
  { f: 2456, cInf: 11, focus: (f) => shipPt(f, 10.6, 4.65, 0.5) },
  { f: 2505, cInf: 0 },                                        // the island ahead
  { f: 2625, cInf: 11, focus: (f) => shipPt(f, 10, 4.6, 1.8) },
  { f: 2676, cInf: 0 },                                        // the rock through the glass
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
