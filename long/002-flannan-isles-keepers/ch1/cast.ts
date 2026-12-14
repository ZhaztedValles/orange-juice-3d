// Chapter 1 cast: who stands where in every shot, plus the one-off effect cards (spray at the cliffs and the landing,
// the steam of the horn, the rocket and its flare). Shared presets come from ../shared/cast. Every expression is fixed
// for the whole of a shot (changes only ever land on a cut), so no face swaps mid-shot.
import { Pen } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, setStageLight } from "../../../src/engine/cards";
import {
  put, DUCAT, MARSHALL, MCARTHUR, MOORE_OIL, HARVIE, STEVENSON, CLERK, LAWSON, seaman, seamanOil, worker,
} from "../shared/cast";
import { heightAt } from "../shared/island";
import {
  FPS, SHOTS, TOP, GALLERY, ROOMS, OFFICE, at, ELp, shipPt, railAt, mooreS, searchAt, boatOut, rocketAt, flareK, cliffZ,
  HORN, ROCKET, ROCKET_TOP, V3,
} from "./story";

// ---------------- effect drawings ----------------
/** a soft round glow (the rocket head, the flare) */
const glowDisc = (p: Pen) => { for (let k = 0; k < 6; k++) p.ell(128, 128, 120 - k * 18, 120 - k * 18, `rgba(255,226,170,${0.06 + k * 0.06})`, 0); };
/** a puff of spray or steam at stage t (0..1): it fades IN over the first 15 % and out after, so it never pops */
const softPuff = (p: Pen, t: number) => {
  const a = Math.min(1, t / 0.15) * (1 - t);
  for (let i = 0; i < 5; i++) {
    const ang = ((160 + i * 55) * Math.PI) / 180, d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(ang), 180 + d * 0.45 * Math.sin(ang), r, r * 0.8, `rgba(238,225,205,${a.toFixed(3)})`, 0);
  }
};
const flareDisc = (p: Pen) => { for (let k = 0; k < 7; k++) p.ell(128, 128, 124 - k * 17, 124 - k * 17, `rgba(255,${150 + k * 12},${110 + k * 15},${0.05 + k * 0.055})`, 0); };

