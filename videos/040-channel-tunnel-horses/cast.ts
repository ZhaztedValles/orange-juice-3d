// The cast and hand-drawn effects of "The Tunnel for Horses": the mining engineer Albert Mathieu (dark green coat, top
// hat) at his easel in the hall, the lawmakers on their benches, the coachman, the diggers on the beach, two fishermen,
// the traveller at the inn with his bread, the stable boy, two sailors, the British and the French tunnel worker of
// 1990 and the old coachman with his horse at the golden end. The drawn things: the coach and its two horses (side
// view, wheels and legs moving), a spare horse, the drawing of the plan, seagulls, bread, lamp flames, puffs of air,
// dust and bursts. Cards that arrive mid-shot grow in slowly (never pop) or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, fxBurst, fxPuff } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight } from "../../src/engine/cards";
import {
  D0, WY, SHOTS, CY, BEACH_Y, RAMP_X0, RAMP_X1, INN, CHIMS, CHIM_H, CH5, HALL_Z, TUN_Z, TW, LAMP_Y, LAMP_DX, SFLOOR, SVC_Z,
  MATHIEU, EASEL, CABINET, BRIT, FRENCHW, TOP, F_CHIM, F_INTO, F_INN, ISL_RX,
  smooth, clamp01, tunX, rampX, roadY, islX, islY, sailX, drawerU,
  T_HORSES, T_CHIMNEYS, T_PEACE, T_ALBERT, T_PLANS, T_LAMPS, T_HUGE, T_AIR, T_ISLAND, T_CHANGE, T_WAR, T_DRAWER,
  T_DIGGERS, T_STARTED, T_TROTTING, T_FLAMES, T_DAYLIGHT, T_INN, T_SEAGULLS, T_BREAD, T_STEER, T_LAMPPOSTS,
  T_REAL, T_BRITISH, T_FRENCH, T_BROKE, T_SHOOK, T_STOPS, T_HORSES3, T_EIGHTEEN,
} from "./story";

const MATHIEU_O: Outfit = { jacket: "#2f4a3a", pants: "#d8ccb0", boots: "#1e1a1e", hat: "tophat", buttons: "#d8c48a", skin: SKINS[1] };
const LAW: Outfit[] = [0, 1, 2, 3, 4, 5].map((v): Outfit => ({
  jacket: ["#2a3450", "#5a2e2e", "#3a3a40", "#4a3a2a", "#2e4a44", "#3e2e4a"][v], pants: "#2e2a34", boots: "#1e1a1e",
  hat: "hair", hair: ["#d8d2c4", "#3a2a1e", "#9a9488", "#6a4a2a", "#e8e2d4", "#2a1e18"][v], moustache: v % 3 === 1 ? "#3a2a1e" : undefined,
  sash: v === 2 ? "#c63a3e" : undefined, skin: SKINS[v % 3] }));
const DIG: Outfit[] = [0, 1, 2, 3].map((v): Outfit => ({ jacket: ["#c9b48a", "#8a5a3a", "#5a6a7a", "#b86a3a"][v], pants: "#4a4038", boots: "#2a1e18",
  hat: "cap", cap: ["#3a3a3a", "#6a4a2a", "#2a3a5a", "#4a3a2a"][v], moustache: v === 1 ? "#4a3020" : undefined, skin: SKINS[v % 4] }));
const FISH: Outfit[] = [{ jacket: "#e0b23a", pants: "#3a3a44", boots: "#2a1e18", hat: "cap", cap: "#2a3a5a", skin: SKINS[1] },
  { jacket: "#3a5a8a", pants: "#3a3a44", boots: "#2a1e18", hat: "hair", hair: "#6a4a2a", moustache: "#6a4a2a", skin: SKINS[2] }];
