// The cast and hand-drawn effects of "The Ice Castle Montreal Attacked With Fireworks": the snowshoe club men in white
// blanket coats with red sashes and blue or red tuques, the lawyer in a top hat, Hutchison (brown coat, grey cap),
// the ice cutters on the river, the townsfolk, and the Saint Paul crowd. The drawn things: torches, ice saws, the
// mallet, the castle idea in a thought cloud, the castle plan, the rockets with their sparks, firework bursts, the lamp
// and its shade, the "called off" sign. Cards that arrive mid-shot grow in (never pop), or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, SideOpts, INK, townsfolk, fxBurst, fxPuff } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  SHOTS, PAL, CUT, ICE_Y, YARD, SP, TABLE, FRONT_Z, DEF_X, SAW, ROCKETS, SLED_Z,
  smooth, clamp01, sledX, marchX, liftU,
  T_ARMY, T_ATTACKED, T_FIREWORKS, T_ICE, T_DINNER, T_LAWYER, T_ASKED, T_CARNIVAL, T_HUTCH, T_STONE, T_DESIGN,
  T_RIVER, T_CUT, T_POUNDS, T_HAULED, T_TWELVE, T_MELT, T_MARCHED, T_TORCHES, T_SHOT, T_BACK, T_GLOWED,
  T_LAMPS, T_SHADE, T_SHINES, T_WON, T_HAPPY, T_SMALLPOX, T_OFF, T_HIRED, T_PALACE2, T_FELL, T_MINNESOTA,
} from "./story";

