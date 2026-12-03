// The cast and hand-drawn effects of "The Thames Flooded Their Tunnel": Marc Brunel (grey, stout, top hat), his son
// Isambard (young, top hat, cigar-brown coat), the miners in the shield's cells (caps, shirt sleeves), two gentlemen
// scientists, the dinner guests in tail coats, the band in red, the foreman and his miners at their own table, the
// investors on the quay, the café owner (white apron) and her customers. The drawn things: the river bursting in
// (splash and burst cards), drips from the roof, a rolled plan, Isambard's punt pole, the sacks of clay, coins, the
// newspapers (pictures, no words), the café smoke, wine glasses, a pickaxe and a spade held high, musical notes,
// the train's rumble lines. Cards that arrive mid-shot grow in (never pop), or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, townsfolk, fxBurst, fxPuff, fxNote, fxSplash } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  SHOTS, T, BX, BW, TL, TABLE_Z0, TABLE_Z1, MTABLE_Z0, MTABLE_Z1, BAND_Z, BARGE, CLAY_BOATS, WATER_Y, CAFE,
  MARC_AT, ISAMBARD_AT, INVESTORS_AT, OWNER_AT, smooth, clamp01, puntZ, tunnelWater,
  T_BURST, T_DINNER, T_INSIDE, T_MARC, T_CELLS, T_MINER, T_INCH, T_ISAMBARD, T_TWENTY, T_RAN, T_DRIPPED,
  T_FEET, T_POURING, T_BELL, T_HOLE, T_FLOODED, T_FELL, T_BAGS, T_PLUGGED, T_PUMPED, T_MONEY, T_NEWS, T_FIRE, T_SAFE,
  T_EVERYONE, T_DINNER2, T_DRAPES, T_LAMPS, T_FEASTED, T_BAND, T_HUNDRED, T_PICKAXE, T_TOAST, T_AGAIN, T_TRAINS,
  T_RUMBLE, T_ROOM,
} from "./story";

const MARC: Outfit = { jacket: "#2e3448", pants: "#2a2c36", boots: "#1e1a18", hat: "tophat", skin: SKINS[1], build: "stout", buttons: "#c8b070" };
const ISAMBARD: Outfit = { jacket: "#5a3a2a", pants: "#3a3440", boots: "#1e1a18", hat: "tophat", skin: SKINS[2], buttons: "#e8c45a" };
const SCI: Outfit[] = [
  { jacket: "#3f5a7a", pants: "#3b3f52", boots: "#2a2420", hat: "tophat", skin: SKINS[0], moustache: "#7a6a5a", build: "stout" },
  { jacket: "#6a5a3a", pants: "#3b3f52", boots: "#2a2420", hat: "tophat", skin: SKINS[3] },
];
const MINERS: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => ({
  jacket: ["#c8b08a", "#9a7a5a", "#b8a890", "#7a6a5a", "#a88a6a", "#8a8a7a"][v], pants: ["#4a4a52", "#3a3a40", "#5a4a3a"][v % 3],
  boots: "#2a2420", hat: "cap", cap: ["#3a3430", "#5a4a3a", "#2e3036"][v % 3], skin: SKINS[v % 4], moustache: v % 3 === 1 ? "#4a3426" : undefined,
}));
const FOREMAN: Outfit = { jacket: "#7a5434", pants: "#3a3440", boots: "#2a2420", hat: "cap", cap: "#2e3036", skin: SKINS[3], moustache: "#3a2a20", build: "stout" };
const GUESTS: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => ({
  jacket: ["#2e3448", "#4a2e3a", "#2e4a3e", "#3a3a3a", "#5a3a2a", "#3f4f6f"][v], pants: "#2a2c36", boots: "#1e1a18",
  hat: v % 2 ? "tophat" : "hair", hair: ["#5a3b2a", "#2a201a", "#8a7a6a"][v % 3], skin: SKINS[(v + 1) % 4], moustache: v % 3 === 2 ? "#4a3426" : undefined,
  buttons: "#e8c45a", build: v % 3 === 0 ? "stout" : undefined,
}));
const BAND: Outfit = { jacket: "#b8302e", pants: "#2a2c36", boots: INK, hat: "shako_tall", belt: "#f1efe6", buttons: "#e8c45a" };
const INVESTORS: Outfit[] = [
  { jacket: "#2e3448", pants: "#2a2c36", boots: "#1e1a18", hat: "tophat", skin: SKINS[1], moustache: "#8a7a6a", build: "stout" },
  { jacket: "#4a2e3a", pants: "#2a2c36", boots: "#1e1a18", hat: "tophat", skin: SKINS[0] },
  { jacket: "#2e4a3e", pants: "#2a2c36", boots: "#1e1a18", hat: "bonnet", dress: "#8c3b4a", skin: SKINS[2] },
];
const OWNER: Outfit = { jacket: "#f1ece2", pants: "#5a5f6e", boots: "#3a2a22", hat: "bonnet", dress: "#f8f5ee", skin: SKINS[3] };
const FOLK: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
const I_MARC = 1, I_ISAMBARD = 2, I_FOREMAN = 5, I_OWNER = 8;

