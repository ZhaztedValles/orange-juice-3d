// Chapter 2 cast: who stands where in every shot, plus the one-off effect cards (spray at the landings, the glow of
// the first light). Shared presets come from ../shared/cast; the chapter-only person (the keeper who lights the lamp
// in 1899, in the service uniform) is built here from a shared outfit with his own face.
import { Pen, Expr, FrontOpts, fxPuff } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, lidAt, setStageLight } from "../../../src/engine/cards";
import {
  Char, put, DUCAT, MARSHALL, MCARTHUR, MOORE, MACKENZIE, STEVENSON, LAWSON, MRS_DUCAT, ducatChild, seaman, seamanOil, worker,
} from "../shared/cast";
import { heightAt } from "../shared/island";
import { FPS, SHOTS, TOP, GALLERY, ROOMS, OFFICE, LX, at, ELp, WLp, SG, MG, boatOut, railAt, wagonS, LIT, smooth, V3 } from "./story";

/** the keeper on duty the night of the first light (1899): the service uniform, his own face */
const KEEPER_1899: Char = { i: 360, okey: "keeper1899", o: { ...MOORE.o, moustache: "#3a2a20", locks: "#3a2a20" }, scale: 1, expr: "neutral" };

// ---------------- effect drawings ----------------
const glowDisc = (p: Pen) => { for (let k = 0; k < 6; k++) p.ell(128, 128, 120 - k * 18, 120 - k * 18, `rgba(255,214,150,${0.06 + k * 0.05})`, 0); };

// ---------------- helpers ----------------
type Out = Stage;
const fxAt = (out: Out, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
/** spray bursting against the rocks: a puff growing and fading every `per` seconds (it grows in from nothing over its
 * first frames, so a burst never pops onto the screen) */
const spray = (out: Out, t: number, x: number, y: number, z: number, per: number, ph: number, size = 3) => {
  const u = (((t + ph) % per) + per) % per / 1.4;
  if (u >= 1) return;
  const g = Math.min(1, u / 0.15), grow = g * g * (3 - 2 * g);
  const uq = q(u, 30), sz = size * (0.4 + 0.8 * Math.sqrt(u)) * grow;
  if (sz < 0.02) return;
  fxAt(out, `puff${uq}`, 300, 300, (p) => fxPuff(p, uq), x, y + 0.6 * size * u, z, sz, sz, 0, true);
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);
const O = (x: number, z: number): V3 => at(OFFICE, x, 0, z);
const ground = (x: number, z: number): V3 => [x, heightAt(x, z), z];

// ---------------- per shot ----------------
/** 2: the drawing office: Stevenson by his drawing board; Lawson steps in from the right on "The builder" */
const office = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, STEVENSON, ...O(-1.9, -0.8), { fo: { expr: f < 122 ? "smile_closed" : "smile", prop: "book", facing: 1, look: f >= 122 ? 1 : 0 } });
  if (f >= 110) {
    const u = smooth((f - 110) / 34), x = 2.4 - 1.5 * u;
    if (u < 1) put(cam, out, t, LAWSON, ...O(x, -0.7), { walk: { dx: -1, dz: 0, phase: ((f - 110) / FPS * 1.1) % 1 }, so: { expr: "grin" } });
    else put(cam, out, t, LAWSON, ...O(x, -0.7), { fo: { expr: f >= 160 ? "grin" : "smile", facing: -1 } });
  }
};

