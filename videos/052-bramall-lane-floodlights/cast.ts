// The cast and hand-drawn effects of "The Last Minutes Before the First Football Match Under Electric Lights": the Reds
// and the Blues (red or blue jerseys and caps, white knickerbockers), John Tasker (dark coat, top hat, moustache), the
// stoker at the west engine, the gateman at his booth, the people queueing and the men climbing the west wall, the
// ladies and gentlemen on the pavilion benches, the crowd on the terrace. Far crowds are drawn as strips of heads and
// shoulders (one card per stretch of a row: looking ahead, staring up at the lamps, or cheering). The drawn things:
// steam engine smoke, a sixpence, Tasker's bubble of candles, umbrellas, bursts, dizzy stars. Cards that arrive
// mid-shot grow in (never pop), or arrive on a cut, or come up from behind a wall.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, townsfolk, fxBurst, fxPuff, fxStars, shade } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import { rng } from "../../src/engine/paint";
import {
  SHOTS, FPS, smooth, clamp01, terY, pavY, PAV_Z0, PAV_Z1, TER_Z0, WALL_X, WALL_H, GATE_Z0, GATE_Z1, BOOTH, ENGINES, TASKER_AT, STOKER_AT, GATEMAN_AT,
  TOWERS, LAMP_Y, ballAt, climbU, F_LAMP_UP,
  T_LAMPS, T_STARE, T_REDS, T_BLUES, T_ELECTRIC, T_TOWERS, T_LAMP, T_STEAM, T_PUFFS, T_TWELVE, T_SIXPENCE, T_CLIMB, T_WALLS, T_TASKER, T_EIGHT,
  T_CANDLES, T_SHINE, T_MOON, T_ZERO, T_BLAZE, T_WHITE, T_DAZZLED, T_STRANGE, T_BLUNDERS, T_UMBRELLAS, T_SUN, T_STARES, T_LIGHTS, T_FORGETS,
  T_DAYLIGHT, T_LIGHTS2, T_NOBODY, T_SECONDS,
} from "./story";

const player = (red: boolean, v: number): Outfit => ({
  jacket: red ? ["#b8463c", "#a83e36"][v % 2] : ["#3f6fb5", "#36629f"][v % 2], pants: "#e4ddcc", boots: "#2a2420", hat: "cap", cap: red ? "#9a3a32" : "#2f5590",
  skin: SKINS[(v + (red ? 0 : 2)) % 4], moustache: v % 3 === 1 ? ["#4a3426", "#6a4a2e"][v % 2] : undefined,
});
const REDS = [0, 1, 2, 3, 4, 5].map((v) => player(true, v));
const BLUES = [0, 1, 2, 3, 4, 5].map((v) => player(false, v));
const TASKER: Outfit = { jacket: "#34303c", pants: "#2e3040", boots: "#1e1a18", hat: "tophat", skin: SKINS[0], moustache: "#5a3b2a", beard: "#5a3b2a", buttons: "#b8913e" };
const STOKER: Outfit = { jacket: "#5a4a3a", pants: "#3a3a40", boots: "#2a2420", hat: "cap", cap: "#2a2a30", skin: SKINS[1], build: "stout" };
const GATEMAN: Outfit = { jacket: "#4a5a7a", pants: "#2e3448", boots: "#2a2420", hat: "cap", cap: "#2e3448", skin: SKINS[2], moustache: "#8a8078", buttons: "#e8c45a" };
const MEN: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => ({
  jacket: ["#3f4f6e", "#6a3a3a", "#4a5a3a", "#5a4a3a", "#2f3a4a", "#7a5a3a"][v], pants: ["#3a3a40", "#2e3448", "#4a4a52"][v % 3], boots: "#2a2420",
  hat: v % 3 === 2 ? "tophat" : "cap", cap: ["#2a2a30", "#4a3a2a", "#3a4a3a"][v % 3], skin: SKINS[v % 4], moustache: v % 2 ? "#4a3426" : undefined,
}));
const LADIES: Outfit[] = [0, 1, 2, 3, 4].map((v) => ({ ...townsfolk(2 * v + 1), dress: ["#8a4a52", "#5a6a8a", "#7a6a4a", "#4a6a5a", "#6a4a6a"][v] }));
const GENTS: Outfit[] = [0, 2, 4].map((v) => townsfolk(v));
const KID: Outfit = { jacket: "#3f8f6a", pants: "#3b5b9a", boots: "#2a2420", hat: "cap", cap: "#e2453c", skin: SKINS[2], build: "kid" };
const I_TASKER = 1, I_STOKER = 2, I_GATE = 3, I_KID = 4;