// ---------------- drawings ----------------
/** a brown drip of river water (60 x 100) */
const drawDrip = (p: Pen) => p.poly([[30, 6], [50, 60], [44, 86], [30, 94], [16, 86], [10, 60]], "#8a8a6a", 4);
/** a sack of clay (200 x 200) */
const drawSack = (p: Pen) => {
  p.poly([[50, 40], [150, 40], [176, 120], [160, 188], [40, 188], [24, 120]], "#b89a6a", 7);
  p.stroke([[70, 46], [100, 30], [130, 46]], 8, "#7a5a3a");
  p.stroke([[60, 120], [140, 112]], 4, "#8a6a4a");
};
/** a gold coin (120 x 120) */
const drawCoin = (p: Pen) => { p.ell(60, 60, 50, 50, "#f0c040", 7); p.ell(60, 60, 30, 30, null, 4); };
/** an open newspaper (300 x 220): columns of grey lines and a picture of a wave bursting into an arch; no words */
const drawPaper = (p: Pen) => {
  p.poly([[10, 20], [290, 10], [292, 210], [8, 214]], "#f4efe2", 6);
  p.stroke([[150, 16], [150, 210]], 3, "#c8c0b0");
  for (let y = 40; y < 200; y += 16) p.stroke([[24, y], [136, y]], 5, "#9a948a");
  p.poly([[166, 40], [278, 36], [280, 150], [166, 154]], "#dfe8f0", 4);
  p.arc(222, 150, 44, 60, 180, 360, 9, "#8a5a3a");
  p.poly([[190, 70], [214, 96], [236, 70], [260, 100], [250, 140], [196, 140]], "#4a8fd0", 4);
  for (let y = 172; y < 204; y += 14) p.stroke([[170, y], [276, y]], 5, "#9a948a");
};
/** a raised wine glass (80 x 140) */
const drawGlass = (p: Pen) => { p.poly([[14, 10], [66, 10], [56, 60], [24, 60]], "#d0405a", 4); p.stroke([[40, 60], [40, 120]], 5, INK); p.stroke([[22, 124], [58, 124]], 6, INK); };
/** a pickaxe and a spade crossed, held high (360 x 300) */
const drawTools = (p: Pen) => {
  p.stroke([[60, 280], [300, 40]], 14, "#a07a4a");
  p.poly([[230, 20], [330, 70], [320, 84], [250, 50], [190, 40], [196, 26]], "#5a5e68", 5);
  p.stroke([[300, 280], [80, 60]], 14, "#a07a4a");
  p.poly([[40, 10], [120, 40], [104, 96], [30, 70]], "#7a7e88", 5);
  p.stroke([[60, 286], [100, 286]], 12, "#a07a4a");
};
/** a rolled plan of the tunnel (240 x 120): two arches drawn in blue on cream */
const drawPlan = (p: Pen) => {
  p.poly([[10, 20], [230, 14], [232, 108], [8, 110]], "#f2ead2", 6);
  for (const x of [80, 160]) { p.arc(x, 90, 36, 52, 180, 360, 5, "#3f6fb5"); p.stroke([[x - 36, 90], [x - 36, 100]], 5, "#3f6fb5"); p.stroke([[x + 36, 90], [x + 36, 100]], 5, "#3f6fb5"); }
};
/** a punt pole (40 x 400) */
const drawPole = (p: Pen) => p.stroke([[20, 10], [20, 390]], 12, "#a07a4a");
/** rumble lines (300 x 200): three curved strokes */
const drawRumble = (p: Pen, k: number) => { for (let i = 0; i < 3; i++) p.arc(150, 100, 60 + i * 34 + k * 6, 40 + i * 20, 200, 340, 9 - i * 2, "#fff3b0"); };

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = 0, shadow = true, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  if (shadow) blob(out, x, y, z, scale);
};
const sit = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}) => {
  out.places.push(person(cam, who(i, o, okey), x, 0, z, { side: false, mirror: false }, { mode: "sit", expr, blink: lidAt(t, i), ...extra }, {}, 1));
};
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dx: number, dz: number, phase: number, expr: Expr) => {
  const v = viewOf(cam, x, z, dx, dz);
  out.places.push(person(cam, who(i, o, okey), x, 0, z, { side: v.side, mirror: v.mirror },
    { mode: "stroll", phase: q(phase, 16), expr, blink: lidAt(t, i) }, { mode: "march", phase: q(phase, 16), expr, blink: lidAt(t, i), stride: Math.max(0.3, v.fs) }, 1));
  blob(out, x, 0, z, 1);
};
const card = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false, rot = 0) => {
  if (w > 0.004 && h > 0.004) out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft, rot });
};
const grow = (t: number, t0: number, d = 0.5) => smooth((t - t0 + 0.07) / d);
const at = (t: number, t0: number) => t >= t0 - 0.07;
const burst = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, col = "#fff3b0") => {
  const u = (t - t0 + 1e-6) / 0.5;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15), k = smooth(u / 0.15) * (1 - smooth((u - 0.55) / 0.45));
  card(out, `burst${col}${uq}`, 500, 500, (pn) => fxBurst(pn, uq, col), x, y, z, s * k, s * k, true);
};
const puff = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, dur = 0.9) => {
  const u = (t - t0) / dur;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15);
  card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y + 0.6 * u, z, s * (0.6 + 0.6 * u), s * (0.6 + 0.6 * u), true);
};
/** a looping splash card (the river pouring in), phase-shifted per index */
const splash = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, i = 0) => {
  if (t < t0 - 0.07) return;
  const u = ((t - t0) * 1.6 + i * 0.37) % 1, uq = q(u, 12), g = grow(t, t0, 0.3);
  card(out, `splash${uq}`, 400, 400, (pn) => fxSplash(pn, uq), x, y, z, s * g, s * g, true);
};
/** water jets: falling drops of brown river water from a point, looping */
const jet = (out: Stage, t: number, t0: number, x: number, y: number, z: number, n: number, s = 1) => {
  if (t < t0 - 0.07) return;
  for (let k = 0; k < n; k++) {
    const u = ((t - t0) * 1.4 + k / n) % 1;
    card(out, "drip", 60, 100, drawDrip, x + (k % 3 - 1) * 0.35 * s, y - 2.6 * u * u * s, z - 0.6 * u, 0.22 * s, 0.37 * s, true);
  }
};
const L = (x: number, z: number): [number, number] => { const p = T(x, 0, z); return [p[0], p[2]]; };

