// The cast and hand-drawn props of "A Stranger Joined Queen Victoria's Royal Procession" (Hyde Park, 1 May 1851):
// Queen Victoria (rose gown, small crown), Prince Albert (red uniform, blue sash), the old Duke of Wellington (red
// uniform, white hair), the mandarin Hesing (long dark-blue robe, black cap), the Archbishop (white robe under a black
// mantle), an officer of the household, the foreign diplomats (dark coats, fore-and-aft hats, sashes), trumpeters, the
// choir and the crowds. The drawn props: the state coaches with their horses, the trumpets, music notes and glow
// bursts. Every prop is an unlit ink-outlined drawing; cards that arrive mid-shot grow in slowly (never pop) or arrive
// on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, townsfolk, fxBurst, fxNote } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  D0, SHOTS, DAIS, DAIS_Y, RAIL_Z, CP_X, CP_Z, ROAD, QUAY_Z, JUNK, PROC_Z, F_BOW,
  smooth, procX, QUEEN_P, ALBERT_P, ARCH_P, DIP_Z, DIP_X, DUKE_P, MAN5_A, MAN5_B, man5U, MAN9_A, MAN9_B, man9U, bowK, coachX,
  T_TOURISTS, T_PARADE, T_GLASS, T_CROWD, T_SHOVES, T_THRONE, T_DUKE, T_EARLY, T_BIRTHDAY, T_ROBES, T_MANDARIN, T_SEE, T_BIG,
  T_THIRTY, T_COACHES, T_TRUMPETS, T_QUEEN, T_FOUNTAIN, T_ZERO, T_PRAYER, T_CHOIR, T_BURSTS, T_MIDDLE, T_PUSHES, T_BOWS,
  T_NOONE, T_WISH, T_ARCH, T_OFF, T_CHEER, T_HESING, T_JUNK, T_THAMES, T_CHINA, T_NO, T_ONE, T_BOAT,
} from "./story";

const QUEEN: Outfit = { jacket: "#e9b3c0", pants: "#e9b3c0", boots: "#5a3a2a", hat: "crown", hatCol: "#e2c25e", hair: "#4a3020", locks: "#4a3020", lockLen: 0.3, dress: "#e9b3c0", skin: SKINS[1] };
const ALBERT: Outfit = { jacket: "#b8323a", pants: "#2a2a40", boots: "#1e1a1e", hat: "hair", hair: "#4a3020", moustache: "#4a3020", epaulettes: "#e2c25e", sash: "#3a5fb0", buttons: "#e2c25e", skin: SKINS[1] };
const DUKE: Outfit = { jacket: "#b8323a", pants: "#e8e4da", boots: "#1e1a1e", hat: "hair", hair: "#eceae4", epaulettes: "#e2c25e", sash: "#3a5fb0", buttons: "#e2c25e", brow: 1.4, skin: SKINS[0] };
const MANDARIN: Outfit = { jacket: "#2c4a8a", pants: "#2c4a8a", boots: "#1e1a1e", robe: "#2c4a8a", collar: "#d8a43a", hat: "cap", cap: "#2a2230", moustache: "#2a1e18", skin: SKINS[2] };
const ARCH: Outfit = { jacket: "#f4f0e6", pants: "#2a2230", boots: "#1e1a1e", robe: "#f4f0e6", cloak: "#2a2230", hat: "hair", hair: "#d6d2ca", skin: SKINS[0] };
const OFFICER: Outfit = { jacket: "#2a2a34", pants: "#2a2a34", boots: "#1e1a1e", hat: "hair", hair: "#6a4a2a", moustache: "#6a4a2a", collar: "#e2c25e", buttons: "#e2c25e", skin: SKINS[3] };
const DIPS = [0, 1, 2, 3, 4].map((v): Outfit => ({
  jacket: ["#2a3a5a", "#4a2a3a", "#2e4a3a", "#3a3a40", "#5a3a2a"][v], pants: "#e8e4da", boots: "#1e1a1e", hat: "bicorne_fa", hatCol: "#1e1a1e", cockade: null,
  collar: "#e2c25e", sash: ["#c9a24a", "#e8e4da", "#a8323a", "#3a5fb0", "#5a8a4a"][v], moustache: v % 2 ? "#3a2a20" : undefined, skin: SKINS[v % 4],
}));
const TRUMP: Outfit = { jacket: "#b8323a", pants: "#2a2a40", boots: "#1e1a1e", hat: "cap", cap: "#1e1a1e", buttons: "#e2c25e", skin: SKINS[1] };
const CHOIR = [0, 1, 2, 3].map((v): Outfit => ({ jacket: "#f4f0e6", pants: "#2a2230", boots: "#1e1a1e", robe: "#f4f0e6", hat: "hair", hair: ["#6a4a2a", "#2a1e18", "#9a7a4a", "#4a3020"][v], skin: SKINS[v % 4] }));
const FOLK = [0, 1, 2, 3, 4, 5, 6, 7].map(townsfolk);

