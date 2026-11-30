// The cast and hand-drawn props of "A Little Girl Stood on a Leaf" (Chatsworth 1849-1850, Hyde Park 1851): Joseph
// Paxton (green frock coat, top hat), his daughter Annie (pink dress), the Duke of Devonshire (plum coat), visitors to
// the lily house, the railway men of the boardroom and the crowds at the Crystal Palace. The drawn props: the seedling
// in its pot, the lily flower opening, a question mark, the umbrella (closed, one limp spoke, open), the pink blotting
// paper with the doodle of the glass hall, and smoke. Every prop is an unlit ink-outlined drawing; cards that arrive
// mid-shot grow in slowly (never pop) or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, townsfolk, fxBurst } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  D0, SHOTS, PC, WY, FLOWER, ROOM, CP_X, CP_Z, GH, GH_H, GH_D, UL, UL_Y,
  smooth, padDip, flowerK, hopU, ANNIE_RIM, ANNIE_PAD, PAX_RIM, PAX_EST, DUKE_EST, LAWN, PAX_GH, PAX_UL, PAX_ROOM, F_EVERYONE,
  T_LEAF, T_GLASS, T_HOUSES, T_DUKE, T_PRIDE, T_SEEDLING, T_NOBODY, T_FLOWER, T_LEAVES, T_TALL,
  T_ALL, T_STRANGE, T_STOOD, T_SINK, T_HELD, T_RIBS, T_THINNER, T_UMBRELLA, T_WEAK, T_STRONG,
  T_COPIED, T_ROOF, T_RAILWAY, T_DOODLED, T_HALL, T_CRYSTAL, T_GLASS2, T_BURNED, T_GIRL, T_LEAF3,
} from "./story";

const PAXTON: Outfit = { jacket: "#3e5a3c", pants: "#4a4038", boots: "#2a1e18", hat: "tophat", buttons: "#d8c48a", skin: SKINS[1] };
const ANNIE: Outfit = { jacket: "#e58ea6", pants: "#f2ead6", boots: "#5a3a2a", hat: "hair", hair: "#6a4224", dress: "#e58ea6", build: "kid", skin: SKINS[1] };
const DUKE: Outfit = { jacket: "#4a3050", pants: "#3a3540", boots: "#1e1a1e", hat: "tophat", buttons: "#e8c45a", moustache: "#c9c2b4", build: "stout", skin: SKINS[0] };
const RAIL = [0, 1, 2].map((v): Outfit => ({ jacket: ["#2a2a30", "#3a3a48", "#4a3a2e"][v], pants: "#2e2a34", boots: "#1e1a1e", hat: v === 1 ? "tophat" : "hair", hair: ["#9a9488", "#2a1e18", "#6a4a2a"][v], moustache: v !== 1 ? ["#9a9488", "", "#4a3426"][v] || undefined : undefined, build: v === 0 ? "stout" : "adult", skin: SKINS[(v + 2) % 4] }));
const FOLK = [0, 1, 2, 3, 4, 5, 6, 7].map(townsfolk);
const INKC = "#241726";

