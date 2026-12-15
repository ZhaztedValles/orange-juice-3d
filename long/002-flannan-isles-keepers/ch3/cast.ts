// Chapter 3 cast: who stands where in every shot, plus the one-off effect cards (spray at the rocks, the pier and the
// Archtor's bow, the funnel smoke). Shared presets come from ../shared/cast. Every expression is fixed for the whole of
// a shot (changes only ever land on a cut), so no face swaps mid-shot; every effect card fades in and out by itself.
import { Pen } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, setStageLight } from "../../../src/engine/cards";
import {
  put, DUCAT, MARSHALL, MCARTHUR, MOORE, HARVIE, MRS_DUCAT, ducatChild, islander, seaman, worker,
} from "../shared/cast";
import {
  FPS, SHOTS, TOP, ROOMS, COT, LEITH, LX, PIER_END, at, ELp, archAt, archPt, shipPt, hesOut, hesIn, lewisH,
  HES_LEWIS, HES_LEWIS_YAW, V3,
} from "./story";

// ---------------- effect drawings ----------------
/** a puff of spray or smoke at stage t (0..1): it fades IN over the first 15 % and out after, so it never pops */
const softPuff = (p: Pen, t: number, rgb: string, k = 1) => {
  const a = Math.min(1, t / 0.15) * (1 - t) * k;
  for (let i = 0; i < 5; i++) {
    const ang = ((160 + i * 55) * Math.PI) / 180, d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(ang), 180 + d * 0.45 * Math.sin(ang), r, r * 0.8, `rgba(${rgb},${a.toFixed(3)})`, 0);
  }
};
/** puff colours: day spray, night spray (moonlit, dimmer), funnel smoke by day and by night */
const PUFF = { sp: ["238,225,205", 1], spN: ["150,165,210", 0.8], sm: ["120,116,120", 0.85], smN: ["52,56,78", 0.9] } as const;
type PuffKind = keyof typeof PUFF;

// ---------------- helpers ----------------
type Out = Stage;
const fxAt = (out: Out, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
/** a puff at stage u (0 = born, 1 = gone: it fades out by itself, so nothing ever pops away) */
const puffAt = (out: Out, u: number, x: number, y: number, z: number, size: number, kind: PuffKind = "sp") => {
  if (u < 0 || u >= 1) return;
  const uq = q(u, 30), sz = size * (0.4 + 0.8 * Math.sqrt(u)), [rgb, k] = PUFF[kind];
  fxAt(out, `${kind}${uq}`, 300, 300, (p) => softPuff(p, uq, rgb, k), x, y, z, sz, sz, 0, true);
};
/** spray bursting against the rocks: a puff growing and fading every `per` seconds */
const spray = (out: Out, t: number, x: number, y: number, z: number, per: number, ph: number, size = 3, kind: PuffKind = "sp") => {
  const u = (((t + ph) % per) + per) % per / 1.4;
  puffAt(out, u, x, y + 0.6 * size * Math.min(u, 1), z, size, kind);
};
/** funnel smoke: puffs born every 5 frames at the funnel top `top(fe)` (fe = birth frame), drifting with the wind */
const smoke = (out: Out, f: number, top: (fe: number) => V3, kind: PuffKind, size: number, wind: [number, number, number]) => {
  for (let k = 0; k < 16; k++) {
    const fe = Math.floor(f / 5) * 5 - k * 5, age = (f - fe) / 80;
    if (age >= 1) continue;
    const p = top(fe), s = (f - fe) / FPS;
    puffAt(out, Math.max(0.001, age), p[0] + wind[0] * s, p[1] + wind[1] * s, p[2] + wind[2] * s, size, kind);
  }
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);
const C = (x: number, z: number): V3 => at(COT, x, 0, z);
const LE = (x: number, y: number, z: number): V3 => at(LEITH, x, y, z);
const lewis = (x: number, z: number): V3 => [x, lewisH(x, z), z];
/** the Archtor's gentle roll (matches world.ts) */
export const archBob = (t: number) => 0.15 * Math.sin(t * 0.7);
/** the Hesperus' bob: calm (rate 0.9) or the gale (shot 18) */
export const hesBob = (t: number, storm = false) => (storm ? 0.45 : 0.12) * Math.sin(t * (storm ? 1.3 : 0.9));
/** the Archtor's funnel top in her own frame */
const ARCH_FUNNEL: V3 = [-4.7, 18.9, 0];
const HES_FUNNEL: V3 = [-2.56, 12.6, 0];

// ---------------- per shot ----------------
/** 1: the swell against the east cliffs under the tower */
const eastCliffs = (t: number, out: Out) => {
  for (let k = 0; k < 6; k++) { const p = ELp(-40 + k * 16, 0, 1.5); spray(out, t, p[0], 0.5, p[2], 3.4 + k * 0.3, k * 0.9, 9); }
};

/** 2: the morning in the yard: Ducat at the house door, Marshall crossing toward him */
const yard = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, 8.2, TOP, 5.95, { fo: { expr: "smile", facing: -1 } });
  const k = Math.min(1, (f - 103) / 80), x = -3 + 8.0 * k, z = 11 - 3.6 * k;
  put(cam, out, t, MARSHALL, x, TOP, z, { walk: { dx: 0.91, dz: -0.41, phase: (t * 0.85) % 1 }, so: { expr: "smile" }, fo: { expr: "smile" } });
};

