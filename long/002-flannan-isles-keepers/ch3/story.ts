// Chapter 3 "The Night the Light Went Out": the timeline. Saturday 15 December 1900: the morning on Eilean Mor, the
// nine o'clock readings chalked on the slate, the lamp cleaned and the fountain filled (the last notes); that night the
// steamer Archtor passes the island in poor weather and sees no light, notes it in her log and sails on to Leith;
// at Breasclete Joseph Moore packs his bag, but storms keep the Hesperus in harbour past the twentieth, past
// Christmas; on the twenty sixth Captain Harvie sails with Moore, Eilean Mor rises ahead and something is wrong.
// Shots keyed to words.json (frame = word start x 30, reactions 0-3 frames early); camera grammar as the worked
// example: smootherstep glides, hard cuts on big reframes, every hold creeps (pushK).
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
export const EL: V3 = [211.6, 1.8, 26.66];          // east landing platform
/** the lighthouse rooms (shared rooms.ts) far away; the port of Leith far to the north; the Lewis shore 2.6 km east */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
export const LEITH: V3 = [0, 0, -3800];             // the quay edge (the dock water lies at z > LEITH z)
export const LEWIS_X = 2600;
/** Lewis ground: a shore rising east from the waterline at x ~ 2578 (gentle hills) */
export const lewisH = (x: number, z: number) => {
  const d = x - 2578 + 6 * Math.sin(z * 0.011 + 0.7);
  return Math.max(-3, Math.min(34, d * 0.13 + (d > 40 ? (d - 40) * 0.06 : 0))) + 0.7 * Math.sin(z * 0.03) * clamp01(d / 30);
};
/** the Breasclete shore station (a row of keepers' cottages, doors toward the sea at x = 2604) */
export const SHORE: V3 = [2600, lewisH(2600, 120), 120];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
/** a point on Lewis dy above the ground (or the water), by offset from the shore station */
export const SG = (dx: number, dy: number, dz: number): V3 => { const x = SHORE[0] + dx, z = SHORE[2] + dz; return [x, Math.max(0, lewisH(x, z)) + dy, z]; };
/** the Breasclete pier (top y 1.0) and where the Hesperus lies alongside it, bow to the sea (-x) */
export const PIER = { x0: 2526, x1: 2586, z0: 89.5, z1: 93.5, top: 1.0 };
export const HES_PIER: V3 = [2548, 0, 84.6];

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "island" | "rooms" | "lewis" | "leith";
/** night: 15 December (no moon, poor weather) or Christmas night; storm: the gales at Breasclete; rain: streaks on the lens */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; night?: boolean; storm?: boolean; rain?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 100, light: "day", set: "island" },                   // 15 December 1900: the rock in the morning (title card)
  { id: 2, a: 100, b: 183, light: "day", set: "island" },                 // the morning like any other: the keepers at the house
  { id: 3, a: 183, b: 305, light: "day", set: "rooms" },                  // nine o'clock; Ducat chalks the readings on the slate
  { id: 4, a: 305, b: 470, light: "day", set: "rooms" },                  // the slate and the big logbook
  { id: 5, a: 470, b: 635, light: "day", set: "rooms" },                  // the lamp cleaned, the oil fountain filled
  { id: 6, a: 635, b: 735, light: "golden", set: "rooms" },               // the last notes: the slate alone on the desk
  { id: 7, a: 735, b: 855, light: "day", set: "island", night: true, rain: true },   // that night: the Archtor heading east
  { id: 8, a: 855, b: 978, light: "day", set: "island", night: true, rain: true },   // from Philadelphia, bound for Leith
  { id: 9, a: 978, b: 1100, light: "day", set: "island", night: true, rain: true },  // the lookouts on deck in the rain
  { id: 10, a: 1100, b: 1183, light: "day", set: "island", night: true, rain: true }, // near midnight they pass the islands
  { id: 11, a: 1183, b: 1300, light: "day", set: "island", night: true, rain: true }, // the dark lantern; "nothing"
  { id: 12, a: 1300, b: 1398, light: "day", set: "island", night: true, rain: true }, // the note in the ship's log
  { id: 13, a: 1398, b: 1468, light: "day", set: "island", night: true, rain: true }, // the Archtor sails on
  { id: 14, a: 1468, b: 1578, light: "day", set: "leith" },               // Leith three days later; no boat for the island
  { id: 15, a: 1578, b: 1697, light: "day", set: "lewis" },               // Breasclete: Moore packing his bag
  { id: 16, a: 1697, b: 1850, light: "day", set: "lewis" },               // the Hesperus at the pier, due on the twentieth
  { id: 17, a: 1850, b: 1990, light: "day", set: "lewis", storm: true, rain: true },  // the sea has other plans; kept in harbour
  { id: 18, a: 1990, b: 2090, light: "day", set: "lewis", storm: true, rain: true },  // the twentieth, the twenty first, the twenty second
  { id: 19, a: 2090, b: 2138, light: "day", set: "lewis", night: true },  // Christmas night at the cottages
  { id: 20, a: 2138, b: 2238, light: "day", set: "lewis" },               // the families wait for news from the rock
  { id: 21, a: 2238, b: 2375, light: "day", set: "lewis" },               // the twenty sixth: the weather eases, she sails
  { id: 22, a: 2375, b: 2500, light: "day", set: "island" },              // Captain Harvie, Joseph Moore on board
  { id: 23, a: 2500, b: 2620, light: "day", set: "island" },              // Eilean Mor rises out of the grey water
  { id: 24, a: 2620, b: TOTAL, light: "day", set: "island" },             // the captain sees that something is wrong
];
/** crossfades at the time and place jumps (afternoon, into the night, to Leith, to Christmas night and out of it) */
export const XFADE: Record<number, number> = { 6: 8, 7: 10, 14: 10, 19: 10, 20: 10 };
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
/** the Archtor, bow +x, heading east: far out in the open ocean (shots 7-9), then passing north of the island (10-13) */
export const archAt = (f: number): V3 => f < 1100 ? [-2600 + 6 * ((f - 735) / FPS), 0, -1500] : [-470 + 6 * ((f - 1100) / FPS), 0, -400];
/** a point on the Archtor in her own frame (bow +x, starboard +z, deck y 5.5) at frame f (no yaw: she heads east) */
export const archPt = (f: number, lx: number, ly: number, lz: number): V3 => { const p = archAt(f); return [p[0] + lx, ly, p[2] + lz]; };
/** the Archtor moored at Leith (shot 14), bow +x along the quay */
export const ARCH_LEITH: V3 = [10, 0, LEITH[2] + 7.4];
/** 26 December: the Hesperus leaves the pier on "sail" (2357) and, at sea, steams west toward the island (shots 22-24) */
export const SAIL = 2322;
/** the Hesperus at the pier (shots 16-18, 21), easing away from it after SAIL */
export const hesPierAt = (f: number): V3 => { const u = Math.max(0, f - SAIL) / FPS; return [HES_PIER[0] - 0.55 * u * u, 0, HES_PIER[2] - 0.08 * u * u]; };
export const hesAt = (f: number): V3 => [1350 - 2.6 * ((f - 2375) / FPS), 0, 60];
/** a point on the Hesperus at sea in her own frame (bow +x = world -x, starboard +z = world -z, deck y 3.2) */
export const hesPt = (f: number, lx: number, ly: number, lz: number): V3 => { const p = hesAt(f); return [p[0] - lx, ly, p[2] - lz]; };
/** the clock in the kitchen: nine o'clock on the readings (shot 3) */
export const CLOCK_H = 9.0;
/** Harvie's face changes on the cut to the close-up (2705, "wrong") */
export const WRONG = 2705;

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
const R = (x: number, y: number, z: number) => at(ROOMS, x, y, z);
const LT = (x: number, y: number, z: number) => at(LEITH, x, y, z);
/** a gentle sea roll for cameras on board */
const roll = (f: number, a = 0.012) => a * Math.sin(T(f) * 0.9);