// ---------------- helpers ----------------
type Out = Stage;
const fxAt = (out: Out, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
/** a puff at stage u (0 = born, 1 = gone: it fades out by itself, so nothing ever pops away) */
const puffAt = (out: Out, u: number, x: number, y: number, z: number, size: number) => {
  if (u < 0 || u >= 1) return;
  const uq = q(u, 30), sz = size * (0.4 + 0.8 * Math.sqrt(u));
  fxAt(out, `sp${uq}`, 300, 300, (p) => softPuff(p, uq), x, y, z, sz, sz, 0, true);
};
/** spray bursting against the rocks: a puff growing and fading every `per` seconds */
const spray = (out: Out, t: number, x: number, y: number, z: number, per: number, ph: number, size = 3) => {
  const u = (((t + ph) % per) + per) % per / 1.4;
  puffAt(out, u, x, y + 0.6 * size * Math.min(u, 1), z, size);
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);
const O = (x: number, z: number): V3 => at(OFFICE, x, 0, z);
const ground = (x: number, z: number): V3 => [x, heightAt(x, z), z];
/** the waves breaking along the foot of the east landing */
const landingSpray = (out: Out, t: number) => {
  for (let k = 0; k < 4; k++) { const p = ELp(-7 + k * 4.6, 0, 1.4); spray(out, t, p[0], 0.4, p[2], 3.1 + k * 0.4, k * 1.3, 2.6); }
};

// ---------------- per shot ----------------
/** 3: the swell against the east cliffs under the tower */
const eastCliffs = (t: number, out: Out) => {
  for (let k = 0; k < 6; k++) { const p = ELp(-40 + k * 16, 0, 1.5); spray(out, t, p[0], 0.5, p[2], 3.4 + k * 0.3, k * 0.9, 9); }
};

/** 4: what should have happened: the three keepers on the landing, waving the ship in */
const welcome = (t: number, cam: CamInfo, out: Out) => {
  const wv = (k: number) => q(0.5 + 0.5 * Math.sin(t * 5.5 + k), 6);
  put(cam, out, t, MARSHALL, ...ELp(1.35, 1.8, -0.5), { fo: { expr: "grin", facing: -1, wave: wv(0) } });
  put(cam, out, t, DUCAT, ...ELp(0, 1.8, -0.9), { fo: { expr: "smile" } });
  put(cam, out, t, MCARTHUR, ...ELp(-1.4, 1.8, -0.6), { fo: { expr: "smile", facing: 1, wave: wv(1.7) } });
  landingSpray(out, t);
};

/** 6: Captain Harvie on deck; the horn (steam from the funnel); then the rocket from the bow */
const horn = (f: number, t: number, cam: CamInfo, out: Out) => {
  const deck = 3.2 + 0.12 * Math.sin(t * 0.9);
  if (f < ROCKET) {
    const [x, , z] = shipPt(9, 0, 2.6);
    put(cam, out, t, HARVIE, x, deck, z, { fo: { expr: "stern", facing: 1, look: 1 } });
    const [sx, , sz] = shipPt(3.5, 0, -1.6);
    put(cam, out, t, seaman(1), sx, deck, sz, { fo: { expr: "nervous", facing: -1 } });
  }
  // the steam of the horn, rising from the funnel
  const top = shipPt(-1.2, 14.6, 0);
  for (let k = 0; k < 6; k++) puffAt(out, (f - HORN - k * 4) / 34, top[0] - 0.12 * (f - HORN - k * 4), top[1] + 0.06 * (f - HORN - k * 4), top[2], 3.4);
  rocket(f, out);
};
/** the rocket: a bright head on a smoke trail, then the flare drifting down (shots 6 and 7) */
const rocket = (f: number, out: Out) => {
  if (f >= ROCKET && f <= ROCKET_TOP) {
    const [x, y, z] = rocketAt(f);
    fxAt(out, "glowRocket", 256, 256, glowDisc, x, y, z, 6, 6, 0, true);
  }
  for (let k = 1; k <= 14; k++) {
    const fk = Math.min(f, ROCKET_TOP) - k * 2.5;
    if (fk < ROCKET) continue;
    const [x, y, z] = rocketAt(fk), age = (f - fk) / 75;
    puffAt(out, Math.min(0.999, 0.15 + age), x, y, z, 8);
  }
  const fk = flareK(f);
  if (fk > 0.01) { const [x, y, z] = rocketAt(f); fxAt(out, "glowFlare", 256, 256, flareDisc, x, y, z, 40 * fk, 40 * fk, 0, true); }
};

/** 8: Moore in oilskins walking up from the stair head along the railway */
const climb = (f: number, t: number, cam: CamInfo, out: Out) => {
  const w = railAt(mooreS(f)), dx = Math.cos(w.yaw), dz = -Math.sin(w.yaw);
  put(cam, out, t, MOORE_OIL, w.x, heightAt(w.x, w.z), w.z, { walk: { dx, dz, phase: (t * 0.85) % 1 }, so: { expr: "nervous" }, fo: { expr: "nervous" } });
};

/** 9: Moore outside the shut gate (thumbnail frame 842: his face clear, eyes open) */
const atGate = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE_OIL, -0.55, TOP, 19.6, { fo: { expr: "nervous", facing: 1, look: 1 } });
};

/** 10 (after the cut at 930): Moore in the doorway of the empty kitchen */
const kitchen = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f >= 930) put(cam, out, t, MOORE_OIL, ...R(-2.7, 0.6), { fo: { expr: "nervous", facing: 1, look: 1 } });
};

/** 12: Moore and two seamen crossing the turf, searching */
const search = (f: number, t: number, cam: CamInfo, out: Out) => {
  const p = searchAt(f);
  put(cam, out, t, MOORE_OIL, p[0], p[1], p[2], { walk: { dx: -1, dz: 0, phase: (t * 0.8) % 1 }, so: { expr: "nervous" }, fo: { expr: "nervous" } });
  const a = ground(p[0] + 2.6, p[2] - 1.6), b = ground(p[0] + 4.8, p[2] + 0.8);
  put(cam, out, t, seamanOil(0), ...a, { walk: { dx: -1, dz: 0, phase: (t * 0.8 + 0.4) % 1 }, so: { expr: "stern" }, fo: { expr: "stern" } });
  put(cam, out, t, seamanOil(2), ...b, { walk: { dx: -1, dz: 0, phase: (t * 0.8 + 0.7) % 1 }, so: { expr: "nervous" }, fo: { expr: "nervous" } });
};

