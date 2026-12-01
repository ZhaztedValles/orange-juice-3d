// The cast and hand-drawn props of "Russia Laid a Railway Across a Frozen Lake" (Lake Baikal, 1904): Prince Khilkov
// (top hat, fur-collared dark coat, white moustache), soldiers in grey-green greatcoats, the rail gang, the teamsters
// who lead the horses, the engine driver, a boy and his mother at the trampoline, and a man in Japan looking at a war
// print. The horses are side-view drawings (walking, proud, startled, sheepish). The drawn props: the memory bubble
// (an American engine and a young workman), a hammer, a mug of tea, the crossed-out engine, a question mark, the cart
// with a heavy iron weight, the torn mat, the woodblock-style print, steam and smoke puffs, bursts. Every prop is an
// unlit ink-outlined drawing; cards that arrive mid-shot grow in, and leave on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, SideOpts, KID, townsfolk, fxBurst, fxPuff } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  D0, SHOTS, RAIL_Y, LAY_X, FERRY, HUTS, HUT_Z, TRAMP, PRINT, KHIL, HORSE_DX, N_FAR, WALK, smooth, clamp01,
  wagonX, sledX, locoX, farX, kidY, matDip, cartU, torn, F_ENGINES,
  T_FROZEN, T_HORSES, T_JAPAN, T_STOPS, T_DEAD, T_BAIKAL, T_GUN, T_ACROSS, T_THICK, T_BREAK, T_KHILKOV, T_RUNS, T_AMERICAN,
  T_WORKMAN, T_LAID, T_ICE2, T_HUTS, T_MARCH, T_HOT, T_TEA, T_ROLL, T_NO, T_FRONT, T_HORSES2, T_ONE, T_PIECES,
  T_TRAMPOLINE, T_SPREAD, T_BENDS, T_PUT, T_TONS, T_TEARS, T_LONGEST, T_POWER, T_PRINTS, T_TRAIN, T_SINKING, T_ICE3,
  T_AMERICAN2, T_OWN, T_SPEED, T_HORSE2,
} from "./story";

const Y = D0, INKC = "#241726";
const rad = (d: number) => (d * Math.PI) / 180;
const KHILO: Outfit = { jacket: "#2a2a34", pants: "#2e2a34", boots: "#1e1a1e", hat: "tophat", buttons: "#e8c45a", moustache: "#ecebe6", build: "stout", skin: SKINS[0] };
const SOLDIER = [0, 1, 2, 3, 4, 5].map((v): Outfit => ({ jacket: ["#6a6e58", "#626a56", "#70725e"][v % 3], pants: "#3d4440", boots: INKC, hat: "cap", cap: "#3a4434",
  belt: "#4a3a2a", buttons: "#c9b46a", rifle: true, moustache: v % 2 ? "#5a3a2a" : undefined, skin: SKINS[v % 4] }));
const WORK = [0, 1].map((v): Outfit => ({ jacket: ["#7a5a3e", "#5a4a5e"][v], pants: "#4a4a52", boots: "#3a2a20", hat: "cap", cap: "#4f4438", moustache: v ? "#5a3a2a" : undefined, skin: SKINS[(v + 2) % 4] }));
const TEAM: Outfit = { jacket: "#a0784a", pants: "#4a4a52", boots: "#2a2220", hat: "cap", cap: "#5a4632", moustache: "#6a4a32", skin: SKINS[1] };
const DRIVER: Outfit = { jacket: "#4a5a72", pants: "#3a4456", boots: "#2a2228", hat: "cap", cap: "#5a6a80", moustache: "#5a3a2a", skin: SKINS[2] };
const MOTHER = townsfolk(1);
const BOY: Outfit = { ...KID, jacket: "#3f8f6a", cap: "#f2c14e", skin: SKINS[2] };
const VIEWER: Outfit = { jacket: "#2f3f6a", pants: "#3a3440", boots: "#1e1a1e", hat: "hair", hair: "#1e1a20", skin: SKINS[1] };