/** 3: the building site at the east landing, 1895: workers at the stores, Lawson directing, two pulling the rope */
const site = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, LAWSON, ...ELp(1.2, 1.8, -0.4), { fo: { expr: f >= 300 ? "grin" : "stern", wave: f >= 300 ? q(0.5 + 0.5 * Math.sin(t * 5), 6) : undefined, facing: -1 } });
  const pull = (k: number) => q(0.5 + 0.35 * Math.sin(t * 3.2 + k), 8);
  put(cam, out, t, worker(0), ...ELp(-1.6, 1.8, -0.4), { side: true, mirror: true, so: { mode: "push", pose: pull(0), expr: "pained" } });
  put(cam, out, t, worker(2), ...ELp(-2.4, 1.8, 0.1), { side: true, mirror: true, so: { mode: "push", pose: pull(1.2), expr: "stern" } });
  put(cam, out, t, worker(1), ...ELp(2.6, 1.8, 0.4), { fo: { expr: "grin", facing: -1 } });
  put(cam, out, t, worker(3), ...ELp(3.3, 1.8, -0.2), { fo: { expr: "neutral", facing: -1 } });
  // two seamen in the boat bobbing below
  const bob = 0.06 * Math.sin(t * 1.4);
  ([-0.8, 0.8] as const).forEach((lx, i) => { const p = ELp(-1.5 + lx, 0.42 + bob, 4.2); put(cam, out, t, seaman(i), ...p, { blob: false, fo: { mode: "sit", expr: i ? "smile" : "neutral" } }); });
  for (let k = 0; k < 3; k++) { const p = ELp(-6 + k * 5, 0, 1.2); spray(out, t, p[0], 0.4, p[2], 3.1 + k * 0.4, k * 1.3, 2.4); }
};

/** 5: the landing boat rowing in to the west landing (four seamen in oilskins), spray on the rocks */
const rowIn = (f: number, t: number, cam: CamInfo, out: Out) => {
  const d = boatOut(f), bob = 0.1 * Math.sin(t * 1.6);
  [-1.2, 0, 1.2].forEach((lx, i) => { const p = WLp(3, 0.42 + bob, d - lx); put(cam, out, t, seamanOil(i), ...p, { blob: false, fo: { mode: "sit", expr: i === 1 ? "stern" : "neutral" } }); });
  for (let k = 0; k < 4; k++) { const p = WLp(-9 + k * 6, 0, 1.0); spray(out, t, p[0], 0.4, p[2], 2.6 + k * 0.35, k * 0.9, 3.2); }
};

/** 6: two workers walking beside the wagon as the cable hauls it inland */
const railway = (t: number, cam: CamInfo, out: Out, f: number) => {
  const w = railAt(wagonS(f) - 1.4), dx = Math.cos(w.yaw), dz = -Math.sin(w.yaw);
  const x = w.x - dz * 1.3, z = w.z + dx * 1.3;
  put(cam, out, t, worker(1), x, heightAt(x, z), z, { walk: { dx: -dx, dz: -dz, phase: (t * 0.8) % 1 }, so: { expr: "grin" }, fo: { expr: "grin" } });
  const w2 = railAt(wagonS(f) + 2.6), x2 = w2.x + dz * 1.4, z2 = w2.z - dx * 1.4;
  put(cam, out, t, worker(3), x2, heightAt(x2, z2), z2, { walk: { dx: -dx, dz: -dz, phase: (t * 0.8 + 0.5) % 1 } });
};

/** 7: two workmen at the foot of the finished tower */
const towerFoot = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, worker(1), -2.6, TOP, 6.4, { fo: { expr: "grin" } });
  put(cam, out, t, LAWSON, -4.2, TOP, 7.6, { fo: { expr: "smile", facing: 1 } });
};

/** 8: 7 December 1899, the lamp room at night: the keeper lights the burner, Stevenson and Lawson watch */
const firstLight = (f: number, t: number, cam: CamInfo, out: Out) => {
  const lit = f >= LIT - 2;
  put(cam, out, t, KEEPER_1899, ...R(LX + 1.05, 1.0), { fo: { expr: lit ? "smile" : "neutral", facing: -1, look: -1 } });
  put(cam, out, t, STEVENSON, ...R(LX - 1.35, 1.15), { fo: { expr: lit ? "grin" : "nervous", facing: 1, look: 1 } });
  put(cam, out, t, LAWSON, ...R(LX - 2.1, 0.55), { fo: { expr: lit ? "laugh" : "neutral", facing: 1 } });
  if (lit) {
    const k = smooth((f - LIT) / 14), [x, , z] = R(LX, 0.05);
    fxAt(out, "glowLamp", 256, 256, glowDisc, x, 2.05, z, 1.8 * k + 0.1, 2.2 * k + 0.1, 0, true);
  }
};

