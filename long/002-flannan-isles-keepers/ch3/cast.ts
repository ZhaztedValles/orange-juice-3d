// Chapter 3 cast: who stands where in every shot, plus the one-off effect cards (spray at the pier and the rocks,
// funnel smoke, the lamps on the Archtor's deck, the candle flame). Shared presets come from ../shared/cast. Every
// expression is fixed for the whole of a shot (changes only ever land on a cut), so no face swaps mid-shot.
import { Pen } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, setStageLight } from "../../../src/engine/cards";
import {
  put, DUCAT, MARSHALL, MCARTHUR, MOORE, HARVIE, MRS_DUCAT, ducatChild, islander, seaman,
} from "../shared/cast";
import { FPS, SHOTS, ROOMS, COT, LX, PIER, LEITH, at, archAt, archPt, hesPt, hesOutAt, lewisGround, V3 } from "./story";

// ---------------- effect drawings ----------------
/** a soft round glow (lamps, the candle flame) */
const glowDisc = (p: Pen) => { for (let k = 0; k < 6; k++) p.ell(128, 128, 120 - k * 18, 120 - k * 18, `rgba(255,214,150,${0.06 + k * 0.06})`, 0); };
/** a puff of spray at stage t (0..1): it fades IN over the first 15 % and out after, so it never pops */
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
/** a puff at stage u (0 = born, 1 = gone: it fades out by itself, so nothing ever pops away); `dark` = the night colour */
const puffAt = (out: Out, u: number, x: number, y: number, z: number, size: number, dark = false) => {
  if (u < 0 || u >= 1) return;
  const uq = q(u, 30), sz = size * (0.4 + 0.8 * Math.sqrt(u)), rgb = dark ? "112,118,140" : "238,232,222";
  fxAt(out, `sp${dark ? "n" : "d"}${uq}`, 300, 300, (p) => softPuff(p, uq, rgb), x, y, z, sz, sz, 0, true);
};
/** spray bursting against the rocks: a puff growing and fading every `per` seconds */
const spray = (out: Out, t: number, x: number, y: number, z: number, per: number, ph: number, size = 3, dark = false) => {
  const u = (((t + ph) % per) + per) % per / 1.4;
  puffAt(out, u, x, y + 0.6 * size * Math.min(u, 1), z, size, dark);
};
/** funnel smoke: a trail of puffs born every 6 frames at the funnel top `top`, drifting back along (dx, dz) */
const smoke = (out: Out, f: number, top: V3, dx: number, dz: number, size: number, dark: boolean) => {
  for (let k = 0; k < 10; k++) {
    const age = ((f % 6) + k * 6) / 60;
    puffAt(out, Math.min(0.999, 0.15 + age * 0.85), top[0] + dx * age * 60, top[1] + 4 * age * size / 6, top[2] + dz * age * 60, size * (1 + age), dark);
  }
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);
const Cz = (x: number, z: number): V3 => at(COT, x, 0, z);
const lamp = (out: Out, p: V3, s = 0.5) => fxAt(out, "glowLamp", 256, 256, glowDisc, p[0], p[1], p[2], s, s, 0, true);

// ---------------- per shot ----------------
/** 2: the morning in the kitchen: Marshall at the range, Ducat behind the table, McArthur sitting */
const kitchen = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MARSHALL, ...R(-2.3, -1.9), { fo: { expr: "smile", facing: -1, look: -1 } });
  put(cam, out, t, DUCAT, ...R(0.35, -1.15), { fo: { expr: "smile_closed" } });
  put(cam, out, t, MCARTHUR, ...R(-1.15, 0.05), { blob: false, fo: { mode: "sit", expr: "neutral", facing: 1, look: 1 } });
};

/** 3: Ducat at the desk with the slate (only before the cut to the close-up at 238) */
const atDesk = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 238) put(cam, out, t, DUCAT, ...R(2.55, 1.75), { fo: { expr: "neutral", facing: 1, look: 1 } });
};

