// The cast and hand-drawn effects of "The Houseboat Aerodrome": Samuel Langley (dark coat, top hat, white
// moustache), his engineer Charles Manly (leather jacket, cap) in the pilot's car, the workmen on the roof and the deck,
// the invited guests, an army officer, the newsboy and the laughing gentlemen, the two bicycle makers at Kitty Hawk,
// Glenn Curtiss on the lake, the museum official and visitors, Orville Wright and a dock hand at the golden end.
// The drawn things: splashes, money bags, the car of the analogy with a paper fan out of its window, the newspaper,
// the Flyer, the ribbon, the crate on its rope, bursts and puffs. Cards that arrive mid-shot grow in or rise (never pop)
// or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, OFFICER, fxBurst, fxPuff, fxSplash } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight } from "../../src/engine/cards";
import {
  WY, SHOTS, DECK, ROOF, TR0, HULL_Z, HALL_Z, STX, KHX, ROADZ, LAKEX, DOCKX, DOCK_Y, DOCK_Z, LANGLEY, DESK, NEWSBOY,
  F_TRAPPED, SPLASHES, smooth, clamp01, aeroAt, seatOf, hopY, carX, flyX, flyY, crateU, shipX, Aero,
  T_TOOK, T_SMITHSONIAN, T_FIFTY, T_BUILD, T_CATAPULT, T_MANLY, T_ABOARD, T_DIVES, T_BLAMES, T_REBUILD, T_GUESTS, T_CROWD,
  T_THROWS, T_FOLD, T_FLIPS, T_TRAPPED, T_HOLD, T_FOLDS, T_FLAT, T_LAUGHED, T_MONEY, T_STOPPED, T_FLEW, T_KITTY,
  T_CURTISS, T_ENGINE, T_HOPPED, T_FIRST, T_MAN, T_SENT, T_LONDON, T_HOME, T_DIED, T_LANGLEY,
} from "./story";

const LANGLEY_O: Outfit = { jacket: "#2a2a34", pants: "#3a3440", boots: "#1e1a1e", hat: "tophat", moustache: "#ece6da", buttons: "#d8c48a", build: "stout", skin: SKINS[0] };
const MANLY_O: Outfit = { jacket: "#7a4e2c", pants: "#4a4038", boots: "#2a1e18", hat: "cap", cap: "#3a3a40", moustache: "#3a2a1e", skin: SKINS[1] };
const WORK: Outfit[] = [0, 1, 2].map((v): Outfit => ({ jacket: ["#c9b48a", "#5a6a7a", "#b86a3a"][v], pants: "#4a4038", boots: "#2a1e18",
  hat: "cap", cap: ["#3a3a3a", "#6a4a2a", "#2a3a5a"][v], moustache: v === 1 ? "#4a3020" : undefined, skin: SKINS[(v + 1) % 4] }));
const GUEST: Outfit[] = [0, 1, 2, 3, 4, 5, 6].map((v): Outfit => (v % 3 === 1
  ? { jacket: ["#3a5a8a", "#5a2e4a", "#2e5a4a"][v % 3], pants: "#3a3440", boots: "#1e1a1e", hat: "bonnet", dress: ["#c25a7a", "#d9a441", "#5a8fc2"][v % 3], skin: SKINS[v % 4] }
  : { jacket: ["#2a3450", "#5a2e2e", "#3a3a40", "#4a3a2a", "#2e4a44"][v % 5], pants: "#2e2a34", boots: "#1e1a1e", hat: "tophat",
    moustache: v % 2 ? "#3a2a1e" : undefined, skin: SKINS[v % 4] }));
