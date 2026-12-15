// The cast and hand-drawn effects of "The Last 302 Seconds Before Einstein Became Famous": Arthur Eddington (dark
// suit, dark hair, tall and thin), the clockmaker Edwin Cottingham (tweed, cap, grey moustache, stout), the steamer's
// sailors, plantation workers on Principe, Cambridge students, a London newsboy and the crowd with the evening papers.
// The drawn things: the blackboard drawing of starlight bending round the sun (no words), rain, stars round the black
// sun, the newspaper (a picture of the eclipse and a bent ray, no readable words), funnel smoke, bursts on the punch
// words. Cards that arrive mid-shot grow in (never pop), or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, townsfolk, fxBurst } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  SHOTS, STEAMER, DECK_Y, WATER_Y, EDD_AT, COT_AT, METRO, HUT, Tn, FPS, F_END_CUT, smooth, steamRoll,
  T_SAILED, T_AFRICA, T_ECLIPSE, T_BARELY, T_CAMBRIDGE, T_EINSTEIN, T_BENDS, T_STARS, T_SHOW, T_PRINCIPE, T_COTTINGHAM,
  T_TELESCOPE, T_FARM, T_RAIN, T_NOON, T_SUN, T_MOON, T_COUNT, T_DARK, T_METRONOME, T_PLATE, T_CLOUDS, T_BLACK, T_FAITH,
  T_SIXTEEN, T_NEVER, T_THINNED, T_STARS2, T_DAYLIGHT, T_ISLAND, T_NEWSPAPER, T_ASKEW, T_FAMOUS, T_OVERNIGHT, T_CAUGHT,
  T_WEIRD, T_HUSH, rainAt,
} from "./story";

const EDD: Outfit = { jacket: "#34363f", pants: "#2c2e36", boots: "#1e1a18", hat: "hair", hair: "#3a2a22", skin: SKINS[0], buttons: "#8a8c96", build: "adult" };
const COT: Outfit = { jacket: "#7a6248", pants: "#4a4038", boots: "#2a2420", hat: "cap", cap: "#5a4a3a", skin: SKINS[1], moustache: "#c8c0b8", build: "stout" };
const SAILOR: Outfit = { jacket: "#2a2c40", pants: "#2a2c40", boots: "#1e1a18", hat: "cap", cap: "#2a2c40", skin: SKINS[1] };
const WORKERS: Outfit[] = [0, 1, 2].map((v) => ({
  jacket: ["#e8e0cc", "#c9a040", "#7a9ac0"][v], pants: ["#6a5a44", "#e8e0cc", "#5a4a3a"][v], boots: "#4a3426", hat: v === 1 ? "hair" : "cap",
  cap: "#e8e0cc", hair: "#1e1614", dress: v === 1 ? "#c9483c" : undefined, skin: SKINS[v === 0 ? 3 : 2],
}));
const STUDENTS: Outfit[] = [0, 1].map((v) => ({ jacket: "#1e1e26", pants: "#3a3a44", boots: "#1e1a18", hat: "cap", cap: "#1e1e26", skin: SKINS[v], build: "teen" }));
const NEWSBOY: Outfit = { jacket: "#6a4a3a", pants: "#3b3f52", boots: "#2a2420", hat: "cap", cap: "#4a4a52", skin: SKINS[0], build: "teen" };
const CROWD: Outfit[] = [...[0, 1, 2, 3, 4].map((v) => townsfolk(v)),
  { jacket: "#5a3a4a", pants: "#3b3f52", boots: "#2a2420", hat: "bonnet", hair: "#5a3b2a", dress: "#6a4a5a", skin: SKINS[0] },
  { jacket: "#2a2c36", pants: "#2a2c36", boots: "#1e1a18", hat: "tophat", skin: SKINS[1], moustache: "#4a3426" }];
const I_EDD = 1, I_COT = 2, I_BOY = 3;

// ---------------- drawings ----------------
/** the blackboard drawing (360 x 240): the sun, a star far right, an eye far left; a dashed straight line from the
 *  eye to where the star seems to be, and the real ray from the star bending round the sun into the eye. k draws it in */
