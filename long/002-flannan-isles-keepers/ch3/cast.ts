// Chapter 3 cast: who stands where in every shot, plus the one-off effect cards (spray at the bow and on the Lewis
// shore, the funnel smoke, the glow of the chart-room lamp and of the Christmas candle). The shared presets are
// in the shared folder (cast.ts); the Archtor's mate and the Leith dockers are built here from shared outfits with their own faces.
import { Pen, Expr, fxPuff } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, lidAt, setStageLight } from "../../../src/engine/cards";
import { Char, put, DUCAT, MARSHALL, MCARTHUR, MOORE, HARVIE, MRS_DUCAT, ducatChild, islander, seaman, worker } from "../shared/cast";
import { heightAt } from "../shared/island";
import {
  FPS, SHOTS, TOP, ROOMS, COT, CHART, LX, ARCH_QUAY, LEITH, QUAY_Y, PIER_Y, HES_PIER, XMAS, SEES, at, SG, archPt, hesPt, mooreWalkX, marshallWalk, V3,
} from "./story";

/** the Archtor's mate (writes the log): a seaman's jersey under a dark officer's cap, his own face */
const MATE: Char = { i: 370, okey: "archMate", o: { ...seaman(0).o, jacket: "#1f2638", beard: undefined, moustache: "#5a4030", locks: "#5a4030" }, scale: 1, expr: "stern" };

// ---------------- effect drawings ----------------
const glowDisc = (p: Pen) => { for (let k = 0; k < 6; k++) p.ell(128, 128, 120 - k * 18, 120 - k * 18, `rgba(255,214,150,${0.06 + k * 0.05})`, 0); };

// ---------------- helpers ----------------
type Out = Stage;
const fxAt = (out: Out, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
/** a soft puff at age u (0..1): grows and fades */
const puffAt = (out: Out, u: number, x: number, y: number, z: number, size: number) => {
  if (u <= 0 || u >= 1) return;
  const uq = q(u, 30), sz = size * (0.4 + 0.8 * Math.sqrt(u));
  fxAt(out, `puff${uq}`, 300, 300, (p) => fxPuff(p, uq), x, y + 0.6 * size * u, z, sz, sz, 0, true);
};
/** spray bursting against the rocks (or the bow): a puff growing and fading every `per` seconds */
const spray = (out: Out, t: number, x: number, y: number, z: number, per: number, ph: number, size = 3) => {
  const u = (((t + ph) % per) + per) % per / 1.4;
  if (u < 1) puffAt(out, u, x, y, z, size);
};
/** funnel smoke: a chain of puffs drifting off downwind (dx, dz per second) */
const smoke = (out: Out, t: number, top: V3, dx: number, dz: number, size = 3.5) => {
  for (let k = 0; k < 7; k++) {
    const age = ((t * 0.5 + k / 7) % 1);
    puffAt(out, Math.min(0.97, 0.12 + age * 0.85), top[0] + dx * age * 4, top[1] + 0.5 + age * 2, top[2] + dz * age * 4, size * (1 + age));
  }
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);
const C = (x: number, z: number): V3 => at(COT, x, 0, z);
const H = (x: number, z: number): V3 => at(CHART, x, 0, z);
const ground = (x: number, z: number): V3 => [x, heightAt(x, z), z];
const archBob = (t: number) => 0.15 * Math.sin(t * 0.7);
const hesBob = (t: number) => 0.12 * Math.sin(t * 0.9);

// ---------------- per shot ----------------
/** 2: the compound in the morning: Ducat at the house door, McArthur by the wall, Marshall crossing to the gate */
const compound = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, 8.2, TOP, 6.6, { fo: { expr: "smile_closed", facing: -1 } });
  put(cam, out, t, MCARTHUR, ...ground(3.2, 3.6), { fo: { expr: "neutral", facing: 1 } });
  const [x, z] = marshallWalk(f);
  put(cam, out, t, MARSHALL, x, TOP, z, { walk: { dx: -0.77, dz: 0.64, phase: (t * 0.9) % 1 }, fo: { expr: "smile" }, so: { expr: "smile" } });
};

/** 3: nine o'clock: Marshall at the desk chalking the readings on the slate */
const slateWriter = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MARSHALL, ...R(3.45, 1.2), { fo: { expr: "smile_closed", prop: "book", tilt: q(2 * Math.sin(t * 2.2), 4) } });
};

/** 4: (after the slate insert) Ducat at the table copying the notes into the logbook */
const logCopy = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f >= 399) put(cam, out, t, DUCAT, ...R(0, -0.75), { fo: { expr: "neutral", prop: "book", tilt: q(1.5 * Math.sin(t * 1.8), 4) } });
};