/** 10: the three keepers at the gate ("a problem"); 12: Ducat alone, close */
const gate = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  if (id === 10) {
    const worry = f >= 1166;
    put(cam, out, t, DUCAT, 0, TOP, 18.8, { fo: { expr: worry ? "stern" : "neutral" } });
    put(cam, out, t, MARSHALL, -1.25, TOP, 19.1, { fo: { expr: worry ? "nervous" : "smile", facing: 1, look: worry ? 1 : 0 } });
    put(cam, out, t, MCARTHUR, 1.3, TOP, 19.0, { fo: { expr: worry ? "nervous" : "stern", facing: -1, look: worry ? -1 : 0 } });
  } else {
    const e: Expr = f < 1404 ? "stern" : "nervous";
    put(cam, out, t, DUCAT, 0, TOP, 18.8, { fo: { expr: e, look: f >= 1404 ? -1 : 0, headTilt: f >= 1404 ? -3 : 0 } });
  }
};

/** 13: MacKenzie on his hill on Lewis; then in profile, looking west over the sea */
const lookout = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 1578) put(cam, out, t, MACKENZIE, ...MG(0, 0, 0), { fo: { expr: f >= 1536 ? "smile_closed" : "neutral" } });
  else put(cam, out, t, MACKENZIE, ...MG(0, 0, 0), { side: true, mirror: true, so: { expr: "stern" } });
};

/** 14: three keepers on the turf below the tower */
const onTheRock = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MARSHALL, ...ground(-2.4, 30.6), { fo: { expr: "smile", facing: 1 } });
  put(cam, out, t, DUCAT, ...ground(0, 31.2), { fo: { expr: "neutral" } });
  put(cam, out, t, MCARTHUR, ...ground(2.5, 30.7), { fo: { expr: "stern", facing: -1 } });
};

/** 15: Moore at the door of his cottage at Breasclete; an islander passing */
const shoreStation = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { fo: { expr: f >= 1790 ? "smile" : "neutral", facing: -1 } });
  const tt = (f - 1750) / FPS, z = -6 + 0.85 * tt;
  put(cam, out, t, MRS_DUCAT, ...SG(-1.5, 0, z), { walk: { dx: 0, dz: 1, phase: (tt * 0.9) % 1 }, so: { expr: "smile" } });
};

/** 17: relief day: Moore steps ashore with his kit, Marshall waits to go home, seamen hand up the boxes */
const relief = (f: number, t: number, cam: CamInfo, out: Out) => {
  const u = smooth((f - 1945) / 40);
  const m = ELp(-1.2 + 0.4 * u, 1.8, 2.0 - 1.6 * u);
  if (u > 0 && u < 1) put(cam, out, t, MOORE, ...m, { walk: { dx: -0.97, dz: -0.25, phase: (t * 0.9) % 1 }, fo: { expr: "smile" }, so: { expr: "smile" } });
  else put(cam, out, t, MOORE, ...m, { fo: { expr: "smile", facing: 1 } });
  put(cam, out, t, MARSHALL, ...ELp(0.9, 1.8, -0.6), { fo: { expr: f >= 1968 ? "grin" : "smile", facing: -1, wave: f >= 1968 ? q(0.5 + 0.5 * Math.sin(t * 6), 6) : undefined } });
  put(cam, out, t, DUCAT, ...ELp(2.2, 1.8, -1.0), { fo: { expr: "neutral", facing: -1 } });
  put(cam, out, t, seaman(0), ...ELp(-2.4, 1.8, 1.9), { side: true, so: { mode: "push", pose: q(0.45 + 0.25 * Math.sin(t * 2.5), 8), expr: "stern" } });
  const bob = 0.06 * Math.sin(t * 1.4);
  put(cam, out, t, seaman(2), ...ELp(-1.0, 0.42 + bob, 4.2), { blob: false, fo: { mode: "sit", expr: "smile" } });
};