const CAMS: Record<number, Key[]> = {
  // 1: the rock in the cold morning from the south-east sea, slow push (title card on top)
  1: [{ f: 0, s: (f) => dolly([560, 60, 640], [-30, 50, 20], pushK(f, 0, 0.0012), { fov: 20 }) }],
  // 2: the compound in the morning: Ducat at the open door, Marshall and McArthur crossing the yard
  2: [{ f: 100, s: (f) => dolly([-1.0, TOP + 1.9, 15.8], [6.5, TOP + 1.4, 6.8], pushK(f, 100, 0.0018), { fov: 32 }) }],
  // 3: the kitchen clock at nine; cut to Ducat at the desk chalking the slate
  3: [
    { f: 183, s: (f) => dolly(R(-0.45, 2.05, -1.2), R(-0.6, 2.13, -2.9), pushK(f, 183, 0.002), { fov: 30 }) },
    { f: 240, cut: true, s: (f) => dolly(R(2.9, 1.65, 4.6), R(3.4, 1.15, 1.4), pushK(f, 240, 0.0022), { fov: 30 }) },
  ],
  // 4: the desk: Ducat with the slate, Marshall with the big logbook; closer on the logbook as he copies
  4: [
    { f: 305, s: (f) => dolly(R(3.3, 1.7, 5.4), R(3.45, 1.2, 1.3), pushK(f, 305, 0.0016), { fov: 32 }) },
    { f: 429, cut: true, s: (f) => dolly(R(3.15, 1.62, 3.2), R(3.75, 1.4, 1.1), pushK(f, 429, 0.0025), { fov: 30 }) },
  ],
  // 5: the lamp room by day: McArthur polishing the lens; cut to Ducat filling the oil fountain
  5: [
    { f: 470, s: (f) => dolly(R(LX - 0.6, 1.8, 4.8), R(LX - 0.3, 1.6, 0), pushK(f, 470, 0.0018), { fov: 32 }) },
    { f: 579, cut: true, s: (f) => dolly(R(LX + 2.3, 1.7, 3.4), R(LX + 0.8, 1.35, 0.7), pushK(f, 579, 0.0025), { fov: 30 }) },
  ],
  // 6: the afternoon: the slate alone on the desk, the slowest push
  6: [{ f: 631, s: (f) => dolly(R(3.0, 1.5, 3.5), R(3.45, 0.85, 1.65), pushK(f, 631, 0.0022), { fov: 30 }) }],
  // 7: night, the open Atlantic: the Archtor wide, her port lights in the rain
  7: [{ f: 730, s: (f) => { const p = archAt(f); return dolly([p[0] + 150, 26, p[2] + 240], [p[0] - 10, 8, p[2]], pushK(f, 730, 0.0012), { fov: 28 }); } }],
  // 8: low alongside her bow, travelling with her
  8: [{ f: 855, s: (f) => { const p = archAt(f); return { pos: [p[0] + 58, 3.2, p[2] + 30 - 0.03 * (f - 855)], look: [p[0] + 5, 9, p[2]], fov: 34, roll: roll(f, 0.01) }; } }],
  // 9: on deck: the lookouts at the starboard rail in the rain
  9: [{ f: 978, s: (f) => dolly(archPt(f, 25.4, 7.25, 9.6), archPt(f, 22.6, 6.85, 4.8), pushK(f, 978, 0.0016), { fov: 32, roll: roll(f) }) }],
  // 10: near midnight: the dark island in the foreground, the steamer's lights passing beyond
  10: [{ f: 1100, s: (f) => dolly([560, 46, -250], [-130, 18, -220], pushK(f, 1100, 0.0014), { fov: 30 }) }],
  // 11: the dark lantern in the rain, tilting up; cut to the lookout: nothing
  11: [
    { f: 1183, s: (f) => dolly([7.5, TOP + 19.5, 10.5], [0, TOP + 26.5, 0], pushK(f, 1183, 0.0018), { fov: 34 }) },
    { f: 1250, cut: true, s: (f) => dolly(archPt(f, 25.6, 7.15, 8.6), archPt(f, 23.6, 7.0, 4.9), pushK(f, 1250, 0.0025), { fov: 30, roll: roll(f) }) },
  ],
  // 12: the mate writes it in the ship's log under a deck lantern
  12: [{ f: 1300, s: (f) => dolly(archPt(f, 6.6, 7.1, 8.4), archPt(f, 4.0, 6.85, 4.9), pushK(f, 1300, 0.0022), { fov: 30, roll: roll(f) }) }],
  // 13: from the dark gallery: the steamer's lights moving away to the east
  13: [{ f: 1398, s: (f) => { const p = archAt(f); return dolly([-3.2, GALLERY[1] + 1.4, -4.4], [p[0] + 20, 12, p[2]], pushK(f, 1398, 0.0008), { fov: 22 }); } }],
  // 14: Leith, three days later: the Archtor at the quay; cut to the island alone in the grey sea
  14: [
    { f: 1463, s: (f) => dolly(LT(95, 9, 95), LT(0, 8, -6), pushK(f, 1463, 0.0014), { fov: 30 }) },
    { f: 1518, cut: true, s: (f) => dolly([620, 30, 260], [120, 22, 20], pushK(f, 1518, 0.0012), { fov: 24 }) },
  ],
  // 15: Breasclete: Moore packing his bag by his cottage door; closer on his hands and the bag
  15: [
    { f: 1578, s: (f) => dolly(SG(-6.0, 1.9, 3.6), SG(2.4, 1.2, -0.6), pushK(f, 1578, 0.0018), { fov: 30 }) },
    { f: 1663, cut: true, s: (f) => dolly(SG(-1.0, 1.7, 1.4), SG(2.4, 1.15, -0.9), pushK(f, 1663, 0.0025), { fov: 30 }) },
  ],
  // 16: the Hesperus alongside the pier, from the hill; gliding down toward the water
  16: [
    { f: 1697, s: (f) => dolly(SG(30, 14, 34), [HES_PIER[0], 4, HES_PIER[2]], pushK(f, 1697, 0.0012), { fov: 30 }) },
    { f: 1790, dur: 50, s: (f) => dolly(SG(4, 6, -6), [HES_PIER[0] - 10, 5, HES_PIER[2]], pushK(f, 1790, 0.0012), { fov: 32 }) },
  ],
  // 17: the gale: waves bursting on the Lewis rocks; cut to the Hesperus pitching at the pier
  17: [
    { f: 1850, s: (f) => dolly(SG(-12, 4.0, -60), SG(-30, 2.0, -68), pushK(f, 1850, 0.002), { fov: 32, roll: 0.012 * Math.sin(T(f) * 1.3) }) },
    { f: 1905, cut: true, s: (f) => dolly([2512, 5.5, 116], [HES_PIER[0], 4.5, HES_PIER[2]], pushK(f, 1905, 0.0015), { fov: 32 }) },
  ],
  // 18: Moore at his door in the rain; cut to the ship still at the pier; cut to Moore close
  18: [
    { f: 1990, s: (f) => dolly(SG(-8.5, 2.0, 6.5), SG(2.4, 1.5, -0.4), pushK(f, 1990, 0.0016), { fov: 32 }) },
    { f: 2034, cut: true, s: (f) => dolly([2590, 3.2, 70], [HES_PIER[0], 5, HES_PIER[2] + 2], pushK(f, 2034, 0.0018), { fov: 30 }) },
    { f: 2060, cut: true, s: (f) => dolly(SG(-0.6, 1.72, 1.6), SG(3.0, 1.6, 0.1), pushK(f, 2060, 0.0025), { fov: 30 }) },
  ],
  // 19: Christmas night: the row of cottages, lit windows
  19: [{ f: 2085, s: (f) => dolly(SG(-34, 4.5, 40), SG(4, 2.5, 8), pushK(f, 2085, 0.0015), { fov: 30 }) }],
  // 20: Mary Ducat and the children at their door; cut over their shoulders to the far rock on the horizon
  20: [
    { f: 2133, s: (f) => dolly(SG(-3.6, 1.6, -11.6), SG(2.6, 1.1, -12.4), pushK(f, 2133, 0.0022), { fov: 32 }) },
    { f: 2189, cut: true, s: (f) => dolly(SG(-6, 3.2, -13), [-40, 50, 10], pushK(f, 2189, 0.0005), { fov: 8 }) },
  ],
  // 21: the morning of the twenty sixth: calmer sea, the Hesperus raising steam at the pier, then moving off
  21: [
    { f: 2238, s: (f) => dolly(SG(-4, 8, -10), [HES_PIER[0] - 2, 4, HES_PIER[2] + 2], pushK(f, 2238, 0.0012), { fov: 30 }) },
    { f: 2320, dur: 55, s: (f) => dolly(SG(-2, 12, -4), [HES_PIER[0] - 30, 4, HES_PIER[2] - 2], pushK(f, 2320, 0.0012), { fov: 32 }) },
  ],
  // 22: on the Hesperus at sea: Captain Harvie on the foredeck; cut wider as Moore stands beside him
  22: [
    { f: 2375, s: (f) => dolly(hesPt(f, 13.5, 5.0, 2.6), hesPt(f, 9.0, 4.75, 1.4), pushK(f, 2375, 0.0018), { fov: 30, roll: roll(f) }) },
    { f: 2456, cut: true, s: (f) => dolly(hesPt(f, 15.5, 5.0, 3.2), hesPt(f, 9.0, 4.6, 0.6), pushK(f, 2456, 0.0018), { fov: 32, roll: roll(f) }) },
  ],
  // 23: over the bow: Eilean Mor rising out of the grey water ahead, a slow telephoto push
  23: [{ f: 2500, s: (f) => { const p = hesPt(f, 23.5, 6.2, 0); return dolly(p, [-40, 40, 10], pushK(f, 2500, 0.0004), { fov: 12, roll: roll(f, 0.008) }); } }],
  // 24: Harvie at the rail, looking ahead; cut to the island through his glass: no flag; cut to Harvie close
  24: [
    { f: 2620, s: (f) => dolly(hesPt(f, 14.5, 5.0, 3.8), hesPt(f, 10.5, 4.8, 1.0), pushK(f, 2620, 0.002), { fov: 30, roll: roll(f) }) },
    { f: 2676, cut: true, s: (f) => dolly(hesPt(f, 20, 7.0, 0), [FLAGSTAFF[0] + 8, TOP + 4, FLAGSTAFF[2]], pushK(f, 2676, 0.0006), { fov: 2.6 }) },
    { f: 2705, cut: true, s: (f) => dolly(hesPt(f, 12.9, 4.9, 2.6), hesPt(f, 10.5, 4.45, 1.0), pushK(f, 2705, 0.0028), { fov: 30, roll: roll(f) - 0.03 }) },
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
  { f: 100, cInf: 6, focus: () => [8.2, TOP + 1.5, 6.0] },       // the compound
  { f: 183, cInf: 10, focus: () => R(-0.6, 2.13, -2.9) },        // the clock
  { f: 240, cInf: 10, focus: () => R(3.45, 1.2, 1.25) },         // Ducat at the desk
  { f: 305, cInf: 8, focus: () => R(3.45, 1.2, 1.2) },           // the two at the desk
  { f: 429, cInf: 12, focus: () => R(3.7, 1.4, 1.1) },
  { f: 470, cInf: 10, focus: () => R(LX - 0.9, 1.6, 0.6) },      // lamp room
  { f: 579, cInf: 12, focus: () => R(LX + 1.0, 1.4, 1.1) },
  { f: 635, cInf: 12, focus: () => R(3.45, 0.82, 1.65) },        // the slate
  { f: 735, cInf: 0 },                                           // night sea
  { f: 978, cInf: 8, focus: (f) => archPt(f, 22.6, 6.85, 4.8) },  // the lookouts
  { f: 1100, cInf: 0 },                                          // the passing
  { f: 1250, cInf: 12, focus: (f) => archPt(f, 23.6, 7.0, 4.9) }, // the lookout close
  { f: 1300, cInf: 10, focus: (f) => archPt(f, 4.0, 6.85, 4.9) }, // the log
  { f: 1398, cInf: 0 },                                          // the lights recede, Leith, the island
  { f: 1578, cInf: 8, focus: () => SG(2.4, 1.2, -0.6) },         // Moore packing
  { f: 1663, cInf: 12, focus: () => SG(2.4, 1.15, -0.9) },
  { f: 1697, cInf: 0 },                                          // the pier, the gale
  { f: 1990, cInf: 7, focus: () => SG(2.4, 1.5, -0.2) },         // Moore at the door
  { f: 2034, cInf: 0 },
  { f: 2060, cInf: 12, focus: () => SG(3.0, 1.6, 0.1) },
  { f: 2090, cInf: 0 },                                          // Christmas night
  { f: 2138, cInf: 9, focus: () => SG(2.6, 1.2, -12.4) },         // the family
  { f: 2189, cInf: 0 },                                          // the far rock, the sailing
  { f: 2375, cInf: 9, focus: (f) => hesPt(f, 9.0, 4.75, 1.4) },  // Harvie
  { f: 2456, cInf: 7, focus: (f) => hesPt(f, 9.0, 4.6, 0.6) },
  { f: 2500, cInf: 0 },                                          // the island ahead
  { f: 2620, cInf: 9, focus: (f) => hesPt(f, 10.5, 4.8, 1.0) },
  { f: 2676, cInf: 0 },
  { f: 2705, cInf: 12, focus: (f) => hesPt(f, 10.5, 4.85, 1.0) },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export { T };