const SAIL: Outfit[] = [{ jacket: "#f1ece0", pants: "#2f4a7a", boots: "#2a1e18", hat: "cap", cap: "#2f4a7a", skin: SKINS[0] },
  { jacket: "#2f4a7a", pants: "#3a3a44", boots: "#2a1e18", hat: "hair", hair: "#3a2a1e", moustache: "#3a2a1e", skin: SKINS[3] }];
const TRAVELLER: Outfit = { jacket: "#7a3a4a", pants: "#3a3440", boots: "#1e1a1e", hat: "tophat", moustache: "#9a7a5a", skin: SKINS[0] };
const LADY: Outfit = { jacket: "#3a5a8a", pants: "#3a3440", boots: "#1e1a1e", hat: "bonnet", dress: "#c25a7a", skin: SKINS[1] };
const BOY: Outfit = { jacket: "#b86a3a", pants: "#4a4038", boots: "#2a1e18", hat: "cap", cap: "#5a3a2a", build: "kid", skin: SKINS[2] };
const BRIT_O: Outfit = { jacket: "#e8742c", pants: "#3a3a44", boots: "#2a2228", hat: "cap", cap: "#f2c32e", skin: SKINS[0] };
const FRENCH_O: Outfit = { jacket: "#e8742c", pants: "#3a3a44", boots: "#2a2228", hat: "cap", cap: "#f4f1ea", moustache: "#4a3020", skin: SKINS[1] };
const OLD: Outfit = { jacket: "#8a2e2e", pants: "#3a3440", boots: "#1e1a1e", hat: "tophat", moustache: "#e8e2d4", buttons: "#d8c48a", build: "stout", skin: SKINS[0] };

// ---------------- drawings ----------------
const BAY = "#8a5636", BAY_D = "#6a3e26", MANE = "#3a2418";
/** a horse in side view facing +x (canvas 640 x 360 units, hooves at y = 340), legs by phase (0..1); scale s about the hooves */
const horseAt = (p: Pen, x0: number, ph: number, s = 1, col = BAY) => {
  const X = (x: number) => x0 + x * s, Y = (y: number) => 340 - (340 - y) * s, w = 8 * s;
  const sw = Math.sin(ph * Math.PI * 2) * 22 * s, sw2 = Math.sin(ph * Math.PI * 2 + Math.PI) * 22 * s;
  // far legs, then body, then near legs
  p.line([[X(-48), Y(205)], [X(-48) - sw2 * 0.6, Y(272)], [X(-48) - sw2, Y(336)]], col === BAY ? BAY_D : "#7a6a5a", 14 * s);
  p.line([[X(52), Y(205)], [X(52) + sw * 0.6, Y(272)], [X(52) + sw, Y(336)]], col === BAY ? BAY_D : "#7a6a5a", 14 * s);
  p.line([[X(-92), Y(170)], [X(-122), Y(200)], [X(-128), Y(250)]], MANE, 14 * s); // tail
  p.ell(X(0), Y(185), 98 * s, 46 * s, col, w);
  p.poly([[X(62), Y(170)], [X(100), Y(92)], [X(128), Y(98)], [X(110), Y(190)]], col, w); // neck
  p.poly([[X(98), Y(84)], [X(160), Y(110)], [X(166), Y(134)], [X(146), Y(142)], [X(104), Y(122)]], col, w); // head
  p.poly([[X(100), Y(86)], [X(112), Y(60)], [X(118), Y(90)]], col, 6 * s); // ear
  p.line([[X(96), Y(96)], [X(70), Y(150)]], MANE, 12 * s); // mane
  p.dot(X(128), Y(104), 6 * s);
  p.line([[X(-60), Y(205)], [X(-60) + sw * 0.6, Y(272)], [X(-60) + sw, Y(336)]], col, 15 * s);
  p.line([[X(40), Y(205)], [X(40) - sw2 * 0.6, Y(272)], [X(40) - sw2, Y(336)]], col, 15 * s);
};
/** the coach (canvas 900 x 360): two horses in front (toward +x), the box with the coachman, the body with its windows and
 * a passenger's face, the big wheels turning; flip = facing -x */
