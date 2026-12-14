// The cast and hand-drawn effects of "They Dragged a Lifeboat 13 Miles Over the Hills to Reach the Sea": coxswain Jack
// Crocombe (navy jersey, cap, grey beard), his lifeboat crew (navy jerseys and ochre oilskins), the villagers who haul
// (men in caps, women in shawls and long dresses), the telegraph boy, the cottage owner at Porlock, a boy with his sled,
// a girl on the beach, the sailors of the ship. The horses are side-view drawings (a padded collar, feathered fetlocks).
// The drawn things: the telegram (a picture of a ship without its rudder, no words), wave bursts over the pier, puffs
// of dust and spray, the sled boy's rope, the tug's smoke. Cards that arrive mid-shot grow in (never pop), or arrive on
// a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, townsfolk, fxBurst, fxPuff, fxSplash, fxContact } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, hexOf, setStageLight, viewOf } from "../../src/engine/cards";
import {
  SHOTS, HILL, roadY, S, P, WATER_Y, shoreY, SHIP, LAUNCH, HOME_BOAT, JACK_AT, RUNNER_AT, GIRL_AT, PIER_X0, PIER_X1, PIER_Z, PIER_TOP, WALL_GAP,
  smooth, clamp01, boatOnHill, sledX, laneX, launchZ, tugX, F_JACK_END, FPS,
  T_DRAGGING, T_HILLS, T_PRIDE, T_LOUISA, T_TEN, T_TELEGRAM, T_SHIP2, T_RUDDER, T_STORM, T_WILD, T_HARBOUR, T_JACK,
  T_LAUNCH, T_PORLOCK, T_MOOR, T_VILLAGERS, T_HORSES, T_HAULED, T_FOUR, T_WHEEL, T_OFF, T_FIXED, T_RAIN, T_NARROW, T_KNOCKED,
  T_DOWN, T_WALL, T_STEEP, T_PULLING, T_SLED, T_DRAG, T_DRAGS, T_BEHIND, T_BACK, T_SIX, T_TOUCHED, T_TUGS, T_ALL, T_SAVED,
  T_WAVES, T_ROAD2,
} from "./story";