// ---------------- drawings ----------------
/** a state coach (480 x 300) facing right: two horses in front, the coachman up top, red-and-gold body, big wheels */
const drawCoach = (p: Pen, ph: number) => {
  const legs = (x: number, y: number) => {
    for (const [dx, s] of [[-8, 1], [52, -1]] as const) {
      const a = Math.sin(ph * Math.PI * 2) * 0.35 * s;
      p.line([[x + dx, y], [x + dx + 30 * Math.sin(a), y + 60]], "#4a3020", 9, true);
    }
  };
  for (const [hx, col] of [[340, "#6a4a32"], [380, "#8a6040"]] as const) {
    legs(hx - 30, 168); legs(hx - 20, 172);
    p.ell(hx, 160, 58, 28, col, 6);
    p.poly([[hx + 40, 150], [hx + 78, 100], [hx + 96, 108], [hx + 66, 160]], col, 6);
    p.ell(hx + 92, 104, 18, 12, col, 5);
  }
  p.line([[230, 170], [300, 160]], "#3a2420", 6, true);
  p.poly([[60, 70], [250, 70], [262, 120], [240, 200], [70, 200], [48, 120]], "#7a2030", 7);
  p.poly([[60, 70], [250, 70], [246, 84], [64, 84]], "#d8b04a", 5);
  p.poly([[120, 96], [190, 96], [190, 150], [120, 150]], "#3e4e66", 6);
  p.poly([[60, 186], [250, 186], [250, 200], [60, 200]], "#d8b04a", 5);
  p.ell(268, 66, 20, 20, "#b8323a", 5); p.poly([[250, 82], [288, 82], [282, 120], [256, 120]], "#b8323a", 5);
  for (const [wx, r] of [[90, 46], [230, 36]] as const) {
    p.ell(wx, 240, r, r, "#c9a24a", 7); p.ell(wx, 240, r * 0.25, r * 0.25, "#7a2030", 4);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + ph * 2; p.line([[wx, 240], [wx + r * 0.85 * Math.cos(a), 240 + r * 0.85 * Math.sin(a)]], "#7a2030", 4, false); }
  }
};
/** a herald's trumpet (260 x 120) with a hanging red banner */
const drawTrumpet = (p: Pen) => {
  p.poly([[20, 50], [180, 50], [180, 62], [20, 62]], "#d8b04a", 5);
  p.poly([[180, 56], [240, 22], [240, 92]], "#e2c25e", 6);
  p.poly([[70, 62], [150, 62], [150, 112], [110, 98], [70, 112]], "#b8323a", 5);
};
/** a pair of music notes */
const note = (p: Pen, k: number) => fxNote(p, k, "#2a3a5a");

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = D0 + 0.04, shadow = true) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, 1));
  if (shadow) blob(out, x, y, z, 1);
};
/** someone walking along (dx, dz) at their current spot */
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dx: number, dz: number, expr: Expr, rate = 1.0, y = D0 + 0.04) => {
  const ph = q(t * rate + i * 0.37, 48), v = viewOf(cam, x, z, dx, dz);
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: v.side, mirror: v.mirror },
    { mode: "stroll", phase: ph, expr, blink: lidAt(t, i) }, { mode: "march", phase: ph, expr, blink: lidAt(t, i), stride: 0.875 * Math.max(0.3, v.fs) }, 1));
  blob(out, x, y, z, 1);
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
/** a deterministic crowd: n people in a box, all looking on; cheering (waving) from tc */
const crowd = (cam: CamInfo, t: number, out: Stage, i0: number, n: number, x0: number, x1: number, z0: number, z1: number, expr: (k: number) => Expr, wave = (_k: number) => 0, seed = 1) => {
  for (let k = 0; k < n; k++) {
    const r1 = Math.abs(Math.sin((k + 1) * 12.9898 * seed + 4.1) * 43758.5453) % 1, r2 = Math.abs(Math.sin((k + 1) * 78.233 * seed + 1.7) * 43758.5453) % 1;
    const w = wave(k);
    front(cam, t, out, i0 + k, FOLK[(k + seed) % 8], `c${(k + seed) % 8}`, x0 + (x1 - x0) * r1, z0 + (z1 - z0) * r2, expr(k), w > 0 ? { wave: w } : {});
  }
};
/** the procession along PROC_Z, its lead at x = lead: Archbishop, the mandarin beside him, the officer, then the Queen and Albert */
const procession = (cam: CamInfo, t: number, out: Stage, lead: number, ex: { arch: Expr; man: Expr; queen: Expr }, withMan = true) => {
  walker(cam, t, out, 5, ARCH, "arch", lead, PROC_Z - 0.35, 1, 0, ex.arch, 0.8);
  if (withMan) walker(cam, t, out, 4, MANDARIN, "man", lead - 0.2, PROC_Z + 0.55, 1, 0, ex.man, 0.8);
  walker(cam, t, out, 6, OFFICER, "officer", lead - 1.2, PROC_Z, 1, 0, "neutral", 0.8);
  walker(cam, t, out, 1, QUEEN, "queen", lead - 2.3, PROC_Z - 0.35, 1, 0, ex.queen, 0.8);
  walker(cam, t, out, 2, ALBERT, "albert", lead - 2.4, PROC_Z + 0.5, 1, 0, "smile", 0.8);
  for (let k = 0; k < 3; k++) walker(cam, t, out, 10 + k, DIPS[k], `dip${k}`, lead - 3.8 - k * 0.9, PROC_Z + (k % 2 ? 0.4 : -0.3), 1, 0, "neutral", 0.8);
};