const SNOW: Outfit[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((v): Outfit => ({
  jacket: v % 4 === 3 ? "#e4dccb" : "#efe9dd", pants: ["#3b3f52", "#4a3a34", "#2f3a4e"][v % 3], boots: "#4a3426", hat: "cap",
  cap: v % 3 === 2 ? "#b8302a" : "#2f4f8a", belt: v % 3 === 2 ? "#2f4f8a" : "#b8302a", moustache: v % 3 === 1 ? ["#3a2a1e", "#7a4a2c"][v % 2] : undefined,
  skin: SKINS[v % 4], build: v % 5 === 4 ? "stout" : "adult" }));
const LAWYER: Outfit = { jacket: "#3a3f4e", pants: "#2e3140", boots: "#2a2420", hat: "tophat", moustache: "#4a3424", skin: SKINS[0] };
const HUTCH: Outfit = { jacket: "#8a6a4a", pants: "#4a4038", boots: "#3a2a22", hat: "cap", cap: "#5f646e", moustache: "#9a8a78", skin: SKINS[1] };
const CUTTER: Outfit[] = [0, 1, 2].map((v): Outfit => ({ jacket: ["#7a3a3a", "#3f5f7a", "#5d6a3a"][v], pants: "#3b3f52", boots: "#2e2420",
  hat: "cap", cap: ["#4a4038", "#8c3b4a", "#2f4f6a"][v], moustache: v === 1 ? undefined : "#3a2a1e", skin: SKINS[(v + 2) % 4], build: v === 0 ? "stout" : "adult" }));
const FOLK: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
const STP: Outfit[] = [0, 1, 2, 3, 4, 5].map((v): Outfit => ({ ...townsfolk(v + 2), jacket: ["#7a3a3a", "#3f6fb5", "#d8a23a", "#5d7a3a", "#8c3b4a", "#2f5f6a"][v] }));

// ---------------- drawings ----------------
/** a torch (80 x 400): a dark stick with a bundle of flame on top; four flicker frames */
const drawTorch = (p: Pen, k: number) => {
  p.stroke([[40, 392], [40, 150]], 14, "#5a4030");
  p.poly([[24, 160], [56, 160], [52, 128], [28, 128]], "#3a2a22", 4);
  const s = [0, 6, -4, 3][k];
  p.poly([[16, 126], [64, 126], [60 + s, 70], [44 - s, 8], [30 + s, 52]], "#f0902c", 5);
  p.poly([[28, 122], [52, 122], [50 + s * 0.5, 82], [40, 40], [32, 84]], "#ffd85a", 0);
};
/** an ice saw (120 x 500): a long blade with a crossbar handle at the top */
const drawSaw = (p: Pen) => {
  p.stroke([[20, 40], [100, 40]], 16, "#7a5434");
  p.stroke([[60, 40], [60, 70]], 12, "#7a5434");
  p.poly([[44, 70], [76, 70], [70, 470], [50, 490]], "#a8b0ba", 5);
  for (let y = 100; y < 470; y += 28) p.poly([[50, y], [42, y + 10], [50, y + 18]], "#8a929c", 0);
};
/** a castle icon (300 x 240): towers and battlements in pale ice blue */
const castleIcon = (p: Pen, x0: number, y0: number, s: number, col = "#bfe2f5") => {
  const P = (x: number, y: number): [number, number] => [x0 + x * s, y0 + y * s];
  p.poly([P(20, 220), P(20, 90), P(50, 90), P(50, 110), P(80, 110), P(80, 60), P(110, 60), P(110, 20), P(190, 20), P(190, 60), P(220, 60), P(220, 110), P(250, 110), P(250, 90), P(280, 90), P(280, 220)], col, 6);
  p.poly([P(130, 220), P(130, 170), P(150, 150), P(170, 170), P(170, 220)], "#3e5a78", 4);
  for (const x of [120, 145, 170]) p.poly([P(x, 20), P(x, 6), P(x + 12, 6), P(x + 12, 20)], col, 4);
};
/** a thought cloud with a castle in it (360 x 300) */
const drawIdea = (p: Pen) => {
  p.ell(180, 130, 165, 115, "#ffffff", 7);
  p.ell(60, 270, 20, 16, "#ffffff", 5); p.ell(30, 292, 10, 8, "#ffffff", 4);
  castleIcon(p, 60, 50, 0.8);
};
/** the plan (360 x 260): blue drawing paper with a white castle elevation and a ruler line */
const drawPlan = (p: Pen) => {
  p.poly([[10, 10], [350, 10], [350, 250], [10, 250]], "#3a6aa8", 7);
  const g = p.g; g.strokeStyle = "#e8f2ff"; g.lineWidth = 5; g.lineJoin = "round";
  g.beginPath();
  const pts = [[40, 220], [40, 120], [70, 120], [70, 140], [110, 140], [110, 90], [140, 90], [140, 40], [220, 40], [220, 90], [250, 90], [250, 140], [290, 140], [290, 120], [320, 120], [320, 220]];
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(160, 220); g.lineTo(160, 180); g.arc(180, 180, 20, Math.PI, 0); g.lineTo(200, 220); g.stroke();
  g.beginPath(); g.moveTo(30, 236); g.lineTo(330, 236); g.stroke();
};
/** a rocket spark (160 x 160): a bright star head */
const drawSpark = (p: Pen) => {
  p.poly([[80, 8], [96, 64], [152, 80], [96, 96], [80, 152], [64, 96], [8, 80], [64, 64]], "#fff1a8", 5);
  p.ell(80, 80, 18, 18, "#ffffff", 0);
};
/** the bare lamp (200 x 300): a glowing bulb with rays */
const drawBulb = (p: Pen) => {
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; p.stroke([[100 + Math.cos(a) * 70, 170 + Math.sin(a) * 70], [100 + Math.cos(a) * 96, 170 + Math.sin(a) * 96]], 9, "#ffe27a"); }
  p.stroke([[100, 0], [100, 110]], 6, INK);
  p.poly([[84, 108], [116, 108], [116, 128], [84, 128]], "#6a6e78", 4);
  p.ell(100, 168, 44, 46, "#fff6c8", 6);
};
/** the shade over the lamp (300 x 260): a frosted cream shade glowing evenly */
const drawShade = (p: Pen) => {
  p.poly([[90, 20], [210, 20], [280, 230], [20, 230]], "#ffeab0", 7);
  p.poly([[100, 36], [200, 36], [262, 214], [38, 214]], "#fff4d0", 0);
};
/** the "called off" sign (300 x 260): the castle icon crossed out with a red X */
const drawOff = (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 250], [10, 250]], "#f3ede2", 7);
  castleIcon(p, 40, 40, 0.73);
  p.stroke([[40, 40], [260, 220]], 22, "#c8302c"); p.stroke([[260, 40], [40, 220]], 22, "#c8302c");
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = 0, shadow = true, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  if (shadow) blob(out, x, y, z, (o.build === "kid" ? 0.8 : 1) * scale);
};
/** someone walking along (dx, dz): side or front view picked from the camera */
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dx: number, dz: number, phase: number, expr: Expr, so: SideOpts = {}, y = 0) => {
  const v = viewOf(cam, x, z, dx, dz);
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: v.side, mirror: v.mirror },
    { mode: "march", phase: q(phase, 16), expr, blink: lidAt(t, i) }, { mode: "march", phase: q(phase, 16), expr, blink: lidAt(t, i), stride: Math.max(0.3, v.fs), ...so }, 1));
  blob(out, x, y, z, o.build === "kid" ? 0.8 : 1);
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
/** a firework drawing (500 x 500) at u in 0..1: coloured rays flying out with white-hot tips, fading */
const drawFw = (p: Pen, u: number, col: string) => {
  const g = p.g, r = 40 + 200 * (1 - (1 - u) ** 3), a = 1 - 0.8 * u;
  g.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const th = (i / 16) * Math.PI * 2 + (i % 2) * 0.1, c = Math.cos(th), s = Math.sin(th), r0 = r * (0.35 + 0.25 * u);
    g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = 12 * (1 - u) + 4;
    g.beginPath(); g.moveTo(250 + c * r0, 250 + s * r0); g.lineTo(250 + c * r, 250 + s * r); g.stroke();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(250 + c * r, 250 + s * r, 7 * (1 - u) + 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
};
/** a firework: a slower, bigger burst in the sky (0.9 s) */
const firework = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, col: string) => {
  const u = (t - t0 + 1e-6) / 0.9;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15), k = smooth(u / 0.12);
  card(out, `fw${col}${uq}`, 500, 500, (pn) => drawFw(pn, uq, col), x, y, z, s * k, s * k, true);
};
const puff = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number) => {
  const u = (t - t0) / 0.9;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15);
  card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y + 0.4 * u, z, s * (0.6 + 0.6 * u), s * (0.6 + 0.6 * u), true);
};
/** a torch held at someone's side (cam-right of them), flickering */
const torch = (cam: CamInfo, out: Stage, t: number, x: number, y: number, z: number, seed: number) => {
  const k = Math.floor(t * 8 + seed * 1.7) % 4;
  card(out, `torch${k}`, 80, 400, (p) => drawTorch(p, k), x + cam.right.x * 0.42, y + 1.45, z + cam.right.z * 0.42, 0.3, 1.5);
};
/** a rocket on its arc from a to b (0.7 s), a spark at its head; a burst where it lands */
const rocket = (out: Stage, t: number, r: { t0: number; a: number[]; b: number[] }, col: string) => {
  const u = (t - r.t0) / 0.7;
  if (u >= 0 && u < 1) {
    const x = r.a[0] + (r.b[0] - r.a[0]) * u, y = r.a[1] + (r.b[1] - r.a[1]) * u + 3 * Math.sin(Math.PI * u), z = r.a[2] + (r.b[2] - r.a[2]) * u;
    const s = 0.9 * smooth(u / 0.1);
    card(out, "spark", 160, 160, drawSpark, x, y, z, s, s, true, u * 6);
    for (let k = 1; k < 4; k++) {
      const v = Math.max(0, u - k * 0.06), tx = r.a[0] + (r.b[0] - r.a[0]) * v, ty = r.a[1] + (r.b[1] - r.a[1]) * v + 3 * Math.sin(Math.PI * v), tz = r.a[2] + (r.b[2] - r.a[2]) * v;
      card(out, "spark", 160, 160, drawSpark, tx, ty, tz, s * (0.6 - k * 0.13), s * (0.6 - k * 0.13), true, k);
    }
  }
  burst(out, t, r.t0 + 0.7, r.b[0], r.b[1], r.b[2], 2.6, col);
};
const FW = ["#ff6a5a", "#ffe066", "#7ee0ff", "#b8ff8a", "#ff9ae0"];
/** a sky full of fireworks over the palace at (cx, cz) from t0 on, one every `gap` seconds */
const sky = (out: Stage, t: number, t0: number, cx: number, cz: number, gap = 0.55, n = 14, scale = 1) => {
  for (let i = 0; i < n; i++) {
    const ti = t0 + i * gap, x = cx + ((i * 7) % 11 - 5) * 3.2, y = 19 + ((i * 5) % 7) * 1.6, z = cz + ((i * 3) % 5) * 1.5;
    firework(out, t, ti, x, y, z, 12 * scale, FW[i % FW.length]);
  }
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const W = PAL.wallH, Z1 = PAL.hz;
  if (id === 1) { // hook: the snowshoers charge the glowing ice palace with torches; fireworks over it
    for (let k = 0; k < 9; k++) {
      const d = 1.6 * t, x = -11.8 + (k % 3) * 1.3 + (k % 2) * 0.4 + 0.4 * d, z = 37 - Math.floor(k / 3) * 2.2 - (k % 2) * 0.7 - 0.92 * d;
      walker(cam, t, out, k, SNOW[k], `s${k}`, x, z, 0.4, -0.92, (t * 1.9 + k * 0.29) % 1, at(t, T_ATTACKED) ? (k % 2 ? "grin" : "laugh") : "stern");
      if (k % 2 === 0) torch(cam, out, t, x, 0, z, k);
    }
    sky(out, t, 1.2, 0, 4, 0.5, 13);
    firework(out, t, T_FIREWORKS - 0.08, -2, 22, 6, 11, "#ffe066");
    burst(out, t, T_ICE - 0.05, -4, 9, Z1 + 2, 5, "#dff4ff");
    void T_ARMY;
    return;
  }
  if (id === 2) { // the club table in the snow: the members dine; the lawyer stands and asks for a carnival
    const [tx, , tz] = TABLE;
    for (let k = 0; k < 5; k++) {
      const x = tx - 2.8 + k * 1.4;
      if (k === 2) continue;
      front(cam, t, out, 10 + k, SNOW[k], `s${k}`, x, tz - 1.05, at(t, T_CARNIVAL) ? (k % 2 ? "grin" : "laugh") : at(t, T_ASKED) ? "shock" : "smile", { mode: "sit" }, 0, false);
    }
    const up = at(t, T_LAWYER - 0.3);
    front(cam, t, out, 20, LAWYER, "lawyer", tx, tz - 1.15, at(t, T_CARNIVAL) ? "grin" : at(t, T_ASKED) ? "smile" : "smile_closed", up ? { wave: at(t, T_ASKED) ? 1.0 : 0.4 } : { mode: "sit" }, 0, false);
    const g = grow(t, T_CARNIVAL - 0.12, 0.45);
    card(out, "idea", 360, 300, drawIdea, tx + cam.right.x * 1.0, 2.95, tz - 1.0 + cam.right.z * 1.0, 1.6 * g, 1.35 * g);
    burst(out, t, T_CARNIVAL - 0.05, tx + cam.right.x * 1.0, 3.1, tz - 0.9, 2.0);
    void T_DINNER;
    return;
  }
  if (id === 3) { // Hutchison in his stone yard: the mallet strikes on "stone"; the plan of an ice castle appears
    const [yx, , yz] = YARD, hx = yx - 0.4, hz = yz + 3.3;
    const strike = clamp01(1 - Math.abs(t - T_STONE + 0.05) / 0.25);
    front(cam, t, out, 30, HUTCH, "hutch", hx, hz, at(t, T_DESIGN) ? "grin" : at(t, T_STONE) ? "stern" : "smile", at(t, T_DESIGN) ? { wave: 0.6 } : { prop: ["hammer", strike] });
    puff(out, t, T_STONE - 0.02, yx - 0.4, 1.1, yz + 2.6, 0.6);
    const g = grow(t, T_DESIGN - 0.12, 0.45);
    card(out, "plan", 360, 260, drawPlan, hx + cam.right.x * 1.35, 2.4, hz + cam.right.z * 1.35 + 0.3, 1.6 * g, 1.15 * g);
    void T_HUTCH;
    return;
  }
  if (id === 4) { // the frozen river: two men saw along the channel, a third lifts the block out with tongs
    SAW.forEach(([x, z], k) => {
      const ph = Math.sin((t + k * 0.4) * Math.PI * 2 * 1.3);
      front(cam, t, out, 40 + k, CUTTER[k], `c${k}`, x, z, at(t, T_POUNDS) ? "pained" : "stern", { wave: 0.25 + 0.1 * ph }, ICE_Y);
      card(out, "saw", 120, 500, drawSaw, x + cam.right.x * 0.45, ICE_Y + 0.75 + 0.25 * ph, z + cam.right.z * 0.45 + 0.35, 0.3, 1.25);
    });
    front(cam, t, out, 42, CUTTER[2], "c2", CUT[0] + 0.2, CUT[2] - 1.2, at(t, T_POUNDS) ? "pained" : at(t, T_CUT) ? "nervous" : "smile", { wave: 0.3 + 0.5 * liftU(t) }, ICE_Y);
    puff(out, t, T_POUNDS - 0.05, CUT[0] + 0.6, ICE_Y + 0.6, CUT[2] + 0.3, 0.9);
    void T_RIVER;
    return;
  }
  if (id === 5) { // two men haul a sled with a block across the square toward the palace going up
    const sx = sledX(t);
    for (let k = 0; k < 2; k++) walker(cam, t, out, 40 + k, CUTTER[k], `c${k}`, sx + 1.7 + k * 0.9, SLED_Z + (k ? -0.5 : 0.5), 1, 0, (t * 2.0 + k * 0.5) % 1, at(t, T_HAULED) ? "pained" : "stern");
    return;
  }
  if (id === 6) { // the finished palace on a winter day; townsfolk admire it; a stroller passes
    const P: [number, number][] = [[4.2, 28], [1.2, 20], [8.2, 27.6], [5.2, 26], [7.4, 25], [1.8, 21]];
    P.forEach(([x, z], k) => front(cam, t, out, 50 + k, FOLK[k], `f${k}`, x, z, at(t, T_MELT) ? "nervous" : at(t, T_TWELVE) ? (k % 2 ? "grin" : "laugh") : "smile", k === 2 && at(t, T_TWELVE) ? { wave: 0.7 } : {}));
    walker(cam, t, out, 58, SNOW[3], "s3", 1 + 1.1 * (t - 24.9), 32, 1, 0, (t * 1.4) % 1, "smile");
    burst(out, t, T_TWELVE - 0.05, 0, 23, -1, 4.0, "#dff4ff");
    return;
  }
  if (id === 7) { // evening: the column of snowshoers marches across the square with torches
    const x0 = marchX(t);
    for (let k = 0; k < 9; k++) {
      const x = x0 - k * 1.1, z = 36 + (k % 2) * 1.2;
      walker(cam, t, out, k, SNOW[k], `s${k}`, x, z, 1, 0, (t * 1.9 + k * 0.29) % 1, at(t, T_TORCHES) ? (k % 2 ? "grin" : "stern") : "stern");
      if (k % 2 === 0 || at(t, T_TORCHES)) torch(cam, out, t, x, 0, z, k);
    }
    void T_MARCHED;
    return;
  }
  if (id === 8) { // the defenders on the south wall fire rockets down; the attackers below fire back; the castle glows
    DEF_X.forEach((x, k) => front(cam, t, out, 60 + k, SNOW[(k + 5) % 10], `s${(k + 5) % 10}`, x, Z1 - 0.9, at(t, T_BACK + 0.6) ? "shock" : at(t, T_SHOT) ? "laugh" : "grin", at(t, T_SHOT) && !at(t, T_BACK) ? { wave: 0.9 } : {}, W));
    const A: [number, number][] = [[-2.0, 17.5], [-1.6, 20.5], [2.0, 17], [1.5, 20.8], [-2.6, 19.2]];
    A.forEach(([x, z], k) => {
      front(cam, t, out, k, SNOW[k], `s${k}`, x, z, at(t, T_BACK) ? "grin" : at(t, T_SHOT + 0.6) ? "shock" : "stern", at(t, T_BACK - 0.1) ? { wave: 1.0 } : {});
      if (k % 2 === 0) torch(cam, out, t, x, 0, z, k);
    });
    ROCKETS.forEach((r, i) => rocket(out, t, r, FW[i % FW.length]));
    burst(out, t, T_GLOWED - 0.05, 0, 14, Z1 + 1, 6.0, "#dff4ff");
    return;
  }
  if (id === 9) { // close on the glowing wall: a lamp appears, then a shade over it, and the wall shines
    const lx = PAL.hx - 5.6, ly = 4.6, lz = Z1 + 1.6;
    const gb = grow(t, T_LAMPS - 0.15, 0.4), gs = grow(t, T_SHADE - 0.15, 0.4);
    card(out, "bulb", 200, 300, drawBulb, lx, ly, lz, 0.8 * gb, 1.2 * gb);
    card(out, "shade", 300, 260, drawShade, lx, ly - 0.1, lz + 0.3, 1.3 * gs, 1.13 * gs);
    burst(out, t, T_SHINES - 0.05, lx, ly, lz + 0.4, 4.5, "#fff6c8");
    return;
  }
  if (id === 10) { // the attackers have taken the walls: they cheer, torches high; fireworks
    for (let k = 0; k < 6; k++) {
      const x = -4.5 + k * 1.9, z = Z1 - 0.9;
      front(cam, t, out, k, SNOW[k], `s${k}`, x, z, at(t, T_WON) ? (k % 2 ? "laugh" : "grin") : "grin", { wave: at(t, T_WON) ? 1.0 : 0.6 }, W);
      if (k % 2) torch(cam, out, t, x, W, z, k);
    }
    sky(out, t, 47.0, 2, 2, 0.45, 7, 0.8);
    burst(out, t, T_WON - 0.05, 2, 12, Z1 + 1, 4.5);
    void T_HAPPY;
    return;
  }
  if (id === 11) { // the next winter: the square is empty; two townsfolk cross it; the carnival is called off
    for (let k = 0; k < 2; k++) walker(cam, t, out, 70 + k, FOLK[k + 2], `f${k + 2}`, 4 + 1.1 * (t - 50.5) + k * 1.2, 26 + k * 1.1, 1, 0, (t * 1.3 + k * 0.5) % 1, at(t, T_OFF) ? "pained" : "nervous");
    const g = grow(t, T_OFF - 0.12, 0.45);
    card(out, "off", 300, 260, drawOff, 0, 5.2, 6, 3.6 * g, 3.1 * g);
    void T_SMALLPOX;
    return;
  }
  if (id === 12) { // Saint Paul: Hutchison with the plan before the new palace; the townsfolk cheer
    const hx = SP[0] + 5.6, hz = SP[2] + 31;
    front(cam, t, out, 30, HUTCH, "hutch", hx, hz, at(t, T_PALACE2) ? "grin" : "smile", at(t, T_HIRED) ? { wave: 0.8 } : {});
    card(out, "plan", 360, 260, drawPlan, hx + cam.right.x * 0.95, 1.35, hz + cam.right.z * 0.95 + 0.2, 1.0, 0.72);
    for (let k = 0; k < 4; k++) front(cam, t, out, 80 + k, STP[k], `p${k}`, SP[0] + 3 + k * 1.4, SP[2] + 25.5 + (k % 2) * 1.4, at(t, T_PALACE2) ? "laugh" : "smile", k === 3 && at(t, T_PALACE2) ? { wave: 0.8 } : {});
    burst(out, t, T_PALACE2 - 0.05, SP[0], 26, SP[2] - 1, 5);
    return;
  }
  if (id === 13) { // Montreal again: the snowshoers storm the wall and wave from it; fireworks; punch on "fell"
    for (let k = 0; k < 5; k++) {
      const x = -5 + k * 2.2, z = Z1 - 0.9;
      front(cam, t, out, k, SNOW[k + 3], `s${k + 3}`, x, z, at(t, T_FELL) ? "laugh" : "grin", { wave: at(t, T_FELL) ? 1.0 : 0.5 }, W);
    }
    for (let k = 0; k < 4; k++) {
      const x = -6 + k * 1.4, z = 24 + (k % 2) * 1.6;
      front(cam, t, out, 5 + k, SNOW[k], `s${k}`, x, z, "grin", { wave: 0.8 });
      if (k % 2 === 0) torch(cam, out, t, x, 0, z, k);
    }
    sky(out, t, 59.2, 0, 2, 0.5, 6, 0.9);
    firework(out, t, T_FELL - 0.08, -3, 23, 4, 11, "#ff6a5a");
    return;
  }
  // id 14 (golden end): the Saint Paul palace glowing; its crowd cheers; fireworks on "Minnesota"
  for (let k = 0; k < 6; k++) {
    const x = SP[0] - 7 + k * 1.1, z = SP[2] + 27 + (k % 2) * 1.6;
    front(cam, t, out, 80 + k, STP[k], `p${k}`, x, z, at(t, T_MINNESOTA) ? (k % 2 ? "laugh" : "grin") : "smile", at(t, T_MINNESOTA) ? { wave: 0.9 } : {});
  }
  sky(out, t, 62.6, SP[0], SP[2] + 2, 0.4, 8, 0.9);
  firework(out, t, T_MINNESOTA - 0.08, SP[0] - 2, 27, SP[2] + 3, 12, "#ffe066");
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