/** 14: Moore on the gallery, looking out to sea */
const gallery = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE_OIL, GALLERY[0], GALLERY[1], 3.1, { fo: { expr: "nervous", look: -1 } });
};

/** 20: the swell crashing against the foot of the south cliffs */
const swell = (t: number, out: Out) => {
  for (let k = 0; k < 9; k++) {
    const x = -110 + k * 13, z = cliffZ(x) + 7;
    spray(out, t, x, 1.5, z, 2.6 + 0.35 * (k % 4), k * 0.83 + hh(k, 3), 20 + 5 * (k % 3));
  }
};

/** 22: the Board's drawing office: the engineer at the plan, a Board man beside him */
const office = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, STEVENSON, ...O(-1.6, -0.75), { fo: { expr: "smile_closed", prop: "book", facing: 1, look: 1 } });
  put(cam, out, t, CLERK, ...O(0.75, -0.6), { fo: { expr: "neutral", facing: -1, look: -1 } });
};

/** 23: the loaded boat rowing in; after the cut, the haul: workers on the rope, Lawson directing, the boat moored */
const building = (f: number, t: number, cam: CamInfo, out: Out) => {
  const bob = 0.08 * Math.sin(t * 1.4);
  if (f < 2532) {
    const d = boatOut(f);
    [1.6, -1.6].forEach((lx, i) => { const p = ELp(-1.5 + 0.35 * (i ? 1 : -1), 0.42 + bob, d + lx); put(cam, out, t, seamanOil(i + 1), p[0], p[1], p[2], { blob: false, fo: { mode: "sit", expr: i ? "stern" : "neutral" } }); });
    for (let k = 0; k < 3; k++) { const p = ELp(-6 + k * 5, 0, 1.2); spray(out, t, p[0], 0.4, p[2], 3.1 + k * 0.4, k * 1.3, 2.6); }
    return;
  }
  hauling(t, cam, out, bob);
};
const hauling = (t: number, cam: CamInfo, out: Out, bob: number) => {
  const pull = (k: number) => q(0.5 + 0.35 * Math.sin(t * 3.2 + k), 8);
  put(cam, out, t, worker(0), ...ELp(-1.6, 1.8, -0.4), { side: true, mirror: true, so: { mode: "push", pose: pull(0), expr: "pained" } });
  put(cam, out, t, worker(2), ...ELp(-2.4, 1.8, 0.1), { side: true, mirror: true, so: { mode: "push", pose: pull(1.2), expr: "stern" } });
  put(cam, out, t, LAWSON, ...ELp(1.3, 1.8, -0.4), { fo: { expr: "stern", facing: -1 } });
  put(cam, out, t, worker(1), ...ELp(2.7, 1.8, 0.3), { fo: { expr: "neutral", facing: -1 } });
  ([-0.8, 0.8] as const).forEach((lx, i) => { const p = ELp(-1.5 + lx, 0.42 + bob, 4.2); put(cam, out, t, seaman(i * 3), ...p, { blob: false, fo: { mode: "sit", expr: "neutral" } }); });
  landingSpray(out, t);
};

/** everything with a face (and every effect card) in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 3) eastCliffs(t, out);
  if (id === 4) welcome(t, cam, out);
  if (id === 5 && f < 520) landingSpray(out, t);
  if (id === 6) horn(f, t, cam, out);
  if (id === 7) rocket(f, out);
  if (id === 8) climb(f, t, cam, out);
  if (id === 9) atGate(t, cam, out);
  if (id === 10) kitchen(f, t, cam, out);
  if (id === 12) search(f, t, cam, out);
  if (id === 14) gallery(t, cam, out);
  if (id === 20) swell(t, out);
  if (id === 22) office(t, cam, out);
  if (id === 23) building(f, t, cam, out);
  if (id === 24) hauling(t, cam, out, 0.08 * Math.sin(t * 1.4));
  return out;
};
