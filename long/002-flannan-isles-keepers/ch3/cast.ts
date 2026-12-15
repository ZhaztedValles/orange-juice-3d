// Chapter 3 cast: who stands where in every shot, plus the one-off effect cards (spray at the cliffs, the bow, the
// pier and the shore; funnel smoke, dimmed at night). Shared presets come from ../shared/cast. Every expression is
// fixed for the whole of a shot or changes only on a cut frame, so no face swaps mid-shot.
import { Pen } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, setStageLight } from "../../../src/engine/cards";
import {
  put, DUCAT, MARSHALL, MCARTHUR, MOORE, HARVIE, MRS_DUCAT, ducatChild, islander, seaman,
} from "../shared/cast";
import {
  FPS, SHOTS, TOP, DOOR_OUT, ROOMS, LX, EL, EO, ET, PIER_TOP, at, SG, archAt, archDayAt, archPt, HARB, hesLeaveAt, hesSeaAt, hesPt,
  marshallAt, V3,
} from "./story";

// ---------------- effect drawings ----------------
/** a puff of spray or smoke at stage t (0..1): it fades IN over the first 15 % and out after, so it never pops */
const softPuff = (p: Pen, t: number, rgb: string) => {
  const a = Math.min(1, t / 0.15) * (1 - t);
  for (let i = 0; i < 5; i++) {
    const ang = ((160 + i * 55) * Math.PI) / 180, d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(ang), 180 + d * 0.45 * Math.sin(ang), r, r * 0.8, `rgba(${rgb},${a.toFixed(3)})`, 0);
  }
};

// ---------------- helpers ----------------
type Out = Stage;
const fxAt = (out: Out, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
/** a puff at stage u (0 = born, 1 = gone: it fades out by itself, so nothing ever pops away); dark = the night version
 *  (the world dims cards whose key starts with "dk") */
const puffAt = (out: Out, u: number, x: number, y: number, z: number, size: number, dark = false, rgb = "238,225,205") => {
  if (u < 0 || u >= 1) return;
  const uq = q(u, 30), sz = size * (0.4 + 0.8 * Math.sqrt(u));
  fxAt(out, `${dark ? "dk" : ""}sp${rgb}|${uq}`, 300, 300, (p) => softPuff(p, uq, rgb), x, y, z, sz, sz, 0, true);
};
/** spray bursting against the rocks: a puff growing and fading every `per` seconds */
const spray = (out: Out, t: number, x: number, y: number, z: number, per: number, ph: number, size = 3, dark = false) => {
  const u = (((t + ph) % per) + per) % per / 1.4;
  puffAt(out, u, x, y + 0.6 * size * Math.min(u, 1), z, size, dark);
};
/** funnel smoke: a stream of puffs drifting back from the funnel top `top` (world), the ship moving at vx m/s */
const smoke = (out: Out, f: number, top: V3, vx: number, dark: boolean) => {
  for (let k = 0; k < 8; k++) {
    const age = ((f / 9 + k) % 8) / 8, s = age * 8 * 9 / FPS; // seconds since the puff left the funnel
    puffAt(out, age, top[0] - vx * s - 1.2 * s, top[1] + 1.6 * s, top[2] + 0.4 * s, 7, dark, "120,118,122");
  }
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);
const ELp = (a: number, y: number, o: number): V3 => [EL[0] + ET[0] * a + EO[0] * o, y, EL[2] + ET[1] * a + EO[1] * o];
/** the Archtor's funnel top in the world (her funnel stands at local x -3.8, top about y 18.9) */
const archSmokeTop = (p: V3): V3 => [p[0] - 4.6, 18.9, p[2]];
/** the Hesperus funnel top (local x -2 -> world +2: she points -x) */
const hesSmokeTop = (p: V3): V3 => [p[0] + 2.6, 12.6, p[2]];

// ---------------- per shot ----------------
/** 1: the swell against the east cliffs */
const eastCliffs = (t: number, out: Out) => {
  for (let k = 0; k < 6; k++) { const p = ELp(-40 + k * 16, 0, 1.5); spray(out, t, p[0], 0.5, p[2], 3.4 + k * 0.3, k * 0.9, 9); }
};

/** 2: an ordinary morning in the compound: Ducat at the house door, Marshall crossing, McArthur by the gate */
const morning = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, DOOR_OUT[0], TOP, DOOR_OUT[2], { fo: { expr: "neutral", facing: -1 } });
  const m = marshallAt(f);
  put(cam, out, t, MARSHALL, m[0], m[1], m[2], { walk: { dx: -1, dz: 0, phase: (t * 0.85) % 1 }, so: { expr: "smile" }, fo: { expr: "smile" } });
  put(cam, out, t, MCARTHUR, -0.6, TOP, 8.4, { fo: { expr: "smile_closed", facing: 1, look: 1 } });
};