const drawCoach = (p: Pen, ph: number, flip: boolean, pass: boolean) => {
  const g = p.g;
  g.save();
  if (flip) { g.translate(900, 0); g.scale(-1, 1); }
  // traces from the coach to the horses
  p.stroke([[420, 200], [640, 196]], 7, INK);
  horseAt(p, 730, ph, 0.82, "#6a4a36");
  horseAt(p, 610, (ph + 0.5) % 1, 0.86);
  // the body: a dark green box with a yellow line, two windows, the luggage rack, the coachman's box
  p.poly([[70, 110], [400, 110], [420, 150], [410, 270], [80, 270], [60, 150]], "#2e5a46", 10);
  p.poly([[80, 222], [410, 222], [408, 238], [82, 238]], "#e2b84a", 0);
  p.poly([[110, 128], [220, 128], [220, 200], [110, 200]], "#f2e6c4", 8);
  p.poly([[250, 128], [360, 128], [360, 200], [250, 200]], "#f2e6c4", 8);
  if (pass) { // a passenger's face in the front window, top hat
    p.ell(300, 172, 30, 30, "#f5c9a0", 6); p.dot(292, 166, 4); p.dot(310, 166, 4);
    p.poly([[276, 146], [324, 146], [320, 108], [280, 108]], "#2a2228", 6);
  }
  p.poly([[90, 96], [380, 96], [372, 110], [98, 110]], "#4a3426", 8);
  p.poly([[402, 160], [470, 160], [470, 178], [402, 178]], "#4a3426", 8); // the box seat
  // the coachman on his box: red coat, hat, whip
  p.poly([[410, 158], [460, 158], [452, 96], [418, 96]], "#a8343a", 8);
  p.ell(436, 78, 24, 25, "#ffe2c2", 6); p.dot(446, 74, 4);
  p.poly([[416, 60], [456, 60], [452, 30], [420, 30]], "#24242c", 6);
  p.stroke([[456, 112], [520, 40], [560, 60]], 5, INK);
  // the wheels: rims, hubs and turning spokes
  for (const [cx, r] of [[130, 62], [360, 54]] as const) {
    p.ell(cx, 300, r, r, null, 12);
    p.ell(cx, 300, r - 6, r - 6, null, 0);
    for (let k = 0; k < 6; k++) { const a = ph * Math.PI * 2 * (62 / r) + (k * Math.PI) / 3; p.stroke([[cx, 300], [cx + (r - 6) * Math.cos(a), 300 + (r - 6) * Math.sin(a)]], 6, "#7a4a2a"); }
    p.ell(cx, 300, r, r, null, 0);
    p.g.lineWidth = 10; p.g.strokeStyle = "#5a3a22"; p.g.beginPath(); p.g.arc(cx, 300, r - 4, 0, Math.PI * 2); p.g.stroke();
    p.ell(cx, 300, 13, 13, "#e2b84a", 6);
  }
  g.restore();
};
/** a single horse card (canvas 420 x 360), facing +x or -x */
const drawHorse = (p: Pen, ph: number, flip: boolean, col: string) => {
  const g = p.g; g.save();
  if (flip) { g.translate(420, 0); g.scale(-1, 1); }
  horseAt(p, 200, ph, 1.0, col);
  g.restore();
};
/** the plan (canvas 400 x 300): parchment, the sea, the seabed, the tunnel with its lamps, the chimneys and the island */
const drawPlan = (p: Pen) => {
  p.poly([[12, 14], [388, 10], [392, 290], [8, 286]], "#efe2c0", 10);
  const g = p.g;
  g.fillStyle = "#9cc0d8"; g.fillRect(24, 70, 352, 70);
  g.fillStyle = "#b08a5a"; g.fillRect(24, 140, 352, 120);
  p.stroke([[24, 70], [60, 64], [100, 72], [140, 64], [180, 72], [220, 64], [260, 72], [300, 64], [340, 72], [376, 66]], 5, "#3a5a8a");
  p.poly([[160, 70], [176, 44], [224, 44], [240, 70]], "#7aa04a", 6); // the island
  p.poly([[24, 196], [376, 196], [376, 222], [24, 222]], "#3a2a22", 5); // the tunnel
  for (let x = 44; x < 370; x += 30) p.dot(x, 209, 5, "#ffc84a");
  for (const x of [70, 120, 280, 330]) p.stroke([[x, 196], [x, 48]], 7, "#2a2a30");
  p.stroke([[200, 196], [200, 70]], 5, "#3a2a22");
  p.ell(352, 40, 18, 18, "#e2b84a", 4); // a little sun in the corner
};
/** a seagull (canvas 220 x 140), wings by phase */
const drawGull = (p: Pen, ph: number) => {
  const up = Math.sin(ph * Math.PI * 2) * 40;
  p.line([[110, 78], [60, 70 - up], [14, 84 - up * 0.6]], "#d8dce2", 12);
  p.line([[110, 78], [160, 70 - up], [206, 84 - up * 0.6]], "#d8dce2", 12);
  p.ell(110, 84, 40, 20, "#f6f6f2", 8);
  p.ell(150, 74, 16, 14, "#f6f6f2", 6); p.dot(154, 70, 3);
  p.poly([[164, 74], [186, 78], [164, 82]], "#f0b030", 4);
};
/** a loaf of bread (canvas 200 x 120) */
const drawBread = (p: Pen) => {
  p.ell(100, 64, 84, 42, "#d89a50", 8);
  for (const x of [64, 100, 136]) p.stroke([[x - 10, 40], [x + 10, 60]], 6, "#a86a30");
};
/** a soft lamp flame glow (canvas 128 x 128) */
const drawFlame = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(255,240,190,0.95)"); gr.addColorStop(0.25, "rgba(255,190,90,0.55)"); gr.addColorStop(1, "rgba(255,150,60,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
/** a hammer card for the diggers (canvas 160 x 160), swung by angle */
const drawPick = (p: Pen) => {
  p.line([[30, 140], [120, 40]], "#8a5a3a", 12);
  p.poly([[96, 22], [150, 56], [140, 66], [86, 34]], "#5a5a62", 7);
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = D0 + 0.04, shadow = true) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, 1));
  if (shadow) blob(out, x, y, z, 1);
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
/** a puff cycle: continuous puffs (life seconds, n of them) rising from a point; sizes by phase, never popping */
const puffs = (out: Stage, t: number, x: number, y: number, z: number, s: number, n = 3, life = 1.8, rise = 1.2) => {
  for (let k = 0; k < n; k++) {
    const u = (((t / life + k / n) % 1) + 1) % 1, uq = q(u, 20);
    card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y + u * rise, z, s * (0.5 + u), s * (0.5 + u), true);
  }
};
/** the coach at (x, y = ground, z) moving toward dir (+1 / -1 along x); flips to face its screen direction */
const coach = (cam: CamInfo, t: number, out: Stage, x: number, y: number, z: number, dir: number, moving = true, pass = true, rot = 0) => {
  const flip = dir * cam.right.x < 0, ph = moving ? q(((t * 1.9) % 1 + 1) % 1, 40) : 0.25;
  const bob = moving ? 0.03 * Math.abs(Math.sin(t * Math.PI * 3.8)) : 0;
  card(out, `coach${ph}${flip ? "L" : "R"}${pass ? "p" : ""}`, 900, 360, (pn) => drawCoach(pn, ph, flip, pass), x + dir * 1.6, y + 1.42 + bob, z, 7.4, 2.96, false, rot);
  blob(out, x + dir * 1.6, y, z, 2.6, 0.8);
};
const horse = (cam: CamInfo, t: number, out: Stage, x: number, y: number, z: number, dir: number, col = BAY, ph = 0.25, face?: boolean) => {
  const flip = face ?? dir * cam.right.x < 0;
  card(out, `horse${col}${ph}${flip ? "L" : "R"}`, 420, 360, (pn) => drawHorse(pn, ph, flip, col), x, y + 1.18, z, 2.75, 2.36);
  blob(out, x, y, z, 1.6, 0.8);
};
/** flames on the tunnel lamps near the lens */
const flames = (cam: CamInfo, out: Stage, k = 1) => {
  for (let x = -216; x < 58; x += LAMP_DX) for (const s of [-1, 1]) {
    const lz = TUN_Z + s * (TW - 0.3);
    if (Math.abs(x - cam.pos.x) > 45) continue;
    card(out, "flame", 128, 128, drawFlame, x, LAMP_Y + 0.08, lz, 0.9 * k, 0.9 * k, true);
  }
};
/** lawmakers on the benches of the hall (seated, facing the lens) */
const lawmakers = (cam: CamInfo, t: number, out: Stage, expr: (k: number) => Expr, stand = false) => {
  let k = 0;
  for (let r = 0; r < 4; r++) for (const s of [-1, 1]) for (let j = 0; j < 3; j++) {
    const x = s * (1.6 + j * 1.6 + (r % 2) * 0.5), z = HALL_Z + 2.3 + r * 2.4;
    if (Math.hypot(x - cam.pos.x, z - cam.pos.z) < 2.5) { k++; continue; }
    front(cam, t, out, 40 + k, LAW[k % LAW.length], `l${k % LAW.length}`, x, z, expr(k), stand ? { wave: k % 4 === 0 ? 0.6 : 0 } : { mode: "sit" }, 0.02, stand);
    k++;
  }
};
const mathieu = (cam: CamInfo, t: number, out: Stage, expr: Expr, extra: FrontOpts = {}) => front(cam, t, out, 1, MATHIEU_O, "mathieu", MATHIEU[0], MATHIEU[1], expr, extra, 0.32);
/** the plan on the easel; u = 0 shown .. 1 rolled up and gone into the drawer */
const plan = (out: Stage, u = 0) => {
  if (u >= 1) return;
  const [ex, ez] = EASEL, [cx, cz] = CABINET, x = ex + (cx - ex) * u, y = 1.75 + (0.9 - 1.75) * u, z = ez + 0.12 + (cz + 0.4 - ez) * u;
  const s = 1 - 0.75 * u;
  card(out, "plan", 400, 300, drawPlan, x, y, z, 1.6 * s, 1.2 * s * (1 - 0.6 * u));
};
/** the gull flying across: from (x0, y0) toward +x at speed v */
const gull = (out: Stage, t: number, x: number, y: number, z: number, s = 1) => {
  const ph = q((t * 2.6) % 1, 12);
  card(out, `gull${ph}`, 220, 140, (pn) => drawGull(pn, ph), x, y, z, 0.9 * s, 0.57 * s);
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  if (id === 1) { // hook: the coach trots through the lamp-lit tunnel; then the sea with its line of chimneys
    if (f < F_CHIM) {
      coach(cam, t, out, tunX(1, t), 0, TUN_Z - 0.3, -1);
      flames(cam, out);
      burst(out, t, T_HORSES - 0.05, tunX(1, t) - 4.5, 2.9, TUN_Z - 0.3, 1.6);
      return;
    }
    for (const x of CHIMS) if (x > -140 && x < 140) puffs(out, t, x, WY + CHIM_H + 2.2, 0, 3.2, 2, 2.2, 2.5);
    void T_CHIMNEYS;
    return;
  }
  if (id === 2) { // the hall: lawmakers, Mathieu at his easel
    lawmakers(cam, t, out, (k) => (at(t, T_PEACE) ? (k % 3 ? "smile" : "laugh") : "neutral"));
    mathieu(cam, t, out, at(t, T_EIGHTEEN) ? "smile" : "neutral");
    plan(out);
    return;
  }
  if (id === 3) { // close on Mathieu, pointing at the plan
    mathieu(cam, t, out, at(t, T_PLANS) ? "grin" : "smile", { wave: at(t, T_PLANS) ? 0.45 : 0.2 });
    plan(out);
    burst(out, t, T_PLANS - 0.05, EASEL[0] + 0.3, 2.75, EASEL[1] + 0.3, 1.1);
    void T_ALBERT;
    return;
  }
  if (id === 4) { // the coach rolls under the seabed past the lamps
    coach(cam, t, out, tunX(4, t), 0, TUN_Z - 0.3, -1);
    flames(cam, out, 1 + 0.25 * grow(t, T_LAMPS, 0.3));
    burst(out, t, T_LAMPS - 0.05, Math.round((tunX(4, t) - 3) / LAMP_DX) * LAMP_DX - 6, LAMP_Y + 0.3, TUN_Z - TW + 0.5, 1.2);
    return;
  }
  if (id === 5) { // the huge chimney; air pulled in at the top; two fishermen in a rowing boat look up
    const bx = CH5 - 3.2, bz = 4.6;
    front(cam, t, out, 20, FISH[0], "f0", bx - 0.9, bz + 0.4, at(t, T_HUGE) ? "shock" : "neutral", { mode: "sit" }, WY + 0.55, false);
    front(cam, t, out, 21, FISH[1], "f1", bx + 0.9, bz - 0.4, at(t, T_HUGE) ? "dazed" : "smile", at(t, T_AIR) ? { mode: "sit", wave: 0.5 } : { mode: "sit" }, WY + 0.55, false);
    puffs(out, t, CH5, WY + CHIM_H + 2.4, 0, 2.4, 3, 2.0, 1.6);
    burst(out, t, T_HUGE - 0.05, CH5 + 2.5, WY + CHIM_H - 2, 1.5, 3.6);
    return;
  }
  if (id === 6) { // the island: coaches at the inn, the stable, the horses changed
    coach(cam, t, out, INN[0] + 1.5, D0, -1.2, 1, false);
    coach(cam, t, out, -2 + (t - 24.2) * 1.2, D0, 1.3, 1, true);
    horse(cam, t, out, 9, D0, -9.2, -1, "#d8d0c0");
    horse(cam, t, out, 12.5, D0, -9.4, 1, BAY);
    front(cam, t, out, 30, BOY, "boy", 10.8, -8.2, at(t, T_CHANGE) ? "laugh" : "smile", at(t, T_CHANGE) ? { wave: 0.6 } : {});
    front(cam, t, out, 31, TRAVELLER, "trav", INN[0] - 2.2, INN[1] + 2.0, "smile");
    front(cam, t, out, 32, LADY, "lady", INN[0] - 3.3, INN[1] + 2.6, "smile");
    burst(out, t, T_ISLAND - 0.05, 0, D0 + 9, 0, 6);
    return;
  }
  if (id === 7) { // back in the hall: the war is back; the plans roll into the drawer
    const u = drawerU(t);
    mathieu(cam, t, out, at(t, T_DRAWER) ? "pained" : at(t, T_WAR) ? "shock" : "neutral");
    lawmakers(cam, t, out, () => (at(t, T_WAR) ? "nervous" : "neutral"));
    plan(out, u);
    burst(out, t, T_WAR - 0.05, -2.6, 2.9, HALL_Z - 3.8, 1.4, "#ffd2a0");
    void T_DRAWER;
    return;
  }
  if (id === 8) { // the diggers start on the beach under the cliffs
    for (let k = 0; k < 4; k++) {
      const x = RAMP_X0 + 1.8 + k * 2.6, z = (k % 2 ? 1.6 : -1.4), swing = Math.sin(t * 6 + k * 1.7);
      const y = roadY(x);
      front(cam, t, out, 10 + k, DIG[k], `d${k}`, x, z, at(t, T_STARTED) ? (k % 2 ? "grin" : "laugh") : at(t, T_DIGGERS) ? "stern" : "neutral", { wave: 0.35 + 0.3 * (swing * 0.5 + 0.5) }, y + 0.04);
      card(out, "pick", 160, 160, drawPick, x + 0.45 * cam.right.x, y + 1.6 + 0.25 * swing, z + 0.45 * cam.right.z, 0.9, 0.9, false, -0.6 + 0.5 * swing);
      if (at(t, T_STARTED)) puffs(out, t + k * 0.4, x - 0.6, y + 0.2, z + 0.3, 0.7, 2, 1.2, 0.6);
    }
    burst(out, t, T_STARTED - 0.05, RAMP_X0 + 6, BEACH_Y + 3.2, 0, 2.0);
    return;
  }
  if (id === 9) { // the coach to Paris trots down the ramp into the portal; then the tunnel of little flames
    if (f < F_INTO) {
      const x = rampX(t), y = roadY(x), slope = x > RAMP_X0 && x < RAMP_X1 ? Math.atan2(2.0, RAMP_X1 - RAMP_X0) : 0;
      coach(cam, t, out, x, y, 0, -1, true, true, cam.right.x > 0 ? slope : -slope);
      front(cam, t, out, 50, LADY, "lady", RAMP_X1 + 1.5, 4.6, at(t, T_TROTTING) ? "laugh" : "smile", { wave: 0.7 }, BEACH_Y + 0.04);
      front(cam, t, out, 51, BOY, "boy", RAMP_X1 + 0.2, 5.4, "grin", { wave: 0.5 }, BEACH_Y + 0.04);
      return;
    }
    coach(cam, t, out, tunX(9, t), 0, TUN_Z - 0.3, -1);
    flames(cam, out, 1 + 0.2 * grow(t, T_FLAMES, 0.3));
    return;
  }
  if (id === 10) { // the island: the coach climbs into daylight; then the inn, the traveller's bread and a seagull
    if (f < F_INN) {
      const x = islX(t), y = islY(x), slope = x < 13 && x > ISL_RX ? Math.atan2(1.6, 10) : 0;
      coach(cam, t, out, x, y, 0, -1, true, true, cam.right.x > 0 ? -slope : slope);
      front(cam, t, out, 30, BOY, "boy", 1.5, -4.2, at(t, T_DAYLIGHT) ? "laugh" : "smile", { wave: 0.6 });
      horse(cam, t, out, -1.5, D0, -4.8, 1, "#d8d0c0");
      burst(out, t, T_DAYLIGHT - 0.05, 8, D0 + 3.5, 0, 2.2);
      return;
    }
    const [ix, iz] = INN;
    // the traveller at the inn door with his bread; the gull swoops in and steals it on "bread"
    const steal = clamp01((t - T_BREAD + 0.15) / 0.5);
    front(cam, t, out, 31, TRAVELLER, "trav", ix + 0.2, iz + 1.6, at(t, T_BREAD) ? "shock" : at(t, T_SEAGULLS) ? "nervous" : "grin", { wave: 0.3 });
    front(cam, t, out, 32, LADY, "lady", ix - 1.4, iz + 1.2, at(t, T_BREAD) ? "laugh" : "smile");
    horse(cam, t, out, ix + 3.4, D0, iz + 0.6, -1, BAY);
    const bx = ix + 0.2 + 0.55 * cam.right.x, bz = iz + 1.7 + 0.55 * cam.right.z;
    // the gull glides in from the upper right (screen) to the bread, then carries it off to the left and up
    const k = smooth((t - T_SEAGULLS + 0.3) / 1.1), off = 2.4 * (1 - k) - 2.6 * steal, gx = bx + cam.right.x * off, gz = bz + cam.right.z * off + 0.2;
    const gy = D0 + 1.75 + 1.4 * (1 - k) + 1.5 * steal;
    if (steal < 1) card(out, "bread", 200, 120, drawBread, bx + (gx - bx) * steal, D0 + 1.55 + (gy - D0 - 1.55) * steal, bz + (gz - bz) * steal, 0.5, 0.3);
    if (at(t, T_SEAGULLS - 0.3)) gull(out, t, gx, gy + 0.15, gz, 1.2 * grow(t, T_SEAGULLS - 0.3, 0.25));
    burst(out, t, T_BREAD - 0.05, bx, D0 + 2.4, bz + 0.2, 1.1);
    void T_INN;
    return;
  }
  if (id === 11) { // the sailing boat steers between the chimneys
    const x = sailX(t);
    front(cam, t, out, 60, SAIL[0], "s0", x + 1.6, 9.6, at(t, T_LAMPPOSTS) ? "laugh" : at(t, T_STEER) ? "stern" : "smile", at(t, T_LAMPPOSTS) ? { wave: 0.6 } : {}, WY + 0.84, false);
    front(cam, t, out, 61, SAIL[1], "s1", x - 1.4, 8.6, "grin", {}, WY + 0.84, false);
    for (const cx of CHIMS) if (cx > 30 && cx < 200) puffs(out, t + cx * 0.01, cx, WY + CHIM_H + 2.3, 0, 2.2, 2, 2.2, 1.6);
    burst(out, t, T_LAMPPOSTS - 0.05, 88, WY + CHIM_H + 3, 0, 4);
    return;
  }
  if (id === 12) { // the real sea: a gull or two over the empty water
    gull(out, t, 190 + (t - 50) * 4, 14, -6, 3);
    gull(out, t + 0.3, 205 + (t - 50) * 3.5, 19, 8, 3);
    void T_REAL;
    return;
  }
  if (id === 13) { // 1990: the last wall of rock; the hole opens; a handshake through it
    const shake = at(t, T_SHOOK);
    front(cam, t, out, 70, BRIT_O, "brit", BRIT[0], BRIT[1], shake ? "laugh" : at(t, T_BROKE) ? "shock" : at(t, T_BRITISH) ? "grin" : "stern", shake ? { wave: 0.5 + 0.15 * Math.sin(t * 14) } : {}, SFLOOR + 0.02);
    if (at(t, T_BROKE)) front(cam, t, out, 71, FRENCH_O, "french", FRENCHW[0], FRENCHW[1], shake ? "laugh" : "grin", shake ? { wave: 0.5 + 0.15 * Math.sin(t * 14 + 1) } : {}, SFLOOR + 0.02, false);
    burst(out, t, T_BROKE - 0.05, 0.3, SFLOOR + 1.9, SVC_Z + 0.3, 1.3);
    if (at(t, T_BROKE)) puffs(out, t, 0.4, SFLOOR + 1.0, SVC_Z + 0.6, 1.0, 3, 1.6, 1.0);
    burst(out, t, T_SHOOK - 0.05, 0.4, SFLOOR + 2.4, SVC_Z + 0.2, 1.2);
    void T_FRENCH;
    return;
  }
  // id 14 (golden): the clifftop at sunset: an old coachman and his horse look out over the sea
  const [tx, tz] = TOP;
  front(cam, t, out, 80, OLD, "old", tx, tz, at(t, T_HORSES3) ? "laugh" : at(t, T_STOPS) ? "grin" : "smile", at(t, T_HORSES3) ? { wave: 0.55 } : {}, CY + 0.64);
  horse(cam, t, out, tx - 0.6, CY + 0.6, tz - 2.4, -1, BAY, 0.25, false);
  burst(out, t, T_HORSES3 - 0.05, tx - 2.2, CY + 3.4, tz - 1.0, 1.4);
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
