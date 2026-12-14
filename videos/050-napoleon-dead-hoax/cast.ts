// The cast and hand-drawn effects of "A Fake Colonel Killed Napoleon for One Morning": the fake Colonel du Bourg (a
// scarlet staff coat laced with gold, a tall fur cap), later Charles de Berenger in a plain dark coat; the landlord of
// the Ship Inn and the woken folk of Dover; Napoleon in his camp (blue coat, his black two-cornered hat) and two French
// soldiers; the brokers of the Exchange; the three plotters; a boy and a gentleman at the pond; the cab driver; Lord
// Cochrane (navy blue, red hair) at his door; a Thames fisherman; the officer who makes the arrest at Leith. The drawn
// things: the chaise and four with its post-boy, the hired cab, the open chaise of the two sham French officers (white
// cockades, laurel on the horses), gold coins, the letter, the paper notes, the line of prices on the board, a money
// bag, a stone, ripples and a toy boat, the dripping bundle and the scarlet uniform cut to pieces, banknotes, drips.
// Cards that arrive mid-shot grow in (never pop), slide out from behind another card, or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, townsfolk, soldier, KID, fxBurst, fxPuff, fxSplash, fxRing } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  SHOTS, WATER_Y, DOOR, MARSH_X, EXCH, POND, CAMP, COL_AT, LANDLORD_AT, NAP_AT, KID_AT, GENT_AT, TOY_AT, PLOT_AT, COCH_AT, DRIVER_AT,
  FISHER_AT, BERENGER_AT, GREEN, smooth, clamp01, colonelWalk, chaiseX5, chaiseX6, crossAt, cabX, chaiseX7, priceAt, haulAt, T_SPLASH,
  T_KILLED, T_ONLY, T_MORNING, T_SOAKING, T_SCARLET, T_BANGED, T_DOVER, T_COLONEL, T_COSSACKS, T_KILLED2, T_OVER,
  T_RACED, T_TIPPING, T_GOLD, T_COINS, T_SLIPPED, T_CAB, T_VANISHED, T_ROLLED, T_OFFICERS, T_COCKADES, T_NOTES, T_VICTORY,
  T_EXCHANGE, T_JUMPED, T_HIGHER, T_AFTERNOON, T_CONFIRM, T_CRASHED, T_DOWN, T_SOLD, T_FORTUNE, T_TOP,
  T_STONE, T_PLOTTERS, T_BOUGHT, T_RIPPLES, T_THREW, T_CAB2, T_STOP, T_HOUSE, T_HERO, T_COCHRANE, T_NOTHING,
  T_FISHERMAN, T_PULLED, T_UNIFORM, T_PIECES, T_CHARLES, T_CAUGHT, T_BANKNOTES, T_BACK, T_PLOTTERS2, T_NAPOLEON2, T_ALIVE, T_TIME,
} from "./story";

const COLONEL: Outfit = { jacket: "#b8343a", pants: "#ece6d8", boots: INK, hat: "shako_tall", buttons: "#e8c45a", sash: "#e8c45a", sword: true,
  moustache: "#3a2418", skin: SKINS[1] };
const BERENGER: Outfit = { jacket: "#3a3440", pants: "#5a5048", boots: INK, hat: "tophat", moustache: "#3a2418", skin: SKINS[1] };
const LANDLORD: Outfit = { jacket: "#e8dcc0", pants: "#4a4038", boots: "#2a1e18", hat: "hair", hair: "#9a9488", build: "stout", skin: SKINS[0] };
const NAPOLEON: Outfit = { jacket: "#2f4a7a", pants: "#ece6d8", boots: INK, hat: "hair", hair: "#3a2a1e", build: "stout", buttons: "#e8c45a",
  belt: "#ece6d8", skin: SKINS[1] };
const FRENCH: Outfit[] = [0, 1].map((v) => soldier(v, { jacket: "#2f4a7a", pants: "#ece6d8", rifle: true }));
const GENTS: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => ({
  jacket: ["#2e3448", "#4a2e3a", "#2e4a3e", "#5a3a2a", "#3a3a40", "#6a4a2a"][v], pants: ["#2a2c36", "#d8ccb0"][v % 2], boots: "#1e1a18", hat: "tophat",
  skin: SKINS[(v + 1) % 4], moustache: v % 3 === 1 ? "#4a3426" : undefined, buttons: "#e8c45a", build: v === 3 ? "stout" : undefined,
}));
const PLOTTERS: Outfit[] = [
  { jacket: "#4a2e3a", pants: "#d8ccb0", boots: INK, hat: "tophat", moustache: "#9a7a5a", skin: SKINS[0], build: "stout", buttons: "#e8c45a" },
  { jacket: "#2e4a3e", pants: "#2a2c36", boots: INK, hat: "tophat", skin: SKINS[2] },
  { jacket: "#5a3a2a", pants: "#2a2c36", boots: INK, hat: "tophat", moustache: "#3a2418", skin: SKINS[1] },
];
const FOLK: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
const NIGHT: Outfit[] = [0, 1, 2].map((v) => ({ ...townsfolk(v + 2), hat: "cap", cap: "#ece6d8" }));
const POND_GENT: Outfit = { jacket: "#6a4a2a", pants: "#d8ccb0", boots: INK, hat: "tophat", moustache: "#6a4a2a", skin: SKINS[0], buttons: "#e8c45a" };
const DRIVER: Outfit = { jacket: "#6a5a3a", pants: "#4a4038", boots: INK, hat: "tophat", moustache: "#8a8478", skin: SKINS[0], build: "stout" };
const COCHRANE: Outfit = { jacket: "#1e2a4a", pants: "#ece6d8", boots: INK, hat: "hair", hair: "#b8582a", buttons: "#e8c45a", skin: SKINS[0] };
const FISHER: Outfit = { jacket: "#e0b23a", pants: "#3a3a44", boots: "#2a1e18", hat: "cap", cap: "#2a3a5a", moustache: "#6a4a2a", skin: SKINS[2] };
const OFFICER_L: Outfit = { jacket: "#2a3450", pants: "#2a2c36", boots: INK, hat: "tophat", buttons: "#d9dde0", moustache: "#2a201a", skin: SKINS[3], build: "stout" };
const I_COL = 1, I_LAND = 2, I_NAP = 3, I_KID = 4, I_GENT = 5, I_DRIVER = 6, I_COCH = 7, I_FISH = 8, I_OFF = 9;