/** 3 (after the cut at 216): Marshall chalks the nine o'clock readings onto the slate */
const chalk = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 216) return;
  put(cam, out, t, MARSHALL, ...R(3.45, 1.25), { fo: { expr: "stern", facing: 1, look: 1, wave: q(0.35 + 0.12 * Math.sin(t * 9), 8) } });
};

/** 4 (after the cut at 390): Ducat copies the notes into the logbook */
const logbook = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 390) return;
  put(cam, out, t, DUCAT, ...R(3.45, 1.25), { fo: { expr: "smile_closed", prop: "book", tilt: q(2 * Math.sin(t * 1.6), 4) } });
};

/** 5: the lamp room in the afternoon: McArthur polishing the lens, Ducat with the oil can at the burner */
const lampRoom = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MCARTHUR, ...R(LX - 1.15, 1.0), { fo: { expr: "smile_closed", facing: 1, look: 1, wave: q(0.5 + 0.5 * Math.sin(t * 6.5), 8) } });
  put(cam, out, t, DUCAT, ...R(LX + 1.05, 1.1), { fo: { expr: "neutral", facing: -1, look: -1 } });
};

/** 7-9, 13-15: the Archtor's smoke (dimmed at night) */
const archSmoke = (id: number, f: number, out: Out) => {
  const p = id === 15 ? archDayAt(f) : archAt(f);
  smoke(out, f, archSmokeTop(p), 5.5, id !== 15);
};

/** 9: the lookout on the bow (profile while seen from behind; his face after the cut), spray off the bow */
const lookout = (f: number, t: number, cam: CamInfo, out: Out) => {
  const p = archPt(f, 38, 5.5, 0), bob = 0.15 * Math.sin(t * 0.7);
  if (f < 1042) put(cam, out, t, seaman(3), p[0], p[1] + bob, p[2], { side: true, so: { expr: "stern" } });
  else put(cam, out, t, seaman(3), p[0], p[1] + bob, p[2], { fo: { expr: "nervous", look: 1 } });
  for (const s of [-1, 1]) { const b = archPt(f, 44, 0, s * 4.5); spray(out, t, b[0], 1.2, b[2], 2.4 + 0.4 * s, s * 0.7, 5, true); }
};

/** 13: on the bridge roof: the officer writes in the log; the lookout points back at the dark island */
const bridge = (f: number, t: number, cam: CamInfo, out: Out) => {
  const bob = 0.15 * Math.sin(t * 0.7);
  const o = archPt(f, 4.6, 10.3 + bob, -1.4), l = archPt(f, 7.0, 10.3 + bob, -2.6);
  put(cam, out, t, seaman(0), o[0], o[1], o[2], { fo: { expr: "stern", prop: "book", tilt: q(1.5 * Math.sin(t * 1.4), 4) } });
  put(cam, out, t, seaman(1), l[0], l[1], l[2], { fo: { expr: "nervous", facing: 1, look: 1, wave: 0.9 } });
};

/** 16: Moore at his cottage door, his kit bag beside him */
const packing = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { fo: { expr: "smile_closed", facing: -1, look: -1 } });
};

/** 18-19: the gale: waves bursting over the pier end and along the moored Hesperus */
const pierSpray = (t: number, out: Out, big: number) => {
  for (let k = 0; k < 4; k++) spray(out, t, 2563 + k * 2.6, 0.6, 88.6 + (k % 2) * 4.8, 2.2 + 0.3 * k, k * 0.9 + hh(k, 5), big);
};
const hullSpray = (f: number, t: number, out: Out) => {
  for (let k = 0; k < 5; k++) spray(out, t, HARB[0] - 22 + k * 11, 0.4, HARB[2] + 5.2, 2.6 + 0.35 * (k % 3), k * 1.1 + hh(k, 7), 7);
  smoke(out, f, hesSmokeTop(HARB), 0, false);
};

