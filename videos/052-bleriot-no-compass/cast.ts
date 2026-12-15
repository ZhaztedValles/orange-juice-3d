// The cast and hand-drawn effects of "He Flew Across the Channel With No Compass": Louis Bleriot (grey-brown overalls,
// cloth cap, big dark moustache), his wife Alice on the destroyer's deck, the newsboy, the rival sitting on his floating
// machine, the French crowd at dawn, the sailors, the reporter with the huge French flag on the meadow, the English
// people who come running. The drawn things: one of his brass car headlamps, the newspaper (a picture of a plane over
// the sea and a pile of gold coins, no words), the waving tricolour, funnel smoke, haze wisps, wind streaks, dust
// puffs, bursts. Cards that arrive mid-shot grow in (never pop), or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, townsfolk, fxBurst, fxPuff, fxSplash, fxContact, fxCloud } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, hexOf, setStageLight, viewOf } from "../../src/engine/cards";
import {
  SHOTS, FPS, smooth, add, planeAt, plane2At, shipAt, planePoint, Pose, BEACH, FIELD, BLERIOT_FIELD, NEWSBOY_AT, FONTAINE_AT, ALICE_DECK,
  LAND_AT, DUO_AT, GEAR, WATER_Y, F_CLIMB, F_END_CLOSE,
  T_COMPASS, T_HEADLAMPS, T_FLYING, T_CRASHING, T_NEWSPAPER, T_THOUSAND, T_RIVAL, T_LANDED, T_SEA, T_TOOK, T_OFF, T_CALAIS,
  T_WIFE, T_BOARD, T_FASTER, T_BEHIND, T_ALONE, T_LOST, T_CLIFFS, T_WIND, T_COURSE, T_TURNED, T_LAND, T_MEADOW, T_REPORTER,
  T_WAVING, T_FLAG, T_METRES, T_CUT, T_DROPPED, T_BUCKLED, T_SNAPPED, T_UNHURT, T_PRIZE, T_ENGLAND, T_FLAG2,
} from "./story";
import { topY } from "./town";

const BLERIOT: Outfit = { jacket: "#7a6a52", pants: "#5e5444", boots: "#2a2420", hat: "cap", cap: "#4a4238", moustache: "#3a2418", skin: SKINS[0], build: "stout" };
const ALICE: Outfit = { jacket: "#5a6a98", pants: "#3b3f52", boots: "#2a2420", hat: "hair", hair: "#3a2a22", dress: "#5a6a98", skin: SKINS[0] };
const FONTAINE: Outfit = { jacket: "#3a3440", pants: "#2e2a34", boots: "#1e1a18", hat: "tophat", moustache: "#5a3a26", skin: SKINS[1] };
const NEWSBOY: Outfit = { jacket: "#8a5a3a", pants: "#3b3f52", boots: "#2a2420", hat: "cap", cap: "#5a4a3a", skin: SKINS[2], build: "kid" };
const RIVAL_O: Outfit = { jacket: "#2a2c36", pants: "#2a2c36", boots: "#1e1a18", hat: "cap", cap: "#d8d0c0", moustache: "#2a1d1a", skin: SKINS[1] };
const MECHANIC: Outfit = { jacket: "#3f5f8a", pants: "#3f5f8a", boots: "#2a2420", hat: "cap", cap: "#2e3448", skin: SKINS[3] };
const SAILOR: Outfit = { jacket: "#2a2c40", pants: "#2a2c40", boots: "#1e1a18", hat: "cap", cap: "#f0ece0", skin: SKINS[1] };
const WOMEN: Outfit[] = [0, 1, 2].map((v) => ({
  jacket: ["#7a3a44", "#4a5a7a", "#6a5a3a"][v], pants: "#3b3f52", boots: "#2a2420", hat: "hair", hair: ["#5a3b2a", "#2a2020", "#8a5a34"][v],
  dress: ["#8a4a52", "#5a6a8a", "#7a6a4a"][v], skin: SKINS[v % 4],
}));
const FOLK: Outfit[] = [...[0, 1, 2, 3, 4, 5].map((v) => townsfolk(v)), ...WOMEN];
const I_BLERIOT = 1, I_ALICE = 2, I_FONTAINE = 3, I_NEWSBOY = 4, I_RIVAL = 5, I_MECH = 6;