// ---------------- drawings ----------------
const BAY = "#8a5636", BAY_D = "#6a3e26", MANE = "#3a2418";
/** a horse in side view facing +x (hooves at y = 340), legs by phase (0..1); scale s about the hooves; laurel on its neck */
const horseAt = (p: Pen, x0: number, ph: number, s = 1, col = BAY, laurel = false) => {
  const X = (x: number) => x0 + x * s, Y = (y: number) => 340 - (340 - y) * s, w = 8 * s;
  const sw = Math.sin(ph * Math.PI * 2) * 22 * s, sw2 = Math.sin(ph * Math.PI * 2 + Math.PI) * 22 * s;
  p.line([[X(-48), Y(205)], [X(-48) - sw2 * 0.6, Y(272)], [X(-48) - sw2, Y(336)]], col === BAY ? BAY_D : "#7a6a5a", 14 * s);
  p.line([[X(52), Y(205)], [X(52) + sw * 0.6, Y(272)], [X(52) + sw, Y(336)]], col === BAY ? BAY_D : "#7a6a5a", 14 * s);
  p.line([[X(-92), Y(170)], [X(-122), Y(200)], [X(-128), Y(250)]], MANE, 14 * s);
  p.ell(X(0), Y(185), 98 * s, 46 * s, col, w);
  p.poly([[X(62), Y(170)], [X(100), Y(92)], [X(128), Y(98)], [X(110), Y(190)]], col, w);
  p.poly([[X(98), Y(84)], [X(160), Y(110)], [X(166), Y(134)], [X(146), Y(142)], [X(104), Y(122)]], col, w);
  p.poly([[X(100), Y(86)], [X(112), Y(60)], [X(118), Y(90)]], col, 6 * s);
  p.line([[X(96), Y(96)], [X(70), Y(150)]], MANE, 12 * s);
  p.dot(X(128), Y(104), 6 * s);
  if (laurel) for (let k = 0; k < 6; k++) p.ell(X(78 + k * 7), Y(176 - k * 15), 11 * s, 6 * s, "#4f8a3a", 3 * s, 0, 360, 40);
  p.line([[X(-60), Y(205)], [X(-60) + sw * 0.6, Y(272)], [X(-60) + sw, Y(336)]], col, 15 * s);
  p.line([[X(40), Y(205)], [X(40) - sw2 * 0.6, Y(272)], [X(40) - sw2, Y(336)]], col, 15 * s);
};
const wheels = (p: Pen, ph: number, pairs: [number, number][]) => {
  for (const [cx, r] of pairs) {
    p.ell(cx, 300, r, r, null, 12);
    for (let k = 0; k < 6; k++) { const a = ph * Math.PI * 2 * (62 / r) + (k * Math.PI) / 3; p.stroke([[cx, 300], [cx + (r - 6) * Math.cos(a), 300 + (r - 6) * Math.sin(a)]], 6, "#7a4a2a"); }
    p.g.lineWidth = 10; p.g.strokeStyle = "#5a3a22"; p.g.beginPath(); p.g.arc(cx, 300, r - 4, 0, Math.PI * 2); p.g.stroke();
    p.ell(cx, 300, 13, 13, "#e2b84a", 6);
  }
};
/** a closed carriage (canvas 900 x 360): horses toward +x, a post-boy in yellow riding the near leader (or a coachman on
 *  the box for the cab), the body with its windows; flip = facing -x */
