// Chapter 3 cast: who stands where in every shot, plus the one-off effect cards (funnel smoke, spray at the pier in
// the gale, the lamps on the Archtor's deck, the warm windows of Christmas night). The shared presets are in
// ../shared/cast. Expressions are fixed for a whole shot or change on a cut; the one mid-shot change (Harvie, shot 26)
// hides behind a blink.
import { Pen } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, lidAt, setStageLight } from "../../../src/engine/cards";
import {
  put, DUCAT, MARSHALL, MCARTHUR, MOORE, MOORE_OIL, HARVIE, MRS_DUCAT, ducatChild, islander, seaman,
} from "../shared/cast";
import { FPS, SHOTS, TOP, ROOMS, LX, at, SG, archPt, archOpen, archPass, archDay, onShip, hesPt, hesLeave, HES_PIER, V3 } from "./story";

// ---------------- effect drawings ----------------
/** a soft warm glow (a deck lamp, a lit window) */
const glowDisc = (p: Pen) => { for (let k = 0; k < 6; k++) p.ell(128, 128, 120 - k * 18, 120 - k * 18, `rgba(255,214,150,${0.06 + k * 0.06})`, 0); };
/** a lit cottage window: a warm square with soft edges */
const glowWin = (p: Pen) => { for (let k = 0; k < 5; k++) p.ell(128, 128, 118 - k * 20, 118 - k * 20, `rgba(255,196,120,${0.08 + k * 0.1})`, 0); };
/** a puff of spray or steam at stage t (0..1): it fades IN over the first 15 % and out after, so it never pops */
const softPuff = (p: Pen, t: number) => {
  const a = Math.min(1, t / 0.15) * (1 - t);
  for (let i = 0; i < 5; i++) {
    const ang = ((160 + i * 55) * Math.PI) / 180, d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(ang), 180 + d * 0.45 * Math.sin(ang), r, r * 0.8, `rgba(238,235,228,${a.toFixed(3)})`, 0);
  }
};
/** dark coal smoke at stage t (0..1): fades in over the first 15 %, then out */
const smokePuff = (p: Pen, t: number) => {
  const a = Math.min(1, t / 0.15) * (1 - t) * 0.8;
  for (let i = 0; i < 5; i++) {
    const ang = ((160 + i * 55) * Math.PI) / 180, d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.4 * t);
    p.ell(150 + d * Math.cos(ang), 180 + d * 0.45 * Math.sin(ang), r, r * 0.8, `rgba(70,70,78,${a.toFixed(3)})`, 0);
  }
};

/** wind-driven rain: thin pale streaks, phase k (0..3, one step every frame) shifts them down the card so the rain falls */
const rainCard = (p: Pen, k: number, seed: number) => {
  for (let i = 0; i < 70; i++) {
    const x = hh(i, seed) * 560 - 20, y = ((hh(i, seed + 1) * 512 + k * 128) % 512), l = 26 + 30 * hh(i, seed + 2);
    p.stroke([[x, y], [x - 0.35 * l, y + l]], 2.2, `rgba(225,232,240,${(0.22 + 0.2 * hh(i, seed + 3)).toFixed(2)})`);
  }
};

// ---------------- helpers ----------------
type Out = Stage;
const fxAt = (out: Out, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
/** spray bursting against the rocks: a puff growing and fading every `per` seconds (fades in and out by itself) */
const spray = (out: Out, t: number, x: number, y: number, z: number, per: number, ph: number, size = 3) => {
  const u = (((t + ph) % per) + per) % per / 1.4;
  if (u >= 1) return;
  const uq = q(u, 30), sz = size * (0.4 + 0.8 * Math.sqrt(u));
  fxAt(out, `sp${uq}`, 300, 300, (p) => softPuff(p, uq), x, y + 0.6 * size * u, z, sz, sz, 0, true);
};
/** a stream of funnel smoke: puffs born at the funnel top `top`, drifting by (dx, dz) per second and rising */
const smoke = (out: Out, t: number, top: V3, dx: number, dz: number, size: number) => {
  for (let k = 0; k < 8; k++) {
    const u = ((t * 0.35 + k / 8) % 1), uq = q(u, 30), sz = size * (0.5 + 1.3 * u), age = u / 0.35;
    fxAt(out, `smoke${uq}`, 300, 300, (p) => smokePuff(p, uq), top[0] + dx * age, top[1] + 1.6 * age, top[2] + dz * age, sz, sz, 0, true);
  }
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);

// ---------------- per shot ----------------
/** 2: Marshall at the kitchen desk, chalking the readings on the slate */
const chalk = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MARSHALL, ...R(3.45, 1.2), { fo: { expr: "smile_closed", headTilt: 4, wave: q(0.25 + 0.15 * Math.sin(t * 9), 8) } });
};

