// The cast and hand-drawn props of "Four Men Robbed the Bank of England With a Pen" (London, 1873): Austin Bidwell
// (green coat, top hat), his brother George (brown coat, top hat), George Macdonnell (grey coat), Edwin Noyes (tan coat,
// cap), the bank's clerks in black, a postman, the bank's messenger, the merchant firm's partner, constables in navy
// and a guard at Havana. The drawn props: the bill of exchange (signed, its date box filled, empty or ringed in red),
// the red cross of a fake, an account book, money bags, gold bars, letters, a question mark and the firm's sign.
// Every prop is an unlit ink-outlined drawing; cards that arrive mid-shot grow in slowly (never pop) or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, townsfolk, fxBurst } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  D0, SHOTS, BANK_Z, SOUTH_Z, BANK2_X, FIRM_X, HALL, CTR_Z, CTR_H, ROOM, CELL, AT_CTR, CLERK, GEO_R, MAC_R, PARTNER, EDIN, NY, QUAY,
  smooth, hookPos, postX, messX, noyesX, bagsAt, F_PAPER, F_FIRM2, F_MAC2,
  T_TOOK, T_LOST, T_MISSING, T_DATE, T_CHARMER, T_AUSTIN, T_OPENED, T_WARREN, T_BILLS, T_FAMOUS, T_TRUSTED, T_EVERY,
  T_MOVED, T_POST, T_EVERY2, T_FAKE, T_GEORGE, T_MAC, T_FORGED, T_FINEST, T_EDWIN, T_GOLD, T_NOBODY, T_SUSPECTED,
  T_TWO, T_BOTH, T_BLANK, T_SENT, T_NEVER, T_ARRESTED, T_SPOT, T_EDINBURGH, T_NEWYORK, T_HAVANA, T_LIFE,
  T_COPIED, T_SIGNATURES, T_FORGOT, T_DATE3,
} from "./story";

const AUSTIN: Outfit = { jacket: "#2f4a3a", pants: "#3a3540", boots: "#1e1a1e", hat: "tophat", buttons: "#e8c45a", moustache: "#5a3a22", skin: SKINS[1] };
const GEORGE: Outfit = { jacket: "#6a4a32", pants: "#4a4038", boots: "#2a1e18", hat: "tophat", moustache: "#3a2a1e", build: "stout", skin: SKINS[0] };
const MAC: Outfit = { jacket: "#4a5262", pants: "#3b3f52", boots: "#1e1a1e", hat: "hair", hair: "#2a1e18", skin: SKINS[2] };
const NOYES: Outfit = { jacket: "#8a6a3c", pants: "#4a4a52", boots: "#3a2a20", hat: "cap", cap: "#4f4438", moustache: "#6a4a2a", skin: SKINS[0] };
const CLERKS = [0, 1, 2].map((v): Outfit => ({ jacket: "#2a2a30", pants: "#2e2a34", boots: "#1e1a1e", hat: "hair", hair: ["#6a4a2a", "#2a1e18", "#9a7a4a"][v], buttons: "#d8d4ca", skin: SKINS[(v + 1) % 4], moustache: v === 1 ? "#2a1e18" : undefined }));
const POST: Outfit = { jacket: "#a8322e", pants: "#2e3448", boots: "#1e1a1e", hat: "cap", cap: "#2e3448", buttons: "#e8c45a", skin: SKINS[2] };
const MESS: Outfit = { jacket: "#7a3a2a", pants: "#3b3f52", boots: "#1e1a1e", hat: "tophat", buttons: "#e8c45a", skin: SKINS[3] };
const PARTNER_O: Outfit = { jacket: "#3a3a48", pants: "#4a4a52", boots: "#1e1a1e", hat: "tophat", moustache: "#d8d2c4", build: "stout", skin: SKINS[0] };
const COPS = [0, 1].map((v): Outfit => ({ jacket: "#1f2a4a", pants: "#1f2a4a", boots: "#14141a", hat: "cap", cap: "#1f2a4a", buttons: "#c9ccd2", moustache: v ? "#4a3426" : undefined, skin: SKINS[v ? 1 : 0] }));
const GUARD: Outfit = { jacket: "#e8e2d0", pants: "#e8e2d0", boots: "#2a1e18", hat: "cap", cap: "#3a4a6a", buttons: "#c9a23e", moustache: "#2a1e18", skin: SKINS[3] };
const FOLK = [0, 1, 2, 3, 4, 5].map(townsfolk);
const INKC = "#241726", RED = "#d6453a", GOLD = "#e8b83a";

