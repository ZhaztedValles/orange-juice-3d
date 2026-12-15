// The cast and hand-drawn props of the Channel balloon story: Jean-Pierre Blanchard (blue coat, black tricorne,
// powdered hair), Dr John Jeffries (brown coat, dark hair), the Dover crowd and the French villagers. What they wear
// follows dressAt in story.ts (dressed, coats off, shirts and drawers, borrowed clothes). Drawn props and effects:
// sandbags, biscuits and apples, the silk oars, coats and trousers flying overboard, the two bladders, the clothes
// the villagers bring.
import { Pen, SKINS, Outfit, Expr, FrontOpts, SideOpts, townsfolk, fxPuff } from "../../src/engine/toon";
import { CamInfo, Stage, Who, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  SHOTS, smooth, balloonAt, dressAt, BLAN, JEFF, LAUNCH, CLEAR, ENG, FRA, V3,
  T_BLANCHARD, T_BALLOON, T_JEFFRIES, T_PAID, T_LIFT, T_SINKS, T_OUT1, T_SAND, T_SINKS2, T_OUT2, T_BISCUITS, T_APPLES,
  T_SKIM, T_OARS, T_COATS, T_TROUSERS, T_FLOAT, T_SINK3, T_NOTHING, T_EXCEPT, T_BREAKFAST, T_YOUSEE, T_POUND,
  T_TOSS, T_BLADDERS, T_BOBS, T_GRABS, T_TREETOP, T_BUMP, T_SHIVER, T_KIND, T_CLOTHES, T_HEROES, T_ENDED,
} from "./story";

const BLANCH: Outfit = { jacket: "#2f5a7e", pants: "#d8d0bc", boots: "#1e1a1e", hat: "tricorne", hatCol: "#2a2428", cockade: null, locks: "#e6e0d2", lockLen: 0.4, buttons: "#c9a24a", belt: null, skin: SKINS[0] };
const JEFFO: Outfit = { jacket: "#6a4a32", pants: "#4a3a2c", boots: "#2a1e18", hat: "hair", hair: "#4a3424", buttons: "#8a6a44", belt: null, skin: SKINS[1] };
const SHIRT = "#e9e3d4", DRAWERS = "#e2dccb";
/** the outfit of Blanchard (b) or Jeffries (j) at a dress state: 0 dressed, 1 coats off, 2 shirts and drawers, 3 borrowed */
const dress = (w: "b" | "j", k: number): Outfit => {
  const o = w === "b" ? BLANCH : JEFFO;
  if (k === 0) return o;
  if (k === 1) return { ...o, jacket: SHIRT, buttons: "#b8b0a0" };
  if (k === 2) return { ...o, jacket: SHIRT, pants: DRAWERS, boots: "#4a4044", buttons: "#b8b0a0" };
  return { ...o, jacket: w === "b" ? "#7a6a3e" : "#5d7a3a", pants: w === "b" ? "#5a4a3a" : "#6a5a44", buttons: "#4a3a2a", build: "stout" };
};
const FOLK = [0, 1, 2, 3, 4, 5, 6, 7].map((v) => { const o = townsfolk(v); return o.hat === "tophat" ? { ...o, hat: "tricorne", hatCol: "#3a3034", cockade: null } : o; });

