// Chapter 3 cast: who stands where in every shot, plus the one-off effect cards (spray on the Lewis shore and under
// the cliffs, the funnel smoke, the candle and the deck lantern glows). Shared presets come from ../shared/cast. Every
// expression is fixed for the whole of a shot (changes only ever land on a cut), so no face swaps mid-shot.
import { Pen } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, setStageLight } from "../../../src/engine/cards";
import { put, DUCAT, MARSHALL, MCARTHUR, MOORE, HARVIE, MRS_DUCAT, ducatChild, seaman } from "../shared/cast";
import {
  FPS, SHOTS, TOP, LAMP, LIT_UNTIL, ROOMS, COTTAGE, LX, at, lewisH, archPt, hesPt, marshallAt, V3,
} from "./story";

// ---------------- effect drawings ----------------
/** a soft round glow (the candle, the deck lantern) */
const glowDisc = (p: Pen) => { for (let k = 0; k < 6; k++) p.ell(128, 128, 120 - k * 18, 120 - k * 18, `rgba(255,214,150,${0.05 + k * 0.05})`, 0); };
/** a puff of spray or smoke at stage t (0..1): it fades IN over the first 15 % and out after, so it never pops */
const softPuff = (p: Pen, t: number, col: string) => {
  const a = Math.min(1, t / 0.15) * (1 - t);
  for (let i = 0; i < 5; i++) {
    const ang = ((160 + i * 55) * Math.PI) / 180, d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(ang), 180 + d * 0.45 * Math.sin(ang), r, r * 0.8, `rgba(${col},${a.toFixed(3)})`, 0);
  }
};

// ---------------- helpers ----------------
type Out = Stage;
const fxAt = (out: Out, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
/** a puff at stage u (0 = born, 1 = gone: it fades out by itself, so nothing ever pops away) */
const puffAt = (out: Out, u: number, x: number, y: number, z: number, size: number, smoke = false) => {
  if (u < 0 || u >= 1) return;
  const uq = q(u, 30), sz = size * (0.4 + 0.8 * Math.sqrt(u));
  const col = smoke ? "120,118,122" : "238,232,222";
  fxAt(out, `${smoke ? "sm" : "sp"}${uq}`, 300, 300, (p) => softPuff(p, uq, col), x, y, z, sz, sz, 0, true);
};
/** spray bursting against the rocks: a puff growing and fading every `per` seconds */
const spray = (out: Out, t: number, x: number, y: number, z: number, per: number, ph: number, size = 3) => {
  const u = (((t + ph) % per) + per) % per / 1.4;
  puffAt(out, u, x, y + 0.6 * size * Math.min(u, 1), z, size);
};
/** smoke from a funnel top: a puff born every 10 frames where the funnel was then, drifting downwind (-z) and up */
const smoke = (out: Out, f: number, topAt: (f: number) => V3, size: number, n = 7) => {
  for (let k = 0; k < n; k++) {
    const born = Math.floor(f / 10) * 10 - k * 10, age = f - born, u = age / (n * 10), top = topAt(born);
    puffAt(out, u, top[0] + 0.05 * age, top[1] + 0.09 * age, top[2] - 0.12 * age, size, true);
  }
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);
const C = (x: number, z: number): V3 => at(COTTAGE, x, 0, z);
const lew = (x: number, z: number): V3 => [x, lewisH(x, z), z];
/** the waves breaking along the Lewis waterline (x ~ 2578) between z0 and z1 */
const shoreSpray = (out: Out, t: number, z0: number, z1: number, size: number, n: number) => {
  for (let k = 0; k < n; k++) {
    const z = z0 + ((z1 - z0) * k) / Math.max(1, n - 1), x = 2575 - 6 * Math.sin(z * 0.011 + 0.7);
    spray(out, t, x, 0.4, z, 2.4 + 0.3 * (k % 4), k * 0.77 + hh(k, 5), size * (0.8 + 0.3 * (k % 3)));
  }
};

// ---------------- per shot ----------------
/** 2: an ordinary morning in the compound: Ducat at the door, Marshall crossing toward him, McArthur by the tower */
const compound = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, 8.2, TOP, 6.6, { fo: { expr: "smile", facing: -1, look: -1 } });
  const m = marshallAt(f);
  put(cam, out, t, MARSHALL, m[0], m[1], m[2], { walk: { dx: 0.78, dz: -0.62, phase: (t * 0.8) % 1 }, so: { expr: "smile" }, fo: { expr: "smile" } });
  put(cam, out, t, MCARTHUR, -1.6, TOP, 4.2, { fo: { expr: "neutral", facing: 1 } });
};

/** 3: Ducat at the desk with the chalk (front view, turned to the slate) */
const slateMorning = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 238) put(cam, out, t, DUCAT, ...R(2.55, 1.95), { fo: { expr: "neutral", facing: 1, look: 1 } });
};

/** 4: Marshall at the table with the logbook open */
const logbook = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MARSHALL, ...R(-0.2, -0.95), { blob: false, fo: { mode: "sit", expr: "neutral", prop: "book", look: 1 } });
};

