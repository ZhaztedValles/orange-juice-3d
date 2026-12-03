// The cast and hand-drawn effects of "How Nadar Photographed the Pitch-Black Paris Catacombs": Nadar (red hair and
// moustache, dark blue coat), his two helpers (shirt sleeves, caps), the dummies (bald wax-faced mannequins, later
// dressed as quarry workers; they never blink), his studio customers and the crowds, a girl at the fountain, the
// tourists and their guide. The drawn things: candles (holder and flame), sparks of the lamp, bubbles in the battery
// jars, a coil of wire, the lens cap, a clock face whose hand sweeps round, Nadar's pocket watch, a grey beard that
// grows on the helper, the water gushing from the tap and dripping from the pipe, the blur of a moving helper.
// Cards that arrive mid-shot grow in (never pop), or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, townsfolk, fxBurst, fxPuff, fxSplash } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import { LENS_AT, CBUCKET, JARS } from "./town";
import {
  SHOTS, T, CART, PAVILION, FOUNTAIN, STUDIO, QCART, NADAR_CAM, NADAR_DOOR, DUMMIES, smooth, clamp01,
  T_DARKEST, T_STILL, T_MINUTES, T_NADAR, T_BORED, T_SUNSHINE, T_BONES, T_WEAK, T_SUN, T_JARS, T_ACID, T_POWER, T_BLAZING,
  T_STREET, T_WIRES, T_STAIRS, T_GLARE, T_WALLS, T_CAP, T_LENS, T_EIGHTEEN2, T_STILL2, T_GRUMBLED, T_GROWING, T_OLD,
  T_BUCKET, T_GUSHES, T_SECOND, T_DRIPS, T_MOVE, T_BLUR, T_DUMMIES, T_QUARRY, T_HAULING, T_CARTS, T_CROWDS, T_TOURS,
  T_BELOW, T_PATIENT, T_NEVER, T_BREATH, T_EIGHTEEN,
} from "./story";