const ARMY: Outfit = { ...OFFICER, jacket: "#3a4a6a", hat: "cap", cap: "#2a3450", sword: false };
const BOY: Outfit = { jacket: "#b86a3a", pants: "#4a4038", boots: "#2a1e18", hat: "cap", cap: "#5a3a2a", build: "kid", skin: SKINS[2] };
const WILBUR: Outfit = { jacket: "#3a3a44", pants: "#3a3440", boots: "#1e1a1e", hat: "cap", cap: "#4a4a52", skin: SKINS[0] };
const LIFESAVER: Outfit[] = [0, 1, 2].map((v): Outfit => ({ jacket: ["#2f4a7a", "#3a3a44", "#5a4a3a"][v], pants: "#3a3a44", boots: "#2a1e18",
  hat: v === 1 ? "hair" : "cap", hair: "#5a3a2a", cap: "#2f4a7a", moustache: v === 2 ? "#5a3a2a" : undefined, skin: SKINS[(v + 2) % 4] }));
const CURTISS_O: Outfit = { jacket: "#8a5a3a", pants: "#4a4038", boots: "#2a1e18", hat: "cap", cap: "#d8c8a0", skin: SKINS[1] };
const OFFICIAL: Outfit = { jacket: "#2a2a34", pants: "#2e2a34", boots: "#1e1a1e", hat: "hair", hair: "#9a9488", moustache: "#9a9488", buttons: "#d8c48a", skin: SKINS[0] };
const ORVILLE: Outfit = { jacket: "#4a4a54", pants: "#3a3440", boots: "#1e1a1e", hat: "hair", hair: "#7a6a5a", moustache: "#7a5a3a", skin: SKINS[0] };

// ---------------- drawings ----------------
/** a money bag (canvas 200 x 220) with a painted dollar sign */
const drawBag = (p: Pen) => {
  p.poly([[60, 70], [140, 70], [186, 150], [170, 208], [30, 208], [14, 150]], "#c9b07a", 8);
  p.poly([[70, 40], [130, 40], [140, 72], [60, 72]], "#c9b07a", 7);
  p.stroke([[58, 74], [142, 74]], 9, "#8a5a3a");
  const g = p.g; g.font = "bold 92px sans-serif"; g.textAlign = "center"; g.fillStyle = "#3e6a4a"; g.fillText("$", 100, 180);
};
/** the car of the analogy (canvas 640 x 360), side view facing +x: a red open-window car, a passenger whose arm holds a
 * paper fan out of the window; fold 0 open .. 1 folded flat; ph turns the wheels */
const drawCar = (p: Pen, fold: number, ph: number) => {
  p.g.translate(0, 120);
  // the fan: pleats from the hand, spread over an angle that closes as it folds flat against the wind
  const hx = 470, hy = 120, open = (1 - fold) * 150 + 8, n = 9, R = 120;
  // body
  p.poly([[40, 250], [60, 190], [150, 180], [210, 110], [420, 108], [470, 180], [600, 192], [620, 250], [600, 290], [60, 290]], "#d8463a", 10);
  p.poly([[226, 124], [320, 124], [320, 182], [196, 182]], "#bfe0ee", 8);
  p.poly([[336, 124], [410, 124], [452, 182], [336, 182]], "#bfe0ee", 8);
  // the passenger in the front window, arm out
  p.ell(372, 150, 26, 28, "#f5c9a0", 6); p.dot(382, 146, 4);
  p.poly([[350, 122], [396, 122], [392, 104], [354, 104]], "#e8b84a", 5);
  p.line([[396, 172], [440, 150], [hx, hy + 14]], "#f5c9a0", 14);
  for (let i = 0; i < n; i++) {
    const a = ((-90 - open / 2 + (open * i) / (n - 1)) * Math.PI) / 180 - fold * 1.1;
    const col = i % 2 ? "#f4ecd8" : "#e2d4b4";
    const a2 = a + ((open / (n - 1)) * Math.PI) / 180;
    if (i < n - 1) p.poly([[hx, hy], [hx + R * Math.cos(a), hy + R * Math.sin(a)], [hx + R * Math.cos(a2), hy + R * Math.sin(a2)]], col, 4);
  }
  p.dot(hx, hy, 7, "#8a5a3a");
  // wheels
  for (const cx of [150, 500]) {
    p.ell(cx, 290, 52, 52, "#2a2a30", 10); p.ell(cx, 290, 24, 24, "#c8c2b4", 6);
    for (let k = 0; k < 3; k++) { const a = ph * Math.PI * 2 + (k * Math.PI * 2) / 3; p.stroke([[cx, 290], [cx + 22 * Math.cos(a), 290 + 22 * Math.sin(a)]], 5, INK); }
  }
  // wind lines
  for (const [y, l] of [[60, 80], [100, 120], [160, 70]] as const) p.stroke([[600, y], [600 - l, y]], 6, "rgba(255,255,255,0.9)");
};
/** the newspaper (canvas 240 x 300): columns of type and a drawing of a machine falling into water */
const drawPaper = (p: Pen) => {
  p.poly([[10, 10], [230, 14], [228, 292], [12, 288]], "#f1ead8", 8);
  p.poly([[26, 30], [214, 30], [214, 62], [26, 62]], "#2a2228", 0);
  p.poly([[26, 76], [214, 76], [214, 176], [26, 176]], "#bcd4e0", 5);
  p.stroke([[60, 100], [150, 150]], 8, INK); p.stroke([[80, 140], [130, 108]], 10, "#efe6cc");
  p.stroke([[40, 160], [80, 150], [120, 162], [160, 150], [200, 160]], 5, "#3a5a8a");
  for (let y = 192; y < 280; y += 14) { p.stroke([[26, y], [110, y]], 5, "#8a8478"); p.stroke([[128, y], [214, y]], 5, "#8a8478"); }
};
/** the Flyer (canvas 900 x 300) seen from the side, facing +x: two long wings with struts, the elevator in front on its
 * outriggers, the twin rudder behind, a pilot lying on the lower wing, two propellers turning */
