// The cast and hand-drawn props of "A Burglar Stole Billiard Balls and Left His Thumb in the Wet Paint" (London,
// 1902): Harry Jackson (brown coat, flat cap), Detective Sergeant Charles Collins (blue-grey suit), a fingerprint
// clerk, a constable in navy, Richard Muir for the Crown (black gown, white wig), twelve jurors, the angry magistrate
// (top hat, white whiskers) and people on the street. The drawn props: thumbprints (loops and whorls of ridges), the
// print pressed into the wet sill, record cards, the sack of billiard balls, a birthday cake with one candle, a question
// mark, a green tick, four day pages, prison bars, the newspaper and a magnifying glass.
// Every prop is an unlit ink-outlined drawing; cards that arrive mid-shot grow or fade in (never pop) or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, fxBurst, fxStars } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  D0, SHOTS, N_Z, WIN, SILL_OUT, TABLE, TD, DESK, JURY_X, DOCK, COURT, AT_WIN, AT_TABLE, COLLINS_D, CLERK_D, COLLINS_W, JACK_ST, JACK_D,
  COP_D, MUIR_D, MUIR_C, MAG, COP_ST, smooth, burglarX, printAt, lineUp, leaveX,
  T_BALLS, T_THUMB, T_JAIL, T_CLIMBED, T_WINDOW, T_SMART, T_SLIPPED, T_BALLS2, T_PAINTED, T_SOFT, T_LEFT, T_THUMB2,
  T_SCOTLAND, T_ONE, T_NO, T_TRUSTED, T_COLLINS, T_PHOTO, T_CARDS, T_MATCHED, T_HARRY, T_JAIL2, T_BURGLARY,
  T_PRINTS, T_LINED, T_TWELVE, T_SMUDGE, T_NAME, T_MUIR, T_FOUR, T_COLLINS2, T_TOLD, T_LIE, T_SEVEN, T_FIRST,
  T_ANGRY, T_TIMES, T_MOCKING, T_ODD, T_RIDGES, T_WALKED, T_SMOOTH, T_THING, T_SMOOTH2,
} from "./story";

const JACKSON: Outfit = { jacket: "#6a5444", pants: "#3e3a40", boots: "#1e1a1e", hat: "cap", cap: "#3a3430", moustache: "#3a2a1e", skin: SKINS[0] };
const COLLINS: Outfit = { jacket: "#3a4a68", pants: "#33343e", boots: "#1e1a1e", hat: "hair", hair: "#4a3020", moustache: "#4a3020", buttons: "#d8d4ca", skin: SKINS[1] };
const CLERK: Outfit = { jacket: "#5a5a62", pants: "#3a3a44", boots: "#1e1a1e", hat: "hair", hair: "#9a7a4a", skin: SKINS[2] };
const COP: Outfit = { jacket: "#1f2a4a", pants: "#1f2a4a", boots: "#14141a", hat: "cap", cap: "#1f2a4a", buttons: "#c9ccd2", moustache: "#4a3426", skin: SKINS[1] };
const MUIR: Outfit = { jacket: "#1e1e26", pants: "#2a2a30", boots: "#1e1a1e", hat: "hair", hair: "#ece8de", buttons: "#f4f0e6", skin: SKINS[1] };
const MAGIS: Outfit = { jacket: "#4a3a48", pants: "#3a3a44", boots: "#1e1a1e", hat: "tophat", moustache: "#e8e4da", build: "stout", skin: SKINS[0] };
const JUROR_COATS = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#6a5a8a", "#7a5a3a", "#3a4a5a", "#8a7a4a", "#5a3a3a", "#3a6a5a", "#6a6a72"];
const JURORS = JUROR_COATS.map((c, v): Outfit => ({ jacket: c, pants: "#3b3f52", boots: "#2a2020", skin: SKINS[v % 4],
  hat: v % 3 === 0 ? "tophat" : "hair", hair: ["#2a1e18", "#6a4a2a", "#9a9488", "#4a3020"][v % 4], moustache: v % 2 ? ["#2a1e18", "#6a4a2a", "#9a9488"][v % 3] : undefined }));