const JACK: Outfit = { jacket: "#2a3550", pants: "#2e3448", boots: "#1e1a18", hat: "cap", cap: "#1f2638", skin: SKINS[1], moustache: "#8a8078", beard: "#8a8078", build: "stout" };
const CREW: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => ({
  jacket: v % 2 ? "#c9a040" : "#2e3d5e", pants: ["#3a3a40", "#2e3448", "#4a4a52"][v % 3], boots: "#2a2420", hat: "cap", cap: v % 2 ? "#b8902e" : "#1f2638",
  skin: SKINS[(v + 1) % 4], moustache: v % 3 === 1 ? "#4a3426" : undefined,
}));
const WOMEN: Outfit[] = [0, 1, 2].map((v) => ({
  jacket: ["#7a3a44", "#4a5a7a", "#6a5a3a"][v], pants: "#3b3f52", boots: "#2a2420", hat: "hair", hair: ["#5a3b2a", "#2a2020", "#8a5a34"][v],
  dress: ["#8a4a52", "#5a6a8a", "#7a6a4a"][v], skin: SKINS[v % 4],
}));
const FOLK: Outfit[] = [...[0, 1, 2, 3, 4, 5].map((v) => townsfolk(v)), ...WOMEN];
const RUNNER: Outfit = { jacket: "#3a4a7a", pants: "#2e3448", boots: "#2a2420", hat: "cap", cap: "#2e3448", skin: SKINS[0], buttons: "#e8c45a", build: "teen" };
const OWNER: Outfit = { jacket: "#5a3a4a", pants: "#3b3f52", boots: "#2a2420", hat: "hair", hair: "#c8c0b8", dress: "#6a4a5a", skin: SKINS[0] };
const SLEDBOY: Outfit = { jacket: "#3f8f6a", pants: "#3b5b9a", boots: "#2a2420", hat: "cap", cap: "#e2453c", skin: SKINS[2], build: "kid" };
const GIRL: Outfit = { jacket: "#d9a441", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a", dress: "#c9483c", skin: SKINS[3], build: "kid" };
const SAILOR: Outfit = { jacket: "#2a2c36", pants: "#2a2c36", boots: "#1e1a18", hat: "cap", cap: "#2a2c36", skin: SKINS[1] };
const I_JACK = 1, I_RUNNER = 2, I_OWNER = 3, I_SLED = 4, I_GIRL = 5;

// ---------------- drawings ----------------
const rad = (d: number) => (d * Math.PI) / 180;
const mixDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16), k = 0.72;
  const r = Math.round(((n >> 16) & 255) * k), gg = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return "#" + [r, gg, b].map((v) => v.toString(16).padStart(2, "0")).join("");
};
type Mood = "proud" | "wide" | "sheepish";
type HorseOpts = { coat: string; phase: number; mood: Mood; nod?: number; flip: boolean };
/** a draught horse in side view on a 640 x 480 canvas, facing right (or flipped), hooves on y = 468: walking (phase
 *  >= 0) or standing; a padded collar and a cloth over the back */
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
    p.ell(fx + 2, 448 - lift, 18, 8, "#e8e0d0", 0);
  }
  p.line([[118, by - 40], [96, by + 40], [104, by + 120]], dark, 22);
  const head = rad(o.mood === "sheepish" ? 16 : -6 * (o.nod ?? 0));
  p.rot = [head, 420, by - 40];
  p.poly([[380, by - 30], [455, by - 168], [505, by - 150], [480, by + 20]], coat, 8);
  p.rot = null;
  p.ell(310, by, 180, 86, coat, 9);
  p.poly([[230, by - 82], [350, by - 82], [356, by + 20], [224, by + 20]], "#3a5a7a", 7);
  p.line([[228, by - 30], [352, by - 30]], "#e8c45a", 6, false);
  p.rot = [head, 420, by - 40];
  p.ell(440, by - 70, 34, 70, "#5a3a26", 7);
  p.poly([[440, by - 150], [470, by - 196], [505, by - 160]], mixDark(coat), 6);
  p.poly([[470, by - 182], [560, by - 120], [578, by - 96], [560, by - 78], [482, by - 112]], coat, 8);
  p.ell(566, by - 96, 18, 15, "#4a3a36", 5);
  p.line([[400, by - 60], [450, by - 168], [478, by - 178]], dark, 16);
  const ex = 500, ey = by - 140;
  if (o.mood === "wide") { p.ell(ex, ey, 16, 16, "#ffffff", 4); p.dot(ex + 3, ey, 5, INK); }
  else if (o.mood === "sheepish") { p.ell(ex, ey + 2, 11, 9, "#ffffff", 4); p.dot(ex + 2, ey + 4, 5, INK); p.stroke([[ex - 13, ey - 6], [ex + 12, ey - 3]], 6, INK); }
  else { p.ell(ex, ey, 11, 11, "#ffffff", 4); p.dot(ex + 3, ey + 1, 6, INK); }
  p.rot = null;
  g.restore();
};
/** the telegram (260 x 200): buff paper, a strip of tape, and a picture of a three-masted ship heeling over, its
 *  rudder broken off and floating behind; no words */
