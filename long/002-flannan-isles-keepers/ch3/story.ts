// Chapter 3 "The Night the Light Went Out": the timeline. Saturday 15 December 1900 on Eilean Mor (the slate, the
// logbook, the lamp cleaned), the steamer Archtor passing the dark island near midnight, Leith three days later, Joseph
// Moore waiting at Breasclete while storms keep the Hesperus in harbour, Christmas, the families on Lewis, and the
// sailing on 26 December. Shots keyed to words.json (frame = word start x 30, reactions 0-3 frames early); camera
// grammar as the worked example: smootherstep glides, hard cuts on big reframes, every hold creeps (pushK).
import { clamp01, smooth, easeOut } from "../../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2780;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- places ----------------
/** Eilean Mor at the origin (shared island.ts frame: sea y = 0, the tower on the y axis, compound ground TOP) */
export const TOP = 62;
export const DOOR_OUT: V3 = [8.2, TOP, 5.95];
/** the lighthouse rooms (shared rooms.ts), Moore's cottage room at Breasclete and the Archtor's chart room, far away */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
export const COT: V3 = [-5000, 0, 0];
export const CHART: V3 = [-5000, 0, 80];
/** Lewis 2.6 km east of the rock (the same shore as chapter 2) */
export const LEWIS_X = 2600;
export const lewisH = (x: number, z: number) => {
  const d = x - 2578 + 6 * Math.sin(z * 0.011 + 0.7);
  return Math.max(-3, Math.min(34, d * 0.13 + (d > 40 ? (d - 40) * 0.06 : 0))) + 0.7 * Math.sin(z * 0.03) * clamp01(d / 30);
};
/** the Breasclete shore station (a row of keepers' cottages by the water) */
export const SHORE: V3 = [2600, lewisH(2600, 120), 120];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
/** a point on Lewis dy above the ground (or the water), by offset from the shore station */
export const SG = (dx: number, dy: number, dz: number): V3 => { const x = SHORE[0] + dx, z = SHORE[2] + dz; return [x, Math.max(0, lewisH(x, z)) + dy, z]; };
/** the stone pier at Breasclete: runs along x from the shore out to sea, top at PIER_Y */
export const PIER = { x0: 2526, x1: 2592, z0: 88, z1: 92 };
export const PIER_Y = 1.2;
/** the Hesperus lying alongside the pier (bow +x, toward the shore) */
export const HES_PIER: V3 = [2544, 0, 83];
/** Leith: the quay edge runs along x at z = LEITH[2]; the town is north (-z); the Archtor moored south of the quay */
export const LEITH: V3 = [1200, 0, -3200];
export const QUAY_Y = 2.0;
export const ARCH_QUAY: V3 = [1220, 0, -3192];

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "island" | "rooms" | "lewis" | "leith" | "cottage" | "chart";
/** night: moonlit blue (the Archtor's night); storm: the dark grey days of the gale (the grade still follows `light`) */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; night?: boolean; storm?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 103, light: "day", set: "island" },              // Saturday 15 December: the rock in the morning (title card)
  { id: 2, a: 103, b: 186, light: "day", set: "island" },            // the morning begins like any other: the compound
  { id: 3, a: 186, b: 307, light: "day", set: "rooms" },             // nine o'clock: a keeper chalks the readings on the slate
  { id: 4, a: 307, b: 474, light: "day", set: "rooms" },             // the slate on the desk; Ducat copies into the logbook
  { id: 5, a: 474, b: 639, light: "day", set: "rooms" },             // the lamp cleaned, the oil fountain filled
  { id: 6, a: 639, b: 739, light: "day", set: "rooms" },             // the last notes: the empty kitchen, the slate
  { id: 7, a: 739, b: 860, light: "day", set: "island", night: true },   // that night: the Archtor heading east
  { id: 8, a: 860, b: 982, light: "day", set: "island", night: true },   // her crew on deck: Philadelphia to Leith
  { id: 9, a: 982, b: 1104, light: "day", set: "island", night: true },  // poor weather: the lookout at the bow
  { id: 10, a: 1104, b: 1187, light: "day", set: "island", night: true }, // near midnight, passing the Flannan Isles
  { id: 11, a: 1187, b: 1303, light: "day", set: "island", night: true }, // the dark tower; the lookout sees nothing
  { id: 12, a: 1303, b: 1401, light: "day", set: "chart" },          // the ship's log: the light is not working
  { id: 13, a: 1401, b: 1471, light: "day", set: "island", night: true }, // the Archtor sails on
  { id: 14, a: 1471, b: 1581, light: "day", set: "leith" },          // Leith, three days later; no boat for the island
  { id: 15, a: 1581, b: 1700, light: "day", set: "cottage" },        // Breasclete: Moore packing his bag
  { id: 16, a: 1700, b: 1851, light: "day", set: "lewis" },          // the Hesperus at the pier; the rock far off
  { id: 17, a: 1851, b: 1991, light: "day", set: "lewis", storm: true }, // the sea has other plans: the gale
  { id: 18, a: 1991, b: 2141, light: "day", set: "cottage" },        // the twentieth, the twenty first, the twenty second; Christmas
  { id: 19, a: 2141, b: 2242, light: "day", set: "lewis" },          // the families wait for news from the rock
  { id: 20, a: 2242, b: 2382, light: "day", set: "lewis" },          // 26 December: the weather eases; Moore to the ship
  { id: 21, a: 2382, b: 2508, light: "day", set: "island" },         // Captain Harvie takes the Hesperus out, Moore on board
  { id: 22, a: 2508, b: 2628, light: "day", set: "island" },         // around midday Eilean Mor rises ahead
  { id: 23, a: 2628, b: TOTAL, light: "day", set: "island" },        // the captain sees that something is wrong
];
/** crossfades at the time jumps (into the night, out of the night to Leith, back to the morning of the 26th) */
export const XFADE: Record<number, number> = { 7: 12, 14: 10, 20: 10 };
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
/** the Archtor at sea, bow +x, steaming east at 6 m/s south of the island */
export const archtorAt = (f: number): V3 => [-480 + 6 * ((f - 1104) / FPS), 0, 700];
/** the Hesperus at sea on 26 December, bow -x (toward the rock), 5 m/s */
export const HES_SEA_YAW = Math.PI;
export const hesSeaAt = (f: number): V3 => [720 - 5 * ((f - 2382) / FPS), 0, 60];
/** a point on the Hesperus at sea, from ship-local (bow +x) coordinates */
export const hesPt = (f: number, lx: number, ly: number, lz: number): V3 => { const h = hesSeaAt(f); return [h[0] - lx, ly, h[2] - lz]; };
/** a point on the Archtor at sea, from ship-local coordinates (no yaw) */
export const archPt = (f: number, lx: number, ly: number, lz: number): V3 => { const a = archtorAt(f); return [a[0] + lx, ly, a[2] + lz]; };
/** the calendar on Moore's wall (shot 18): the day shown, changing on the cuts */
export const CAL_CUTS = [2030, 2057];
export const calDay = (f: number) => (f < 1991 ? 19 : f < 2030 ? 20 : f < 2057 ? 21 : 22);
/** Christmas (shot 18 from 2094): the candle on the table is lit */
export const XMAS = 2094;
/** Harvie's face changes on "sees" behind a blink (shot 23) */
export const SEES = 2685;
/** Moore walking along the pier (shot 20): x along the pier */
export const mooreWalkX = (f: number) => 2591 - 1.15 * ((f - 2242) / FPS);
/** Marshall crossing the compound (shot 2) */
export const marshallWalk = (f: number): [number, number] => { const u = (f - 103) / FPS; return [5.6 - 0.75 * u, 8.2 + 0.62 * u]; };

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
/** push-in factor since f0 (rate per frame) */
const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const R = (x: number, y: number, z: number) => at(ROOMS, x, y, z);
const C = (x: number, y: number, z: number) => at(COT, x, y, z);
const H = (x: number, y: number, z: number) => at(CHART, x, y, z);
const A = archPt;

