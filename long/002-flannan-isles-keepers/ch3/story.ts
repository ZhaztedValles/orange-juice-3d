// Chapter 3 "The Night the Light Went Out": the timeline. Saturday 15 December 1900: the morning on Eilean Mor, the
// nine o'clock readings chalked on the slate, the logbook, the lamp cleaned and its fountain filled, the last notes;
// that night the steamer Archtor passes the islands in poor weather and sees no light, logs it and sails on to Leith;
// at Breasclete Joseph Moore packs his bag, the Hesperus is kept in harbour day after day, Christmas comes and goes,
// the families wait; on 26 December Captain Harvie takes the ship out and, around midday, sees that something is
// wrong. Shots keyed to words.json (frame = word start x 30, reactions 0-3 frames early); camera grammar as the
// earlier chapters: smootherstep glides, hard cuts on big reframes, every hold creeps (pushK).
import { clamp01, smooth, easeOut } from "../../../src/engine/math";
import { heightAt } from "../shared/island";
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
export const EO: [number, number] = [0.967, 0.254]; // east landing outward normal
export const ET: [number, number] = [-0.254, 0.967]; // along the east cliff (south-going)
/** the lighthouse rooms (shared rooms.ts) far away; the Breasclete cottage interior; Leith harbour */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
export const COT: V3 = [-5000, 0, 0];
export const LEITH: V3 = [1200, 0, -4000];
export const LEWIS_X = 2600;
/** Lewis ground: a shore rising east from the waterline at x ~ 2578 (gentle hills) */
export const lewisH = (x: number, z: number) => {
  const d = x - 2578 + 6 * Math.sin(z * 0.011 + 0.7);
  return Math.max(-3, Math.min(34, d * 0.13 + (d > 40 ? (d - 40) * 0.06 : 0))) + 0.7 * Math.sin(z * 0.03) * clamp01(d / 30);
};
export const SHORE: V3 = [2600, lewisH(2600, 120), 120];
/** the little stone pier below the cottages: its seaward end (top y 0.9) */
export const PIER: V3 = [SHORE[0] - 36, 0.9, SHORE[2] - 28.25];
/** the Hesperus at anchor in the bay off Breasclete (bow toward -x, into the westerly weather) */
export const HES_BAY: V3 = [2470, 0, 40];
/** the smaller Flannan Isles around Eilean Mor: [x, z, radius, height] */
export const ISLETS: [number, number, number, number][] = [
  [430, -520, 105, 38], [-640, -430, 80, 30], [-790, 430, 70, 26], [-1380, 60, 120, 34], [1150, -950, 60, 22], [-1150, -700, 55, 20],
];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "island" | "rooms" | "cottage" | "lewis" | "leith";
/** night: the dark, wet night of 15 December (the grade still follows `light`) */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; night?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 101, light: "day", set: "island" },                  // Saturday morning: Eilean Mor from the sea (title card)
  { id: 2, a: 101, b: 184, light: "day", set: "rooms" },                 // the morning begins like any other: the kitchen
  { id: 3, a: 184, b: 472, light: "day", set: "rooms" },                 // nine o'clock: Ducat chalks the slate; the logbook
  { id: 4, a: 472, b: 636, light: "day", set: "rooms" },                 // the lamp cleaned, the oil fountain filled
  { id: 5, a: 636, b: 734, light: "golden", set: "rooms" },              // the last notes: the slate in the empty kitchen
  { id: 6, a: 734, b: 858, light: "day", set: "island", night: true },   // that night: the Archtor heading east
  { id: 7, a: 858, b: 980, light: "day", set: "island", night: true },   // from Philadelphia to Leith: along her hull
  { id: 8, a: 980, b: 1100, light: "day", set: "island", night: true },  // poor weather: the crew on lookout
  { id: 9, a: 1100, b: 1185, light: "day", set: "island", night: true }, // near midnight they pass the Flannan Isles
  { id: 10, a: 1185, b: 1300, light: "day", set: "island", night: true }, // it should be flashing; instead, nothing
  { id: 11, a: 1300, b: 1400, light: "day", set: "island", night: true }, // the mate writes it in the ship's log
  { id: 12, a: 1400, b: 1468, light: "day", set: "island", night: true }, // the Archtor sails on
  { id: 13, a: 1468, b: 1578, light: "day", set: "leith" },               // three days later, Leith; no boat sets out
  { id: 14, a: 1578, b: 1640, light: "day", set: "lewis" },               // the shore station at Breasclete
  { id: 15, a: 1640, b: 1698, light: "day", set: "cottage" },             // Joseph Moore packing his bag
  { id: 16, a: 1698, b: 1848, light: "day", set: "lewis" },               // the Hesperus, due on the twentieth
  { id: 17, a: 1848, b: 1903, light: "day", set: "lewis" },               // the sea has other plans: waves over the pier
  { id: 18, a: 1903, b: 1988, light: "day", set: "lewis" },               // day after day: Harvie on the pier
  { id: 19, a: 1988, b: 2090, light: "day", set: "cottage" },             // the calendar: 20, 21, 22 December
  { id: 20, a: 2090, b: 2138, light: "golden", set: "cottage" },          // Christmas comes and goes
  { id: 21, a: 2138, b: 2238, light: "day", set: "lewis" },               // the families wait on the shore
  { id: 22, a: 2238, b: 2380, light: "golden", set: "lewis" },            // 26 December: the Hesperus sails
  { id: 23, a: 2380, b: 2505, light: "day", set: "island" },              // Harvie and Moore on deck
  { id: 24, a: 2505, b: 2625, light: "day", set: "island" },              // Eilean Mor rises out of the grey water
  { id: 25, a: 2625, b: TOTAL, light: "day", set: "island" },             // the captain sees that something is wrong
];
/** crossfades at the time jumps (into the evening, into the night, out of the night to Leith, into Christmas, the 26th) */
export const XFADE: Record<number, number> = { 5: 8, 6: 12, 13: 12, 20: 8, 21: 8, 22: 10 };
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
/** the Archtor steaming east past the south of the islands (shots 6-12), bow +x, about six metres a second */
export const archAt = (f: number): V3 => [-260 + 6 * ((f - 734) / FPS), 0, 560];
/** a point on the Archtor in her own frame (bow +x, port -z, main deck y 5.5) */
export const archPt = (f: number, lx: number, ly: number, lz: number): V3 => { const p = archAt(f); return [p[0] + lx, ly, p[2] + lz]; };
/** shot 10: the light as it should be (beams sweeping) until "Instead" (1253): the cut to the dark lantern */
export const DARK_CUT = 1251;
/** shot 19: the calendar leaves: 20 December, torn to 21 on "twenty first" (2037), to 22 on "twenty second" (2062) */
export const CAL_21 = 2035, CAL_22 = 2060;
export const calDay = (f: number) => (f >= CAL_22 ? 22 : f >= CAL_21 ? 21 : 20);
/** shot 22: the Hesperus steaming out of the bay on the 26th: 0 at anchor .. under way west */
export const hesOutAt = (f: number): V3 => { const u = Math.max(0, (f - 2250) / FPS); return [HES_BAY[0] - 0.12 * u * u - 1.5 * u, 0, HES_BAY[2] + 0.6 * u]; };
/** shots 23-25: the Hesperus on the open sea, heading west toward the island (bow -x, yaw PI) */
export const hesSeaAt = (f: number): V3 => [1320 - 4 * ((f - 2380) / FPS), 0, 92];
/** a point on the Hesperus at sea in her own frame (bow +x, starboard +z, deck y 3.2); yaw PI flips x and z */
export const hesPt = (f: number, lx: number, ly: number, lz: number): V3 => { const p = hesSeaAt(f); return [p[0] - lx, ly, p[2] - lz]; };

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
/** east landing frame: a along the cliff (ET), o out to sea (EO) */
export const ELp = (a: number, y: number, o: number): V3 => [EL[0] + ET[0] * a + EO[0] * o, y, EL[2] + ET[1] * a + EO[1] * o];
/** orbit around the island centre: angle a (radians from +x toward +z), radius r, height y */
const orb = (a: number, r: number, y: number): V3 => [-30 + r * Math.cos(a), y, 10 + r * Math.sin(a)];