/** 3: Ducat at the table copying the notes into the logbook; McArthur at the stove */
const copying = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, ...R(0.05, -0.55), { fo: { expr: "neutral", prop: "book", tilt: q(1.5 * Math.sin(t * 1.6), 4) } });
  put(cam, out, t, MCARTHUR, ...R(-2.3, -1.85), { fo: { expr: "smile_closed", facing: 1, look: 1 } });
};

/** 4: the lamp room by day: McArthur polishing the lens; Ducat filling the oil fountain */
const lampWork = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MCARTHUR, ...R(LX - 1.15, 1.0), { fo: { expr: "smile_closed", facing: 1, look: 1, wave: q(0.5 + 0.5 * Math.sin(t * 7), 8) } });
  put(cam, out, t, DUCAT, ...R(LX + 1.0, 1.15), { side: true, so: { mode: "push", pose: q(0.45 + 0.15 * Math.sin(t * 2.2), 8), expr: "stern" } });
};

/** the Archtor's funnel smoke (open sea or passing), streaming aft */
const archSmoke = (f: number, t: number, out: Out, p: V3) => smoke(out, t, onShip(p, 0, -4.6, 18.6, 0), -5, 0.6, 7);

/** 8: two seamen on the Archtor's foredeck keeping the lookout, a lamp on the foremast */
const lookout = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, seaman(0), ...archPt(f, 24, 5.5, -1.0), { side: true, so: { expr: "stern" } });
  put(cam, out, t, seaman(3), ...archPt(f, 25.6, 5.5, 1.7), { side: true, so: { expr: "nervous" } });
  const l = archPt(f, 30.1, 8.4, 0.35);
  fxAt(out, "glowLamp", 256, 256, glowDisc, l[0], l[1], l[2], 0.7, 0.7, 0, true);
};

/** 12: the officer of the watch writes in the ship's log by the light of a deck lamp */
const shipLog = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, seaman(1), ...archPt(f, 11, 5.5, 1.4), { fo: { expr: "stern", prop: "book", tilt: q(1.2 * Math.sin(t * 1.3), 4) } });
  const l = archPt(f, 10.0, 7.7, 2.6);
  fxAt(out, "glowLamp", 256, 256, glowDisc, l[0], l[1], l[2], 0.6, 0.6, 0, true);
};

/** 16 (after the cut): Moore at his cottage door, his kit bag packed beside him */
const packing = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f >= 1638) put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { fo: { expr: "smile_closed", facing: -1 } });
};

/** 18: the three keepers at the gate */
const gate = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, 0, TOP, 18.8, { fo: { expr: "neutral" } });
  put(cam, out, t, MARSHALL, -1.25, TOP, 19.1, { fo: { expr: "smile", facing: 1 } });
  put(cam, out, t, MCARTHUR, 1.3, TOP, 19.0, { fo: { expr: "stern", facing: -1 } });
};

/** the gale: spray bursting over the pier head and along the shore below the cottages */
const gale = (t: number, out: Out) => {
  for (let k = 0; k < 5; k++) spray(out, t, 2565 - k * 0.3, 1.2, 88.6 + k * 1.4, 1.8 + 0.3 * k, k * 0.7, 7 + 1.5 * k);
  for (let k = 0; k < 6; k++) spray(out, t, 2500 + k * 9, 0.5, 70 - 4 * (k % 2), 2.0 + 0.3 * (k % 3), k * 1.1, 9 + 2 * (k % 2));
  for (let k = 0; k < 10; k++) { const p = SG(-24 - 2 * Math.sin(k), 0, -50 + k * 11); spray(out, t, p[0], 0.3, p[2], 2.0 + 0.35 * (k % 4), k * 0.9 + hh(k, 4), 4 + 2 * (k % 2)); }
};

/** rain in the gale: three layers of streak cards in front of the camera */
const rain = (f: number, cam: CamInfo, out: Out) => {
  const fx = cam.right.z, fz = -cam.right.x, k = f % 4;
  [5, 12, 26].forEach((d, i) => {
    const x = cam.pos.x + fx * d, z = cam.pos.z + fz * d;
    fxAt(out, `rain${i}_${k}`, 512, 512, (p) => rainCard(p, k, 7 + i * 5), x, cam.pos.y, z, 1.4 * d, 1.4 * d, 0, true);
  });
};