const drawCoach = (p: Pen, ph: number, flip: boolean, body: string, cab: boolean) => {
  const g = p.g;
  g.save();
  if (flip) { g.translate(900, 0); g.scale(-1, 1); }
  p.stroke([[420, 200], [640, 196]], 7, INK);
  if (!cab) horseAt(p, 730, ph, 0.82, "#6a4a36");
  horseAt(p, cab ? 650 : 610, (ph + 0.5) % 1, 0.86);
  p.poly([[70, 110], [400, 110], [420, 150], [410, 270], [80, 270], [60, 150]], body, 10);
  p.poly([[80, 222], [410, 222], [408, 238], [82, 238]], "#e2b84a", 0);
  p.poly([[110, 128], [220, 128], [220, 200], [110, 200]], "#f2e6c4", 8);
  p.poly([[250, 128], [360, 128], [360, 200], [250, 200]], "#f2e6c4", 8);
  p.poly([[90, 96], [380, 96], [372, 110], [98, 110]], "#4a3426", 8);
  if (cab) { // the cabman on his box: brown coat, top hat, whip
    p.poly([[402, 160], [470, 160], [470, 178], [402, 178]], "#4a3426", 8);
    p.poly([[410, 158], [460, 158], [452, 96], [418, 96]], "#6a5a3a", 8);
    p.ell(436, 78, 24, 25, "#ffe2c2", 6); p.dot(446, 74, 4);
    p.poly([[416, 60], [456, 60], [452, 22], [420, 22]], "#24242c", 6);
    p.stroke([[456, 112], [520, 40], [560, 60]], 5, INK);
  } else { // the post-boy on the near leader: yellow jacket, cap
    p.poly([[706, 170], [748, 170], [742, 110], [712, 110]], "#e0b23a", 7);
    p.ell(728, 92, 20, 21, "#ffe2c2", 5); p.dot(737, 88, 4);
    p.poly([[708, 82], [748, 82], [744, 66], [712, 66]], "#3a2a22", 5);
  }
  wheels(p, ph, cab ? [[150, 56], [360, 50]] : [[130, 62], [360, 54]]);
  g.restore();
};
/** the open chaise of the two sham French officers (canvas 900 x 400, 40 px taller on top): blue coats, cocked hats with
 *  big white cockades, waving; laurel on the horses; papers in a raised hand */
