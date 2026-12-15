// Chapter 3 cast: who stands where in every shot, plus the one-off effect cards (spray on the rocks and over the pier
// in the gale, the lantern by the Archtor's log). Shared presets come from ../shared/cast; the chapter-only person (the
// Archtor's mate who writes the dark light into the ship's log) is built here from a shared seaman with his own face.
import { Pen, Expr } from "../../../src/engine/toon";
import { fxPuff } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, lidAt, setStageLight } from "../../../src/engine/cards";
import { Char, put, DUCAT, MARSHALL, MCARTHUR, MOORE, HARVIE, MRS_DUCAT, ducatChild, islander, seaman, worker } from "../shared/cast";
import { FPS, SHOTS, TOP, DOOR_OUT, ROOMS, LX, at, AL, HL, SG, shoreX, smooth, V3 } from "./story";

/** the Archtor's mate (chapter-only): a seaman's jersey and cap, his own face */
const MATE: Char = { i: 362, okey: "archMate", o: { ...seaman(0).o, beard: undefined, moustache: "#3a2a20", cap: "#1f2638" }, scale: 1, expr: "stern" };

// ---------------- effect drawings ----------------
const glowDisc = (p: Pen) => { for (let k = 0; k < 6; k++) p.ell(128, 128, 120 - k * 18, 120 - k * 18, `rgba(255,214,150,${0.06 + k * 0.05})`, 0); };

// ---------------- helpers ----------------
type Out = Stage;
const fxAt = (out: Out, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
/** spray bursting against the rocks: a puff growing and fading every `per` seconds */
const spray = (out: Out, t: number, x: number, y: number, z: number, per: number, ph: number, size = 3) => {
  const u = (((t + ph) % per) + per) % per / 1.4;
  if (u >= 1) return;
  const uq = q(u, 30), sz = size * (0.4 + 0.8 * Math.sqrt(u));
  fxAt(out, `puff${uq}`, 300, 300, (p) => fxPuff(p, uq), x, y + 0.6 * size * u, z, sz, sz, 0, true);
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);
const look = (k: number) => q(k, 4);

// ---------------- per shot ----------------
/** 2: the morning on the rock: Ducat at the house door, Marshall crossing the yard, McArthur by the tower */
const morning = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, ...DOOR_OUT, { fo: { expr: "smile", facing: -1 } });
  const u = (f - 96) / FPS, x = 0.6 + 0.9 * u;
  put(cam, out, t, MARSHALL, x, TOP, 10.6 - 0.12 * u, { walk: { dx: 1, dz: -0.13, phase: (u * 0.9) % 1 }, so: { expr: "smile" }, fo: { expr: "smile" } });
  put(cam, out, t, MCARTHUR, -2.4, TOP, 8.2, { fo: { expr: "smile_closed", facing: 1, look: 1 } });
};

/** 3: nine o'clock: Marshall chalks the readings at the kitchen desk (gone after the cut to the slate) */
const slateNine = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 279) put(cam, out, t, MARSHALL, ...R(3.45, 1.25), { fo: { expr: "smile_closed", prop: "book", tilt: q(2 * Math.sin(t * 2), 4) } });
};

/** 4: after the cut: Ducat copies the notes neatly into the big logbook */
const logbook = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f >= 398) put(cam, out, t, DUCAT, ...R(0, -0.9), { fo: { expr: "neutral", prop: "book", tilt: q(1.5 * Math.sin(t * 1.7), 4) } });
};

/** 5: the lamp room: McArthur polishes the lens, Ducat fills the oil fountain */
const lampRoom = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MCARTHUR, ...R(LX - 1.15, 1.0), { fo: { expr: "smile_closed", facing: 1, look: 1, wave: q(0.5 + 0.5 * Math.sin(t * 7), 8) } });
  put(cam, out, t, DUCAT, ...R(LX + 1.0, 1.15), { side: true, mirror: true, so: { mode: "push", pose: q(0.45 + 0.2 * Math.sin(t * 2.6), 8), expr: "stern" } });
};

/** 9: the Archtor's two lookouts at the bow, peering ahead; spray over the stem */
const lookouts = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, seaman(1), ...AL(9, f, 39.4, 5.5, -1.0), { fo: { expr: "stern", look: look(0.4 * Math.sin(t * 0.7)) } });
  put(cam, out, t, seaman(3), ...AL(9, f, 38.8, 5.5, 1.1), { fo: { expr: "nervous", look: -1 } });
  for (let k = 0; k < 2; k++) { const p = AL(9, f, 46.5, 2.5, k ? 3.2 : -3.2); spray(out, t, p[0], p[1], p[2], 2.3 + k * 0.5, k * 0.9 + hh(k, 3), 3.4); }
};

/** 12: by the lantern on deck the mate writes it in the ship's log */
const shipsLog = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MATE, ...AL(12, f, 11.5, 5.5, 2.0), { fo: { expr: "stern", prop: "book", tilt: q(1.5 * Math.sin(t * 1.9), 4) } });
  const g = AL(12, f, 10.0, 7.5, 3.3);
  fxAt(out, "glowLantern", 256, 256, glowDisc, g[0], g[1], g[2], 0.75, 0.75, 0, true);
};