/** 4: Marshall in the lamp room by the lens (before the cut to the burner) */
const lampRoom = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 584) put(cam, out, t, MARSHALL, ...R(LX - 1.55, 0.7), { fo: { expr: "smile_closed", facing: 1, look: 1 } });
};

/** 6-12: the funnel smoke of the Archtor, dark at night */
const archSmoke = (f: number, out: Out) => {
  const p = archAt(f);
  smoke(out, f, [p[0] - 4.8, 5.5 + 2.4 + 11 + 1, p[2]], -1.0, 0.15, 6, true);
};
/** 8: two of the crew at the port rail keeping a lookout, a deck lamp behind them */
const lookout = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, seaman(0), ...archPt(f, 14.6, 5.5, -5.6), { fo: { expr: "stern", look: -1 } });
  put(cam, out, t, seaman(3), ...archPt(f, 12.4, 5.5, -5.2), { fo: { expr: "nervous", look: 1 } });
  lamp(out, archPt(f, 9.8, 7.9, -4.3), 0.7);
  archSmoke(f, out);
};
/** 11: the mate writing in the ship's log under the deckhouse lamp */
const shipLog = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, seaman(1), ...archPt(f, 4, 5.5, -5.0), { fo: { expr: "stern", prop: "book" } });
  lamp(out, archPt(f, 5.2, 7.7, -4.3), 0.7);
};

/** 13: Leith: two dockers on the quay by the ship, a seaman coming down (all small in the wide) */
const leith = (f: number, t: number, cam: CamInfo, out: Out) => {
  const [lx, ly, lz] = LEITH, y = ly + 2.5, u = (f - 1468) / FPS;
  put(cam, out, t, seaman(2), lx + 8 - 0.9 * u, y, lz - 3.2, { walk: { dx: -1, dz: 0, phase: (t * 0.85) % 1 } });
  put(cam, out, t, islander(1), lx - 14, y, lz - 5, { fo: { expr: "neutral", facing: 1 } });
  put(cam, out, t, islander(3), lx - 11.5, y, lz - 4.2, { fo: { expr: "smile", facing: -1 } });
};

/** 15: Moore by the bed, packing his bag */
const packing = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE, ...Cz(1.15, -0.75), { fo: { expr: "smile_closed", facing: 1, look: 1 } });
};

/** spray over the pier end, bursting with the swell */
const pierSpray = (out: Out, t: number, big: number) => {
  for (let k = 0; k < 4; k++) spray(out, t, PIER[0] - 1 + k * 0.6, 0.6, PIER[2] - 1.5 + k * 1.1, 2.4 + 0.3 * k, k * 0.7 + hh(k, 2), big + 0.8 * (k % 2));
};
/** 16-18: the bay: the Hesperus's smoke (banked fires), spray at the pier; Harvie on the pier in 18 */
const bay = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  if (id === 16) pierSpray(out, t, 3);
  if (id === 17) pierSpray(out, t, 7);
  if (id === 18) {
    pierSpray(out, t, 3.5);
    put(cam, out, t, HARVIE, PIER[0] + 2, PIER[1], PIER[2] - 0.6, { fo: { expr: "stern", look: -1, facing: -1 } });
  }
};