/** 5: the lamp room: McArthur polishing the lens, Ducat filling the oil fountain */
const lampWork = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MCARTHUR, ...R(LX - 1.15, 1.0), { fo: { expr: "stern", facing: 1, look: 1, wave: q(0.5 + 0.5 * Math.sin(t * 6.5), 8) } });
  put(cam, out, t, DUCAT, ...R(LX + 1.0, 1.0), { side: true, mirror: true, so: { mode: "push", pose: q(0.45 + 0.2 * Math.sin(t * 2.6), 8), expr: "stern" } });
};

/** 8: two seamen at the Archtor's rail in the night wind */
const archDeck = (f: number, t: number, cam: CamInfo, out: Out) => {
  const y = 5.5 + archBob(t);
  const a = archPt(f, 8.2, 0, 5.4), b = archPt(f, 11.0, 0, 5.1);
  put(cam, out, t, seaman(0), a[0], y, a[2], { fo: { expr: "stern", facing: 1 } });
  put(cam, out, t, seaman(2), b[0], y, b[2], { fo: { expr: "neutral", facing: -1, look: -1 } });
};

/** 9, 11: the lookout at the bow (seaman 3, red cap), spray flying over the bow; "nothing": his face falls on the cut */
const lookout = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  const y = 5.5 + archBob(t), p = archPt(f, 35.6, 0, -0.1);
  const e: Expr = id === 11 ? "nervous" : f >= 1052 ? "stern" : "neutral";
  put(cam, out, t, seaman(3), p[0], y, p[2], { fo: { expr: e, look: id === 11 ? -1 : 0 } });
  for (let k = 0; k < 3; k++) { const s = archPt(f, 44 + k * 2, 0, (k - 1) * 4.5); spray(out, t, s[0], 1.2, s[2], 2.4 + k * 0.4, k * 0.9, 5); }
};

/** 12: the chart room: the mate writes in the log by the lamp */
const chartRoom = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MATE, ...H(0, -0.7), { fo: { expr: "stern", prop: "book", tilt: q(1.5 * Math.sin(t * 2), 4) } });
  const [x, , z] = H(-1.1, -0.1);
  fxAt(out, "glowChart", 256, 256, glowDisc, x, 1.78, z, 0.7, 0.7, 0, true);
};

/** 7, 10, 13: the Archtor's smoke */
const archSmoke = (f: number, t: number, out: Out) => smoke(out, t, archPt(f, -4.6, 5.5 + 2.4 + 11, 0), -2.5, -0.4, 4.5);

/** 14: Leith: dockers on the quay by the moored Archtor */
const leith = (t: number, cam: CamInfo, out: Out) => {
  const [qx, , qz] = ARCH_QUAY;
  put(cam, out, t, worker(0), qx - 26, QUAY_Y, LEITH[2] - 4, { fo: { expr: "neutral", facing: 1 } });
  put(cam, out, t, worker(3), qx - 23.5, QUAY_Y, LEITH[2] - 5, { side: true, so: { mode: "push", pose: q(0.5 + 0.3 * Math.sin(t * 2.4), 8), expr: "stern" } });
  put(cam, out, t, seaman(1), qx - 14, QUAY_Y, LEITH[2] - 2.5, { fo: { expr: "smile", facing: -1 } });
  void qz;
};

/** 15: Moore packing his bag at the table */
const packing = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE, ...C(0.05, -0.85), { fo: { expr: f >= 1671 ? "smile_closed" : "smile", facing: 1, look: 1, wave: q(0.5 + 0.5 * Math.sin(t * 3), 6) } });
};

/** 16: seamen loading the Hesperus at the pier */
const pier = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, seaman(0), 2560, PIER_Y, 89.2, { side: true, mirror: true, so: { mode: "push", pose: q(0.5 + 0.3 * Math.sin(t * 2.4), 8), expr: "stern" } });
  put(cam, out, t, seaman(2), 2566, PIER_Y, 90.2, { fo: { expr: "smile", facing: -1 } });
  put(cam, out, t, seaman(1), HES_PIER[0] + 10, 3.2 + hesBob(t), HES_PIER[2] + 2.4, { fo: { expr: "neutral", facing: 1 } });
};

/** 17: the gale: breakers on the shore; Harvie on the pier watching the sea */
const gale = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 1903) {
    for (let k = 0; k < 6; k++) { const z = 96 + k * 5, x = 2577 - 6 * Math.sin(z * 0.011 + 0.7); spray(out, t, x, 0.5, z, 2.2 + k * 0.3, k * 0.7 + hh(k, 3), 5.5); }
  } else {
    put(cam, out, t, HARVIE, 2569, PIER_Y, 90.6, { fo: { expr: "stern", look: -1 } });
    for (let k = 0; k < 4; k++) spray(out, t, 2540 + k * 9, 0.8, 92.8 + (k % 2), 2.0 + k * 0.35, k * 0.8, 4.5);
  }
};

