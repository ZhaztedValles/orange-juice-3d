// The cast and hand-drawn props of "How a Broke Shoemaker Took Over a Whole Town Hall" (Koepenick, October 1906):
// Wilhelm Voigt as a shabby out-of-work shoemaker (brown coat, cap) and as the false captain (Prussian blue coat,
// tall shako, sash, sword), the real soldiers he commandeered (blue coats, shakos, rifles), the mayor (top hat, black
// coat), the treasurer, a policeman, the old cellmate, townsfolk, the vest man and the doorman of the analogy, and the
// bronze statue of today. The drawn props: prison bars, the uniform coat held up, the cash box, the receipt, the half
// hour clock, a puff, a whisper mark, tally marks, a crown. Every prop is an unlit ink-outlined drawing; cards that
// arrive mid-shot grow in slowly (never pop) or arrive on a cut frame.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, townsfolk, soldier, fxBurst, fxPuff } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  D0, TOP_Y, SHOTS, CAPT, DOORG, CORNERG, PLINTH, SHABBY2, VOIGT4, STREET_V, STREET_S, DOORMAN, VEST0, VEST1, SALUTE_V,
  SALUTE_S, COP, MATE, CELL, smooth, F_CAPTAINS, F_DID, F_SENT, F_VANISHED, F_TRUST,
  T_FIFTY, T_PRISON, T_PROUD, T_CAPTURED, T_UNIFORM, T_JUNK, T_STOPPED, T_SOLDIERS, T_ORDERED, T_DID, T_QUESTION, T_GUARD,
  T_ARRESTED, T_CORRUPT, T_TOOK, T_CASH, T_POLITE, T_RECEIPT, T_NOBODY, T_HALF, T_VANISHED, T_HOLD, T_TRUST, T_PERSON,
  T_CELLMATE, T_TIPPED, T_POLICE, T_FOUR, T_KAISER, T_PARDONED, T_TWO, T_BRONZE, T_GUARD2, T_ROBBED, T_YOUSEE, T_WEAR,
} from "./story";

