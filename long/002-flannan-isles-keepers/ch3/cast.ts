// Chapter 3 cast: who stands where in every shot, plus the one-off effect cards (funnel smoke, spray on the rocks and
// at the Hesperus' bow, the Archtor's deck lamp, the chimney smoke and lit windows of Christmas). Shared presets come
// from ../shared/cast. Expressions change only on a cut, or behind a blink (Harvie, shot 24), so no face swaps mid-shot.
import { Pen } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, lidAt, setStageLight } from "../../../src/engine/cards";
import { put, DUCAT, MARSHALL, MCARTHUR, MOORE, HARVIE, MRS_DUCAT, ducatChild, islander, seaman } from "../shared/cast";
import {
  FPS, SHOTS, ROOMS, LX, at, SG, archPt, archBob, hesPt, COTTAGES, COT_X, lewisH, WORRY, V3,
} from "./story";

// ---------------- effect drawings ----------------
/** a soft round glow (a lamp, a lit window) */
const glowDisc = (p: Pen) => { for (let k = 0; k < 6; k++) p.ell(128, 128, 120 - k * 18, 120 - k * 18, `rgba(255,214,150,${0.06 + k * 0.05})`, 0); };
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
  const uq = q(u, 30), sz = size * (0.4 + 0.8 * Math.sqrt(u)), col = smoke ? "92,88,90" : "238,232,222";
  fxAt(out, `${smoke ? "sm" : "sp"}${uq}`, 300, 300, (p) => softPuff(p, uq, col), x, y, z, sz, sz, 0, true);
};
/** spray bursting against the rocks: a puff growing and fading every `per` seconds */
const spray = (out: Out, t: number, x: number, y: number, z: number, per: number, ph: number, size = 3) => {
  const u = (((t + ph) % per) + per) % per / 1.4;
  puffAt(out, u, x, y + 0.6 * size * Math.min(u, 1), z, size);
};
/** a smoke trail: a puff born every 3 frames at the funnel `src(fb)`, drifting downwind and rising as it fades */
const smokeTrail = (out: Out, f: number, src: (fb: number) => V3, size: number, life = 90) => {
  const f0 = Math.floor(f / 3) * 3;
  for (let fb = f0; fb > f - life; fb -= 3) {
    const age = f - fb, [x, y, z] = src(fb);
    puffAt(out, age / life, x - 0.09 * age, y + 0.05 * age, z + 0.04 * age, size, true);
  }
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);
/** the Archtor's funnel top (local -4.7, 18.9, 0) and the Hesperus' (local -2.6, 12.6, 0) */
const archFunnel = (fb: number) => archPt(fb, -4.7, 18.9, 0);
const hesFunnel = (id: number) => (fb: number) => hesPt(id, fb, -2.6, 12.6, 0);

// ---------------- per shot ----------------
/** 2: nine o'clock: Marshall at the kitchen desk, chalking the readings onto the slate */
const slateDesk = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 260) put(cam, out, t, MARSHALL, ...R(3.45, 1.2), { fo: { expr: "smile_closed", prop: "book", tilt: q(2 * Math.sin(t * 2), 4) } });
};

/** 3: Ducat copying the notes into the logbook at the table; Marshall beside him with the slate */
const logbook = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, ...R(0.05, -0.6), { fo: { expr: f >= 399 ? "smile_closed" : "neutral", prop: "book" } });
  put(cam, out, t, MARSHALL, ...R(-1.35, -0.35), { fo: { expr: "smile", facing: 1, look: 1 } });
};

/** 4: the lamp room: McArthur polishing the lens; after the cut, Ducat filling the oil fountain */
const lampRoom = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MCARTHUR, ...R(LX - 1.15, 1.0), { fo: { expr: "smile_closed", facing: 1, look: 1, wave: q(0.5 + 0.5 * Math.sin(t * 7), 8) } });
  if (f < 585) put(cam, out, t, DUCAT, ...R(LX + 1.0, 1.15), { fo: { expr: "neutral", facing: -1, look: -1 } });
  else put(cam, out, t, DUCAT, ...R(LX + 1.0, 1.15), { side: true, mirror: true, so: { mode: "push", pose: q(0.5 + 0.12 * Math.sin(t * 2.2), 8), expr: "stern" } });
};

/** 6-7, 12: the Archtor's smoke streaming back from her funnel */
const archSmoke = (f: number, out: Out) => smokeTrail(out, f, archFunnel, 9, 120);

/** 8-9: the lookout at the bow rail and the mate beside him, peering into the dark */
const lookout = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  const y = 5.5 + archBob(t);
  if (id === 8) {
    const [x, , z] = archPt(f, 40, 0, -2.2), [mx, , mz] = archPt(f, 38, 0, -0.9);
    put(cam, out, t, seaman(3), x, y, z, { fo: { expr: "stern", look: -1 } });
    put(cam, out, t, seaman(0), mx, y, mz, { fo: { expr: "neutral", facing: 1, look: 1 } });
  }
};