// ---------------- drawings ----------------
const mixDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16), k = 0.72;
  const r = Math.round(((n >> 16) & 255) * k), gg = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return "#" + [r, gg, b].map((v) => v.toString(16).padStart(2, "0")).join("");
};
type Mood = "proud" | "wide" | "sheepish";
type HorseOpts = { coat: string; phase: number; mood: Mood; nod?: number; flip: boolean };
/** a draught horse in side view on a 640 x 480 canvas, facing right (or flipped), hooves on y = 468: walking (phase
 *  >= 0) or standing; a padded collar and a blanket instead of a saddle */
const drawHorse = (p: Pen, o: HorseOpts) => {
  const g = p.g;
  g.save();
  if (o.flip) { g.translate(640, 0); g.scale(-1, 1); }
  const coat = o.coat, dark = "#2a1d1a", by = 250;
  const legs: [number, number, boolean][] = [[215, 0.5, false], [395, 0, false], [240, 0, true], [420, 0.5, true]];
  for (const [x, ph, near] of legs) {
    const s = o.phase >= 0 ? Math.sin((o.phase + ph) * Math.PI * 2) : 0, fx = x + 22 * s, lift = o.phase >= 0 ? Math.max(0, -Math.cos((o.phase + ph) * Math.PI * 2)) * 12 : 0;
    p.stroke([[x, by + 40], [x + 5 * s, by + 130], [fx, 462 - lift]], 28, near ? coat : mixDark(coat));
    p.ell(fx + 4, 466 - lift, 20, 10, dark, 4);
    p.ell(fx + 2, 448 - lift, 18, 8, "#e8e0d0", 0); // feathered fetlocks
  }
  p.line([[118, by - 40], [96, by + 40], [104, by + 120]], dark, 22);
  const head = rad(o.mood === "sheepish" ? 16 : -6 * (o.nod ?? 0));
  p.rot = [head, 420, by - 40];
  p.poly([[380, by - 30], [455, by - 168], [505, by - 150], [480, by + 20]], coat, 8);
  p.rot = null;
  p.ell(310, by, 180, 86, coat, 9);
  p.poly([[230, by - 82], [350, by - 82], [356, by + 20], [224, by + 20]], "#7a2e34", 7); // a blanket against the cold
  p.line([[228, by - 30], [352, by - 30]], "#e8c45a", 6, false);
  p.rot = [head, 420, by - 40];
  p.ell(440, by - 70, 34, 70, "#5a3a26", 7); // the padded collar
  p.poly([[440, by - 150], [470, by - 196], [505, by - 160]], mixDark(coat), 6);
  p.poly([[470, by - 182], [560, by - 120], [578, by - 96], [560, by - 78], [482, by - 112]], coat, 8);
  p.ell(566, by - 96, 18, 15, "#4a3a36", 5);
  p.line([[400, by - 60], [450, by - 168], [478, by - 178]], dark, 16);
  const ex = 500, ey = by - 140;
  if (o.mood === "wide") { p.ell(ex, ey, 16, 16, "#ffffff", 4); p.dot(ex + 3, ey, 5, INKC); }
  else if (o.mood === "sheepish") { p.ell(ex, ey + 2, 11, 9, "#ffffff", 4); p.dot(ex + 2, ey + 4, 5, INKC); p.stroke([[ex - 13, ey - 6], [ex + 12, ey - 3]], 6, INKC); }
  else { p.ell(ex, ey, 11, 11, "#ffffff", 4); p.dot(ex + 3, ey + 1, 6, INKC); }
  p.rot = null;
  g.restore();
};
/** the memory bubble (420 x 320): a thought cloud, an American engine with a big funnel stack and a cowcatcher, and a
 *  young workman with a wrench beside it */
