// Chapter 3 "The Night the Light Went Out": the timeline. Saturday 15 December 1900 on Eilean Mor (the slate, the
// logbook, the lamp cleaned and filled); that night the steamer Archtor crosses toward Leith and passes the islands
// with no light showing; the crew note it and sail on; at Breasclete Joseph Moore packs his bag, but storms keep the
// Hesperus in harbour past Christmas; on 26 December she finally sails, and Captain Harvie sees the island ahead.
// Shots keyed to words.json (frame = word start x 30, reactions 0-3 frames early); camera grammar as the worked
// example: smootherstep glides, hard cuts on big reframes, every hold creeps (pushK).
import { clamp01, smooth, easeOut } from "../../../src/engine/math";
import { heightAt } from "../shared/island";
export const FPS = 30;
export const TOTAL = 2780;
export type V3 = [number, number, number];
export { clamp01, smooth, easeOut, heightAt };

// ---------------- places ----------------
/** Eilean Mor at the origin (shared island.ts frame: sea y = 0, the tower on the y axis, compound ground TOP) */
export const TOP = 62;
export const GALLERY: V3 = [0, TOP + 23.3, 0];
/** the lighthouse rooms (shared rooms.ts) far away; the Lewis shore 2.6 km east */
export const ROOMS: V3 = [5000, 0, 0];
export const LX = 34; // lamp room centre x in the rooms frame
export const LEWIS_X = 2600;
/** Lewis ground: a shore rising east from the waterline at x ~ 2578 (gentle hills) */
export const lewisH = (x: number, z: number) => {
  const d = x - 2578 + 6 * Math.sin(z * 0.011 + 0.7);
  return Math.max(-3, Math.min(34, d * 0.13 + (d > 40 ? (d - 40) * 0.06 : 0))) + 0.7 * Math.sin(z * 0.03) * clamp01(d / 30);
};
/** the Breasclete shore station: a row of keepers' cottages by the water (doors toward -x), a little stone pier */
export const SHORE: V3 = [2600, lewisH(2600, 120), 120];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
/** a point on Lewis dy above the ground (or the water), by offset from the shore station */
export const SG = (dx: number, dy: number, dz: number): V3 => { const x = SHORE[0] + dx, z = SHORE[2] + dz; return [x, Math.max(0, lewisH(x, z)) + dy, z]; };

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "island" | "rooms" | "lewis";
/** night: the moonlit blue look; storm: the dark grey gale; the grade still follows `light` */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; night?: boolean; storm?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 186, light: "day", set: "island" },                      // Saturday 15 December: the island (title card)
  { id: 2, a: 186, b: 306, light: "day", set: "rooms" },                     // a keeper chalks the weather on the slate
  { id: 3, a: 306, b: 474, light: "day", set: "rooms" },                     // the slate, then the big logbook
  { id: 4, a: 474, b: 638, light: "day", set: "rooms" },                     // the lamp cleaned, the oil fountain filled
  { id: 5, a: 638, b: 738, light: "golden", set: "island" },                 // the last notes: dusk over the island
  { id: 6, a: 738, b: 859, light: "day", set: "island", night: true },       // that night, the Archtor heading east
  { id: 7, a: 859, b: 981, light: "day", set: "island", night: true },       // from Philadelphia, bound for Leith
  { id: 8, a: 981, b: 1103, light: "day", set: "island", night: true },      // the crew keep a sharp lookout
  { id: 9, a: 1103, b: 1187, light: "day", set: "island", night: true },     // near midnight, they pass the Flannan Isles
  { id: 10, a: 1187, b: 1253, light: "day", set: "island", night: true },    // the lighthouse should be flashing
  { id: 11, a: 1253, b: 1302, light: "day", set: "island", night: true },    // instead, there is nothing
  { id: 12, a: 1302, b: 1401, light: "day", set: "island", night: true },    // the crew note it in the ship's log
  { id: 13, a: 1401, b: 1470, light: "day", set: "island", night: true },    // the Archtor sails on
  { id: 14, a: 1470, b: 1517, light: "day", set: "lewis" },                  // three days later, she reaches port
  { id: 15, a: 1517, b: 1581, light: "day", set: "island" },                 // no boat sets out for the island
  { id: 16, a: 1581, b: 1700, light: "day", set: "lewis" },                  // Breasclete: Moore packing his bag
  { id: 17, a: 1700, b: 1795, light: "day", set: "lewis" },                  // the Hesperus due to leave on the 20th
  { id: 18, a: 1795, b: 1851, light: "day", set: "island" },                 // to swap him with one of the men on the rock
  { id: 19, a: 1851, b: 1991, light: "day", set: "lewis", storm: true },     // the sea has other plans: the gale
  { id: 20, a: 1991, b: 2093, light: "day", set: "lewis", storm: true },     // the 20th, 21st, 22nd pass
  { id: 21, a: 2093, b: 2141, light: "day", set: "lewis", night: true },     // Christmas comes and goes
  { id: 22, a: 2141, b: 2241, light: "day", set: "lewis" },                  // the families wait for news
  { id: 23, a: 2241, b: 2382, light: "golden", set: "lewis" },               // 26 December: the weather eases
  { id: 24, a: 2382, b: 2508, light: "day", set: "island" },                 // Harvie and Moore on board
  { id: 25, a: 2508, b: 2628, light: "day", set: "island" },                 // Eilean Mor rises out of the grey water
  { id: 26, a: 2628, b: TOTAL, light: "day", set: "island" },                // the captain sees something is wrong
];
/** crossfades at the time jumps (to dusk, into the night, the imagined light and back, to day, to Christmas and back) */
export const XFADE: Record<number, number> = { 5: 10, 6: 10, 10: 8, 11: 8, 14: 10, 21: 8, 22: 8 };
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
/** a point in a ship's own frame (bow +x, port -z... as the shared ships: lx along, ly up, lz across), ship at p, yaw */
export const onShip = (p: V3, yaw: number, lx: number, ly: number, lz: number): V3 => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [p[0] + lx * c + lz * s, p[1] + ly, p[2] - lx * s + lz * c];
};
/** the Archtor far out on the open Atlantic (shots 6-8, 12), heading east (yaw 0) */
export const archOpen = (f: number): V3 => [-2700 + 5.5 * ((f - 738) / FPS), 0, 300];
/** the Archtor passing south of the islands near midnight (shots 9, 13), heading east */
export const archPass = (f: number): V3 => [-300 + 5.5 * ((f - 1103) / FPS), 0, 640];
/** the Archtor three days later in daylight, nearing land (shot 14) */
export const archDay = (f: number): V3 => [2200 + 5.0 * ((f - 1470) / FPS), 0, -420];
/** the Hesperus: lying off the pier head at Breasclete (shots 17, 19, 20), then leaving (shot 23), yaw 0 = bow toward the shore */
export const HES_PIER: V3 = [2536, 0, 91.75];
export const hesLeave = (f: number): V3 => [HES_PIER[0] - 2.2 * Math.max(0, (f - 2280) / FPS) * smooth((f - 2280) / 60), 0, HES_PIER[2]];
/** at sea on 26 December, steaming west toward the island (shots 24-26), yaw PI = bow toward -x */
export const HES_YAW = Math.PI;
export const hesSea = (f: number): V3 => [1500 - 2.4 * ((f - 2382) / FPS), 0, 92];
export const hesBob = (t: number) => 0.12 * Math.sin(t * 0.9);
/** a point on the Hesperus at sea (with her gentle bob) */
export const hesPt = (f: number, lx: number, ly: number, lz: number): V3 => {
  const p = hesSea(f); return onShip([p[0], hesBob(f / FPS), p[2]], HES_YAW, lx, ly, lz);
};
/** a point on the Archtor (open sea) */
export const archPt = (f: number, lx: number, ly: number, lz: number): V3 => {
  const p = archOpen(f); return onShip([p[0], 0.15 * Math.sin((f / FPS) * 0.7), p[2]], 0, lx, ly, lz);
};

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
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
/** the night tower shot (10 lit, 11 dark): one continuous camera across the crossfade */
const towerNight = (f: number): Shot => dolly([470, 40, 420], [0, 74, 0], pushK(f, 1183, 0.0016), { fov: 12 });