/** 19: Moore waiting by the window, soft behind the calendar */
const waiting = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE, ...Cz(-0.35, -1.95), { blob: false, fo: { mode: "sit", expr: "neutral", facing: -1, look: -1 } });
};
/** 20: Christmas: Mrs Ducat at the table with the children, the candle in the window */
const christmas = (t: number, cam: CamInfo, out: Out, candle: V3) => {
  put(cam, out, t, MRS_DUCAT, ...Cz(-2.35, -0.8), { blob: false, fo: { mode: "sit", expr: "nervous", facing: 1, look: 1 } });
  put(cam, out, t, ducatChild(0), ...Cz(-1.3, -1.75), { fo: { expr: "nervous" } });
  put(cam, out, t, ducatChild(2), ...Cz(-0.15, -0.95), { fo: { expr: "smile_closed", facing: -1, look: -1 } });
  put(cam, out, t, ducatChild(3), ...Cz(-0.35, 0.1), { fo: { expr: "neutral", facing: -1, look: -1 } });
  const fl = 0.2 + 0.015 * Math.sin(t * 9) + 0.01 * Math.sin(t * 23);
  fxAt(out, "glowCandle", 256, 256, glowDisc, candle[0], candle[1] - 0.01, candle[2] + 0.04, fl, fl * 1.4, 0, true);
};
/** 21: the families on the shore below the cottages, looking west to sea */
const families = (t: number, cam: CamInfo, out: Out) => {
  const g = (dx: number, dz: number) => lewisGround(PIER[0] + dx, PIER[2] + dz);
  put(cam, out, t, MRS_DUCAT, ...g(16, 6), { fo: { expr: "nervous", look: -1, facing: -1 } });
  put(cam, out, t, ducatChild(1), ...g(17.4, 7.6), { fo: { expr: "neutral", look: -1, facing: -1 } });
  put(cam, out, t, ducatChild(3), ...g(15.0, 7.4), { fo: { expr: "nervous", look: -1 } });
  put(cam, out, t, islander(0), ...g(19.5, 3.0), { fo: { expr: "nervous", look: -1, facing: -1 } });
  put(cam, out, t, islander(3), ...g(21.0, 4.6), { fo: { expr: "stern", look: -1 } });
  pierSpray(out, t, 2.5);
};
/** 22: the Hesperus under way: her smoke */
const sailing = (f: number, out: Out) => {
  const p = hesOutAt(f);
  smoke(out, f, [p[0] + 2.4, 3.2 + 2.4 + 7 + 0.6, p[2]], 1.0, -0.1, 3.5, false);
};
/** 23: Harvie and Moore at the rail of the Hesperus, the ship's smoke above */
const onDeck = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, HARVIE, ...hesPt(f, 12.9, 3.2, 3.4), { fo: { expr: "stern", look: 1 } });
  put(cam, out, t, MOORE, ...hesPt(f, 11.1, 3.2, 3.2), { fo: { expr: "neutral", look: 1, facing: 1 } });
};
/** 24-25: the Hesperus's smoke; Harvie close at the rail (25, before the cut) */
const approach = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  smoke(out, f, hesPt(f, -2.2, 3.2 + 2.4 + 7 + 0.6, 0), 1.0, 0.1, 3.5, false);
  if (id === 25 && f < 2674) put(cam, out, t, HARVIE, ...hesPt(f, 10.5, 3.2, 1.2), { fo: { expr: "stern", look: -1 } });
};

/** everything with a face (and every effect card) in shot `id` at frame f; `candle` = the candle flame point */
export const stage = (id: number, f: number, cam: CamInfo, candle: V3): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 2) kitchen(t, cam, out);
  if (id === 3) atDesk(f, t, cam, out);
  if (id === 4) lampRoom(f, t, cam, out);
  if (id === 6 || id === 7 || id === 9 || id === 12) archSmoke(f, out);
  if (id === 8) lookout(f, t, cam, out);
  if (id === 11) shipLog(f, t, cam, out);
  if (id === 13) leith(f, t, cam, out);
  if (id === 15) packing(t, cam, out);
  if (id >= 16 && id <= 18) bay(id, f, t, cam, out);
  if (id === 19) waiting(t, cam, out);
  if (id === 20) christmas(t, cam, out, candle);
  if (id === 21) families(t, cam, out);
  if (id === 22) sailing(f, out);
  if (id === 23) onDeck(f, t, cam, out);
  if (id === 24 || id === 25) approach(id, f, t, cam, out);
  return out;
};