/** 18: the lamp room by day: Marshall polishing the lens; Ducat trimming the wicks; McArthur winding the clockwork */
const duties = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MARSHALL, ...R(LX - 1.15, 1.0), { fo: { expr: "smile_closed", facing: 1, look: 1, wave: q(0.5 + 0.5 * Math.sin(t * 7), 8) } });
  put(cam, out, t, DUCAT, ...R(LX + 1.0, 1.15), { fo: { expr: f >= 2058 ? "stern" : "neutral", facing: -1, look: -1 } });
  put(cam, out, t, MCARTHUR, ...R(LX - 1.5, -0.4), { side: true, so: { mode: "push", pose: q(0.45 + 0.3 * Math.sin(t * 3.4), 8), expr: "stern" } });
};

/** 19: Marshall writes the weather in the log at the kitchen desk */
const logbook = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MARSHALL, ...R(3.45, 1.25), { fo: { expr: "smile_closed", prop: "book", tilt: q(2 * Math.sin(t * 2), 4) } });
};

/** 20: James Ducat at the door of the keepers' house; 22: Marshall on the gallery; 23: McArthur in the kitchen */
const ducat = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, 8.0, TOP, 6.0, { fo: { expr: f >= 2357 ? "smile" : f >= 2278 ? "smile_closed" : "neutral", facing: -1 } });
};
const marshall = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MARSHALL, GALLERY[0], GALLERY[1], 3.1, { fo: { expr: f >= 2436 ? "smile" : "smile_closed" } });
};
const mcarthur = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MCARTHUR, ...R(0.05, -0.55), { fo: { expr: f >= 2566 ? "smile_closed" : "stern", headTilt: f >= 2566 ? 3 : 0 } });
};

/** 21: Mary Ducat and the four children at their door on Lewis */
const family = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MRS_DUCAT, ...SG(2.6, 0, 12.0), { fo: { expr: "smile" } });
  ([[2.2, 13.0], [2.8, 13.8], [2.0, 14.5], [2.6, 12.9]] as const).forEach(([x, z], k) => {
    put(cam, out, t, ducatChild(k), ...SG(x + 0.4 * (k % 2), 0, z + 0.2 * k), { fo: { expr: ducatChild(k).expr, facing: -1 } });
  });
};

/** 24-25: Moore at the shore, waiting for the ship */
const waiting = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  const fo: FrontOpts = { expr: id === 25 ? (f >= 2853 ? "nervous" : "neutral") : "smile_closed", look: -1 };
  if (id === 25) fo.blink = lidAt(t, MOORE.i, [2854 / FPS]); // the swap to "nervous" hides behind a blink
  if (id === 24 && f >= 2748) put(cam, out, t, MOORE, ...SG(-19.5, 0, 0), { side: true, mirror: true, so: { expr: "neutral" } });
  else if (id === 25 && f >= 2864) put(cam, out, t, MOORE, ...SG(-19.5, 0, 0), { side: true, mirror: true, so: { expr: "nervous" } });
  else put(cam, out, t, MOORE, ...SG(-19.5, 0, 0), { fo });
  for (let k = 0; k < 3; k++) { const p = SG(-31.5 + k * 1.2, 0, -6 + k * 7); spray(out, t, p[0], 0.2, p[2], 3.4 + k * 0.5, k * 1.1 + hh(k, 2), 1.6); }
};

/** everything with a face in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 2) office(f, t, cam, out);
  if (id === 3) site(f, t, cam, out);
  if (id === 5) rowIn(f, t, cam, out);
  if (id === 6) railway(t, cam, out, f);
  if (id === 7) towerFoot(t, cam, out);
  if (id === 8) firstLight(f, t, cam, out);
  if (id === 10 || id === 12) gate(id, f, t, cam, out);
  if (id === 13) lookout(f, t, cam, out);
  if (id === 14) onTheRock(t, cam, out);
  if (id === 15) shoreStation(f, t, cam, out);
  if (id === 17) relief(f, t, cam, out);
  if (id === 18) duties(f, t, cam, out);
  if (id === 19) logbook(t, cam, out);
  if (id === 20) ducat(f, t, cam, out);
  if (id === 21) family(t, cam, out);
  if (id === 22) marshall(f, t, cam, out);
  if (id === 23) mcarthur(f, t, cam, out);
  if (id === 24 || id === 25) waiting(id, f, t, cam, out);
  return out;
};