const CAMS: Record<number, Key[]> = {
  // 1: a calm grey morning: the island from the sea, a slow arc (the title card)
  1: [{ f: 0, s: (f) => { const a = 0.95 + 0.0006 * f; return { pos: orb(a, 900, 48), look: [-20, 44, 10], fov: 22 }; } }],
  // 2: the kitchen, the three keepers at their morning
  2: [{ f: 101, s: (f) => dolly(R(0.4, 1.75, 6.4), R(-0.4, 1.15, -0.6), pushK(f, 101, 0.0022), { fov: 34 }) }],
  // 3: Ducat at the desk with the chalk; cut close on the slate; glide across to the logbook on "logbook"
  3: [
    { f: 184, s: (f) => dolly(R(1.9, 1.7, 4.6), R(3.2, 1.25, 1.75), pushK(f, 184, 0.002), { fov: 30 }) },
    { f: 238, cut: true, s: (f) => dolly(R(3.35, 1.45, 2.55), R(3.45, 0.8, 1.65), pushK(f, 238, 0.0016), { fov: 30 }) },
    { f: 436, dur: 30, s: (f) => dolly(R(3.3, 1.5, 3.05), R(3.45, 0.82, 2.1), pushK(f, 238, 0.0016), { fov: 32 }) },
  ],
  // 4: the lamp room: Marshall at the lens; cut close on the burner and the brass on "oil"
  4: [
    { f: 472, s: (f) => dolly(R(LX + 1.2, 1.8, 4.8), R(LX - 0.1, 1.6, 0), pushK(f, 472, 0.0018), { fov: 34 }) },
    { f: 584, cut: true, s: (f) => dolly(R(LX + 0.5, 2.1, 2.2), R(LX, 1.9, 0), pushK(f, 584, 0.0025), { fov: 30 }) },
  ],
  // 5: the empty kitchen in the late light, the slate on the desk, the slowest push
  5: [{ f: 632, s: (f) => dolly(R(1.4, 1.65, 5.2), R(3.45, 0.9, 1.65), pushK(f, 632, 0.0026), { fov: 30 }) }],
  // 6: night on the open Atlantic: the Archtor, her lit portholes, heading east (left to right)
  6: [{ f: 728, s: (f) => { const p = archAt(f); return dolly([p[0] - 60, 22, p[2] + 260], [p[0] + 20, 10, p[2]], pushK(f, 728, 0.0012), { fov: 30 }); } }],
  // 7: low along her hull, tracking with her, the funnel smoking above
  7: [{ f: 858, s: (f) => { const p = archAt(f), u = (f - 858) / FPS; return { pos: [p[0] + 52 - 1.2 * u, 5, p[2] + 30], look: [p[0] - 10 - 1.2 * u, 10, p[2]], fov: 34 }; } }],
  // 8: on deck: two of the crew at the port rail, keeping a lookout (the camera just outboard)
  8: [{ f: 980, s: (f) => { const k = pushK(f, 980, 0.0018); const L = archPt(f, 14, 6.6, -5.4); const P = archPt(f, 15.6, 7.0, -10.6); return dolly(P, L, k, { fov: 34 }); } }],
  // 9: the wide: the steamer passing south of the dark islands
  9: [{ f: 1100, s: (f) => { const p = archAt(f); return dolly([p[0] - 40, 30, p[2] + 900], [p[0] - 30, 28, 200], pushK(f, 1100, 0.0012), { fov: 13 }); } }],
  // 10: the lantern from the sea: the light as it should be, sweeping; on "Instead" the same view, dark
  10: [{ f: 1185, s: (f) => dolly([150, 58, 300], [0, TOP + 17, 0], pushK(f, 1185, 0.0012), { fov: 11 }) }],
  // 11: the mate writing it in the ship's log by the deckhouse lamp
  11: [{ f: 1300, s: (f) => { const k = pushK(f, 1300, 0.002); const L = archPt(f, 4, 6.7, -5.3); const P = archPt(f, 6.4, 7.0, -9.6); return dolly(P, L, k, { fov: 32 }); } }],
  // 12: the steamer sails on, away to the east, the dark islands behind (the camera rising away)
  12: [{ f: 1400, s: (f) => { const p = archAt(f); return dolly([p[0] - 170, 18, p[2] - 120], [p[0] + 40, 6, p[2]], 1 / pushK(f, 1400, 0.002), { fov: 28 }); } }],
  // 13: Leith harbour by day: the Archtor at the quay, the warehouses, a slow truck along the water
  13: [{ f: 1462, s: (f) => { const u = f - 1462; return { pos: LE(150 - 0.09 * u, 16, 130), look: LE(-10 - 0.09 * u, 8, -8), fov: 30 }; } }],
  // 14: the Lewis shore: the white cottages of the shore station from the water
  14: [{ f: 1578, s: (f) => dolly([SHORE[0] - 120, 14, SHORE[2] + 40], [SHORE[0] + 4, lewisH(SHORE[0] + 4, SHORE[2]) + 3, SHORE[2]], pushK(f, 1578, 0.0016), { fov: 30 }) }],
  // 15: inside: Moore by the bed, his bag open
  15: [{ f: 1640, s: (f) => dolly(C(0.6, 1.6, 4.4), C(1.3, 1.15, -1.2), pushK(f, 1640, 0.0024), { fov: 32 }) }],
  // 16: the Hesperus at anchor in the bay, the pier in front (a slow push)
  16: [{ f: 1698, s: (f) => dolly([PIER[0] + 12, 8, PIER[2] + 52], [HES_BAY[0] + 10, 5, HES_BAY[2]], pushK(f, 1698, 0.0012), { fov: 30 }) }],
  // 17: low at the pier end: the waves bursting over it
  17: [{ f: 1848, s: (f) => dolly([PIER[0] + 18, 3.2, PIER[2] + 20], [PIER[0] - 2, 1.6, PIER[2] + 1], pushK(f, 1848, 0.002), { fov: 34 }) }],
  // 18: Captain Harvie on the pier, looking out at the weather, the ship rolling behind him
  18: [{ f: 1903, s: (f) => dolly([PIER[0] + 9, 3.0, PIER[2] + 6], [PIER[0] + 2, 2.4, PIER[2] - 0.6], pushK(f, 1903, 0.0022), { fov: 32 }) }],
  // 19: the calendar on the cottage wall (Moore waiting at the window, soft behind)
  19: [{ f: 1988, s: (f) => dolly(C(0.9, 1.75, 1.0), C(1.45, 1.72, -2.45), pushK(f, 1988, 0.0016), { fov: 32 }) }],
  // 20: Christmas: the candle in the window, the Ducat family at the table
  20: [{ f: 2086, s: (f) => dolly(C(-0.4, 1.55, 4.6), C(-1.2, 1.1, -0.9), pushK(f, 2086, 0.0026), { fov: 34 }) }],
  // 21: the families on the shore, looking west for news from the rock (from behind and beside them)
  21: [{ f: 2134, s: (f) => dolly([PIER[0] + 31, lewisH(PIER[0] + 31, PIER[2] + 19) + 2.6, PIER[2] + 19], [PIER[0] + 12, lewisH(PIER[0] + 12, PIER[2] + 4) + 1.6, PIER[2] + 4], pushK(f, 2134, 0.0018), { fov: 34 }) }],
  // 22: the morning of the 26th: the Hesperus gets under way out of the bay
  22: [{ f: 2233, s: (f) => { const p = hesOutAt(f); return dolly([p[0] - 30, 12, p[2] + 120], [p[0] - 10, 6, p[2]], pushK(f, 2233, 0.0010), { fov: 30 }); } }],
  // 23: on the Hesperus's deck: Harvie and Moore at the rail (the camera just outboard, moving with the ship)
  23: [{ f: 2380, s: (f) => { const k = pushK(f, 2380, 0.0018); return dolly(hesPt(f, 13.4, 4.8, 9.6), hesPt(f, 12, 4.4, 3.3), k, { fov: 32 }); } }],
  // 24: low alongside the Hesperus, the island ahead past her bow
  24: [{ f: 2505, s: (f) => { const h = hesSeaAt(f); return { pos: [h[0] + 30, 6.5, h[2] + 44], look: [h[0] - 80, 18, h[2] - 16], fov: 30 }; } }],
  // 25: close on Harvie at the rail, looking ahead; cut on "sees" to what he sees: the empty landing, the bare flagstaff
  25: [
    { f: 2625, s: (f) => dolly(hesPt(f, 13.5, 4.75, 3.6), hesPt(f, 10.5, 4.6, 1.2), pushK(f, 2625, 0.0022), { fov: 30 }) },
    { f: 2674, cut: true, s: (f) => dolly([560, 10, 150], [190, 30, 22], pushK(f, 2674, 0.0016), { fov: 15 }) },
  ],
};