const CAMS: Record<number, Key[]> = {
  // 1: the island from the sea on a quiet grey morning, slow arc (title card on top)
  1: [{ f: 0, s: (f) => { const a = 0.9 + 0.00045 * f; return { pos: orb(a, 900, 60), look: [-20, 46, 10], fov: 22 }; } }],
  // 2: the kitchen desk: Marshall chalks the readings on the slate; cut close on the slate
  2: [
    { f: 182, s: (f) => dolly(R(2.8, 1.55, 5.2), R(3.45, 1.4, 1.4), pushK(f, 182, 0.002), { fov: 30 }) },
    { f: 262, cut: true, s: (f) => dolly(R(3.3, 1.55, 2.55), R(3.45, 0.8, 1.65), pushK(f, 262, 0.0025), { fov: 30 }) },
  ],
  // 3: the kitchen: Ducat at the table copying into the logbook, McArthur at the stove; cut closer on Ducat
  3: [
    { f: 306, s: (f) => dolly(R(0.9, 1.65, 4.8), R(-0.4, 1.25, -0.8), pushK(f, 306, 0.0018), { fov: 32 }) },
    { f: 401, cut: true, s: (f) => dolly(R(0.45, 1.6, 2.1), R(0.05, 1.45, -0.55), pushK(f, 401, 0.0025), { fov: 30 }) },
  ],
  // 4: the lamp room: McArthur polishing the lens; cut to Ducat filling the oil fountain
  4: [
    { f: 474, s: (f) => dolly(R(LX - 0.4, 1.8, 4.6), R(LX - 0.3, 1.6, 0), pushK(f, 474, 0.0018), { fov: 32 }) },
    { f: 578, cut: true, s: (f) => dolly(R(LX + 2.4, 1.7, 3.4), R(LX + 0.8, 1.35, 0.9), pushK(f, 578, 0.0025), { fov: 30 }) },
  ],
  // 5: dusk: the island against the last light, the slowest push
  5: [{ f: 633, s: (f) => dolly(orb(2.35, 820, 34), [-20, 58, 6], pushK(f, 633, 0.0012), { fov: 20 }) }],
  // 6: night on the open Atlantic: alongside the Archtor, her port lights glowing
  6: [{ f: 733, s: (f) => { const p = archOpen(f); return dolly(add(p, -34, 9, 78), add(p, 12, 9, 0), pushK(f, 733, 0.0012), { fov: 32 }); } }],
  // 7: high above: the little steamer alone on the dark ocean, rising away
  7: [{ f: 859, s: (f) => { const p = archOpen(f); return dolly(add(p, -150, 120, 190), add(p, 30, 0, 0), 1 / pushK(f, 859, 0.0018), { fov: 30 }); } }],
  // 8: on the foredeck: two seamen keep the lookout into the dark
  8: [{ f: 981, s: (f) => dolly(archPt(f, 20.2, 7.0, 4.2), archPt(f, 25, 6.6, 0.4), pushK(f, 981, 0.002), { fov: 30 }) }],
  // 9: near midnight: the steamer passes, the dark island beyond her
  9: [{ f: 1103, s: (f) => { const p = archPass(f); return { pos: [p[0] + 80, 12, p[2] + 130], look: [p[0] + 30, 20, p[2] - 130], fov: 32 }; } }],
  // 10-11: the tower from the sea at night: lit as it should be, then dark (one camera across the crossfade)
  10: [{ f: 1183, s: towerNight }],
  11: [{ f: 1249, s: towerNight }],
  // 12: by the bridge: the officer writes it in the ship's log under the lamp
  12: [{ f: 1302, s: (f) => dolly(archPt(f, 15.2, 7.2, 4.6), archPt(f, 11, 6.85, 1.4), pushK(f, 1302, 0.0022), { fov: 30 }) }],
  // 13: the Archtor sails on: from low behind her, her lights drawing away past the dark island
  13: [{ f: 1401, s: (f) => { const p = archPass(f); return { pos: [-430 - 0.6 * (f - 1401), 9, 700], look: [p[0], 8, p[2]], fov: 26 }; } }],
  // 14: three days later in daylight: the steamer near the coast
  14: [{ f: 1465, s: (f) => { const p = archDay(f); return dolly(add(p, -60, 12, -120), add(p, 30, 10, 0), pushK(f, 1465, 0.0015), { fov: 30 }); } }],
  // 15: no boat sets out: the island alone on the grey sea
  15: [{ f: 1517, s: (f) => dolly([-760, 40, -620], [-30, 44, 10], pushK(f, 1517, 0.0014), { fov: 22 }) }],
  // 16: Breasclete from the water: the cottages; cut to Moore at his door with his kit bag
  16: [
    { f: 1581, s: (f) => dolly(SG(-62, 7, -34), SG(2, 3, 2), pushK(f, 1581, 0.0018), { fov: 30 }) },
    { f: 1638, cut: true, s: (f) => dolly(SG(-6, 1.9, 3.8), SG(2.6, 1.3, -0.2), pushK(f, 1638, 0.002), { fov: 30 }) },
  ],
  // 17: the Hesperus at the pier head below the cottages
  17: [{ f: 1700, s: (f) => dolly(SG(-6, 9, -2), [2540, 4, 92], pushK(f, 1700, 0.0016), { fov: 34 }) }],
  // 18: the three keepers at the gate, the sea behind
  18: [{ f: 1795, s: (f) => dolly([1.4, TOP + 1.7, 27], [0, TOP + 1.5, 18.6], pushK(f, 1795, 0.0022), { fov: 30 }) }],
  // 19: the gale: spray over the pier and the rolling ship; cut low and close on her
  19: [
    { f: 1851, s: (f) => dolly(SG(-8, 7, -52), [2548, 3, 92], pushK(f, 1851, 0.0015), { fov: 34 }) },
    { f: 1903, cut: true, s: (f) => dolly([2512, 3.5, 58], [2534, 5, 91], pushK(f, 1903, 0.0018), { fov: 32 }) },
  ],
  // 20: Moore at his door in the storm; cut to the breakers on the shore; cut close on Moore
  20: [
    { f: 1991, s: (f) => dolly(SG(-6, 1.9, 3.8), SG(2.6, 1.35, -0.2), pushK(f, 1991, 0.002), { fov: 30 }) },
    { f: 2029, cut: true, s: (f) => dolly(SG(-14, 3, 14), SG(-28, 1, -4), pushK(f, 2029, 0.002), { fov: 34 }) },
    { f: 2058, cut: true, s: (f) => dolly(SG(-1.6, 1.62, 1.7), SG(2.8, 1.55, 0.1), pushK(f, 2058, 0.0025), { fov: 30 }) },
  ],
  // 21: Christmas night: the cottages, warm windows, smoke from the chimneys
  21: [{ f: 2089, s: (f) => dolly(SG(-44, 6, 26), SG(4, 2.6, 2), pushK(f, 2089, 0.0018), { fov: 30 }) }],
  // 22: the families on the shore, looking west to the rock
  22: [{ f: 2137, s: (f) => dolly(SG(-31, 1.7, 4), SG(-18.5, 1.25, 0.6), pushK(f, 2137, 0.0018), { fov: 32 }) }],
  // 23: 26 December, the morning calm: the Hesperus casts off and steams out
  23: [{ f: 2241, s: (f) => dolly(SG(-14, 6, -46), [2532, 6, 92], pushK(f, 2241, 0.0012), { fov: 32 }) }],
  // 24: on deck: Captain Harvie, Joseph Moore beside him
  24: [{ f: 2382, s: (f) => dolly(hesPt(f, 15.5, 5.0, 6.4), hesPt(f, 9.2, 4.5, 1.0), pushK(f, 2382, 0.002), { fov: 32 }) }],
  // 25: from the bow: Eilean Mor rising out of the grey water ahead
  25: [{ f: 2508, s: (f) => { const p = hesPt(f, 21, 6.2, 2.2), l: V3 = [-20, 40, 12]; return dolly(p, l, 1, { fov: 16 - 4 * (1 - pushK(f, 2508, 0.004)) }); } }],
  // 26: close on Harvie; cut to the long lens: the tower, the house, no flag
  26: [
    { f: 2628, s: (f) => dolly(hesPt(f, 13.2, 4.95, 4.6), hesPt(f, 9.2, 4.55, 2.2), pushK(f, 2628, 0.0025), { fov: 30 }) },
    { f: 2690, cut: true, s: (f) => { const p = hesPt(f, 8, 9, 2); return { pos: p, look: [-2, TOP + 17, 4], fov: 4.2 - 0.6 * (1 - pushK(f, 2690, 0.01)) }; } },
  ],
};