const drawChaise = (p: Pen, ph: number, flip: boolean, wave: number) => {
  const g = p.g;
  g.save();
  if (flip) { g.translate(900, 0); g.scale(-1, 1); }
  g.translate(0, 40);
  p.stroke([[420, 200], [640, 196]], 7, INK);
  horseAt(p, 730, ph, 0.82, "#6a4a36", true);
  horseAt(p, 610, (ph + 0.5) % 1, 0.86, BAY, true);
  // the two officers sitting up in the open body
  for (const [x, up] of [[170, wave], [300, 1 - wave]] as const) {
    p.poly([[x - 46, 200], [x + 46, 200], [x + 40, 110], [x - 40, 110]], "#2f4a7a", 8);
    p.stroke([[x - 30, 112], [x + 30, 196]], 9, "#ece6d8");
    p.stroke([[x + 34, 124], [x + 70, 80 - 40 * up], [x + 76, 40 - 50 * up]], 12, "#2f4a7a");
    p.ell(x + 78, 36 - 50 * up, 10, 10, "#ffe2c2", 4);
    p.ell(x, 82, 30, 32, "#ffe2c2", 6); p.dot(x + 10, 78, 4); p.dot(x - 6, 78, 4);
    p.arc(x + 2, 92, 10, 6, 20, 160, 3);
    p.poly([[x - 54, 56], [x + 54, 56], [x + 34, 30], [x, 22], [x - 34, 30]], "#1e1a22", 6);
    p.ell(x + 22, 40, 14, 14, "#f8f6f0", 4);
  }
  p.poly([[70, 180], [400, 180], [420, 210], [410, 270], [80, 270], [60, 210]], "#7a2e34", 10);
  p.poly([[80, 230], [410, 230], [408, 244], [82, 244]], "#e2b84a", 0);
  p.poly([[402, 160], [470, 160], [470, 178], [402, 178]], "#4a3426", 8);
  wheels(p, ph, [[130, 62], [360, 54]]);
  g.restore();
};
/** a gold coin (canvas 80 x 80), turning: k = squash 0.2..1 */
const drawCoin = (p: Pen, k: number) => { p.ell(40, 40, 32 * k, 32, "#f2c43a", 5); if (k > 0.5) p.ell(40, 40, 18 * k, 18, null, 3); };
/** the letter (canvas 160 x 120): folded paper, a red seal */
const drawLetter = (p: Pen) => { p.poly([[10, 20], [150, 10], [152, 108], [8, 112]], "#f4efe2", 6); p.stroke([[10, 20], [80, 62], [150, 10]], 4, "#b8ae96"); p.ell(80, 64, 13, 13, "#c63a3e", 4); };
/** a paper note (canvas 80 x 60) */
const drawNote = (p: Pen) => { p.poly([[6, 8], [74, 4], [76, 54], [4, 56]], "#f8f4ea", 5); for (const y of [20, 32, 44]) p.stroke([[16, y], [64, y]], 3, "#9a948a"); };
/** the line of prices on the board (canvas 480 x 360, transparent): a chalk line that climbs with v, an arrow at its head */
const drawLine = (p: Pen, v: number, down: boolean) => {
  const pts: [number, number][] = [];
  const n = 12;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const y = down ? 60 + (1 - Math.min(1, u * 1.6)) * 0 + (u > 0.6 ? (u - 0.6) / 0.4 * 220 * (1 - v) : 0) : 300 - 240 * v * u - 10 * Math.sin(u * 17);
    pts.push([40 + 400 * u, y]);
  }
  p.g.lineCap = "round"; p.g.lineJoin = "round";
  p.g.strokeStyle = down ? "#ff8a7a" : "#f4f1e6"; p.g.lineWidth = 14; p.g.beginPath(); pts.forEach(([x, y], i) => (i ? p.g.lineTo(x, y) : p.g.moveTo(x, y))); p.g.stroke();
  const [hx, hy] = pts[n], [px, py] = pts[n - 1], a = Math.atan2(hy - py, hx - px);
  p.g.fillStyle = down ? "#ff8a7a" : "#f4f1e6"; p.g.beginPath();
  p.g.moveTo(hx + 26 * Math.cos(a), hy + 26 * Math.sin(a)); p.g.lineTo(hx + 22 * Math.cos(a + 2.2), hy + 22 * Math.sin(a + 2.2)); p.g.lineTo(hx + 22 * Math.cos(a - 2.2), hy + 22 * Math.sin(a - 2.2)); p.g.fill();
};
/** a fat money bag with coins spilling (canvas 240 x 240) */
const drawBag = (p: Pen) => {
  p.poly([[60, 90], [180, 90], [216, 160], [200, 222], [40, 222], [24, 160]], "#c9a66a", 8);
  p.poly([[84, 90], [100, 50], [140, 50], [156, 90]], "#c9a66a", 7); p.stroke([[86, 86], [154, 86]], 8, "#7a5a3a");
  for (const [x, y] of [[70, 226], [110, 230], [150, 226], [190, 230]]) p.ell(x, y, 16, 8, "#f2c43a", 4);
};
/** a toy sailing boat (canvas 200 x 200) */
const drawToy = (p: Pen) => {
  p.poly([[20, 140], [180, 140], [150, 176], [50, 176]], "#c63a3e", 6);
  p.stroke([[100, 140], [100, 24]], 6, "#5a3a22");
  p.poly([[106, 30], [170, 128], [106, 128]], "#f8f4ea", 5);
  p.poly([[94, 44], [44, 128], [94, 128]], "#f8f4ea", 5);
};
/** a pebble (canvas 80 x 60) */
const drawStone = (p: Pen) => p.ell(40, 30, 30, 20, "#8a8478", 5);
/** the dripping bundle (canvas 240 x 200): sacking tied with rope, two lead weights, drips */
const drawBundle = (p: Pen) => {
  p.poly([[40, 40], [200, 30], [216, 150], [30, 160]], "#8a7a5a", 8);
  p.stroke([[120, 34], [124, 156]], 7, "#d8c48a"); p.stroke([[36, 96], [210, 90]], 7, "#d8c48a");
  p.ell(60, 172, 18, 14, "#5a5e68", 5); p.ell(180, 168, 18, 14, "#5a5e68", 5);
  for (const x of [80, 150, 200]) p.ell(x, 188, 6, 9, "#7ab0e0", 3);
};
/** the scarlet uniform cut to pieces (canvas 320 x 220): scraps of red cloth with gold lace, the silver star */
const drawPieces = (p: Pen) => {
  p.poly([[20, 60], [130, 40], [140, 120], [30, 140]], "#b8343a", 7); p.stroke([[30, 96], [134, 82]], 8, "#e8c45a");
  p.poly([[150, 30], [290, 50], [280, 130], [160, 110]], "#b8343a", 7); p.stroke([[160, 70], [284, 88]], 8, "#e8c45a");
  p.poly([[90, 140], [220, 130], [230, 206], [80, 210]], "#a82e34", 7);
  const st: [number, number][] = [];
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 14 : 34; st.push([160 + r * Math.cos(a), 168 + r * Math.sin(a)]); }
  p.poly(st, "#e6e8ee", 5);
};
/** a banknote (canvas 120 x 70) */
const drawBanknote = (p: Pen) => { p.poly([[6, 8], [114, 4], [116, 64], [4, 66]], "#f2eee0", 5); p.stroke([[18, 20], [60, 20]], 4, "#3a3440"); p.ell(90, 38, 14, 14, null, 3); p.stroke([[18, 48], [70, 48]], 3, "#9a948a"); };
/** Napoleon's two-cornered hat, worn sideways (canvas 260 x 130): black felt, a tricolour cockade */
const drawBicorne = (p: Pen) => {
  p.poly([[8, 112], [40, 60], [90, 24], [130, 16], [170, 24], [220, 60], [252, 112], [130, 96]], "#1e1a22", 7);
  p.ell(150, 58, 17, 17, "#c63a3e", 3); p.ell(150, 58, 11, 11, "#f4f1ea", 0); p.ell(150, 58, 6, 6, "#2f4f9a", 0);
};
/** water drips (canvas 120 x 160) */
const drawDrips = (p: Pen, u: number) => { for (let k = 0; k < 3; k++) { const y = ((u + k / 3) % 1) * 130 + 15; p.ell(30 + k * 30, y, 7, 11, "#9ac8ee", 3); } };
/** the dredging pole with its hook (canvas 60 x 400) */
const drawPole = (p: Pen) => { p.stroke([[30, 390], [30, 30]], 9, "#8a5a3a"); p.arc(40, 30, 14, 14, 180, 360, 5, INK); };

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = 0, shadow = true, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  if (shadow) blob(out, x, y, z, scale);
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
  card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y + 0.6 * u * s, z, s * (0.6 + 0.6 * u), s * (0.6 + 0.6 * u), true);
};
const drips = (out: Stage, t: number, x: number, y: number, z: number, s = 0.5) => {
  const u = q((t * 1.4) % 1, 12);
  card(out, `drips${u}`, 120, 160, (pn) => drawDrips(pn, u), x, y, z, s * 0.75, s, true);
};
/** a coach card at (x, ground, z) moving toward dir (+1 / -1 along x); body x is the carriage body's centre */
const coach = (cam: CamInfo, t: number, out: Stage, x: number, z: number, dir: number, moving: boolean, body = "#2e5a46", cab = false, sc = 1) => {
  const flip = dir * cam.right.x < 0, ph = moving ? q(((t * 1.9) % 1 + 1) % 1, 40) : 0.25;
  const bob = moving ? 0.03 * Math.abs(Math.sin(t * Math.PI * 3.8)) : 0;
  card(out, `coach${body}${cab ? "c" : ""}${ph}${flip ? "L" : "R"}`, 900, 360, (pn) => drawCoach(pn, ph, flip, body, cab), x + dir * 1.6 * sc, (1.42 + bob) * sc, z, 7.4 * sc, 2.96 * sc);
  blob(out, x + dir * 1.6 * sc, 0, z, 2.6 * sc, 0.8);
};
const chaise = (cam: CamInfo, t: number, out: Stage, x: number, z: number, dir: number) => {
  const flip = dir * cam.right.x < 0, ph = q(((t * 1.2) % 1 + 1) % 1, 40), wv = q((Math.sin(t * 5) + 1) / 2, 6);
  card(out, `chaise${ph}${wv}${flip ? "L" : "R"}`, 900, 400, (pn) => drawChaise(pn, ph, flip, wv), x + dir * 1.6, 1.6 + 0.02 * Math.abs(Math.sin(t * 7)), z, 7.4, 3.29);
  blob(out, x + dir * 1.6, 0, z, 2.6, 0.8);
};
/** looping ripple rings lying flat on the water at (x, y, z), each growing to size s */
const ripples = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, n = 3, period = 0.7) => {
  for (let k = 0; k < n; k++) {
    const u = (t - t0 - k * period) / 2.2;
    if (u <= 0 || u >= 1) continue;
    const uq = q(u, 15), k2 = q(0.3 + 0.5 * u, 10);
    out.fx.push({ key: `ring${k2}`, cw: 400, ch: 400, draw: (pn) => fxRing(pn, k2), x, y, z, w: s * u, h: s * u, soft: true, flat: true });
    void uq;
  }
};
const bicorne = (out: Stage, x: number, z: number, cam: CamInfo, y = 1.74) => card(out, "bicorne", 260, 130, drawBicorne, x + cam.right.x * 0.02, y, z + 0.02, 0.62, 0.31);