/** 11: the mate writes it in the ship's log by the light of the deck lamp */
const shipsLog = (f: number, t: number, cam: CamInfo, out: Out) => {
  const y = 5.5 + archBob(t), [x, , z] = archPt(f, 38.6, 0, -1.6);
  put(cam, out, t, seaman(0), x, y, z, { fo: { expr: "stern", prop: "book", tilt: q(2 * Math.sin(t * 1.6), 4) } });
  const [lx, ly, lz] = archPt(f, 37.4, 2.3, -2.6);
  fxAt(out, "glowLamp", 256, 256, glowDisc, lx, ly + y, lz, 1.4, 1.4, 0, true);
};

/** 14, 18: Moore at his cottage door at Breasclete, his kit bag beside him */
const mooreDoor = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  const expr = id === 14 ? (f >= 1640 ? "smile" : "smile_closed") : f >= 2057 ? "nervous" : f >= 2030 ? "stern" : "neutral";
  put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { fo: { expr, facing: -1, look: id === 18 ? -1 : 0 } });
};

/** 16: the waves bursting on the rocks of the Lewis shore */
const waves = (t: number, out: Out) => {
  for (let k = 0; k < 7; k++) {
    const z = 176 + k * 6, x = 2575 - 6 * Math.sin(z * 0.011 + 0.7);
    spray(out, t, x, 0.4, z, 2.2 + 0.3 * (k % 3), k * 0.71 + hh(k, 5), 7 + 2 * (k % 2));
  }
};

/** 17: the weather at the anchorage: spray at the Hesperus' bow and along the pier */
const anchorage = (t: number, out: Out) => {
  for (let k = 0; k < 2; k++) { const p = hesPt(17, 0, 24 - k * 3, 0, (k ? -1 : 1) * 3); spray(out, t, p[0], 0.6, p[2], 2.6 + 0.4 * k, k * 1.1, 5); }
  for (let k = 0; k < 4; k++) spray(out, t, 2551 + k * 5, 0.9, 89.4, 2.4 + 0.35 * k, k * 0.83 + hh(k, 2), 3.2);
};

/** 19: Christmas at dusk: smoke from every chimney, the windows lit */
const christmas = (f: number, out: Out) => {
  COTTAGES.forEach((cz, k) => {
    const y = lewisH(COT_X, cz);
    smokeTrail(out, f + k * 17, () => [COT_X + 2.5, y + 6.2, cz + 2.95], 3.2, 60);
    for (const s of [-1, 1]) fxAt(out, "glowWin", 256, 256, glowDisc, COT_X - 0.25, y + 1.6, cz + s * 2.0, 1.5, 1.5, 0, true);
  });
};

/** 20: Mary Ducat and the children at their door, a neighbour beside them, all watching the sea */
const families = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MRS_DUCAT, ...SG(2.6, 0, 12.0), { fo: { expr: "nervous", look: -1 } });
  ([[2.2, 13.0], [2.8, 13.8], [2.0, 14.5], [2.6, 12.9]] as const).forEach(([x, z], k) => {
    put(cam, out, t, ducatChild(k), ...SG(x + 0.4 * (k % 2), 0, z + 0.2 * k), { fo: { expr: k < 2 ? "nervous" : ducatChild(k).expr, facing: -1, look: -1 } });
  });
  put(cam, out, t, islander(0), ...SG(2.9, 0, 10.2), { fo: { expr: "stern", facing: 1, look: -1 } });
};

/** 22, 24: on the Hesperus' deck: Captain Harvie by the bridge, Moore at the rail */
const onDeck = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  const y = 3.2 + 0.12 * Math.sin(t * 0.9);
  const [hx, , hz] = hesPt(id, f, 9, 0, 2.6);
  if (id === 22) {
    put(cam, out, t, HARVIE, hx, y, hz, { fo: { expr: "stern", facing: 1, look: 1 } });
    const [mx, , mz] = hesPt(id, f, 5.5, 0, 3.0);
    put(cam, out, t, MOORE, mx, y, mz, { fo: { expr: f >= 2450 ? "nervous" : "neutral", facing: 1, look: 1 } });
  } else if (f < 2705) {
    put(cam, out, t, HARVIE, hx, y, hz, { fo: { expr: f >= WORRY ? "nervous" : "stern", facing: 1, look: 1, blink: lidAt(t, HARVIE.i, [(WORRY + 2) / FPS]) } });
  }
};

/** everything with a face (and every effect card) in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 2) slateDesk(f, t, cam, out);
  if (id === 3) logbook(f, t, cam, out);
  if (id === 4) lampRoom(f, t, cam, out);
  if (id === 6 || id === 7 || id === 12) archSmoke(f, out);
  if (id === 8 || id === 9) lookout(id, f, t, cam, out);
  if (id === 11) shipsLog(f, t, cam, out);
  if (id === 14 || id === 18) mooreDoor(id, f, t, cam, out);
  if (id === 16) waves(t, out);
  if (id === 17) anchorage(t, out);
  if (id === 19) christmas(f, out);
  if (id === 20) families(t, cam, out);
  if (id === 21 || id === 22 || id === 24) smokeTrail(out, f, hesFunnel(id), 4, 90);
  if (id === 22 || id === 24) onDeck(id, f, t, cam, out);
  return out;
};