/** 20: Moore at his door watching the storm; (cut) the breakers; (cut) Moore close */
const storm = (f: number, t: number, cam: CamInfo, out: Out) => {
  gale(t, out);
  if (f < 2029) put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { fo: { expr: "nervous", facing: -1, look: -1 } });
  else if (f >= 2058) put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { fo: { expr: "stern", facing: -1, look: -1 } });
};

/** 21: Christmas night: warm windows in the cottages, smoke from the chimneys */
const christmas = (t: number, out: Out) => {
  for (const dz of [-13, 0, 13]) {
    const cz = SG(0, 0, dz)[2], cx = SG(4, 0, dz)[0], gy = SG(4, 0, dz)[1];
    for (const s of [-1, 1]) fxAt(out, "glowWin", 256, 256, glowWin, cx - 0.3, gy + 1.6, cz + s * 2.0, 1.3, 1.3, 0, true);
    spray(out, t, cx + 2.5, gy + 7.6, cz + 2.9, 3.2, dz * 0.1, 1.6);
  }
};

/** 22: Mary Ducat, her children and the islanders on the shore, looking west to the rock */
const families = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MRS_DUCAT, ...SG(-18.5, 0, 0.6), { fo: { expr: "nervous" } });
  ([[-18.2, 1.6], [-18.9, -0.4], [-18.0, 2.4], [-18.7, -1.2]] as const).forEach(([x, z], k) => {
    put(cam, out, t, ducatChild(k), ...SG(x, 0, z), { fo: { expr: k === 3 ? "neutral" : "nervous", facing: k % 2 ? 1 : -1 } });
  });
  put(cam, out, t, islander(1), ...SG(-16.6, 0, -2.8), { fo: { expr: "stern", facing: 1 } });
  put(cam, out, t, islander(0), ...SG(-16.2, 0, 4.0), { fo: { expr: "nervous", facing: -1 } });
};

/** 23: the Hesperus steams out of the calm harbour */
const leaving = (f: number, t: number, out: Out) => {
  const p = hesLeave(f);
  smoke(out, t, onShip(p, 0, -2.3, 12.8, 0), -1.5, 1.2, 4);
};

/** 24: Captain Harvie and Joseph Moore on deck, heading for the island */
const onDeck = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, HARVIE, ...hesPt(f, 9.2, 3.2, 2.6), { fo: { expr: "stern", facing: 1, look: 1 } });
  put(cam, out, t, MOORE_OIL, ...hesPt(f, 9.8, 3.2, -0.2), { fo: { expr: "nervous", facing: 1, look: 1 } });
  smoke(out, t, hesPt(f, -2.3, 12.8, 0), 1.5, 0.4, 4);
};

/** 26: Harvie close: his face falls as he sees the island (the swap hides behind a blink at "sees") */
const harvie = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f >= 2690) return;
  const SW = 2674;
  put(cam, out, t, HARVIE, ...hesPt(f, 9.2, 3.2, 2.2), { fo: { expr: f >= SW ? "nervous" : "stern", facing: 1, look: 1, blink: lidAt(t, HARVIE.i, [(SW + 2) / FPS]) } });
};

/** everything with a face (and every effect card) in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 2) chalk(t, cam, out);
  if (id === 3) copying(t, cam, out);
  if (id === 4) lampWork(t, cam, out);
  if (id >= 6 && id <= 8 || id === 12) archSmoke(f, t, out, archOpen(f));
  if (id === 9 || id === 13) archSmoke(f, t, out, archPass(f));
  if (id === 14) archSmoke(f, t, out, archDay(f));
  if (id === 8) lookout(f, t, cam, out);
  if (id === 12) shipLog(f, t, cam, out);
  if (id === 16) packing(f, t, cam, out);
  if (id === 17) smoke(out, t, onShip(HES_PIER, 0, -2.3, 12.8, 0), -0.6, 0.8, 3);
  if (id === 18) gate(t, cam, out);
  if (id === 19) gale(t, out);
  if (id === 19 || id === 20) rain(f, cam, out);
  if (id === 20) storm(f, t, cam, out);
  if (id === 21) christmas(t, out);
  if (id === 22) families(t, cam, out);
  if (id === 23) leaving(f, t, out);
  if (id === 24) onDeck(f, t, cam, out);
  if (id === 25) smoke(out, t, hesPt(f, -2.3, 12.8, 0), 1.5, 0.4, 4);
  if (id === 26) harvie(f, t, cam, out);
  return out;
};
