// Chapter 3 cast: who stands where in every shot, plus the one-off effect cards (rain on the lens, spray in the gale,
// the deck lantern on the Archtor, the lit cottage windows on Christmas night, chimney and funnel smoke). Every person
// comes from ../shared/cast; the Archtor's lookouts and mate are the shared seamen (the README: the same seamen serve
// as both crews).
import { Pen, Expr, fxPuff, fxSplash } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, lidAt, setStageLight, viewOf } from "../../../src/engine/cards";
import { put, DUCAT, MARSHALL, MCARTHUR, MOORE, HARVIE, MRS_DUCAT, ducatChild, seaman, worker } from "../shared/cast";
import {
  FPS, SHOTS, TOP, ROOMS, LX, LEITH, PIER, at, SG, archPt, hesPt, hesPierAt, WRONG, V3,
} from "./story";

// ---------------- effect drawings ----------------
const glowDisc = (p: Pen) => { for (let k = 0; k < 6; k++) p.ell(128, 128, 120 - k * 18, 120 - k * 18, `rgba(255,214,150,${0.06 + k * 0.05})`, 0); };
const glowWin = (p: Pen) => { for (let k = 0; k < 5; k++) p.ell(128, 128, 118 - k * 20, 100 - k * 17, `rgba(255,196,120,${0.08 + k * 0.07})`, 0); };
/** rain: thin slanted streaks on a 512 card, scrolled by phase (0..1) */
const rainDraw = (seed: number, phase: number) => (p: Pen) => {
  const g = p.g;
  g.strokeStyle = "rgba(220,228,246,0.42)"; g.lineWidth = 2.2; g.lineCap = "round";
  for (let k = 0; k < 120; k++) {
    const x = hh(k, seed) * 512, y = ((hh(k, seed + 7) + phase) % 1) * 600 - 80, l = 26 + 26 * hh(k, seed + 3);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 0.22 * l, y + l); g.stroke();
  }
};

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
/** a wave bursting on the rocks (the cartoon splash), every `per` seconds, base at the waterline */
const burst = (out: Out, t: number, x: number, z: number, per: number, ph: number, size: number) => {
  const u = (((t + ph) % per) + per) % per / 1.6;
  if (u >= 1) return;
  const uq = q(u, 30);
  out.fx.push({ key: `splash${uq}`, cw: 800, ch: 800, draw: (p) => fxSplash(p, uq), x, y: size * 0.36, z, w: size, h: size });
};
/** smoke drifting from a chimney or a funnel: puffs rising and spreading with the wind (+x) */
const smoke = (out: Out, t: number, x: number, y: number, z: number, size: number, rate = 0.5) => {
  for (let k = 0; k < 5; k++) {
    const u = ((t * rate + k / 5) % 1), uq = q(0.15 + 0.8 * u, 30), s = size * (0.6 + 1.6 * u);
    fxAt(out, `puff${uq}`, 300, 300, (p) => fxPuff(p, uq), x + 3 * size * u, y + 2.2 * size * u, z, s, s, 0, true);
  }
};
/** rain sheets on three planes in front of the camera, falling (cards face the camera) */
const rain = (out: Out, cam: CamInfo, t: number, k = 1) => {
  const fx = cam.right.z, fz = -cam.right.x, n = Math.hypot(fx, fz) || 1;
  [3.2, 7.5, 16].forEach((d, i) => {
    const ph = q((t * (1.6 - 0.3 * i) + i * 0.37) % 1, 10), x = cam.pos.x + (fx / n) * d, z = cam.pos.z + (fz / n) * d;
    fxAt(out, `rain${i}_${ph}`, 512, 512, rainDraw(11 + i * 5, ph), x, cam.pos.y - 0.1 * d, z, d * 1.25 * k, d * 0.85 * k, 0, false);
  });
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);
const LT = (x: number, y: number, z: number): V3 => at(LEITH, x, y, z);
/** a profile facing the world direction (dx, dz) as seen from the camera */
const facing = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => viewOf(cam, x, z, dx, dz).mirror;

// ---------------- per shot ----------------
/** 2: the compound in the morning: Ducat at the open door, McArthur crossing the yard, Marshall by the tower */
const morning = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, 8.2, TOP, 5.95, { fo: { expr: f >= 150 ? "smile" : "neutral", facing: -1, blink: lidAt(t, DUCAT.i, [150 / FPS]) } });
  put(cam, out, t, MARSHALL, 3.0, TOP, 4.6, { fo: { expr: "smile", facing: 1, look: 1 } });
  const u = (f - 100) / FPS, x = 7.0 - 0.95 * u, z = 11.0;
  put(cam, out, t, MCARTHUR, x, TOP, z, { walk: { dx: -1, dz: 0, phase: (u * 0.9) % 1 }, so: { expr: "stern" }, fo: { expr: "stern" } });
};

