// The cast and hand-drawn props of the snow star puzzle (all invented): Mrs Hazel the mayor (plum coat, gold chain),
// Constable Moss (dark blue coat, top hat), the suspects Bruno the carpenter (green jacket, cap), Ada the chestnut
// seller (red shawl, bonnet) and Hugo the bell ringer (grey-blue coat), children and townsfolk. The drawn props: the
// dry star shape in the snow, the falling flakes, the mayor's ladder, sparkles, the clock rings, the alibi bubbles
// (each with its clock times), the constable's ticks and the question marks. Every prop is an unlit ink-outlined
// drawing; cards that arrive mid-shot grow in slowly (never pop) or arrive on a cut frame.
import { Pen, SKINS, Outfit, Expr, FrontOpts, townsfolk, fxBurst, fxRing } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf, hh } from "../../src/engine/cards";
import {
  D0, SHOTS, STAR, SNOW_H, CLOCK, SUS, MOSS, HAZEL2, HAZEL3, HAZEL5, smooth, dryPatch, F_THICK, F_SHE, F_WALKED, F_KNOWS,
  T_KNOWS, T_PINE, T_MAYOR, T_PROUD, T_GOLDEN, T_POLISHED, T_SET, T_SEVEN, T_FIVE, T_WHITE, T_CAME, T_LADDER, T_GONE,
  T_TOP, T_DRY, T_THREE, T_BFIVE, T_SNOWMAN, T_SAW, T_HOME, T_ASIX, T_CLOSED, T_BAKERY, T_ASK, T_HSIX, T_RANG,
  T_HEARD, T_EVERY, T_TRUE, T_LOOKED, T_DRY2, T_WALKED, T_WHO, T_GIVE, T_TELL, T_FOUR,
} from "./story";