// ---------------- the shots ----------------
const [DX, DZ] = DAIS, [RX, RZ] = ROAD, [JX, JZ] = JUNK;
const QY = DAIS_Y + 0.04;
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  if (id === 1) { // the hook: the procession passes the fountain, the mandarin beside the Archbishop
    const lead = procX(t, 0, -8.0);
    procession(cam, t, out, lead, { arch: "smile_closed", man: at(t, T_PARADE) ? "grin" : "smile", queen: at(t, T_TOURISTS) ? "smile" : "smile_closed" });
    crowd(cam, t, out, 30, 12, -12, -1, -0.6, 1.2, (k) => (at(t, T_PARADE) ? (k % 3 ? "laugh" : "shock") : "smile"), (k) => (k % 2 ? 0.6 : 0), 1);
    burst(out, t, T_PARADE - 0.05, lead - 0.2, D0 + 2.3, PROC_Z + 0.6, 1.3);
    return;
  }
  if (id === 2) { // Hyde Park: the palace of glass and the crowds walking to it
    for (let k = 0; k < 8; k++) {
      const dir = k % 2 ? -1 : 1, x = CP_X + 31 + (k - 3.5) * 1.9 + dir * (t - 8) * 1.0, z = CP_Z + 36 + (k % 3) * 1.6;
      walker(cam, t, out, 40 + k, FOLK[k], `f${k}`, x, z, dir, 0, at(t, T_GLASS) ? "laugh" : "smile", 0.9);
    }
    for (let k = 0; k < 3; k++) front(cam, t, out, 50 + k, FOLK[(k + 3) % 8], `s${k}`, CP_X + 27.5 + k * 1.1, CP_Z + 41 - k * 0.4, at(t, T_GLASS) ? "laugh" : "grin");
    return;
  }
  if (id === 3) { // the crowd floods in and shoves the front rail aside
    for (let k = 0; k < 14; k++) {
      const row = Math.floor(k / 5), x = -4.6 + (k % 5) * 2.2 + (row % 2) * 1.1, stop = RAIL_Z + 0.7 + row * 1.0 - (at(t, T_SHOVES) ? 1.2 * smooth((t - T_SHOVES) / 0.6) : 0);
      const z = Math.max(stop, -2.0 + row * 1.2 - 1.6 * (t - 11.9));
      const moving = z > stop + 0.01;
      if (moving) walker(cam, t, out, 30 + k, FOLK[k % 8], `c${k % 8}`, x, z, 0, -1, "grin", 1.0);
      else front(cam, t, out, 30 + k, FOLK[k % 8], `c${k % 8}`, x, z, at(t, T_SHOVES) ? (k % 2 ? "shock" : "laugh") : "grin");
    }
    burst(out, t, T_SHOVES - 0.05, DX + 1.5, D0 + 1.0, RAIL_Z, 1.6);
    void T_CROWD; void T_THRONE;
    return;
  }
  if (id === 4) { // the Duke of Wellington arrives early, cheered on his birthday
    front(cam, t, out, 3, DUKE, "duke", DUKE_P[0], DUKE_P[1], at(t, T_BIRTHDAY) ? "laugh" : at(t, T_EARLY) ? "grin" : "smile", at(t, T_BIRTHDAY) ? { wave: 0.7 } : {});
    crowd(cam, t, out, 30, 7, DUKE_P[0] - 3.5, DUKE_P[0] + 3.5, DUKE_P[1] - 3.2, DUKE_P[1] - 1.4, (k) => (at(t, T_DUKE) ? (k % 2 ? "laugh" : "grin") : "smile"), (k) => (at(t, T_BIRTHDAY) && k % 2 === 0 ? 0.8 : 0), 3);
    burst(out, t, T_BIRTHDAY - 0.05, DUKE_P[0], D0 + 2.4, DUKE_P[1] + 0.2, 1.4);
    return;
  }
  if (id === 5) { // the mandarin walks up to the Duke; everyone decides he must be someone big
    const u = man5U(t), x = MAN5_A[0] + (MAN5_B[0] - MAN5_A[0]) * u, z = MAN5_A[1] + (MAN5_B[1] - MAN5_A[1]) * u;
    if (u > 0.02 && u < 0.98) walker(cam, t, out, 4, MANDARIN, "man", x, z, MAN5_B[0] - MAN5_A[0], MAN5_B[1] - MAN5_A[1], "smile", 0.9);
    else front(cam, t, out, 4, MANDARIN, "man", x, z, at(t, T_BIG) ? "grin" : "smile", at(t, T_BIG) ? { wave: 0.5 } : {});
    front(cam, t, out, 3, DUKE, "duke", DUKE_P[0], DUKE_P[1], at(t, T_SEE) ? "shock" : at(t, T_MANDARIN) ? "smile" : "smile_closed");
    crowd(cam, t, out, 30, 6, DUKE_P[0] - 2.5, DUKE_P[0] + 5.5, DUKE_P[1] - 3.0, DUKE_P[1] - 1.6, (k) => (at(t, T_SEE) ? (k % 2 ? "shock" : "relief_open") : "smile"), () => 0, 5);
    burst(out, t, T_BIG - 0.05, MAN5_B[0], D0 + 2.3, MAN5_B[1] + 0.2, 1.2);
    void T_ROBES;
    return;
  }
  if (id === 6) { // the palace road: the state coaches roll out; people wave from the lawn
    for (let k = 0; k < 9; k++) {
      const x = coachX(k, t);
      if (x < RX - 30 || x > RX + 30) continue;
      const ph = q(((t * 1.6 + k * 0.3) % 1), 8);
      card(out, `coach${ph}`, 480, 300, (pn) => drawCoach(pn, ph), x, D0 + 1.6, RZ - 0.5, 5.2, 3.25);
      blob(out, x, D0 + 0.03, RZ - 0.5, 2.2);
    }
    crowd(cam, t, out, 30, 5, RX - 4, RX + 6, RZ + 4.6, RZ + 5.4, (k) => (at(t, T_COACHES) ? (k % 2 ? "laugh" : "grin") : "smile"), (k) => (k % 2 ? 0.7 : 0), 2);
    void T_THIRTY;
    return;
  }
  if (id === 7) { // trumpets; the Queen and Albert at the dais by the fountain
    front(cam, t, out, 1, QUEEN, "queen", QUEEN_P[0], QUEEN_P[1], at(t, T_FOUNTAIN) ? "grin" : at(t, T_QUEEN) ? "smile" : "smile_closed", {}, QY);
    front(cam, t, out, 2, ALBERT, "albert", ALBERT_P[0], ALBERT_P[1], at(t, T_QUEEN) ? "smile" : "neutral", {}, QY);
    for (let k = 0; k < 2; k++) {
      const x = DX - 3.4 + k * 1.0, z = DZ + 1.4 + k * 0.4;
      front(cam, t, out, 20 + k, TRUMP, `trump`, x, z, "whistle", {}, QY);
      const g = grow(t, T_TRUMPETS - 0.6, 0.4);
      card(out, "trumpet", 260, 120, drawTrumpet, x + 0.45, QY + 1.58, z + 0.35, 0.9 * g, 0.42 * g);
    }
    crowd(cam, t, out, 30, 5, DX + 4.5, DX + 8, DZ + 4.5, DZ + 6.0, (k) => (at(t, T_QUEEN) ? (k % 2 ? "laugh" : "grin") : "smile"), (k) => (at(t, T_QUEEN) && k % 3 === 0 ? 0.6 : 0), 4);
    burst(out, t, T_TRUMPETS - 0.05, DX - 2.4, QY + 1.8, DZ + 2.2, 1.3);
    burst(out, t, T_QUEEN - 0.05, QUEEN_P[0], QY + 2.2, QUEEN_P[1] + 0.2, 1.2);
    return;
  }
  if (id === 8) { // zero: the Archbishop prays, the choir bursts into the chorus
    front(cam, t, out, 5, ARCH, "arch", ARCH_P[0], ARCH_P[1], at(t, T_CHOIR) ? "smile_closed" : "neutral", { headTilt: at(t, T_PRAYER) ? 0.15 : 0 });
    front(cam, t, out, 1, QUEEN, "queen", QUEEN_P[0], QUEEN_P[1], "smile_closed", {}, QY);
    front(cam, t, out, 2, ALBERT, "albert", ALBERT_P[0], ALBERT_P[1], "neutral", {}, QY);
    for (let k = 0; k < 8; k++) {
      const row = Math.floor(k / 4), x = -9.0 + (k % 4) * 1.1 + row * 0.5, z = -12.9 - row, y = D0 + 0.4 * (row + 1) + 0.04;
      front(cam, t, out, 60 + k, CHOIR[k % 4], `choir${k % 4}`, x, z, at(t, T_BURSTS) ? "laugh" : "smile_closed", {}, y);
    }
    if (at(t, T_BURSTS)) for (let k = 0; k < 4; k++) {
      const u = (t - T_BURSTS + k * 0.35) % 1.4, g = smooth(u / 0.3) * (1 - smooth((u - 1.0) / 0.4));
      card(out, `note${k % 2}`, 220, 240, (pn) => note(pn, k % 2), -8.8 + k * 1.1, D0 + 3.0 + 1.2 * u, -12.5, 0.5 * g, 0.55 * g);
    }
    burst(out, t, T_ZERO - 0.05, ARCH_P[0], D0 + 2.4, ARCH_P[1] + 0.3, 1.4);
    return;
  }
  if (id === 9) {
    if (f < F_BOW) { // the mandarin pushes through the diplomats' line toward the dais
      DIP_X.forEach((x, k) => front(cam, t, out, 10 + k, DIPS[k], `dip${k}`, x + (k === 1 && at(t, T_PUSHES) ? -0.25 : k === 2 && at(t, T_PUSHES) ? 0.25 : 0), DIP_Z, at(t, T_PUSHES) ? "shock" : "neutral"));
      const u = man9U(t), x = MAN9_A[0] + (MAN9_B[0] - MAN9_A[0]) * u, z = MAN9_A[1] + (MAN9_B[1] - MAN9_A[1]) * u;
      if (u > 0.01) walker(cam, t, out, 4, MANDARIN, "man", x, z, MAN9_B[0] - MAN9_A[0], MAN9_B[1] - MAN9_A[1], "grin", 1.0);
      else front(cam, t, out, 4, MANDARIN, "man", x, z, at(t, T_MIDDLE) ? "nervous" : "smile");
      front(cam, t, out, 1, QUEEN, "queen", QUEEN_P[0], QUEEN_P[1], "smile_closed", {}, QY);
      return;
    }
    // the bow before the Queen
    front(cam, t, out, 1, QUEEN, "queen", QUEEN_P[0], QUEEN_P[1], at(t, T_BOWS + 0.5) ? "relief_open" : "shock", {}, QY);
    front(cam, t, out, 2, ALBERT, "albert", ALBERT_P[0], ALBERT_P[1], "dazed", {}, QY);
    const k = q(bowK(t), 12), p = person(cam, who(4, MANDARIN, "man"), MAN9_B[0], D0 + 0.04, MAN9_B[1], { side: true, mirror: true }, {}, { mode: "push", pose: k, expr: "smile_closed", blink: lidAt(t, 4) }, 1);
    p.roll = 0.3 * k;
    out.places.push(p); blob(out, MAN9_B[0], D0 + 0.04, MAN9_B[1], 1);
    return;
  }
  if (id === 10) { // at the Queen's wish he joins the line next to the Archbishop
    front(cam, t, out, 1, QUEEN, "queen", QUEEN_P[0], QUEEN_P[1], at(t, T_WISH) ? "smile" : "dazed", at(t, T_WISH) ? { wave: 0.6 } : {}, QY);
    front(cam, t, out, 2, ALBERT, "albert", ALBERT_P[0], ALBERT_P[1], at(t, T_WISH) ? "smile" : "neutral", {}, QY);
    front(cam, t, out, 5, ARCH, "arch", ARCH_P[0], ARCH_P[1], at(t, T_ARCH) ? "nervous" : "neutral");
    front(cam, t, out, 6, OFFICER, "officer", ARCH_P[0] - 1.1, ARCH_P[1] + 0.2, at(t, T_NOONE) ? "dazed" : "neutral");
    const u = smooth((t - T_WISH - 0.2) / 1.6), x = MAN9_B[0] + (ARCH_P[0] + 1.0 - MAN9_B[0]) * u, z = MAN9_B[1] + (ARCH_P[1] + 0.15 - MAN9_B[1]) * u;
    if (u > 0.02 && u < 0.98) walker(cam, t, out, 4, MANDARIN, "man", x, z, -1, 0.1, "grin", 0.9);
    else front(cam, t, out, 4, MANDARIN, "man", x, z, at(t, T_ARCH) ? "laugh" : "smile");
    burst(out, t, T_ARCH - 0.05, ARCH_P[0] + 0.5, D0 + 2.3, ARCH_P[1] + 0.3, 1.2);
    return;
  }
  if (id === 11) { // high and wide: the procession marches, thousands cheer
    procession(cam, t, out, procX(t, T_OFF - 2.0, -3.4), { arch: "smile_closed", man: "laugh", queen: "smile" });
    crowd(cam, t, out, 30, 14, -9, 9, -0.4, 1.3, (k) => (at(t, T_CHEER) ? "laugh" : k % 2 ? "grin" : "smile"), (k) => (k % 2 ? 0.8 : at(t, T_CHEER) ? 0.6 : 0), 6);
    crowd(cam, t, out, 50, 8, -9, 9, 5.4, 6.6, (k) => (at(t, T_CHEER) ? "laugh" : "grin"), (k) => (k % 2 ? 0 : 0.7), 7);
    burst(out, t, T_CHEER - 0.05, procX(t, T_OFF - 2.0, -3.4) - 0.2, D0 + 2.5, PROC_Z + 0.5, 1.6);
    return;
  }
  if (id === 12) { // the Thames: the junk at the quay, Hesing on deck, visitors on the gangway and quay
    front(cam, t, out, 4, MANDARIN, "man", JX - 5.0, JZ - 1.6, at(t, T_HESING) ? "grin" : "smile", at(t, T_HESING) ? { wave: 0.7 } : {}, D0 + 0.64);
    walker(cam, t, out, 40, FOLK[2], "c2", JX - 4.0, QUAY_Z + 1.4 + 0.35 * (t - 52.7), 0, 1, "smile", 0.8, D0 + 0.04 + 0.6 * Math.min(1, (1.4 + 0.35 * (t - 52.7)) / 6));
    for (let k = 0; k < 4; k++) front(cam, t, out, 41 + k, FOLK[(k + 3) % 8], `c${(k + 3) % 8}`, JX - 15 + k * 1.6, QUAY_Z - 1.6 - (k % 2) * 0.8, at(t, T_JUNK) ? (k % 2 ? "laugh" : "grin") : "smile", k === 1 && at(t, T_THAMES) ? { wave: 0.6 } : {});
    for (let k = 0; k < 2; k++) front(cam, t, out, 46 + k, FOLK[(k + 6) % 8], `c${(k + 6) % 8}`, JX + 1.5 + k * 1.3, JZ - 1.0 + k * 0.6, "smile", {}, D0 + 0.64);
    burst(out, t, T_HESING - 0.05, JX - 5.0, D0 + 3.0, JZ - 1.4, 1.4);
    return;
  }
  if (id === 13) { // the diplomats' line: no guest from China, only him
    DIP_X.forEach((x, k) => {
      if (k === 2) front(cam, t, out, 4, MANDARIN, "man", x, DIP_Z, at(t, T_NO) ? "smile_closed" : "smile");
      else front(cam, t, out, 10 + k, DIPS[k], `dip${k}`, x, DIP_Z, at(t, T_NO) ? (k % 2 ? "dazed" : "nervous") : "neutral");
    });
    void T_CHINA;
    return;
  }
  // id 14 (golden): sunset at the quay: Hesing steps off the boat, tourists wave
  const u = smooth((t - 61.4) / 2.6), gz = JZ - 3 - (JZ - 3 - QUAY_Z) * u - 0.6 * u;
  walker(cam, t, out, 4, MANDARIN, "man", JX - 4.0, gz, 0, -1, at(t, T_BOAT) ? "laugh" : "grin", 0.8, D0 + 0.04 + 0.6 * (1 - u));
  for (let k = 0; k < 4; k++) front(cam, t, out, 41 + k, FOLK[(k + 1) % 8], `c${(k + 1) % 8}`, JX - 9.0 + k * 1.2, QUAY_Z - 1.2 - (k % 2) * 0.7, at(t, T_BOAT) ? "laugh" : "smile", at(t, T_ONE) && k % 2 === 0 ? { wave: 0.7 } : {});
  burst(out, t, T_BOAT - 0.05, JX - 4.0, D0 + 2.3, QUAY_Z - 0.4, 1.3);
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