/** the crowd along a London pavement: x from x0 to x1 at depth z (rows of two), expressions and waves per beat */
const pavement = (cam: CamInfo, t: number, out: Stage, x0: number, x1: number, z: number, exprAt: (n: number) => Expr, wave = -1, base = 100) => {
  let n = 0;
  for (let x = x0; x < x1; x += 1.35) for (let row = 0; row < 2; row++) {
    const xx = x + row * 0.6 + 0.2 * Math.sin(x * 3.1), zz = z - row * 1.2 * Math.sign(z || -1);
    const i = base + n, o = n % 2 ? FOLK[n % FOLK.length] : GENTS[n % GENTS.length], d = Math.hypot(xx - cam.pos.x, zz - cam.pos.z);
    const extra: FrontOpts = wave >= 0 && n % 3 === 0 ? { wave: wave + 0.3 * Math.sin(t * 6 + n) } : {};
    out.places.push(person(cam, who(i, o, `p${n % 12}`), xx, 0, zz, { side: false, mirror: false }, { mode: "stand", expr: exprAt(n), blink: d < 25 ? lidAt(t, i) : false, ...extra }, {}, 1));
    if (d < 25) blob(out, xx, 0, zz, 1);
    n++;
  }
};
/** the brokers before the Exchange */
const brokers = (cam: CamInfo, t: number, out: Stage, exprAt: (n: number) => Expr, wave = -1) => {
  let n = 0;
  for (let row = 0; row < 3; row++) for (let x = EXCH[0] - 7 + row * 0.7; x < EXCH[0] + 2.2; x += 1.3) {
    const xx = x + 0.25 * Math.sin(n * 2.3), zz = EXCH[2] + 2.6 + row * 1.25 + 0.2 * Math.cos(n * 1.7), i = 200 + n;
    const extra: FrontOpts = wave >= 0 && n % 2 === 0 ? { wave: wave + 0.25 * Math.sin(t * 7 + n) } : {};
    out.places.push(person(cam, who(i, GENTS[n % GENTS.length], `g${n % GENTS.length}`), xx, 0, zz, { side: false, mirror: false }, { mode: "stand", expr: exprAt(n), blink: lidAt(t, i), ...extra }, {}, 1));
    blob(out, xx, 0, zz, 1);
    n++;
  }
};
const lineCard = (out: Stage, t: number, cam: CamInfo) => {
  const v = priceAt(t), down = t >= 36.23, vq = q(down ? 1 - (1 - v) / 0.92 : v, 24);
  card(out, `line${down ? "d" : "u"}${vq}`, 480, 360, (pn) => drawLine(pn, vq, down), EXCH[0] + 3.6 + cam.right.x * 0.0, 2.45, EXCH[2] + 1.78, 2.1, 1.58);
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  if (id === 1) { // hook (golden): the scarlet colonel at the inn door, soaked, the letter held high; a burst on "killed"
    const [x, , z] = COL_AT;
    front(cam, t, out, I_COL, COLONEL, "col", x, z, at(t, T_KILLED) ? "laugh" : "grin", { wave: 0.75 });
    card(out, "letter", 160, 120, drawLetter, x + cam.right.x * 0.4, 1.98, z + 0.25, 0.3, 0.22, false, -0.2);
    drips(out, t, x - cam.right.x * 0.25, 0.75, z + 0.3, 0.45);
    burst(out, t, T_KILLED - 0.05, x + 0.2, 1.9, z + 0.2, 1.4, "#ffe2b0");
    return;
  }
  if (id === 2) { // Napoleon in his camp, puzzled; then stern; a soldier on guard
    const [x, , z] = NAP_AT;
    front(cam, t, out, I_NAP, NAPOLEON, "nap", x, z, at(t, T_MORNING) ? "stern" : at(t, T_ONLY) ? "shock" : "dazed", {});
    bicorne(out, x, z, cam);
    front(cam, t, out, 20, FRENCH[0], "fr0", x - 2.2, z - 2.4, "neutral", {});
    burst(out, t, T_MORNING - 0.05, x + 0.2, 2.2, z + 0.2, 1.2);
    return;
  }
  if (id === 3) { // golden: from over the harbour: the soaked colonel walks up from the quay steps and bangs on the door
    const [x, z] = colonelWalk(t), still = t > 7.9;
    if (still) front(cam, t, out, I_COL, COLONEL, "col", x, z, at(t, T_BANGED) ? "grin" : "stern", at(t, T_BANGED) && t < T_BANGED + 0.6 ? { wave: 0.6 + 0.3 * Math.abs(Math.sin(t * 14)) } : {});
    else walker(cam, t, out, I_COL, COLONEL, "col", x, z, DOOR[0] - x, DOOR[2] - z, (t * 1.6) % 1, "stern");
    drips(out, t, x, 0.8, z + 0.25, 0.5);
    burst(out, t, T_BANGED - 0.05, DOOR[0] - 0.2, 2.0, DOOR[2] + 0.1, 1.5);
    burst(out, t, T_DOVER - 0.05, DOOR[0] + 0.5, 2.8, DOOR[2] + 0.1, 1.2, "#ffe2b0");
    void T_SOAKING; void T_SCARLET;
    return;
  }
  if (id === 4) { // golden: at the door: the landlord in his apron and the woken neighbours hear the news; cheers on "over"
    const [x, , z] = COL_AT;
    front(cam, t, out, I_COL, COLONEL, "col", x, z, at(t, T_KILLED2) ? "grin" : "stern", at(t, T_COSSACKS) ? { wave: 0.5 + 0.35 * Math.abs(Math.sin(t * 3)) } : {});
    front(cam, t, out, I_LAND, LANDLORD, "land", LANDLORD_AT[0], LANDLORD_AT[2], at(t, T_OVER) ? "laugh" : at(t, T_KILLED2) ? "shock" : "nervous", at(t, T_OVER) ? { wave: 0.9 } : {});
    NIGHT.forEach((o, k) => front(cam, t, out, 30 + k, o, `n${k}`, x + 1.3 + k * 0.95, z + 0.9 + (k % 2) * 0.7, at(t, T_OVER) ? (k % 2 ? "laugh" : "grin") : at(t, T_COSSACKS) ? "shock" : "nervous",
      at(t, T_OVER) ? { wave: 0.8 + 0.2 * Math.sin(t * 6 + k) } : {}));
    burst(out, t, T_COSSACKS - 0.05, x + 0.2, 2.4, z + 0.2, 1.0);
    burst(out, t, T_OVER - 0.05, x + 1.2, 2.6, z + 0.6, 2.0, "#ffe2b0");
    void T_COLONEL;
    return;
  }
  if (id === 5) { // the chaise and four races for London; gold coins fly to the post-boy; a burst on "gold"
    const x = chaiseX5(t);
    coach(cam, t, out, x, 0, -1, true, "#2e5a46");
    for (let k = 0; k < 3; k++) {
      const t0 = T_TIPPING - 0.2 + k * 0.6, u = (t - t0) / 0.8;
      if (u <= 0 || u >= 1) continue;
      const kq = q(0.2 + 0.8 * Math.abs(Math.cos(u * 9)), 6);
      const g = smooth(u / 0.15) * (1 - smooth((u - 0.85) / 0.15));
      card(out, `coin${kq}`, 80, 80, (pn) => drawCoin(pn, kq), x - 0.9 - 3.6 * u, 2.0 + 1.3 * Math.sin(u * Math.PI), 0.4, 0.26 * g, 0.26 * g);
    }
    burst(out, t, T_GOLD - 0.05, x - 3.6, 2.6, 0.4, 1.4, "#ffe08a");
    puff(out, t, 15.4, x + 3, 0.4, 0.2, 1.2, 1.2); puff(out, t, 16.6, x + 3, 0.4, -0.3, 1.2, 1.2); puff(out, t, 17.8, x + 3, 0.4, 0.3, 1.2, 1.2); puff(out, t, 19.0, x + 3, 0.4, 0, 1.2, 1.2);
    void T_RACED; void T_COINS;
    return;
  }
  if (id === 6) { // the Marsh Gate: the chaise pulls up; the colonel slips across into the waiting cab; the cab is gone
    coach(cam, t, out, chaiseX6(t), 0, -1, t < 20.95, "#2e5a46");
    const cx = cabX(t);
    coach(cam, t, out, cx, 0, -1, t > T_CAB - 0.1, "#4a2e2e", true);
    if (t > 21.0 && t < T_CAB - 0.12) { const [wx, wz] = crossAt(t), [nx, nz] = crossAt(t + 0.05); walker(cam, t, out, I_COL, COLONEL, "col", wx, wz, nx - wx || -1, nz - wz, (t * 1.7) % 1, "nervous"); }
    front(cam, t, out, 40, FOLK[3], "f3", MARSH_X + 2.6, -6.4, at(t, T_VANISHED) ? "shock" : "neutral", {});
    puff(out, t, T_VANISHED - 0.25, cx + 2.4, 0.5, 0.3, 1.6, 1.1);
    burst(out, t, T_VANISHED - 0.05, cx, 2.6, 0.3, 2.2);
    void T_SLIPPED;
    return;
  }
  if (id === 7) { // the officers' open chaise rolls through the cheering City; notes flutter down
    const x = chaiseX7(t);
    chaise(cam, t, out, x, 0, 1);
    const cheer = at(t, T_VICTORY) ? 0.8 : at(t, T_COCKADES) ? 0.5 : -1;
    pavement(cam, t, out, -466, -442, -5.0, (n) => (at(t, T_OFFICERS) ? (n % 3 ? "grin" : "laugh") : n % 2 ? "smile" : "neutral"), cheer);
    for (let k = 0; k < 9; k++) {
      const t0 = T_NOTES - 0.6 + k * 0.17, u = (t - t0) / 1.6;
      if (u <= 0 || u >= 1) continue;
      const g = grow(t, t0, 0.15);
      card(out, "note", 80, 60, drawNote, x + 0.4 + (k % 3 - 1) * 1.4 + 1.5 * u * Math.sin(k), 3.6 + 0.8 * Math.sin(u * 3) - 3.2 * u * u, 0.6 + (k % 2) * 0.8, 0.32 * g, 0.24 * g, false, 3 * u + k);
    }
    burst(out, t, T_VICTORY - 0.05, x + 0.2, 3.8, 0.4, 2.0, "#ffe2b0");
    void T_ROLLED;
    return;
  }
  if (id === 8) { // the brokers before the Exchange; the price climbs; they wave on "higher"
    brokers(cam, t, out, (n) => (at(t, T_JUMPED) ? (n % 3 ? "grin" : "laugh") : n % 2 ? "nervous" : "neutral"), at(t, T_HIGHER) ? 0.7 : -1);
    lineCard(out, t, cam);
    burst(out, t, T_JUMPED - 0.05, EXCH[0] + 4.6, 3.1, EXCH[2] + 1.9, 1.3);
    burst(out, t, T_HIGHER - 0.05, EXCH[0] + 4.6, 3.3, EXCH[2] + 1.9, 1.5);
    void T_EXCHANGE;
    return;
  }
  if (id === 9) { // closer: no word comes; the price crashes; shock
    brokers(cam, t, out, (n) => (at(t, T_CRASHED) ? (n % 2 ? "shock" : "pained") : at(t, T_AFTERNOON) ? "nervous" : "grin"));
    lineCard(out, t, cam);
    burst(out, t, T_CRASHED - 0.05, EXCH[0] + 4.4, 1.8, EXCH[2] + 1.9, 1.6, "#ffb0a0");
    void T_CONFIRM; void T_DOWN;
    return;
  }
  if (id === 10) { // the plotters in their doorway with a fat money bag; a gold burst on "fortune"
    PLOTTERS.forEach((o, k) => front(cam, t, out, 50 + k, o, `pl${k}`, PLOT_AT[0] - 1.0 + k * 1.0, PLOT_AT[2] + (k === 1 ? -0.4 : 0), at(t, T_TOP) ? "laugh" : at(t, T_SOLD) ? "grin" : "smile", k === 1 && at(t, T_FORTUNE) ? { wave: 0.6 } : {}));
    card(out, "bag", 240, 240, drawBag, PLOT_AT[0] + cam.right.x * 0.1, 0.42, PLOT_AT[2] + 0.6, 0.75, 0.75);
    burst(out, t, T_FORTUNE - 0.05, PLOT_AT[0], 1.2, PLOT_AT[2] + 0.7, 1.4, "#ffe08a");
    return;
  }
  if (id === 11) { // the analogy: a boy throws a stone; the ripples reach a gentleman's toy boat; he grins
    const [kx, , kz] = KID_AT, thrown = at(t, T_STONE);
    front(cam, t, out, I_KID, KID, "kid", kx, kz, thrown ? "grin" : "smile", thrown && t < T_STONE + 0.5 ? { wave: 0.95 } : {});
    const u = clamp01((t - (T_STONE - 0.05)) / 0.5);
    if (u > 0 && u < 1) card(out, "stone", 80, 60, drawStone, kx + (POND[0] - kx) * u, 1.4 + 1.2 * Math.sin(u * Math.PI) - 1.6 * u, kz + (POND[2] - kz) * u, 0.18, 0.13);
    if (t > T_SPLASH && t < T_SPLASH + 0.6) { const su = q((t - T_SPLASH) / 0.6, 12); card(out, `splash${su}`, 400, 400, (pn) => fxSplash(pn, su), POND[0], 0.1, POND[2], 1.2, 1.2, true); }
    ripples(out, t, T_SPLASH, POND[0], -0.25, POND[2], 13, 4, 0.55);
    const [gx, , gz] = GENT_AT;
    front(cam, t, out, I_GENT, POND_GENT, "gent", gx, gz, at(t, T_THREW) ? "laugh" : at(t, T_BOUGHT) ? "grin" : "smile", at(t, T_BOUGHT) ? { wave: 0.5 } : {});
    const bob = Math.max(0, Math.sign(t - (T_PLOTTERS - 0.3))) * 0.12 * Math.sin((t - T_PLOTTERS) * 9) * Math.exp(-0.8 * Math.max(0, t - T_PLOTTERS));
    card(out, "toy", 200, 200, drawToy, TOY_AT[0], -0.02 + bob, TOY_AT[2], 0.6, 0.6, false, bob * 2);
    burst(out, t, T_BOUGHT - 0.05, gx, 2.1, gz + 0.2, 1.1);
    void T_RIPPLES;
    return;
  }
  if (id === 12) { // Green Street: the cab driver points at the house; Lord Cochrane at his door shakes his head
    coach(cam, t, out, DRIVER_AT[0] - 3.4, DRIVER_AT[2] + 2.2, -1, false, "#4a2e2e", true);
    front(cam, t, out, I_DRIVER, DRIVER, "driver", DRIVER_AT[0], DRIVER_AT[2], at(t, T_HOUSE) ? "grin" : "neutral", at(t, T_STOP) ? { wave: 0.55 } : {});
    const shake = at(t, T_NOTHING - 0.4) ? 0.12 * Math.sin((t - T_NOTHING) * 16) * Math.exp(-1.5 * Math.max(0, t - T_NOTHING)) : 0;
    front(cam, t, out, I_COCH, COCHRANE, "coch", COCH_AT[0], COCH_AT[2], at(t, T_NOTHING) ? "stern" : at(t, T_COCHRANE) ? "shock" : "neutral", { headTilt: q(shake, 12) });
    burst(out, t, T_HOUSE - 0.05, GREEN[0] + 0.4, 3.0, GREEN[2] + 0.3, 1.4);
    void T_CAB2; void T_HERO;
    return;
  }
  if (id === 13) { // the Thames: the fisherman dredges; up comes the bundle; it opens on the scarlet pieces
    const [x, y, z] = FISHER_AT, h = haulAt(t);
    front(cam, t, out, I_FISH, FISHER, "fish", x - 0.6, z, at(t, T_PIECES) ? "shock" : at(t, T_PULLED) ? "grin" : "neutral", { wave: 0.35 + 0.35 * h }, y, false);
    card(out, "pole", 60, 400, drawPole, x + 0.15, y + 1.4 + 0.5 * h, z + 0.6, 0.12, 1.9, false, 0.5);
    const swap = smooth((t - (T_PIECES - 0.15)) / 0.25);
    const bx = x + 0.9, by = WATER_Y - 0.3 + 2.3 * h, bz = z + 0.9;
    if (h > 0.02) {
      if (swap < 1) card(out, "bundle", 240, 200, drawBundle, bx, by, bz, 0.9 * (1 - swap) * h, 0.75 * (1 - swap) * h);
      if (swap > 0) card(out, "pieces", 320, 220, drawPieces, bx, by, bz, 1.25 * swap, 0.86 * swap);
      if (swap < 0.5) drips(out, t, bx, by - 0.6, bz + 0.05, 0.5);
    }
    if (t > T_PULLED - 0.1 && t < T_PULLED + 0.5) { const su = q((t - T_PULLED + 0.1) / 0.6, 12); card(out, `splash${su}`, 400, 400, (pn) => fxSplash(pn, su), bx, WATER_Y + 0.3, bz, 1.4, 1.4, true); }
    burst(out, t, T_UNIFORM - 0.05, bx, by + 0.6, bz + 0.1, 1.1);
    burst(out, t, T_PIECES - 0.15, bx, by, bz + 0.1, 1.8, "#ffd2b0");
    void T_FISHERMAN;
    return;
  }
  if (id === 14) { // Leith: the officer collars de Berenger; banknotes burst from his case
    const [x, , z] = BERENGER_AT;
    front(cam, t, out, I_COL, BERENGER, "ber", x, z, at(t, T_CAUGHT) ? "shock" : "nervous", {});
    front(cam, t, out, I_OFF, OFFICER_L, "off", x + 1.05, z + 0.35, at(t, T_PLOTTERS2) ? "grin" : "stern", at(t, T_CAUGHT) ? { wave: 0.45 } : {});
    for (let k = 0; k < 7; k++) {
      const t0 = T_BANKNOTES - 0.1 + k * 0.12, u = (t - t0) / 1.5;
      if (u <= 0 || u >= 1) continue;
      const g = grow(t, t0, 0.12);
      card(out, "banknote", 120, 70, drawBanknote, x - cam.right.x * (0.5 + 1.1 * u + 0.2 * (k % 3)), 0.8 + 0.7 * Math.sin(u * 2.4) - 0.6 * u + 0.12 * (k % 2), z + 0.6, 0.3 * g, 0.18 * g, false, 2.5 * u + k);
    }
    burst(out, t, T_CAUGHT - 0.05, x + 0.5, 2.1, z + 0.2, 1.3);
    burst(out, t, T_PLOTTERS2 - 0.05, x - 0.5, 1.4, z + 0.4, 1.2, "#ffe08a");
    void T_CHARLES; void T_BACK;
    return;
  }
  // id 15 (end, golden): Napoleon in his camp at evening, laughing on "alive"; his soldiers grin
  const [x, , z] = NAP_AT;
  front(cam, t, out, I_NAP, NAPOLEON, "nap", x, z, at(t, T_ALIVE) ? "laugh" : "smile", at(t, T_ALIVE) ? { wave: 0.6 } : {});
  bicorne(out, x, z, cam);
  FRENCH.forEach((o, k) => front(cam, t, out, 20 + k, o, `fr${k}`, x - 1.6 - k * 1.4, z - 1.6 - k * 0.8, at(t, T_TIME) ? "laugh" : "grin", {}));
  burst(out, t, T_ALIVE - 0.05, x + 0.2, 2.3, z + 0.2, 1.6, "#ffe2b0");
  void T_NAPOLEON2; void T_HERO; void T_STOP; void T_PIECES; void T_RACED; void TOY_AT;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