const drawTelegram = (p: Pen, pic: number) => {
  p.poly([[10, 14], [250, 8], [252, 192], [8, 196]], "#efe3c4", 6);
  p.poly([[24, 28], [236, 24], [236, 48], [24, 52]], "#c8b48a", 0);
  for (let y = 66; y < 90; y += 12) p.stroke([[28, y], [232, y]], 4, "#a89a80");
  if (pic <= 0) return;
  p.g.save(); p.g.globalAlpha = pic;
  p.poly([[40, 180], [210, 180], [210, 104], [40, 104]], "#cfe0ea", 3);
  p.poly([[50, 160], [170, 160], [158, 176], [64, 176]], "#3a3430", 5);
  for (const x of [80, 110, 140]) { p.stroke([[x, 160], [x + 10, 112]], 4, "#4a3424"); p.poly([[x - 6, 142], [x + 20, 140], [x + 16, 124], [x - 2, 126]], "#e6dcc4", 3); }
  p.poly([[184, 166], [196, 160], [202, 172], [190, 178]], "#7a5434", 4);
  p.stroke([[176, 160], [184, 168]], 4, "#c9373a"); p.stroke([[184, 160], [176, 168]], 4, "#c9373a");
  p.g.restore();
};
/** a rope from the sled to the boy's hand (200 x 40) */
const drawRope = (p: Pen) => p.stroke([[6, 20], [194, 20]], 6, "#7a5a3a");
/** smoke from the tug's funnel, age u */
const drawSmoke = (p: Pen, u: number) => {
  const a = (0.85 * (1 - u)).toFixed(3);
  for (let i = 0; i < 4; i++) { const an = rad(200 + i * 50), d = 20 + 50 * u, r = (36 + 10 * (i % 2)) * (0.7 + 0.5 * u); p.ell(150 + d * Math.cos(an), 150 + d * 0.6 * Math.sin(an), r, r * 0.85, `rgba(90,88,92,${a})`, 0); }
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
/** a tight contact pool under a card standing on sloped ground (the flat day tail would cut into the slope) */
let GOLD = false;
const foot = (out: Stage, x: number, y: number, z: number, sc = 1) => {
  const cc = hexOf(GOLD ? [0.24, 0.2, 0.33] : [0.2, 0.21, 0.33], 1);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x, y: y + 0.09, z, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot: 0 });
};
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = 0, flat = true, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  if (flat) blob(out, x, y, z, scale); else foot(out, x, y, z, scale);
};
/** someone walking along (dx, dz) at speed v through (x, y, z) */
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, y: number, z: number, dx: number, dz: number, v: number, expr: Expr, flat = true) => {
  const vw = viewOf(cam, x, z, dx, dz), phase = q((t * v * 1.25 + i * 0.37) % 1, 16);
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: vw.side, mirror: vw.mirror },
    { mode: "stroll", phase, expr, blink: lidAt(t, i) }, { mode: "march", phase, expr, blink: lidAt(t, i), stride: Math.max(0.3, vw.fs) }, 1));
  if (flat) blob(out, x, y, z, 1); else foot(out, x, y, z, 1);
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
/** a looping splash card, phase-shifted per index, grown in from t0 */
const splash = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, i = 0, rate = 1.6) => {
  if (t < t0 - 0.07) return;
  const u = ((t - t0) * rate + i * 0.37) % 1, uq = q(u, 12), g = grow(t, t0, 0.3);
  card(out, `splash${uq}`, 800, 800, (pn) => fxSplash(pn, uq), x, y, z, s * g, s * g, true);
};
/** a smooth one-shot wave burst over the pier: rises, then falls away (no loop, so no pops) */
const wave = (out: Stage, t: number, t0: number, x: number, z: number, s: number) => {
  const u = (t - t0) / 1.4;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 30), k = Math.sin(Math.PI * Math.min(1, u * 1.4)) * (1 - smooth((u - 0.6) / 0.4));
  card(out, `splash${q(u * 0.95, 30)}`, 800, 800, (pn) => fxSplash(pn, q(u * 0.95, 30)), x, PIER_TOP + s * 0.35 * k, z, s * (0.5 + 0.5 * k), s * k, true);
  void uq;
};

