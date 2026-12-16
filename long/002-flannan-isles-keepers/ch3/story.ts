// Chapter 3 "The Night the Light Went Out": the timeline. Saturday 15 December 1900: an ordinary morning on Eilean Mor,
// the slate, the logbook, the lamp cleaned; the last notes. That night the steamer Archtor passes the islands near
// midnight and sees no light, notes it in her log and sails on. At Breasclete Joseph Moore packs his bag; the Hesperus
// is due on the twentieth, but the weather keeps her in harbour, day after day, through Christmas, while the families
// wait. On the twenty-sixth she sails with Captain Harvie and Moore; the rock rises ahead and the captain sees that
// something is wrong. Shots keyed to words.json (frame = word start x 30, cuts 0-3 frames early); camera grammar as
// the worked example: smootherstep glides, hard cuts on big reframes, every hold creeps (pushK).
import { clamp01, smooth, easeOut } from "../../../src/engine/math";
export const FPS = 30;
export const TOTAL = 2780;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut };

// ---------------- places ----------------
/** Eilean Mor at the origin (shared island.ts frame: sea y = 0, the tower on the y axis, compound ground TOP) */
export const TOP = 62;
export const LAMP: V3 = [0, TOP + 25.6, 0];
export const EL: V3 = [211.6, 1.8, 26.66];          // east landing platform
/** the lighthouse rooms (shared rooms.ts) far away; the Breasclete cottage room (places.ts); the Lewis shore 2.6 km east */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
export const COTTAGE: V3 = [-5000, 0, 0];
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

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "island" | "rooms" | "lewis" | "cottage";
/** night: the moonlit look (the Archtor's night); storm: the dark grey gale at Lewis; the grade still follows `light` */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; night?: boolean; storm?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 103, light: "day", set: "island" },          // Saturday 15 December: the rock in the morning (title card)
  { id: 2, a: 103, b: 183, light: "day", set: "island" },        // the morning begins like any other: the compound
  { id: 3, a: 183, b: 305, light: "day", set: "rooms" },         // nine o'clock: Ducat chalks the readings; cut to the slate
  { id: 4, a: 305, b: 471, light: "day", set: "rooms" },         // the slate, then the big logbook: Marshall copying
  { id: 5, a: 471, b: 636, light: "day", set: "rooms" },         // later: McArthur cleans the lamp, the fountain filled
  { id: 6, a: 636, b: 736, light: "golden", set: "rooms" },      // the last notes: the empty desk in the afternoon light
  { id: 7, a: 736, b: 857, light: "day", set: "island", night: true },  // that night: the Archtor in the Atlantic
  { id: 8, a: 857, b: 980, light: "day", set: "island", night: true },  // from Philadelphia to Leith: along her hull
  { id: 9, a: 980, b: 1101, light: "day", set: "island", night: true }, // the lookout at the bow
  { id: 10, a: 1101, b: 1185, light: "day", set: "island", night: true }, // near midnight: past the Flannan Isles
  { id: 11, a: 1185, b: 1301, light: "day", set: "island", night: true }, // it should be flashing; cut: nothing
  { id: 12, a: 1301, b: 1469, light: "day", set: "island", night: true }, // the ship's log; cut: she sails on
  { id: 13, a: 1469, b: 1579, light: "day", set: "island" },     // three days later: no boat sets out (the empty sea)
  { id: 14, a: 1579, b: 1639, light: "day", set: "lewis" },      // Breasclete: the shore station
  { id: 15, a: 1639, b: 1698, light: "day", set: "cottage" },    // Moore packing his bag
  { id: 16, a: 1698, b: 1849, light: "day", set: "lewis" },      // the Hesperus due on the twentieth; cut: the rock far off
  { id: 17, a: 1849, b: 1989, light: "day", set: "lewis", storm: true }, // the sea has other plans; cut: the ship in harbour
  { id: 18, a: 1989, b: 2092, light: "day", set: "cottage", storm: true }, // the calendar: the twentieth, twenty-first, second
  { id: 19, a: 2092, b: 2139, light: "golden", set: "cottage" },  // Christmas comes and goes
  { id: 20, a: 2139, b: 2240, light: "day", set: "lewis", storm: true }, // the families wait on the shore
  { id: 21, a: 2240, b: 2380, light: "day", set: "lewis" },      // the twenty-sixth: the weather eases, steam up
  { id: 22, a: 2380, b: 2506, light: "day", set: "island" },     // Captain Harvie and Moore at sea
  { id: 23, a: 2506, b: 2626, light: "day", set: "island" },     // the rock rises out of the grey water ahead
  { id: 24, a: 2626, b: TOTAL, light: "day", set: "island" },    // the captain sees something is wrong
];
/** crossfades at the time jumps (into the night, back into the day, into the twenty-sixth) */
export const XFADE: Record<number, number> = { 7: 10, 13: 10, 21: 10 };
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
/** a point in a ship's own frame (bow +x, starboard +z) for a ship at p with yaw */
export const shipLocal = (p: V3, yaw: number, lx: number, ly: number, lz: number): V3 => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [p[0] + lx * c + lz * s, p[1] + ly, p[2] - lx * s + lz * c];
};
/** the Archtor: bow +x (yaw 0), steaming east at about 5 m/s */
export const ARCH_YAW = 0;
export const archAt = (id: number, f: number): V3 => {
  const u = f / FPS;
  if (id <= 9) return [-2300 + 5 * (u - 736 / FPS), 0, 300];          // far out in the Atlantic
  if (id === 10 || id === 11) return [-330 + 5.5 * (u - 1101 / FPS), 0, 640]; // passing south of the islands
  if (id === 12 && f < 1398) return [-2000 + 5 * (u - 1301 / FPS), 0, 300]; // the log (open sea)
  return [260 + 5.5 * (u - 1398 / FPS), 0, 640];                        // sailing on, east, past the dark rock
};
export const archPt = (id: number, f: number, lx: number, ly: number, lz: number) => shipLocal(archAt(id, f), ARCH_YAW, lx, ly, lz);
/** the Hesperus: at anchor off Breasclete (bow toward the islands, -x), then under way west */
export const HES_YAW = Math.PI;
export const HES_ANCHOR: V3 = [2470, 0, 50];
export const hesAt = (id: number, f: number): V3 => {
  if (id <= 21) return HES_ANCHOR;
  const u = (f - 2380) / FPS;
  return [1520 - 5 * u, 0, 70];                                        // west across the open sea toward the rock
};
export const hesPt = (id: number, f: number, lx: number, ly: number, lz: number) => shipLocal(hesAt(id, f), HES_YAW, lx, ly, lz);
/** the light that should have been flashing (shot 11, before the cut at "Instead") */
export const LIT_UNTIL = 1251;
/** the calendar day on the cottage wall (shot 18): 20, 21, 22 (changes only on the cuts) */
export const CAL_CUTS = [2028, 2055];
export const calDay = (f: number) => (f < CAL_CUTS[0] ? 20 : f < CAL_CUTS[1] ? 21 : 22);
/** Marshall crossing the compound toward the door (shot 2) */
export const marshallAt = (f: number): V3 => { const k = (f - 103) / FPS; return [1.2 + 0.75 * k, TOP, 13.5 - 0.6 * k]; };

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
const C = (x: number, y: number, z: number) => at(COTTAGE, x, y, z);
/** a camera fixed in a ship's frame (it rides with her), with a slow push */
const onArch = (id: number, f: number, pos: V3, look: V3, f0: number, rate: number, fov: number): Shot =>
  dolly(archPt(id, f, ...pos), archPt(id, f, ...look), pushK(f, f0, rate), { fov });
