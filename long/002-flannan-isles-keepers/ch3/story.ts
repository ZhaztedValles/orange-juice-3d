// Chapter 3 "The Night the Light Went Out": the timeline. Saturday 15 December 1900: the last ordinary morning on
// Eilean Mor (the slate, the logbook, the lamp cleaned); that night the steamer Archtor passes the islands and sees no
// light; she reaches Leith and no boat sets out; at Breasclete Joseph Moore waits while storms keep the Hesperus in;
// Christmas passes; on 26 December she sails at last and the captain sees that something is wrong.
// Shots keyed to words.json (frame = word start x 30, reactions 0-3 frames early); camera grammar as chapter 1:
// smootherstep glides, hard cuts on big reframes, every hold creeps (pushK).
import { clamp01, smooth, easeOut } from "../../../src/engine/math";
import { heightAt } from "../shared/island";
export const FPS = 30;
export const TOTAL = 2780;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- places ----------------
/** Eilean Mor at the origin (shared island.ts frame: sea y = 0, the tower on the y axis, compound ground TOP) */
export const TOP = 62;
export const EL: V3 = [211.6, 1.8, 26.66];          // east landing platform
export const EO: [number, number] = [0.967, 0.254]; // east landing outward normal
export const ET: [number, number] = [-0.254, 0.967]; // along the east cliff (south-going)
/** east landing frame: a along the cliff (ET), o out to sea (EO) */
export const ELp = (a: number, y: number, o: number): V3 => [EL[0] + ET[0] * a + EO[0] * o, y, EL[2] + ET[1] * a + EO[1] * o];
/** the lighthouse rooms (shared rooms.ts), far from the island */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
/** Moore's room in the Breasclete shore station (places.ts), far away again */
export const COT: V3 = [9000, 0, 0];
/** Leith: the quay 3.8 km north of the island (fogged out of sight of everything else) */
export const LEITH: V3 = [1200, 0, -3800];
/** Lewis: the shore rising east from the waterline at x ~ 2578 (as chapter 1) */
export const LEWIS_X = 2600;
export const lewisH = (x: number, z: number) => {
  const d = x - 2578 + 6 * Math.sin(z * 0.011 + 0.7);
  return Math.max(-3, Math.min(34, d * 0.13 + (d > 40 ? (d - 40) * 0.06 : 0))) + 0.7 * Math.sin(z * 0.03) * clamp01(d / 30);
};
export const SHORE: V3 = [2600, lewisH(2600, 120), 120];
/** the little stone pier below the cottages: x 2564..2586, z 90..93.5, top y 0.9 */
export const PIER_END: V3 = [2567, 0.9, 91.75];
/** the smaller Flannan Isles around Eilean Mor: [x, z, radius, height] */
export const ISLETS: [number, number, number, number][] = [
  [430, -520, 105, 38], [-640, -430, 80, 30], [-790, 430, 70, 26], [-1380, 60, 120, 34], [1150, -950, 60, 22], [-1150, -700, 55, 20],
];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "island" | "rooms" | "lewis" | "leith";
/** night: the moonlit look; storm: the dark grey gale look (the days of waiting); the grade still follows `light` */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; night?: boolean; storm?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 103, light: "golden", set: "island" },              // Saturday 15 December 1900: the rock at sunrise (title card)
  { id: 2, a: 103, b: 183, light: "golden", set: "island" },            // the morning like any other: Ducat and Marshall in the yard
  { id: 3, a: 183, b: 470, light: "day", set: "rooms" },                // nine o'clock: the slate; the logbook
  { id: 4, a: 470, b: 635, light: "golden", set: "rooms" },             // later: the lamp cleaned, the fountain filled
  { id: 5, a: 635, b: 735, light: "day", set: "rooms" },                // the last notes: the slate alone
  { id: 6, a: 735, b: 855, light: "day", set: "island", night: true },  // that night: the Archtor heading east
  { id: 7, a: 855, b: 980, light: "day", set: "island", night: true },  // from Philadelphia, bound for Leith
  { id: 8, a: 980, b: 1100, light: "day", set: "island", night: true }, // the lookouts at the bow
  { id: 9, a: 1100, b: 1185, light: "day", set: "island", night: true }, // near midnight: past the Flannan Isles
  { id: 10, a: 1185, b: 1250, light: "day", set: "island", night: true }, // the light should be flashing (imagined)
  { id: 11, a: 1250, b: 1300, light: "day", set: "island", night: true }, // instead, nothing
  { id: 12, a: 1300, b: 1400, light: "day", set: "island", night: true }, // the crew note it in the log
  { id: 13, a: 1400, b: 1468, light: "day", set: "island", night: true }, // the Archtor sails on
  { id: 14, a: 1468, b: 1515, light: "day", set: "leith" },             // three days later: Leith
  { id: 15, a: 1515, b: 1578, light: "day", set: "island" },            // no boat sets out for the island
  { id: 16, a: 1578, b: 1700, light: "day", set: "lewis" },             // Breasclete; Moore packing his bag
  { id: 17, a: 1700, b: 1848, light: "day", set: "lewis" },             // the Hesperus due on the twentieth; the rock far off
  { id: 18, a: 1848, b: 1988, light: "day", set: "lewis", storm: true }, // the sea has other plans: the gale
  { id: 19, a: 1988, b: 2090, light: "day", set: "lewis", storm: true }, // the twentieth passes (Moore at the window), the 21st, the 22nd
  { id: 20, a: 2090, b: 2138, light: "day", set: "lewis", night: true }, // Christmas comes and goes
  { id: 21, a: 2138, b: 2238, light: "day", set: "lewis" },             // the families wait for news
  { id: 22, a: 2238, b: 2378, light: "golden", set: "lewis" },          // 26 December: the weather eases
  { id: 23, a: 2378, b: 2505, light: "day", set: "lewis" },             // Harvie takes her out, Moore on board
  { id: 24, a: 2505, b: 2625, light: "day", set: "island" },            // Eilean Mor rises out of the grey water
  { id: 25, a: 2625, b: TOTAL, light: "day", set: "island" },           // the captain sees that something is wrong
];
/** crossfades at the time jumps */
export const XFADE: Record<number, number> = { 4: 10, 6: 12, 11: 10, 14: 10, 16: 10, 18: 10, 20: 10, 21: 10, 22: 12 };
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
/** the Archtor steaming east along the north side of the islands (bow +x); she passes the tower around f 1150 */
export const archAt = (f: number): V3 => [-40 + 4.5 * ((f - 1150) / FPS), 0, -650];
/** a point on the Archtor in her own frame (bow +x, port -z, deck y 5.5, bridge roof y 10.3 at x 2..9.5) */
export const archPt = (f: number, lx: number, ly: number, lz: number): V3 => { const a = archAt(f); return [a[0] + lx, ly, a[2] + lz]; };
/** the Archtor alongside the quay at Leith (bow +x) */
export const ARCH_LEITH: V3 = [LEITH[0], 0, LEITH[2] + 4];
/** the Hesperus at anchor off Breasclete (bow toward -z), and her yaw */
export const HES_LEWIS: V3 = [2500, 0, 46];
export const HES_LEWIS_YAW = Math.PI / 2;
/** steaming out from Lewis (shot 23), bow -x */
export const hesOut = (f: number): V3 => [2470 - 3.2 * ((f - 2378) / FPS), 0, 60];
/** steaming in toward the island (shots 24-25), bow -x */
export const hesIn = (f: number): V3 => [760 - 2.6 * ((f - 2505) / FPS), 0, 86];
/** a point on a ship at base b with yaw (ship frame: bow +x, starboard +z) */
export const shipPt = (b: V3, yaw: number, lx: number, ly: number, lz: number): V3 => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [b[0] + lx * c + lz * s, b[1] + ly, b[2] - lx * s + lz * c];
};
/** the lighthouse beams' sweep (shot 10, the light as it should have been) */
export const beamYaw = (f: number) => 0.9 + 0.035 * (f - 1185);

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
const C = (x: number, y: number, z: number) => at(COT, x, y, z);
const LE = (x: number, y: number, z: number) => at(LEITH, x, y, z);
/** orbit around the island centre: angle a (radians from +x toward +z), radius r, height y */
const orb = (a: number, r: number, y: number): V3 => [-30 + r * Math.cos(a), y, 10 + r * Math.sin(a)];