// ---------------- the horse team and the haulers on the hill ----------------
const COATS = ["#8a5a34", "#5a3a26", "#a8784a", "#6a4a3a", "#3a2a22", "#9a6a44"];
/** `pairs` pairs of horses ahead of the carriage centre x (heading dir), walking or standing */
const team = (cam: CamInfo, out: Stage, t: number, x: number, dir: number, pairs: number, mood: Mood, walking: boolean, place: (lx: number) => number, z0 = 0, base: [number, number, number] = HILL) => {
  const flip = dir * cam.right.x < 0, w = 2.7, h = w * 0.75;
  for (let k = 0; k < pairs; k++) for (const side of [0, 1]) {
    const lx = x + dir * (9.6 + k * 3.1 + side * 0.4), z = z0 + (side ? 0.72 : -0.72), coat = COATS[(k * 2 + side) % COATS.length];
    const ph = walking ? q((t * 0.75 + k * 0.23 + side * 0.41) % 1, 12) : -1, o: HorseOpts = { coat, phase: ph, mood, nod: 0, flip };
    const y = base[1] + place(lx);
    out.fx.push({ key: `horse|${coat}|${ph}|${mood}|${flip}`, cw: 640, ch: 480, draw: (p) => drawHorse(p, o), x: base[0] + lx, y: y + h / 2 - 0.04, z: base[2] + z, w, h });
    foot(out, base[0] + lx, y, base[2] + z, 2.4);
  }
};
/** villagers walking beside the team and behind the boat on the hill road */
const haulers = (cam: CamInfo, out: Stage, t: number, id: number, n: number, v: number, exprOf: (k: number) => Expr, spread = 1) => {
  const { x, dir } = boatOnHill(id, t);
  for (let k = 0; k < n; k++) {
    const side = k % 2 ? 1 : -1, lx = x + dir * (-6.2 + (k >> 1) * 2.3 * spread), z = side * (1.75 + 0.15 * ((k >> 1) % 2));
    if (Math.abs(lx - x) < 5.2 && Math.abs(z) < 1.9) continue;
    const o = k % 5 === 0 ? CREW[(k >> 1) % 6] : FOLK[k % FOLK.length];
    walker(cam, t, out, 30 + k, o, `h${k}`, HILL[0] + lx, HILL[1] + roadY(lx), HILL[2] + z, dir, 0, v, exprOf(k), false);
  }
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * FPS);
  if (id === 1 || id === 2 || id === 7) { // hauling up the hill: horses ahead, villagers alongside and pushing behind
    const { x, dir } = boatOnHill(id, t);
    const strain = id === 7 && at(t, T_FOUR) ? "pained" : "stern";
    team(cam, out, t, x, dir, id === 2 ? 9 : 5, id === 7 && at(t, T_HORSES) ? "wide" : "proud", true, (lx) => roadY(lx));
    haulers(cam, out, t, id, id === 2 ? 34 : 18, 0.55, (k) => (k % 3 === 0 ? strain : k % 3 === 1 ? "nervous" : "grin"));
    for (let k = 0; k < 3; k++) { // pushing at the stern
      const lx = x - dir * (5.3 + (k % 2) * 0.5), z = -0.9 + k * 0.9;
      front(cam, t, out, 10 + k, CREW[k], `c${k}`, HILL[0] + lx, HILL[2] + z, k === 1 ? "pained" : "stern", { wave: 0.55 + 0.05 * Math.sin(t * 3 + k) }, HILL[1] + roadY(lx), false);
    }
    if (id === 1) burst(out, t, T_DRAGGING - 0.05, HILL[0] + x + 3, HILL[1] + roadY(x + 3) + 3.2, HILL[2], 2.6);
    if (id === 2) burst(out, t, T_HILLS - 0.05, HILL[0] + x + 6, HILL[1] + roadY(x + 6) + 6, HILL[2], 9);
    if (id === 7) { burst(out, t, T_HORSES - 0.05, HILL[0] + x + 12, HILL[1] + roadY(x + 12) + 3.4, HILL[2], 2.4); burst(out, t, T_FOUR - 0.05, HILL[0] + x + 3, HILL[1] + roadY(x + 3) + 3.4, HILL[2], 2.0); }
    void T_VILLAGERS; void T_HAULED;
    return;
  }
  if (id === 3) { // Lynmouth: the Louisa on her carriage outside her house, the crew proud beside her
    const [bx, , bz] = HOME_BOAT;
    for (let k = 0; k < 5; k++) front(cam, t, out, 10 + k, CREW[k], `c${k}`, bx - 3.6 + k * 1.7, bz + 1.9 + (k % 2) * 0.4, at(t, T_PRIDE) ? (k % 2 ? "grin" : "smile") : "smile");
    front(cam, t, out, I_JACK, JACK, "jack", bx + 5.2, bz + 1.4, at(t, T_LOUISA) ? "grin" : "smile", at(t, T_TEN) ? { wave: 0.7 } : {});
    for (let k = 0; k < 4; k++) walker(cam, t, out, 40 + k, FOLK[k], `f${k}`, bx + 10 - 1.1 * (t - 6.5) - k * 2.6, 0, -9.2 + (k % 2) * 0.8, -1, 0, 1.1, "smile");
    burst(out, t, T_PRIDE - 0.05, bx + 0.5, 3.4, bz, 2.6);
    burst(out, t, T_TEN - 0.05, bx + 2, 3.0, bz, 2.0, "#e0f0ff");
    return;
  }
  if (id === 4) { // the telegraph boy runs up with the telegram; Jack reads it; the picture of the ship grows in
    const [jx, , jz] = JACK_AT, [rx, , rz] = RUNNER_AT, arrive = smooth((t - 12.2) / 1.1);
    front(cam, t, out, I_JACK, JACK, "jack", jx, jz, at(t, T_RUDDER) ? "shock" : at(t, T_TELEGRAM) ? "stern" : "neutral", { look: 0.4 });
    front(cam, t, out, I_RUNNER, RUNNER, "runner", rx + 3 * (1 - arrive), rz, at(t, T_TELEGRAM) ? "nervous" : "neutral", { wave: 0.35 });
    const g = grow(t, T_TELEGRAM - 0.3, 0.45), pic = grow(t, T_SHIP2 - 0.3, 0.5);
    card(out, `tele${q(pic, 10)}`, 260, 200, (p) => drawTelegram(p, q(pic, 10)), jx + cam.right.x * 0.62, 1.45 + 0.05 * g, jz + cam.right.z * 0.62 + 0.3, 0.62 * (0.3 + 0.7 * g), 0.48 * (0.3 + 0.7 * g));
    burst(out, t, T_RUDDER - 0.05, jx + cam.right.x * 0.62, 1.9, jz + 0.3, 1.1);
    return;
  }
  if (id === 5) { // the storm: wave after wave bursts over the harbour pier; the crew at the quay edge, the boat can't go
    const px = (PIER_X0 + PIER_X1) / 2;
    for (let k = 0; k < 7; k++) wave(out, t, 16.3 + k * 0.62, px + (k % 2 ? 1.5 : -1.5), 8 + ((k * 13) % 30), 9 + (k % 3) * 3);
    wave(out, t, T_WILD - 0.25, px, 22, 16);
    wave(out, t, T_HARBOUR - 0.35, px, 30, 14);
    for (let k = 0; k < 4; k++) splash(out, t, 16.3, px + 5 + k * 7, WATER_Y + 1.2, 16 + k * 5, 4.5, k, 1.1);
    void T_STORM; void PIER_Z;
    return;
  }
  if (id === 6) { // Jack turns and points over the moor: "we will launch from Porlock"; the crew stare, then grin
    const [jx, , jz] = JACK_AT;
    front(cam, t, out, I_JACK, JACK, "jack", jx, jz, at(t, T_LAUNCH) ? "grin" : "stern", at(t, T_PORLOCK) ? { wave: 1.0 } : { look: -0.4 });
    for (let k = 0; k < 4; k++) front(cam, t, out, 10 + k, CREW[k], `c${k}`, jx + 1.1 + k * 1.1, jz - 1.8 - (k % 2) * 0.8, at(t, T_MOOR) ? (k % 2 ? "grin" : "laugh") : at(t, T_PORLOCK) ? "shock" : "nervous");
    burst(out, t, T_PORLOCK - 0.05, jx + 0.4, 2.7, jz, 1.4);
    void T_JACK;
    return;
  }
  if (id === 8) { // a wheel comes off on the hill; men kneel round it with a hammer and fix it
    const x = 46, y = roadY(x);
    team(cam, out, t, x, 1, 3, at(t, T_OFF) ? "sheepish" : "proud", false, (lx) => roadY(lx));
    const hit = at(t, T_FIXED) ? q((Math.sin(t * 9) + 1) / 2, 6) : 0;
    front(cam, t, out, 10, CREW[0], "c0", HILL[0] + x - 2.4, HILL[2] + 2.15, at(t, T_RAIN) ? "grin" : at(t, T_OFF) ? "shock" : "stern", at(t, T_FIXED) ? { prop: ["hammer", hit] } : {}, HILL[1] + y, false);
    front(cam, t, out, 11, CREW[1], "c1", HILL[0] + x - 4.6, HILL[2] + 2.0, at(t, T_OFF) ? "pained" : "stern", { wave: at(t, T_FIXED) ? 0.5 : 0 }, HILL[1] + roadY(x - 4.6), false);
    front(cam, t, out, I_JACK, JACK, "jack", HILL[0] + x + 1.2, HILL[2] + 2.0, at(t, T_RAIN) ? "smile" : "stern", { look: -0.5 }, HILL[1] + roadY(x + 1.2), false);
    puff(out, t, T_OFF - 0.15, HILL[0] + x - 3.3, HILL[1] + roadY(x - 3.3) + 0.4, HILL[2] + 2.0, 1.0, 0.9);
    burst(out, t, T_RAIN - 0.05, HILL[0] + x - 3.1, HILL[1] + roadY(x - 3) + 1.4, HILL[2] + 1.6, 1.3, "#e0f0ff");
    void T_WHEEL;
    return;
  }
  if (id === 9) { // the Porlock lane: the corner of a garden wall is in the way; two men knock it down, the owner nods
    const x = laneX(t);
    team(cam, out, t, x, 1, 2, "proud", t > T_WALL + 0.2, () => 0, -0.55, [P(0, 0, 0)[0], 0, P(0, 0, 0)[2]]);
    const hitA = at(t, T_KNOCKED) && !at(t, T_WALL) ? q((Math.sin(t * 10) + 1) / 2, 6) : 0, hitB = at(t, T_KNOCKED) && !at(t, T_WALL) ? q((Math.sin(t * 10 + 2) + 1) / 2, 6) : 0;
    const [ax, , az] = P(-WALL_GAP - 0.9, 0, 0.35), [bx2, , bz2] = P(WALL_GAP + 0.9, 0, 0.45);
    front(cam, t, out, 10, CREW[2], "c2", ax, az, at(t, T_WALL) ? "grin" : at(t, T_KNOCKED) ? "stern" : "nervous", { prop: ["hammer", hitA] });
    front(cam, t, out, 11, CREW[3], "c3", bx2, bz2, at(t, T_WALL) ? "laugh" : "stern", { prop: ["hammer", hitB] });
    const [ox, , oz] = P(4.6, 0, 3.6);
    front(cam, t, out, I_OWNER, OWNER, "owner", ox, oz, at(t, T_WALL) ? "smile" : at(t, T_NARROW) ? "nervous" : "neutral", at(t, T_KNOCKED) && !at(t, T_WALL) ? { wave: 0.4 } : {});
    const [wx, , wz] = P(0, 0, 1.4);
    for (let k = 0; k < 3; k++) puff(out, t, T_DOWN - 0.1 + k * 0.18, wx - 1.4 + k * 1.4, 0.4, wz + 0.4, 1.6, 1.1);
    burst(out, t, T_WALL - 0.05, wx, 2.2, wz, 2.0);
    return;
  }
  if (id === 10 || id === 13) { // down the far side: the boat starts to run (10); twenty men hang on behind it (13)
    const { x, dir } = boatOnHill(id, t);
    const run = id === 10 && at(t, T_PULLING);
    team(cam, out, t, x, dir, 3, run ? "wide" : "proud", true, (lx) => roadY(lx));
    if (id === 10) {
      haulers(cam, out, t, id, 8, 0.9, (k) => (run ? (k % 2 ? "shock" : "pained") : at(t, T_STEEP) ? "nervous" : "stern"));
      if (run) for (let k = 0; k < 3; k++) puff(out, t, T_PULLING - 0.1 + k * 0.25, HILL[0] + x + 3.1 - k * 2, HILL[1] + roadY(x + 3.1 - k * 2) + 0.3, HILL[2] + 1.3, 1.2, 0.8);
      burst(out, t, T_PULLING - 0.05, HILL[0] + x - 1, HILL[1] + roadY(x - 1) + 3.6, HILL[2], 2.4);
    } else { // ten men on each rope behind the boat, leaning back up the hill
      for (let k = 0; k < 10; k++) {
        const lx = x + 7.4 + (k >> 1) * 1.05, z = (k % 2 ? 1 : -1) * 1.3;
        front(cam, t, out, 50 + k, k % 3 ? FOLK[k % FOLK.length] : CREW[k % 6], `r${k}`, HILL[0] + lx, HILL[2] + z, at(t, T_BACK) ? (k % 2 ? "grin" : "pained") : at(t, T_BEHIND) ? "pained" : "stern",
          { tilt: 0.16, wave: 0.6 }, HILL[1] + roadY(lx), false);
      }
      burst(out, t, T_BACK - 0.05, HILL[0] + x + 8, HILL[1] + roadY(x + 8) + 2.8, HILL[2], 2.2);
    }
    return;
  }
  if (id === 11 || id === 12) { // the analogy: a boy drags his sled up the snowy slope; then it runs down and drags him
    const sx = sledX(id, t);
    if (id === 11) {
      const bxl = sx - 2.4, [x, y, z] = S(bxl, 0, 0.2);
      walker(cam, t, out, I_SLED, SLEDBOY, "sled", x, y, z, -1, 0, 0.9, at(t, T_DRAG) ? "pained" : at(t, T_SLED) ? "grin" : "stern", false);
      const [rx, ry, rz] = S(sx - 1.4, 0.55, 0.2);
      card(out, "rope", 200, 40, drawRope, rx, ry, rz, 1.4, 0.06, false, Math.atan2(S(sx - 0.7, 0, 0)[1] - S(bxl, 0, 0)[1], 1.7));
      burst(out, t, T_SLED - 0.05, ...S(sx, 1.0, 0.2), 1.2);
      burst(out, t, T_DRAG - 0.05, x, y + 2.0, z, 1.0);
    } else {
      const bxl = sx + 2.6 * smooth((t - 46.5) / 0.6), [x, y, z] = S(bxl, 0, 0.2);
      walker(cam, t, out, I_SLED, SLEDBOY, "sled", x, y, z, 1, 0, 1.5, at(t, T_DRAGS) ? "shock" : "grin", false);
      const mid = S((sx + bxl) / 2, 0.45, 0.2);
      card(out, "rope", 200, 40, drawRope, mid[0], mid[1], mid[2], Math.max(0.2, Math.abs(bxl - sx) - 0.6), 0.06, false, Math.atan2(S(bxl, 0, 0)[1] - S(sx, 0, 0)[1], bxl - sx));
      for (let k = 0; k < 3; k++) puff(out, t, T_DRAGS - 0.2 + k * 0.2, ...S(sx - 0.6 - k * 0.3, 0.2, 0.2), 0.6, 0.7);
      burst(out, t, T_DRAGS - 0.05, ...S(sx, 1.2, 0.2), 1.2);
    }
    return;
  }
  if (id === 14) { // dawn at Porlock Weir: the crew run the boat down the shingle; it meets the sea
    GOLD = true;
    const z = launchZ(t), [lx] = LAUNCH;
    for (let k = 0; k < 4; k++) {
      const pz = Math.min(z - 5.4, -1.2) + (k >> 1) * 0.6, px = lx + (k % 2 ? 1.5 : -1.5), y = shoreY(pz);
      front(cam, t, out, 10 + k, CREW[k], `c${k}`, px, pz, at(t, T_TOUCHED) ? (k % 2 ? "laugh" : "grin") : "pained", { wave: 0.6 }, y, false);
    }
    team(cam, out, t, 0, 1, 2, "sheepish", false, () => 0, 0, [lx - 9, 0, LAUNCH[2] - 7]);
    for (let k = 0; k < 6; k++) front(cam, t, out, 40 + k, FOLK[k], `f${k}`, lx - 7 + k * 0.4, LAUNCH[2] - 6 + k * 1.3, at(t, T_TOUCHED) ? (k % 2 ? "laugh" : "grin") : at(t, T_SIX) ? "nervous" : "dazed", at(t, T_TOUCHED) && k % 2 ? { wave: 0.8 } : {});
    splash(out, t, T_TOUCHED - 0.1, lx, WATER_Y + 1.6, 1.2, 4.5, 0, 1.0);
    burst(out, t, T_TOUCHED - 0.05, lx, 1.8, 0.6, 3.2, "#e0f0ff");
    return;
  }
  if (id === 15) { // out at sea: the crew row beside the ship; the tug steams in; the sailors wave on "saved"
    GOLD = true;
    const bx = SHIP[0] - 12, bz = SHIP[2] - 6, bob = 0.25 * Math.sin(t * 2.2);
    for (let k = 0; k < 6; k++) {
      const lx = k % 2 ? 0.45 : -0.45, lz = -2.6 + (k >> 1) * 2.2, x = bx + lx * Math.cos(0.5) + lz * Math.sin(0.5), z = bz - lx * Math.sin(0.5) + lz * Math.cos(0.5);
      out.places.push(person(cam, who(10 + k, CREW[k], `c${k}`), x, WATER_Y - 0.4 + bob, z, { side: false, mirror: false }, { mode: "sit", expr: at(t, T_SAVED) ? "laugh" : "pained", blink: lidAt(t, 10 + k) }, {}, 1));
    }
    const ca = Math.cos(-0.6), sa = Math.sin(-0.6);
    for (let k = 0; k < 5; k++) {
      const lx = -1.6 + (k % 2) * 3.2, lz = -6 + k * 3, x = SHIP[0] + lx * ca + lz * sa, z = SHIP[2] - lx * sa + lz * ca;
      front(cam, t, out, 60 + k, SAILOR, "sailor", x, z, at(t, T_SAVED) ? "laugh" : at(t, T_TUGS) ? "relief_open" : "nervous", at(t, T_ALL) ? { wave: 0.9 } : {}, WATER_Y - 1.2 + 3.8, false);
    }
    for (let k = 0; k < 6; k++) splash(out, t, 55.0, SHIP[0] - 22 + k * 8, WATER_Y + 1.2, SHIP[2] - 12 + (k % 2) * 6, 5, k, 1.1);
    const tx = tugX(t);
    for (let ts = Math.floor((t - 2.4) / 0.4) * 0.4; ts <= t; ts += 0.4) { const a = t - ts; if (a >= 0 && a < 2.4) { const u = q(a / 2.4, 12); card(out, `smoke${u}`, 300, 300, (p) => drawSmoke(p, u), tx + a * 0.8, WATER_Y + 5.4 + a * 1.4, SHIP[2] - 14.2, 1.6 + a, 1.6 + a, true); } }
    burst(out, t, T_TUGS - 0.05, tx, WATER_Y + 7, SHIP[2] - 14, 4);
    burst(out, t, T_SAVED - 0.05, SHIP[0], WATER_Y + 10, SHIP[2], 9, "#ffe2b0");
    return;
  }
  // id 16 (end, golden): morning on the beach, the empty carriage, horses resting; a girl pats a horse by the wheel
  GOLD = true;
  const [gx, , gz] = GIRL_AT;
  team(cam, out, t, 0, 1, 1, "sheepish", false, () => 0, 1.2, [gx - 1.5 - 9.6, 0, gz]);
  front(cam, t, out, I_GIRL, GIRL, "girl", gx, gz, at(t, T_ROAD2) ? "laugh" : "smile", t >= F_JACK_END / FPS ? { wave: 0.7 } : {});
  for (let k = 0; k < 6; k++) front(cam, t, out, 40 + k, FOLK[k], `f${k}`, LAUNCH[0] + 3 + k * 1.2, LAUNCH[2] - 2 + (k % 3) * 1.4, k % 2 ? "smile_closed" : "smile", k % 3 === 0 ? { mode: "sit" } : {});
  burst(out, t, T_ROAD2 - 0.05, gx + 0.3, 2.0, gz, 1.0, "#ffe2b0");
  void T_WAVES; void clamp01; void f;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  GOLD = SHOTS[id - 1].light === "golden";
  scene(id, t, cam, out);
  return out;
};