/** 20: the days pass: Moore at his door; on the pier; on the shore, looking west */
const waiting = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 2028) put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { fo: { expr: "nervous", facing: -1, look: -1 } });
  else if (f < 2055) { put(cam, out, t, MOORE, 2568, PIER_TOP, 91.7, { side: true, mirror: true, so: { expr: "stern" } }); pierSpray(t, out, 5); }
  else {
    put(cam, out, t, MOORE, ...SG(-19.5, 0, 0), { side: true, mirror: true, so: { expr: "nervous" } });
    for (let k = 0; k < 3; k++) { const p = SG(-31.5 + k * 1.2, 0, -6 + k * 7); spray(out, t, p[0], 0.2, p[2], 2.6 + k * 0.5, k * 1.1 + hh(k, 2), 2.4); }
  }
};

/** 21 (after the cut at 2139): Mary Ducat, her four children and two neighbours on the shore, looking out to sea */
const families = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 2139) return;
  put(cam, out, t, MRS_DUCAT, ...SG(-19.6, 0, 0.6), { side: true, mirror: true, so: { expr: "nervous" } });
  const kids: [number, number][] = [[-18.4, 2.0], [-18.0, -0.9], [-17.0, 1.2], [-16.6, 2.9]];
  kids.forEach(([x, z], k) => put(cam, out, t, ducatChild(k), ...SG(x, 0, z), { fo: { expr: "nervous", facing: -1, look: -1 } }));
  put(cam, out, t, islander(0), ...SG(-21.2, 0, -2.6), { fo: { expr: "stern", facing: -1, look: -1 } });
  put(cam, out, t, islander(1), ...SG(-15.4, 0, -2.2), { fo: { expr: "neutral", facing: -1, look: -1 } });
};

/** 23: on the deck of the Hesperus: Captain Harvie, Joseph Moore beside him */
const onDeck = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  const o = hesSeaAt(f), deck = 3.2 + 0.12 * Math.sin(t * 0.9);
  const h = hesPt(o, 8.6, 0, 1.2), m = hesPt(o, 8.4, 0, -1.3);
  put(cam, out, t, HARVIE, h[0], deck, h[2], { fo: { expr: id === 25 ? "nervous" : "stern", facing: -1, look: id === 25 ? -1 : 0 } });
  put(cam, out, t, MOORE, m[0], deck, m[2], { fo: { expr: id === 25 ? "nervous" : "neutral", facing: 1, look: 1 } });
  smoke(out, f, hesSmokeTop(o), -4.5, false);
};

/** 25 (after the cut at 2692): the empty east landing, the swell washing its foot */
const landing = (t: number, out: Out) => {
  for (let k = 0; k < 4; k++) { const p = ELp(-7 + k * 4.6, 0, 1.4); spray(out, t, p[0], 0.4, p[2], 3.1 + k * 0.4, k * 1.3, 2.6); }
};

/** everything with a face (and every effect card) in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 1) eastCliffs(t, out);
  if (id === 2) morning(f, t, cam, out);
  if (id === 3) chalk(f, t, cam, out);
  if (id === 4) logbook(f, t, cam, out);
  if (id === 5) lampRoom(t, cam, out);
  if ((id >= 7 && id <= 10) || id === 13 || id === 14 || (id === 15 && f < 1520)) archSmoke(id, f, out);
  if (id === 9) lookout(f, t, cam, out);
  if (id === 13) bridge(f, t, cam, out);
  if (id === 16) packing(t, cam, out);
  if (id === 17 && f < 1809) smoke(out, f, hesSmokeTop(HARB), 0, false);
  if (id === 18) pierSpray(t, out, 8);
  if (id === 19) hullSpray(f, t, out);
  if (id === 20) waiting(f, t, cam, out);
  if (id === 21) families(f, t, cam, out);
  if (id === 22) smoke(out, f, hesSmokeTop(hesLeaveAt(f)), -3.2, false);
  if (id === 23 || (id === 25 && f < 2692)) onDeck(id, f, t, cam, out);
  if (id === 24) smoke(out, f, hesSmokeTop(hesSeaAt(f)), -4.5, false);
  if (id === 25 && f >= 2692) landing(t, out);
  return out;
};