const FOLK = [0, 1, 2, 3].map((v): Outfit => ({ jacket: ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f"][v], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4],
  hat: v % 2 ? "bonnet" : "tophat", dress: v % 2 ? ["#d9a441", "#5a8fc2"][v % 2] : undefined }));
const INKC = "#241726", RIDGE = "#2c2a3a", GREEN = "#3fa45a";

// ---------------- drawings ----------------
/** ridges of a thumbprint inside an oval at (cx, cy) with half sizes (rx, ry): kind 0 = loop, 1 = whorl, 2 = arch */
const ridges = (p: Pen, cx: number, cy: number, rx: number, ry: number, kind: number, col: string, w: number) => {
  const g = p.g;
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.clip();
  const n = 7;
  for (let k = 1; k <= n; k++) {
    const u = k / n;
    if (kind === 1) p.arc(cx + 4 * Math.sin(k), cy + 6, rx * u, ry * 0.85 * u, 0, 360, w, col);
    else if (kind === 0) {
      const ax = rx * 0.62 * u, ay = ry * 0.5 * u, top = cy - ry * 0.12;
      p.arc(cx, top, ax, ay, 180, 360, w, col);
      p.stroke([[cx - ax, top], [cx - ax - rx * 0.12, top + ry * 0.5], [cx - ax - rx * 0.45, cy + ry]], w, col);
      p.stroke([[cx + ax, top], [cx + ax - rx * 0.05, top + ry * 0.55], [cx + ax - rx * 0.3, cy + ry]], w, col);
    } else p.arc(cx, cy + ry * 1.2, rx * 1.6, ry * (0.9 + 1.4 * u) - ry * 0.2, 200, 340, w, col);
  }
  if (kind !== 1) for (let k = 0; k < 3; k++) p.arc(cx, cy + ry * 1.5, rx * 1.5, ry * (2.15 + 0.3 * k), 200, 340, w, col);
  g.restore();
};
/** a big thumbprint (300 x 360) on its own: ink ridges in an oval with a soft paper halo */
const drawPrint = (p: Pen, kind: number, col = RIDGE) => {
  p.ell(150, 180, 128, 160, "#f6f1e4", 7);
  ridges(p, 150, 180, 112, 144, kind, col, 6);
};
/** the print pressed into the wet sill (300 x 360): grey-blue grooves on transparent, no outline */
const drawSillPrint = (p: Pen) => ridges(p, 150, 180, 118, 150, 0, "#5e6078", 7);
/** a record card (300 x 380): the paper card, a little mugshot, a print */
const drawRecord = (p: Pen, kind: number, face = 0) => {
  p.poly([[14, 14], [286, 14], [286, 366], [14, 366]], "#f4ecd4", 7);
  p.line([[34, 52], [170, 52]], "#8a7a62", 4, false); p.line([[34, 76], [140, 76]], "#8a7a62", 4, false);
  p.poly([[190, 30], [266, 30], [266, 118], [190, 118]], "#d8cfbc", 5);
  p.ell(228, 76, 24, 28, ["#f0c8a0", "#e8b890", "#c99067"][face % 3], 4);
  p.dot(220, 72, 3); p.dot(236, 72, 3);
  if (face % 2) p.poly([[204, 56], [252, 56], [248, 46], [208, 46]], "#3a3430", 3);
  ridges(p, 150, 250, 82, 98, kind, RIDGE, 4);
  const g = p.g; g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.ellipse(150, 250, 82, 98, 0, 0, Math.PI * 2); g.stroke();
};
/** the sack of billiard balls (220 x 240) */
const drawSack = (p: Pen) => {
  p.poly([[40, 90], [180, 90], [204, 196], [160, 228], [60, 228], [16, 196]], "#b8945e", 7);
  p.ell(78, 80, 30, 30, "#f6f1e2", 6); p.ell(128, 70, 30, 30, "#c8302a", 6); p.ell(170, 86, 26, 26, "#f6f1e2", 6);
  p.line([[40, 104], [180, 104]], "#7a5a32", 8);
  p.dot(120, 64, 5, "#ffffff");
};
/** three balls in a little pile (220 x 120) */
const drawBalls = (p: Pen) => { p.ell(56, 68, 42, 42, "#f6f1e2", 7); p.ell(164, 68, 42, 42, "#f6f1e2", 7); p.ell(110, 52, 42, 42, "#c8302a", 7); };
/** a birthday cake with one candle (220 x 220) */
const drawCake = (p: Pen) => {
  p.poly([[30, 120], [190, 120], [190, 196], [30, 196]], "#f2d6a8", 7);
  p.poly([[30, 120], [190, 120], [190, 142], [170, 152], [150, 140], [130, 152], [110, 140], [90, 152], [70, 140], [50, 152], [30, 142]], "#f6f0f2", 6);
  p.poly([[102, 54], [118, 54], [118, 120], [102, 120]], "#7ab0e0", 5);
  p.ell(110, 36, 12, 20, "#ffb03a", 5); p.ell(110, 40, 5, 9, "#fff1b8", 0);
};
/** a big question mark (160 x 220) */
const drawQ = (p: Pen) => {
  const g = p.g; g.font = "bold 200px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 14; g.strokeStyle = INKC; g.strokeText("?", 80, 116); g.fillStyle = "#f0b83a"; g.fillText("?", 80, 116);
};
/** a green tick (200 x 200) */
const drawTick = (p: Pen) => p.line([[36, 104], [82, 152], [166, 44]], GREEN, 26);
/** a day page (160 x 190) with a sun */
const drawDay = (p: Pen) => {
  p.poly([[14, 30], [146, 30], [146, 176], [14, 176]], "#f6f0e0", 7);
  p.poly([[14, 30], [146, 30], [146, 62], [14, 62]], "#c8463a", 6);
  p.ell(80, 120, 26, 26, "#f0c03a", 5);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; p.stroke([[80 + 34 * Math.cos(a), 120 + 34 * Math.sin(a)], [80 + 44 * Math.cos(a), 120 + 44 * Math.sin(a)]], 5); }
};
/** prison bars (240 x 280) */
const drawBars = (p: Pen) => {
  p.poly([[14, 14], [226, 14], [226, 266], [14, 266]], "#4a4a58", 8);
  p.poly([[34, 34], [206, 34], [206, 246], [34, 246]], "#2a2d3a", 5);
  for (let k = 0; k < 4; k++) p.line([[58 + k * 42, 34], [58 + k * 42, 246]], "#9a9aa8", 12);
};
/** the newspaper, held open (320 x 240): masthead squiggle, columns, a little drawn thumbprint in one column */
const drawPaper = (p: Pen) => {
  p.poly([[14, 20], [306, 14], [306, 226], [14, 220]], "#efe8d6", 7);
  p.line([[50, 48], [270, 46]], "#2a2630", 12, false);
  for (let c = 0; c < 3; c++) for (let k = 0; k < 6; k++) p.line([[30 + c * 94, 82 + k * 22], [100 + c * 94, 82 + k * 22]], "#8a8478", 4, false);
  p.ell(220, 150, 26, 32, "#f6f1e4", 3); ridges(p, 220, 150, 22, 28, 0, RIDGE, 2);
};
/** a magnifying glass (220 x 220) */
const drawLens = (p: Pen) => { p.line([[150, 150], [204, 204]], "#5a3a24", 22); p.ell(100, 100, 74, 74, "rgba(200,225,240,0.55)", 9); p.arc(84, 84, 44, 44, 200, 260, 6, "#ffffff"); };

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
const print = (out: Stage, kind: number, x: number, y: number, z: number, w: number) => card(out, `print${kind}`, 300, 360, (pn) => drawPrint(pn, kind), x, y, z, w, w * 1.2);
const record = (out: Stage, kind: number, face: number, x: number, y: number, z: number, w: number) => card(out, `rec${kind}_${face}`, 300, 380, (pn) => drawRecord(pn, kind, face), x, y, z, w, w * (380 / 300));
/** a glow burst from t0 (0.5 s) that shrinks away */
const burst = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number) => {
  const u = (t - t0 + 1e-6) / 0.5;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15), k = smooth(u / 0.15) * (1 - smooth((u - 0.55) / 0.45));
  card(out, `burst${uq}`, 500, 500, (pn) => fxBurst(pn, uq), x, y, z, s * k, s * k, true);
};
const at = (t: number, t0: number) => t >= t0 - 0.07;
/** the thumbprint pressed into the top of the hero sill (flat on it), faded in by k */
const sillPrint = (out: Stage, k: number) => {
  if (k <= 0.01) return;
  const kq = q(k, 12);
  out.fx.push({ key: `sill${kq}`, cw: 300, ch: 360, draw: (pn) => { pn.g.globalAlpha = kq; drawSillPrint(pn); pn.g.globalAlpha = 1; },
    x: WIN[0] - 0.12, y: WIN[1] + 0.006, z: N_Z + SILL_OUT * 0.52, w: 0.25, h: 0.3, flat: true, rot: 0.25 });
};
/** the sparkle of the wet paint over the sill */
const sparkle = (out: Stage, t: number, k: number, s = 0.6) => {
  if (k <= 0.01) return;
  const uq = 0.125; // a fixed ring: a stepped spin jumped 15 deg per step and the render QA counted each step as a pop
  card(out, `stars${uq}`, 420, 220, (pn) => fxStars(pn, uq), WIN[0] + 0.15, WIN[1] + 0.12, N_Z + SILL_OUT + 0.05, s * k, s * 0.52 * k, true);
};
/** people strolling along the street in the background (z fixed), entering from far away so they never pop */
const strollers = (cam: CamInfo, t: number, out: Stage, z: number, x0: number) => {
  for (let k = 0; k < 4; k++) {
    const dir = k % 2 ? -1 : 1, x = x0 + (k - 1.5) * 7 + dir * (t * 1.1 + k * 1.3);
    walker(cam, t, out, 40 + k, FOLK[k], `f${k}`, x, z + (k % 2) * 1.2, dir, 0, "smile", 0.9);
  }
};