// ---------------- drawings ----------------
const COATS = ["#3f4f6e", "#6a3a3a", "#4a5a3a", "#5a4a6a", "#2f3a4a", "#7a5a3a", "#3a5a5a", "#6a6a72", "#8a4a52", "#5a6a8a"];
const HATS = ["#2a2a30", "#4a3a2a", "#3a4a3a", "#1e1e24"];
/** a stretch of crowd (1024 x 256): n people, heads and shoulders, caps, top hats and bonnets. mode 0 looking ahead,
 *  1 staring up (eyes high, round mouths), 2 cheering (arms up). k darkens everything for the evening */
const drawCrowd = (p: Pen, seed: number, mode: number, n: number, k: number) => {
  const r = rng(seed), W = 1024, H = 256, sw = W / n, d = (c: string) => shade(c, k);
  const ppl: { x: number; hy: number; coat: string; skin: string; hat: number; hc: string }[] = [];
  for (let i = 0; i < n; i++) ppl.push({ x: (i + 0.5) * sw + (r() - 0.5) * sw * 0.3, hy: 62 + r() * 26, coat: COATS[Math.floor(r() * COATS.length)], skin: SKINS[Math.floor(r() * 4)], hat: Math.floor(r() * 4), hc: HATS[Math.floor(r() * 4)] });
  const hw = sw * 0.27;
  for (const o of ppl) {
    const { x, hy } = o, sh = hy + hw * 1.25;
    if (mode === 2) for (const s of [-1, 1]) { p.stroke([[x + s * hw * 1.2, sh + 14], [x + s * hw * 1.9, hy - hw * 0.6], [x + s * hw * 1.7, hy - hw * 1.5]], 12, d(o.coat)); p.dot(x + s * hw * 1.7, hy - hw * 1.6, 8, d(o.skin)); }
    p.poly([[x - hw * 1.6, H + 8], [x - hw * 1.45, sh + 6], [x - hw * 0.6, sh - 4], [x + hw * 0.6, sh - 4], [x + hw * 1.45, sh + 6], [x + hw * 1.6, H + 8]], d(o.coat), 6);
    if (o.hat === 3) p.ell(x, hy - hw * 0.2, hw * 1.25, hw * 1.25, d(o.coat), 5); // the bonnet behind the face
    p.ell(x, hy, hw, hw * 1.1, d(o.skin), 6);
    const ey = mode === 1 ? hy - hw * 0.45 : hy - hw * 0.1;
    p.dot(x - hw * 0.35, ey, 4.5, INK); p.dot(x + hw * 0.35, ey, 4.5, INK);
    if (mode === 1) p.ell(x, hy + hw * 0.45, hw * 0.16, hw * 0.2, "#3a1a22", 3);
    else if (mode === 2) p.ell(x, hy + hw * 0.4, hw * 0.3, hw * 0.22, "#3a1a22", 3);
    else p.stroke([[x - hw * 0.25, hy + hw * 0.45], [x + hw * 0.25, hy + hw * 0.45]], 4, INK);
    if (o.hat === 0) p.poly([[x - hw * 1.05, hy - hw * 0.45], [x - hw * 0.9, hy - hw * 1.05], [x + hw * 0.9, hy - hw * 1.05], [x + hw * 1.3, hy - hw * 0.45]], d(o.hc), 5);
    else if (o.hat === 1) { p.poly([[x - hw * 0.75, hy - hw * 0.75], [x - hw * 0.7, hy - hw * 2.1], [x + hw * 0.7, hy - hw * 2.1], [x + hw * 0.75, hy - hw * 0.75]], d(HATS[3]), 5); p.poly([[x - hw * 1.15, hy - hw * 0.62], [x + hw * 1.15, hy - hw * 0.62], [x + hw * 1.15, hy - hw * 0.84], [x - hw * 1.15, hy - hw * 0.84]], d(HATS[3]), 4); }
    else if (o.hat === 2) p.poly([[x - hw * 1.1, hy - hw * 0.4], [x - hw * 0.8, hy - hw * 1.2], [x + hw * 0.8, hy - hw * 1.2], [x + hw * 1.1, hy - hw * 0.4]], d(o.hc), 5);
    else p.poly([[x - hw * 1.2, hy - hw * 0.2], [x - hw * 0.9, hy - hw * 1.3], [x + hw * 0.9, hy - hw * 1.3], [x + hw * 1.2, hy - hw * 0.2], [x, hy - hw * 0.8]], d(o.coat), 5);
  }
};
/** a black umbrella (320 x 220), canopy and handle top */
const drawUmb = (p: Pen, col: string) => {
  const cx = 160, cy = 150, R = 150, pts: [number, number][] = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; pts.push([cx + R * Math.cos(a), cy + R * 0.62 * Math.sin(a)]); }
  for (let i = 8; i >= 0; i--) { const x = cx - R + (i / 8) * 2 * R; pts.push([x, cy + 12 * Math.abs(Math.sin((i / 8) * Math.PI * 4))]); }
  p.poly(pts, col, 7);
  p.line([[cx, cy - R * 0.62 - 12], [cx, 216]], "#4a3a2a", 8, false);
};
/** a sixpence (160 x 160): a small silver coin with a rim */
const drawCoin = (p: Pen) => { p.ell(80, 80, 62, 62, "#d8dce4", 7); p.ell(80, 80, 44, 44, "#c4c8d2", 3); p.dot(80, 80, 10, "#a8acb6"); };
/** Tasker's promise (420 x 320): a cloud bubble full of lit candles, grown by n (0..1 candles shown) */
const drawCandles = (p: Pen, n: number) => {
  for (const [x, y, r] of [[120, 170, 100], [220, 140, 110], [310, 175, 95], [210, 220, 100]] as const) p.ell(x, y, r, r * 0.78, "#f4efe4", 6);
  p.ell(210, 175, 180, 105, "#f4efe4", 0);
  const m = Math.round(9 * n);
  for (let i = 0; i < m; i++) {
    const x = 90 + (i % 5) * 58 + (i >= 5 ? 29 : 0), y = i >= 5 ? 220 : 165;
    p.poly([[x - 10, y + 40], [x - 10, y], [x + 10, y], [x + 10, y + 40]], "#efe2c0", 4);
    p.ell(x, y - 16, 9, 15, "#ffcf5a", 3);
    p.ell(x, y - 12, 4, 7, "#fff6d0", 0);
  }
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
let DUSK = false;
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
/** engine smoke: a puff every 0.32 s from the chimney top, rising and drifting east */
const smoke = (out: Stage, t: number, x: number, y: number, z: number, s = 1) => {
  for (let ts = Math.floor((t - 2.2) / 0.32) * 0.32; ts <= t; ts += 0.32) {
    const a = t - ts;
    if (a < 0 || a >= 2.2) continue;
    const u = q(a / 2.2, 15), k = smooth(a / 0.25) * (1 - smooth((a - 1.5) / 0.7));
    card(out, `smk${u}`, 300, 300, (pn) => fxPuff(pn, u * 0.6), x + a * 0.9, y + a * 1.3, z, s * (0.8 + a) * k, s * (0.8 + a) * k, true);
  }
};
const stars = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number) => {
  if (t < t0 - 0.07) return;
  const u = q(((t - t0) * 1.4) % 1, 12), g = grow(t, t0, 0.3);
  card(out, `stars${u}`, 400, 200, (pn) => fxStars(pn, u), x, y, z, s * g, s * 0.5 * g, true);
};

