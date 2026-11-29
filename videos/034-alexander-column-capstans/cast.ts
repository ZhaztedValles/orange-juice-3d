// The cast and hand-drawn props of "How 3,000 People Stood Up a 600-Tonne Stone" (Saint Petersburg, 1832-1834):
// the architect Auguste de Montferrand (black coat, top hat), soldiers in green coats and shakos, sailors in navy
// jackets and caps, workers in red shirts, a foreman, townsfolk, and the angel on top of the finished column. The drawn
// props: Montferrand's plan, the bolt and the pin crossed out, a question mark, an up arrow, an iron weight, smoke puffs.
// Every prop is an unlit ink-outlined drawing; cards that arrive mid-shot grow in slowly (never pop) or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, townsfolk, soldier, fxBurst, fxPuff } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  D0, SHOTS, PED_TOP, COL_L, CAP_H, CAPSTANS, HERO, C_HERO, MONT2, MONT8, FORE8, PUSHER, PILES, TABLE, DECK_H, SAILOR_DZ, SAILOR_DX,
  SEA_Y, LANE_X, smooth, capAngle, bargeZ, shakeAt, F_PIECE, F_SIXTY,
  T_STOOD, T_NOTHING, T_MONT, T_PROUD, T_EIGHT, T_STEAM, T_DROVE, T_TWELVE, T_PILES, T_HOLD, T_SOLDIERS, T_SAILORS,
  T_GROANED, T_GIANT, T_STOOD2, T_STRANGE, T_BOLTS, T_PINS, T_THING, T_MUG, T_BUMPY, T_TIPS, T_PUSH, T_LIFT, T_TONNES,
  T_UNVEILED, T_ANGEL, T_STILL, T_OWN, T_WEIGHT2,
} from "./story";

const MONT: Outfit = { jacket: "#2a2a34", pants: "#2e2a34", boots: "#1e1a1e", hat: "tophat", buttons: "#e8c45a", moustache: "#4a3020", build: "stout", skin: SKINS[0] };
const FORE: Outfit = { jacket: "#6a5a48", pants: "#4a4038", boots: "#3a2a20", hat: "cap", cap: "#4f4438", moustache: "#8a6a4a", skin: SKINS[1] };
const SOLD = [0, 1, 2, 3].map((v) => soldier(v, { jacket: "#2f5a3e", pants: "#e9e4d6", hat: "shako", belt: "#f1efe6" }));
const SAIL = [0, 1, 2, 3].map((v): Outfit => ({ jacket: "#26305a", pants: "#e9e4d6", boots: "#1e1a1e", hat: "cap", cap: "#26305a", buttons: "#e8c45a", skin: SKINS[(v + 1) % 4] }));
const WORK = [0, 1, 2].map((v): Outfit => ({ jacket: ["#b5453a", "#a84a3c", "#c0563e"][v], pants: "#4a4a52", boots: "#3a2a20", hat: v === 1 ? "hair" : "cap", cap: "#4f4438", hair: "#5a3a2a", skin: SKINS[(v + 2) % 4], moustache: v === 2 ? "#5a3a2a" : undefined }));
const FOLK = [0, 1, 2, 3, 4, 5, 6, 7].map(townsfolk);
const INKC = "#241726";

