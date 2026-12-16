// Chapter 3 cast: who stands where in every shot, plus the one-off effect cards (spray at the pier and the shore, the
// lantern on the Archtor's deck, the lit cottage windows on Christmas night). Shared presets come from ../shared/cast;
// the Archtor's crew are the shared seamen (the README says so), her mate is a seaman with the log. Every expression is
// fixed for the whole of a shot or changes on a cut, so no face swaps mid-shot.
import { Pen, fxPuff } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, setStageLight } from "../../../src/engine/cards";
import { put, DUCAT, MARSHALL, MCARTHUR, MOORE, HARVIE, MRS_DUCAT, ducatChild, islander, seaman } from "../shared/cast";
import { FPS, SHOTS, TOP, ROOMS, LX, DOOR_OUT, at, SG, arPt, shipPt, WINDOWS, PIER, V3 } from "./story";

// ---------------- effect drawings ----------------
/** a warm lamp glow (the Archtor's deck lantern, the cottage windows) */
const glowDisc = (p: Pen) => { for (let k = 0; k < 6; k++) p.ell(128, 128, 120 - k * 18, 120 - k * 18, `rgba(255,214,150,${0.06 + k * 0.05})`, 0); };

// ---------------- helpers ----------------
type Out = Stage;
const fxAt = (out: Out, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
/** spray bursting against the rocks: a puff growing and fading every `per` seconds (fades in and out: never pops) */
const spray = (out: Out, t: number, x: number, y: number, z: number, per: number, ph: number, size = 3) => {
  const u = (((t + ph) % per) + per) % per / 1.4;
  if (u >= 1) return;
  const uq = q(u, 30), sz = size * (0.4 + 0.8 * Math.sqrt(u));
  fxAt(out, `puff${uq}`, 300, 300, (p) => fxPuff(p, uq), x, y + 0.6 * size * u, z, sz, sz, 0, true);
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);
/** the waves along the Breasclete shore and over the pier head (bigger in the gale) */
const shoreSpray = (out: Out, t: number, big: boolean) => {
  const s = big ? 2.4 : 1;
  for (let k = 0; k < 5; k++) { const p = SG(-31.5 + k * 1.4, 0, -14 + k * 8); spray(out, t, p[0], 0.2, p[2], 3.0 + k * 0.45, k * 1.1 + hh(k, 2), 1.6 * s); }
  for (let k = 0; k < 3; k++) spray(out, t, PIER[0] - 11 + k * 0.8, 0.6, PIER[2] + (k - 1) * 1.6, 2.6 + k * 0.4, k * 0.9, 2.2 * s);
};

// ---------------- per shot ----------------
/** 2: Ducat steps out of the house door into the morning; Marshall crosses the compound */
const morning = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, ...DOOR_OUT, { fo: { expr: "neutral", facing: -1 } });
  const u = (f - 100) / FPS, x = 1.5 - 0.9 * u, z = 9.5;
  put(cam, out, t, MARSHALL, x, TOP, z, { walk: { dx: -1, dz: 0, phase: (u * 0.85) % 1 }, so: { expr: "smile" }, fo: { expr: "smile" } });
};

/** 3: nine o'clock: Ducat at the desk, chalking the readings on the slate */
const chalk = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, ...R(3.45, 1.2), { fo: { expr: "smile_closed", facing: -1, look: -1, tilt: q(1.5 * Math.sin(t * 2.4), 4) } });
};

/** 4 (after the cut at 392): Marshall copying the notes neatly into the logbook */
const copying = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f >= 392) put(cam, out, t, MARSHALL, ...R(3.4, 1.2), { fo: { expr: "smile_closed", prop: "book", tilt: q(2 * Math.sin(t * 2), 4) } });
};

/** 5: the lamp room: McArthur polishing the lens; Ducat at the burner, filling the fountain */
const lampWork = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MCARTHUR, ...R(LX - 1.15, 1.0), { fo: { expr: "smile_closed", facing: 1, look: 1, wave: q(0.5 + 0.5 * Math.sin(t * 7), 8) } });
  put(cam, out, t, DUCAT, ...R(LX + 1.0, 1.15), { fo: { expr: "stern", facing: -1, look: -1 } });
};

/** 9: two lookouts at the Archtor's bow rail; after the cut, one in profile staring into the dark */
const lookouts = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 1044) {
    put(cam, out, t, seaman(0), ...arPt(f, 38.5, 5.5, -0.9), { fo: { expr: "stern", facing: 1, look: 1 } });
    put(cam, out, t, seaman(3), ...arPt(f, 39.4, 5.5, 1.4), { fo: { expr: "nervous", facing: 1, look: 1 } });
  } else {
    put(cam, out, t, seaman(3), ...arPt(f, 39.6, 5.5, 1.4), { side: true, so: { expr: "nervous" } });
  }
};