const drawFlyer = (p: Pen, ph: number) => {
  const wing = (y: number) => p.poly([[220, y - 10], [640, y - 10], [650, y + 6], [210, y + 6]], "#efe6cc", 7);
  wing(110); wing(200);
  for (const x of [240, 330, 420, 510, 600]) p.stroke([[x, 116], [x, 194]], 6, "#6a4a2a");
  p.stroke([[640, 200], [800, 170]], 6, "#6a4a2a"); p.stroke([[640, 116], [800, 160]], 6, "#6a4a2a");
  p.poly([[770, 150], [860, 150], [866, 170], [764, 170]], "#efe6cc", 6);
  p.stroke([[210, 150], [80, 150]], 6, "#6a4a2a"); p.stroke([[210, 200], [80, 160]], 6, "#6a4a2a");
  p.poly([[60, 110], [92, 110], [92, 190], [60, 190]], "#efe6cc", 6);
  // the pilot lying on the lower wing
  p.poly([[380, 190], [500, 186], [500, 198], [380, 198]], "#3a3a44", 6);
  p.ell(518, 186, 20, 18, "#f5c9a0", 5); p.poly([[502, 176], [534, 176], [530, 164], [506, 164]], "#4a4a52", 4);
  // propellers behind the wings
  for (const y of [130, 180]) { const s = Math.abs(Math.cos(ph * Math.PI * 2)); p.poly([[196, y - 34 * s], [206, y - 34 * s], [206, y + 34 * s], [196, y + 34 * s]], "#8a5a3a", 4); }
  // the skids
  p.stroke([[260, 230], [620, 230], [660, 216]], 7, "#6a4a2a");
  for (const x of [300, 560]) p.stroke([[x, 206], [x, 230]], 6, "#6a4a2a");
};
/** a blue first-prize ribbon rosette (canvas 220 x 320) */
const drawRibbon = (p: Pen) => {
  p.poly([[80, 150], [60, 310], [100, 280], [110, 150]], "#3a6ac2", 6);
  p.poly([[140, 150], [160, 310], [120, 280], [110, 150]], "#3a6ac2", 6);
  const pts: [number, number][] = [];
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 92 : 104; pts.push([110 + r * Math.cos(a), 110 + r * Math.sin(a)]); }
  p.poly(pts, "#4a7ad8", 7);
  p.ell(110, 110, 60, 60, "#f2d26a", 6);
  const g = p.g; g.font = "bold 72px sans-serif"; g.textAlign = "center"; g.fillStyle = "#2a2228"; g.fillText("1", 110, 136);
};
/** the crate on its rope (canvas 260 x 520): a long rope up out of the top of the card, the crate stencilled with a
 * little biplane */