const HAZEL: Outfit = { jacket: "#7a3a62", dress: "#3f3550", pants: "#3b3f52", boots: "#3a2a20", hat: "hair", hair: "#9a9aa4", build: "stout", buttons: "#e8c45a", skin: SKINS[0] };
const MOSSO: Outfit = { jacket: "#26305a", pants: "#22263a", boots: "#1e1a1e", hat: "tophat", buttons: "#e8c45a", belt: "#1e1a1e", moustache: "#3a2a20", skin: SKINS[1] };
const BRUNO: Outfit = { jacket: "#4f7a3a", pants: "#4a4038", boots: "#3a2a20", hat: "cap", cap: "#8a4a2a", belt: "#5a3b2a", skin: SKINS[2] };
const ADA: Outfit = { jacket: "#b8463c", dress: "#4a4a6a", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", hair: "#5a3a2a", skin: SKINS[1] };
const HUGO: Outfit = { jacket: "#56687e", pants: "#3a3530", boots: "#2a1e18", hat: "hair", hair: "#d8d2c4", buttons: "#d9b46a", moustache: "#d8d2c4", skin: SKINS[3] };
const FOLK = [0, 1, 2, 3, 4, 5, 6, 7].map(townsfolk);
const KIDS: Outfit[] = [
  { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#4a3426", hat: "cap", cap: "#e2453c", build: "kid", skin: SKINS[0] },
  { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#e0b04a", build: "kid", skin: SKINS[2] },
];
const INKC = "#241726";
const GOLD = "#e8b83a";

// ---------------- drawings ----------------
const starPts = (cx: number, cy: number, ro: number, ri: number): [number, number][] =>
  Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * Math.PI * 2, rr = k % 2 ? ri : ro; return [cx + Math.sin(a) * rr, cy - Math.cos(a) * rr] as [number, number]; });
/** the dry star shape (256 x 256): bare grey stone inside a soft blue-grey snow edge */
const drawDry = (p: Pen) => {
  p.poly(starPts(128, 128, 122, 56), "#9ea6ba", 0);
  p.poly(starPts(128, 130, 112, 50), "#b4a68e", 0);
  p.poly(starPts(128, 132, 98, 44), "#bcae96", 0);
};
/** one snowflake (32 x 32) */
const drawFlake = (p: Pen) => { p.dot(16, 16, 12, "#ffffff"); };
/** the mayor's ladder (120 x 420) */
const drawLadder = (p: Pen) => {
  for (const x of [22, 98]) p.line([[x, 10], [x, 410]], "#b08050", 12);
  for (let k = 0; k < 6; k++) p.line([[22, 50 + k * 66], [98, 50 + k * 66]], "#b08050", 9);
};
/** a big red question mark (200 x 300) */
const drawQuestion = (p: Pen) => {
  const g = p.g; g.font = "bold 260px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 16; g.strokeStyle = INKC; g.strokeText("?", 100, 150); g.fillStyle = "#d6453a"; g.fillText("?", 100, 150);
};
/** a green tick (200 x 200) */
const drawTick = (p: Pen) => { p.stroke([[40, 104], [84, 150], [164, 52]], 40, INKC); p.stroke([[40, 104], [84, 150], [164, 52]], 24, "#4fa34a"); };
/** a little clock face at h o'clock (hours, halves allowed) */
const miniClock = (p: Pen, x: number, y: number, r: number, h: number) => {
  p.ell(x, y, r, r, "#f6efdc", 6);
  for (let k = 0; k < 12; k += 3) p.dot(x + Math.sin((k / 12) * Math.PI * 2) * r * 0.8, y - Math.cos((k / 12) * Math.PI * 2) * r * 0.8, 3, INKC);
  const ah = (h / 12) * Math.PI * 2, am = (h % 1) * Math.PI * 2;
  p.line([[x, y], [x + Math.sin(ah) * r * 0.5, y - Math.cos(ah) * r * 0.5]], INKC, 9);
  p.line([[x, y], [x + Math.sin(am) * r * 0.8, y - Math.cos(am) * r * 0.8]], INKC, 6);
};
/** two little clocks with an arrow between them: "from h0 until h1" (across the bubble top) */
const span = (p: Pen, h0: number, h1: number) => {
  miniClock(p, 110, 72, 44, h0); miniClock(p, 250, 72, 44, h1);
  p.stroke([[162, 72], [198, 72]], 8, INKC); p.stroke([[186, 60], [200, 72], [186, 84]], 8, INKC);
};
/** a speech bubble (360 x 300) holding small pictures */
const bubble = (p: Pen, inner: (p: Pen) => void) => {
  p.ell(180, 130, 168, 122, "#ffffff", 8);
  p.poly([[110, 232], [80, 292], [160, 240]], "#ffffff", 0);
  p.stroke([[112, 236], [80, 292], [156, 244]], 8, INKC);
  inner(p);
};
const snowman = (p: Pen, x: number, y: number, s: number) => {
  p.ell(x, y, 30 * s, 26 * s, "#ffffff", 5); p.ell(x, y - 40 * s, 22 * s, 20 * s, "#ffffff", 5); p.ell(x, y - 72 * s, 16 * s, 15 * s, "#ffffff", 5);
  p.poly([[x + 2 * s, y - 74 * s], [x + 22 * s, y - 70 * s], [x + 2 * s, y - 68 * s]], "#e0742c", 0);
  p.dot(x - 6 * s, y - 78 * s, 3, INKC); p.dot(x + 6 * s, y - 78 * s, 3, INKC);
};
const kid = (p: Pen, x: number, y: number, c: string) => { p.poly([[x - 12, y], [x + 12, y], [x + 9, y - 30], [x - 9, y - 30]], c, 4); p.ell(x, y - 42, 12, 13, "#f2c9a8", 4); };
/** Bruno's bubble: from five until six, the snowman with the children in the falling snow */
const drawBruno = (p: Pen) => bubble(p, (pn) => {
  span(pn, 5, 6);
  snowman(pn, 180, 214, 1.15);
  kid(pn, 110, 218, "#f08a2c"); kid(pn, 250, 218, "#7b5ac9");
  for (const [x, y] of [[80, 140], [130, 120], [230, 126], [282, 150], [300, 196], [60, 190]] as const) pn.dot(x, y, 6, "#c9d6ea");
});
/** Bruno's second thought: home alone (a small house, one window lit) */
const drawHome = (p: Pen) => {
  p.ell(110, 100, 104, 90, "#ffffff", 7);
  p.poly([[60, 150], [160, 150], [160, 96], [60, 96]], "#d9b77a", 5);
  p.poly([[48, 100], [110, 50], [172, 100]], "#8a4a3a", 5);
  p.poly([[78, 108], [102, 108], [102, 130], [78, 130]], "#ffd37a", 4);
  p.poly([[120, 150], [142, 150], [142, 112], [120, 112]], "#5a3a2a", 4);
};
/** Ada's bubble: from six until seven, by the bakery oven with the baker */
const drawAda = (p: Pen) => bubble(p, (pn) => {
  span(pn, 6, 7);
  pn.poly([[70, 236], [200, 236], [200, 136], [70, 136]], "#b0624a", 6);
  pn.ell(135, 196, 40, 30, "#2a1e18", 5); pn.ell(135, 202, 28, 18, "#f08a2c", 0);
  for (const x of [230, 268]) { pn.poly([[x - 14, 236], [x + 14, 236], [x + 11, 192], [x - 11, 192]], x < 250 ? "#b8463c" : "#f4f0e6", 4); pn.ell(x, 176, 14, 15, "#f2c9a8", 4); }
  pn.ell(268, 158, 18, 8, "#ffffff", 4);
});
/** Hugo's bubble: from six until seven, ringing the bells */
const drawHugo = (p: Pen) => bubble(p, (pn) => {
  span(pn, 6, 7);
  pn.poly([[180, 122], [150, 140], [140, 210], [120, 226], [240, 226], [220, 210], [210, 140]], "#d8ac3a", 6);
  pn.dot(180, 236, 12, "#8a6a2a");
  for (const s of [-1, 1]) for (const k of [0, 1]) pn.stroke([[180 + s * (82 + k * 22), 150 - k * 6], [180 + s * (96 + k * 22), 180], [180 + s * (82 + k * 22), 210 + k * 6]], 6, INKC);
});

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = D0 + 0.04, shadow = true) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, 1));
  if (shadow) blob(out, x, y, z, o.build === "kid" ? 0.8 : 1);
};
/** someone walking along (dx, dz) at their current spot */
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dx: number, dz: number, expr: Expr) => {
  const ph = q(t * 1.0 + i * 0.37, 48), v = viewOf(cam, x, z, dx, dz);
  out.places.push(person(cam, who(i, o, okey), x, D0 + 0.04, z, { side: v.side, mirror: v.mirror },
    { mode: "stroll", phase: ph, expr, blink: lidAt(t, i) }, { mode: "march", phase: ph, expr, blink: lidAt(t, i), stride: 0.875 * Math.max(0.3, v.fs) }, 1));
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
const at = (t: number, t0: number) => t >= t0 - 0.07;
const [SX, SY, SZ] = STAR;

/** the dry star shape on the snowy top step */
const dry = (out: Stage) => out.fx.push({ key: "dry", cw: 256, ch: 256, draw: drawDry, x: SX, y: SY + SNOW_H + 0.004, z: SZ, w: 1.0, h: 1.0, flat: true, rot: 0.25 });
/** falling snow round the lens: flakes in a box in front of the camera, each grows in and out (never pops) */
const flakes = (out: Stage, t: number, cam: CamInfo, n = 260) => {
  const rx = cam.right.x, rz = cam.right.z, fx = rz, fz = -rx;
  for (let i = 0; i < n; i++) {
    const d = 2.5 + hh(i) * 30, lat = (hh(i + 500) - 0.5) * d * 1.0, H = 2.0 + d * 1.3;
    const u = ((t * (0.55 + 0.25 * hh(i + 900)) * 1.6) / H + hh(i + 1300)) % 1;
    const y = cam.pos.y + H * 0.55 - u * H, sway = 0.25 * Math.sin(t * 1.3 + i);
    const s = (0.035 + 0.004 * d) * Math.sin(Math.PI * u) ** 0.5;
    card(out, "flake", 32, 32, drawFlake, cam.pos.x + fx * d + rx * (lat + sway), y, cam.pos.z + fz * d + rz * (lat + sway), s, s);
  }
};
/** the three suspects where the constable stopped them */
const suspects = (cam: CamInfo, t: number, out: Stage, ex: [Expr, Expr, Expr], wv: [number, number, number] = [0, 0, 0]) => {
  const O: Outfit[] = [BRUNO, ADA, HUGO], K = ["bruno", "ada", "hugo"];
  SUS.forEach(([x, z], j) => front(cam, t, out, 3 + j, O[j], K[j], x, z, ex[j], wv[j] ? { wave: wv[j] } : {}));
};
/** the clock's rings from the bell */
const rings = (out: Stage, t: number, t0: number, n: number) => {
  for (let k = 0; k < n; k++) {
    const u = (t - t0 - k * 0.6) / 1.1;
    if (u <= 0 || u >= 1) continue;
    const uq = q(u, 20), s = 2.2 + 3.0 * u;
    card(out, `ring${uq}`, 300, 300, (pn) => fxRing(pn, uq), CLOCK[0] + 0.4, D0 + 18.6, CLOCK[2], s, s, true);
  }
};
const alibi = (out: Stage, t: number, t0: number, key: string, draw: (p: Pen) => void, x: number, z: number) => {
  const g = grow(t, t0 - 0.3, 0.6);
  card(out, key, 360, 300, draw, x + 0.15, D0 + 2.62, z + 0.3, 1.02 * g, 0.85 * g);
};

// ---------------- the shots ----------------
const square = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  if (dryPatch(id)) dry(out);
  if (id === 1) { // the hook: the snowy step at dusk, the dry star shape; a question grows on "knows"
    const g = grow(t, T_KNOWS - 0.3, 0.6);
    card(out, "question", 200, 300, drawQuestion, SX + 0.22, SY + 0.62, SZ - 0.1, 0.24 * g, 0.36 * g);
    void F_KNOWS;
    return;
  }
  if (id === 2) { // Pinehollow's square on a winter afternoon; the mayor proud of the star
    const spots: [number, number, number][] = [[-14, 4.5, 0], [-12.5, 6.2, 1], [-8.0, 6.0, 2], [-6.4, 4.0, 3], [-3.2, 3.2, 4], [3.6, 1.8, 5], [5.5, 3.6, 6], [-15.5, 2.0, 7]];
    spots.forEach(([x, z, k]) => front(cam, t, out, 20 + k, FOLK[k], `f${k}`, x, z, k % 2 ? "smile" : "grin", k === 3 && at(t, T_PINE) ? { wave: 0.6 } : {}));
    front(cam, t, out, 40, KIDS[0], "k0", -9.2, 5.2, "laugh");
    front(cam, t, out, 41, KIDS[1], "k1", -7.2, 6.8, "grin");
    front(cam, t, out, 1, HAZEL, "hazel", HAZEL2[0], HAZEL2[1], at(t, T_PROUD) ? "grin" : at(t, T_MAYOR) ? "smile" : "smile_closed");
    burst(out, t, T_GOLDEN - 0.05, HAZEL2[0] + 0.5, D0 + 1.0, HAZEL2[1] + 0.45, 0.8);
    return;
  }
  if (id === 3) {
    if (f < F_SHE) { rings(out, t, T_FOUR - 0.05, 4); return; } // the clock at four
    // at the steps: she polishes the star, then lays it on the top step
    front(cam, t, out, 1, HAZEL, "hazel", HAZEL3[0], HAZEL3[1], at(t, T_SEVEN) ? "grin" : at(t, T_SET) ? "smile" : "smile_closed", {}, SY + 0.04);
    burst(out, t, T_POLISHED + 0.1, HAZEL3[0] + 0.5, SY + 1.0, HAZEL3[1] + 0.45, 0.6);
    burst(out, t, T_SET + 0.6, SX + 0.1, SY + 0.35, SZ + 0.2, 0.7);
    return;
  }
  if (id === 4) { // five o'clock in the falling snow, then the square turning white; Bruno and the children at the snowman
    flakes(out, t, cam);
    if (f < F_THICK) { rings(out, t, T_FIVE - 0.05, 5); return; }
    front(cam, t, out, 3, BRUNO, "bruno", -4.2, 4.9, "laugh", { wave: 0.5 + 0.4 * Math.sin(t * 3) });
    front(cam, t, out, 40, KIDS[0], "k0", -6.2, 5.2, "laugh");
    front(cam, t, out, 41, KIDS[1], "k1", -5.5, 5.9, "grin", { wave: 0.8 });
    front(cam, t, out, 4, ADA, "ada", 10.2, -2.0, "smile_closed");
    walker(cam, t, out, 25, FOLK[5], "f5", 6.0 - (t - F_THICK / 30) * 1.2, 2.4, -1, 0, "nervous");
    void T_WHITE;
    return;
  }
  if (id === 5) { // half past six: the mayor comes out with her ladder; the step is bare
    const [x, z] = HAZEL5; void T_CAME;
    front(cam, t, out, 1, HAZEL, "hazel", x, z, at(t, T_GONE) ? "shock" : at(t, T_LADDER) ? "smile" : "smile_closed", at(t, T_GONE) ? { wave: 1 } : {}, SY + 0.04);
    card(out, "ladder", 120, 420, drawLadder, x + 0.62, SY + 1.25, z + 0.05, 0.6, 2.1);
    burst(out, t, T_GONE - 2 / 30, SX, SY + 0.3, SZ + 0.2, 0.9);
    return;
  }
  if (id === 6) { void T_TOP; void T_DRY; return; } // the dry star shape (drawn above)
  if (id === 7) { // the constable and the three suspects
    front(cam, t, out, 2, MOSSO, "moss", MOSS[0], MOSS[1], "stern", at(t, T_THREE) ? { wave: 0.7 } : {});
    suspects(cam, t, out, at(t, T_THREE) ? ["neutral", "nervous", "dazed"] : ["smile", "smile_closed", "neutral"]);
    return;
  }
  if (id === 8) { // Bruno: the snowman with the children, then home alone
    suspects(cam, t, out, [at(t, T_HOME) ? "smile_closed" : at(t, T_SAW) ? "grin" : at(t, T_SNOWMAN) ? "smile" : "neutral", "neutral", "neutral"], [at(t, T_SAW) && !at(t, T_HOME) ? 0.9 : 0, 0, 0]);
    alibi(out, t, T_BFIVE, "bruno5", drawBruno, SUS[0][0], SUS[0][1]);
    const g = grow(t, T_HOME - 0.3, 0.6);
    card(out, "home", 220, 200, drawHome, SUS[0][0] - 0.62, D0 + 1.82, SUS[0][1] + 0.4, 0.5 * g, 0.45 * g);
    return;
  }
  if (id === 9) { // Ada: in the bakery from six until seven
    suspects(cam, t, out, ["neutral", at(t, T_ASK) ? "grin" : at(t, T_BAKERY) ? "smile" : at(t, T_CLOSED) ? "smile_closed" : "neutral", "neutral"], [0, at(t, T_ASK) ? 0.7 : 0, 0]);
    alibi(out, t, T_ASIX, "ada6", drawAda, SUS[1][0], SUS[1][1]);
    return;
  }
  if (id === 10) { // Hugo: ringing the bells from six until seven
    suspects(cam, t, out, ["neutral", "neutral", at(t, T_HEARD) ? "grin" : at(t, T_RANG) ? "smile" : "neutral"], [0, 0, at(t, T_RANG) && !at(t, T_HEARD) ? 0.8 : 0]);
    alibi(out, t, T_HSIX, "hugo6", drawHugo, SUS[2][0], SUS[2][1]);
    return;
  }
  if (id === 11) { // the constable checks every story: three ticks
    front(cam, t, out, 2, MOSSO, "moss", MOSS[0], MOSS[1], at(t, T_TRUE) ? "smile_closed" : "stern", { headTilt: 4 });
    for (let j = 0; j < 3; j++) {
      const g = grow(t, T_EVERY - 0.2 + j * 0.45, 0.5);
      card(out, `tick`, 200, 200, drawTick, MOSS[0] - 0.68 + j * 0.46, D0 + 2.3, MOSS[1] + 0.4, 0.36 * g, 0.36 * g);
    }
    return;
  }
  if (id === 12) { // he looks back at the dry star, then walks straight over to one of them
    if (f < F_WALKED) { void T_LOOKED; void T_DRY2; return; }
    const u = Math.max(0, t - T_WALKED + 0.07), w = Math.min(u, 1.4);
    const x = 2.4 + w * 0.9, z = 0.9 - w * 0.45;
    if (u > 0 && u < 1.4) walker(cam, t, out, 2, MOSSO, "moss", x, z, 0.89, -0.45, "grin");
    else front(cam, t, out, 2, MOSSO, "moss", x, z, "grin");
    suspects(cam, t, out, ["nervous", "nervous", "nervous"]);
    return;
  }
  // id 13 (dusk): who took the star? a question over each of them
  suspects(cam, t, out, at(t, T_TELL) ? ["nervous", "nervous", "nervous"] : at(t, T_GIVE) ? ["neutral", "smile_closed", "neutral"] : ["smile_closed", "smile_closed", "smile"]);
  SUS.forEach(([x, z], j) => {
    const g = grow(t, T_WHO - 0.3 + j * 0.25, 0.6);
    card(out, `q${j}`, 200, 300, drawQuestion, x, D0 + 2.35, z + 0.1, 0.34 * g, 0.51 * g);
  });
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  square(id, t, cam, out);
  return out;
};
void GOLD;