/** 3: Ducat at the desk, chalking the readings on the slate (after the clock) */
const chalk = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 240) return;
  put(cam, out, t, DUCAT, ...R(3.45, 1.15), { fo: { expr: "smile_closed", tilt: q(2.5 * Math.sin(t * 2.4), 4), headTilt: 4 } });
};

/** 4: Ducat with the slate, Marshall copying into the big logbook */
const desk = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, ...R(2.8, 1.15), { fo: { expr: "neutral", facing: 1, look: 1 } });
  put(cam, out, t, MARSHALL, ...R(3.7, 1.1), { fo: { expr: f >= 429 ? "smile_closed" : "smile", prop: "book", facing: -1, tilt: q(2 * Math.sin(t * 1.8), 4) } });
};

/** 5: the lamp room: Marshall polishing the lens, McArthur filling the oil fountain */
const lampRoom = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MARSHALL, ...R(LX - 1.15, 1.0), { fo: { expr: "smile_closed", facing: 1, look: 1, wave: q(0.5 + 0.5 * Math.sin(t * 7), 8) } });
  const [x, , z] = R(LX + 1.0, 1.05);
  put(cam, out, t, MCARTHUR, x, 0, z, { side: true, mirror: facing(cam, x, z, -1, -0.4), so: { mode: "push", pose: q(0.4 + 0.12 * Math.sin(t * 2.2), 8), expr: "stern" } });
};

/** 9: the Archtor's lookouts at the starboard rail in the rain */
const lookouts = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, seaman(0), ...archPt(f, 23.6, 5.5, 4.9), { fo: { expr: "stern", look: 1 } });
  put(cam, out, t, seaman(3), ...archPt(f, 21.4, 5.5, 4.6), { fo: { expr: "neutral", look: 1, facing: 1 } });
};
/** 11 (after the cut): the lookout close: the light should be there; there is nothing */
const nothing = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 1250) return;
  const e: Expr = f >= 1276 ? "nervous" : "stern";
  put(cam, out, t, seaman(0), ...archPt(f, 23.6, 5.5, 4.9), { fo: { expr: e, look: 1, blink: lidAt(t, seaman(0).i, [1276 / FPS]) } });
};
/** 12: the mate writes it in the log under the deck lantern */
const shipLog = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, seaman(2), ...archPt(f, 4.0, 5.5, 4.9), { fo: { expr: "stern", prop: "book", tilt: q(2 * Math.sin(t * 2), 4) } });
  const [x, y, z] = archPt(f, 4.75, 7.45, 4.3);
  fxAt(out, "glowLantern", 256, 256, glowDisc, x, y, z, 0.42, 0.42, 0, true);
};

/** 14: Leith: dockers on the quay by the moored Archtor */
const leith = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f >= 1518) return;
  put(cam, out, t, worker(0), ...LT(-30, 2.6, -6.5), { side: true, so: { mode: "push", pose: q(0.5 + 0.3 * Math.sin(t * 3), 8), expr: "stern" } });
  put(cam, out, t, worker(2), ...LT(-24, 2.6, -5), { fo: { expr: "grin" } });
  const u = (f - 1463) / FPS;
  put(cam, out, t, worker(1), ...LT(6 + 1.2 * u, 2.6, -8), { walk: { dx: 1, dz: 0, phase: (u * 0.9) % 1 } });
  put(cam, out, t, seaman(1), ...LT(18, 2.6, -3), { fo: { expr: "smile" } });
};

/** 15: Breasclete: Moore packing his bag on the bench by his door */
const packing = (f: number, t: number, cam: CamInfo, out: Out) => {
  const [x, y, z] = SG(2.6, 0, -0.85);
  put(cam, out, t, MOORE, x, y, z, { side: true, mirror: facing(cam, x, z, 0, -1), so: { mode: "push", pose: q(0.3 + 0.12 * Math.sin(t * 2.6), 8), expr: f >= 1663 ? "smile" : "neutral" } });
};

/** 16: the Hesperus at the pier: a seaman on deck, one on the pier */
const atPier = (f: number, t: number, cam: CamInfo, out: Out) => {
  const h = hesPierAt(f);
  put(cam, out, t, seaman(1), h[0] + 4, 3.2, h[2] + 2.0, { fo: { expr: "neutral" } });
  put(cam, out, t, seaman(0), 2566, PIER.top, 91.6, { fo: { expr: "smile" } });
};

/** 17-18: the gale at Breasclete: spray bursting on the rocks and over the pier head, rain */
const gale = (t: number, out: Out) => {
  for (let k = 0; k < 6; k++) { const p = SG(-23.5 + 1.5 * Math.sin(k * 2.1), 0, -78 + k * 4); burst(out, t, p[0] - 3, p[2], 2.2 + k * 0.3, k * 0.7 + hh(k, 4), 8); }
  for (let k = 0; k < 4; k++) spray(out, t, PIER.x0 + 2 + k * 5, PIER.top, PIER.z0 - 0.5, 2.4 + k * 0.35, k * 0.9, 4.5);
  for (let k = 0; k < 3; k++) spray(out, t, PIER.x0 + 2 + k * 5, PIER.top, PIER.z1 + 0.5, 2.8 + k * 0.4, k * 1.3 + 0.5, 4);
};
const doorway = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f >= 2034 && f < 2060) return;
  put(cam, out, t, MOORE, ...SG(3.2, 0, 0.2), { fo: { expr: f >= 2060 ? "stern" : "neutral", facing: -1, look: -1 } });
};