/** 3: the kitchen at nine: Ducat at the desk with the slate; then Marshall copying into the logbook, McArthur by the stove */
const kitchen = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, ...R(2.55, 1.95), { fo: { expr: "neutral", facing: 1, look: 1 } });
  if (f < 305) return;
  put(cam, out, t, MARSHALL, ...R(1.15, 0.25), { blob: false, fo: { mode: "sit", expr: "smile_closed", prop: "book" } });
  put(cam, out, t, MCARTHUR, ...R(-2.2, -1.5), { fo: { expr: "neutral", facing: 1 } });
};

/** 4: McArthur in the lamp room, polishing the lens */
const lampRoom = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MCARTHUR, ...R(LX + 1.5, 0.75), { fo: { expr: "neutral", facing: -1, look: -1, wave: q(0.5 + 0.5 * Math.sin(t * 2.6), 6) } });
};

/** 6-7, 9, 13: the Archtor's smoke streaming aft in the dark */
const archSmoke = (f: number, out: Out) =>
  smoke(out, f, (fe) => archPt(fe, ARCH_FUNNEL[0], ARCH_FUNNEL[1], ARCH_FUNNEL[2]), "smN", 9, [-1.2, 1.4, 0.4]);

/** 8: the lookouts at the bow, spray coming over */
const lookouts = (f: number, t: number, cam: CamInfo, out: Out) => {
  const y = 5.5 + archBob(t);
  put(cam, out, t, seaman(0), ...archPt(f, 40.5, y, 0.5), { fo: { expr: "stern", look: 1 } });
  put(cam, out, t, seaman(3), ...archPt(f, 37.6, y, -2.4), { fo: { expr: "nervous", look: 1 } });
  for (const [k, z] of [[0, 5.5], [1, -5.5]] as const) { const p = archPt(f, 46, 1.5, z); spray(out, t, p[0], p[1], p[2], 2.9 + k * 0.6, k * 1.1, 5, "spN"); }
};

/** 12: on the bridge roof: the mate writing in the log, a seaman staring at the dark island */
const theLog = (f: number, t: number, cam: CamInfo, out: Out) => {
  const y = 10.3 + archBob(t);
  put(cam, out, t, seaman(2), ...archPt(f, 6.2, y, 0.3), { fo: { expr: "stern", prop: "book" } });
  put(cam, out, t, seaman(1), ...archPt(f, 6.0, y, 2.6), { fo: { expr: "nervous", facing: 1, look: 1 } });
};

/** 14: dockers on the quay at Leith */
const leith = (f: number, t: number, cam: CamInfo, out: Out) => {
  const x = -34 + 1.3 * ((f - 1468) / FPS);
  put(cam, out, t, worker(0), ...LE(x, 2.25, -9), { walk: { dx: 1, dz: 0, phase: (t * 0.85) % 1 }, so: { expr: "neutral" }, fo: { expr: "neutral" } });
  put(cam, out, t, worker(2), ...LE(-16, 2.25, -10.5), { fo: { expr: "stern", facing: -1 } });
  put(cam, out, t, worker(3), ...LE(13, 2.25, -11.5), { fo: { expr: "smile", facing: 1 } });
};

/** 16 (after the cut at 1638): Moore by the bed, his bag open */
const packing = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f >= 1638) put(cam, out, t, MOORE, ...C(-0.95, -0.7), { fo: { expr: "neutral", facing: -1, look: -1 } });
};

/** 17 (before the cut at 1822): Moore on the pier, the Hesperus at anchor */
const onPier = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 1822) put(cam, out, t, MOORE, PIER_END[0] + 3, PIER_END[1], PIER_END[2] - 1.55, { fo: { expr: "neutral", look: -1 } });
};

/** 18, 19: the gale: spray along the pier and the shore rocks */
const gale = (t: number, out: Out, near: [number, number][]) => {
  near.forEach(([x, z], k) => spray(out, t, x, 0.6, z, 2.2 + 0.37 * (k % 4), k * 0.71 + hh(k, 5), 5 + 2 * (k % 3)));
};
const PIER_SPRAY: [number, number][] = [[2563, 89.5], [2563, 94], [2569, 89.4], [2575, 89.4], [2581, 89.4], [2560, 91.8], [2585, 89.5]];
const SHORE_SPRAY: [number, number][] = Array.from({ length: 9 }, (_, k) => { const z = 60 + k * 12; return [2577 - 6 * Math.sin(z * 0.011 + 0.7) - 1.5, z] as [number, number]; });