// ---------------- drawings ----------------
/** the seedling (200 x 200): a clay pot with three tiny round leaves */
const drawSeedling = (p: Pen) => {
  p.poly([[50, 110], [150, 110], [136, 190], [64, 190]], "#b0603e", 7);
  p.poly([[42, 96], [158, 96], [158, 116], [42, 116]], "#c0704a", 6);
  p.line([[100, 98], [100, 60]], "#3f7a2c", 6, false);
  p.ell(72, 66, 26, 14, "#6aa83e", 5); p.ell(128, 58, 26, 14, "#6aa83e", 5); p.ell(100, 36, 20, 12, "#7ab84a", 5);
};
/** the lily flower (300 x 220), k = 0 bud .. 1 open: white outer petals, a pink heart */
const drawFlower = (p: Pen, k: number) => {
  const cx = 150, cy = 150, n = 10, rr = 40 + 80 * k;
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (i / (n - 1)) * Math.PI, px = cx + rr * Math.cos(a), py = cy + rr * 0.55 * Math.sin(a);
    p.poly([[cx - 14, cy], [px - 18 * Math.sin(a), py], [cx + (px - cx) * 1.12, cy + (py - cy) * 1.12], [px + 18 * Math.sin(a), py], [cx + 14, cy]], i % 2 ? "#fbf6ec" : "#f4ecdc", 5);
  }
  p.ell(cx, cy - 18 * k, 26 + 18 * k, 22 + 10 * k, "#e58aa0", 5);
  p.ell(cx, cy + 18, 110, 22, "#5a9a3a", 5);
};
/** a big question mark (160 x 220) */
const drawQ = (p: Pen) => {
  const g = p.g; g.font = "bold 200px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 14; g.strokeStyle = INKC; g.strokeText("?", 80, 116); g.fillStyle = "#f0b83a"; g.fillText("?", 80, 116);
};
/** the umbrella (320 x 320): "closed" furled, "spoke" one bare spoke bending over, "open" the canopy on all its spokes */
const drawUmbrella = (p: Pen, s: "closed" | "spoke" | "open") => {
  if (s === "closed") {
    p.line([[160, 300], [160, 40]], "#5a3a2a", 9, false);
    p.poly([[160, 30], [184, 120], [176, 250], [144, 250], [136, 120]], "#3f6fb5", 6);
    p.line([[160, 300], [140, 312]], "#5a3a2a", 9, false);
    return;
  }
  if (s === "spoke") {
    p.line([[160, 300], [160, 120]], "#5a3a2a", 9, false);
    p.line([[160, 120], [210, 100], [246, 130], [262, 176]], "#6e6a72", 7, false);
    return;
  }
  const cx = 160, cy = 150, R = 140;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; pts.push([cx + R * Math.cos(a), cy + R * 0.62 * Math.sin(a)]); }
  for (let i = 8; i >= 0; i--) { const x = cx - R + (i / 8) * 2 * R; pts.push([x, cy + 14 * Math.abs(Math.sin((i / 8) * Math.PI * 4))]); }
  p.poly(pts, "#3f6fb5", 7);
  for (let i = 1; i < 8; i++) { const a = Math.PI + (i / 8) * Math.PI; p.line([[cx, cy - R * 0.62], [cx + R * Math.cos(a), cy + R * 0.62 * Math.sin(a) * 0.1 + 6]], "#2c4f86", 4, false); }
  p.line([[cx, cy - R * 0.62 - 14], [cx, 300]], "#5a3a2a", 9, false);
  p.line([[cx, 300], [cx - 20, 312]], "#5a3a2a", 9, false);
};
/** the pink blotting paper (360 x 240) with the doodle of a long glass hall and its arched middle, drawn up to k */
const drawBlot = (p: Pen, k: number) => {
  p.poly([[14, 18], [346, 10], [350, 226], [10, 230]], "#f2b8c4", 7);
  const g = p.g;
  const seg = (u0: number, u1: number, pts: [number, number][]) => {
    const u = Math.max(0, Math.min(1, (k - u0) / (u1 - u0)));
    if (u <= 0) return;
    const n = Math.max(2, Math.round(pts.length * u));
    p.line(pts.slice(0, n), "#2a2a5a", 4, false);
  };
  const line = (a: [number, number], b: [number, number], m = 12): [number, number][] => Array.from({ length: m + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * (i / m), a[1] + (b[1] - a[1]) * (i / m)]);
  seg(0.0, 0.25, line([40, 180], [320, 180]));
  seg(0.12, 0.35, [...line([40, 180], [40, 130], 4), ...line([40, 130], [320, 130], 12), ...line([320, 130], [320, 180], 4)]);
  seg(0.3, 0.5, [...line([70, 130], [70, 100], 3), ...line([70, 100], [290, 100], 12), ...line([290, 100], [290, 130], 3)]);
  const arc: [number, number][] = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; arc.push([180 + 46 * Math.cos(a), 100 + 52 * Math.sin(a)]); }
  seg(0.45, 0.75, arc);
  const ticks: [number, number][] = []; for (let x = 60; x <= 300; x += 20) ticks.push([x, 180], [x, 132], [x + 10, 132]);
  seg(0.7, 1.0, ticks);
  void g;
};
/** smoke (400 x 300): soft grey puffs rising */
const drawSmoke = (p: Pen, k: number) => {
  for (const [x, y, r] of [[120, 230, 70], [200, 190, 90], [290, 220, 70], [170, 120, 80], [250, 100, 70], [210, 50, 50]] as const)
    p.ell(x, y - 20 * k, r * (0.8 + 0.2 * k), r * 0.8 * (0.8 + 0.2 * k), "#7a7680", 5);
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = D0 + 0.04, shadow = true) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, 1));
  if (shadow) blob(out, x, y, z, 1);
};
/** someone walking along (dx, dz) at their current spot */
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dx: number, dz: number, expr: Expr, rate = 1.0) => {
  const ph = q(t * rate + i * 0.37, 48), v = viewOf(cam, x, z, dx, dz);
  out.places.push(person(cam, who(i, o, okey), x, D0 + 0.04, z, { side: v.side, mirror: v.mirror },
    { mode: "stroll", phase: ph, expr, blink: lidAt(t, i) }, { mode: "march", phase: ph, expr, blink: lidAt(t, i), stride: 0.875 * Math.max(0.3, v.fs) }, 1));
  blob(out, x, D0 + 0.04, z, 1);
};
const grow = (t: number, t0: number, d = 0.5) => smooth((t - t0 + 0.07) / d);
const card = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false) => {
  if (w > 0.004 && h > 0.004) out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
};
/** a glow burst from t0 (0.5 s) that shrinks away */
const burst = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number) => {
  const u = (t - t0 + 1e-6) / 0.5;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15), k = smooth(u / 0.15) * (1 - smooth((u - 0.55) / 0.45));
  card(out, `burst${uq}`, 500, 500, (pn) => fxBurst(pn, uq), x, y, z, s * k, s * k, true);
};
const at = (t: number, t0: number) => t >= t0 - 0.07;
/** the flower on the water (open by k) */
const flower = (out: Stage, k: number, s = 1) => {
  if (k <= 0) return;
  const kq = q(k, 12), w = (0.55 + 0.45 * kq) * 0.95 * s;
  card(out, `flower${kq}`, 300, 220, (pn) => drawFlower(pn, kq), FLOWER[0], WY + 0.22 * w, FLOWER[1], w, w * (220 / 300));
};
/** Annie on the leaf: standing on its top, riding its dip */
const ANNIE_Y = (id: number, t: number) => WY + 0.065 + padDip(id, t);
/** visitors at the back and sides of the tank */
const VIS: [number, number][] = [[PC[0] - 2.6, PC[1] - 5.4], [PC[0] - 0.8, PC[1] - 5.6], [PC[0] + 1.2, PC[1] - 5.5], [PC[0] + 3.0, PC[1] - 5.1], [PC[0] - 5.4, PC[1] + 1.2], [PC[0] + 5.3, PC[1] + 1.6]];
const visitors = (cam: CamInfo, t: number, out: Stage, expr: (k: number) => Expr, n = VIS.length) => {
  for (let k = 0; k < n; k++) front(cam, t, out, 20 + k, FOLK[k], `v${k}`, VIS[k][0], VIS[k][1], expr(k));
};