// ---------------- the crowds ----------------
/** strips of crowd on the terrace rows and the pavilion benches and standing behind the goals */
const crowds = (out: Stage, mode: number | ((x: number, z: number) => number), opts: { pav?: boolean; ends?: boolean; near?: (x: number, z: number) => boolean } = {}) => {
  const k = DUSK ? 0.62 : 1, md = (x: number, z: number) => (typeof mode === "number" ? mode : mode(x, z));
  for (const [ri, z] of [37.6, 40.6, 43.6, 46.6, 49.2].entries()) for (let x = -56; x <= 56.1; x += 12) {
    if (opts.near?.(x, z)) continue;
    const m = md(x, z), sd = 11 + ri * 7 + Math.round(x / 12) * 3, n = 9;
    card(out, `crowd${sd % 12}|${m}|${k}`, 1024, 256, (pn) => drawCrowd(pn, sd % 12, m, n, k), x + (ri % 2) * 3, terY(z) + 1.0, z, 12.4, 3.1);
  }
  if (opts.pav !== false) for (let i = 0; i < 5; i++) {
    const z1 = PAV_Z0 - ((PAV_Z0 - PAV_Z1) * (i + 1)) / 5, z = z1 + 0.55, y = pavY(z1) + 0.95;
    for (let x = -16.5; x <= 16.6; x += 11) {
      if (opts.near?.(x, z)) continue;
      const m = md(x, z), sd = 40 + i * 5 + Math.round(x / 11);
      card(out, `crowd${sd % 12}|${m}|${k}`, 1024, 256, (pn) => drawCrowd(pn, sd % 12, m, 8, k), x, y, z, 11.2, 2.8);
    }
  }
  if (opts.ends !== false) for (const s of [-1, 1]) for (const zc of [-24, -14, 14, 24]) {
    const x = s * 54.5;
    if (opts.near?.(x, zc)) continue;
    const m = md(x, zc), sd = 70 + zc + s * 3;
    card(out, `crowd${((sd % 12) + 12) % 12}|${m}|${k}`, 1024, 256, (pn) => drawCrowd(pn, ((sd % 12) + 12) % 12, m, 8, k), x, 1.0, zc, 9.5, 2.4);
  }
};
/** the players spread over the pitch in their starting places (Reds west, Blues east) */
const SPOTS: [number, number][] = [[-3, 0], [-10, -9], [-10, 9], [-20, -15], [-20, 0], [-20, 15]];
const teams = (cam: CamInfo, t: number, out: Stage, expr: (k: number, red: boolean) => Expr, extra: (k: number) => FrontOpts = () => ({})) => {
  SPOTS.forEach(([x, z], k) => {
    front(cam, t, out, 10 + k, REDS[k], `r${k}`, x, z, expr(k, true), extra(k));
    front(cam, t, out, 20 + k, BLUES[k], `b${k}`, -x + (k ? 0 : 0.5), -z + 1, expr(k, false), extra(k + 6));
  });
};
const lampBursts = (out: Stage, t: number, t0: number, s: number) => TOWERS.forEach(([x, , z], i) => burst(out, t, t0 + i * 0.06, x * 0.98, LAMP_Y, z * 0.98, s, "#fff8d8"));

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  if (id === 1) { // hook: the lit ground, every face on the terrace turned up to the lamps, the players small on the grass
    crowds(out, at(t, T_STARE) ? 1 : 0);
    teams(cam, t, out, () => "neutral");
    lampBursts(out, t, T_LAMPS - 0.05, 7);
    return;
  }
  if (id === 2) { // the Reds and the Blues lined up either side of the ball; on "electric light" they look up
    crowds(out, 0, { pav: false });
    for (let k = 0; k < 5; k++) {
      const z = 0.6 + k * 1.6, look = at(t, T_ELECTRIC) ? "nervous" : undefined;
      front(cam, t, out, 10 + k, REDS[k], `r${k}`, -0.75 - k * 0.3, z, (look ?? (at(t, T_REDS) ? (k % 2 ? "grin" : "laugh") : "smile")) as Expr, at(t, T_REDS) && !at(t, T_ELECTRIC) && k === 0 ? { wave: 0.8 } : { look: 0.4 });
      front(cam, t, out, 20 + k, BLUES[k], `b${k}`, 0.75 + k * 0.3, z, (look ?? (at(t, T_BLUES) ? (k % 2 ? "grin" : "laugh") : "smile")) as Expr, at(t, T_BLUES) && !at(t, T_ELECTRIC) && k === 0 ? { wave: 0.8 } : { look: -0.4 });
    }
    burst(out, t, T_REDS - 0.05, -2.6, 2.6, 1.2, 1.4, "#ffd0c8");
    burst(out, t, T_BLUES - 0.05, 2.6, 2.6, 1.2, 1.4, "#d0e0ff");
    burst(out, t, T_ELECTRIC - 0.05, 0, 3.0, 2.5, 1.8);
    return;
  }
  if (id === 3) { // under the dark lamp: two workmen and a boy look up the tower; the boy points
    const [x, , z] = TOWERS[0];
    front(cam, t, out, I_KID, KID, "kid", x + 2.5, z + 3.0, at(t, T_LAMP) ? "laugh" : "grin", { wave: 0.95 });
    front(cam, t, out, 30, MEN[0], "m0", x + 0.6, z + 2.6, at(t, T_TOWERS) ? "nervous" : "neutral", { look: -0.6 });
    front(cam, t, out, 31, MEN[3], "m3", x + 3.4, z + 0.4, "stern", { look: -0.8 });
    crowds(out, 0, { ends: false });
    burst(out, t, T_LAMP - 0.05, x, LAMP_Y + 0.2, z, 3.2, "#e0f0ff");
    void T_TOWERS;
    return;
  }
  if (id === 4) { // the west engine: the stoker shovels coal, smoke puffs from the chimney
    const [ex, , ez] = ENGINES[0];
    smoke(out, t, ex + 1.25, 5.1, ez, 1.1);
    const dig = q((Math.sin(t * 6) + 1) / 2, 6);
    front(cam, t, out, I_STOKER, STOKER, "stoker", STOKER_AT[0], STOKER_AT[2], at(t, T_PUFFS) ? "grin" : "stern", { prop: ["hammer", dig] });
    front(cam, t, out, I_KID, KID, "kid", STOKER_AT[0] - 1.8, STOKER_AT[2] - 0.6, at(t, T_STEAM) ? "laugh" : "grin", { look: -0.6 });
    burst(out, t, T_PUFFS - 0.05, ex + 1.25, 6.0, ez, 2.0, "#e8e8e8");
    void T_STEAM;
    return;
  }
  if (id === 5 || id === 6) { // the west wall: the queue pays at the gate (5); men climb over the wall (6)
    const gz = (GATE_Z0 + GATE_Z1) / 2;
    front(cam, t, out, I_GATE, GATEMAN, "gate", GATEMAN_AT[0], GATEMAN_AT[2], id === 5 && at(t, T_SIXPENCE) ? "grin" : "neutral", id === 5 && at(t, T_SIXPENCE) ? { wave: 0.5 } : {});
    for (let k = 0; k < 6; k++) { // the queue: in through the gate, past the counter and on to the terrace
      const u = (t * 0.32 + k / 6) % 1, x = WALL_X + 0.6 + u * 9, z = gz + 0.5 + 3.6 * smooth(u * 2.2);
      walker(cam, t, out, 40 + k, k % 2 ? MEN[k] : LADIES[k % 5], `q${k}`, x, 0, z, 1, 0.4, 1.0, k % 3 ? "smile" : "grin");
    }
    if (id === 5) {
      const g = grow(t, T_SIXPENCE - 0.25, 0.3) * (1 - smooth((t - T_SIXPENCE - 0.9) / 0.3));
      card(out, "coin", 160, 160, drawCoin, BOOTH[0] - 0.1, 1.45, BOOTH[2] + 1.3, 0.34 * g, 0.34 * g);
      burst(out, t, T_SIXPENCE - 0.05, BOOTH[0], 1.9, BOOTH[2] + 1.3, 1.2, "#e8ecf4");
      burst(out, t, T_TWELVE - 0.05, WALL_X + 5, 3.0, gz + 3, 2.4);
    }
    for (let k = 0; k < 7; k++) { // climbers: up from outside, a moment astride the coping, down inside and away
      const u = climbU(k, t), z = 31.0 + k * 1.35;
      let x = WALL_X - 0.9, y = -1.6 + (WALL_H + 1.4) * smooth(u / 0.4), mode: "stand" | "sit" = "stand";
      if (u >= 0.4 && u < 0.6) { x = WALL_X - 0.3; y = WALL_H + 0.1; mode = "sit"; }
      else if (u >= 0.6) { const v = smooth((u - 0.6) / 0.22); x = WALL_X + 0.6 + 2.2 * smooth((u - 0.82) / 0.18); y = (WALL_H + 0.1) * (1 - v); }
      out.places.push(person(cam, who(50 + k, MEN[(k + 2) % 6], `c${k % 6}`), x, y, z, { side: false, mirror: false },
        { mode, expr: u >= 0.6 ? "laugh" : u >= 0.4 ? "grin" : "stern", blink: lidAt(t, 50 + k), wave: u < 0.4 ? 0.9 : undefined }, {}, 1));
      if (u >= 0.8) blob(out, x, 0, z, 1);
    }
    if (id === 6) { burst(out, t, T_CLIMB - 0.05, WALL_X, WALL_H + 1.6, 35, 2.2); burst(out, t, T_WALLS - 0.05, WALL_X, WALL_H + 1.2, 38, 1.6); }
    return;
  }
  if (id === 7) { // John Tasker by the east dynamo, hand on the switch; his bubble of candles fills up
    const [tx, , tz] = TASKER_AT;
    front(cam, t, out, I_TASKER, TASKER, "tasker", tx, tz, at(t, T_CANDLES) ? "grin" : at(t, T_TASKER) ? "smile" : "stern", { wave: at(t, T_SHINE) ? 0.8 : 0.3, look: 0.3 });
    front(cam, t, out, 32, MEN[1], "m1", tx + 1.6, tz + 2.2, at(t, T_EIGHT) ? "shock" : "neutral", { look: -0.5 });
    const g = grow(t, T_SHINE - 0.3, 0.4), n = clamp01((t - (T_EIGHT - 0.2)) / 0.8);
    const bx = tx + cam.right.x * 0.55, bz = tz + cam.right.z * 0.55;
    card(out, `cand${q(n, 9)}`, 420, 320, (pn) => drawCandles(pn, q(n, 9)), bx, 2.58 + 0.06 * g, bz, 1.0 * g, 0.76 * g, true);
    burst(out, t, T_CANDLES - 0.05, bx, 2.6, bz, 1.3);
    const [ex, , ez] = ENGINES[1];
    smoke(out, t, ex - 1.25, 5.1, ez, 1.1);
    return;
  }
  if (id === 8 || id === 9) { // across the whole pitch: in the moonlight, waiting (8); the lamps blaze on "zero" (9)
    const lit = id === 9 && at(t, T_ZERO);
    crowds(out, lit ? 1 : 0);
    teams(cam, t, out, (k) => (lit ? (at(t, T_WHITE) ? (k % 2 ? "dazed" : "shock") : "shock") : "nervous"));
    if (id === 8) burst(out, t, T_MOON - 0.05, -2, 12, 30, 5, "#e0e8ff");
    if (id === 9) { lampBursts(out, t, T_ZERO + 0.02, 9); burst(out, t, T_BLAZE - 0.05, 0, 6, 8, 12, "#fff8d8"); }
    void T_SECONDS;
    return;
  }
  if (id === 10) { // dazzled: hands up against the glare; a Blue swings at the ball, misses and goes down
    const down = at(t, T_BLUNDERS);
    front(cam, t, out, 20, BLUES[0], "b0", 0.9, 0.5, down ? "dazed" : at(t, T_STRANGE) ? "stern" : "dazed", down ? { mode: "fall" } : { wave: 0.9 });
    front(cam, t, out, 10, REDS[0], "r0", -1.5, 1.6, at(t, T_DAZZLED) ? "dazed" : "nervous", { wave: 0.95 });
    front(cam, t, out, 11, REDS[1], "r1", 2.6, 3.2, at(t, T_BLUNDERS) ? "laugh" : "dazed", { wave: 0.85 });
    front(cam, t, out, 21, BLUES[1], "b1", -3.4, 4.6, "dazed", { wave: 0.9 });
    stars(out, t, T_BLUNDERS + 0.1, 0.9, 1.3, 0.5, 1.1);
    burst(out, t, T_BLUNDERS - 0.05, 0.9, 0.9, 0.6, 1.6);
    crowds(out, 1, { pav: false });
    return;
  }
  if (id === 11) { // the pavilion: ladies put up umbrellas against the glare as if it were the midday sun
    crowds(out, 1, { near: (x, z) => z < -30 && Math.abs(x - 2.5) < 14 });
    for (let i = 0; i < 4; i++) {
      const z1 = PAV_Z0 - ((PAV_Z0 - PAV_Z1) * (i + 1)) / 5, z = z1 + 0.55, y = pavY(z1) + 0.45;
      for (let k = 0; k < 6; k++) {
        const x = -4.5 + k * 2.0 + (i % 2) * 1.0, lady = (k + i) % 3 !== 2, o = lady ? LADIES[(k + i) % 5] : GENTS[(k + i) % 3], j = 60 + i * 6 + k;
        const up = lady ? grow(t, T_UMBRELLAS - 0.2 + ((k * 3 + i) % 5) * 0.14, 0.3) : 0;
        out.places.push(person(cam, who(j, o, `p${(k + i) % 8}`), x, y, z, { side: false, mirror: false },
          { mode: "sit", expr: up > 0.5 ? (k % 2 ? "smile_closed" : "relief") : "dazed", blink: lidAt(t, j), wave: up > 0 ? 0.6 * up : undefined }, {}, 1));
        if (up > 0) card(out, `umb${k % 2}`, 320, 220, (pn) => drawUmb(pn, k % 2 ? "#2a2a30" : "#5a3a4a"), x + 0.15, y + 1.35 + 0.25 * up, z + 0.05, 1.25 * up, 0.86 * up);
      }
    }
    burst(out, t, T_UMBRELLAS - 0.05, 2.5, 4.6, PAV_Z0 - 2, 2.6);
    burst(out, t, T_SUN - 0.05, 2.5, 5.4, PAV_Z0 - 4, 2.2, "#fff8d8");
    return;
  }
  if (id === 12) { // the terrace: every face up at the lamps; the ball rolls by and a Blue chases it, unwatched
    crowds(out, 1, { near: (x, z) => z < 41 && Math.abs(x - 1.5) < 13 });
    for (let k = 0; k < 7; k++) {
      const x = -5 + k * 1.7, z = TER_Z0 + 1.2 + (k % 2) * 1.3, j = 70 + k;
      front(cam, t, out, j, k % 3 === 1 ? LADIES[k % 5] : MEN[k % 6], `t${k}`, x, z, k % 2 ? "relief_open" : "shock", { look: (k % 3 - 1) * 0.3 }, terY(z));
    }
    const b = ballAt(12, t);
    if (b) walker(cam, t, out, 21, BLUES[1], "b1", b[0] - 1.8, 0, b[2] - 0.6, 1, 0, 1.6, at(t, T_STARES) ? "pained" : "grin");
    burst(out, t, T_STARES - 0.05, 1.5, 5.4, 40, 2.4, "#fff8d8");
    burst(out, t, T_LIGHTS - 0.05, -3, 5.0, 39, 2.0, "#fff8d8");
    void T_FORGETS;
    return;
  }
  if (id === 13) { // the daylight years: an ordinary match, no towers, the crowd watching the play
    crowds(out, 0);
    const b = ballAt(13, t)!;
    for (let k = 0; k < 6; k++) {
      const a = k * 1.05 + t * 0.4, rr = 3 + (k % 3) * 2.5;
      walker(cam, t, out, 10 + k, REDS[k], `r${k}`, b[0] - 3 + Math.cos(a) * rr, 0, b[2] + Math.sin(a) * rr, -Math.sin(a), Math.cos(a), 1.4, "grin");
      walker(cam, t, out, 20 + k, BLUES[k], `b${k}`, b[0] + 3 + Math.cos(a + 2) * rr, 0, b[2] + Math.sin(a + 2) * rr, -Math.sin(a + 2), Math.cos(a + 2), 1.4, "stern");
    }
    burst(out, t, T_DAYLIGHT - 0.05, 10, 8, -4, 8, "#fffbe0");
    return;
  }
  // id 14 (end, lit): the terrace by the north-east tower cheers a goal, every eye on the game; the camera rises to
  // the blazing lamp that nobody looks at
  const cheer = at(t, T_LIGHTS2);
  crowds(out, cheer ? 2 : 0, { near: (x, z) => x > 36 && z < 44 });
  for (let k = 0; k < 8; k++) {
    const x = 41 + k * 1.3, z = TER_Z0 + 1.0 + (k % 3) * 1.5, j = 80 + k;
    front(cam, t, out, j, k % 3 === 1 ? LADIES[k % 5] : MEN[(k + 1) % 6], `e${k}`, x, z, cheer ? (k % 2 ? "laugh" : "grin") : "nervous", cheer ? { wave: 0.95 } : { look: -0.2 }, terY(z));
  }
  front(cam, t, out, I_KID, KID, "kid", 44.2, TER_Z0 + 4.2, cheer ? "laugh" : "grin", cheer ? { wave: 0.9 } : {}, terY(TER_Z0 + 4.2));
  burst(out, t, T_LIGHTS2 - 0.05, 46, 5.2, 40, 3.0);
  burst(out, t, T_NOBODY - 0.05, TOWERS[3][0] * 0.98, LAMP_Y + 0.4, TOWERS[3][2] * 0.98, 4.5, "#fff8d8");
  void F_LAMP_UP; void FPS;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  DUSK = SHOTS[id - 1].sky === "dusk";
  scene(id, t, cam, out);
  return out;
};