/** 12: the mate writes in the ship's log under the lantern at the front of the bridge */
const shipLog = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, seaman(2), ...arPt(f, 11.6, 5.5, 1.6), { fo: { expr: f >= 1349 ? "stern" : "neutral", prop: "book", tilt: q(2 * Math.sin(t * 2), 4) } });
  const g = arPt(f, 10.2, 8.1, 2.6);
  fxAt(out, "glowLantern", 256, 256, glowDisc, g[0], g[1], g[2], 0.6, 0.6, 0, true);
  if (f < 1349) put(cam, out, t, seaman(1), ...arPt(f, 12.8, 5.5, -1.4), { fo: { expr: "nervous", facing: -1, look: -1 } });
};

/** 15: Moore at his cottage door, his kit bag packed beside him */
const packing = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { fo: { expr: f >= 1663 ? "smile" : "smile_closed", facing: -1 } });
};

/** 16: Moore on the pier with his bag, the Hesperus alongside */
const pier = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 1813) {
    put(cam, out, t, MOORE, PIER[0] + 6, PIER[1], PIER[2] + 0.6, { fo: { expr: "smile", facing: -1, look: -1 } });
    put(cam, out, t, seaman(1), PIER[0] - 4, PIER[1], PIER[2] - 0.6, { side: true, mirror: true, so: { mode: "push", pose: q(0.45 + 0.25 * Math.sin(t * 2.5), 8), expr: "stern" } });
  }
  shoreSpray(out, t, false);
};

/** 18: the days pass: Moore on the shore in the gale (20th); at his door (22nd) */
const daysPass = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 2036) put(cam, out, t, MOORE, ...SG(-19.5, 0, 0), { fo: { expr: "nervous", look: -1 } });
  if (f >= 2060) put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { fo: { expr: "stern", facing: -1, look: -1 } });
  shoreSpray(out, t, true);
};

/** 19: Christmas night: warm light in every cottage window */
const christmas = (t: number, out: Out) => {
  WINDOWS.forEach(([x, y, z], k) => fxAt(out, "glowWindow", 256, 256, glowDisc, x - 0.3, y, z, 1.7 + 0.06 * Math.sin(t * 3 + k), 1.7 + 0.06 * Math.sin(t * 3 + k), 0, true));
};

/** 20: Mary Ducat, the children and two islanders on the shore, looking out to sea */
const families = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MRS_DUCAT, ...SG(-19.6, 0, 2.6), { fo: { expr: "nervous", look: -1 } });
  if (f < 2189) {
    ([[-19.0, 3.4], [-18.6, 4.3], [-19.3, 5.0], [-19.9, 1.8]] as const).forEach(([x, z], k) => {
      put(cam, out, t, ducatChild(k), ...SG(x, 0, z), { fo: { expr: k === 3 ? "neutral" : "nervous", look: -1 } });
    });
    put(cam, out, t, islander(0), ...SG(-18.2, 0, 6.4), { fo: { expr: "nervous", facing: -1 } });
    put(cam, out, t, islander(3), ...SG(-17.6, 0, 7.6), { fo: { expr: "stern", facing: -1 } });
  }
  shoreSpray(out, t, true);
};

/** 21: 26 December: the seamen on the pier cast off; Moore aboard on the foredeck */
const castOff = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 2319) {
    put(cam, out, t, seaman(0), PIER[0] - 6, PIER[1], PIER[2] - 0.6, { fo: { expr: "smile", facing: -1 } });
    const mxp = PIER[0] + 3 - 1.0 * ((f - 2240) / FPS);
    put(cam, out, t, MOORE, mxp, PIER[1], PIER[2] - 0.2, { walk: { dx: -1, dz: 0, phase: (t * 0.85) % 1 }, so: { expr: "smile" }, fo: { expr: "smile" } });
  }
  shoreSpray(out, t, false);
};

/** 22 and 24: Captain Harvie and Moore on the foredeck of the Hesperus at sea */
const deck = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  const y = 3.2 + 0.12 * Math.sin(t * 0.9);
  const [hx, , hz] = shipPt(f, 10, 0, 1.8), [mx, , mz] = shipPt(f, 10.6, 0, 0.3);
  if (id === 22) {
    put(cam, out, t, HARVIE, hx, y, hz, { fo: { expr: "stern", facing: 1, look: 1 } });
    put(cam, out, t, MOORE, mx, y, mz, { fo: { expr: f >= 2456 ? "smile_closed" : "smile", facing: -1, look: 1 } });
  } else if (f < 2676) {
    put(cam, out, t, HARVIE, hx, y, hz, { fo: { expr: "stern", look: 1 } });
  }
};

/** everything with a face (and every effect card) in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 2) morning(f, t, cam, out);
  if (id === 3) chalk(t, cam, out);
  if (id === 4) copying(f, t, cam, out);
  if (id === 5) lampWork(t, cam, out);
  if (id === 9) lookouts(f, t, cam, out);
  if (id === 12) shipLog(f, t, cam, out);
  if (id === 14 && f >= 1518) shoreSpray(out, t, false);
  if (id === 15) packing(f, t, cam, out);
  if (id === 16) pier(f, t, cam, out);
  if (id === 17) shoreSpray(out, t, true);
  if (id === 18) daysPass(f, t, cam, out);
  if (id === 19) christmas(t, out);
  if (id === 20) families(f, t, cam, out);
  if (id === 21) castOff(f, t, cam, out);
  if (id === 22 || id === 24) deck(id, f, t, cam, out);
  return out;
};