// ---------------- drawings ----------------
/** a bill of exchange (360 x 220): paper, border, the amount, writing lines, the signature (drawn up to `sig`), the date
 * box top right: "filled" (scribbled), "empty", "ring" (empty and ringed in red) or "fake" (a red cross over it all) */
const drawBill = (p: Pen, date: "filled" | "empty" | "ring" | "fake", sig = 1) => {
  const g = p.g;
  p.poly([[14, 14], [346, 14], [346, 206], [14, 206]], "#f4ecd4", 7);
  g.strokeStyle = "#b79a62"; g.lineWidth = 3; g.strokeRect(30, 30, 300, 160);
  g.font = "bold 40px Georgia, serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#3a2a22";
  g.fillText("£1000", 46, 64);
  for (const [y, w] of [[104, 230], [126, 190], [148, 210]] as const) p.line([[48, y], [48 + w, y]], "#8a7a62", 3, false);
  if (sig > 0) { // a looping signature, written left to right
    const pts: [number, number][] = [];
    for (let i = 0; i <= Math.round(40 * sig); i++) { const u = i / 40, x = 170 + u * 150; pts.push([x, 176 - 10 * Math.sin(u * 19) - 6 * Math.sin(u * 7 + 1)]); }
    if (pts.length > 1) p.line(pts, "#1e2a5a", 4, false);
  }
  if (date === "filled") { g.strokeStyle = "#8a7a62"; g.lineWidth = 3; g.strokeRect(244, 40, 82, 40); p.line([[252, 66], [268, 54], [284, 66], [300, 52], [316, 62]], "#1e2a5a", 4, false); }
  else { g.strokeStyle = "#8a7a62"; g.lineWidth = 3; g.setLineDash([8, 6]); g.strokeRect(244, 40, 82, 40); g.setLineDash([]); }
  if (date === "ring") { g.lineWidth = 9; g.strokeStyle = INKC; g.beginPath(); g.ellipse(285, 60, 60, 36, 0, 0, 7); g.stroke(); g.lineWidth = 5; g.strokeStyle = RED; g.stroke(); }
  if (date === "fake") {
    g.lineCap = "round";
    for (const [w, c] of [[30, INKC], [18, RED]] as const) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(60, 40); g.lineTo(300, 180); g.moveTo(300, 40); g.lineTo(60, 180); g.stroke(); }
  }
};
/** a money bag (200 x 220) with a pound sign */
const drawBag = (p: Pen) => {
  p.poly([[70, 60], [130, 60], [176, 120], [170, 196], [30, 196], [24, 120]], "#c9a46a", 7);
  p.poly([[78, 30], [122, 30], [114, 62], [86, 62]], "#c9a46a", 6);
  p.line([[72, 62], [128, 62]], "#7a5a32", 8);
  const g = p.g; g.font = "bold 70px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#5a3a1a"; g.fillText("£", 100, 140);
};
/** a stack of gold bars (240 x 180) */
const drawGold = (p: Pen) => {
  const bar = (x: number, y: number) => { p.poly([[x, y + 40], [x + 20, y], [x + 90, y], [x + 110, y + 40]], GOLD, 6); p.line([[x + 26, y + 10], [x + 70, y + 10]], "#fff1b8", 5, false); };
  bar(14, 120); bar(118, 120); bar(66, 76); bar(30, 32); bar(102, 32);
};
/** a letter (240 x 170): an envelope with a red seal */
const drawLetter = (p: Pen) => {
  p.poly([[14, 22], [226, 22], [226, 150], [14, 150]], "#f2ead6", 7);
  p.line([[16, 24], [120, 96], [224, 24]], "#8a7a62", 5);
  p.ell(120, 96, 18, 18, "#b8342c", 4);
  for (const [y, w] of [[118, 90], [132, 70]] as const) p.line([[30, y], [30 + w, y]], "#8a7a62", 3, false);
};
/** an account book (260 x 200) open on a page with a signature line */
const drawLedger = (p: Pen) => {
  p.poly([[14, 30], [130, 18], [130, 186], [14, 196]], "#f4ecd4", 7);
  p.poly([[130, 18], [246, 30], [246, 196], [130, 186]], "#f0e6cc", 7);
  for (let k = 0; k < 6; k++) { p.line([[28, 52 + k * 22], [116, 46 + k * 22]], "#a89a80", 3, false); p.line([[144, 46 + k * 22], [232, 52 + k * 22]], "#a89a80", 3, false); }
  const pts: [number, number][] = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([148 + u * 84, 168 - 8 * Math.sin(u * 16)]); }
  p.line(pts, "#1e2a5a", 4, false);
};
/** a big question mark (160 x 220) */
const drawQ = (p: Pen) => {
  const g = p.g; g.font = "bold 200px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 14; g.strokeStyle = INKC; g.strokeText("?", 80, 116); g.fillStyle = "#f0b83a"; g.fillText("?", 80, 116);
};
/** the merchant firm's hanging sign (260 x 200): a board with a quill and a coin */
const drawSign = (p: Pen) => {
  p.line([[40, 14], [60, 60]], "#3a3036", 5); p.line([[220, 14], [200, 60]], "#3a3036", 5);
  p.poly([[20, 60], [240, 60], [240, 186], [20, 186]], "#2f4a6a", 8);
  p.ell(92, 124, 34, 34, GOLD, 6);
  p.poly([[150, 170], [214, 78], [224, 88], [160, 176]], "#f2ead6", 5);
};