const drawDiagram = (p: Pen, k: number) => {
  const g = p.g, chalk = "rgba(240,240,232,.92)";
  p.ell(180, 140, 34, 34, "#f0d060", 0);
  g.strokeStyle = chalk; g.lineWidth = 4; g.lineCap = "round";
  g.beginPath(); g.arc(180, 140, 34, 0, Math.PI * 2); g.stroke();
  // the star and the eye
  const star = (x: number, y: number, r: number) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, rr = i % 2 ? r * 0.4 : r; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.closePath(); g.fillStyle = chalk; g.fill(); };
  star(330, 108, 12);
  g.beginPath(); g.ellipse(30, 140, 16, 9, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(30, 140, 4, 0, Math.PI * 2); g.fillStyle = chalk; g.fill();
  if (k <= 0) return;
  // the bent ray, drawn from the star toward the eye as k grows
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) { const u = i / 40, v = 1 - u; pts.push([v * v * 330 + 2 * u * v * 182 + u * u * 30, v * v * 104 + 2 * u * v * 92 + u * u * 140]); }
  const n = Math.max(2, Math.round(41 * Math.min(1, k)));
  g.strokeStyle = "#f8e890"; g.lineWidth = 5; g.beginPath(); pts.slice(0, n).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  if (k > 1) { // the dashed line from the eye to where the star appears
    const u = Math.min(1, k - 1);
    g.setLineDash([10, 10]); g.strokeStyle = chalk; g.lineWidth = 3;
    g.beginPath(); g.moveTo(30, 140); g.lineTo(30 + 320 * u, 140 - 74 * u); g.stroke(); g.setLineDash([]);
    if (u > 0.95) { g.globalAlpha = 0.6; star(350, 66, 10); g.globalAlpha = 1; }
  }
};
/** rain: slanted streaks on a 400 x 400 card, phase u moves them down */
const drawRain = (p: Pen, u: number) => {
  const g = p.g;
  g.strokeStyle = "rgba(210,220,236,.7)"; g.lineWidth = 3; g.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const x0 = (i * 97) % 420 - 10, y0 = ((i * 53) % 400 + u * 400) % 400;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 - 8, y0 + 34); g.stroke();
  }
};
/** a star in the dark sky (64 x 64): a soft four-point twinkle */
const drawStar = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(220,230,255,.6)"); gr.addColorStop(1, "rgba(220,230,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  g.fillStyle = "rgba(255,255,255,.9)";
  g.beginPath(); g.moveTo(32, 2); g.lineTo(35, 29); g.lineTo(62, 32); g.lineTo(35, 35); g.lineTo(32, 62); g.lineTo(29, 35); g.lineTo(2, 32); g.lineTo(29, 29); g.closePath(); g.fill();
};
/** the evening paper (240 x 180): newsprint, headline bars, a picture of the black sun with its corona and a bent ray */
const drawPaper = (p: Pen) => {
  p.poly([[8, 10], [232, 6], [234, 172], [6, 176]], "#ece4cc", 6);
  p.poly([[20, 20], [220, 18], [220, 44], [20, 46]], "#2a2626", 0);
  for (let y = 60; y < 160; y += 12) p.stroke([[20, y], [96, y]], 4, "#8a8478");
  p.poly([[108, 58], [220, 56], [220, 160], [108, 162]], "#cfd8e4", 3);
  p.ell(164, 108, 24, 24, "#f4e0a0", 0); p.ell(164, 108, 17, 17, "#141418", 3);
  p.stroke([[214, 70], [180, 96], [130, 150]], 4, "#c9483c");
};
/** smoke from a funnel, age u */
const drawSmoke = (p: Pen, u: number) => {
  const a = (0.85 * (1 - u)).toFixed(3);
  for (let i = 0; i < 4; i++) { const an = ((200 + i * 50) * Math.PI) / 180, d = 20 + 50 * u, r = (36 + 10 * (i % 2)) * (0.7 + 0.5 * u); p.ell(150 + d * Math.cos(an), 150 + d * 0.6 * Math.sin(an), r, r * 0.85, `rgba(70,68,72,${a})`, 0); }
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = 0, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  blob(out, x, y, z, scale);
};
/** someone walking along (dx, dz) at speed v through (x, y, z) */
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, y: number, z: number, dx: number, dz: number, v: number, expr: Expr) => {
  const vw = viewOf(cam, x, z, dx, dz), phase = q((t * v * 1.25 + i * 0.37) % 1, 16);
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: vw.side, mirror: vw.mirror },
    { mode: "stroll", phase, expr, blink: lidAt(t, i) }, { mode: "march", phase, expr, blink: lidAt(t, i), stride: Math.max(0.3, vw.fs) }, 1));
  blob(out, x, y, z, 1);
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
/** a point d metres from the camera along its view, shifted r right and u up (for cards that fill the frame) */
const before = (cam: CamInfo, look: [number, number, number], d: number, r = 0, u = 0): [number, number, number] => {
  const fx = look[0] - cam.pos.x, fy = look[1] - cam.pos.y, fz = look[2] - cam.pos.z, n = Math.hypot(fx, fy, fz) || 1;
  return [cam.pos.x + (fx / n) * d + cam.right.x * r, cam.pos.y + (fy / n) * d + u, cam.pos.z + (fz / n) * d + cam.right.z * r];
};
/** the two astronomers at the telescope */
const edd = (cam: CamInfo, t: number, out: Stage, expr: Expr, extra: FrontOpts = {}) => front(cam, t, out, I_EDD, EDD, "edd", EDD_AT[0], EDD_AT[2], expr, extra);
const cot = (cam: CamInfo, t: number, out: Stage, expr: Expr, extra: FrontOpts = {}) => front(cam, t, out, I_COT, COT, "cot", COT_AT[0], COT_AT[2], expr, extra);
/** stars round the black sun: n stars on a ring in the sun's direction, d metres out, growing in from t0 */
const stars = (cam: CamInfo, out: Stage, t: number, t0: number, sun: [number, number, number], n: number, spread: number) => {
  const fx = sun[0] - cam.pos.x, fy = sun[1] - cam.pos.y, fz = sun[2] - cam.pos.z, L = Math.hypot(fx, fy, fz);
  for (let k = 0; k < n; k++) {
    const g = grow(t, t0 + k * 0.18, 0.4);
    if (g <= 0) continue;
    const a = k * 2.4 + 0.5, r = spread * (0.55 + 0.45 * ((k * 0.37) % 1));
    const x = sun[0] + cam.right.x * r * Math.cos(a), y = sun[1] + r * Math.sin(a), z = sun[2] + cam.right.z * r * Math.cos(a);
    const s = spread * 0.3 * (0.7 + 0.3 * (k % 3)) * g;
    card(out, "star", 64, 64, drawStar, x, y, z, s, s, true);
  }
  void L; void fx; void fy; void fz;
};