const drawCrate = (p: Pen) => {
  p.stroke([[130, 0], [130, 300]], 7, "#5a4030");
  p.stroke([[130, 300], [40, 330]], 5, "#5a4030"); p.stroke([[130, 300], [220, 330]], 5, "#5a4030");
  p.poly([[20, 330], [240, 330], [240, 510], [20, 510]], "#b8864e", 8);
  for (const y of [390, 450]) p.stroke([[24, y], [236, y]], 5, "#7a5230");
  p.stroke([[70, 400], [190, 400]], 6, "#2a2228"); p.stroke([[70, 440], [190, 440]], 6, "#2a2228");
  for (const x of [90, 130, 170]) p.stroke([[x, 400], [x, 440]], 4, "#2a2228");
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = 0, shadow = true, roll = 0) => {
  const pl = person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, 1);
  if (roll) pl.roll = roll;
  out.places.push(pl);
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
/** a splash rising from the water at time t0 (lasts 1.1 s) */
const splash = (out: Stage, t: number, t0: number, x: number, z: number, s: number) => {
  const u = (t - t0 + 0.03) / 1.1;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 24);
  card(out, `splash${uq}`, 800, 800, (pn) => fxSplash(pn, uq), x, WY + s * 0.38, z, s, s, false);
};
const puffs = (out: Stage, t: number, x: number, y: number, z: number, s: number, n = 3, life = 1.8, rise = 1.2) => {
  for (let k = 0; k < n; k++) {
    const u = (((t / life + k / n) % 1) + 1) % 1, uq = q(u, 20);
    card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y + u * rise, z, s * (0.5 + u), s * (0.5 + u), true);
  }
};
/** Manly sitting in the pilot's car of a pose (tilted with the machine) */
const pilot = (cam: CamInfo, t: number, out: Stage, a: Aero, expr: Expr, extra: FrontOpts = {}) => {
  if (a.wreck) return;
  const [x, y] = seatOf(a);
  front(cam, t, out, 2, MANLY_O, "manly", x, 0.05, expr, { mode: "sit", ...extra }, y - 0.35, false, a.pitch * 0.6);
};
const langley = (cam: CamInfo, t: number, out: Stage, x: number, z: number, y: number, expr: Expr, extra: FrontOpts = {}) =>
  front(cam, t, out, 1, LANGLEY_O, "langley", x, z, expr, extra, y);