/** the hall's wall clock (220 x 220) */
const drawClock = (p: Pen) => {
  p.ell(110, 110, 96, 96, "#c49a48", 8); p.ell(110, 110, 78, 78, "#f6f0e0", 5);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; p.line([[110 + 64 * Math.sin(a), 110 - 64 * Math.cos(a)], [110 + 72 * Math.sin(a), 110 - 72 * Math.cos(a)]], INKC, 5, false); }
  p.line([[110, 110], [110, 52]], INKC, 7, false); p.line([[110, 110], [150, 130]], INKC, 7, false); p.dot(110, 110, 8);
};
/** a framed picture (240 x 190): green hills under a sky */
const drawPicture = (p: Pen) => {
  p.poly([[12, 12], [228, 12], [228, 178], [12, 178]], "#8a5a2a", 7);
  p.poly([[34, 34], [206, 34], [206, 156], [34, 156]], "#9fc4e8", 4);
  p.poly([[34, 156], [34, 112], [92, 88], [150, 118], [206, 96], [206, 156]], "#6e9a4a", 4);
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
/** a bill card: w metres wide */
const bill = (out: Stage, date: "filled" | "empty" | "ring" | "fake", x: number, y: number, z: number, w: number, sig = 1) => {
  const sq = q(sig, 10);
  card(out, `bill_${date}_${sq}`, 360, 220, (pn) => drawBill(pn, date, sq), x, y, z, w, w * (220 / 360));
};
/** a glow burst from t0 (0.5 s) that shrinks away */
const burst = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number) => {
  const u = (t - t0 + 1e-6) / 0.5;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15), k = smooth(u / 0.15) * (1 - smooth((u - 0.55) / 0.45));
  card(out, `burst${uq}`, 500, 500, (pn) => fxBurst(pn, uq), x, y, z, s * k, s * k, true);
};
const at = (t: number, t0: number) => t >= t0 - 0.07;
/** people strolling along the street in the background (z fixed), entering from far away so they never pop */
const strollers = (cam: CamInfo, t: number, out: Stage, z: number, x0: number) => {
  for (let k = 0; k < 4; k++) {
    const dir = k % 2 ? -1 : 1, x = x0 + (k - 1.5) * 7 + dir * (t * 1.1 + k * 1.3);
    walker(cam, t, out, 40 + k, FOLK[k + 1], `f${k + 1}`, x, z + (k % 2) * 1.2, dir, 0, "smile", 0.9);
  }
};