const CAMS: Record<number, Key[]> = {
  // 1: sunrise on Saturday: the rock from the sea, a slow arc (title card: calm)
  1: [{ f: 0, s: (f) => { const a = 0.95 + 0.0006 * f; return { pos: orb(a, 900, 46), look: [-20, 48, 10], fov: 20 }; } }],
  // 2: in the yard: Ducat at the house door, Marshall crossing toward him
  2: [{ f: 99, s: (f) => dolly([-7.5, TOP + 1.8, 16], [5, TOP + 1.5, 6], pushK(f, 99, 0.0018), { fov: 36 }) }],
  // 3: the kitchen at nine: Ducat at the desk; cut close on the slate; cut wide (Marshall copying, McArthur at the
  //    stove); cut close on Marshall and the logbook
  3: [
    { f: 183, s: (f) => dolly(R(1.0, 1.65, 5.0), R(3.0, 1.15, 1.7), pushK(f, 183, 0.0022), { fov: 34 }) },
    { f: 262, cut: true, s: (f) => dolly(R(3.45, 1.55, 2.6), R(3.45, 0.8, 1.66), pushK(f, 262, 0.002), { fov: 30 }) },
    { f: 305, cut: true, s: (f) => dolly(R(0.3, 1.75, 5.6), R(0.0, 1.05, -0.4), pushK(f, 305, 0.0016), { fov: 36 }) },
    { f: 428, cut: true, s: (f) => dolly(R(1.7, 1.25, 2.6), R(1.15, 0.92, 0.15), pushK(f, 428, 0.0024), { fov: 34 }) },
  ],
  // 4: the lamp room in the afternoon: McArthur polishing the lens; a slow drift round
  4: [{ f: 465, s: (f) => { const a = -0.35 + 0.0012 * (f - 465); return { pos: R(LX + 4.4 * Math.sin(a), 1.75, 4.4 * Math.cos(a)), look: R(LX + 0.5, 1.65, 0.2), fov: 34 }; } }],
  // 5: the slate alone on the desk, the empty kitchen behind: the slowest push
  5: [{ f: 635, s: (f) => dolly(R(2.7, 1.4, 3.3), R(3.45, 0.8, 1.75), pushK(f, 635, 0.0024), { fov: 30 }) }],
  // 6: night on the open Atlantic: the Archtor from low on the water, her lights along the hull
  6: [{ f: 729, s: (f) => { const p = archAt(f); return { pos: [p[0] + 120, 9, p[2] + 190], look: [p[0] - 10, 9, p[2]], fov: 30 }; } }],
  // 7: tracking alongside her, the smoke streaming from the funnel
  7: [{ f: 855, s: (f) => { const p = archAt(f), k = (f - 855) / 125; return { pos: [p[0] + 30 - 20 * k, 16, p[2] + 70], look: [p[0] - 4, 11, p[2]], fov: 34 }; } }],
  // 8: at the bow: the lookouts in the dark; cut close on the lookout
  8: [
    { f: 980, s: (f) => { const s = pushK(f, 980, 0.0016); return dolly(archPt(f, 31, 8.0, 7.5), archPt(f, 40, 6.9, 0), s, { fov: 34 }); } },
    { f: 1044, cut: true, s: (f) => { const s = pushK(f, 1044, 0.002); return dolly(archPt(f, 44.5, 7.2, 3.2), archPt(f, 40.5, 6.95, 0.5), s, { fov: 30 }); } },
  ],
  // 9: high over the sea at midnight: the steamer passing north of the dark islands
  9: [{ f: 1100, s: (f) => dolly([520, 170, -1420], [-60, 20, -420], pushK(f, 1100, 0.0012), { fov: 34 }) }],
  // 10-11: from the deck, the far tower on its rock: (10) as it should have been, beams sweeping; (11) dark
  10: [{ f: 1185, s: (f) => dolly(archPt(f, 12, 9.5, 8), [-12, 74, 0], pushK(f, 1185, 0.0006), { fov: 9 }) }],
  11: [{ f: 1245, s: (f) => dolly(archPt(f, 12, 9.5, 8), [-12, 74, 0], pushK(f, 1185, 0.0006), { fov: 9 }) }],
  // 12: on the bridge roof: the mate writes it in the log, a seaman points into the dark
  12: [{ f: 1300, s: (f) => dolly(archPt(f, 2.2, 11.9, 4.8), archPt(f, 6.2, 11.5, 0), pushK(f, 1300, 0.002), { fov: 34 }) }],
  // 13: she sails on: from astern and above, the dark islands sliding behind her
  13: [{ f: 1400, s: (f) => { const p = archAt(f); return dolly([p[0] - 260, 46, p[2] + 160], [p[0] + 40, 8, p[2] - 10], 1 / pushK(f, 1400, 0.0016), { fov: 30 }); } }],
  // 14: Leith, three days later: the Archtor alongside the quay
  14: [{ f: 1463, s: (f) => dolly(LE(-80, 14, 90), LE(10, 6, -10), pushK(f, 1463, 0.0016), { fov: 34 }) }],
  // 15: no boat sets out: the island alone on the grey sea
  15: [{ f: 1515, s: (f) => dolly(orb(0.25, 1150, 22), [-20, 40, 10], pushK(f, 1515, 0.0012), { fov: 20 }) }],
  // 16: the Breasclete cottages from the bay; cut inside: Moore packing his bag
  16: [
    { f: 1573, s: (f) => dolly([2530, 9, 160], [2604, 5, 120], pushK(f, 1573, 0.0016), { fov: 32 }) },
    { f: 1638, cut: true, s: (f) => dolly(C(0.5, 1.6, 3.4), C(-1.3, 1.0, -1.1), pushK(f, 1638, 0.0024), { fov: 36 }) },
  ],
  // 17: the Hesperus at anchor, Moore on the pier; cut to the rock on the western horizon from Lewis
  17: [
    { f: 1700, s: (f) => dolly([2575, 2.7, 96], [2552, 3.2, 72], pushK(f, 1700, 0.0008), { fov: 34 }) },
    { f: 1822, cut: true, s: (f) => dolly([2640, 30, 140], [-40, 34, 10], pushK(f, 1822, 0.0006), { fov: 10 }) },
  ],
  // 18: the gale: the pier lashed by spray, the Hesperus rolling at her anchor
  18: [{ f: 1843, s: (f) => dolly([2600, 9, 20], [2530, 3, 70], pushK(f, 1843, 0.0014), { fov: 38 }) }],
  // 19: Moore at the window, the storm outside; cut to the waves on the shore; cut again
  19: [
    { f: 1983, s: (f) => dolly(C(-1.3, 1.55, 1.4), C(1.3, 1.45, -2.2), pushK(f, 1983, 0.002), { fov: 38 }) },
    { f: 2028, cut: true, s: (f) => dolly([2548, 5, 190], [2586, 2, 150], pushK(f, 2028, 0.0018), { fov: 34 }) },
    { f: 2060, cut: true, s: (f) => dolly([2540, 3.5, 100], [2578, 1.5, 70], pushK(f, 2060, 0.0018), { fov: 36 }) },
  ],
  // 20: Christmas night: the cottages with their lit windows
  20: [{ f: 2085, s: (f) => dolly([2556, 6, 150], [2604, 3.6, 120], pushK(f, 2085, 0.0016), { fov: 32 }) }],
  // 21: Mary Ducat and the children on the shore, looking west to the rock
  21: [{ f: 2133, s: (f) => dolly([2574, 2.9, 121], [2589, 2.6, 114], pushK(f, 2133, 0.0018), { fov: 34 }) }],
  // 22: 26 December, morning: calm water, smoke rising from the Hesperus
  22: [{ f: 2233, s: (f) => dolly([2600, 22, 150], [2500, 6, 46], pushK(f, 2233, 0.0014), { fov: 30 }) }],
  // 23: on deck: Captain Harvie at the rail; cut to Moore beside him
  23: [
    { f: 2378, s: (f) => { const h = hesOut(f); return dolly(shipPt(h, Math.PI, 15.5, 5.0, -6.5), shipPt(h, Math.PI, 11.5, 4.6, -1.0), pushK(f, 2378, 0.002), { fov: 32 }); } },
    { f: 2452, cut: true, s: (f) => { const h = hesOut(f); return dolly(shipPt(h, Math.PI, 15.8, 5.0, -4.8), shipPt(h, Math.PI, 12.6, 4.6, -0.4), pushK(f, 2452, 0.0022), { fov: 32 }); } },
  ],
  // 24: from the stern over the deck: Eilean Mor rising out of the grey water ahead
  24: [{ f: 2505, s: (f) => { const h = hesIn(f); return { pos: [h[0] + 44, 11, h[2] + 10], look: [h[0] - 240, 40, h[2] - 30], fov: 26 }; } }],
  // 25: close on Harvie: something is wrong; cut to the empty landing and the bare flagstaff
  25: [
    { f: 2625, s: (f) => { const h = hesIn(f); return dolly(shipPt(h, Math.PI, 15.5, 5.0, -6.0), shipPt(h, Math.PI, 9, 4.6, -2.6), pushK(f, 2625, 0.0024), { fov: 30 }); } },
    { f: 2692, cut: true, s: (f) => dolly([430, 24, 110], [100, 34, 26], pushK(f, 2692, 0.0016), { fov: 20 }) },
  ],
};