// ---------------- drawings ----------------
/** Montferrand's plan (240 x 300): a paper with the column drawn on it */
const drawPlan = (p: Pen) => {
  p.poly([[18, 14], [222, 14], [222, 286], [18, 286]], "#f6efdc", 7);
  p.poly([[100, 70], [140, 70], [136, 222], [104, 222]], "#c98a7c", 5);
  p.poly([[84, 222], [156, 222], [164, 262], [76, 262]], "#a8988a", 5);
  p.poly([[92, 56], [148, 56], [148, 70], [92, 70]], "#c9a23e", 4);
  p.line([[40, 268], [200, 268]], "#8a8070", 4, false);
};
/** a crossed-out thing (220 x 220): a red ring and slash over the drawing */
const crossed = (p: Pen, inner: (p: Pen) => void) => {
  p.ell(110, 110, 100, 100, "#ffffff", 7);
  inner(p);
  const g = p.g; g.lineCap = "round";
  g.strokeStyle = INKC; g.lineWidth = 26; g.beginPath(); g.arc(110, 110, 86, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(50, 50); g.lineTo(170, 170); g.stroke();
  g.strokeStyle = "#d6453a"; g.lineWidth = 16; g.beginPath(); g.arc(110, 110, 86, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(50, 50); g.lineTo(170, 170); g.stroke();
};
const drawNoBolt = (p: Pen) => crossed(p, (pn) => {
  pn.poly([[70, 62], [150, 62], [150, 92], [70, 92]], "#8a8f9a", 6);
  pn.poly([[96, 92], [124, 92], [124, 168], [96, 168]], "#9aa0aa", 6);
  for (let k = 0; k < 4; k++) pn.line([[96, 108 + k * 16], [124, 100 + k * 16]], "#5a5f6a", 4, false);
});
const drawNoPin = (p: Pen) => crossed(p, (pn) => {
  pn.poly([[100, 50], [120, 50], [120, 150], [110, 172], [100, 150]], "#9aa0aa", 6);
  pn.ell(110, 50, 22, 12, "#8a8f9a", 5);
});
/** a big question mark (160 x 220) */
const drawQ = (p: Pen) => {
  const g = p.g; g.font = "bold 200px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 14; g.strokeStyle = INKC; g.strokeText("?", 80, 116); g.fillStyle = "#f0b83a"; g.fillText("?", 80, 116);
};
/** an up arrow (160 x 240) */
const drawUp = (p: Pen) => p.poly([[80, 14], [150, 100], [104, 100], [104, 226], [56, 226], [56, 100], [10, 100]], "#f0b83a", 8);
/** an iron weight (240 x 220): a heavy bell weight with a handle */
const drawWeight = (p: Pen) => {
  p.ell(120, 50, 40, 32, null, 14);
  p.poly([[44, 70], [196, 70], [226, 204], [14, 204]], "#3c3a40", 8);
  p.poly([[60, 84], [92, 84], [80, 190], [40, 190]], "#5a5860", 0);
};
/** the angel on top (260 x 340): a gold winged figure holding a tall cross */
const drawAngel = (p: Pen) => {
  p.poly([[130, 120], [24, 70], [10, 150], [60, 200], [128, 190]], "#c9a23e", 7);
  p.poly([[130, 120], [236, 70], [250, 150], [200, 200], [132, 190]], "#c9a23e", 7);
  p.poly([[100, 140], [160, 140], [184, 330], [76, 330]], "#d8b04a", 7);
  p.ell(130, 104, 28, 32, "#d8b04a", 7);
  p.line([[176, 20], [176, 300]], "#b8922e", 10); p.line([[156, 60], [196, 60]], "#b8922e", 10);
  p.line([[150, 170], [176, 150]], "#b8922e", 9);
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = D0 + 0.04, shadow = true) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, 1));
  if (shadow) blob(out, x, y, z, 1);
};
/** someone walking along (dx, dz) at their current spot */
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dx: number, dz: number, expr: Expr, march = false, rate = 1.0) => {
  const ph = q(t * rate + i * 0.37, 48), v = viewOf(cam, x, z, dx, dz);
  out.places.push(person(cam, who(i, o, okey), x, D0 + 0.04, z, { side: v.side, mirror: v.mirror },
    { mode: march ? "march" : "stroll", phase: ph, expr, blink: lidAt(t, i) }, { mode: "march", phase: ph, expr, blink: lidAt(t, i), stride: 0.875 * Math.max(0.3, v.fs) }, 1));
  blob(out, x, D0 + 0.04, z, 1);
};
const grow = (t: number, t0: number, d = 0.8) => smooth((t - t0 + 0.07) / d);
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
/** a smoke puff from t0 (dur s) */
const puff = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, dur = 0.8) => {
  const u = (t - t0 + 1e-6) / dur;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 20);
  card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y, z, s, s, true);
};
const at = (t: number, t0: number) => t >= t0 - 0.07;
/** a hammer stroke for each blow: 0 raised .. 1 struck (struck on the blow, back up 0.35 s later) */
const stroke = (t: number, blows: number[]) => {
  let s = 0;
  for (const b of blows) { const d = t - b; if (d > -0.3 && d < 0.4) s = Math.max(s, d < 0 ? smooth((d + 0.3) / 0.3) : 1 - smooth(d / 0.4)); }
  return q(s, 10);
};
const ANGEL_Y = PED_TOP + COL_L + CAP_H + 1.2 + 1.65;