/** 19 (before the cut at 2028): Moore at the window, watching the storm */
const atWindow = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 2028) { put(cam, out, t, MOORE, ...C(1.0, -1.75), { side: true, mirror: true, so: { expr: "stern" } }); return; }
  gale(t, out, SHORE_SPRAY);
};

/** 21: Mary Ducat and the children on the shore, a neighbour behind them, looking west */
const families = (t: number, cam: CamInfo, out: Out) => {
  // along the line across the view (perp) and along the view (d), from the group centre
  const P = (s: number, d: number): V3 => lewis(2589 + 0.423 * s + 0.906 * d, 114 + 0.906 * s - 0.423 * d);
  put(cam, out, t, islander(0), ...P(3.2, 2.4), { fo: { expr: "nervous", facing: -1 } });
  put(cam, out, t, ducatChild(1), ...P(-1.9, 0.6), { fo: { expr: "neutral", facing: 1 } });
  put(cam, out, t, MRS_DUCAT, ...P(0, 0), { fo: { expr: "nervous", look: -1 } });
  put(cam, out, t, ducatChild(0), ...P(1.4, -0.2), { fo: { expr: "nervous", facing: -1 } });
  put(cam, out, t, ducatChild(2), ...P(-0.9, -0.9), { fo: { expr: "neutral" } });
  put(cam, out, t, ducatChild(3), ...P(0.75, -1.1), { fo: { expr: "neutral", look: 1 } });
};

/** 22: smoke rising from the Hesperus at anchor, steam up for the crossing */
const steamUp = (f: number, out: Out) =>
  smoke(out, f, () => shipPt(HES_LEWIS, HES_LEWIS_YAW, HES_FUNNEL[0], HES_FUNNEL[1], HES_FUNNEL[2]), "sm", 5, [0.5, 1.6, -0.3]);

/** 23: Harvie at the rail, Moore beside him, the Hesperus under way */
const onDeck = (f: number, t: number, cam: CamInfo, out: Out) => {
  const h = hesOut(f), y = 3.2 + hesBob(t);
  put(cam, out, t, HARVIE, ...shipPt(h, Math.PI, 11, y, -1.6), { fo: { expr: "stern", facing: -1, look: -1 } });
  put(cam, out, t, MOORE, ...shipPt(h, Math.PI, 12.6, y, -0.4), { fo: { expr: "neutral", facing: -1, look: -1 } });
};

/** 24: the two men small at the bow, the smoke streaming back */
const approach = (f: number, t: number, cam: CamInfo, out: Out) => {
  const h = hesIn(f), y = 3.2 + hesBob(t);
  put(cam, out, t, HARVIE, ...shipPt(h, Math.PI, 17.5, y, -1.2), { side: true, mirror: true, so: { expr: "stern" } });
  put(cam, out, t, MOORE, ...shipPt(h, Math.PI, 16.5, y, 1.3), { side: true, mirror: true, so: { expr: "neutral" } });
  smoke(out, f, (fe) => shipPt(hesIn(fe), Math.PI, HES_FUNNEL[0], HES_FUNNEL[1], HES_FUNNEL[2]), "sm", 5, [1.0, 1.4, 0.3]);
};

/** 25: Harvie close (something is wrong); after the cut, the empty landing with the swell at its foot */
const wrong = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 2692) {
    const h = hesIn(f);
    put(cam, out, t, HARVIE, ...shipPt(h, Math.PI, 9, 3.2 + hesBob(t), -2.6), { fo: { expr: "nervous", facing: 1, look: 1 } });
    return;
  }
  for (let k = 0; k < 4; k++) { const p = ELp(-7 + k * 4.6, 0, 1.4); spray(out, t, p[0], 0.4, p[2], 3.1 + k * 0.4, k * 1.3, 2.6); }
};

/** everything with a face (and every effect card) in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 1) eastCliffs(t, out);
  if (id === 2) yard(f, t, cam, out);
  if (id === 3) kitchen(f, t, cam, out);
  if (id === 4) lampRoom(t, cam, out);
  if (id === 6 || id === 7 || id === 9 || id === 13) archSmoke(f, out);
  if (id === 8) lookouts(f, t, cam, out);
  if (id === 12) theLog(f, t, cam, out);
  if (id === 14) leith(f, t, cam, out);
  if (id === 16) packing(f, t, cam, out);
  if (id === 17) onPier(f, t, cam, out);
  if (id === 18) gale(t, out, [...PIER_SPRAY, ...SHORE_SPRAY]);
  if (id === 19) atWindow(f, t, cam, out);
  if (id === 21) families(t, cam, out);
  if (id === 22) steamUp(f, out);
  if (id === 23) onDeck(f, t, cam, out);
  if (id === 24) approach(f, t, cam, out);
  if (id === 25) wrong(f, t, cam, out);
  return out;
};
/** the Archtor's hull position for world.ts (one source of truth with the cast) */
export { archAt };