// ---------------- drawings ----------------
/** a brass car headlamp (240 x 240): a round glass front in a brass rim, the barrel, a bracket */
const drawLamp = (p: Pen) => {
  p.poly([[70, 196], [170, 196], [150, 226], [90, 226]], "#5a4a3a", 6);
  p.poly([[96, 150], [144, 150], [140, 200], [100, 200]], "#b8902e", 6);
  p.ell(120, 112, 84, 84, "#c9a040", 8);
  p.ell(120, 112, 66, 66, "#f4ecc8", 6);
  p.ell(104, 96, 22, 16, "#ffffff", 0);
  p.ell(120, 112, 14, 14, "#e8d890", 4);
};
/** the newspaper (300 x 360): a masthead bar, lines of grey type, a picture of a monoplane over the sea and a pile of
 *  gold coins (no words) */
const drawPaper = (p: Pen) => {
  p.poly([[12, 10], [288, 14], [286, 350], [10, 346]], "#efe8d6", 6);
  p.poly([[26, 24], [274, 26], [274, 58], [26, 56]], "#3a3440", 0);
  for (let y = 70; y < 96; y += 12) p.stroke([[28, y], [272, y]], 5, "#a8a090");
  p.poly([[28, 108], [272, 108], [272, 250], [28, 250]], "#cfe0ea", 4);
  p.poly([[28, 210], [272, 210], [272, 250], [28, 250]], "#6f98b4", 0);
  p.poly([[200, 250], [272, 184], [272, 250]], "#f0ece0", 3);
  p.stroke([[76, 150], [176, 150]], 9, "#e2d4ae"); p.stroke([[100, 150], [100, 170]], 4, "#5a3e28"); p.stroke([[150, 146], [70, 140]], 4, "#5a3e28");
  p.ell(180, 150, 6, 16, "#9a6a3a", 3);
  for (let k = 0; k < 4; k++) p.ell(76, 286 - k * 10, 34, 11, "#e8c45a", 4);
  p.ell(140, 290, 30, 10, "#e8c45a", 4); p.ell(140, 280, 30, 10, "#e8c45a", 4);
  for (let y = 270; y < 340; y += 12) p.stroke([[186, y], [272, y]], 5, "#a8a090");
};
/** the tricolour on its pole (400 x 300), waving: blue at the pole, white, red; ph is the wave phase 0..1 */
const drawFlag = (p: Pen, ph: number, mirror: boolean) => {
  if (mirror) { p.g.translate(400, 0); p.g.scale(-1, 1); }
  p.stroke([[30, 290], [30, 10]], 10, "#4e3826");
  const top = (x: number) => 30 + 16 * Math.sin((x / 120 - ph) * Math.PI * 2) * (x - 34) / 330;
  const bot = (x: number) => 200 + 16 * Math.sin((x / 120 - ph) * Math.PI * 2 + 0.6) * (x - 34) / 330;
  const cols = ["#2a4ea0", "#f2eee4", "#d23a34"];
  for (let i = 0; i < 3; i++) {
    const x0 = 34 + i * 116, x1 = x0 + 116, pts: [number, number][] = [];
    for (let x = x0; x <= x1; x += 12) pts.push([x, top(x)]);
    for (let x = x1; x >= x0; x -= 12) pts.push([x, bot(x)]);
    p.poly(pts, cols[i], 0);
  }
  const ol: [number, number][] = [];
  for (let x = 34; x <= 382; x += 12) ol.push([x, top(x)]);
  for (let x = 382; x >= 34; x -= 12) ol.push([x, bot(x)]);
  p.poly(ol, null, 6);
};
/** funnel smoke (300 x 300) of age u */
const drawSmoke = (p: Pen, u: number) => {
  const a = (0.8 * (1 - u)).toFixed(3);
  for (let i = 0; i < 4; i++) { const an = ((200 + i * 50) * Math.PI) / 180, d = 20 + 50 * u, r = (36 + 10 * (i % 2)) * (0.7 + 0.5 * u); p.ell(150 + d * Math.cos(an), 150 + d * 0.6 * Math.sin(an), r, r * 0.85, `rgba(70,70,76,${a})`, 0); }
};
/** wind streaks (400 x 200), u 0..1 across their life */
const drawWind = (p: Pen, u: number) => {
  const a = Math.sin(Math.PI * u).toFixed(3);
  for (let k = 0; k < 3; k++) {
    const y = 50 + k * 50, x0 = 20 + 60 * u + k * 30, pts: [number, number][] = [];
    for (let x = x0; x < x0 + 260; x += 20) pts.push([x, y + 12 * Math.sin((x - x0) / 40)]);
    p.line(pts, `rgba(255,255,255,${a})`, 8, false);
  }
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
let GOLD = false;
const foot = (out: Stage, x: number, y: number, z: number, sc = 1) => {
  const cc = hexOf(GOLD ? [0.24, 0.2, 0.33] : [0.2, 0.21, 0.33], 1);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x, y: y + 0.06, z, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot: 0 });
};
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = 0, flat = true, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  if (flat) blob(out, x, y, z, scale); else foot(out, x, y, z, scale);
};
/** someone on the English cliff top (ground follows topY) */
const onTop = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}) =>
  front(cam, t, out, i, o, okey, x, z, expr, extra, topY(x, z), false);
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, y: number, z: number, dx: number, dz: number, v: number, expr: Expr) => {
  const vw = viewOf(cam, x, z, dx, dz), phase = q((t * v * 1.25 + i * 0.37) % 1, 16);
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: vw.side, mirror: vw.mirror },
    { mode: "stroll", phase, expr, blink: lidAt(t, i) }, { mode: "march", phase, expr, blink: lidAt(t, i), stride: Math.max(0.3, vw.fs) }, 1));
  foot(out, x, y, z, 1);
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
  const uq = q(u, 15), k = smooth(u / 0.12);
  card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y + 0.6 * u * s, z, s * (0.6 + 0.6 * u) * k, s * (0.6 + 0.6 * u) * k, true);
};
const splash = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, i = 0, rate = 1.6) => {
  if (t < t0 - 0.07) return;
  const u = ((t - t0) * rate + i * 0.37) % 1, uq = q(u, 12), g = grow(t, t0, 0.3);
  card(out, `splash${uq}`, 800, 800, (pn) => fxSplash(pn, uq), x, y, z, s * g, s * g, true);
};
/** a stream of smoke puffs from a funnel top drifting back (-x) */
const smoke = (out: Stage, t: number, x: number, y: number, z: number, s = 1) => {
  for (let ts = Math.floor((t - 2.4) / 0.4) * 0.4; ts <= t; ts += 0.4) {
    const a = t - ts;
    if (a >= 0 && a < 2.4) { const u = q(a / 2.4, 12); card(out, `smoke${u}`, 300, 300, (p) => drawSmoke(p, u), x - a * 3.2 * s, y + a * 1.2 * s, z, (1.8 + a) * s, (1.8 + a) * s, true); }
  }
};
/** the flag held up beside someone standing at (x, y, z): the pole in the hand, the cloth out to the camera's left */
const flag = (cam: CamInfo, out: Stage, t: number, x: number, y: number, z: number, s = 1, side = -1) => {
  const ph = q((t * 1.6) % 1, 12), rx = cam.right.x * side, rz = cam.right.z * side;
  card(out, `flag${ph}|${side}`, 400, 300, (p) => drawFlag(p, ph, side < 0), x + rx * 1.15 * s, y + 2.55 * s, z + rz * 1.15 * s, 2.3 * s, 1.72 * s, false, 0);
};
/** the pilot in the cockpit of a posed plane */
const pilot = (cam: CamInfo, t: number, out: Stage, qq: Pose, i: number, o: Outfit, okey: string, expr: Expr, extra: FrontOpts = {}) => {
  const [x, y, z] = planePoint(qq, [-0.1, -0.42, 0]);
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "sit", expr, blink: lidAt(t, i), ...extra }, {}, 1));
};
/** the wisps of grey haze that stream past the plane (shot 10) */
const wisps = (cam: CamInfo, out: Stage, t: number, qq: Pose) => {
  for (let k = 0; k < 6; k++) {
    const u = ((t * 0.55 + k / 6) % 1), lx = 9 - 22 * u, lz = (k % 2 ? 1 : -1) * (2.5 + (k % 3) * 1.6), ly = -1.2 + (k % 3) * 1.3;
    const [x, y, z] = planePoint(qq, [lx, ly, lz]), a = Math.sin(Math.PI * u);
    card(out, `wisp${k % 4}|${q(a, 8)}`, 300, 200, (p) => { p.g.globalAlpha = 0.55 * q(a, 8); fxCloud(p, k % 4); p.g.globalAlpha = 1; }, x, y, z, 4.2, 2.6, true);
  }
  void cam;
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const qq = planeAt(id, t);
  if (id === 1 || id === 6 || id === 8 || id === 9 || id === 11 || id === 12) { // flying
    if (qq) pilot(cam, t, out, qq, I_BLERIOT, BLERIOT, "bl", id === 1 ? (at(t, T_COMPASS) ? "nervous" : "stern") : id === 8 ? (at(t, T_FASTER) ? "grin" : "smile")
      : id === 11 ? (at(t, T_WIND) ? "shock" : at(t, T_CLIFFS) ? "relief_open" : "nervous") : id === 12 ? (at(t, T_LAND) ? "stern" : "nervous") : "stern",
      id === 1 && at(t, T_COMPASS) ? { look: q(Math.sin(t * 3), 4) } : {});
    if (id === 1) burst(out, t, T_COMPASS - 0.05, ...planePoint(qq!, [0.2, 1.4, 0]), 1.3);
    if (id === 6 || id === 8) { // the destroyer below with its smoke and sailors
      const sp = shipAt(id, t)!;
      for (const zz of [1.5, -3.5]) smoke(out, t, sp[0] + zz, sp[1] + 10.2, sp[2], 1.4);
      for (let k = 0; k < 4; k++) front(cam, t, out, 20 + k, k === 1 ? ALICE : SAILOR, k === 1 ? "alice" : "sailor", sp[0] - 8 + k * 2.4, sp[2] + (k % 2 ? 1.2 : -1.2), "smile", k === 1 ? { wave: 0.9 } : {}, sp[1] + 2.9, false);
      if (id === 8) burst(out, t, T_FASTER - 0.05, ...planePoint(qq!, [0, 1.6, 0]), 2.2);
      void T_BEHIND;
    }
    if (id === 11 && at(t, T_WIND - 0.2)) { // the wind: streaks blowing across from the sea side
      for (let k = 0; k < 3; k++) {
        const u = (t - (T_WIND - 0.2) - k * 0.25) / 1.2;
        if (u >= 0 && u < 1) { const uq = q(u, 12); card(out, `wind${uq}`, 400, 200, (p) => drawWind(p, uq), ...planePoint(qq!, [2 - k * 3, 1.5 + k * 0.8, 5 - 6 * u]), 5, 2.5, true); }
      }
      burst(out, t, T_CLIFFS - 0.05, ...planePoint(qq!, [0, 1.5, 0]), 1.8);
      void T_COURSE;
    }
    if (id === 12) burst(out, t, T_TURNED - 0.05, ...planePoint(qq!, [0, 1.6, 0]), 2.2);
    return;
  }
  if (id === 2) { // the farm field: Bleriot with a headlamp beside a crashed machine; a mechanic scratches his head
    const [x, , z] = BLERIOT_FIELD;
    front(cam, t, out, I_BLERIOT, BLERIOT, "bl", x, z, at(t, T_CRASHING) ? "pained" : at(t, T_FLYING) ? "grin" : "smile", at(t, T_CRASHING) ? {} : { wave: 0.45 });
    const g = grow(t, T_HEADLAMPS - 0.3, 0.4), hold = at(t, T_CRASHING) ? 0 : 1;
    if (hold) card(out, "lamp", 240, 240, drawLamp, x + cam.right.x * 0.55, 1.45 + 0.08 * g, z + cam.right.z * 0.55 + 0.3, 0.5 * g, 0.5 * g);
    else card(out, "lamp", 240, 240, drawLamp, x + cam.right.x * 0.45, 0.22, z + cam.right.z * 0.45 + 0.4, 0.42, 0.42);
    front(cam, t, out, I_MECH, MECHANIC, "mech", x + 5.6, z - 3.2, at(t, T_CRASHING) ? "dazed" : "nervous");
    burst(out, t, T_HEADLAMPS - 0.05, x + cam.right.x * 0.55, 1.6, z + 0.3, 1.1);
    for (let k = 0; k < 3; k++) puff(out, t, T_CRASHING - 0.15 + k * 0.15, FIELD[0] + 3.5 + k * 1.4, 0.4, FIELD[2] - 2 + k * 0.6, 1.8, 1.0);
    return;
  }
  if (id === 3) { // the village street: the newsboy holds up the paper; people stop to read it
    const [x, , z] = NEWSBOY_AT;
    front(cam, t, out, I_NEWSBOY, NEWSBOY, "news", x, z, at(t, T_THOUSAND) ? "laugh" : "grin", { wave: 0.6 });
    card(out, "paper", 300, 360, drawPaper, x + cam.right.x * 0.55, 0.95, z + cam.right.z * 0.55 + 0.35, 0.6, 0.72);
    for (let k = 0; k < 3; k++) front(cam, t, out, 40 + k, FOLK[k + 3], `f${k}`, x - 2.2 + k * 2.2 + (k === 1 ? 2.4 : 0), z - 2.2 - (k % 2) * 0.6, at(t, T_THOUSAND) ? (k % 2 ? "shock" : "grin") : "neutral");
    burst(out, t, T_THOUSAND - 0.05, x, 2.2, z + 0.3, 1.6, "#ffe08a");
    void T_NEWSPAPER;
    return;
  }
  if (id === 4) { // the rival sits on his machine afloat in the sea, waiting for a boat
    const q2 = plane2At(4, t)!, [x, y, z] = planePoint(q2, [-1.7, -0.1, 0]);
    out.places.push(person(cam, who(I_RIVAL, RIVAL_O, "rival"), x, y, z, { side: false, mirror: false }, { mode: "sit", expr: at(t, T_SEA) ? "dazed" : at(t, T_LANDED) ? "shock" : "neutral", blink: lidAt(t, I_RIVAL) }, {}, 1));
    for (let k = 0; k < 4; k++) splash(out, t, T_RIVAL, q2.p[0] - 3 + k * 2.4, WATER_Y + 0.5, q2.p[2] + (k % 2 ? 2.4 : -2.4), 2.2, k, 1.2);
    burst(out, t, T_LANDED - 0.05, q2.p[0], WATER_Y + 3.6, q2.p[2], 3.0, "#e0f0ff");
    return;
  }
  if (id === 5) { // dawn on the beach: the crowd, two mechanics let go of the tail; the run and the lift-off
    GOLD = true;
    const [bx, , bz] = BEACH, go = at(t, T_TOOK);
    if (qq) pilot(cam, t, out, qq, I_BLERIOT, BLERIOT, "bl", go ? "grin" : "stern");
    for (let k = 0; k < 2; k++) front(cam, t, out, I_MECH + k, MECHANIC, `m${k}`, bx - 6.5 - k * 0.6, bz + (k ? 1.7 : -1.7), go ? "grin" : "stern", go ? { wave: 1.0 } : { wave: 0.4 });
    for (let k = 0; k < 12; k++) {
      const x = bx - 6 + k * 2.1 + (k % 3) * 0.5, z = bz - 7 - (k % 2) * 1.6 - (k % 3) * 0.7;
      front(cam, t, out, 40 + k, FOLK[k % FOLK.length], `f${k}`, x, z, at(t, T_OFF) ? (k % 2 ? "laugh" : "grin") : "nervous", at(t, T_OFF) && k % 3 !== 1 ? { wave: 1.0 } : {});
    }
    if (qq && t > T_TOOK - 0.4 && qq.p[1] < GEAR + 0.6) for (let k = 0; k < 3; k++) puff(out, t, Math.floor((t - k * 0.3) / 0.3) * 0.3 + k * 0.3, qq.p[0] - 2, 0.2, qq.p[2], 1.4, 0.9);
    burst(out, t, T_OFF - 0.05, bx + 14, 4.2, bz, 3.0, "#ffe2b0");
    void T_CALAIS;
    return;
  }
  if (id === 7) { // the destroyer's deck: Alice looks up at the plane and waves; sailors beside her
    GOLD = true;
    const sp = shipAt(7, t)!, [ax, ay, az] = add(sp, ALICE_DECK);
    front(cam, t, out, I_ALICE, ALICE, "alice", ax, az, at(t, T_BOARD) ? "laugh" : "smile", at(t, T_WIFE) ? { wave: 1.0, headTilt: -0.1 } : {}, ay, false);
    for (let k = 0; k < 2; k++) front(cam, t, out, 20 + k, SAILOR, "sailor", ax - 2.4 - k * 1.6, az - 1.4 + k * 0.4, "grin", {}, ay, false);
    for (const zz of [1.5, -3.5]) smoke(out, t, sp[0] + zz, sp[1] + 10.2, sp[2], 1.4);
    if (qq) pilot(cam, t, out, qq, I_BLERIOT, BLERIOT, "bl", "smile");
    burst(out, t, T_BOARD - 0.05, ax, ay + 2.4, az, 1.1, "#ffe2b0");
    return;
  }
  if (id === 10) { // close in the cockpit, nothing but grey: he looks left and right
    if (qq) {
      pilot(cam, t, out, qq, I_BLERIOT, BLERIOT, "bl", at(t, T_LOST) ? "dazed" : at(t, T_ALONE) ? "nervous" : "stern", { look: q(Math.sin(t * 2.2), 4) });
      wisps(cam, out, t, qq);
      burst(out, t, T_LOST - 0.05, ...planePoint(qq, [-0.1, 1.2, 0]), 0.9, "#e0f0ff");
    }
    return;
  }
  if (id === 13) { // the meadow: the reporter far off with his flag up
    const [fx, , fz] = FONTAINE_AT, y = topY(fx, fz);
    onTop(cam, t, out, I_FONTAINE, FONTAINE, "fon", fx, fz, "stern", { wave: 1.0 });
    flag(cam, out, t, fx, y, fz);
    burst(out, t, T_MEADOW - 0.05, fx, y + 4, fz, 3.0);
    return;
  }
  if (id === 14) { // close on the reporter waving; the little plane far out over the sea behind him
    const [fx, , fz] = FONTAINE_AT, y = topY(fx, fz);
    onTop(cam, t, out, I_FONTAINE, FONTAINE, "fon", fx, fz, at(t, T_FLAG) ? "laugh" : at(t, T_WAVING) ? "grin" : "stern", { wave: 1.0, headTilt: -0.12 });
    flag(cam, out, t, fx, y, fz);
    if (qq) pilot(cam, t, out, qq, I_BLERIOT, BLERIOT, "bl", "stern");
    burst(out, t, T_FLAG - 0.05, fx - cam.right.x * 1.2, y + 3.0, fz - cam.right.z * 1.2, 1.6);
    void T_REPORTER;
    return;
  }
  if (id === 15) { // the landing: the reporter on the meadow, the plane over the edge, engine off, the drop
    const [fx, , fz] = FONTAINE_AT;
    onTop(cam, t, out, I_FONTAINE, FONTAINE, "fon", fx, fz, at(t, T_DROPPED) ? "shock" : "grin", { wave: 1.0 });
    flag(cam, out, t, fx, topY(fx, fz), fz);
    if (qq) {
      pilot(cam, t, out, qq, I_BLERIOT, BLERIOT, "bl", at(t, T_DROPPED) ? "shock" : at(t, T_CUT) ? "stern" : "nervous");
      burst(out, t, T_CUT - 0.05, ...planePoint(qq, [3.0, 0.6, 0]), 1.6, "#e0f0ff");
      for (let k = 0; k < 4; k++) puff(out, t, T_DROPPED - 0.05 + k * 0.08, ...planePoint(qq, [1.6 - k * 1.2, -GEAR + 0.2, (k % 2 ? 1 : -1) * 0.8]), 2.0, 1.1);
      burst(out, t, T_DROPPED - 0.05, ...planePoint(qq, [0.5, 1.6, 0]), 3.0);
    }
    void T_METRES;
    return;
  }
  if (id === 16) { // the broken machine; then Bleriot standing beside it, not a scratch on him
    if (qq) {
      if (t * FPS < F_CLIMB) pilot(cam, t, out, qq, I_BLERIOT, BLERIOT, "bl", at(t, T_SNAPPED) ? "dazed" : at(t, T_BUCKLED) ? "nervous" : "dazed");
      else { const [x, , z] = add(LAND_AT, [1.8, 0, 2.6]); onTop(cam, t, out, I_BLERIOT, BLERIOT, "bl", x, z, at(t, T_UNHURT) ? "laugh" : "grin", at(t, T_UNHURT) ? { wave: 1.0 } : { wave: 0.4 }); }
      puff(out, t, T_BUCKLED - 0.1, ...planePoint(qq, [1.55, -GEAR + 0.3, 0.9]), 1.2, 0.9);
      puff(out, t, T_SNAPPED - 0.1, ...planePoint(qq, [2.9, -0.2, 0]), 1.4, 0.9);
      burst(out, t, T_SNAPPED - 0.05, ...planePoint(qq, [2.9, 0.6, 0]), 1.6);
      if (t * FPS >= F_CLIMB) burst(out, t, T_UNHURT - 0.05, ...add(LAND_AT, [1.8, 0.9, 2.6]), 1.4, "#ffe2b0");
    }
    return;
  }
  // id 17 (end): people come running across the meadow; Bleriot and the reporter with the flag; then close on the two
  const [dx, , dz] = DUO_AT;
  const close = t * FPS >= F_END_CLOSE;
  onTop(cam, t, out, I_BLERIOT, BLERIOT, "bl", dx - 0.75, dz, at(t, T_ENGLAND) ? "laugh" : "grin", { wave: at(t, T_PRIZE) ? 1.0 : 0.5 });
  onTop(cam, t, out, I_FONTAINE, FONTAINE, "fon", dx + 0.75, dz - 0.2, "laugh", { wave: 1.0 });
  flag(cam, out, t, dx + 0.75, topY(dx, dz) + 0.2, dz - 0.2, 1, -1);
  if (!close) for (let k = 0; k < 9; k++) {
    const x = dx - 10 + k * 2.4, z = dz - 16 + 6 * smooth((t - 60.0 - (k % 3) * 0.3) / 3.5) - (k % 2) * 1.5;
    walker(cam, t, out, 40 + k, FOLK[k % FOLK.length], `e${k}`, x, topY(x, z), z, 0, 1, 1.2, k % 2 ? "laugh" : "grin");
  }
  burst(out, t, T_PRIZE - 0.05, dx, topY(dx, dz) + 3.6, dz, 3.0, "#ffe08a");
  if (close) burst(out, t, T_FLAG2 - 0.05, dx + 0.75 + cam.right.x * 1.15, topY(dx, dz) + 3.0, dz - 0.2 + cam.right.z * 1.15, 1.8, "#ffe2b0");
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  GOLD = SHOTS[id - 1].light === "golden";
  scene(id, t, cam, out);
  return out;
};