// ---------------- drawings ----------------
/** a sandbag (200 x 200): a tied brown sack */
const drawSack = (p: Pen) => {
  p.poly([[40, 190], [160, 190], [175, 110], [140, 60], [60, 60], [25, 110]], "#a08058", 7);
  p.poly([[80, 62], [120, 62], [128, 30], [72, 30]], "#8a6a46", 6);
  p.line([[66, 64], [134, 64]], "#5a4430", 8);
};
/** a ship's biscuit (120 x 120) */
const drawBiscuit = (p: Pen) => { p.poly([[14, 20], [106, 14], [110, 104], [18, 108]], "#d8b47a", 6); for (const [x, y] of [[40, 40], [80, 40], [40, 80], [80, 80]]) p.dot(x, y, 5, "#9a7444"); };
/** an apple (120 x 120) */
const drawApple = (p: Pen) => { p.ell(60, 66, 46, 42, "#c8463a", 6); p.line([[60, 26], [64, 10]], "#5a3a22", 6); p.ell(76, 18, 12, 6, "#6a9a44", 4, 0, 360, -20); };
/** a silk oar (500 x 160): the shaft and the round silk blade */
const drawOar = (p: Pen) => { p.line([[20, 80], [320, 80]], "#6e4a30", 12); p.ell(390, 80, 100, 66, "#d8cfb8", 7); p.line([[300, 80], [480, 80]], "#b8ae98", 4, false); };
/** a coat (300 x 300) in colour c: body and two sleeves */
const drawCoat = (c: string) => (p: Pen) => {
  p.poly([[40, 70], [100, 40], [200, 40], [260, 70], [290, 200], [240, 210], [225, 130], [225, 280], [75, 280], [75, 130], [60, 210], [10, 200]], c, 7);
  p.line([[150, 50], [150, 280]], "#241726", 5, false);
  for (const y of [90, 140, 190, 240]) p.dot(165, y, 7, "#c9a24a");
};
/** a pair of breeches (220 x 260) in colour c */
const drawTrousers = (c: string) => (p: Pen) => {
  p.poly([[30, 20], [190, 20], [205, 240], [125, 240], [110, 110], [95, 240], [15, 240]], c, 7);
  p.line([[30, 34], [190, 34]], "#241726", 5, false);
};
/** a bladder (200 x 240): a pale tied pouch on a cord */
const drawBladder = (p: Pen) => {
  p.ell(100, 140, 78, 88, "#e8d6a8", 7);
  p.ell(80, 110, 22, 30, "rgba(255,250,236,.7)", 0);
  p.poly([[86, 52], [114, 52], [108, 30], [92, 30]], "#c8b488", 5);
  p.line([[100, 30], [100, 6]], "#6a5038", 5);
};
/** folded clothes held out (260 x 200): a coat over a pair of breeches */
const drawBundle = (c1: string, c2: string) => (p: Pen) => {
  p.poly([[20, 120], [240, 120], [236, 190], [24, 190]], c2, 7);
  p.poly([[14, 40], [246, 40], [240, 128], [20, 128]], c1, 7);
  p.line([[130, 44], [130, 126]], "#241726", 5, false);
};

// ---------------- helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, y: number, z: number, expr: Expr, extra: FrontOpts = {}, shadow = true, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  if (shadow) blob(out, x, y, z, scale);
};
/** someone walking along x (dir +1 / -1) at v m/s */
const walk = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, y: number, z: number, dir: number, v: number, expr: Expr) => {
  const vw = viewOf(cam, x, z, dir, 0), phase = (t * v * 1.25) % 1;
  if (vw.side) {
    const so: SideOpts = { mode: "march", phase, expr, blink: lidAt(t, i), stride: Math.max(0.3, vw.fs) * Math.min(1, v / 1.6) };
    out.places.push(person(cam, who(i, o, okey), x, y, z, { side: true, mirror: vw.mirror }, {}, so));
  } else out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stroll", phase, expr, blink: lidAt(t, i) }, {}));
  blob(out, x, y, z);
};
const card = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, extra: { soft?: boolean; flat?: boolean; rot?: number } = {}) => {
  if (w > 0.004 && h > 0.004) out.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...extra });
};
const at = (t: number, t0: number) => t >= t0 - 0.07;
const add = (b: V3, o: V3): V3 => [b[0] + o[0], b[1] + o[1], b[2] + o[2]];
/** a thrown thing: leaves the start point at t0 with velocity v, falls under gravity and spins; drawn while 0 <= dt < 3.5 s */
const toss = (out: Stage, t: number, t0: number, key: string, cw: number, ch: number, draw: (p: Pen) => void, from: V3, v: V3, w: number, h: number, spin = 3) => {
  const dt = t - t0;
  if (dt < 0 || dt > 3.5) return;
  card(out, key, cw, ch, draw, from[0] + v[0] * dt, from[1] + v[1] * dt - 4.9 * dt * dt, from[2] + v[2] * dt, w, h, { rot: spin * dt });
};
/** the two men in the car of a balloon at b; their clothes follow dressAt; shiver = a small quick shake */
const aboard = (cam: CamInfo, id: number, t: number, out: Stage, b: V3, eb: Expr, ej: Expr, xb: FrontOpts = {}, xj: FrontOpts = {}, shiver = 0) => {
  const kb = dressAt(id, t, "b"), kj = dressAt(id, t, "j"), sh = shiver * 0.025 * Math.sin(t * 47);
  front(cam, t, out, 1, dress("b", kb), `bl${kb}`, b[0] + BLAN[0] + sh, b[1] + BLAN[1], b[2] + BLAN[2], eb, xb, false);
  front(cam, t, out, 2, dress("j", kj), `je${kj}`, b[0] + JEFF[0] - sh, b[1] + JEFF[1], b[2] + JEFF[2], ej, xj, false);
};
/** the Dover crowd on the cliff top, in two rows facing the balloon; waving when `cheer` */
const crowd = (cam: CamInfo, t: number, out: Stage, cheer: boolean) => {
  const [LX, , LZ] = LAUNCH;
  for (let i = 0; i < 16; i++) {
    const row = Math.floor(i / 8), x = LX - 12 + (i % 8) * 3.2 + (row % 2) * 1.5 + 0.5 * Math.sin(i * 3.1), z = LZ + 10 + row * 4 + 0.6 * Math.cos(i * 1.7);
    const hop = cheer ? 0.07 * Math.abs(Math.sin(t * 6 + i)) : 0;
    front(cam, t, out, 40 + i, FOLK[i % 8], `f${i % 8}`, x, ENG + hop, z, cheer ? (i % 3 ? "laugh" : "grin") : i % 2 ? "smile" : "neutral", cheer && i % 2 ? { wave: 0.9 } : {});
  }
};