// ---------------- the shots ----------------
const [DX, DY, DZ] = DESK;
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  if (id === 1) { // the hook (golden): the burglar by the window with his sack; the thumbprint; "jail"
    const [x, z] = AT_WIN;
    front(cam, t, out, 1, JACKSON, "jackson", x, z, at(t, T_JAIL) ? "shock" : at(t, T_THUMB) ? "nervous" : at(t, T_BALLS) ? "grin" : "whistle");
    card(out, "sack", 220, 240, drawSack, x + 0.55, D0 + 0.62, z + 0.25, 0.55, 0.6);
    const gp = grow(t, T_THUMB - 0.35, 0.45);
    print(out, 0, x - 0.75, D0 + 2.65, z - 0.2, 0.8 * gp);
    burst(out, t, T_THUMB - 0.05, x - 0.75, D0 + 2.65, z - 0.1, 1.5);
    const gb = grow(t, T_JAIL - 0.25, 0.4);
    card(out, "bars", 240, 280, drawBars, x + 0.22, D0 + 2.5, z - 0.3, 0.42 * gb, 0.49 * gb);
    sillPrint(out, 1);
    return;
  }
  if (id === 2) { // golden: up the street to the smart house; he stops under the window
    const x = burglarX(t), z = AT_WIN[1];
    if (t < 7.9) walker(cam, t, out, 1, JACKSON, "jackson", x, z, -1, 0, "whistle", 0.9);
    else front(cam, t, out, 1, JACKSON, "jackson", x, z, at(t, T_SMART) ? "grin" : "whistle", at(t, T_WINDOW) ? { wave: 0.7 } : {});
    strollers(cam, t, out, N_Z + 10.5, 30);
    void T_CLIMBED;
    return;
  }
  if (id === 3) { // golden: the billiard room: he scoops up the balls
    const [x, z] = AT_TABLE;
    front(cam, t, out, 1, JACKSON, "jackson", x, z, at(t, T_BALLS2) ? "laugh" : "grin", { wave: 0.5 });
    card(out, "sack", 220, 240, drawSack, x + 0.75, D0 + 1.15, z + 0.35, 0.5, 0.55);
    void T_SLIPPED; void TABLE; void TD;
    return;
  }
  if (id === 4) { // golden: the wet sill: the sparkle of fresh paint, the print of his thumb fades in
    sparkle(out, t, grow(t, T_PAINTED - 0.3, 0.5) * (1 - grow(t, T_LEFT - 0.2, 0.5)) + 0.0);
    sillPrint(out, printAt(4, t));
    burst(out, t, T_THUMB2 - 0.05, WIN[0] - 0.1, WIN[1] + 0.15, N_Z + SILL_OUT + 0.1, 0.8);
    void T_SOFT;
    return;
  }
  if (id === 5) { // the fingerprint office: just one year old; no court had ever trusted one
    front(cam, t, out, 2, COLLINS, "collins", COLLINS_D[0], COLLINS_D[1], at(t, T_TRUSTED) ? "nervous" : at(t, T_ONE) ? "grin" : "smile");
    front(cam, t, out, 3, CLERK, "clerk", CLERK_D[0], CLERK_D[1], at(t, T_NO) ? "dazed" : "smile_closed");
    record(out, 1, 0, DX - 0.15, DY + 0.25, DZ + 0.3, 0.32);
    const gc = grow(t, T_ONE - 0.3, 0.45);
    card(out, "cake", 220, 220, drawCake, DX + 0.55, DY + 0.25 * gc, DZ + 0.15, 0.5 * gc, 0.5 * gc);
    const gq = grow(t, T_TRUSTED - 0.25, 0.4);
    card(out, "q", 160, 220, drawQ, COLLINS_D[0] + 0.85, D0 + 2.55, COLLINS_D[1] + 0.1, 0.42 * gq, 0.58 * gq);
    void T_SCOTLAND;
    return;
  }
  if (id === 6) { // by day at the window: Collins photographs the mark (flash on "photo")
    front(cam, t, out, 2, COLLINS, "collins", COLLINS_W[0], COLLINS_W[1], at(t, T_PHOTO) ? "grin" : "stern", { wave: 0.4 });
    sillPrint(out, 1);
    burst(out, t, T_PHOTO - 0.05, WIN[0] + 0.4, D0 + 1.35, N_Z + 1.2, 1.4);
    void T_COLLINS;
    return;
  }
  if (id === 7) { // the office: Collins flips through the cards of known crooks until one matches
    const [x, z] = COLLINS_D;
    front(cam, t, out, 2, COLLINS, "collins", x, z, at(t, T_MATCHED) ? "laugh" : "stern");
    print(out, 0, x - 0.62, D0 + 2.35, z + 0.15, 0.42); // the photo of the sill print
    const flips = Math.max(0, Math.floor((t - (T_CARDS - 0.1)) / 0.3));
    const m = at(t, T_MATCHED), kind = m ? 0 : [1, 2, 1, 0 + 2, 1, 2, 1, 2][flips % 8], face = m ? 1 : flips % 3;
    record(out, kind, face, x + 0.62, D0 + 2.35, z + 0.15, 0.42);
    const gt = grow(t, T_MATCHED - 0.1, 0.3);
    card(out, "tick", 200, 200, drawTick, x, D0 + 2.8, z + 0.2, 0.4 * gt, 0.4 * gt);
    burst(out, t, T_MATCHED - 0.05, x + 0.62, D0 + 2.35, z + 0.25, 1.2);
    return;
  }
  if (id === 8) { // Harry Jackson on the street, a labourer just out of jail
    const [x, z] = JACK_ST;
    front(cam, t, out, 1, JACKSON, "jackson", x, z, at(t, T_BURGLARY) ? "nervous" : at(t, T_HARRY) ? "grin" : "whistle");
    const gr = grow(t, T_HARRY - 0.3, 0.45);
    record(out, 0, 1, x - 0.6, D0 + 2.4, z + 0.1, 0.48 * gr);
    const gb = grow(t, T_JAIL2 - 0.25, 0.4);
    card(out, "bars", 240, 280, drawBars, x + 0.6, D0 + 2.4, z + 0.1, 0.45 * gb, 0.52 * gb);
    strollers(cam, t, out, JACK_ST[1] - 6.5, -30);
    return;
  }
  if (id === 9) { // the office: his prints taken again; the two prints slide together and line up
    front(cam, t, out, 1, JACKSON, "jackson", JACK_D[0], JACK_D[1], at(t, T_LINED) ? "shock" : at(t, T_PRINTS) ? "nervous" : "neutral");
    front(cam, t, out, 4, COP, "cop", COP_D[0], COP_D[1], at(t, T_LINED) ? "grin" : "stern");
    front(cam, t, out, 2, COLLINS, "collins", COLLINS_D[0], COLLINS_D[1], at(t, T_LINED) ? "laugh" : "smile_closed");
    const u = lineUp(t), gx = 0.55 * (1 - u);
    print(out, 0, DX - gx, D0 + 2.45, DZ - 0.2, 0.62);
    print(out, 0, DX + gx, D0 + 2.45, DZ - 0.15, 0.62);
    burst(out, t, T_LINED - 0.05, DX, D0 + 2.5, DZ, 1.6);
    return;
  }
  if (id === 10) { // the court: twelve men on the jury; could a smudge of paint name a man?
    for (let k = 0; k < 12; k++) {
      const row = k < 6 ? 0 : 1, z = COURT[1] - 1.7 + (k % 6) * 0.62 + (row ? 0.31 : 0), x = JURY_X - 0.75 - row * 0.85;
      const ex: Expr = at(t, T_NAME) ? (k % 3 === 0 ? "dazed" : k % 3 === 1 ? "nervous" : "stern") : at(t, T_SMUDGE) ? "nervous" : "neutral";
      front(cam, t, out, 20 + k, JURORS[k], `j${k}`, x, z, ex, {}, D0 + 0.04 + row * 0.35, false);
    }
    const gs = grow(t, T_SMUDGE - 0.3, 0.45);
    card(out, "smudge", 300, 360, (pn) => { pn.ell(150, 180, 128, 160, "#e8e4d8", 0); ridges(pn, 150, 180, 112, 144, 0, "#a4a2b0", 8); }, JURY_X + 1.2, D0 + 2.75, COURT[1] - 0.35, 0.6 * gs, 0.72 * gs);
    const gq = grow(t, T_NAME - 0.2, 0.4);
    card(out, "q", 160, 220, drawQ, JURY_X + 1.2, D0 + 2.75, COURT[1] + 0.45, 0.3 * gq, 0.42 * gq);
    void T_TWELVE;
    return;
  }
  if (id === 11) { // the office: Muir, for the Crown, spends four days learning it from Collins
    front(cam, t, out, 5, MUIR, "muir", MUIR_D[0], MUIR_D[1], at(t, T_COLLINS2) ? "grin" : at(t, T_MUIR) ? "smile" : "neutral");
    front(cam, t, out, 2, COLLINS, "collins", COLLINS_D[0], COLLINS_D[1], at(t, T_COLLINS2) ? "laugh" : "smile", { wave: 0.5 });
    record(out, 1, 2, DX - 0.25, DY + 0.25, DZ + 0.3, 0.32);
    record(out, 0, 1, DX + 0.3, DY + 0.25, DZ + 0.35, 0.32);
    for (let k = 0; k < 4; k++) {
      const g = grow(t, T_FOUR - 0.3 + k * 0.28, 0.35);
      card(out, "day", 160, 190, drawDay, DX - 0.62 + k * 0.42, D0 + 2.55, DZ - 0.4, 0.34 * g, 0.4 * g);
    }
    return;
  }
  if (id === 12) { // the court: Muir tells the jury a fingerprint does not lie
    const [x, z] = MUIR_C;
    front(cam, t, out, 5, MUIR, "muir", x, z, at(t, T_LIE) ? "laugh" : "grin", { wave: 0.8 });
    for (let k = 0; k < 4; k++) front(cam, t, out, 20 + k, JURORS[k], `j${k}`, JURY_X - 0.75, COURT[1] - 1.7 + k * 0.62, at(t, T_LIE) ? "grin" : "nervous", {}, D0 + 0.04, false);
    const gp = grow(t, T_TOLD - 0.3, 0.45);
    print(out, 0, x + 0.15, D0 + 2.55, z + 0.25, 0.75 * gp);
    burst(out, t, T_LIE - 0.05, x + 0.15, D0 + 2.55, z + 0.35, 1.5);
    return;
  }
  if (id === 13) { // the court: Jackson in the dock: seven years, the first in Britain
    front(cam, t, out, 1, JACKSON, "jackson", DOCK[0], DOCK[2], at(t, T_SEVEN) ? "pained" : "nervous", {}, D0 + 0.34, false);
    front(cam, t, out, 4, COP, "cop", DOCK[0] + 1.45, DOCK[2] + 0.2, "stern");
    const gb = grow(t, T_SEVEN - 0.25, 0.4);
    card(out, "bars", 240, 280, drawBars, DOCK[0] - 0.5, D0 + 2.55, DOCK[2] + 0.2, 0.38 * gb, 0.44 * gb);
    const gp = grow(t, T_FIRST - 0.3, 0.45);
    print(out, 0, DOCK[0] + 0.5, D0 + 2.55, DOCK[2] + 0.2, 0.36 * gp);
    burst(out, t, T_FIRST - 0.05, DOCK[0] + 0.5, D0 + 2.55, DOCK[2] + 0.3, 1.2);
    return;
  }
  if (id === 14) { // the street: the angry magistrate laughs over his newspaper at a constable studying his own thumb
    const [mx, mz] = MAG, [cx, cz] = COP_ST;
    front(cam, t, out, 6, MAGIS, "magis", mx, mz, at(t, T_MOCKING) ? "laugh" : at(t, T_ANGRY) ? "stern" : "neutral");
    card(out, "paper", 320, 240, drawPaper, mx + 0.05, D0 + 1.3, mz + 0.35, 0.78, 0.58);
    front(cam, t, out, 4, COP, "cop", cx, cz, at(t, T_RIDGES) ? "dazed" : "neutral", { wave: 0.6 });
    const gl = grow(t, T_ODD - 0.3, 0.4);
    card(out, "lens", 220, 220, drawLens, cx + 0.45, D0 + 1.75, cz + 0.3, 0.5 * gl, 0.5 * gl);
    const gr = grow(t, T_RIDGES - 0.25, 0.4);
    print(out, 1, cx + 0.35, D0 + 2.75, cz + 0.2, 0.6 * gr);
    strollers(cam, t, out, N_Z + 9.8, 20);
    void T_TIMES;
    return;
  }
  if (id === 15) { // golden: Jackson walks off down the street with his sack of perfectly smooth balls
    const x = leaveX(t), z = N_Z + 6.5;
    walker(cam, t, out, 1, JACKSON, "jackson", x, z, -1, 0, at(t, T_SMOOTH) ? "grin" : "whistle", 0.9);
    card(out, "sack", 220, 240, drawSack, x - 0.15, D0 + 0.62, z + 0.3, 0.55, 0.6);
    const gb = grow(t, T_SMOOTH - 0.3, 0.4);
    card(out, "balls", 220, 120, drawBalls, x + 0.2, D0 + 2.6, z, 0.75 * gb, 0.41 * gb);
    void T_WALKED;
    return;
  }
  // id 16 (golden): the sill again: the print of his thumb, ridge for ridge, still in the paint
  sillPrint(out, 1);
  burst(out, t, T_SMOOTH2 - 0.05, WIN[0] - 0.1, WIN[1] + 0.15, N_Z + SILL_OUT + 0.1, 0.8);
  void T_THING; void INK;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