// ---------------- the shots ----------------
/** the miners in the shield's cells: col 0..11, tier 0..2; the hammer swings, the face shows behind */
const CELL_W = (2 * (BX + BW)) / 12;
const cellX = (c: number) => -BX - BW + CELL_W * (c + 0.5);
const shieldMiners = (cam: CamInfo, t: number, out: Stage, cols: number[], scared: number) => {
  let n = 0;
  for (const c of cols) for (let tier = 0; tier < 3; tier++) {
    const i = 20 + n++, o = MINERS[(c * 3 + tier) % 6], [x, z] = L(cellX(c), TL - 0.75), y = 0.22 + tier * 2.03 + 0.04;
    const swing = (Math.sin(t * 5 + c * 1.7 + tier) + 1) / 2;
    if (scared > 0 && t > scared) front(cam, t, out, i, o, `m${(c * 3 + tier) % 6}`, x, z - 0.2, "shock", {}, y, false, 0.82);
    else front(cam, t, out, i, o, `m${(c * 3 + tier) % 6}`, x, z, (c + tier) % 3 ? "neutral" : "stern", { prop: ["hammer", q(swing, 6)] }, y, false, 0.82);
  }
};
/** guests along both sides of the banquet table: seated, glasses raised on a cue */
const guests = (cam: CamInfo, t: number, out: Stage, cheer: number, expr: Expr, upTo = TABLE_Z1) => {
  let n = 0;
  for (let z = TABLE_Z0 + 0.8; z < upTo - 0.4; z += 1.8) for (const s of [-1, 1]) {
    const i = 40 + n, o = GUESTS[n % 6], [x, wz] = L(-BX + s * 1.02, z + (s > 0 ? 0.9 : 0)); n++;
    const up = cheer > 0 && t > cheer + (n % 5) * 0.06;
    sit(cam, t, out, i, o, `g${n % 6}`, x, wz, up ? (n % 2 ? "laugh" : "grin") : n % 3 ? expr : "smile_closed");
    if (up) card(out, "glass", 80, 140, drawGlass, x + cam.right.x * 0.3, 1.55 + 0.05 * Math.sin(t * 6 + n), wz + cam.right.z * 0.3, 0.14, 0.25);
  }
};
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  if (id === 1) { // hook: the west half of the shield; the river bursts in at the top, the miners turn and stare
    shieldMiners(cam, t, out, [0, 1, 2, 3, 4, 5, 6], T_BURST - 0.07);
    const [x, z] = L(-2.0, TL - 0.4);
    burst(out, t, T_BURST - 0.05, x, 5.4, z, 3.2, "#e0f0ff");
    for (let k = 0; k < 3; k++) splash(out, t, T_BURST - 0.05, x - 1 + k, 5.2 - k * 0.6, z - 0.3, 2.0, k);
    jet(out, t, T_BURST, x, 5.6, z - 0.4, 9, 1.4);
    return;
  }
  if (id === 2) { // the banquet: guests along the table raise their glasses on "dinner"
    guests(cam, t, out, T_DINNER - 0.1, "smile");
    const [x, z] = L(-BX, TABLE_Z1 + 0.6);
    front(cam, t, out, I_ISAMBARD, ISAMBARD, "isambard", x, z, at(t, T_INSIDE) ? "grin" : "smile", { wave: 0.8 });
    return;
  }
  if (id === 3) { // the bank: Marc on the quay by the shaft, looking out over the river
    const [x, , z] = MARC_AT;
    front(cam, t, out, I_MARC, MARC, "marc", x, z, at(t, T_MARC) ? "smile_closed" : "neutral", { look: 0.5 });
    card(out, "plan", 240, 120, drawPlan, x + cam.right.x * 0.5, 1.15, z + cam.right.z * 0.5 + 0.15, 0.6, 0.3);
    for (let k = 0; k < 3; k++) walker(cam, t, out, 60 + k, FOLK[k], `f${k}`, 8 - k * 5 + 0.9 * (t - 6), -6.5 - (k % 2) * 2, 1, 0, (t * 1.4 + k * 0.3) % 1, "smile");
    return;
  }
  if (id === 4) { // the shield: thirty-six cells, a miner in each, hammering; a burst on "cells", sparkles of work
    shieldMiners(cam, t, out, [0, 1, 2, 3, 4, 5, 6, 7, 8], 0);
    const [x, z] = L(-0.6, TL - 0.5);
    burst(out, t, T_CELLS - 0.05, x, 3.1, z, 3.6);
    burst(out, t, T_MINER - 0.05, ...([L(cellX(3), TL - 0.6)].map(([a, b]) => [a, 2.9, b])[0] as [number, number, number]), 1.4);
    burst(out, t, T_INCH - 0.05, x - 1.6, 1.1, z, 1.4, "#ffe2b0");
    return;
  }
  if (id === 5) { // Isambard in the workings with his plan; miners at the shield behind him
    shieldMiners(cam, t, out, [3, 4, 5], 0);
    const [x, z] = L(ISAMBARD_AT[0], ISAMBARD_AT[2]);
    front(cam, t, out, I_ISAMBARD, ISAMBARD, "isambard", x, z, at(t, T_RAN) ? "stern" : at(t, T_TWENTY) ? "grin" : "smile", {});
    card(out, "plan", 240, 120, drawPlan, x + cam.right.x * 0.5, 1.12, z + cam.right.z * 0.5 - 0.2, 0.6, 0.3);
    burst(out, t, T_TWENTY - 0.05, x, 2.3, z, 1.3);
    void T_ISAMBARD;
    return;
  }
  if (id === 6) return; // ships sail on the river above the tunnel
  if (id === 7) { // drips from the roof onto a miner with a barrow
    const [x, z] = L(BX + 0.4, 43.5);
    front(cam, t, out, 21, MINERS[1], "m1", x, z, at(t, T_DRIPPED) ? "nervous" : "neutral", { look: 0.3 });
    for (let k = 0; k < 6; k++) {
      const u = ((t - 19.6) * 0.9 + k / 6) % 1, [dx, dz] = L(BX - 1.2 + (k % 3) * 1.1, 42 + (k % 2) * 2.4);
      if (t > 19.6) card(out, "drip", 60, 100, drawDrip, dx, 5.6 - 5.4 * u * u, dz, 0.16, 0.27, true);
    }
    return;
  }
  if (id === 8) { // the east half of the shield: on "pouring" the river comes in, the miners flee toward the lens
    if (t < T_POURING + 0.5) shieldMiners(cam, t, out, [6, 7, 8, 9, 10, 11], T_POURING - 0.07);
    else for (let k = 0; k < 6; k++) {
      const run = t - T_POURING - 0.5, [x, z] = L(BX - 1.6 + (k % 3) * 1.2, TL - 2.5 - run * (3.4 + (k % 2)) - (k > 2 ? 1.2 : 0));
      walker(cam, t, out, 20 + k, MINERS[k], `m${k}`, x, z, 0, -1, (t * 2 + k * 0.3) % 1, "shock");
    }
    const [x, z] = L(2.0, TL - 0.4);
    burst(out, t, T_POURING - 0.05, x, 5.0, z, 3.6, "#e0f0ff");
    for (let k = 0; k < 4; k++) splash(out, t, T_POURING - 0.05, x - 1.5 + k, 5.0 - (k % 2) * 0.8, z - 0.3, 2.2, k);
    jet(out, t, T_POURING, x, 5.6, z - 0.4, 12, 1.6);
    const lv = tunnelWater(8, t);
    if (lv > 0.1) for (let k = 0; k < 3; k++) splash(out, t, T_POURING + 0.3, x - 2 + k * 2, lv + 0.3, z - 3 - k, 1.6, k + 2);
    void T_FEET;
    return;
  }
  if (id === 9) { // the barge: two gentlemen scientists climb in under the bell as it goes down; a ring on "hole"
    const [bx, , bz] = BARGE;
    if (t < T_BELL + 0.4) SCI.forEach((o, k) => front(cam, t, out, 3 + k, o, `sci${k}`, bx - 1.0 + k * 1.2, bz - 1.4 + k * 0.4, k ? "nervous" : "smile", { look: -0.5 }, WATER_Y + 0.15, false));
    front(cam, t, out, 25, MINERS[4], "m4", bx + 1.4, bz + 0.6, "neutral", {}, WATER_Y + 0.15, false);
    puff(out, t, T_BELL - 0.1, bx, WATER_Y + 0.2, bz, 1.6, 1.2);
    for (let k = 0; k < 2; k++) splash(out, t, T_BELL - 0.1, bx - 0.8 + k * 1.6, WATER_Y + 0.4, bz + 0.6, 1.6, k);
    burst(out, t, T_HOLE - 0.05, bx, WATER_Y + 0.4, bz, 3.2, "#e0f0ff");
    return;
  }
  if (id === 10) { // the punt in the flooded bore: Isambard poling, two scientists; he falls in on "fell"
    const z = puntZ(t), lv = tunnelWater(10, t), [x, wz] = L(-BX, z);
    SCI.forEach((o, k) => front(cam, t, out, 3 + k, o, `sci${k}`, x - 0.35 + k * 0.7, wz + 0.6 + k * 0.2, at(t, T_FELL) ? "shock" : at(t, T_FLOODED) ? "nervous" : "neutral", {}, lv + 0.1, false, 0.9));
    if (t < T_FELL) {
      front(cam, t, out, I_ISAMBARD, ISAMBARD, "isambard", x + 0.2, wz - 0.9, "smile", { wave: 0.4 + 0.2 * Math.sin(t * 2) }, lv + 0.1, false, 0.9);
      card(out, "pole", 40, 400, drawPole, x + 0.55, lv + 1.2, wz - 1.0, 0.07, 2.8, false, 0.25 + 0.08 * Math.sin(t * 2));
    } else {
      const u = clamp01((t - T_FELL) / 0.35);
      if (u < 1) front(cam, t, out, I_ISAMBARD, ISAMBARD, "isambard", x + 0.6 + 0.6 * u, wz - 0.9, "shock", {}, lv + 0.1 - 1.4 * u * u, false, 0.9);
      else if (t > T_FELL + 0.9) front(cam, t, out, I_ISAMBARD, ISAMBARD, "isambard", x + 1.25, wz - 0.9, "dazed", {}, lv - 1.15, false, 0.9);
      splash(out, t, T_FELL + 0.2, x + 1.2, lv + 0.3, wz - 0.9, 2.2, 0);
      burst(out, t, T_FELL + 0.18, x + 1.2, lv + 0.6, wz - 0.9, 2.4, "#e0f0ff");
    }
    return;
  }
  if (id === 11) { // the clay boats: men tip sacks of clay into the river over the hole
    CLAY_BOATS.forEach(([bx, , bz], b) => {
      for (let k = 0; k < 2; k++) front(cam, t, out, 20 + b * 2 + k, MINERS[b * 2 + k], `m${b * 2 + k}`, bx - 0.4 + k * 0.8, bz + (k ? 0.5 : -0.5), at(t, T_PLUGGED) ? "grin" : "stern", { wave: 0.6 }, WATER_Y + 0.15, false);
      for (let k = 0; k < 3; k++) {
        const t0 = T_BAGS - 0.4 + k * 0.7 + b * 0.35, u = (t - t0) / 0.6;
        if (u >= 0 && u < 1) card(out, "sack", 200, 200, drawSack, bx + 1.4 * u + (b ? -0.4 : 0.4), WATER_Y + 1.6 - 2.4 * u * u, bz + 0.6, 0.5, 0.5, false, u * 2);
        if (u >= 1) splash(out, t, t0 + 0.6, bx + 1.4 + (b ? -0.4 : 0.4), WATER_Y + 0.3, bz + 0.6, 1.4, k);
      }
    });
    burst(out, t, T_PUMPED - 0.05, 3, WATER_Y + 0.6, 33, 3.0);
    return;
  }
  if (id === 12) { // the investors on the quay, worried, newspapers up; coins on "money"
    INVESTORS_AT.forEach(([x, , z], k) => {
      front(cam, t, out, 70 + k, INVESTORS[k], `inv${k}`, x, z, at(t, T_NEWS) ? "shock" : k === 1 ? "nervous" : "stern", {});
      const g = grow(t, T_NEWS - 0.25 + k * 0.1, 0.4);
      card(out, "paper", 300, 220, drawPaper, x + cam.right.x * 0.05, 1.0, z + 0.35, 0.75 * (0.3 + 0.7 * g), 0.55 * (0.3 + 0.7 * g));
    });
    for (let k = 0; k < 5; k++) {
      const u = (t - T_MONEY + 0.1 - k * 0.12) / 1.0;
      if (u >= 0 && u < 1) card(out, "coin", 120, 120, drawCoin, 20.2 + (k - 2) * 0.5, 2.6 + 0.6 * u, -5.3, 0.3 * Math.sin(Math.PI * u), 0.3 * Math.sin(Math.PI * u), true);
    }
    return;
  }
  if (id === 13) { // the café after its kitchen fire: smoke from the door, then the owner waves everyone in to dinner
    const [x, , z] = OWNER_AT, fz = CAFE[2] + 4;
    for (let k = 0; k < 4; k++) puff(out, t, T_FIRE - 0.2 + k * 0.35, CAFE[0] + 1.5 + (k % 2) * 0.4, 2.4, fz + 0.3, 1.4, 1.3);
    front(cam, t, out, I_OWNER, OWNER, "owner", x, z, at(t, T_DINNER2) ? "laugh" : at(t, T_SAFE) ? "grin" : at(t, T_FIRE) ? "nervous" : "smile", at(t, T_SAFE) ? { wave: 0.5 + 0.4 * Math.sin(t * 6) } : {});
    if (t > T_EVERYONE - 0.6) for (let k = 0; k < 4; k++) {
      const px = CAFE[0] - 6 - k * 1.3 + 1.4 * (t - T_EVERYONE + 0.6);
      walker(cam, t, out, 81 + k, FOLK[k], `f${k}`, px, CAFE[2] + 6.2 + (k % 2) * 0.9, 1, 0, (t * 1.5 + k * 0.3) % 1, "smile");
    } else for (let k = 0; k < 2; k++) front(cam, t, out, 81 + k, FOLK[k], `f${k}`, CAFE[0] - 5 - k * 1.2, CAFE[2] + 6.8 + k * 0.6, "neutral", { look: 0.6 });
    burst(out, t, T_DINNER2 - 0.05, x, 2.3, z, 1.4);
    return;
  }
  if (id === 14) { // the banquet from above: the guests feast, glasses up on "feasted"; the band at the end
    guests(cam, t, out, T_FEASTED - 0.1, "smile");
    for (let k = 0; k < 3; k++) { const [x, z] = L(-BX - 1.1 + k * 1.1, BAND_Z + (k % 2) * 0.4); front(cam, t, out, 60 + k, BAND, "band", x, z, "smile_closed", {}); }
    const [x, z] = L(-BX + 1.6, TABLE_Z0 - 0.6);
    void x; void z; void T_DRAPES; void T_LAMPS;
    return;
  }
  if (id === 15) { // the band in red playing; notes drift up on "band"
    for (let k = 0; k < 3; k++) {
      const [x, z] = L(-BX - 1.1 + k * 1.1, BAND_Z + (k % 2) * 0.4);
      front(cam, t, out, 60 + k, BAND, "band", x, z, at(t, T_BAND) ? "whistle" : "smile_closed", {});
      for (let n = 0; n < 2; n++) {
        const u = clamp01((t - T_BAND + 0.3 - n * 0.5 - k * 0.2) / 1.1);
        if (u > 0 && u < 1) card(out, `note${(k + n) % 2}`, 200, 240, (p) => fxNote(p, (k + n) % 2, "#fff3b0"), x + 0.3, 2.3 + 0.8 * u, z - 0.3, 0.3 * Math.sin(Math.PI * u), 0.36 * Math.sin(Math.PI * u), true);
      }
    }
    return;
  }
  if (id === 16) { // the miners' table next door: they stand, the foreman raises a pickaxe and a spade on "toast"
    let n = 0;
    for (let z = MTABLE_Z0 + 0.8; z < MTABLE_Z1 - 0.4; z += 1.6) for (const s of [-1, 1]) {
      const [x, wz] = L(BX + s * 0.95, z + (s > 0 ? 0.8 : 0)), up = at(t, T_TOAST) && n % 2 === 0;
      const i = 20 + n, o = MINERS[n % 6]; n++;
      if (at(t, T_HUNDRED)) front(cam, t, out, i, o, `m${n % 6}`, x, wz, up ? "laugh" : "grin", up ? { wave: 0.9 } : {}, 0, false);
      else sit(cam, t, out, i, o, `m${n % 6}`, x, wz, "smile");
    }
    const [x, z] = L(BX + 0.3, MTABLE_Z0 - 0.6);
    const up = grow(t, T_PICKAXE - 0.1, 0.5);
    front(cam, t, out, I_FOREMAN, FOREMAN, "foreman", x, z, at(t, T_TOAST) ? "laugh" : "grin", { wave: 0.5 + 0.5 * up });
    card(out, "tools", 360, 300, drawTools, x, 2.3 + 0.5 * up, z - 0.2, 1.1 * (0.5 + 0.5 * up), 0.92 * (0.5 + 0.5 * up));
    burst(out, t, T_TOAST - 0.05, x, 2.9, z - 0.3, 2.2);
    return;
  }
  if (id === 17) { // the banquet: on "again" the river bursts in at the far end; the guests jump up in shock
    const shock = at(t, T_AGAIN);
    if (!shock) guests(cam, t, out, 0, "smile");
    else {
      let n = 0;
      for (let z = TABLE_Z0 + 0.8; z < TABLE_Z1 - 0.4; z += 1.8) for (const s of [-1, 1]) {
        const [x, wz] = L(-BX + s * 1.02, z + (s > 0 ? 0.9 : 0)); n++;
        front(cam, t, out, 40 + n, GUESTS[n % 6], `g${n % 6}`, x, wz, n % 2 ? "shock" : "nervous", {}, 0, false);
      }
    }
    const [x, z] = L(-BX, TABLE_Z1 - 3);
    burst(out, t, T_AGAIN - 0.05, x, 3.6, z, 4.4, "#e0f0ff");
    for (let k = 0; k < 4; k++) splash(out, t, T_AGAIN - 0.05, x - 1.5 + k, 2.4 - (k % 2) * 0.7, z, 2.2, k);
    jet(out, t, T_AGAIN, x, 5.2, z, 10, 1.6);
    return;
  }
  // id 18 (end): the finished bores sixteen years on: a train rolls through where the table stood; rumble lines
  for (let k = 0; k < 3; k++) {
    const t0 = T_TRAINS + 0.2 + k * 0.5, u = clamp01((t - t0) / 0.6);
    if (u > 0 && u < 1) { const kq = q(u, 6), [x, z] = L(-BX, 30 + k); card(out, `rumble${kq}`, 300, 200, (p) => drawRumble(p, kq), x, 3.2 + 0.2 * k, z, 2.2, 1.4, true); }
  }
  burst(out, t, T_ROOM - 0.05, ...([L(-BX, 30)].map(([a, b]) => [a, 2.0, b])[0] as [number, number, number]), 2.6, "#ffe2b0");
  void T_RUMBLE; void T_ISAMBARD; void MARC_AT; void fxSplash;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