/** the guests along the deck rail */
const guests = (cam: CamInfo, t: number, out: Stage, expr: (k: number) => Expr, n = 7, wave = false) => {
  for (let k = 0; k < n; k++) {
    const x = -10 + k * 2.5 + (k % 2) * 0.4, z = HULL_Z - 0.9 - (k % 2) * 0.6;
    front(cam, t, out, 20 + k, GUEST[k], `g${k}`, x, z, expr(k), wave && k % 3 === 0 ? { wave: 0.6 } : {}, DECK + 0.02);
  }
};
// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  const a = aeroAt(id, t);
  if (id === 1) { // hook: the machine leaves the roof and dives into the river; guests on the deck
    if (a) pilot(cam, t, out, a, at(t, T_TOOK) ? "shock" : "grin");
    guests(cam, t, out, () => (at(t, SPLASHES[0]) ? "shock" : at(t, T_TOOK) ? "laugh" : "smile"), 5);
    splash(out, t, SPLASHES[0], 26.2, 0.4, 11);
    return;
  }
  if (id === 2) { // the Smithsonian: Langley at his desk, the army officer, the money bags
    langley(cam, t, out, LANGLEY[0], LANGLEY[1], 0, at(t, T_FIFTY) ? "grin" : at(t, T_SMITHSONIAN) ? "smile" : "neutral", at(t, T_BUILD) ? { wave: 0.5 } : {});
    front(cam, t, out, 3, ARMY, "army", 1.5, HALL_Z - 0.3, at(t, T_FIFTY) ? "smile" : "stern");
    const [dx, dz] = DESK;
    for (let k = 0; k < 3; k++) card(out, "bag", 200, 220, drawBag, dx - 0.9 + k * 0.55, 0.86 + 0.32, dz + 0.1 - (k % 2) * 0.15, 0.55, 0.6);
    burst(out, t, T_FIFTY - 0.05, dx - 0.4, 2.0, dz + 0.3, 1.3);
    void T_LANGLEY;
    return;
  }
  if (id === 3) { // the machine on the catapult on the roof; Langley and a workman beside the spring tower
    langley(cam, t, out, TR0 + 1.8, 1.9, ROOF + 0.25, at(t, T_CATAPULT) ? "grin" : "smile", at(t, T_CATAPULT) ? { wave: 0.6 } : {});
    front(cam, t, out, 10, WORK[0], "w0", TR0 + 3.2, -1.9, "neutral", {}, ROOF + 0.25);
    guests(cam, t, out, () => "smile", 4);
    burst(out, t, T_CATAPULT - 0.05, TR0 - 0.4, ROOF + 4.6, 0, 2.6);
    return;
  }
  if (id === 4) { // October: Manly aboard, the launch, the dive; Manly comes up beside the wreck
    if (a && !a.wreck) pilot(cam, t, out, a, at(t, T_DIVES) ? "shock" : at(t, T_ABOARD) ? "grin" : "smile", at(t, T_ABOARD) && !at(t, 18.6) ? { wave: 0.6 } : {});
    langley(cam, t, out, TR0 + 1.8, 1.9, ROOF + 0.25, at(t, SPLASHES[1]) ? "shock" : at(t, T_DIVES) ? "nervous" : "smile");
    guests(cam, t, out, () => (at(t, SPLASHES[1]) ? "shock" : "smile"), 3);
    splash(out, t, SPLASHES[1], 26.2, 0.4, 11);
    if (t > SPLASHES[1] + 0.5) { // Manly comes up, dazed
      const u = smooth((t - SPLASHES[1] - 0.5) / 0.6);
      front(cam, t, out, 2, MANLY_O, "manly", 24.5, 2.0, "dazed", { wave: 0.3 }, WY - 2.4 + 1.5 * u, false);
    }
    void T_MANLY;
    return;
  }
  if (id === 5) { // on the deck: Langley blames the catapult; the men hammer at the machine's parts
    langley(cam, t, out, -1.4, 5.9, DECK + 0.02, at(t, T_BLAMES) ? "stern" : "pained", at(t, T_BLAMES) ? { wave: 0.75 } : {});
    for (let k = 0; k < 2; k++) {
      const strike = 0.5 + 0.5 * Math.sin(t * 7 + k * 2.1);
      front(cam, t, out, 10 + k, WORK[k + 1], `w${k + 1}`, 0.5 + k * 1.3, 5.7 + k * 0.5, at(t, T_REBUILD) ? "grin" : "stern", { prop: ["hammer", q(strike, 6)] }, DECK + 0.02);
    }
    burst(out, t, T_REBUILD - 0.05, 3.0, DECK + 2.8, 5.3, 1.2);
    return;
  }
  if (id === 6) { // December: guests crowd the deck; Manly in the car; Langley on the roof
    if (a) pilot(cam, t, out, a, "grin", at(t, T_CROWD) ? { wave: 0.5 } : {});
    langley(cam, t, out, TR0 + 1.8, 1.9, ROOF + 0.25, "smile");
    guests(cam, t, out, (k) => (at(t, T_CROWD) ? (k % 2 ? "laugh" : "grin") : "smile"), 7, at(t, T_GUESTS));
    return;
  }
  if (id === 7) { // the second launch: the wings fold in the rush of air
    if (a) pilot(cam, t, out, a, at(t, T_FOLD) ? "shock" : at(t, T_THROWS) ? "nervous" : "stern");
    langley(cam, t, out, TR0 + 1.8, 1.9, ROOF + 0.25, at(t, T_FOLD) ? "shock" : "smile");
    guests(cam, t, out, () => (at(t, T_FOLD) ? "shock" : "smile"), 7);
    if (a) burst(out, t, T_FOLD - 0.05, a.x - 3.5, a.y + 2.4, 0, 3.0, "#ffd2a0");
    return;
  }
  if (id === 8) { // it flips over and falls; then Manly trapped under the wreck in the icy water
    if (f < F_TRAPPED) {
      if (a) pilot(cam, t, out, a, "shock");
      splash(out, t, SPLASHES[2], 19.2, 0.4, 12);
      guests(cam, t, out, () => (at(t, SPLASHES[2]) ? "shock" : "nervous"), 7);
      void T_FLIPS;
      return;
    }
    const bob = 0.08 * Math.sin(t * 5);
    front(cam, t, out, 2, MANLY_O, "manly", 20.9, 1.6, at(t, 34.9) ? "pained" : "shock", { wave: 0.55 + 0.2 * Math.sin(t * 9) }, WY - 1.05 + bob, false);
    puffs(out, t, 20.4, WY + 0.2, 1.9, 0.6, 3, 1.2, 0.5);
    void T_TRAPPED;
    return;
  }
  if (id === 9) { // the analogy: the car, the paper fan folding flat in the wind
    const fold = smooth((t - T_FOLDS + 0.1) / 0.5), ph = q(((t * 3) % 1 + 1) % 1, 12), fq = q(fold, 12);
    const flip = cam.right.x < 0;
    card(out, `car${fq}${ph}${flip ? "L" : ""}`, 640, 480, (pn) => { if (flip) { pn.g.translate(640, 0); pn.g.scale(-1, 1); } drawCar(pn, fq, ph); }, carX(t), 1.5, ROADZ, 4.0, 3.0);
    blob(out, carX(t), 0.03, ROADZ, 2.4, 0.8);
    burst(out, t, T_FOLDS - 0.05, carX(t) + 0.9, 2.5, ROADZ + 0.2, 1.4);
    void T_HOLD; void T_FLAT;
    return;
  }
  if (id === 10) { // the street: the newsboy and his paper; gentlemen laughing; Langley walks off
    const [nx, nz] = NEWSBOY;
    front(cam, t, out, 30, BOY, "boy", nx, nz, at(t, T_LAUGHED) ? "laugh" : "grin", { wave: 0.6 + 0.15 * Math.sin(t * 8) });
    card(out, "paper", 240, 300, drawPaper, nx + 0.5 * cam.right.x, 1.15, nz + 0.5 * cam.right.z + 0.2, 0.55, 0.7, false, 0.1 * Math.sin(t * 8));
    for (let k = 0; k < 3; k++) front(cam, t, out, 31 + k, GUEST[[0, 2, 3][k]], `g${[0, 2, 3][k]}`, STX + 1.4 + k * 1.1, 1.0 - k * 1.3, at(t, T_LAUGHED) ? "laugh" : "smile", {});
    langley(cam, t, out, STX - 2.6, -6 - (t - 43.6) * 0.8, 0, at(t, T_MONEY) ? "pained" : "nervous");
    burst(out, t, T_LAUGHED - 0.05, STX + 2.2, 2.6, 0.6, 1.4);
    void T_STOPPED;
    return;
  }
  if (id === 11) { // Kitty Hawk: the Flyer lifts off, a brother runs beside it; three onlookers
    const x = flyX(t), y = flyY(t), ph = q(((t * 4) % 1 + 1) % 1, 8), flip = cam.right.x < 0;
    card(out, `flyer${ph}${flip ? "L" : ""}`, 900, 300, (pn) => { if (flip) { pn.g.translate(900, 0); pn.g.scale(-1, 1); } drawFlyer(pn, ph); }, x, y + 1.1, 0, 6.6, 2.2);
    blob(out, x, 0.02, 0, 3.0, 0.6 * (1 - 0.5 * clamp01(y / 2.5)));
    const run = q(((t * 1.6) % 1 + 1) % 1, 16);
    front(cam, t, out, 40, WILBUR, "wilbur", x - 1.2, 2.4, at(t, T_FLEW) ? "laugh" : "grin", { mode: "march", phase: run, wave: at(t, T_FLEW) ? 0.6 : 0 });
    for (let k = 0; k < 3; k++) front(cam, t, out, 41 + k, LIFESAVER[k], `ls${k}`, KHX + 2 + k * 1.4, -3 - k * 0.8, at(t, T_KITTY) ? "laugh" : "smile", k === 1 && at(t, T_FLEW) ? { wave: 0.6 } : {});
    burst(out, t, T_FLEW - 0.05, x + 1.5, y + 2.8, 0, 2.0);
    return;
  }
  if (id === 12) { // 1914: the rebuilt machine on its floats, Curtiss aboard; the hop off the lake
    const hy = hopY(t), cx = LAKEX + 0.4 * Math.cos(0.35), cz = -0.4 * Math.sin(0.35);
    front(cam, t, out, 50, CURTISS_O, "curtiss", cx, cz + 0.6, at(t, T_HOPPED) ? "laugh" : at(t, T_CURTISS) ? "grin" : "smile", at(t, T_ENGINE) ? { mode: "sit", wave: 0.6 } : { mode: "sit" }, WY + 2.5 + hy - 1.25, false);
    splash(out, t, T_HOPPED - 0.1, LAKEX + 0.5, 1.6, 6);
    splash(out, t, T_HOPPED + 1.15, LAKEX + 0.5, 1.6, 5);
    burst(out, t, T_ENGINE - 0.05, LAKEX - 0.5, WY + 4.2, 0.4, 1.8);
    return;
  }
  if (id === 13) { // the hall: the machine hangs under the ceiling; the ribbon; visitors look up
    const k = grow(t, T_FIRST - 0.1, 0.4);
    card(out, "ribbon", 220, 320, drawRibbon, 0.3, 4.1, HALL_Z + 3.4, 1.0 * k, 1.45 * k);
    front(cam, t, out, 60, OFFICIAL, "official", 0.6, HALL_Z + 4.6, at(t, T_FIRST) ? "grin" : "smile", at(t, T_FIRST) ? { wave: 0.8 } : {});
    for (let j = 0; j < 4; j++) front(cam, t, out, 61 + j, GUEST[j + 1], `g${j + 1}`, -3.6 + j * 2.0 + (j > 1 ? 1.6 : 0), HALL_Z + 7.6 + (j % 2) * 1.2, at(t, T_MAN) ? "laugh" : at(t, T_FIRST) ? "grin" : "smile", at(t, T_FIRST) && j % 2 ? { wave: 0.55 } : {});
    burst(out, t, T_FIRST - 0.05, 0.3, 4.9, HALL_Z + 3.4, 2.2);
    return;
  }
  // id 14 (golden): the dock: Orville watches his Flyer's crate go aboard the ship for London
  const u = crateU(t), sx = shipX(t) - shipX(0);
  const cx = DOCKX - 1.5 - 1.0 * u + sx * u, cy = DOCK_Y + (WY + 2.6 - DOCK_Y) * u + 3.2 * Math.sin(u * Math.PI), cz = DOCK_Z + 1.6 - 6.6 * u;
  card(out, "crate", 260, 520, drawCrate, cx, cy + 1.08, cz, 1.1, 2.2);
  front(cam, t, out, 70, ORVILLE, "orville", DOCKX + 1.6, DOCK_Z + 3.2, at(t, T_HOME) ? "smile_closed" : at(t, T_LONDON) ? "stern" : "neutral", {}, DOCK_Y + 0.02);
  front(cam, t, out, 71, WORK[0], "w0", DOCKX - 2.4, DOCK_Z + 2.2, "grin", { wave: at(t, T_SENT) && !at(t, T_LONDON) ? 0.7 : 0.2 }, DOCK_Y + 0.02);
  void T_DIED;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