const CAPTAIN: Outfit = { jacket: "#2c3a66", pants: "#262a3a", boots: INK, hat: "shako_tall", buttons: "#e8c45a", sash: "#d9dde0", sword: true, moustache: "#d8d2c4", build: "stout", skin: SKINS[1] };
const SHABBY: Outfit = { jacket: "#6a5a48", pants: "#4a4038", boots: "#3a2a20", hat: "cap", cap: "#4f4438", moustache: "#d8d2c4", skin: SKINS[1] };
const SOLD = [0, 1, 2, 3, 4, 5].map((v) => soldier(v, { jacket: "#2f4a7a", pants: "#2a2e3e", hat: "shako", belt: "#f1efe6" }));
const MAYOR: Outfit = { jacket: "#2a2430", pants: "#2e2a34", boots: "#1e1a1e", hat: "tophat", buttons: "#e8c45a", moustache: "#5a3a2a", build: "stout", skin: SKINS[0] };
const TREAS: Outfit = { jacket: "#5a4a3a", pants: "#3b3f52", boots: "#3a2a20", hat: "hair", hair: "#9a9aa4", buttons: "#d9b46a", skin: SKINS[2] };
const COPO: Outfit = { jacket: "#26305a", pants: "#22263a", boots: "#1e1a1e", hat: "shako", buttons: "#e8c45a", belt: "#1e1a1e", moustache: "#3a2a20", skin: SKINS[3] };
const MATEO: Outfit = { jacket: "#5d5a4a", pants: "#3a3530", boots: "#2a1e18", hat: "cap", cap: "#3a3530", skin: SKINS[2] };
const VESTO: Outfit = { jacket: "#ff8a1c", pants: "#3b3f52", boots: "#3a2a20", hat: "cap", cap: "#ff8a1c", skin: SKINS[3] };
const DOORO: Outfit = { jacket: "#8c3b4a", pants: "#2e2a34", boots: "#1e1a1e", hat: "hair", hair: "#3a2a20", buttons: "#e8c45a", skin: SKINS[0] };
const BRONZE: Outfit = { jacket: "#8a6a3a", pants: "#7a5c30", boots: "#6a4e28", hat: "shako_tall", buttons: "#a88a4a", sash: "#9a7a44", sword: true, moustache: "#7a5c30", build: "stout", skin: "#a8844a" };
const FOLK = [0, 1, 2, 3, 4, 5, 6, 7].map(townsfolk);
const KIDS: Outfit[] = [
  { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#4a3426", hat: "cap", cap: "#e2453c", build: "kid", skin: SKINS[0] },
  { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#e0b04a", build: "kid", skin: SKINS[2] },
];
const INKC = "#241726";

// ---------------- drawings ----------------
/** prison bars in a thought bubble (300 x 260): a little grey window with bars */
const drawPrison = (p: Pen) => {
  p.ell(150, 120, 140, 110, "#ffffff", 7);
  p.dot(70, 236, 14, "#ffffff"); p.ell(70, 236, 14, 14, null, 5); p.ell(40, 254, 8, 8, "#ffffff", 4);
  p.poly([[80, 60], [220, 60], [220, 180], [80, 180]], "#6f7890", 6);
  for (const x of [108, 136, 164, 192]) p.line([[x, 62], [x, 178]], "#2a2430", 9);
};
/** the uniform coat held up (240 x 300): Prussian blue, two rows of gold buttons, red collar */
const drawCoat = (p: Pen) => {
  p.poly([[60, 40], [180, 40], [222, 110], [200, 128], [186, 104], [186, 290], [54, 290], [54, 104], [40, 128], [18, 110]], "#2c3a66", 7);
  p.poly([[92, 40], [148, 40], [120, 76]], "#c0353a", 5);
  for (let k = 0; k < 5; k++) { p.dot(100, 104 + k * 38, 7, "#e8c45a"); p.dot(140, 104 + k * 38, 7, "#e8c45a"); }
};
/** the town's cash box (240 x 180): green iron box, lid open, coins and notes */
const drawCash = (p: Pen) => {
  p.poly([[30, 90], [210, 90], [196, 170], [44, 170]], "#3f6a4a", 7);
  p.poly([[30, 90], [210, 90], [186, 30], [54, 30]], "#4f7a5a", 7);
  for (const [x, y] of [[70, 84], [100, 78], [130, 84], [160, 78], [186, 84]] as const) p.ell(x, y, 16, 9, "#e8c45a", 4);
  p.poly([[84, 74], [150, 64], [156, 80], [90, 90]], "#cfe0c0", 4);
};
/** the receipt (200 x 240): a paper with lines and a flourish signature */
const drawReceipt = (p: Pen) => {
  p.poly([[20, 16], [180, 16], [180, 224], [20, 224]], "#f6efdc", 7);
  for (let k = 0; k < 4; k++) p.line([[44, 50 + k * 28], [156 - (k % 2) * 24, 50 + k * 28]], "#8a8070", 6, false);
  p.stroke([[40, 190], [70, 160], [80, 196], [110, 166], [126, 194], [160, 176]], 7, "#2c3a66");
};
/** a little clock face with the half hour shaded (220 x 220) */
const drawHalf = (p: Pen) => {
  p.ell(110, 110, 96, 96, "#f6efdc", 8);
  const g = p.g; g.fillStyle = "rgba(214,69,58,.55)"; g.beginPath(); g.moveTo(110, 110); g.arc(110, 110, 84, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill();
  for (let k = 0; k < 12; k += 3) p.dot(110 + Math.sin((k / 12) * Math.PI * 2) * 76, 110 - Math.cos((k / 12) * Math.PI * 2) * 76, 5, INKC);
  p.line([[110, 110], [110, 40]], INKC, 9); p.line([[110, 110], [110, 172]], INKC, 7);
  p.dot(110, 110, 10, INKC);
};
/** a whisper mark (160 x 200): a red exclamation mark */
const drawBang = (p: Pen) => {
  const g = p.g; g.font = "bold 190px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 14; g.strokeStyle = INKC; g.strokeText("!", 80, 104); g.fillStyle = "#d6453a"; g.fillText("!", 80, 104);
};
/** four tally marks (260 x 180): the four years */
const drawTally = (p: Pen) => {
  p.poly([[14, 14], [246, 14], [246, 166], [14, 166]], "#f6efdc", 7);
  for (let k = 0; k < 4; k++) p.line([[60 + k * 46, 40], [56 + k * 46, 142]], INKC, 12, false);
};
/** the Kaiser's crown (240 x 200) */
const drawCrown = (p: Pen) => {
  p.poly([[30, 170], [210, 170], [224, 60], [170, 110], [120, 30], [70, 110], [16, 60]], "#e8b83a", 8);
  p.poly([[30, 170], [210, 170], [206, 140], [34, 140]], "#c9952c", 6);
  for (const x of [70, 120, 170]) p.dot(x, 155, 9, "#c23a34");
  p.dot(120, 30, 10, "#c23a34");
};
/** prison bars in front of him (400 x 600) */
const drawBars = (p: Pen) => {
  p.line([[20, 30], [380, 30]], "#3a3440", 22); p.line([[20, 570], [380, 570]], "#3a3440", 22);
  for (let k = 0; k < 6; k++) p.line([[40 + k * 64, 30], [40 + k * 64, 570]], "#4a4452", 16);
};
/** a clipboard (140 x 180) */
const drawClip = (p: Pen) => {
  p.poly([[16, 20], [124, 20], [124, 170], [16, 170]], "#b08050", 6);
  p.poly([[30, 40], [110, 40], [110, 156], [30, 156]], "#f6efdc", 4);
  p.poly([[50, 10], [90, 10], [90, 30], [50, 30]], "#8a8f9a", 4);
  for (let k = 0; k < 3; k++) p.line([[42, 70 + k * 26], [98, 70 + k * 26]], "#8a8070", 5, false);
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = D0 + 0.04, shadow = true) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, 1));
  if (shadow) blob(out, x, y, z, o.build === "kid" ? 0.8 : 1);
};
/** someone walking along (dx, dz) at their current spot */
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dx: number, dz: number, expr: Expr, march = false) => {
  const ph = q(t * 1.0 + i * 0.37, 48), v = viewOf(cam, x, z, dx, dz);
  out.places.push(person(cam, who(i, o, okey), x, D0 + 0.04, z, { side: v.side, mirror: v.mirror },
    { mode: march ? "march" : "stroll", phase: ph, expr, blink: lidAt(t, i) }, { mode: "march", phase: ph, expr, blink: lidAt(t, i), stride: 0.875 * Math.max(0.3, v.fs) }, 1));
  blob(out, x, D0 + 0.04, z, o.build === "kid" ? 0.8 : 1);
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
/** a dust puff from t0 (0.8 s) */
const puff = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number) => {
  const u = (t - t0 + 1e-6) / 0.8;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 20);
  card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y, z, s, s, true);
};
const at = (t: number, t0: number) => t >= t0 - 0.07;
const TY = TOP_Y + 0.04;