// ---------------- the shots ----------------
const [HX, HZ] = HALL, [RX, RZ] = ROOM, [CX, CZ] = CELL;
const CTR_TOP = D0 + CTR_H;
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  if (id === 1) { // the hook: the four come down the bank's steps with their bags; the bill with no date
    const outfits = [GEORGE, AUSTIN, MAC, NOYES], keys = ["george", "austin", "mac", "noyes"];
    outfits.forEach((o, k) => {
      const [x, z] = hookPos(k, t);
      walker(cam, t, out, 1 + k, o, keys[k], x, z, 0, 1, at(t, T_LOST) ? (k % 2 ? "shock" : "nervous") : at(t, T_TOOK) ? "laugh" : "grin", 0.8);
      card(out, "bag", 200, 220, drawBag, x + 0.5, D0 + 0.62, z + 0.2, 0.5, 0.55);
    });
    const gb = grow(t, T_MISSING - 0.3, 0.5);
    bill(out, "ring", 0.6, D0 + 4.4, BANK_Z + 6.0, 2.6 * gb);
    burst(out, t, T_DATE - 0.05, 1.5, D0 + 4.7, BANK_Z + 6.1, 1.6);
    return;
  }
  if (id === 2) { // Austin Bidwell, the charmer, in front of the bank
    front(cam, t, out, 2, AUSTIN, "austin", 0.3, BANK_Z + 5.6, at(t, T_CHARMER) ? "grin" : "smile_closed", at(t, T_AUSTIN) ? { wave: 0.6 } : {});
    strollers(cam, t, out, BANK_Z + 2.4, 0);
    return;
  }
  if (id === 3) {
    const [ax, az] = AT_CTR, [kx, kz] = CLERK;
    card(out, "clock", 220, 220, drawClock, HX - 1.6, D0 + 3.5, HZ - 7.5, 0.9, 0.9);
    if (f < F_PAPER) { // the account opened at the counter under the name Warren
      front(cam, t, out, 2, AUSTIN, "austin", ax, az, at(t, T_WARREN) ? "grin" : "smile", at(t, T_OPENED) ? { wave: 0.4 } : {});
      front(cam, t, out, 10, CLERKS[0], "c0", kx, kz, at(t, T_WARREN) ? "smile" : "smile_closed");
      const gl = grow(t, T_OPENED + 0.2, 0.5);
      card(out, "ledger", 260, 200, drawLedger, HX + 0.5, CTR_TOP + 0.32, HZ + CTR_Z - 0.35, 0.72 * gl, 0.55 * gl);
      return;
    }
    // close on the clerk: real bills, paid early, trusted more every time
    front(cam, t, out, 2, AUSTIN, "austin", ax - 1.1, az, at(t, T_EVERY) ? "laugh" : "grin");
    front(cam, t, out, 10, CLERKS[0], "c0", kx, kz, at(t, T_EVERY) ? "laugh" : at(t, T_TRUSTED) ? "grin" : "smile");
    bill(out, "filled", kx + 0.75, D0 + 1.45, kz + 0.8, 0.7);
    const g1 = grow(t, T_FAMOUS - 0.2), g2 = grow(t, T_TRUSTED - 0.2), g3 = grow(t, T_EVERY - 0.2);
    card(out, "bag", 200, 220, drawBag, kx + 1.15, CTR_TOP + 0.24 * g1, HZ + CTR_Z - 0.4, 0.42 * g1, 0.46 * g1);
    card(out, "bag", 200, 220, drawBag, kx + 1.55, CTR_TOP + 0.24 * g2, HZ + CTR_Z - 0.45, 0.42 * g2, 0.46 * g2);
    card(out, "bag", 200, 220, drawBag, kx + 1.95, CTR_TOP + 0.24 * g3, HZ + CTR_Z - 0.4, 0.42 * g3, 0.46 * g3);
    return;
  }
  if (id === 4) { // the postman brings the letters sent by post; every bill in them is fake
    const x = postX(t), z = BANK_Z + 4.6;
    walker(cam, t, out, 30, POST, "post", x, z, -1, 0, at(t, T_FAKE) ? "shock" : "whistle", 0.9);
    card(out, "letter", 240, 170, drawLetter, x - 0.45, D0 + 1.0, z + 0.25, 0.5, 0.36);
    strollers(cam, t, out, BANK_Z + 2.2, 2);
    const gf = grow(t, T_EVERY2 - 0.35, 0.5);
    bill(out, at(t, T_FAKE) ? "fake" : "filled", x - 2.6, D0 + 3.4, z - 0.6, 2.0 * gf);
    burst(out, t, T_FAKE - 0.05, x - 2.6, D0 + 3.4, z - 0.4, 1.8);
    void T_MOVED; void T_POST;
    return;
  }
  if (id === 5) { // the forgers' room: George and Macdonnell sign the names of the finest firms
    const [gx, gz] = GEO_R, [mx, mz] = MAC_R;
    card(out, "picture", 240, 190, drawPicture, RX + 1.3, D0 + 2.6, RZ - 3.85, 0.9, 0.72);
    front(cam, t, out, 1, GEORGE, "george", gx, gz, at(t, T_FINEST) ? "laugh" : at(t, T_GEORGE) ? "grin" : "smile_closed");
    front(cam, t, out, 3, MAC, "mac", mx, mz, at(t, T_FINEST) ? "grin" : at(t, T_MAC) ? "smile" : "neutral");
    const sig = smooth((t - T_FORGED + 0.1) / 1.4), gb = grow(t, T_FORGED - 0.5, 0.4);
    bill(out, "filled", RX + 0.1, D0 + 1.12, RZ - 0.6, 0.8 * gb, sig);
    burst(out, t, T_FINEST - 0.05, RX + 0.45, D0 + 1.4, RZ - 0.6, 0.9);
    return;
  }
  if (id === 6) { // Edwin Noyes with the gold
    front(cam, t, out, 4, NOYES, "noyes", -15, 3.2, at(t, T_GOLD) ? "laugh" : "grin", at(t, T_GOLD) ? { wave: 0.8 } : {});
    const gg = grow(t, T_GOLD - 0.45, 0.4);
    card(out, "gold", 240, 180, drawGold, -14.15, D0 + 0.42 * gg, 3.75, 1.0 * gg, 0.75 * gg);
    card(out, "bag", 200, 220, drawBag, -15.85, D0 + 0.34, 3.6, 0.6, 0.66);
    burst(out, t, T_GOLD - 0.05, -14.15, D0 + 0.6, 3.9, 1.1);
    void T_EDWIN;
    return;
  }
  if (id === 7) { // the whole hall: bag after bag paid out, nobody suspects a thing
    card(out, "clock", 220, 220, drawClock, HX - 1.6, D0 + 3.5, HZ - 7.5, 0.9, 0.9);
    [-3, 0, 3].forEach((dx, k) => front(cam, t, out, 10 + k, CLERKS[k], `c${k}`, HX + dx, HZ + CTR_Z - 1.0, at(t, T_SUSPECTED) ? "whistle" : at(t, T_NOBODY) ? "smile_closed" : "smile"));
    const n = bagsAt(t);
    for (let j = 0; j < 9; j++) {
      const t0 = 34.6 + j * 0.42, g = j < n ? 1 : grow(t, t0 + 0.42, 0.3);
      if (g <= 0) continue;
      const x = HX - 4.5 + (j % 5) * 0.55 + Math.floor(j / 5) * 3.6, s = 0.42 * g;
      card(out, "bag", 200, 220, drawBag, x, CTR_TOP + 0.24 * g, HZ + CTR_Z - 0.4, s, s * 1.1);
    }
    return;
  }
  if (id === 8) { // the clerk with two more bills: the date is blank
    const [kx, kz] = CLERK;
    card(out, "clock", 220, 220, drawClock, HX - 1.6, D0 + 3.5, HZ - 7.5, 0.9, 0.9);
    front(cam, t, out, 10, CLERKS[0], "c0", kx, kz, at(t, T_BLANK) ? "shock" : at(t, T_BOTH) ? "nervous" : "neutral");
    const d = at(t, T_BLANK) ? "ring" : "empty";
    bill(out, d, kx - 0.6, D0 + 1.22, kz + 0.75, 0.6);
    bill(out, d, kx + 0.55, D0 + 1.18, kz + 0.85, 0.6);
    const gq = grow(t, T_BLANK - 0.2, 0.4);
    card(out, "q", 160, 220, drawQ, kx + 0.8, D0 + 2.1, kz + 0.2, 0.36 * gq, 0.5 * gq);
    void T_TWO;
    return;
  }
  if (id === 9) {
    card(out, "sign", 260, 200, drawSign, FIRM_X + 2.6, D0 + 3.9, SOUTH_Z - 0.6, 1.3, 1.0);
    if (f < F_FIRM2) { // the bank's messenger takes the two bills to the firm
      const x = messX(t);
      walker(cam, t, out, 31, MESS, "mess", x, 4.0, 1, 0, "neutral", 0.9);
      card(out, "letter", 240, 170, drawLetter, x + 0.45, D0 + 1.0, 4.25, 0.5, 0.36);
      void T_SENT;
      return;
    }
    // the partner at his door: he has never seen them before
    const [px, pz] = PARTNER;
    front(cam, t, out, 32, PARTNER_O, "partner", px, pz, at(t, T_NEVER) ? "shock" : "dazed");
    front(cam, t, out, 31, MESS, "mess", px - 1.5, pz - 0.6, at(t, T_NEVER) ? "shock" : "nervous");
    bill(out, "empty", px + 0.62, D0 + 1.5, pz + 0.5, 0.62);
    const gq = grow(t, T_NEVER - 0.25, 0.4);
    card(out, "q", 160, 220, drawQ, px + 0.15, D0 + 2.75, pz - 0.2, 0.42 * gq, 0.58 * gq);
    burst(out, t, T_NEVER - 0.05, px + 0.15, D0 + 2.7, pz, 1.0);
    return;
  }
  if (id === 10) { // Noyes walks into the second bank with more money; the constables are waiting
    const x = noyesX(t), z = SOUTH_Z - 4.9, walking = t < 51.25;
    if (walking) walker(cam, t, out, 4, NOYES, "noyes", x, z, -1, 0, "whistle", 0.9);
    else front(cam, t, out, 4, NOYES, "noyes", x, z, at(t, T_ARRESTED) ? "shock" : "whistle");
    card(out, "bag", 200, 220, drawBag, x + 0.5, D0 + 0.62, z + 0.25, 0.5, 0.55);
    front(cam, t, out, 50, COPS[0], "cop0", BANK2_X + 2.6, SOUTH_Z - 4.5, at(t, T_ARRESTED) ? "stern" : "neutral", at(t, T_ARRESTED) ? { wave: 0.9 } : {});
    front(cam, t, out, 51, COPS[1], "cop1", BANK2_X + 1.5, SOUTH_Z - 4.1, at(t, T_SPOT) ? "grin" : "stern");
    burst(out, t, T_ARRESTED - 0.05, x - 0.2, D0 + 1.9, z + 0.3, 1.6);
    return;
  }
  if (id === 11) {
    if (f < F_MAC2) { // Edinburgh: George and a constable
      front(cam, t, out, 1, GEORGE, "george", EDIN[0], EDIN[1], at(t, T_EDINBURGH) ? "dazed" : "shock");
      front(cam, t, out, 50, COPS[0], "cop0", EDIN[0] + 1.15, EDIN[1] - 0.3, "stern", { wave: 0.8 });
      return;
    }
    // New York: Macdonnell and a constable
    front(cam, t, out, 3, MAC, "mac", NY[0], NY[1], at(t, T_NEWYORK) ? "dazed" : "shock");
    front(cam, t, out, 51, COPS[1], "cop1", NY[0] - 1.15, NY[1] - 0.3, "stern", { wave: 0.8 });
    return;
  }
  if (id === 12) { // Havana (golden): Austin caught on the quay
    front(cam, t, out, 2, AUSTIN, "austin", QUAY[0], QUAY[1], at(t, T_HAVANA) ? "dazed" : "shock");
    front(cam, t, out, 52, GUARD, "guard", QUAY[0] + 1.2, QUAY[1] - 0.35, "stern", { wave: 0.8 });
    return;
  }
  if (id === 13) { // all four behind bars
    const outfits = [GEORGE, AUSTIN, MAC, NOYES], keys = ["george", "austin", "mac", "noyes"], ex: Expr[] = ["pained", "dazed", "nervous", "pained"];
    outfits.forEach((o, k) => front(cam, t, out, 1 + k, o, keys[k], CX - 1.65 + k * 1.1, CZ - 0.6 - (k % 2) * 0.5, at(t, T_LIFE) ? ex[k] : "nervous"));
    return;
  }
  // id 14 (golden): the bank in the evening: the perfect signature, and the empty date
  const sig = smooth((t - T_COPIED + 0.1) / 1.6);
  bill(out, at(t, T_FORGOT) ? "ring" : "empty", 0.4, D0 + 4.3, BANK_Z + 6.0, 3.0, sig);
  const gq = grow(t, T_DATE3 - 0.3, 0.4);
  card(out, "q", 160, 220, drawQ, 2.1, D0 + 6.0, BANK_Z + 6.1, 0.8 * gq, 1.1 * gq);
  burst(out, t, T_DATE3 - 0.05, 1.8, D0 + 5.0, BANK_Z + 6.2, 1.8);
  strollers(cam, t, out, BANK_Z + 2.6, -2);
  void T_SIGNATURES; void INK; void CTR_Z; void T_ARRESTED;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