const onHes = (id: number, f: number, pos: V3, look: V3, f0: number, rate: number, fov: number): Shot =>
  dolly(hesPt(id, f, ...pos), hesPt(id, f, ...look), pushK(f, f0, rate), { fov });
const SH = lewisH(2591, 121);

const CAMS: Record<number, Key[]> = {
  // 1: the rock in the morning light from the sea, the slowest push (title card)
  1: [{ f: 0, s: (f) => dolly([860, 34, 470], [-10, 58, 6], pushK(f, 0, 0.0011), { fov: 20 }) }],
  // 2: inside the compound: Ducat at the door, Marshall crossing toward him, the tower above
  2: [{ f: 103, s: (f) => truck({ pos: [-7.5, TOP + 1.7, 16.5], look: [5.5, TOP + 2.4, 6.5], fov: 40 }, f, 103, 0.012, -0.006) }],
  // 3: the kitchen: Ducat at the desk with the chalk; cut close on the slate
  3: [
    { f: 183, s: (f) => dolly(R(0.6, 1.65, 4.6), R(3.0, 1.2, 1.8), pushK(f, 183, 0.0022), { fov: 34 }) },
    { f: 238, cut: true, s: (f) => dolly(R(3.1, 1.55, 2.75), R(3.45, 0.8, 1.65), pushK(f, 238, 0.0024), { fov: 30 }) },
  ],
  // 4: Marshall at the table copying the notes into the logbook; cut closer as he writes
  4: [
    { f: 305, s: (f) => dolly(R(0.5, 1.7, 3.8), R(-0.2, 1.0, -0.9), pushK(f, 305, 0.0018), { fov: 34 }) },
    { f: 398, cut: true, s: (f) => dolly(R(0.35, 1.35, 1.2), R(-0.2, 1.1, -0.9), pushK(f, 398, 0.0024), { fov: 32 }) },
  ],
  // 5: the lamp room: McArthur polishing the lens; a slow arc around the brass frame
  5: [{ f: 471, s: (f) => { const a = 0.35 - 0.0012 * (f - 471); return { pos: R(LX + 4.0 * Math.sin(a), 1.95, 4.0 * Math.cos(a)), look: R(LX + 0.3, 1.7, 0), fov: 34 }; } }],
  // 6: the empty desk in the afternoon: the slate, the logbook, the ticking clock (the slowest push)
  6: [{ f: 636, s: (f) => dolly(R(0.6, 1.75, 5.4), R(1.5, 1.35, 0.0), pushK(f, 636, 0.0026), { fov: 44 }) }],
  // 7: night on the open Atlantic: the Archtor steaming east, seen broadside from off her starboard bow
  7: [{ f: 731, s: (f) => { const p = archAt(7, f); return { pos: [p[0] + 75, 11, p[2] + 115], look: [p[0] - 8, 11, p[2]], fov: 30 }; } }],
  // 8: low on the water along her hull toward the bow, riding with her
  8: [{ f: 857, s: (f) => onArch(8, f, [-34, 2.6, 13], [42, 9, 0], 857, 0.0005, 36) }],
  // 9: the lookout at the bow, peering ahead into the dark
  9: [{ f: 980, s: (f) => onArch(9, f, [47.5, 7.2, 3.2], [42, 6.6, 0], 980, 0.0016, 32) }],
  // 10: near midnight: the dark islands behind her as she passes
  10: [{ f: 1101, s: (f) => truck({ pos: [-330, 18, 860], look: [-60, 30, 0], fov: 32 }, f, 1101, 0.12, 0) }],
  // 11: the lantern from the sea: the beam that should be sweeping; cut (same frame) to the dark lantern
  11: [
    { f: 1185, s: (f) => dolly([330, TOP + 6, 560], [0, TOP + 17, 0], pushK(f, 1185, 0.0012), { fov: 8 }) },
    { f: LIT_UNTIL, cut: true, s: (f) => dolly([330, TOP + 6, 560], [0, TOP + 17, 0], pushK(f, 1185, 0.0012), { fov: 8 }) },
  ],
  // 12: the mate writes it in the ship's log on the bridge deck; cut wide: the steamer sails on past the dark rock
  12: [
    { f: 1301, s: (f) => onArch(12, f, [-3.4, 9.5, 8.6], [0.2, 9.0, 3.1], 1301, 0.0022, 32) },
    { f: 1398, cut: true, s: (f) => dolly([560, 22, 960], [180, 26, 330], pushK(f, 1398, 0.0012), { fov: 34 }) },
  ],
  // 13: three days later, by day: the empty grey sea, the rock far off, no boat (a slow truck)
  13: [{ f: 1464, s: (f) => truck({ pos: [980, 7, 820], look: [-20, 40, 0], fov: 16 }, f, 1464, -0.18, 0.12) }],
  // 14: Breasclete: the shore station cottages from the water
  14: [{ f: 1579, s: (f) => dolly([2562, 5.0, 150], [2606, 5.0, 118], pushK(f, 1579, 0.0018), { fov: 34 }) }],
  // 15: inside the cottage: Moore packing his bag on the bed
  15: [{ f: 1639, s: (f) => dolly(C(-0.8, 1.6, 3.6), C(-2.4, 1.0, -1.6), pushK(f, 1639, 0.0024), { fov: 34 }) }],
  // 16: the Hesperus at anchor off the shore; cut to the rock far on the western horizon
  16: [
    { f: 1698, s: (f) => truck({ pos: [2395, 7, 150], look: [2470, 7, 48], fov: 30 }, f, 1698, 0.06, 0) },
    { f: 1794, cut: true, s: (f) => dolly([2690, 34, 230], [-40, 30, 10], pushK(f, 1794, 0.0006), { fov: 11 }) },
  ],
  // 17: the gale: the swell breaking on the Lewis shore; cut to the Hesperus rolling at anchor
  17: [
    { f: 1849, s: (f) => dolly([2556, 4.0, 76], [2582, 1.6, 104], pushK(f, 1849, 0.0018), { fov: 36 }) },
    { f: 1903, cut: true, s: (f) => truck({ pos: [2425, 5.5, 118], look: [2470, 6, 50], fov: 32 }, f, 1903, 0.05, -0.02) },
  ],
  // 18: the calendar on the cottage wall, the storm at the window: the twentieth; cut: the twenty-first; cut: the second
  18: [
    { f: 1989, s: (f) => dolly(C(0.2, 1.75, 2.0), C(-0.4, 1.7, -2.9), pushK(f, 1989, 0.003), { fov: 30 }) },
    { f: CAL_CUTS[0], cut: true, s: (f) => dolly(C(-0.75, 1.72, 1.4), C(-0.4, 1.75, -2.9), pushK(f, CAL_CUTS[0], 0.003), { fov: 30 }) },
    { f: CAL_CUTS[1], cut: true, s: (f) => dolly(C(-0.1, 1.7, 0.9), C(-0.4, 1.75, -2.9), pushK(f, CAL_CUTS[1], 0.003), { fov: 28 }) },
  ],
  // 19: Christmas: Moore alone at the table by the candle, a sprig of holly
  19: [{ f: 2092, s: (f) => dolly(C(2.6, 1.5, 3.0), C(0.9, 1.05, -0.6), pushK(f, 2092, 0.0025), { fov: 32 }) }],
  // 20: the Ducat family on the shore looking out to sea; cut: from along the shore, the empty sea beyond them
  20: [
    { f: 2139, s: (f) => dolly([2580.5, SH + 1.7, 127], [2591, SH + 1.2, 120.5], pushK(f, 2139, 0.002), { fov: 34 }) },
    { f: 2196, cut: true, s: (f) => dolly([2594, SH + 1.6, 133], [2584, SH + 1.0, 118], pushK(f, 2196, 0.0016), { fov: 40 }) },
  ],
  // 21: the twenty-sixth: the weather eases, the Hesperus raising steam at anchor in the morning light
  21: [{ f: 2235, s: (f) => truck({ pos: [2405, 4.5, 135], look: [2470, 9, 50], fov: 30 }, f, 2235, 0.05, 0) }],
  // 22: on the Hesperus' foredeck: Captain Harvie and Joseph Moore, under way
  22: [{ f: 2380, s: (f) => onHes(22, f, [14.5, 5.3, 3.4], [8.2, 4.5, 0], 2380, 0.0016, 34) }],
  // 23: over the bow: Eilean Mor rising out of the grey water ahead
  23: [{ f: 2506, s: (f) => onHes(23, f, [18, 6.2, 1.0], [70, 4, -2], 2506, 0.0008, 18) }],
  // 24: close on the captain; cut: through his eyes, the silent rock and its empty landing
  24: [
    { f: 2626, s: (f) => onHes(24, f, [12.4, 5.0, 1.9], [8.1, 4.75, 0.9], 2626, 0.0026, 30) },
    { f: 2690, cut: true, s: (f) => { const h = hesPt(24, f, 8, 5, 0); return dolly(h, [60, 40, 20], pushK(f, 2690, 0.0012), { fov: 9 }); } },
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
  { f: 103, cInf: 5, focus: () => [6, TOP + 1.3, 7] },           // the compound
  { f: 183, cInf: 9, focus: () => R(2.7, 1.2, 1.9) },            // Ducat at the desk
  { f: 238, cInf: 12, focus: () => R(3.45, 0.8, 1.65) },         // the slate
  { f: 305, cInf: 8, focus: () => R(-0.2, 1.1, -0.9) },             // Marshall
  { f: 471, cInf: 9, focus: () => R(LX + 0.8, 1.6, 0.8) },       // McArthur
  { f: 636, cInf: 10, focus: () => R(3.45, 0.85, 1.8) },         // the desk
  { f: 736, cInf: 0 },                                           // the night sea
  { f: 980, cInf: 8, focus: (f) => archPt(9, f, 42, 6.6, 0) },   // the lookout
  { f: 1101, cInf: 0 },                                          // the pass, the lantern
  { f: 1301, cInf: 9, focus: (f) => archPt(12, f, 0.2, 9.0, 3.1) }, // the log
  { f: 1398, cInf: 0 },                                          // the sea, the shore
  { f: 1639, cInf: 8, focus: () => C(-2.4, 1.0, -1.6) },         // Moore packing
  { f: 1698, cInf: 0 },                                          // the ship, the rock, the gale
  { f: 1989, cInf: 10, focus: () => C(-0.4, 1.75, -2.9) },       // the calendar
  { f: 2092, cInf: 9, focus: () => C(0.9, 1.05, -0.6) },         // Christmas
  { f: 2139, cInf: 7, focus: () => [2591, SH + 1.2, 120.5] },    // the family
  { f: 2196, cInf: 4, focus: () => [2589, SH + 1.1, 119] },      // the family, the sea
  { f: 2240, cInf: 0 },                                          // the ship
  { f: 2380, cInf: 8, focus: (f) => hesPt(22, f, 8.2, 4.5, 0) }, // Harvie and Moore
  { f: 2506, cInf: 0 },                                          // the rock ahead
  { f: 2626, cInf: 9, focus: (f) => hesPt(24, f, 8.1, 4.75, 0.9) }, // Harvie
  { f: 2690, cInf: 0 },                                          // the rock
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