/** the guards he posted: two at the door on the top step, two at the corners on the square */
const guards = (cam: CamInfo, t: number, out: Stage, ex: Expr, corners = true) => {
  DOORG.forEach(([x, z], j) => front(cam, t, out, 10 + j, SOLD[j], `s${j}`, x, z, ex, {}, TY));
  if (corners) CORNERG.forEach(([x, z], j) => front(cam, t, out, 12 + j, SOLD[2 + j], `s${2 + j}`, x, z, ex));
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  if (id === 1) { // the hook: the false captain on the town hall steps, his guards at the door
    front(cam, t, out, 1, CAPTAIN, "capt", CAPT[0], CAPT[1], at(t, T_UNIFORM) ? "grin" : at(t, T_CAPTURED) ? "smile" : "stern", at(t, T_CAPTURED) && !at(t, T_UNIFORM) ? { wave: 0.7 } : {}, TY);
    guards(cam, t, out, "stern");
    burst(out, t, T_UNIFORM - 0.05, CAPT[0] + 0.15, TY + 1.15, CAPT[1] + 0.4, 0.9);
    return;
  }
  if (id === 2) { // the shabby shoemaker by a wall; a thought of prison
    const [x, z] = SHABBY2;
    front(cam, t, out, 1, SHABBY, "shabby", x, z, at(t, T_PRISON) ? "nervous" : at(t, T_FIFTY) ? "smile_closed" : "neutral");
    const g = grow(t, T_PRISON - 0.3, 0.6);
    card(out, "prison", 300, 260, drawPrison, x + 0.75, D0 + 2.45, z + 0.3, 0.8 * g, 0.7 * g);
    return;
  }
  if (id === 3) { // the square of Koepenick, proud of its town hall
    const spots: [number, number, number][] = [[-12, 4.5, 0], [-10.5, 6.2, 1], [-6.0, 5.0, 2], [-4.4, 2.6, 3], [-2.0, 3.6, 4], [3.6, 1.8, 5], [5.5, 3.6, 6], [-13.5, 2.0, 7]];
    spots.forEach(([x, z, k]) => front(cam, t, out, 20 + k, FOLK[k], `f${k}`, x, z, k % 2 ? "smile" : "grin", k === 4 && at(t, T_PROUD) ? { wave: 0.6 } : {}));
    front(cam, t, out, 40, KIDS[0], "k0", -8.2, 5.2, "laugh");
    front(cam, t, out, 41, KIDS[1], "k1", -7.2, 6.8, "grin");
    front(cam, t, out, 2, MAYOR, "mayor", 0.6, -2.9, "smile", {}, TY);
    return;
  }
  if (id === 4) { // at the junk cart: the coat held up; cut to him wearing the whole uniform
    const [x, z] = VOIGT4;
    if (f < F_CAPTAINS) {
      front(cam, t, out, 1, SHABBY, "shabby", x, z, "grin", { wave: 0.5 });
      card(out, "coat", 240, 300, drawCoat, x + 0.72, D0 + 1.35, z + 0.25, 0.62, 0.78);
      return;
    }
    front(cam, t, out, 1, CAPTAIN, "capt", x, z, at(t, T_JUNK) ? "grin" : "smile");
    burst(out, t, F_CAPTAINS / 30, x + 0.1, D0 + 1.3, z + 0.4, 1.0);
    return;
  }
  if (id === 5) {
    if (f < F_DID) { // the street: he stops the squad and orders them to follow
      const [vx, vz] = STREET_V;
      front(cam, t, out, 1, CAPTAIN, "capt", vx, vz, at(t, T_ORDERED) ? "stern" : "neutral", at(t, T_ORDERED) ? { wave: 0.9 } : {});
      STREET_S.forEach(([x, z], j) => front(cam, t, out, 10 + j, SOLD[j], `s${j}`, x, z, at(t, T_ORDERED) ? "nervous" : at(t, T_SOLDIERS) ? "neutral" : "dazed", at(t, T_STOPPED + 0.4 + j * 0.15) && !at(t, T_ORDERED) ? { wave: 0.8 } : {}));
      return;
    }
    // the column marches behind him, toward the lens
    const u = t - T_DID + 0.07, x0 = STREET_V[0] + 1.0 - u * 1.1;
    walker(cam, t, out, 1, CAPTAIN, "capt", x0, STREET_V[1], -1, 0, "grin", true);
    for (let j = 0; j < 4; j++) walker(cam, t, out, 10 + j, SOLD[j], `s${j}`, x0 + 1.3 + j * 1.15, STREET_V[1] - 0.1 + (j % 2) * 0.25, -1, 0, at(t, T_QUESTION) ? "stern" : "neutral", true);
    return;
  }
  if (id === 6) { // Koepenick town hall: a guard at every door
    front(cam, t, out, 1, CAPTAIN, "capt", CAPT[0], CAPT[1], "stern", at(t, T_GUARD) ? { wave: 0.8 } : {}, TY);
    guards(cam, t, out, "stern");
    for (const [x, z, k] of [[-7.5, 3.5, 2], [-6.2, 4.4, 5], [8.0, 3.0, 6]] as const) front(cam, t, out, 20 + k, FOLK[k], `f${k}`, x, z, "nervous");
    return;
  }
  if (id === 7) {
    if (f < F_SENT) { // the mayor arrested on his own steps
      front(cam, t, out, 1, CAPTAIN, "capt", -0.9, -2.9, at(t, T_CORRUPT) ? "stern" : "neutral", at(t, T_ARRESTED) ? { wave: 0.9 } : {}, TY);
      front(cam, t, out, 2, MAYOR, "mayor", 0.9, -2.9, at(t, T_ARRESTED) ? "shock" : "neutral", {}, TY);
      guards(cam, t, out, "stern", false);
      burst(out, t, T_ARRESTED - 2 / 30, 0.9, TY + 1.9, -2.5, 0.8);
      return;
    }
    // marched off to Berlin between two soldiers
    const u = Math.max(0, t - F_SENT / 30), x = 2.4 + u * 1.0;
    walker(cam, t, out, 2, MAYOR, "mayor", x, 1.0, 1, 0, "nervous");
    walker(cam, t, out, 10, SOLD[0], "s0", x - 0.3, 0.2, 1, 0, "stern", true);
    walker(cam, t, out, 11, SOLD[1], "s1", x + 0.3, 1.8, 1, 0, "stern", true);
    return;
  }
  if (id === 8) { // the treasurer hands over the cash; a receipt, politely signed
    front(cam, t, out, 1, CAPTAIN, "capt", -0.6, -2.8, at(t, T_RECEIPT) ? "grin" : at(t, T_POLITE) ? "smile" : at(t, T_CASH) ? "smile_closed" : "neutral", {}, TY);
    front(cam, t, out, 3, TREAS, "treas", 0.6, -2.8, at(t, T_CASH) ? "nervous" : "dazed", at(t, T_TOOK) ? { wave: 0.4 } : {}, TY);
    const g = grow(t, T_TOOK, 0.6);
    card(out, "cash", 240, 180, drawCash, 0.1, TY + 1.05, -2.5, 0.56 * g, 0.42 * g);
    const gr = grow(t, T_POLITE + 0.2, 0.6);
    card(out, "receipt", 200, 240, drawReceipt, -1.25, TY + 1.9, -2.5, 0.4 * gr, 0.48 * gr);
    burst(out, t, T_RECEIPT - 0.05, -1.25, TY + 1.9, -2.4, 0.8);
    return;
  }
  if (id === 9) { // nobody asks for his orders; hold your posts half an hour; gone
    guards(cam, t, out, at(t, T_HALF) ? "stern" : "neutral", false);
    if (f < F_VANISHED + 3) front(cam, t, out, 1, CAPTAIN, "capt", CAPT[0], CAPT[1] + 0.2, at(t, T_HALF) ? "grin" : "stern", at(t, 38.42) && !at(t, T_HALF) ? { wave: 0.8 } : {}, TY);
    const g = grow(t, T_HALF - 0.3, 0.6) * (1 - smooth((t - T_VANISHED + 0.2) / 0.4));
    card(out, "half", 220, 220, drawHalf, CAPT[0] + 0.85, TY + 2.35, CAPT[1] + 0.5, 0.5 * g, 0.5 * g);
    puff(out, t, T_VANISHED - 0.15, CAPT[0], TY + 1.0, CAPT[1] + 0.4, 2.0);
    void T_NOBODY;
    return;
  }
  if (id === 10) {
    if (f < F_TRUST) { // the analogy: the vest man walks in, the doorman holds the door
      const u = smooth((t - T_YOUSEE) / (T_HOLD - 0.3 - T_YOUSEE)), x = VEST0[0] + (VEST1[0] - VEST0[0]) * u, z = VEST0[1] + (VEST1[1] - VEST0[1]) * u;
      if (u > 0 && u < 1) walker(cam, t, out, 5, VESTO, "vest", x, z, VEST1[0] - VEST0[0], VEST1[1] - VEST0[1], "grin");
      else front(cam, t, out, 5, VESTO, "vest", x, z, u >= 1 ? "grin" : "smile_closed");
      card(out, "clip", 140, 180, drawClip, x + 0.42, D0 + 1.05, z + 0.25, 0.28, 0.36);
      front(cam, t, out, 6, DOORO, "door", DOORMAN[0], DOORMAN[1], at(t, T_HOLD) ? "grin" : "smile", at(t, T_WEAR) ? { wave: 0.9 } : {});
      return;
    }
    // the soldiers salute the coat, not the man
    front(cam, t, out, 1, CAPTAIN, "capt", SALUTE_V[0], SALUTE_V[1], at(t, T_PERSON) ? "grin" : "smile_closed");
    SALUTE_S.forEach(([x, z], j) => front(cam, t, out, 10 + j, SOLD[j], `s${j}`, x, z, "stern", { wave: 0.95 }));
    return;
  }
  if (id === 11) { // ten days later: the old cellmate whispers to a policeman
    front(cam, t, out, 7, COPO, "cop", COP[0], COP[1], at(t, T_POLICE) ? "shock" : "stern");
    front(cam, t, out, 8, MATEO, "mate", MATE[0], MATE[1], at(t, T_TIPPED) ? "grin" : "smile_closed", at(t, T_CELLMATE) ? { wave: 0.6 } : {});
    const g = grow(t, T_TIPPED - 0.2, 0.5);
    card(out, "bang", 160, 200, drawBang, COP[0] + 0.15, D0 + 2.45, COP[1] + 0.3, 0.3 * g, 0.38 * g);
    return;
  }
  if (id === 12) { // behind bars: four years, then the Kaiser's pardon lifts them
    const [x, z] = CELL;
    front(cam, t, out, 1, SHABBY, "shabby", x, z, at(t, T_TWO) ? "grin" : at(t, T_PARDONED) ? "relief_open" : "pained");
    const lift = smooth((t - T_PARDONED - 0.3) / 1.2) * 3.2;
    card(out, "bars", 400, 600, drawBars, x + 0.45, D0 + 1.15 + lift, z, 1.3, 1.95);
    const g4 = grow(t, T_FOUR - 0.3, 0.6) * (1 - smooth((t - T_KAISER + 0.2) / 0.4));
    card(out, "tally", 260, 180, drawTally, x + 0.5, D0 + 2.3, z, 0.6 * g4, 0.42 * g4);
    const gc = grow(t, T_KAISER - 0.2, 0.6);
    card(out, "crown", 240, 200, drawCrown, x + 0.5, D0 + 2.3, z, 0.55 * gc, 0.46 * gc);
    burst(out, t, T_KAISER, x + 0.55, D0 + 2.3, z, 1.0);
    return;
  }
  // id 13 (golden): today: the bronze statue by the town hall, people looking up at it
  const [px, ph, pz] = PLINTH;
  front(cam, t, out, 30, BRONZE, "bronze", px, pz, "stern", { blink: 0 }, D0 + ph + 0.004);
  burst(out, t, T_BRONZE, px + 0.2, D0 + ph + 1.4, pz + 0.4, 0.9);
  front(cam, t, out, 24, FOLK[4], "f4", px + 1.5, pz + 1.1, at(t, T_ROBBED) ? "laugh" : "smile", at(t, T_GUARD2) ? { wave: 0.6 } : {});
  front(cam, t, out, 27, FOLK[7], "f7", px - 1.6, pz + 2.4, "smile");
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