/** 18: Moore seated at his table: the calendar days (the face changes only on cuts); Christmas by the candle */
const waiting = (f: number, t: number, cam: CamInfo, out: Out) => {
  const e: Expr = f < 2030 ? "neutral" : f < 2057 ? "stern" : f < XMAS - 2 ? "nervous" : "neutral";
  put(cam, out, t, MOORE, COT[0], 0.35, COT[2] - 1.0, { fo: { mode: "sit", expr: e, look: f >= 2057 && f < XMAS - 2 ? 1 : f >= XMAS - 2 ? -1 : 0, headTilt: f >= XMAS - 2 ? -5 : 0 } });
  if (f >= XMAS - 2) { const [x, , z] = C(-0.45, 0.25); fxAt(out, "glowCandle", 256, 256, glowDisc, x, 1.04, z, 0.3, 0.36, 0, true); }
};

/** 19: Mary Ducat and the four children at their door looking out to sea; two islanders by the wall */
const families = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MRS_DUCAT, ...SG(2.6, 0, 12.0), { fo: { expr: "nervous", look: -1 } });
  ([[2.2, 13.0], [2.8, 13.8], [2.0, 14.5], [2.6, 12.9]] as const).forEach(([x, z], k) => {
    put(cam, out, t, ducatChild(k), ...SG(x + 0.4 * (k % 2), 0, z + 0.2 * k), { fo: { expr: k === 3 ? "neutral" : "nervous", facing: -1 } });
  });
  put(cam, out, t, islander(0), ...SG(3.6, 0, 9.0), { fo: { expr: "nervous", facing: -1, look: -1 } });
  put(cam, out, t, islander(3), ...SG(4.2, 0, 8.2), { fo: { expr: "stern", facing: -1 } });
  void f;
};

/** 20: the morning of the 26th: Moore walks down the pier with his bag toward the Hesperus, smoke from her funnel */
const sailing = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE, mooreWalkX(f), PIER_Y, 90.0, { walk: { dx: -1, dz: 0, phase: (t * 0.9) % 1 }, fo: { expr: "smile" }, so: { expr: "smile" } });
  put(cam, out, t, seaman(2), 2563, PIER_Y, 89.0, { fo: { expr: "smile", facing: 1, wave: q(0.5 + 0.5 * Math.sin(t * 6), 6) } });
  smoke(out, t, [HES_PIER[0] - 2.4, 3.2 + 2.4 + 7.4, HES_PIER[2]], -1.6, 0.6, 3);
};

/** 21, 23: Harvie on the Hesperus deck forward of the bridge; Moore at the port rail (21 after the cut) */
const hesDeck = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  const y = 3.2 + hesBob(t), hv = hesPt(f, 11, 0, 1.0);
  if (id === 21 && f < 2454) put(cam, out, t, HARVIE, hv[0], y, hv[2], { fo: { expr: "stern", facing: -1 } });
  if (id === 21 && f >= 2454) { const m = hesPt(f, -14, 0, -3.4); put(cam, out, t, MOORE, m[0], y, m[2], { fo: { expr: "smile_closed", facing: 1, look: 1 } }); }
  if (id === 23 && f < 2700) {
    const fo = { expr: (f >= SEES ? "nervous" : "stern") as Expr, look: f >= SEES ? 1 : 0, blink: lidAt(t, HARVIE.i, [SEES / FPS + 2 / FPS]) };
    put(cam, out, t, HARVIE, hv[0], y, hv[2], { fo });
  }
  smoke(out, t, hesPt(f, 2.4, 3.2 + 2.4 + 7.4, 0), 2.5, 0.4, 3);
};

/** everything with a face in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 2) compound(f, t, cam, out);
  if (id === 3) slateWriter(t, cam, out);
  if (id === 4) logCopy(f, t, cam, out);
  if (id === 5) lampWork(t, cam, out);
  if (id === 7 || id === 10 || id === 13) archSmoke(f, t, out);
  if (id === 8) archDeck(f, t, cam, out);
  if (id === 9 || (id === 11 && f >= 1251)) lookout(id, f, t, cam, out);
  if (id === 12) chartRoom(t, cam, out);
  if (id === 14 && f < 1516) leith(t, cam, out);
  if (id === 15) packing(f, t, cam, out);
  if (id === 16 && f < 1811) pier(t, cam, out);
  if (id === 17) gale(f, t, cam, out);
  if (id === 18) waiting(f, t, cam, out);
  if (id === 19 && f < 2198) families(f, t, cam, out);
  if (id === 20) sailing(f, t, cam, out);
  if (id === 21 || id === 23) hesDeck(id, f, t, cam, out);
  if (id === 22) smoke(out, t, hesPt(f, 2.4, 3.2 + 2.4 + 7.4, 0), 2.5, 0.4, 3);
  return out;
};