const drawMemory = (p: Pen) => {
  for (const [x, y, r] of [[120, 150, 100], [220, 110, 110], [310, 150, 96], [210, 210, 110], [110, 220, 70], [320, 230, 70]] as const) p.ell(x, y, r, r * 0.78, "#fbf6ea", 8);
  for (const [x, y, r] of [[120, 150, 92], [220, 110, 102], [310, 150, 88], [210, 210, 102], [110, 220, 62], [320, 230, 62]] as const) p.ell(x, y, r, r * 0.74, "#fbf6ea", 0);
  p.poly([[110, 230], [300, 230], [300, 170], [110, 170]], "#2f3a5a", 6); // boiler
  p.poly([[96, 232], [96, 120], [160, 120], [160, 232]], "#8a3a2e", 6); // cab
  p.poly([[100, 120], [156, 120], [164, 106], [92, 106]], "#3a3036", 5);
  p.poly([[262, 170], [250, 96], [306, 96], [288, 170]], "#2a2628", 6); // funnel stack
  p.poly([[300, 236], [340, 262], [300, 262]], "#8a3a2e", 5); // cowcatcher
  for (const [x, r] of [[140, 26], [196, 26], [276, 16]] as const) { p.ell(x, 250, r, r, "#8a3a2e", 5); p.dot(x, 250, 5, INKC); }
  p.ell(372, 176, 16, 18, "#f1c49a", 4); // the workman's head and cap
  p.poly([[356, 166], [388, 166], [384, 152], [360, 152]], "#4f4438", 4);
  p.poly([[358, 194], [386, 194], [390, 250], [354, 250]], "#3f6fa0", 5);
  p.line([[388, 206], [408, 186]], "#8a8f98", 7);
  for (const [x, y, r] of [[60, 300, 14], [36, 316, 8]] as const) p.ell(x, y, r, r, "#fbf6ea", 5);
};
/** a sledgehammer (240 x 120), head on the right */
const drawHammer = (p: Pen) => { p.line([[12, 66], [176, 60]], "#8a6440", 12); p.poly([[168, 26], [232, 26], [232, 96], [168, 96]], "#4a4a54", 7); };
/** a steaming tin mug of tea (160 x 200) */
const drawTea = (p: Pen) => {
  p.poly([[34, 190], [26, 90], [126, 90], [118, 190]], "#9aa4b4", 7);
  p.arc(132, 140, 24, 30, -80, 80, 9, INKC);
  p.ell(76, 92, 50, 10, "#a8643a", 5);
  for (const x of [52, 80, 104]) p.stroke([[x, 72], [x - 10, 46], [x + 4, 22], [x - 6, 4]], 6, "#f4f2ee");
};
/** a little locomotive (320 x 220) crossed out in red */
const drawNoEngine = (p: Pen) => {
  p.poly([[70, 160], [240, 160], [240, 100], [70, 100]], "#2f5a46", 6);
  p.poly([[40, 165], [40, 50], [100, 50], [100, 165]], "#2f5a46", 6);
  p.poly([[200, 100], [192, 50], [232, 50], [226, 100]], "#2a2628", 5);
  for (const x of [80, 140, 210]) p.ell(x, 180, 22, 22, "#8a3a2e", 5);
  const g = p.g; g.lineCap = "round";
  for (const [w, c] of [[36, INKC], [22, "#d6453a"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(30, 20); g.lineTo(290, 200); g.moveTo(290, 20); g.lineTo(30, 200); g.stroke(); }
};
/** a big question mark (160 x 220) */
const drawQ = (p: Pen) => {
  const g = p.g; g.font = "bold 200px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 14; g.strokeStyle = INKC; g.strokeText("?", 80, 116); g.fillStyle = "#f0b83a"; g.fillText("?", 80, 116);
};
/** a little cart on four tiny wheels carrying a huge iron weight (260 x 260) */
const drawCart = (p: Pen) => {
  p.ell(130, 46, 34, 28, null, 0); p.arc(130, 46, 34, 28, 180, 360, 12, "#3a3a44");
  p.poly([[50, 196], [74, 60], [186, 60], [210, 196]], "#4a4a54", 8);
  p.line([[84, 84], [176, 84]], "#6a6a76", 6, false);
  p.poly([[30, 196], [230, 196], [230, 218], [30, 218]], "#8a5a34", 6);
  for (const x of [52, 96, 164, 208]) { p.ell(x, 232, 14, 14, "#2a2628", 4); p.dot(x, 232, 4, "#c9b46a"); }
};
/** the torn mat (400 x 200): ragged shreds flapping, frame v */
const drawShreds = (p: Pen, v: number) => {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + v * 0.2, cx = 200 + Math.cos(a) * 150, cy = 100 + Math.sin(a) * 60;
    p.rot = [a + Math.sin(v + i) * 0.3, cx, cy];
    p.poly([[cx - 26, cy - 8], [cx + 22, cy - 12], [cx + 8, cy + 4], [cx + 26, cy + 14], [cx - 20, cy + 10]], "#2a2c3a", 4);
    p.rot = null;
  }
};
/** the war print (600 x 440): paper with a dark border, a pale sky, mountains, the cracked ice of the lake, a Russian
 *  engine and two cars tilting into black water, splashes and broken slabs; drawn in our own flat style */
const drawPrint = (p: Pen) => {
  p.poly([[0, 0], [600, 0], [600, 440], [0, 440]], "#2a2226", 0);
  p.poly([[16, 16], [584, 16], [584, 424], [16, 424]], "#efe2c2", 4);
  p.poly([[16, 150], [120, 80], [200, 140], [300, 60], [420, 130], [500, 90], [584, 140], [584, 190], [16, 190]], "#7a8aa6", 5);
  p.poly([[16, 190], [584, 190], [584, 424], [16, 424]], "#dfe8ee", 5);
  p.poly([[150, 300], [230, 250], [420, 262], [480, 330], [380, 400], [190, 392]], "#1e2a40", 6); // the hole in the ice
  for (const [x, y, a] of [[170, 286, -0.5], [440, 300, 0.6], [300, 392, 0.1], [220, 380, -0.3]] as const) {
    p.rot = [a, x, y]; p.poly([[x - 40, y - 12], [x + 40, y - 12], [x + 40, y + 12], [x - 40, y + 12]], "#f4f8fb", 5); p.rot = null;
  }
  p.rot = [-0.42, 300, 300];
  p.poly([[230, 330], [380, 330], [380, 270], [230, 270]], "#2f5a46", 6); // the engine going in nose first
  p.poly([[200, 336], [200, 236], [252, 236], [252, 336]], "#2f5a46", 6);
  p.poly([[350, 270], [344, 222], [376, 222], [372, 270]], "#2a2628", 5);
  p.poly([[96, 330], [192, 330], [192, 262], [96, 262]], "#8a4a32", 6); // a car still on the ice
  p.rot = null;
  for (const [x, y] of [[420, 250], [460, 280], [380, 236]] as const) p.ell(x, y, 22, 14, "#f4f8fb", 4);
  p.ell(500, 70, 40, 40, "#d6453a", 0); // a red sun
  for (let i = 0; i < 4; i++) p.line([[40 + i * 14, 40], [40 + i * 14, 120]], "#2a2226", 4, false); // a column of writing
};
/** a teamster's whip-less lead rope is implied by the horse's head being near his; no extra card */

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = Y + 0.04, shadow = true) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, 1));
  if (shadow) blob(out, x, y, z, 1);
};
/** someone walking along x (dir +1 / -1) at v m/s: side view (or front stroll when seen head-on) */
const walk = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dir: number, v: number, expr: Expr, y = Y + 0.04) => {
  const vw = viewOf(cam, x, z, dir, 0), phase = (t * v * 1.25 + (i % 5) * 0.17) % 1;
  if (vw.side) {
    const so: SideOpts = { mode: "march", phase, expr, blink: lidAt(t, i), stride: Math.max(0.3, vw.fs) * Math.min(1, v / 1.6) };
    out.places.push(person(cam, who(i, o, okey), x, y, z, { side: true, mirror: vw.mirror }, {}, so));
  } else out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stroll", phase, expr, blink: lidAt(t, i) }, {}));
  blob(out, x, y, z);
};
const grow = (t: number, t0: number, d = 0.6) => smooth((t - t0 + 0.07) / d);
const card = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false, rot = 0) => {
  if (w > 0.004 && h > 0.004) out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft, rot });
};
const burst = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number) => {
  const u = (t - t0 + 1e-6) / 0.5;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15), k = smooth(u / 0.15) * (1 - smooth((u - 0.55) / 0.45));
  card(out, `burst${uq}`, 500, 500, (pn) => fxBurst(pn, uq), x, y, z, s * k, s * k, true);
};
const puffAt = (out: Stage, u: number, x: number, y: number, z: number, s: number) => {
  if (u < 0 || u >= 1) return;
  const uq = q(u, 20);
  card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y, z, s, s, true);
};
const at = (t: number, t0: number) => t >= t0 - 0.07;
/** a rising plume: puffs released every `step` s from (x, y, z), drifting up and along +x */
const plume = (out: Stage, t: number, x: number, y: number, z: number, big = 1, step = 0.3, life = 2.4) => {
  for (let ts = Math.floor((t - life) / step) * step; ts <= t; ts += step) {
    const a = t - ts;
    if (a < 0 || a >= life) continue;
    puffAt(out, a / life, x + a * 0.5, y + a * 1.2, z + a * 0.3, (0.5 + a * 0.9) * big);
  }
};
/** the two horses of a team walking along +x, their centre at x; drawn facing the way they walk on screen */
const team = (cam: CamInfo, out: Stage, t: number, x: number, mood: Mood = "proud", walking = true, nod = 0, coats: [string, string] = ["#8a5a34", "#5a3a26"]) => {
  const flip = cam.right.x < 0, w = 3.0, h = w * 0.75;
  coats.forEach((coat, k) => {
    const z = k ? 0.75 : -0.75, ph = walking ? q((t * WALK * 0.78 + k * 0.37) % 1, 12) : -1, o: HorseOpts = { coat, phase: ph, mood, nod: q(nod, 4), flip };
    const hx = x + (k ? 0.5 : 0);
    out.fx.push({ key: `horse|${coat}|${ph}|${mood}|${o.nod}|${flip}`, cw: 640, ch: 480, draw: (p) => drawHorse(p, o), x: hx, y: Y + h / 2 - 0.04, z, w, h });
    blob(out, hx, Y + 0.02, z, 1.6, 0.8);
  });
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  if (id === 1) { // the hook: a horse team pulls a railway car across the frozen lake, soldiers march beside it
    const wx = wagonX(1, t);
    team(cam, out, t, wx + HORSE_DX, at(t, T_HORSES) ? "wide" : "proud");
    walk(cam, t, out, 60, TEAM, "team", wx + HORSE_DX + 2.2, -2.0, 1, WALK, at(t, T_HORSES) ? "grin" : "stern");
    for (let k = 0; k < 4; k++) walk(cam, t, out, 20 + k, SOLDIER[k], `s${k}`, wx + 3 + k * 2.2, 3.4 + (k % 2) * 0.9, 1, WALK, at(t, T_FROZEN) ? (k % 2 ? "nervous" : "stern") : "stern");
    burst(out, t, T_HORSES - 0.05, wx + HORSE_DX + 0.8, Y + 3.0, -0.6, 2.4);
    for (const k of [0, 1]) puffAt(out, ((t * 0.9 + k * 0.5) % 1), wx + HORSE_DX + 1.9 + (k ? 0.5 : 0), Y + 1.9, k ? 0.75 : -0.75, 0.35); // breath in the cold
    return;
  }
  if (id === 2) { // Baikal station: the train stops dead at the buffer stop; the driver lurches, soldiers on the platform
    const lx = locoX(t);
    front(cam, t, out, 3, DRIVER, "driver", lx - 4.2, -0.75, at(t, T_DEAD) ? "dazed" : at(t, T_STOPS) ? "nervous" : "stern", {}, RAIL_Y + 0.95, false);
    const moving = t < T_DEAD;
    plume(out, t, lx + 4.0, RAIL_Y + 4.9, 0, moving ? 1.1 : 0.8, moving ? 0.2 : 0.4);
    burst(out, t, T_DEAD - 0.05, lx + 6.2, RAIL_Y + 1.2, -1.0, 2.4);
    for (let k = 0; k < 4; k++) front(cam, t, out, 20 + k, SOLDIER[k], `s${k}`, -14 - k * 2.6, -4.2 - (k % 2) * 1.2, at(t, T_DEAD) ? (k % 2 ? "shock" : "nervous") : at(t, T_JAPAN) ? "stern" : "neutral", {});
    void T_BAIKAL;
    return;
  }
  if (id === 3) { // soldiers on the shore with guns; out on the ice, the ferry frozen fast
    for (let k = 0; k < 5; k++) front(cam, t, out, 20 + k, SOLDIER[k], `s${k}`, -15 + k * 1.7, -21.5 - (k % 2) * 1.3 - k * 0.5, at(t, T_THICK) ? (k % 2 ? "nervous" : "stern") : at(t, T_GUN) ? "stern" : "neutral", k === 1 && at(t, T_ACROSS) ? { wave: 0.7 } : {});
    const [fx, fz] = FERRY;
    plume(out, t, fx - 12, Y + 15, fz, 2.4, 0.35, 3.2);
    plume(out, t, fx - 4, Y + 15, fz + 0.8, 2.4, 0.4, 3.2);
    burst(out, t, T_BREAK - 0.05, fx + 30, Y + 3.5, fz + 3, 6);
    return;
  }
  if (id === 4) { // Prince Khilkov on the shore; his memory of the American railroad grows beside him
    const [kx, kz] = KHIL;
    front(cam, t, out, 1, KHILO, "khil", kx, kz, at(t, T_WORKMAN) ? "grin" : at(t, T_AMERICAN) ? "smile" : at(t, T_RUNS) ? "stern" : "neutral", at(t, T_KHILKOV) && !at(t, T_RUNS) ? { wave: 0.5 } : {});
    front(cam, t, out, 61, WORK[0], "w0", kx - 3.2, kz + 3.0, "neutral");
    const g = grow(t, T_AMERICAN - 0.25, 0.6);
    card(out, "memory", 420, 320, drawMemory, kx + cam.right.x * 0.75, Y + 2.65, kz + cam.right.z * 0.75, 1.3 * g, 1.0 * g);
    void T_KHILKOV;
    return;
  }
  if (id === 5) { // the rail gang lays rails out onto the ice: one hammers the spikes, one brings a tie
    const hx = LAY_X + 1.4;
    const sw = Math.sin(Math.max(0, t - 23.5) * 5.2), up = sw > 0 ? sw : 0;
    front(cam, t, out, 61, WORK[0], "w0", hx, -1.7, at(t, T_LAID) ? "grin" : "pained", {}, Y + 0.04);
    card(out, "hammer", 240, 120, drawHammer, hx + 0.5, Y + 1.0 + up * 0.7, -1.95, 0.9, 0.45, false, 0.9 * up - 0.4);
    for (const tb of [24.27, 24.85, 25.45]) burst(out, t, tb, LAY_X - 0.2, Y + 0.35, -0.9, 0.7);
    walk(cam, t, out, 62, WORK[1], "w1", LAY_X + 5.5 - (t - 23.5) * 0.8, 1.6, -1, 0.8, at(t, T_ICE2) ? "grin" : "stern");
    front(cam, t, out, 1, KHILO, "khil", LAY_X - 1.0, -4.8, at(t, T_ICE2) ? "grin" : "stern");
    return;
  }
  if (id === 6) { // a warm hut: soldiers march past along the line; one has stopped with a steaming mug
    const hx = HUTS[0];
    plume(out, t, hx + 1.4, Y + 4.2, HUT_Z + 0.6, 0.9, 0.35, 2.6);
    for (let k = 0; k < 5; k++) walk(cam, t, out, 20 + k, SOLDIER[k], `s${k}`, hx - 12 + (t - 26.2) * 1.4 + k * 2.3, -2.4 - (k % 2) * 0.9, 1, 1.4, at(t, T_MARCH) ? "stern" : "neutral");
    front(cam, t, out, 30, SOLDIER[5], "s5", hx + 1.6, -4.4, at(t, T_TEA) ? "relief" : at(t, T_HOT) ? "smile" : "nervous", {});
    const g = grow(t, T_HOT - 0.3, 0.5);
    card(out, "tea", 160, 200, drawTea, hx + 1.6 + cam.right.x * 0.42, Y + 1.3, -4.6 + cam.right.z * 0.42, 0.5 * g, 0.62 * g);
    front(cam, t, out, 63, WORK[1], "w1", hx - 2.2, HUT_Z - 2.6, at(t, T_HUTS) ? "grin" : "smile", at(t, T_HUTS) ? { wave: 0.7 } : {});
    return;
  }
  if (id === 7) { // the first wagon rolls out onto the lake, horses in front: no engine
    const wx = wagonX(7, t);
    team(cam, out, t, wx + HORSE_DX, "proud", t > 30.6);
    walk(cam, t, out, 60, TEAM, "team", wx + HORSE_DX + 2.0, -2.0, 1, t > 30.6 ? WALK * 1.1 : 0.01, at(t, T_ROLL) ? "grin" : "stern");
    for (let k = 0; k < 3; k++) front(cam, t, out, 20 + k, SOLDIER[k], `s${k}`, -6.5 + k * 1.6, -6.4 - k * 0.5, at(t, T_NO) ? (k === 1 ? "shock" : "nervous") : "neutral", {});
    const g = grow(t, T_NO - 0.25, 0.5), gq = grow(t, T_FRONT - 0.3, 0.5);
    card(out, "noengine", 320, 220, drawNoEngine, wx + HORSE_DX + 1.6, Y + 4.3, 0, 2.4 * g, 1.65 * g);
    card(out, "q", 160, 220, drawQ, wx + HORSE_DX - 2.2, Y + 4.3, 0, 0.9 * gq, 1.2 * gq);
    return;
  }
  if (id === 8) { // the horses pull a car across; then the sledge with an engine in pieces
    if (f < F_ENGINES) {
      const wx = wagonX(8, t);
      team(cam, out, t, wx + HORSE_DX, at(t, T_ONE) ? "proud" : "proud", true, Math.sin(t * 2.4) * 0.5 + 0.5);
      walk(cam, t, out, 60, TEAM, "team", wx + HORSE_DX + 1.8, -2.1, 1, WALK, at(t, T_HORSES2) ? "grin" : "stern");
      for (const k of [0, 1]) puffAt(out, ((t * 0.9 + k * 0.5) % 1), wx + HORSE_DX + 1.9 + (k ? 0.5 : 0), Y + 1.9, k ? 0.75 : -0.75, 0.35);
      return;
    }
    const sx = sledX(t);
    team(cam, out, t, sx + 8.0, "proud", true, 0, ["#6a4a30", "#9a7048"]);
    walk(cam, t, out, 61, WORK[0], "w0", sx + 0.5, -2.4, 1, WALK, at(t, T_PIECES) ? "grin" : "pained");
    walk(cam, t, out, 60, TEAM, "team", sx + 10.0, -2.0, 1, WALK, "stern");
    burst(out, t, T_PIECES - 0.05, sx - 0.6, Y + 2.6, -1.2, 2.0);
    return;
  }
  if (id === 9) { // the analogy: a boy bounces, the mat bends; a cart with a huge weight on tiny wheels tears it
    const [tx, tz] = TRAMP, top = Y + 0.9, dip = matDip(t);
    const kidOn = t < T_PUT - 0.2;
    if (kidOn) front(cam, t, out, 50, BOY, "boy", tx, tz, at(t, T_BENDS) ? "laugh" : "grin", { wave: 0.8 }, top - dip + kidY(t) + 0.02, false);
    else front(cam, t, out, 50, BOY, "boy", tx - 2.6, tz - 0.6, torn(t) ? "shock" : at(t, T_TONS) ? "nervous" : "grin", {}, Y + 0.04);
    front(cam, t, out, 51, MOTHER, "mother", tx + 2.7, tz + 0.5, torn(t) ? "shock" : at(t, T_SPREAD) ? "smile" : "smile_closed", {});
    const u = cartU(t);
    if (u > 0 && !torn(t)) {
      const r = cam.right, d = (1 - u) * 3.2, cy = (u < 0.55 ? Y + 0.9 + 0.12 : top - dip) + 0.42;
      card(out, "cart", 260, 260, drawCart, tx - r.x * d, cy, tz - r.z * d, 0.85, 0.85);
    }
    if (torn(t)) {
      const v = q(Math.max(0, t - T_TEARS) * 3, 10); // drifts a little every frame (a 5-frame step popped in QA)
      card(out, `shreds${v}`, 400, 200, (pn) => drawShreds(pn, v), tx, top - 0.05, tz, 3.2, 1.6);
      const fall = Math.min(1, (t - T_TEARS) / 0.35);
      if (fall < 1) card(out, "cart", 260, 260, drawCart, tx, top - 0.2 - fall * 0.9, tz, 0.85, 0.85);
    }
    burst(out, t, T_TEARS - 0.05, tx, top + 0.3, tz - 0.3, 2.2);
    void T_TRAMPOLINE;
    return;
  }
  if (id === 10) { // from high above: horse teams and wagons strung out along the line across the lake
    for (let k = 0; k < N_FAR; k++) team(cam, out, t, farX(k, t) + HORSE_DX, "proud");
    for (let k = 0; k < 6; k++) walk(cam, t, out, 20 + k, SOLDIER[k], `s${k}`, 120 + k * 2.4 + (t - 48) * 1.4, -2.6 - (k % 2), 1, 1.4, "stern");
    HUTS.forEach((hx) => plume(out, t, hx + 1.4, Y + 4.2, HUT_Z + 0.6, 1.6, 0.4, 2.6));
    void T_LONGEST; void T_POWER;
    return;
  }
  if (id === 11) { // in Japan: a war print shows a Russian train sinking through the ice
    const [px, pz] = PRINT, g = grow(t, 51.85, 0.4);
    card(out, "print", 600, 440, drawPrint, px - 0.4, Y + 2.45, pz + 2.55, 3.6 * g, 2.64 * g);
    front(cam, t, out, 70, VIEWER, "viewer", px + 1.75, pz - 0.6, at(t, T_SINKING) ? "shock" : at(t, T_TRAIN) ? "nervous" : at(t, T_PRINTS) ? "grin" : "neutral", {}, Y + 0.17);
    void T_ICE3;
    return;
  }
  // id 12 (golden): Khilkov walks beside a horse-drawn car at sunset; on "horse" the horse looks back at him
  const wx = wagonX(12, t);
  team(cam, out, t, wx + HORSE_DX, at(t, T_HORSE2) ? "sheepish" : "proud", true, at(t, T_SPEED) ? 0 : Math.sin(t * 2.4) * 0.5 + 0.5);
  walk(cam, t, out, 1, KHILO, "khil", wx + 8.4, -3.0, 1, WALK, at(t, T_HORSE2) ? "laugh" : at(t, T_OWN) ? "grin" : at(t, T_AMERICAN2) ? "smile" : "neutral");
  walk(cam, t, out, 60, TEAM, "team", wx + HORSE_DX + 1.8, -2.1, 1, WALK, at(t, T_SPEED) ? "grin" : "stern");
  burst(out, t, T_HORSE2 - 0.05, wx + HORSE_DX + 1.2, Y + 3.0, -0.8, 2.2);
  void clamp01;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