/** the men at the capstan bars: two (or four at the hero capstan) walking round with the bars */
const capstanMen = (cam: CamInfo, t: number, out: Stage, all: boolean) => {
  const ca = capAngle(t);
  CAPSTANS.forEach(([cx, cz], k) => {
    if (!all && k !== HERO) return;
    const s = k % 2 ? 1 : -1, r0 = ca * s + k * 0.4, n = k === HERO ? 4 : 2;
    for (let j = 0; j < n; j++) {
      const a = r0 + (j * Math.PI * 2) / n, x = cx + 1.55 * Math.cos(a), z = cz - 1.55 * Math.sin(a);
      const dx = s * Math.sin(a), dz = s * Math.cos(a);
      const sailor = (j + k) % 2 === 1, o = sailor ? SAIL[(j + k) % 4] : SOLD[(j + k) % 4];
      const ex: Expr = k === HERO ? (sailor && at(t, T_SAILORS) ? "grin" : at(t, T_SOLDIERS) && !sailor ? "stern" : "pained") : "stern";
      walker(cam, t, out, 100 + k * 4 + j, o, sailor ? `sa${(j + k) % 4}` : `so${(j + k) % 4}`, x, z, dx, dz, ex, false, 0.7);
    }
  });
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  if (id === 1) { // the hook: the shaft already standing, the crowd around the pedestal
    const spots: [number, number, number][] = [[-8.6, 10.6, 0], [-5.8, 12.4, 1], [-2.6, 10.2, 2], [0.6, 11.6, 3], [-4.5, 8.0, 4], [2.2, 8.4, 5], [-7.2, 7.6, 6], [-10.4, 8.2, 7]];
    spots.forEach(([x, z, k]) => front(cam, t, out, 20 + k, FOLK[k], `f${k}`, x, z, at(t, T_NOTHING) ? (k % 2 ? "shock" : "dazed") : at(t, T_STOOD) ? "grin" : "smile", k === 7 && at(t, T_STOOD) && !at(t, T_NOTHING) ? { wave: 0.7 } : {}));
    burst(out, t, T_NOTHING - 0.05, 0, PED_TOP + 0.4, 2.2, 2.2);
    return;
  }
  if (id === 2) {
    const [x, z] = MONT2;
    if (f < F_PIECE) { // Montferrand with his plan by the lying stone
      front(cam, t, out, 1, MONT, "mont", x, z, at(t, T_PROUD) ? "grin" : at(t, T_MONT) ? "smile" : "smile_closed", at(t, T_PROUD) ? { wave: 0.5 } : {});
      card(out, "plan", 240, 300, drawPlan, x + 0.72, D0 + 1.35, z + 0.3, 0.5, 0.62);
      return;
    }
    // the whole length of it: Montferrand small at its foot, two workers by the cribs
    front(cam, t, out, 1, MONT, "mont", x, z, "grin", at(t, T_EIGHT) ? { wave: 0.8 } : {});
    front(cam, t, out, 60, WORK[0], "w0", 15.5, 3.2, "smile");
    front(cam, t, out, 61, WORK[1], "w1", 20.0, 3.6, "neutral");
    return;
  }
  if (id === 3) { // the sea: smoke from the steamships, two sailors on the barge
    const bz = bargeZ(t);
    for (const sx of [-7, 7]) for (let k = 0; k < 3; k++) {
      const t0 = Math.floor((t - k * 0.4 + (sx > 0 ? 0.2 : 0)) / 1.2) * 1.2 + k * 0.4 - (sx > 0 ? 0.2 : 0);
      puff(out, t, t0, LANE_X + sx - (t - t0) * 0.6, SEA_Y + 6.4 + (t - t0) * 1.6, bz + 48 - (t - t0) * 2.6, 2.4 + (t - t0) * 1.4, 1.2);
    }
    front(cam, t, out, 70, SAIL[0], "sa0", LANE_X + 2.9, bz + 6.0, at(t, T_STEAM) ? "grin" : "smile", at(t, T_STEAM) ? { wave: 0.8 } : {}, SEA_Y + 1.1);
    front(cam, t, out, 71, SAIL[1], "sa1", LANE_X + 3.1, bz - 4.5, "smile_closed", {}, SEA_Y + 1.1);
    return;
  }
  if (id === 4) { // the piles: three workers swing their hammers
    const blows = [T_DROVE, T_TWELVE + 0.15, T_PILES, T_HOLD + 0.3, 23.5];
    const spots: [number, number][] = [[-2.5, 1.4], [2.6, -0.9], [-0.7, -2.7]];
    spots.forEach(([x, z], j) => front(cam, t, out, 60 + j, WORK[j], `w${j}`, x, z, at(t, T_HOLD) ? "grin" : "stern", { prop: ["hammer", stroke(t, blows.map((b) => b + j * 0.05))] }));
    for (const b of blows) puff(out, t, b, PILES[4][0] + 0.4, D0 + 0.4, PILES[4][1] + 1.4, 1.0, 0.6);
    return;
  }
  if (id === 5) {
    if (f < F_SIXTY) { capstanMen(cam, t, out, false); return; } // one capstan, close
    capstanMen(cam, t, out, true); // the whole ring from high up
    front(cam, t, out, 1, MONT, "mont", 6.2, 6.0, "grin", { wave: 0.6 });
    return;
  }
  if (id === 6) { // side on: the giant rises
    capstanMen(cam, t, out, true);
    burst(out, t, T_GROANED - 0.05, 9, PED_TOP + 6, 3, 2.6);
    void T_GIANT;
    return;
  }
  if (id === 7) { // it stands up straight
    capstanMen(cam, t, out, true);
    burst(out, t, T_STOOD2 - 0.05, 0, PED_TOP + 1.0, 2.4, 3.0);
    return;
  }
  if (id === 8) { // the joint: no bolts, no pins, nothing holding it
    const [mx, mz] = MONT8, [fx, fz] = FORE8;
    front(cam, t, out, 1, MONT, "mont", mx, mz, at(t, T_THING) ? "grin" : at(t, T_STRANGE) ? "smile" : "smile_closed", at(t, T_BOLTS) ? { wave: 0.7 } : {});
    front(cam, t, out, 62, FORE, "fore", fx, fz, at(t, T_THING) ? "shock" : at(t, T_PINS) ? "nervous" : "dazed");
    const gb = grow(t, T_BOLTS - 0.25, 0.5), gp = grow(t, T_PINS - 0.25, 0.5), gq = grow(t, T_THING - 0.25, 0.5);
    card(out, "nobolt", 220, 220, drawNoBolt, -1.45, PED_TOP + 0.95, 3.4, 0.9 * gb, 0.9 * gb);
    card(out, "nopin", 220, 220, drawNoPin, 1.2, PED_TOP + 0.95, 3.4, 0.9 * gp, 0.9 * gp);
    card(out, "q", 160, 220, drawQ, -0.1, PED_TOP + 2.2, 3.2, 0.62 * gq, 0.85 * gq);
    return;
  }
  if (id === 9) { // the analogy: a sailor on the wagon watches his full mug and an empty cup
    const sh = shakeAt(t);
    front(cam, t, out, 72, SAIL[2], "sa2", TABLE[0] + SAILOR_DX + sh, TABLE[1] + SAILOR_DZ, at(t, T_TIPS) ? "shock" : at(t, T_BUMPY) ? "nervous" : at(t, T_MUG) ? "grin" : "smile", {}, D0 + 0.04 + DECK_H, false);
    burst(out, t, T_TIPS + 0.2, TABLE[0] + 0.32, D0 + 1.85, TABLE[1] + 0.5, 0.45);
    return;
  }
  if (id === 10) { // a sailor leans on the column with all his might; it does not move
    const [px, pz] = PUSHER;
    const pl = person(cam, who(73, SAIL[3], "sa3"), px, PED_TOP + 0.004, pz, { side: false, mirror: false }, { mode: "stand", expr: at(t, T_TONNES) ? "dazed" : "pained", blink: lidAt(t, 73), wave: 0.9 }, {}, 1);
    pl.roll = -0.3; out.places.push(pl);
    blob(out, px, PED_TOP + 0.004, pz, 1);
    const gu = grow(t, T_LIFT - 0.25, 0.5) * (1 - smooth((t - T_TONNES + 0.3) / 0.3));
    card(out, "up", 160, 240, drawUp, -2.7, PED_TOP + 0.9, 0.7, 0.5 * gu, 0.75 * gu);
    const gw = grow(t, T_TONNES - 0.2, 0.5);
    card(out, "weight", 240, 220, drawWeight, -3.0, PED_TOP + 2.5, 0.9, 0.9 * gw, 0.83 * gw);
    burst(out, t, T_TONNES - 0.05, -3.0, PED_TOP + 2.5, 1.0, 1.5);
    void T_PUSH;
    return;
  }
  if (id === 11) { // two years later: the parade past the column, the angel on top
    const u = t - 54.0;
    for (let k = 0; k < 8; k++) {
      const x = 9.5 - u * 1.3 + (k % 4) * 1.7 - 2.5, z = 8.0 + Math.floor(k / 4) * 1.5;
      walker(cam, t, out, 80 + k, SOLD[k % 4], `so${k % 4}`, x, z, -1, 0, "stern", true);
    }
    card(out, "angel", 260, 340, drawAngel, 0, ANGEL_Y, 0, 2.6 * 1.0, 3.4);
    burst(out, t, T_ANGEL - 0.05, 0, ANGEL_Y, 0.5, 5.0);
    void T_UNVEILED;
    return;
  }
  // id 12 (golden): today: the column with its angel, people looking up at it
  card(out, "angel", 260, 340, drawAngel, 0, ANGEL_Y, 0, 2.6, 3.4);
  const spots: [number, number, number][] = [[-8.2, 9.4, 0], [-5.6, 11.2, 3], [-10.6, 7.2, 5], [-2.4, 10.4, 6], [-6.6, 6.4, 1], [1.8, 8.6, 2]];
  spots.forEach(([x, z, k]) => front(cam, t, out, 20 + k, FOLK[k], `f${k}`, x, z, at(t, T_OWN) ? "laugh" : "smile", k === 6 && at(t, T_STILL) ? { wave: 0.6 } : {}));
  burst(out, t, T_WEIGHT2 - 0.05, 0, PED_TOP + 0.5, 2.4, 2.4);
  void INK;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
void C_HERO;