// ---------------- the shots ----------------
const [RX, RZ] = ROOM;
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  if (id === 1) { // the hook: Annie on the giant leaf, Paxton at the tank, the flower open
    front(cam, t, out, 2, ANNIE, "annie", ANNIE_PAD[0], ANNIE_PAD[1], at(t, T_LEAF) ? "laugh" : "grin", at(t, T_LEAF) ? { wave: 0.7 } : {}, ANNIE_Y(1, t));
    front(cam, t, out, 1, PAXTON, "paxton", PAX_RIM[0], PAX_RIM[1], at(t, T_GLASS) ? "grin" : "smile");
    visitors(cam, t, out, (k) => (at(t, T_LEAF) ? (k % 2 ? "shock" : "laugh") : "smile"), 4);
    flower(out, 1);
    burst(out, t, T_LEAF - 0.05, ANNIE_PAD[0] + 0.1, WY + 0.4, ANNIE_PAD[1] + 0.2, 1.4);
    return;
  }
  if (id === 2) { // Paxton and the Duke on the walk, the great house and the glass house behind
    front(cam, t, out, 1, PAXTON, "paxton", PAX_EST[0], PAX_EST[1], at(t, T_PRIDE) ? "laugh" : at(t, T_HOUSES) ? "grin" : "smile_closed", at(t, T_PRIDE) ? { wave: 0.6 } : {});
    front(cam, t, out, 3, DUKE, "duke", DUKE_EST[0], DUKE_EST[1], at(t, T_PRIDE) ? "grin" : at(t, T_DUKE) ? "smile" : "neutral");
    return;
  }
  if (id === 3) { // the seedling: Paxton at the empty tank with the pot; nobody in England had ever made it flower
    front(cam, t, out, 1, PAXTON, "paxton", PAX_RIM[0], PAX_RIM[1], at(t, T_FLOWER) ? "stern" : at(t, T_NOBODY) ? "nervous" : "smile");
    const gs = grow(t, T_SEEDLING - 0.4, 0.5);
    card(out, "seedling", 200, 200, drawSeedling, PAX_RIM[0] + 0.5, D0 + 1.05, PAX_RIM[1] + 0.35, 0.42 * gs, 0.42 * gs);
    const gq = grow(t, T_NOBODY - 0.2, 0.4);
    card(out, "q", 160, 220, drawQ, PAX_RIM[0] + 0.95, D0 + 2.45, PAX_RIM[1] - 0.2, 0.36 * gq, 0.5 * gq);
    return;
  }
  if (id === 4) { // the leaves grow, nearly as wide as a man is tall
    front(cam, t, out, 1, PAXTON, "paxton", PC[0] + 3.1, PC[1] + 3.9, at(t, T_TALL) ? "shock" : at(t, T_LEAVES) ? "grin" : "smile");
    burst(out, t, T_TALL - 0.05, PC[0] + 0.0, WY + 0.4, PC[1] + 3.0, 1.6);
    return;
  }
  if (id === 5) { // the flower opens; all England wants to see it
    front(cam, t, out, 1, PAXTON, "paxton", PAX_RIM[0], PAX_RIM[1], at(t, T_ALL) ? "laugh" : "grin");
    visitors(cam, t, out, (k) => (at(t, T_ALL) ? (k % 2 ? "laugh" : "shock") : "smile"));
    flower(out, flowerK(5, t), 1.15);
    return;
  }
  if (id === 6) {
    if (f < F_EVERYONE) { // Paxton stands Annie on the floating leaf
      const u = hopU(t), x = ANNIE_RIM[0] + (ANNIE_PAD[0] - ANNIE_RIM[0]) * u, z = ANNIE_RIM[1] + (ANNIE_PAD[1] - ANNIE_RIM[1]) * u;
      const y = D0 + 0.04 + (ANNIE_Y(6, t) - D0 - 0.04) * u + 0.55 * Math.sin(Math.PI * u);
      front(cam, t, out, 2, ANNIE, "annie", x, z, at(t, T_STOOD) ? "grin" : "smile", {}, y);
      front(cam, t, out, 1, PAXTON, "paxton", PAX_RIM[0], PAX_RIM[1], at(t, T_STOOD) ? "grin" : "smile", at(t, T_STOOD) ? { wave: 0.5 } : {});
      visitors(cam, t, out, (k) => (at(t, T_STRANGE) ? (k % 2 ? "nervous" : "shock") : "smile"));
      return;
    }
    // close on Annie on the leaf; the visitors wait for her to sink; it holds her up
    front(cam, t, out, 2, ANNIE, "annie", ANNIE_PAD[0], ANNIE_PAD[1], at(t, T_HELD) ? "laugh" : "grin", at(t, T_HELD) ? { wave: 0.8 } : {}, ANNIE_Y(6, t));
    visitors(cam, t, out, (k) => (at(t, T_HELD) ? (k % 2 ? "relief_open" : "laugh") : at(t, T_SINK) ? "shock" : "nervous"));
    burst(out, t, T_HELD - 0.05, ANNIE_PAD[0] + 0.1, WY + 0.35, ANNIE_PAD[1] + 0.25, 1.2);
    return;
  }
  if (id === 7) { // the leaf turned over: the thick ribs from the middle, the thinner ribs across
    front(cam, t, out, 1, PAXTON, "paxton", PAX_UL[0], PAX_UL[1], at(t, T_THINNER) ? "grin" : at(t, T_RIBS) ? "smile" : "smile_closed", { wave: 0.5 });
    burst(out, t, T_RIBS - 0.05, UL[0] + 0.45, UL_Y + 0.3, UL[1] + 0.05, 0.8);
    burst(out, t, T_THINNER - 0.05, UL[0] - 0.4, UL_Y - 0.4, UL[1] + 0.05, 0.7);
    return;
  }
  if (id === 8) { // the lawn: Annie and the umbrella: one spoke alone is weak, all of them together are strong
    const s = at(t, T_STRONG) ? "open" : at(t, T_WEAK) ? "spoke" : "closed";
    front(cam, t, out, 2, ANNIE, "annie", LAWN[0], LAWN[1], at(t, T_STRONG) ? "laugh" : at(t, T_WEAK) ? "pained" : "smile");
    front(cam, t, out, 1, PAXTON, "paxton", LAWN[0] + 0.95, LAWN[1] - 0.45, at(t, T_STRONG) ? "grin" : "smile");
    card(out, `umb_${s}`, 320, 320, (pn) => drawUmbrella(pn, s), LAWN[0] + 0.4, D0 + (s === "open" ? 1.6 : 1.05), LAWN[1] + 0.15, s === "open" ? 1.25 : 0.8, s === "open" ? 1.25 : 0.8);
    burst(out, t, T_STRONG - 0.05, LAWN[0] + 0.4, D0 + 1.85, LAWN[1] + 0.2, 1.3);
    void T_UMBRELLA;
    return;
  }
  if (id === 9) { // the new lily house with its ridged glass roof
    front(cam, t, out, 1, PAXTON, "paxton", PAX_GH[0], PAX_GH[1], at(t, T_ROOF) ? "laugh" : "grin", at(t, T_ROOF) ? { wave: 0.7 } : {});
    front(cam, t, out, 2, ANNIE, "annie", PAX_GH[0] - 0.95, PAX_GH[1] + 0.3, at(t, T_ROOF) ? "laugh" : "smile");
    burst(out, t, T_ROOF - 0.05, GH[0] - 1.5, D0 + GH_H + 1.0, GH[1] + GH_D / 2 + 0.3, 2.2);
    void T_COPIED;
    return;
  }
  if (id === 10) { // the boardroom: the railway men, Paxton doodling on the pink blotting paper
    const ex: Expr[] = ["neutral", "dazed", "neutral"];
    [[RX - 0.8, RZ - 2.45], [RX + 0.45, RZ - 2.55], [RX + 1.6, RZ - 2.4]].forEach(([x, z], k) =>
      front(cam, t, out, 30 + k, RAIL[k], `rail${k}`, x, z, at(t, T_HALL) ? (k === 1 ? "shock" : "grin") : at(t, T_RAILWAY) ? ex[k] : "neutral"));
    front(cam, t, out, 1, PAXTON, "paxton", PAX_ROOM[0], PAX_ROOM[1], at(t, T_HALL) ? "grin" : at(t, T_DOODLED) ? "smile_closed" : "neutral");
    const gb = grow(t, T_DOODLED - 0.45, 0.4), k = q(smooth((t - T_DOODLED + 0.05) / 1.9), 20);
    card(out, `blot${k}`, 360, 240, (pn) => drawBlot(pn, k), RX + 0.15, D0 + 1.12, RZ - 0.75, 0.9 * gb, 0.6 * gb);
    burst(out, t, T_HALL - 0.05, RX + 0.15, D0 + 1.3, RZ - 0.7, 1.0);
    return;
  }
  if (id === 11) { // Hyde Park, 1851: the Crystal Palace and the crowds
    for (let k = 0; k < 8; k++) {
      const dir = k % 2 ? -1 : 1, x = CP_X + 31 + (k - 3.5) * 1.9 + dir * (t - 55) * 1.0, z = CP_Z + 36 + (k % 3) * 1.6;
      walker(cam, t, out, 40 + k, FOLK[k], `f${k}`, x, z, dir, 0, at(t, T_CRYSTAL) ? "laugh" : "smile", 0.9);
    }
    for (let k = 0; k < 3; k++) front(cam, t, out, 50 + k, FOLK[(k + 3) % 8], `s${k}`, CP_X + 27.5 + k * 1.1, CP_Z + 41 - k * 0.4, at(t, T_GLASS2) ? "laugh" : "grin");
    return;
  }
  if (id === 12) { // years later (golden): smoke over the palace
    const k = q(smooth((t - T_BURNED + 0.2) / 1.6), 12), gs = grow(t, T_BURNED - 0.4, 0.8);
    card(out, `smoke${k}`, 400, 300, (pn) => drawSmoke(pn, k), CP_X - 4, D0 + 30 + 4 * k, CP_Z - 14, 30 * gs, 22 * gs, true);
    for (let j = 0; j < 3; j++) front(cam, t, out, 60 + j, FOLK[j + 4], `w${j}`, CP_X - 38 + j * 1.3, CP_Z + 50 - j * 0.6, at(t, T_BURNED) ? "shock" : "dazed");
    return;
  }
  // id 13 (golden): back to Annie on the leaf
  front(cam, t, out, 2, ANNIE, "annie", ANNIE_PAD[0], ANNIE_PAD[1], at(t, T_GIRL) ? "laugh" : "smile", at(t, T_LEAF3) ? { wave: 0.8 } : {}, ANNIE_Y(13, t));
  front(cam, t, out, 1, PAXTON, "paxton", PC[0] - 2.7, PC[1] + 4.6, at(t, T_GIRL) ? "grin" : "smile_closed");
  flower(out, 1);
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