const NADAR: Outfit = { jacket: "#2e3448", pants: "#3a3440", boots: "#1e1a18", hat: "hair", hair: "#c0602e", moustache: "#b4552a", skin: SKINS[1], buttons: "#c8b070" };
const HELPERS: Outfit[] = [
  { jacket: "#c8b08a", pants: "#4a4a52", boots: "#2a2420", hat: "cap", cap: "#3a3430", skin: SKINS[2], belt: "#5a3a24" },
  { jacket: "#9a8a6a", pants: "#3a3a40", boots: "#2a2420", hat: "cap", cap: "#5a4a3a", skin: SKINS[3], moustache: "#3a2a20", build: "stout" },
];
const WAX = "#ead6b4";
const BARE: Outfit = { jacket: "#d6c6a6", pants: "#cdbd9c", boots: "#a89878", skin: WAX };
const WORKERS: Outfit[] = [
  { jacket: "#9a7a5a", pants: "#4a4a52", boots: "#2a2420", hat: "cap", cap: "#5a4a3a", skin: WAX, belt: "#5a3a24" },
  { jacket: "#7a6a5a", pants: "#5a4a3a", boots: "#2a2420", hat: "cap", cap: "#3a3430", skin: WAX, build: "stout" },
];
const GIRL: Outfit = { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#5a3b2a", hat: "bonnet", dress: "#d0705a", skin: SKINS[0], build: "kid" };
const GUIDE: Outfit = { jacket: "#5a3a2a", pants: "#3a3440", boots: "#1e1a18", hat: "tophat", skin: SKINS[3], moustache: "#4a3426", build: "stout" };
const FOLK: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
const I_NADAR = 1, I_H0 = 2, I_H1 = 3, I_GIRL = 6, I_GUIDE = 7;

// ---------------- drawings ----------------
/** a candle in a brass holder with its flame (100 x 200) */
const drawCandle = (p: Pen, k: number) => {
  p.ell(50, 186, 40, 10, "#c89a3c", 5);
  p.poly([[38, 100], [62, 100], [62, 182], [38, 182]], "#f4ecd8", 5);
  p.stroke([[50, 100], [50, 88]], 4, INK);
  p.poly([[50, 20 + 6 * k], [66, 62], [58, 86], [42, 86], [34, 62]], "#ffd36a", 4);
  p.poly([[50, 50 + 4 * k], [57, 70], [50, 82], [43, 70]], "#fff3c8");
};
/** bubbles rising in a jar (80 x 120) */
const drawBubbles = (p: Pen, k: number) => { for (let i = 0; i < 5; i++) { const y = 110 - (((k + i / 5) % 1) * 100); p.ell(20 + ((i * 23) % 44), y, 6 + (i % 3) * 2, 6 + (i % 3) * 2, "#e8fff8", 3); } };
/** a coil of wire over a shoulder (200 x 200) */
const drawCoil = (p: Pen) => { for (let i = 0; i < 4; i++) p.ell(100, 100, 80 - i * 9, 66 - i * 7, null, 8, 0, 360); p.ell(100, 100, 82, 68, null, 4); };
/** the brass lens cap held up (120 x 120) */
const drawCap = (p: Pen) => { p.ell(60, 60, 48, 48, "#2a2628", 6); p.ell(60, 60, 30, 30, "#4a4448", 3); p.ell(48, 48, 8, 8, "#8a8488"); };
/** a clock face with its minute hand at fraction k of an hour (240 x 240) */
const drawClock = (p: Pen, k: number) => {
  p.ell(120, 120, 104, 104, "#f6efdc", 9);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.stroke([[120 + 82 * Math.sin(a), 120 - 82 * Math.cos(a)], [120 + 94 * Math.sin(a), 120 - 94 * Math.cos(a)]], 6); }
  // the swept part of the hour: a soft orange wedge from twelve to the hand
  const pts: [number, number][] = [[120, 120]];
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * k * Math.PI * 2; pts.push([120 + 76 * Math.sin(a), 120 - 76 * Math.cos(a)]); }
  if (k > 0.01) p.poly(pts, "#f0b060");
  const a = k * Math.PI * 2;
  p.stroke([[120, 120], [120 + 80 * Math.sin(a), 120 - 80 * Math.cos(a)]], 10);
  p.stroke([[120, 120], [120 + 46 * Math.sin(a / 12 + 1), 120 - 46 * Math.cos(a / 12 + 1)]], 12);
  p.ell(120, 120, 12, 12, INK);
};
/** a grey beard that grows longer with k (200 x 240), hung under a chin */
const drawBeard = (p: Pen, k: number) => {
  const L = 40 + 180 * k;
  p.poly([[20, 10], [180, 10], [170, 10 + L * 0.6], [130, 10 + L], [100, 14 + L * 1.02], [70, 10 + L], [30, 10 + L * 0.6]], "#d8d6d2", 6);
  for (let i = 0; i < 4; i++) p.stroke([[60 + i * 26, 30], [64 + i * 24, 10 + L * 0.8]], 3, "#a8a6a2");
};
/** a pocket watch on its chain (140 x 180) */
const drawWatch = (p: Pen) => { p.stroke([[70, 6], [70, 40]], 5, "#c89a3c"); p.ell(70, 108, 56, 56, "#c89a3c", 6); p.ell(70, 108, 42, 42, "#f6efdc", 4); p.stroke([[70, 108], [70, 76]], 5); p.stroke([[70, 108], [94, 116]], 5); };
/** a gushing stream of water from a spout (120 x 400) */
const drawGush = (p: Pen, k: number) => {
  p.poly([[40, 0], [80, 0], [92, 340], [28, 340]], "#8fc4e8", 5);
  for (let i = 0; i < 4; i++) { const y = ((k + i / 4) % 1) * 320; p.stroke([[52, y], [54, y + 40]], 5, "#e8f6ff"); }
  p.ell(60, 360, 56, 26, "#cfeaff", 5);
};
/** a single drop (60 x 100) */
const drawDrop = (p: Pen) => p.poly([[30, 6], [50, 60], [44, 86], [30, 94], [16, 86], [10, 60]], "#8fc4e8", 4);
/** motion streaks (300 x 200): the helper's blur */
const drawStreaks = (p: Pen) => { for (let i = 0; i < 4; i++) p.stroke([[20 + i * 8, 40 + i * 40], [280 - i * 12, 40 + i * 40]], 8, "#f6efdc"); };
/** a photograph print in a frame held up (200 x 160) */
const drawPrint = (p: Pen) => {
  p.poly([[6, 6], [194, 6], [194, 154], [6, 154]], "#c89a3c", 6);
  p.poly([[22, 22], [178, 22], [178, 138], [22, 138]], "#d9c49a", 3);
  p.poly([[40, 138], [40, 70], [100, 36], [160, 70], [160, 138]], "#8a6a48");
  p.poly([[84, 138], [84, 92], [100, 82], [116, 92], [116, 138]], "#4a3426");
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = 0, shadow = true, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  if (shadow) blob(out, x, y, z, scale);
};
/** a dummy: never blinks, never changes face */
const dummy = (cam: CamInfo, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, extra: FrontOpts = {}, roll = 0) => {
  const pl = person(cam, who(i, o, okey), x, 0, z, { side: false, mirror: false }, { mode: "stand", expr: "neutral", blink: 0, ...extra }, {}, 1);
  if (roll) pl.roll = roll;
  out.places.push(pl);
  blob(out, x, 0, z, 1);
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
/** a candle held at (x, y, z), flickering */
const candle = (out: Stage, t: number, x: number, y: number, z: number, s = 1, i = 0) => {
  const k = q((Math.sin(t * 17 + i * 2) + 1) / 2, 4);
  card(out, `candle${k}`, 100, 200, (p) => drawCandle(p, k), x, y, z, 0.13 * s, 0.26 * s);
};
const L = (x: number, z: number): [number, number] => { const p = T(x, 0, z); return [p[0], p[2]]; };
/** beside a person on screen (toward the camera's right by dr metres) */
const side = (cam: CamInfo, x: number, z: number, dr: number): [number, number] => [x + cam.right.x * dr, z + cam.right.z * dr];
/** a step from (x, z) toward the lens (so a held card sits in front of its holder) */
const toCam = (cam: CamInfo, x: number, z: number, d: number): [number, number] => { const dx = cam.pos.x - x, dz = cam.pos.z - z, n = Math.hypot(dx, dz) || 1; return [x + (dx / n) * d, z + (dz / n) * d]; };

/** the dressed dummies posed at the quarry cart, hauling */
const posedDummies = (cam: CamInfo, out: Stage) => {
  DUMMIES.forEach(([dx, , dz], k) => { const [x, z] = L(dx, dz); dummy(cam, out, 30 + k, WORKERS[k], `w${k}`, x, z, { wave: k ? 0.55 : 0.75, tilt: k ? -4 : 5 }); });
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  if (id === 1) { // hook: Nadar at his camera, the lamp blazing at the crypt; the workmen at the cart beyond
    posedDummies(cam, out);
    const [x, z] = L(NADAR_CAM[0], NADAR_CAM[2]);
    front(cam, t, out, I_NADAR, NADAR, "nadar", x, z, at(t, T_DARKEST) ? "grin" : "smile", { look: 0.6 });
    burst(out, t, T_DARKEST - 0.05, ...T(-3.35, 2.25, 29.75), 1.4, "#fff3b0");
    return;
  }
  if (id === 2) { // the workmen hold perfectly still; a clock face sweeps a quarter-hour and more above them
    posedDummies(cam, out);
    const g = grow(t, T_EIGHTEEN - 0.1, 0.4), k = clamp01((t - T_EIGHTEEN) / 1.2) * 0.3;
    const [x, z] = L(1.7, 37.6);
    if (t > T_EIGHTEEN - 0.2) card(out, `clock${q(k, 30)}`, 240, 240, (p) => drawClock(p, q(k, 30)), x, 2.45, z, 0.75 * g, 0.75 * g);
    void T_STILL; void T_MINUTES;
    return;
  }
  if (id === 3) { // the street: Nadar at his studio door, customers in their best; he yawns on "bored"
    const [x, , z] = NADAR_DOOR;
    front(cam, t, out, I_NADAR, NADAR, "nadar", x, z, at(t, T_SUNSHINE) ? "stern" : at(t, T_BORED) ? "dazed" : "smile_closed", { look: -0.3 });
    for (let k = 0; k < 3; k++) front(cam, t, out, 60 + k, FOLK[k], `f${k}`, STUDIO[0] - 1.6 - k * 1.1, STUDIO[2] + 6.0 + (k % 2) * 0.5, "smile", { look: 0.4 });
    for (let k = 0; k < 2; k++) walker(cam, t, out, 64 + k, FOLK[3 + k], `f${3 + k}`, -12 + k * 3 + 1.0 * (t - 7), 1.5 + k * 2.2, 1, 0, (t * 1.4 + k * 0.4) % 1, "smile");
    burst(out, t, T_BORED - 0.05, x, 2.3, z, 1.2, "#e0f0ff");
    return;
  }
  if (id === 4) { // the gallery: Nadar and his helper walk in by candlelight between the walls of bones
    const w = t - 10.6;
    const [x, z] = L(-0.5, 4.5 + 0.9 * w), [x2, z2] = L(0.6, 3.2 + 0.9 * w);
    walker(cam, t, out, I_NADAR, NADAR, "nadar", x, z, 0, 1, (t * 1.3) % 1, at(t, T_BONES) ? "nervous" : "neutral");
    walker(cam, t, out, I_H0, HELPERS[0], "h0", x2, z2, 0, 1, (t * 1.3 + 0.4) % 1, "nervous");
    const [cx, cz] = side(cam, x, z, 0.32);
    candle(out, t, cx, 1.2, cz, 1, 0);
    return;
  }
  if (id === 5) { // Nadar with his weak candle; on "sun" the helper switches on the lamp: everything blazes
    const [x, z] = L(-0.2, 11.6);
    front(cam, t, out, I_NADAR, NADAR, "nadar", x, z, at(t, T_SUN) ? "laugh" : at(t, T_WEAK) ? "stern" : "neutral", {});
    const [cx, cz] = side(cam, x, z, 0.34);
    candle(out, t, cx, 1.15, cz, 1, 1);
    const [gx, gz] = L(-0.5, 9.4);
    if (at(t, T_SUN)) burst(out, t, T_SUN - 0.05, gx, 2.0, gz, 3.4, "#fff3b0");
    return;
  }
  if (id === 6) { // the battery cart: rows of jars of metal and acid, bubbling; a helper wires them up; sparks on "power"
    const [hx, hz] = [CART[0] + 2.0, CART[2] + 0.9];
    front(cam, t, out, I_H1, HELPERS[1], "h1", hx, hz, at(t, T_BLAZING) ? "grin" : at(t, T_ACID) ? "nervous" : "neutral", { look: -0.4 });
    const g = grow(t, T_JARS - 0.2, 0.5);
    JARS.forEach(([jx, , jz], k) => { if (k % 2 === 0) { const kq = q((t * 0.9 + k * 0.13) % 1, 8); card(out, `bub${kq}`, 80, 120, (p) => drawBubbles(p, kq), jx, 1.0, jz + 0.16, 0.18 * g, 0.27 * g, true); } });
    burst(out, t, T_POWER - 0.05, CART[0] + 1.1, 1.35, CART[2], 0.9, "#fff3b0");
    burst(out, t, T_BLAZING - 0.05, CART[0] - 0.2, 1.45, CART[2], 1.6, "#fff3b0");
    return;
  }
  if (id === 7) { // the cart left in the street; the helpers carry the wire in at the pavilion door and down the stairs
    const [px, , pz] = PAVILION;
    front(cam, t, out, I_H1, HELPERS[1], "h1", CART[0] + 0.8, CART[2] + 1.3, at(t, T_STREET) ? "grin" : "smile", { look: 0.5 });
    const w = clamp01((t - 25.2) / 2.4);
    const hx = CART[0] + 2.6 + (px - CART[0] - 2.6) * w, hz = CART[2] - 0.2 + (pz + 3.0 - CART[2] + 0.2) * w;
    walker(cam, t, out, I_H0, HELPERS[0], "h0", hx, hz, px - CART[0], pz - CART[2], (t * 1.5) % 1, "stern");
    card(out, "coil", 200, 200, drawCoil, hx + cam.right.x * 0.25, 1.35, hz + cam.right.z * 0.25 + 0.1, 0.5, 0.5);
    for (let k = 0; k < 2; k++) walker(cam, t, out, 64 + k, FOLK[k + 1], `f${k + 1}`, 8 + k * 2.5 + 0.9 * (t - 25), 3.5 + k * 2.4, 1, 0, (t * 1.4 + k * 0.4) % 1, k ? "shock" : "smile");
    burst(out, t, T_STAIRS - 0.05, px, 1.4, pz + 2.8, 1.6);
    void T_WIRES;
    return;
  }
  if (id === 8) { // Nadar beside his camera, the lamp aimed at the walls; he takes the cap off the lens on "cap"
    const [x, z] = L(NADAR_CAM[0], NADAR_CAM[2]);
    const off = at(t, T_CAP);
    front(cam, t, out, I_NADAR, NADAR, "nadar", x, z, off ? "grin" : at(t, T_GLARE) ? "smile" : "neutral", { wave: off ? 0.7 : 0 });
    const lx = LENS_AT, [cx, cz] = L(lx[0], lx[2]);
    const u = clamp01((t - T_CAP + 0.07) / 0.4);
    const [kx, kz] = toCam(cam, cx + (x - cx) * 0.8 * u, cz + (z - cz) * 0.8 * u, 0.25);
    card(out, "cap", 120, 120, drawCap, kx, lx[1] - 0.1 * u, kz, 0.2, 0.2);
    burst(out, t, T_WALLS - 0.05, ...T(0.5, 1.2, 38.5), 2.6, "#fff3b0");
    burst(out, t, T_LENS - 0.05, cx, lx[1], cz + 0.1, 0.9);
    void T_GLARE;
    return;
  }
  if (id === 9) { // the helper poses at the cart; the clock sweeps; he trembles, grumbles, and a grey beard grows
    const [dx, dz] = L(DUMMIES[1][0], DUMMIES[1][2]);
    dummy(cam, out, 31, WORKERS[1], "w1", dx, dz, { wave: 0.55, tilt: -4 });
    const [x, z] = L(DUMMIES[0][0], DUMMIES[0][2]);
    const shake = at(t, T_STILL2) ? 0.03 * Math.sin(t * 40) : 0;
    front(cam, t, out, I_H0, HELPERS[0], "h0", x + shake, z, at(t, T_GRUMBLED) ? "pained" : at(t, T_STILL2) ? "nervous" : "stern", { wave: 0.75, tilt: 5 });
    const k = 0.05 + clamp01((t - 31.6) / 6.5) * 0.25, g = grow(t, T_EIGHTEEN2 - 0.3, 0.4);
    const [ckx, ckz] = L(1.7, 37.6);
    if (t > T_EIGHTEEN2 - 0.37) card(out, `clock${q(k, 30)}`, 240, 240, (p) => drawClock(p, q(k, 30)), ckx, 2.45, ckz, 0.75 * g, 0.75 * g);
    const bg = clamp01((t - T_GROWING + 0.07) / 1.0);
    const [bx, bz] = toCam(cam, x + shake, z, 0.15);
    const bh = 0.5 * (0.3 + 0.7 * bg);
    if (bg > 0) card(out, `beard${q(bg, 12)}`, 200, 240, (p) => drawBeard(p, q(bg, 12)), bx, 1.53 - bh / 2, bz, 0.36, bh);
    void drawWatch;
    burst(out, t, T_OLD - 0.05, x, 1.9, z, 1.2, "#e0f0ff");
    return;
  }
  if (id === 10) { // the analogy: a girl's bucket under the fountain's tap; the tap gushes and it fills in a second
    const [fx, , fz] = FOUNTAIN;
    front(cam, t, out, I_GIRL, GIRL, "girl", fx + 1.0, fz + 1.4, at(t, T_SECOND) ? "laugh" : at(t, T_GUSHES) ? "shock" : "smile", {});
    if (at(t, T_GUSHES)) { const g = grow(t, T_GUSHES, 0.25), kq = q((t * 3) % 1, 6); card(out, `gush${kq}`, 120, 400, (p) => drawGush(p, kq), fx, 1.38 - 0.5 * g, fz + 0.8, 0.12, 1.0 * g, true); }
    else if (t > T_BUCKET) for (let k = 0; k < 2; k++) { const u = ((t - T_BUCKET) * 1.2 + k / 2) % 1; card(out, "drop", 60, 100, drawDrop, fx, 1.3 - 0.8 * u * u, fz + 0.8, 0.06, 0.1, true); }
    for (let k = 0; k < 2; k++) puff(out, t, T_SECOND + k * 0.15, fx - 0.2 + 0.4 * k, 0.5, fz + 0.9, 0.5, 0.6);
    burst(out, t, T_SECOND - 0.05, fx, 0.7, fz + 0.9, 1.0, "#e0f0ff");
    return;
  }
  if (id === 11) { // the crypt: a drop at a time into a bucket under the pipe; the helper who moves becomes a blur
    const [bx, bz] = L(CBUCKET[0], CBUCKET[2]);
    for (let k = 0; k < 2; k++) { const u = ((t - 44.4) * 0.7 + k / 2) % 1; card(out, "drop", 60, 100, drawDrop, bx, 3.2 - 2.8 * u * u, bz, 0.06, 0.1, true); }
    const [dx, dz] = L(DUMMIES[1][0], DUMMIES[1][2]);
    dummy(cam, out, 31, WORKERS[1], "w1", dx, dz, { wave: 0.55, tilt: -4 });
    const [x, z] = L(DUMMIES[0][0], DUMMIES[0][2]);
    if (!at(t, T_MOVE)) front(cam, t, out, I_H0, HELPERS[0], "h0", x, z, "stern", { wave: 0.75, tilt: 5 });
    else {
      const sw = Math.sin((t - T_MOVE) * 9);
      for (let k = 0; k < 3; k++) front(cam, t, out, I_H0, HELPERS[0], "h0", x + (k - 1) * 0.22 + 0.05 * sw, z + k * 0.01, k === 1 ? "nervous" : "shock", { tilt: (k - 1) * 6 }, 0, k === 1);
      if (at(t, T_BLUR)) { const g = grow(t, T_BLUR, 0.3); card(out, "streaks", 300, 200, drawStreaks, x, 1.2, z - 0.3, 1.0 * g, 0.66 * g, true); }
    }
    void T_DRIPS;
    return;
  }
  if (id === 12) { // Nadar carries in the bald dummies down the gallery
    const w = t - 49.3;
    const [x, z] = L(-0.4, 12.4 + 1.0 * w);
    walker(cam, t, out, I_NADAR, NADAR, "nadar", x, z, 0, 1, (t * 1.3) % 1, at(t, T_DUMMIES) ? "grin" : "smile");
    const [ax, az] = side(cam, x, z, 0.55), [bx, bz] = L(0.9, 11.4 + 1.0 * w);
    dummy(cam, out, 30, BARE, "bare", ax, az + 0.05, {}, 0.12);
    walker(cam, t, out, I_H1, HELPERS[1], "h1", bx, bz, 0, 1, (t * 1.3 + 0.5) % 1, "nervous");
    dummy(cam, out, 31, BARE, "bare", bx + cam.right.x * 0.55, bz + cam.right.z * 0.55 + 0.05, {}, -0.12);
    burst(out, t, T_DUMMIES - 0.05, ax, 1.8, az, 1.3);
    return;
  }
  if (id === 13) { // dressed as quarry workers, posed hauling the cart; Nadar sets an arm just so
    posedDummies(cam, out);
    const [x, z] = L(-0.8, 35.6);
    front(cam, t, out, I_NADAR, NADAR, "nadar", x, z, at(t, T_CARTS) ? "laugh" : at(t, T_QUARRY) ? "grin" : "smile", { wave: at(t, T_HAULING) ? 0.9 : 0.3 });
    puff(out, t, 50.9, ...([L(DUMMIES[0][0], DUMMIES[0][2])].map(([a, b]) => [a, 1.0, b + 0.2])[0] as [number, number, number]), 1.3, 0.8);
    burst(out, t, T_CARTS - 0.05, ...T(QCART[0], 1.6, QCART[2]), 2.2);
    return;
  }
  if (id === 14) { // later: crowds at the studio window of catacomb pictures; one holds a print up
    for (let k = 0; k < 5; k++) front(cam, t, out, 60 + k, FOLK[k], `f${k}`, STUDIO[0] - 3.6 + k * 0.9, STUDIO[2] + 5.6 + (k % 2) * 0.7, at(t, T_CROWDS) ? (k % 2 ? "shock" : "grin") : "smile", { look: -0.5 });
    const [x, , z] = NADAR_DOOR;
    front(cam, t, out, I_NADAR, NADAR, "nadar", x + 0.6, z, at(t, T_CROWDS) ? "laugh" : "grin", { wave: 0.6 });
    for (let k = 0; k < 2; k++) walker(cam, t, out, 66 + k, FOLK[5 - k], `f${5 - k}`, 9 - k * 2.4 - 1.0 * (t - 54.5), 2.6 + k * 2.0, -1, 0, (t * 1.4 + k * 0.4) % 1, "smile");
    const g = grow(t, T_CROWDS - 0.2, 0.4);
    card(out, "print", 200, 160, drawPrint, STUDIO[0] - 0.9, 2.25, STUDIO[2] + 5.9, 0.5 * g, 0.4 * g);
    burst(out, t, T_CROWDS - 0.05, STUDIO[0] - 2.0, 2.6, STUDIO[2] + 4.3, 2.4);
    return;
  }
  if (id === 15) { // a tour comes down the gallery by candlelight behind its guide
    const w = t - 57.2;
    const [gx, gz] = L(0, 7.0 + 1.0 * w);
    walker(cam, t, out, I_GUIDE, GUIDE, "guide", gx, gz, 0, 1, (t * 1.3) % 1, at(t, T_TOURS) ? "grin" : "smile");
    const [cx, cz] = side(cam, gx, gz, 0.34);
    candle(out, t, cx, 1.25, cz, 1, 2);
    for (let k = 0; k < 4; k++) {
      const [x, z] = L((k % 2 ? 0.75 : -0.75), 5.2 - Math.floor(k / 2) * 1.4 + 1.0 * w);
      walker(cam, t, out, 60 + k, FOLK[k], `f${k}`, x, z, 0, 1, (t * 1.3 + k * 0.25) % 1, k % 2 ? "nervous" : "smile");
      if (k % 2 === 0) { const [sx, sz] = side(cam, x, z, 0.3); candle(out, t, sx, 1.15, sz, 0.9, 3 + k); }
    }
    void T_BELOW;
    return;
  }
  // id 16 (end): the dummies still haul the cart, perfectly still, as they will forever
  posedDummies(cam, out);
  burst(out, t, T_BREATH - 0.05, ...([L(DUMMIES[0][0], DUMMIES[0][2])].map(([a, b]) => [a, 2.1, b])[0] as [number, number, number]), 1.3, "#e0f0ff");
  void T_NADAR; void fxSplash; void T_SUN; void T_BLUR; void T_PATIENT; void T_NEVER;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