/** every in-shot cut frame (for shots.json) */
export const CUT_FRAMES = Object.values(CAMS).flatMap((ks) => ks.filter((k) => k.cut).map((k) => k.f));
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);

// ---------------- lens ----------------
/** thin-lens DOF per beat: cInf px at 1080 for infinity (0 = sharp); focus = world point (else the look point) */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },                                             // the island
  { f: 101, cInf: 7, focus: () => R(-0.4, 1.2, -0.4) },          // the kitchen
  { f: 184, cInf: 9, focus: () => R(3.0, 1.3, 1.6) },            // Ducat at the desk
  { f: 238, cInf: 12, focus: () => R(3.45, 0.8, 1.65) },         // the slate
  { f: 436, dur: 30, cInf: 12, focus: () => R(3.45, 0.82, 2.1) }, // the logbook
  { f: 472, cInf: 8, focus: () => R(LX - 0.3, 1.6, 0.4) },       // Marshall at the lens
  { f: 584, cInf: 11, focus: () => R(LX, 1.9, 0) },              // the burner
  { f: 636, cInf: 11, focus: () => R(3.45, 0.85, 1.65) },        // the slate, last notes
  { f: 734, cInf: 0 },                                           // the night sea, the steamer
  { f: 980, cInf: 8, focus: (f) => archPt(f, 14, 6.6, -5.4) },   // the lookouts
  { f: 1100, cInf: 0 },                                          // the wide, the lantern
  { f: 1300, cInf: 9, focus: (f) => archPt(f, 4, 6.7, -5.3) },   // the mate and the log
  { f: 1400, cInf: 0 },                                          // sails on, Leith, Lewis
  { f: 1640, cInf: 8, focus: () => C(1.3, 1.15, -0.9) },         // Moore packing
  { f: 1698, cInf: 0 },                                          // the bay, the pier
  { f: 1903, cInf: 7, focus: () => [PIER[0] + 2, 2.4, PIER[2] - 0.6] }, // Harvie on the pier
  { f: 1988, cInf: 10, focus: () => C(1.45, 1.72, -2.45) },      // the calendar
  { f: 2090, cInf: 8, focus: () => C(-1.2, 1.1, -0.6) },         // Christmas
  { f: 2138, cInf: 6, focus: () => [PIER[0] + 17, lewisH(PIER[0] + 17, PIER[2] + 6) + 1.2, PIER[2] + 6] }, // the families
  { f: 2238, cInf: 0 },                                          // the Hesperus sails
  { f: 2380, cInf: 8, focus: (f) => hesPt(f, 12, 4.4, 3.3) },     // Harvie and Moore on deck
  { f: 2505, cInf: 0 },                                          // alongside, the island ahead
  { f: 2625, cInf: 9, focus: (f) => hesPt(f, 10.5, 4.6, 1.2) },  // Harvie close
  { f: 2674, cInf: 0 },                                          // the empty landing
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** helpers the cast uses */
export const ground = (x: number, z: number): V3 => [x, heightAt(x, z), z];
export const lewisGround = (x: number, z: number): V3 => [x, lewisH(x, z), z];