/** 5: McArthur polishing the lens (the arm sweeps slowly) */
const lampRoom = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MCARTHUR, ...R(LX + 1.05, 0.75), { fo: { expr: "stern", facing: -1, look: -1, wave: q(0.5 + 0.4 * Math.sin(t * 2.6), 10) } });
};

/** 9: the lookout at the Archtor's bow, peering ahead */
const lookout = (f: number, t: number, cam: CamInfo, out: Out) => {
  const p = archPt(9, f, 42, 5.5, 0);
  put(cam, out, t, seaman(3), p[0], p[1], p[2], { fo: { expr: "nervous", facing: -1, look: -1 } });
};

/** 11 (before the cut): the flashes the light should have been making: a glow swelling and fading at the lantern */
const flashes = (t: number, out: Out) => {
  const k = Math.pow(0.5 + 0.5 * Math.sin(t * 3.2), 3), w = 6 + 22 * k;
  fxAt(out, "glowFlash", 256, 256, glowDisc, LAMP[0], LAMP[1], LAMP[2], w, w, 0, true);
};

/** 12 (before the cut): the mate writing in the ship's log on the bridge deck by a lantern */
const shipsLog = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f >= 1398) return;
  const p = archPt(12, f, 0.2, 7.9, 3.1);
  put(cam, out, t, seaman(0), p[0], p[1], p[2], { fo: { expr: "stern", prop: "book", look: 1 } });
  const g = archPt(12, f, 1.4, 9.4, 3.4);
  fxAt(out, "glowLantern", 256, 256, glowDisc, g[0], g[1], g[2], 0.9, 0.9, 0, true);
};

/** 15: Moore packing his bag by the bed (a book in his hands, going in) */
const packing = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE, ...C(-2.45, -1.15), { fo: { expr: "smile", prop: "book", facing: -1, look: -1 } });
};

/** 19: Christmas: Moore alone at the table, the candle burning */
const christmas = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE, ...C(0.0, -0.6), { blob: false, fo: { mode: "sit", expr: "nervous", facing: 1, look: 1 } });
  const fl = 0.22 + 0.02 * Math.sin(t * 9) + 0.015 * Math.sin(t * 13.7);
  fxAt(out, "glowCandle", 256, 256, glowDisc, ...at(COTTAGE, 0.9, 1.1, -0.6), fl, fl, 0, true);
};

/** 20: the Ducat family on the Lewis shore, looking out to sea (front view; after the cut, in profile facing west) */
const families = (f: number, t: number, cam: CamInfo, out: Out) => {
  const side = f >= 2196, base: [number, number][] = [[2591, 120.5], [2592.2, 119.2], [2590.1, 121.8], [2591.6, 122.6], [2593.0, 121.0]];
  const who = [MRS_DUCAT, ducatChild(0), ducatChild(1), ducatChild(2), ducatChild(3)];
  who.forEach((c, i) => {
    const [x, z] = base[i];
    if (side) put(cam, out, t, c, ...lew(x, z), { side: true, mirror: true, so: { expr: c.expr === "smile" ? "neutral" : c.expr } });
    else put(cam, out, t, c, ...lew(x, z), { fo: { expr: c.expr === "smile" ? "neutral" : c.expr, look: -1 } });
  });
  shoreSpray(out, t, 100, 150, 4, 6);
};

/** 22: Captain Harvie and Joseph Moore on the Hesperus' foredeck, under way, looking ahead */
const foredeck = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  const deck = 3.2;
  const h = hesPt(id, f, 8.1, deck, 0.9), m = hesPt(id, f, 8.6, deck, -1.3);
  put(cam, out, t, HARVIE, h[0], h[1], h[2], { fo: { expr: "stern", facing: 1, look: 1 } });
  put(cam, out, t, MOORE, m[0], m[1], m[2], { fo: { expr: "neutral", facing: -1, look: 1 } });
};
/** 24: close on the captain (before the cut) */
const captain = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f >= 2690) return;
  const h = hesPt(24, f, 8.1, 3.2, 0.9);
  put(cam, out, t, HARVIE, h[0], h[1], h[2], { fo: { expr: "stern", facing: 1, look: 1 } });
};

/** the Hesperus' funnel smoke (she raises steam on the 26th) */
const hesSmoke = (id: number, f: number, out: Out) => smoke(out, f, (b) => hesPt(id, b, -2.56, 12.6, 0), id <= 21 ? 3.2 : 3.6);

/** everything with a face (and every effect card) in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 2) compound(f, t, cam, out);
  if (id === 3) slateMorning(f, t, cam, out);
  if (id === 4) logbook(t, cam, out);
  if (id === 5) lampRoom(t, cam, out);
  if (id === 9) lookout(f, t, cam, out);
  if (id === 12) shipsLog(f, t, cam, out);
  if (id === 14) shoreSpray(out, t, 60, 180, 3, 8);
  if (id === 15) packing(t, cam, out);
  if (id === 17) shoreSpray(out, t, 40, 170, 6, 14);
  if (id === 11 && f < LIT_UNTIL) flashes(t, out);
  if (id === 19) christmas(t, cam, out);
  if (id === 20) families(f, t, cam, out);
  if (id >= 21) hesSmoke(id, f, out);
  if (id === 22) foredeck(22, f, t, cam, out);
  if (id === 24) captain(f, t, cam, out);
  return out;
};