const CAMS: Record<number, Key[]> = {
  // 1: the rock from the north-west in the grey morning, slow push (title card on top)
  1: [{ f: 0, s: (f) => dolly([-760, 80, -620], [-30, 48, 10], pushK(f, 0, 0.0012), { fov: 20 }) }],
  // 2: inside the compound: Ducat at the door, McArthur by the house, Marshall crossing toward the gate
  2: [{ f: 103, s: (f) => dolly([-1.5, TOP + 1.9, 15.6], [5.4, TOP + 1.4, 6.6], pushK(f, 103, 0.0016), { fov: 32 }) }],
  // 3: the kitchen desk: Marshall chalks the readings; cut closer on "chalks"
  3: [
    { f: 186, s: (f) => dolly(R(1.2, 1.7, 5.0), R(2.6, 1.2, 0.6), pushK(f, 186, 0.0018), { fov: 32 }) },
    { f: 238, cut: true, s: (f) => dolly(R(3.3, 1.55, 3.6), R(3.45, 1.3, 1.3), pushK(f, 238, 0.0022), { fov: 30 }) },
  ],
  // 4: the slate on the desk, from above; cut to Ducat copying into the logbook at the table
  4: [
    { f: 307, s: (f) => dolly(R(3.7, 1.75, 2.9), R(3.45, 0.8, 1.7), pushK(f, 307, 0.0016), { fov: 30 }) },
    { f: 399, cut: true, s: (f) => dolly(R(0.9, 1.6, 3.8), R(0.0, 1.25, -0.4), pushK(f, 399, 0.002), { fov: 30 }) },
  ],
  // 5: the lamp room: McArthur polishes the lens; cut closer on Ducat filling the oil fountain
  5: [
    { f: 474, s: (f) => dolly(R(LX - 0.4, 1.8, 4.8), R(LX - 0.2, 1.6, 0), pushK(f, 474, 0.0018), { fov: 32 }) },
    { f: 596, cut: true, s: (f) => dolly(R(LX + 2.1, 1.7, 3.4), R(LX + 0.9, 1.35, 0.9), pushK(f, 596, 0.0022), { fov: 30 }) },
  ],
  // 6: the empty kitchen in the afternoon light, creeping toward the slate on the desk
  6: [{ f: 639, s: (f) => dolly(R(-1.6, 1.75, 4.9), R(2.8, 0.95, 1.2), pushK(f, 639, 0.0024), { fov: 34 }) }],
  // 7: night: the Archtor from abeam, tracking with her
  7: [{ f: 733, s: (f) => { const a = archtorAt(f); return dolly([a[0] + 40, 20, a[2] + 150], [a[0] - 5, 8, a[2]], pushK(f, 733, 0.0012), { fov: 30 }); } }],
  // 8: on deck: two seamen at the rail
  8: [{ f: 860, s: (f) => dolly(A(f, 6.8, 7.5, 11.5), A(f, 9.6, 6.9, 5.3), pushK(f, 860, 0.0018), { fov: 30 }) }],
  // 9: the lookout at the bow in the spray; cut closer on "lookout"
  9: [
    { f: 982, s: (f) => dolly(A(f, 29, 8.6, 6.5), A(f, 35.5, 7.0, 0), pushK(f, 982, 0.0016), { fov: 30 }) },
    { f: 1052, cut: true, s: (f) => dolly(A(f, 32.6, 7.4, 3.6), A(f, 35.6, 7.0, -0.1), pushK(f, 1052, 0.002), { fov: 30 }) },
  ],
  // 10: wide: the steamer passing, the dark island behind her
  10: [{ f: 1104, s: (f) => { const a = archtorAt(f); return dolly([a[0] - 60, 18, a[2] + 190], [a[0] + 250, 30, a[2] - 600], pushK(f, 1104, 0.001), { fov: 34 }); } }],
  // 11: the dark lantern against the moonlit sky; cut to the lookout: nothing
  11: [
    { f: 1187, s: (f) => dolly([-70, TOP + 12, 110], [0, TOP + 21, 0], pushK(f, 1187, 0.002), { fov: 30 }) },
    { f: 1251, cut: true, s: (f) => dolly(A(f, 33.2, 7.4, 3.4), A(f, 35.6, 7.0, -0.1), pushK(f, 1251, 0.0025), { fov: 30 }) },
  ],
  // 12: the chart room: the mate writes in the ship's log by the lamp
  12: [{ f: 1303, s: (f) => dolly(H(0.9, 1.6, 3.6), H(0, 1.25, -0.5), pushK(f, 1303, 0.0022), { fov: 32 }) }],
  // 13: the Archtor sails on, away to the east, the island dark behind
  13: [{ f: 1401, s: (f) => { const a = archtorAt(f); return dolly([a[0] - 170, 26, a[2] + 90], [a[0] + 40, 10, a[2] - 30], pushK(f, 1401, 0.0012), { fov: 30 }); } }],
  // 14: Leith: the Archtor at the quay; cut to the island alone in the grey sea
  14: [
    { f: 1465, s: (f) => dolly([ARCH_QUAY[0] - 95, 16, ARCH_QUAY[2] + 75], [ARCH_QUAY[0] + 15, 9, ARCH_QUAY[2] - 22], pushK(f, 1465, 0.0015), { fov: 30 }) },
    { f: 1516, cut: true, s: (f) => dolly([880, 240, 880], [-40, 30, 10], 1 / pushK(f, 1516, 0.0012), { fov: 24 }) },
  ],
  // 15: Moore's room at Breasclete: packing his bag; closer on "bag"
  15: [
    { f: 1581, s: (f) => dolly(C(1.0, 1.65, 4.4), C(0, 1.15, -0.5), pushK(f, 1581, 0.0018), { fov: 32 }) },
    { f: 1671, cut: true, s: (f) => dolly(C(0.4, 1.5, 2.3), C(0.05, 1.25, -0.6), pushK(f, 1671, 0.0022), { fov: 30 }) },
  ],
  // 16: the Hesperus alongside the pier; cut to the far rock on the horizon on "one of the men on the rock"
  16: [
    { f: 1700, s: (f) => dolly([2470, 15, 160], [2552, 6, 86], pushK(f, 1700, 0.0014), { fov: 32 }) },
    { f: 1811, cut: true, s: (f) => dolly(SG(-21, 3.2, 0.5), [-40, 50, 10], pushK(f, 1811, 0.0006), { fov: 8 }) },
  ],
  // 17: the gale: breakers on the Lewis shore; cut to Harvie on the pier by his rocking ship
  17: [
    { f: 1851, s: (f) => dolly([2540, 4, 150], [2578, 2, 112], pushK(f, 1851, 0.002), { fov: 32, roll: 0.02 }) },
    { f: 1903, cut: true, s: (f) => dolly([2577, 2.9, 97.5], [2567, 2.5, 90.0], pushK(f, 1903, 0.0018), { fov: 34 }) },
  ],
  // 18: the calendar on Moore's wall: 20, then 21, then 22 (each on a cut); Christmas: Moore by the candle
  18: [
    { f: 1991, s: (f) => dolly(C(0.4, 1.6, 2.8), C(-1.2, 1.3, -1.9), pushK(f, 1991, 0.002), { fov: 32 }) },
    { f: 2030, cut: true, s: (f) => dolly(C(-2.7, 1.75, 0.4), C(-2.1, 1.65, -2.4), pushK(f, 2030, 0.0025), { fov: 30 }) },
    { f: 2057, cut: true, s: (f) => dolly(C(1.8, 1.75, 4.2), C(-0.8, 1.2, -1.2), pushK(f, 2057, 0.0018), { fov: 32 }) },
    { f: XMAS - 2, cut: true, s: (f) => dolly(C(0.6, 1.3, 1.9), C(0.0, 1.05, -0.6), pushK(f, XMAS - 2, 0.002), { fov: 30 }) },
  ],
  // 19: Mary Ducat and the children at their door; over their shoulders to the far rock
  19: [
    { f: 2141, s: (f) => dolly(SG(-3.2, 1.6, 13.4), SG(2.6, 1.1, 13), pushK(f, 2141, 0.0022), { fov: 32 }) },
    { f: 2198, cut: true, s: (f) => dolly(SG(5.5, 2.4, 13.6), [-40, 50, 10], pushK(f, 2198, 0.0005), { fov: 9 }) },
  ],
  // 20: the morning of the 26th: calm, the Hesperus raising steam; Moore walks down the pier
  20: [{ f: 2237, s: (f) => dolly([2601, 3.4, 99], [2568, 3.6, 85], pushK(f, 2237, 0.0014), { fov: 34 }) }],
  // 21: the Hesperus at sea: Harvie on deck; cut to Moore at the rail
  21: [
    { f: 2382, s: (f) => dolly(hesPt(f, 15.0, 5.0, -5.8), hesPt(f, 11, 4.4, 1.0), pushK(f, 2382, 0.0018), { fov: 30 }) },
    { f: 2454, cut: true, s: (f) => dolly(hesPt(f, -9.5, 5.0, -9.8), hesPt(f, -14, 4.5, -3.4), pushK(f, 2454, 0.002), { fov: 30 }) },
  ],
  // 22: behind the bow, the rock rising out of the grey water ahead
  22: [{ f: 2508, s: (f) => dolly(hesPt(f, 12, 9.5, -3), hesPt(f, 120, 20, -10), 1, { fov: 26 }) },
    { f: 2540, dur: 80, s: (f) => ({ pos: hesPt(f, 14, 8.6, -3), look: [-30, 40, 10], fov: 20 }) }],
  // 23: Harvie close (the face falls on "sees"); cut to the rock through the glass: no flag, nobody, the lamp dark
  23: [
    { f: 2628, s: (f) => dolly(hesPt(f, 13.9, 4.75, -0.3), hesPt(f, 11, 4.45, 1.0), pushK(f, 2628, 0.0025), { fov: 30 }) },
    { f: 2700, cut: true, s: (f) => dolly(hesPt(f, 12, 8, 0), [0, TOP + 12, 10], pushK(f, 2700, 0.0006), { fov: 7 }) },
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
  { f: 103, cInf: 5, focus: () => [6.5, TOP + 1.5, 7.5] },       // the compound
  { f: 186, cInf: 9, focus: () => R(3.45, 1.3, 1.25) },          // Marshall at the desk
  { f: 238, cInf: 12, focus: () => R(3.45, 1.3, 1.25) },
  { f: 307, cInf: 12, focus: () => R(3.45, 0.8, 1.65) },         // the slate
  { f: 399, cInf: 9, focus: () => R(0, 1.3, -0.7) },             // Ducat and the logbook
  { f: 474, cInf: 10, focus: () => R(LX - 0.6, 1.6, 0.6) },      // lamp room
  { f: 596, cInf: 12, focus: () => R(LX + 1.0, 1.35, 1.0) },
  { f: 639, cInf: 9, focus: () => R(3.45, 0.85, 1.65) },         // the empty kitchen, the slate
  { f: 739, cInf: 0 },                                           // the Archtor at night
  { f: 860, cInf: 8, focus: (f) => archPt(f, 9.6, 7.0, 5.4) },   // the seamen
  { f: 982, cInf: 6, focus: (f) => archPt(f, 35.5, 7.0, 0) },    // the lookout
  { f: 1052, cInf: 12, focus: (f) => archPt(f, 35.6, 7.0, 0) },
  { f: 1104, cInf: 0 },                                          // passing the island, the dark tower
  { f: 1251, cInf: 12, focus: (f) => archPt(f, 35.6, 7.0, 0) },  // the lookout
  { f: 1303, cInf: 10, focus: () => at(CHART, 0, 1.3, -0.6) },   // the chart room
  { f: 1401, cInf: 0 },                                          // sails on, Leith, the island
  { f: 1581, cInf: 9, focus: () => C(0, 1.25, -0.8) },           // Moore packing
  { f: 1671, cInf: 12, focus: () => C(0, 1.3, -0.8) },
  { f: 1700, cInf: 0 },                                          // the Hesperus at the pier, the far rock
  { f: 1851, cInf: 3, focus: () => [2578, 2, 112] },             // breakers
  { f: 1903, cInf: 7, focus: () => [2572, 2.6, 90] },            // Harvie on the pier
  { f: 1991, cInf: 8, focus: () => C(-2.1, 1.6, -2.4) },         // the calendar
  { f: 2057, cInf: 7, focus: () => C(-0.2, 1.0, -0.8) },
  { f: XMAS - 2, cInf: 12, focus: () => C(0, 1.1, -0.8) },       // Moore by the candle
  { f: 2141, cInf: 9, focus: () => SG(2.6, 1.2, 13) },           // the family
  { f: 2198, cInf: 0 },                                          // the far rock
  { f: 2237, cInf: 5, focus: (f) => [mooreWalkX(f), PIER_Y + 1.3, 90] }, // Moore on the pier
  { f: 2382, cInf: 8, focus: (f) => hesPt(f, 11, 4.6, 1.0) },   // Harvie on deck
  { f: 2454, cInf: 9, focus: (f) => hesPt(f, -14, 4.5, -3.4) },  // Moore at the rail
  { f: 2508, cInf: 0 },                                          // the rock ahead
  { f: 2628, cInf: 12, focus: (f) => hesPt(f, 11, 4.75, 1.0) }, // Harvie close
  { f: 2700, cInf: 0 },                                          // the rock
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export { T };