// ---------------- the shots ----------------
const shots = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const b = balloonAt(id, t);
  const hand = (w: "b" | "j", o: V3 = [0, 0, 0]) => add(add(b, w === "b" ? BLAN : JEFF), add([0, 1.3, 0.35], o));
  if (id === 1) { aboard(cam, id, t, out, b, "pained", "nervous", {}, { look: 0.3 }, 1); return; }
  if (id === 2) { aboard(cam, id, t, out, b, "smile", "smile"); crowd(cam, t, out, false); return; }
  if (id === 3) { aboard(cam, id, t, out, b, at(t, T_BALLOON) ? "laugh" : at(t, T_BLANCHARD) ? "grin" : "smile", "smile", at(t, T_BALLOON) ? { wave: 1 } : {}, { look: 0.4 }); return; }
  if (id === 4) {
    aboard(cam, id, t, out, b, at(t, T_PAID) ? "stern" : "neutral", at(t, T_PAID) ? "grin" : at(t, T_JEFFRIES) ? "smile" : "neutral", { look: -0.5 }, at(t, T_PAID) ? { wave: 0.6 } : {});
    return;
  }
  if (id === 5) { const up = at(t, T_LIFT); crowd(cam, t, out, up); aboard(cam, id, t, out, b, up ? "laugh" : "smile", up ? "grin" : "nervous", up ? { wave: 1 } : {}, up ? { wave: 0.8 } : {}); return; }
  if (id === 6) { // the balloon sinks; two sacks of sand go over
    const sink = at(t, T_SINKS);
    aboard(cam, id, t, out, b, sink ? (at(t, T_OUT1) ? "stern" : "shock") : "smile", sink ? "nervous" : "smile", at(t, T_OUT1) ? { wave: 0.7 } : {}, at(t, T_SAND - 0.3) ? { wave: 0.7 } : {});
    toss(out, t, T_OUT1 + 0.25, "sack", 200, 200, drawSack, hand("b"), [0.4, 0.6, 1.4], 0.55, 0.55, 2);
    toss(out, t, T_SAND - 0.2, "sack", 200, 200, drawSack, hand("j"), [-0.4, 0.8, 1.4], 0.55, 0.55, -2);
    return;
  }
  if (id === 7) { // out go the biscuits and the apples
    aboard(cam, id, t, out, b, at(t, T_SINKS2) ? "nervous" : "neutral", at(t, T_OUT2) ? "stern" : at(t, T_SINKS2) ? "shock" : "neutral", {}, at(t, T_OUT2) ? { wave: 1 } : {});
    for (let i = 0; i < 4; i++) toss(out, t, T_BISCUITS - 0.1 + i * 0.12, "biscuit", 120, 120, drawBiscuit, hand("j", [0, 0.2, 0]), [-0.6 - 0.3 * i, 1.6 + 0.2 * i, 1.0 + 0.2 * (i % 2)], 0.16, 0.16, 6);
    for (let i = 0; i < 5; i++) toss(out, t, T_APPLES - 0.1 + i * 0.1, "apple", 120, 120, drawApple, hand("j", [0, 0.2, 0]), [-0.3 - 0.35 * i, 1.8 + 0.15 * i, 1.1 + 0.15 * (i % 3)], 0.15, 0.15, 4);
    return;
  }
  if (id === 8) { aboard(cam, id, t, out, b, "nervous", at(t, T_SKIM) ? "shock" : "nervous"); return; }
  if (id === 9) { // oars, coats, trousers
    const k = dressAt(id, t, "b");
    aboard(cam, id, t, out, b, k === 2 ? "pained" : at(t, T_OARS) ? "stern" : "nervous", at(t, T_COATS) ? "grin" : "stern",
      at(t, T_OARS) && t < T_OARS + 0.6 || at(t, T_TROUSERS) && t < T_TROUSERS + 0.6 ? { wave: 1 } : {}, at(t, T_COATS) && t < T_COATS + 0.6 ? { wave: 1 } : {});
    toss(out, t, T_OARS - 0.05, "oar", 500, 160, drawOar, add(b, [0.1, 1.0, 1.0]), [0.6, 0.8, 1.6], 2.4, 0.78, 1.5);
    toss(out, t, T_OARS + 0.15, "oar", 500, 160, drawOar, add(b, [0.3, 1.0, 0.6]), [1.2, 0.6, 1.2], 2.4, 0.78, -1.2);
    toss(out, t, T_COATS - 0.05, "coatb", 300, 300, drawCoat(BLANCH.jacket), hand("b"), [0.9, 1.4, 1.2], 0.8, 0.8, 2);
    toss(out, t, T_COATS + 0.1, "coatj", 300, 300, drawCoat(JEFFO.jacket), hand("j"), [-0.9, 1.5, 1.2], 0.8, 0.8, -2);
    toss(out, t, T_TROUSERS - 0.05, "trb", 220, 260, drawTrousers(BLANCH.pants), hand("b", [0.35, 0, 0]), [1.6, 1.8, 1.3], 0.6, 0.7, 3);
    toss(out, t, T_TROUSERS + 0.45, "trj", 220, 260, drawTrousers(JEFFO.pants), hand("j"), [-0.8, 1.7, 1.3], 0.6, 0.7, -3);
    return;
  }
  if (id === 10) { const up = at(t, T_FLOAT); aboard(cam, id, t, out, b, up ? "laugh" : "nervous", up ? "laugh" : "nervous", up ? { wave: 1 } : {}, up ? { wave: 1 } : {}); return; }
  if (id === 11) { aboard(cam, id, t, out, b, at(t, T_SINK3) ? "shock" : "relief", at(t, T_SINK3) ? "nervous" : "relief"); return; }
  if (id === 12) { // they look at each other; Jeffries has the idea
    const idea = at(t, T_EXCEPT), bf = at(t, T_BREAKFAST);
    aboard(cam, id, t, out, b, bf ? "shock" : "nervous", idea ? "grin" : "nervous", { look: -0.7 }, { look: 0.7 });
    void T_NOTHING;
    return;
  }
  if (id === 13) { // Jeffries holds up a bladder
    const up = at(t, T_POUND);
    aboard(cam, id, t, out, b, at(t, T_YOUSEE + 1) ? "smile_closed" : "nervous", up ? "grin" : "smile", {}, up ? { wave: 0.9 } : {});
    if (up) card(out, "bladder", 200, 240, drawBladder, ...hand("j", [-0.15, 0.55 * smooth((t - T_POUND + 0.07) / 0.3), 0.1]), 0.34, 0.41);
    return;
  }
  if (id === 14) { // two bladders drop into the trees, the balloon rises
    const risen = at(t, T_BLADDERS + 0.4);
    aboard(cam, id, t, out, b, risen ? "relief" : "nervous", risen ? "laugh" : "grin", {}, at(t, T_TOSS) && t < T_BLADDERS + 0.5 ? { wave: 1 } : {});
    toss(out, t, T_TOSS + 0.05, "bladder", 200, 240, drawBladder, hand("j"), [-0.6, 0.6, 1.0], 0.75, 0.9, 2);
    toss(out, t, T_BLADDERS - 0.05, "bladder", 200, 240, drawBladder, hand("b"), [0.6, 0.6, 1.0], 0.75, 0.9, -2);
    return;
  }
  if (id === 15) { // the balloon bobs up, then Jeffries grabs the treetop
    const grab = at(t, T_GRABS);
    aboard(cam, id, t, out, b, at(t, T_TREETOP) ? "shock" : at(t, T_BOBS) ? "relief" : "nervous", grab ? "stern" : "nervous", {}, grab ? { wave: 1, look: -0.6 } : {});
    return;
  }
  if (id === 16) { // zero: the bump in the clearing, shivering
    const down = at(t, T_BUMP), cold = at(t, T_SHIVER);
    aboard(cam, id, t, out, b, cold ? "pained" : down ? "dazed" : "nervous", cold ? "nervous" : down ? "dazed" : "shock", {}, {}, cold ? 1 : 0);
    if (down && t < T_BUMP + 1) { const k = Math.round(((t - T_BUMP + 0.07) / 1) * 24) / 24; card(out, `puff|${k}`, 300, 300, (p) => fxPuff(p, k), b[0], b[1] + 0.3, b[2] + 1.4, 3, 3, { soft: true }); }
    return;
  }
  // 17-18: in the clearing: the men in front of the car, the villagers with clothes
  const [CX, , CZ] = CLEAR;
  const borrowed = id === 18;
  const kb = borrowed ? 3 : 2, sh = borrowed ? 0 : 0.025 * Math.sin(t * 47);
  const got = at(t, T_CLOTHES);
  front(cam, t, out, 1, dress("b", kb), `bl${kb}`, CX + 0.55 + sh, FRA, CZ + 2.5, borrowed ? (at(t, T_HEROES) ? "laugh" : "grin") : got ? "relief" : "pained", borrowed && at(t, T_HEROES) ? { wave: 0.8 } : {});
  front(cam, t, out, 2, dress("j", kb), `je${kb}`, CX - 0.45 - sh, FRA, CZ + 2.7, borrowed ? "laugh" : got ? "relief_open" : "nervous");
  // three villagers walk in from the left with bundles, then stand and hold them out
  const V = [{ o: FOLK[2], z: CZ + 3.4, x1: CX - 1.7, c: ["#7a6a3e", "#5a4a3a"] }, { o: FOLK[1], z: CZ + 2.2, x1: CX - 2.9, c: ["#5d7a3a", "#6a5a44"] }, { o: FOLK[4], z: CZ + 3.9, x1: CX - 3.6, c: ["#8c3b4a", "#3b3f52"] }];
  V.forEach((v, i) => {
    if (borrowed) { front(cam, t, out, 60 + i, v.o, `v${i}`, v.x1 - 0.4, FRA, v.z, i === 1 ? "laugh" : "smile"); return; }
    const u = smooth((t - T_KIND + 0.2 - 0.25 * i) / 1.8), x = v.x1 - 6 * (1 - u);
    if (u < 0.98) walk(cam, t, out, 60 + i, v.o, `v${i}`, x, FRA, v.z, 1, 1.4, "smile");
    else front(cam, t, out, 60 + i, v.o, `v${i}`, x, FRA, v.z, i === 0 ? "grin" : "smile", { wave: 0.5 });
    if (i < 2) card(out, `bundle${i}`, 260, 200, drawBundle(v.c[0], v.c[1]), x + 0.35, FRA + 1.15, v.z + 0.25, 0.55, 0.42);
  });
  void T_ENDED;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  shots(id, t, cam, out);
  return out;
};