/** 19: Christmas night: the lit windows, the chimney smoke */
const christmas = (t: number, out: Out) => {
  for (const dz of [-13, 0, 13]) {
    const [x, y, z] = SG(3.86, 0, dz);
    for (const s of [-1, 1]) fxAt(out, "glowWin", 256, 256, glowWin, x - 0.1, y + 1.6, z + s * 2.0, 1.5, 1.6, 0, true);
    smoke(out, t + dz * 0.1, x + 2.6, y + 6.2, z + 2.95, 0.9, 0.35);
  }
};

/** 20: Mary Ducat and the four children at their door, looking out to sea */
const family = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MRS_DUCAT, ...SG(2.6, 0, -13.0), { fo: { expr: "neutral", look: -1 } });
  ([[2.2, -12.0], [2.8, -11.2], [2.0, -10.5], [2.6, -12.1]] as const).forEach(([x, z], k) => {
    put(cam, out, t, ducatChild(k), ...SG(x + 0.4 * (k % 2), 0, z + 0.2 * k), { fo: { expr: k === 3 ? "neutral" : ducatChild(k).expr, facing: -1, look: -1 } });
  });
};

/** 21: the twenty sixth: Moore on deck at the rail, a seaman casting off on the pier, smoke from the funnel */
const sailing = (f: number, t: number, cam: CamInfo, out: Out) => {
  const h = hesPierAt(f);
  put(cam, out, t, MOORE, h[0] - 3, 3.2, h[2] + 3.4, { fo: { expr: "smile_closed", facing: -1 } });
  put(cam, out, t, HARVIE, h[0] - 9, 3.2, h[2] + 1.6, { fo: { expr: "stern", facing: -1 } });
  put(cam, out, t, seaman(0), 2556, PIER.top, 91.4, { fo: { expr: "smile", wave: f >= 2340 ? q(0.5 + 0.5 * Math.sin(t * 6), 6) : undefined } });
  smoke(out, t, h[0] + 2.4, 3.2 + 2.4 + 7.4, h[2], 1.6, 0.6);
};

/** 22, 24: Captain Harvie on the foredeck, Moore beside him */
const bridge = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  if (id === 24 && f >= 2676 && f < 2705) return; // the view through the glass
  let e: Expr = "stern";
  if (id === 22) e = f >= 2456 ? "smile_closed" : "stern";
  if (id === 24) e = f >= WRONG ? "nervous" : "stern";
  put(cam, out, t, HARVIE, ...(id === 24 ? hesPt(f, 10.5, 3.2, 1.0) : hesPt(f, 9.0, 3.2, 1.4)), { fo: { expr: e, look: id === 24 ? -1 : 0 } });
  if (id === 22) put(cam, out, t, MOORE, ...hesPt(f, 9.6, 3.2, -0.5), { fo: { expr: f >= 2456 ? "smile" : "neutral", facing: 1, look: 1 } });
};

/** the Archtor's port lights and masthead light seen from far off (night shots 7, 10, 13): glow cards that bloom */
const shipLights = (f: number, out: Out, size: number) => {
  for (let k = 0; k < 7; k++) { const [x, y, z] = archPt(f, -34 + k * 11, 3.6, 6.7); fxAt(out, "glowPort", 256, 256, glowDisc, x, y, z, size, size, 0, true); }
  const [x, y, z] = archPt(f, 30.4, 27.8, 0); fxAt(out, "glowMast", 256, 256, glowDisc, x, y, z, size * 1.6, size * 1.6, 0, true);
};

/** everything with a face in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 2) morning(f, t, cam, out);
  if (id === 3) chalk(f, t, cam, out);
  if (id === 4) desk(f, t, cam, out);
  if (id === 5) lampRoom(f, t, cam, out);
  if (id === 7) shipLights(f, out, 2.2);
  if (id === 10 || id === 13) shipLights(f, out, 5);
  if (id === 9) lookouts(f, t, cam, out);
  if (id === 11) nothing(f, t, cam, out);
  if (id === 12) shipLog(f, t, cam, out);
  if (id === 14) leith(f, t, cam, out);
  if (id === 15) packing(f, t, cam, out);
  if (id === 16) atPier(f, t, cam, out);
  if (id === 17 || id === 18) gale(t, out);
  if (id === 18) doorway(f, t, cam, out);
  if (id === 19) christmas(t, out);
  if (id === 20 && f < 2189) family(t, cam, out);
  if (id === 21) sailing(f, t, cam, out);
  if (id === 22 || id === 24) bridge(id, f, t, cam, out);
  if (s.rain) rain(out, cam, t, s.storm ? 1.2 : 1);
  return out;
};