/** every in-shot cut frame (for shots.json) */
export const CUT_FRAMES = Object.values(CAMS).flatMap((ks) => ks.filter((k) => k.cut).map((k) => k.f));
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);

// ---------------- lens ----------------
/** thin-lens DOF per beat: cInf px at 1080 for infinity (0 = sharp); focus = world point (else the look point) */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },                                              // the rock at sunrise
  { f: 103, cInf: 5, focus: () => [7, TOP + 1.3, 6] },            // the yard
  { f: 183, cInf: 8, focus: () => R(3.0, 1.1, 1.8) },             // Ducat at the desk
  { f: 262, cInf: 12, focus: () => R(3.45, 0.8, 1.66) },          // the slate
  { f: 305, cInf: 6, focus: () => R(0.4, 1.0, 0) },               // the kitchen
  { f: 428, cInf: 10, focus: () => R(1.15, 1.05, 0.1) },          // the logbook
  { f: 470, cInf: 8, focus: () => R(LX + 0.6, 1.6, 0.4) },        // the lamp room
  { f: 635, cInf: 12, focus: () => R(3.4, 0.85, 1.65) },          // the slate alone
  { f: 735, cInf: 0 },                                            // the night sea
  { f: 1044, cInf: 8, focus: (f) => archPt(f, 40.5, 6.9, 0.5) },  // the lookout
  { f: 1100, cInf: 0 },                                           // the islands, the far tower
  { f: 1300, cInf: 7, focus: (f) => archPt(f, 6.2, 11.4, 0) },    // the log on the bridge
  { f: 1400, cInf: 0 },                                           // she sails on, Leith, the rock
  { f: 1638, cInf: 8, focus: () => C(-1.3, 1.0, -1.1) },          // Moore packing
  { f: 1700, cInf: 3, focus: () => [2570, 1.9, 90.2] },           // Moore on the pier
  { f: 1822, cInf: 0 },                                           // the far rock, the gale
  { f: 1988, cInf: 8, focus: () => C(1.0, 1.4, -1.7) },           // Moore at the window
  { f: 2028, cInf: 0 },                                           // the waves, Christmas night
  { f: 2138, cInf: 6, focus: () => [2589, 2.4, 114] },            // the families
  { f: 2238, cInf: 0 },                                           // the calm morning
  { f: 2378, cInf: 8, focus: (f) => shipPt(hesOut(f), Math.PI, 11, 4.6, -1.6) },  // Harvie
  { f: 2452, cInf: 8, focus: (f) => shipPt(hesOut(f), Math.PI, 12.6, 4.6, -0.4) }, // Moore
  { f: 2505, cInf: 0 },                                           // the island ahead
  { f: 2625, cInf: 9, focus: (f) => shipPt(hesIn(f), Math.PI, 9, 4.6, -2.6) },    // Harvie
  { f: 2692, cInf: 0 },                                           // the empty landing
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
/** the island's ground height (re-exported for the cast) */
export { heightAt };