/** every in-shot cut frame (for shots.json) */
export const CUT_FRAMES = Object.values(CAMS).flatMap((ks) => ks.filter((k) => k.cut).map((k) => k.f));
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);

// ---------------- lens ----------------
/** thin-lens DOF per beat: cInf px at 1080 for infinity (0 = sharp); focus = world point (else the look point) */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },                                           // the island
  { f: 186, cInf: 10, focus: () => R(3.45, 1.3, 1.3) },        // Marshall at the slate
  { f: 262, cInf: 12, focus: () => R(3.45, 0.8, 1.65) },       // the slate
  { f: 306, cInf: 8, focus: () => R(0.05, 1.3, -0.55) },       // the kitchen
  { f: 401, cInf: 12, focus: () => R(0.05, 1.45, -0.55) },     // Ducat close
  { f: 474, cInf: 10, focus: () => R(LX - 1.0, 1.5, 0.9) },    // the lens
  { f: 578, cInf: 12, focus: () => R(LX + 1.0, 1.4, 1.15) },   // the oil
  { f: 638, cInf: 0 },                                         // dusk, the night sea
  { f: 981, cInf: 9, focus: (f) => archPt(f, 23, 6.6, 0) },    // the lookout
  { f: 1103, cInf: 0 },                                        // the passing, the tower
  { f: 1302, cInf: 10, focus: (f) => archPt(f, 11, 6.8, 1.4) }, // the log
  { f: 1401, cInf: 0 },                                        // sails on, day, the island
  { f: 1638, cInf: 8, focus: () => SG(3.0, 1.3, 0.2) },        // Moore at his door
  { f: 1700, cInf: 0 },                                        // the ship at the pier
  { f: 1795, cInf: 8, focus: () => [0, TOP + 1.5, 19] },       // the keepers at the gate
  { f: 1851, cInf: 0 },                                        // the gale
  { f: 1991, cInf: 8, focus: () => SG(3.0, 1.35, 0.2) },       // Moore in the storm
  { f: 2029, cInf: 0 },                                        // the breakers
  { f: 2058, cInf: 12, focus: () => SG(3.0, 1.55, 0.2) },      // Moore close
  { f: 2093, cInf: 0 },                                        // Christmas night
  { f: 2141, cInf: 7, focus: () => SG(-18.5, 1.2, 0.6) },      // the families
  { f: 2241, cInf: 0 },                                        // the ship leaves
  { f: 2382, cInf: 9, focus: (f) => hesPt(f, 9.2, 4.5, 1.0) }, // Harvie and Moore
  { f: 2508, cInf: 0 },                                        // the island ahead
  { f: 2628, cInf: 11, focus: (f) => hesPt(f, 9.2, 4.6, 2.2) }, // Harvie close
  { f: 2690, cInf: 0 },                                        // the long lens
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