// ---------------- the shots ----------------
let SUN: [number, number, number] = [0, 0, 0];
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  if (id === 1) { // the steamer at sea: Eddington at the rail; two sailors; smoke from the funnels
    const z = STEAMER[2] + 0.4 * t, y = DECK_Y + 0.1 * Math.sin(t * 1.3), x0 = STEAMER[0] + Math.sin(steamRoll(t)) * 0;
    front(cam, t, out, I_EDD, EDD, "edd", x0 + 2.2, z + 3.5, at(t, T_AFRICA) ? "grin" : "smile", at(t, T_SAILED) ? { look: 0.5 } : {}, y);
    front(cam, t, out, 10, SAILOR, "s0", x0 + 1.4, z - 3.0, "neutral", {}, y);
    walker(cam, t, out, 11, SAILOR, "s1", x0 + 0.8, y, z + 7.5 - 1.0 * t, 0, -1, 1.0, "smile");
    for (const fz of [-3, 1]) for (let ts = Math.floor((t - 2.4) / 0.4) * 0.4; ts <= t; ts += 0.4) {
      const a = t - ts;
      if (a >= 0 && a < 2.4) { const u = q(a / 2.4, 12); card(out, `smoke${u}`, 300, 300, (p) => drawSmoke(p, u), STEAMER[0] - a * 0.5, WATER_Y + 10.4 + a * 1.4, z + fz - a * 2.2, 2.0 + a, 2.0 + a, true); }
    }
    burst(out, t, T_AFRICA - 0.05, x0 + 2.2, y + 2.6, z + 3.5, 1.3);
    return;
  }
  if (id === 2) { // the hook: the black sun; Eddington bent over his plate, Cottingham staring up
    edd(cam, t, out, at(t, T_BARELY) ? "stern" : "neutral", { prop: "book", headTilt: 14, look: 0.2 });
    cot(cam, t, out, "shock", { look: -0.4 });
    stars(cam, out, t, 3.5, SUN, 5, 22);
    burst(out, t, T_BARELY - 0.05, EDD_AT[0], 2.3, EDD_AT[2], 1.0, "#e0f0ff");
    void T_ECLIPSE;
    return;
  }
  if (id === 3) { // Cambridge: Eddington crosses the court with Einstein's paper; students pass behind
    front(cam, t, out, I_EDD, EDD, "edd", ...[Tn(0, 0, 0)[0], Tn(0, 0, 0)[2]] as [number, number], at(t, T_EINSTEIN) ? "grin" : "smile", { prop: "book" });
    for (let k = 0; k < 2; k++) walker(cam, t, out, 20 + k, STUDENTS[k], `st${k}`, Tn(-6 + 1.1 * (t - 6.4) + k * 1.4, 0, 0)[0], 0, Tn(0, 0, -5.5 - k * 0.8)[2], 1, 0, 1.1, "smile");
    burst(out, t, T_EINSTEIN - 0.05, ...Tn(0.3, 2.5, 0), 1.1);
    void T_CAMBRIDGE;
    return;
  }
  if (id === 4) { // the blackboard: the ray bends round the sun; then the dashed line to where the star seems to be
    const k = grow(t, T_BENDS - 0.3, 1.2) + grow(t, T_STARS + 0.2, 1.0);
    const kq = q(k, 24);
    card(out, `diag${kq}`, 360, 240, (p) => drawDiagram(p, kq), ...Tn(4.1, 1.8, -2.08), 2.3, 1.53);
    front(cam, t, out, I_EDD, EDD, "edd", ...[Tn(3.0, 0, -0.9)[0], Tn(3.0, 0, -0.9)[2]] as [number, number], at(t, T_SHOW) ? "grin" : at(t, T_BENDS) ? "smile" : "neutral", { wave: at(t, T_BENDS) ? 0.85 : 0.3 });
    burst(out, t, T_SHOW - 0.05, ...Tn(4.9, 2.4, -2.0), 0.9);
    return;
  }
  if (id === 5) { // the island: the two men set the telescope up; workers carry baskets past
    edd(cam, t, out, at(t, T_TELESCOPE) ? "grin" : "smile", { wave: at(t, T_TELESCOPE) ? 0.75 : 0.4 });
    cot(cam, t, out, at(t, T_COTTINGHAM) ? "laugh" : "smile", at(t, T_COTTINGHAM) ? { wave: 0.8 } : {});
    for (let k = 0; k < 3; k++) walker(cam, t, out, 30 + k, WORKERS[k], `w${k}`, -14 + 1.0 * (t - 14.8) + k * 2.6, 0, -6.5 - k * 0.9, 1, 0, 1.0, k === 1 ? "smile_closed" : "smile");
    burst(out, t, T_TELESCOPE - 0.05, 0, 4.6, -2.2, 1.6);
    void T_PRINCIPE; void T_FARM;
    return;
  }
  if (id === 6) { // the rain under the hut roof; it stops at noon, and at half past one the sun shows
    const look: [number, number, number] = [HUT[0] - 0.4, 1.5, HUT[2] + 0.8];
    front(cam, t, out, I_EDD, EDD, "edd", HUT[0] + 0.7, HUT[2] + 0.9, at(t, T_SUN) ? "relief_open" : at(t, T_NOON) ? "nervous" : "stern", at(t, T_SUN) ? { wave: 0.7 } : {});
    front(cam, t, out, I_COT, COT, "cot", HUT[0] - 1.6, HUT[2] + 0.7, at(t, T_SUN) ? "laugh" : at(t, T_NOON) ? "smile" : "pained", {});
    const r = rainAt(6, t);
    if (r > 0.01) for (let k = 0; k < 2; k++) {
      const u = q(((t * (1.6 + 0.3 * k)) + k * 0.5) % 1, 12);
      card(out, `rain${u}`, 400, 400, (p) => drawRain(p, u), ...before(cam, look, 2.4 + k * 2.2, 0.3 * k), 2.6 * (1 + k) * r, 4.4 * (1 + k) * r, true);
    }
    burst(out, t, T_SUN - 0.05, HUT[0] + 0.7, 2.6, HUT[2] + 0.9, 1.0, "#ffe2b0");
    void T_RAIN;
    return;
  }
  if (id === 7) { // low under the telescope: the moon slides over the sun; the two men small below
    edd(cam, t, out, at(t, T_DARK) ? "shock" : "stern", { look: 0.3 });
    cot(cam, t, out, at(t, T_DARK) ? "shock" : at(t, T_COUNT) ? "nervous" : "neutral", { look: -0.3 });
    void T_MOON;
    return;
  }
  if (id === 8) { // close: the metronome ticks; Eddington slides in the first plate
    edd(cam, t, out, at(t, T_PLATE) ? "stern" : "nervous", { wave: 0.5, headTilt: 10 });
    front(cam, t, out, I_COT, COT, "cot", METRO[0] + 0.55, METRO[2] - 0.5, at(t, T_METRONOME) ? "stern" : "neutral", { look: 0.5 });
    burst(out, t, T_METRONOME - 0.05, METRO[0] + 0.15, 1.45, METRO[2] + 0.05, 0.5, "#e0f0ff");
    burst(out, t, T_PLATE - 0.05, 0.05, 1.3, 0.9, 0.6, "#e0f0ff");
    return;
  }
  if (id === 9) { // wide and low: clouds drift over the black sun; the men keep working
    edd(cam, t, out, at(t, T_FAITH) ? "stern" : "nervous", { prop: "book", headTilt: 14 });
    cot(cam, t, out, at(t, T_BLACK) ? "nervous" : "neutral", { look: -0.3 });
    void T_CLOUDS;
    return;
  }
  if (id === 10) { // close: plate after plate, his eyes on his work
    edd(cam, t, out, at(t, T_NEVER) ? "pained" : "stern", { prop: "book", headTilt: 16, look: 0.4 });
    cot(cam, t, out, "nervous", { look: -0.5 });
    burst(out, t, T_SIXTEEN - 0.05, 2.05, 1.6, 1.15, 0.7, "#e0f0ff");
    return;
  }
  if (id === 11) { // the sky: the cloud thins and the stars come out round the black sun
    stars(cam, out, t, T_STARS2 - 0.25, SUN, 7, 30);
    void T_THINNED;
    return;
  }
  if (id === 12) { // daylight bursts back: the men cheer, the workers come running
    edd(cam, t, out, at(t, T_DAYLIGHT) ? "laugh" : "stern", at(t, T_DAYLIGHT) ? { wave: 1.0 } : { prop: "book" });
    cot(cam, t, out, at(t, T_DAYLIGHT) ? "laugh" : "nervous", at(t, T_DAYLIGHT) ? { wave: 1.0 } : {});
    for (let k = 0; k < 3; k++) front(cam, t, out, 30 + k, WORKERS[k], `w${k}`, -5.5 + k * 1.6, -4.5 - (k % 2) * 0.8, at(t, T_DAYLIGHT) ? (k % 2 ? "grin" : "laugh") : "shock", at(t, T_ISLAND) && k !== 1 ? { wave: 0.8 } : {});
    burst(out, t, T_DAYLIGHT - 0.05, 0.2, 3.6, 0.6, 2.6, "#fff3b0");
    return;
  }
  if (id === 13) { // a London street, November: the newsboy waves the evening paper; people stop
    const [bx, , bz] = Tn(-20, 0, 4.0);
    front(cam, t, out, I_BOY, NEWSBOY, "boy", bx, bz, at(t, T_ASKEW) ? "laugh" : "grin", { wave: 0.95 });
    const g = grow(t, T_NEWSPAPER - 0.3, 0.4);
    card(out, "paper", 240, 180, drawPaper, bx + cam.right.x * 0.55, 1.9, bz + cam.right.z * 0.55 + 0.25, 0.62 * (0.4 + 0.6 * g), 0.46 * (0.4 + 0.6 * g));
    for (let k = 0; k < 4; k++) walker(cam, t, out, 40 + k, CROWD[k], `c${k}`, Tn(-23.5 + k * 0.4, 0, 0)[0], 0, Tn(0, 0, -6 + (t - 51) * 0.9 + k * 2.4)[2], 0, 1, 0.9, at(t, T_ASKEW) ? "shock" : "neutral");
    burst(out, t, T_ASKEW - 0.05, bx + cam.right.x * 0.55, 2.5, bz, 1.0);
    return;
  }
  if (id === 14) { // the crowd reads the papers: then grins, famous overnight
    for (let k = 0; k < 7; k++) {
      const [x, , z] = Tn(-23.6 + (k % 4) * 1.15, 0, 1.2 + (k >> 2) * 1.5 - (k % 2) * 0.35);
      front(cam, t, out, 40 + k, CROWD[k], `c${k}`, x, z, at(t, T_FAMOUS) ? (k % 2 ? "laugh" : "grin") : at(t, T_OVERNIGHT) ? "grin" : "shock", { prop: "book" });
    }
    burst(out, t, T_FAMOUS - 0.05, ...Tn(-22, 2.9, 1.5), 1.6);
    return;
  }
  // id 15 (end, golden): evening on the island: Eddington alone by the telescope, looking up at last
  const close = t >= F_END_CUT / FPS;
  edd(cam, t, out, at(t, T_HUSH) ? "smile_closed" : close ? "relief" : "smile", { headTilt: close ? -10 : -6, look: -0.2 });
  burst(out, t, T_HUSH - 0.05, EDD_AT[0] + 0.3, 2.4, EDD_AT[2], 0.9, "#ffe2b0");
  void T_CAUGHT; void T_WEIRD;
};

export const stage = (id: number, t: number, cam: CamInfo, sun?: [number, number, number]): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  if (sun) SUN = sun;
  scene(id, t, cam, out);
  return out;
};