/** 14: Leith: two dock hands on the quay by the Archtor */
const leith = (t: number, cam: CamInfo, out: Out, f: number) => {
  const L = AL(14, f, 0, 0, 0);
  put(cam, out, t, worker(1), L[0] - 6, 2.2, L[2] - 13.5, { fo: { expr: "grin", facing: 1 } });
  put(cam, out, t, worker(3), L[0] - 3.4, 2.2, L[2] - 14.2, { fo: { expr: "neutral", facing: -1 } });
};

/** 16: Breasclete: an islander on the shore road; Moore at his door with his bag, packing */
const packing = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { fo: { expr: "smile_closed", facing: -1, look: -1, headTilt: 4 } });
  const u = (f - 1575) / FPS, z = -14 + 0.85 * u;
  put(cam, out, t, islander(1), ...SG(-4.5, 0, z), { walk: { dx: 0, dz: 1, phase: (u * 0.9) % 1 }, so: { expr: "smile" } });
};

/** 17, 24: Harvie and a seaman on the deck of the Hesperus at the pier; 24: Moore walks out along the pier */
const atPier = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, HARVIE, ...HL(id, f, 12, 3.2, 2.0), { fo: { expr: id === 24 ? "smile" : "stern", facing: -1 } });
  put(cam, out, t, seaman(0), ...HL(id, f, 16, 3.2, 1.0), { fo: { expr: "neutral", facing: 1 } });
  if (id === 24) {
    const u = (f - 2235) / FPS, x = 2576 - 1.1 * u;
    put(cam, out, t, MOORE, x, 0.9, 91.8, { walk: { dx: -1, dz: 0, phase: (u * 0.95) % 1 }, so: { expr: "smile" }, fo: { expr: "smile" } });
  }
};

/** the gale: breakers along the Lewis shore and over the pier */
const gale = (t: number, out: Out, scale = 1) => {
  for (let k = 0; k < 10; k++) { const z = 70 + k * 9, x = shoreX(z) - 1.5; spray(out, t, x, 0.3, z, 2.4 + (k % 3) * 0.4, k * 0.7 + hh(k, 1), 13 * scale); }
  for (let k = 0; k < 6; k++) spray(out, t, 2512 + k * 10, 0.6, 94.5, 2.2 + (k % 2) * 0.5, k * 1.1 + hh(k, 2), 12 * scale);
  for (let k = 0; k < 4; k++) spray(out, t, 2516 + k * 13, 0.4, 78.5, 2.8 + (k % 2) * 0.3, k * 0.6, 8 * scale);
};

/** 19, 21: Moore at his door, watching the storm */
const watching = (id: number, t: number, cam: CamInfo, out: Out) => {
  const e: Expr = id === 21 ? "nervous" : "stern";
  put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { fo: { expr: e, look: -1, headTilt: id === 21 ? -3 : 0 } });
};

/** 23: Mary Ducat and the four children at the shore, looking west for news */
const families = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MRS_DUCAT, ...SG(-19.5, 0, 0), { fo: { expr: "nervous", look: -1 } });
  ([[-18.6, -1.1], [-18.2, -2.3], [-17.6, -0.6], [-19.1, 2.0]] as const).forEach(([x, z], k) => {
    put(cam, out, t, ducatChild(k), ...SG(x, 0, z), { fo: { expr: k === 3 ? "neutral" : "nervous", look: -1, facing: k % 2 ? -1 : 1 } });
  });
  if (f < 2186) for (let k = 0; k < 3; k++) { const p = SG(-31.5 + k * 1.2, 0, -6 + k * 7); spray(out, t, p[0], 0.2, p[2], 3.0 + k * 0.5, k * 1.1 + hh(k, 2), 2.2); }
};

/** 25: Captain Harvie and Joseph Moore on the deck of the Hesperus; 27: Harvie alone, close; the swap to worry hides behind a blink */
const onDeck = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  if (id === 27 && f < 2690) return;
  const worry = id === 27 && f >= 2708;
  put(cam, out, t, HARVIE, ...HL(id, f, 12, 3.2, id === 25 ? -0.9 : -0.8), {
    fo: { expr: id === 25 ? "smile_closed" : worry ? "shock" : "stern", look: id === 27 ? -1 : 0, blink: id === 27 ? lidAt(t, HARVIE.i, [2708 / FPS]) : undefined },
  });
  if (id === 25) put(cam, out, t, MOORE, ...HL(id, f, 12, 3.2, 1.1), { fo: { expr: "smile", look: -1, facing: -1 } });
};

/** everything with a face in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 2) morning(f, t, cam, out);
  if (id === 3) slateNine(f, t, cam, out);
  if (id === 4) logbook(f, t, cam, out);
  if (id === 5) lampRoom(t, cam, out);
  if (id === 9) lookouts(f, t, cam, out);
  if (id === 12) shipsLog(f, t, cam, out);
  if (id === 14) leith(t, cam, out, f);
  if (id === 16) packing(f, t, cam, out);
  if (id === 17 || id === 24) atPier(id, f, t, cam, out);
  if (id === 18 || id === 20) gale(t, out, id === 20 ? 1.2 : 1);
  if (id === 19 || id === 21) { watching(id, t, cam, out); gale(t, out, 0.8); }
  if (id === 23) families(f, t, cam, out);
  if (id === 25 || id === 27) onDeck(id, f, t, cam, out);
  return out;
};
export { smooth };
