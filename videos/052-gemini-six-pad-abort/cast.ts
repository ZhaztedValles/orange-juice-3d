// The cast and hand-drawn effects of "The Last 60 Seconds Before Gemini 6 Shut Down on the Pad": Wally Schirra (stocky,
// silver suit, white helmet cap) and Tom Stafford (taller, the same suit), the pad crew in white coveralls and hard
// hats, the controllers in white shirts. The drawn things: the engine fire (a flickering flame under each bell), the
// smoke that rolls across the pad, the yellow-and-black ejection D-ring, the red dust cover, the harmonica, the little
// bells, music notes, bursts. Cards that arrive mid-shot grow in (never pop), or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, fxBurst, fxNote } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  SHOTS, STAND_Y, PLUG_ROCKET, B, C, SEAT_X, SEAT_Y, ORBIT, WALK_Z, walkX, CREW_AT, COVER_AT, END_AT, F_END_CU, FPS,
  smooth, fireAt, smokeAt, riseAt,
  T_ROARED, T_STOPPED, T_WALLY, T_SEVEN, T_ORBIT, T_SURE, T_DAY, T_SIXTY, T_TEAM, T_TEN, T_HAND, T_RING, T_ZERO, T_LIT, T_FIRE,
  T_SILENT, T_FELL, T_STARTED, T_LIFTED, T_RULES, T_PULL, T_BLOWS, T_FELT, T_MOVEMENT, T_KEPT, T_STILL, T_STAFF2, T_OXYGEN, T_FIRE2,
  T_FOUND, T_COVER, T_FACTORY, T_FLEW, T_FOOT, T_JINGLE, T_HARMONICA, T_MUSIC, T_SPACE, T_SAVED, T_PILOT, T_TOO,
} from "./story";
import { BCLOCK, CCLOCK } from "./town";

const SCHIRRA: Outfit = { jacket: "#d4d8de", pants: "#d4d8de", boots: "#3a3a42", hat: "cap", cap: "#eef0f4", skin: SKINS[1], buttons: "#3f6fb5", build: "stout" };
const STAFFORD: Outfit = { jacket: "#d4d8de", pants: "#d4d8de", boots: "#3a3a42", hat: "cap", cap: "#eef0f4", skin: SKINS[0], buttons: "#c9483c" };
const PADCREW: Outfit[] = [0, 1, 2, 3].map((v) => ({
  jacket: "#ecebe4", pants: "#ecebe4", boots: "#2a2420", hat: "cap", cap: ["#e8c45a", "#f2f2ee", "#e8c45a", "#f2f2ee"][v], skin: SKINS[(v + 2) % 4],
  moustache: v === 1 ? "#4a3426" : undefined, belt: "#5a5a60",
}));
const CONTROL: Outfit[] = [0, 1, 2, 3].map((v) => ({
  jacket: ["#f2f0ea", "#e6ecf4", "#f2f0ea", "#ecebe4"][v], pants: "#2e3448", boots: "#1e1a18", hat: "hair", hair: ["#2a2020", "#5a3b2a", "#8a6a4a", "#3a2a22"][v],
  skin: SKINS[v % 4], buttons: "#2e3448", moustache: v === 2 ? "#5a3b2a" : undefined,
}));
const I_SCHIRRA = 1, I_STAFFORD = 2;

// ---------------- drawings ----------------
/** engine fire under a bell on a 300 x 600 canvas, pointing down; `u` flickers the shape */
const drawFlame = (p: Pen, u: number) => {
  const w = 1 + 0.12 * Math.sin(u * 17), l = 1 + 0.1 * Math.sin(u * 11 + 1);
  const tongue = (k: number, col: string) => p.poly([[150 - 110 * k * w, 20], [150 + 110 * k * w, 20], [150 + 60 * k * w, 300 * k * l], [150 + 10 * Math.sin(u * 9), 580 * k * l], [150 - 60 * k * w, 300 * k * l]], col, k > 0.9 ? 6 : 0);
  tongue(1, "#ff8a2a");
  tongue(0.72, "#ffc44a");
  tongue(0.45, "#fff3c0");
};
/** the ejection D-ring between the knees (200 x 160): a yellow loop with black stripes */
const drawRing = (p: Pen) => {
  p.ell(100, 70, 78, 56, "#f2c832", 10, 0, 360);
  p.ell(100, 70, 46, 28, "#3a3e46", 6);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.stroke([[100 + 50 * Math.cos(a), 70 + 32 * Math.sin(a)], [100 + 74 * Math.cos(a), 70 + 52 * Math.sin(a)]], 9, INK); }
  p.poly([[86, 120], [114, 120], [110, 156], [90, 156]], "#3a3e46", 6);
};
/** the plastic dust cover (220 x 220): a red cap seen from the side, a pull tab */
const drawCover = (p: Pen) => {
  p.ell(110, 120, 86, 60, "#d8342e", 8);
  p.ell(110, 104, 62, 30, "#f0584a", 0);
  p.poly([[176, 140], [214, 182], [196, 200], [160, 156]], "#d8342e", 6);
};
/** the harmonica (300 x 110): a silver bar with a row of holes */
const drawHarmonica = (p: Pen) => {
  p.poly([[10, 20], [290, 20], [290, 90], [10, 90]], "#d8dce2", 7);
  p.poly([[10, 20], [290, 20], [290, 36], [10, 36]], "#f4f6f8", 0);
  for (let i = 0; i < 8; i++) p.poly([[28 + i * 33, 48], [46 + i * 33, 48], [46 + i * 33, 72], [28 + i * 33, 72]], "#2a2a30", 0);
};
/** the little bells on a strap (240 x 200), swinging by `s` */
const drawBells = (p: Pen, s: number) => {
  p.stroke([[20, 40], [220, 40]], 10, "#c9483c");
  for (let i = 0; i < 3; i++) {
    const x = 55 + i * 65, a = s * (i % 2 ? -1 : 1) * 0.35;
    p.rot = [a, x, 44];
    p.poly([[x - 26, 120], [x - 18, 66], [x, 50], [x + 18, 66], [x + 26, 120]], "#e8c45a", 7);
    p.dot(x, 128, 9, INK);
    p.rot = null;
  }
};

/** a billow of exhaust smoke (600 x 360): pale grey-white puffs with a darker underside, inked */
const drawSmoke = (p: Pen, seed: number) => {
  const bl: [number, number, number][] = [[140, 230, 95], [250, 170, 120], [370, 180, 110], [470, 235, 90], [300, 250, 120]];
  const j = (seed * 41) % 30 - 15;
  for (const [x, y, r] of bl) p.ell(x + j, y, r, r * 0.78, "#cfc9c2", 6);
  for (const [x, y, r] of bl) p.ell(x + j - 8, y - 14, r * 0.84, r * 0.62, "#f1eee8", 0);
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = 0, shadow = true, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  if (shadow) blob(out, x, y, z, scale);
};
const sit = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, p: [number, number, number], expr: Expr, extra: FrontOpts = {}) => {
  out.places.push(person(cam, who(i, o, okey), p[0], p[1], p[2], { side: false, mirror: false }, { mode: "sit", expr, blink: lidAt(t, i), ...extra }, {}, 1));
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

// ---------------- fire and smoke on the pad ----------------
/** the fire under both bells (scaled by k), lifted with the rocket by `lift` */
const fire = (out: Stage, t: number, k: number, lift = 0, long = 1) => {
  if (k <= 0.01) return;
  for (const s of [-1, 1]) {
    const u = q((t * 7 + (s > 0 ? 0.37 : 0)) % 1, 10), h = 5.2 * k * long, w = 2.0 * k;
    card(out, `flame${u}`, 300, 600, (p) => drawFlame(p, u), s * 0.72, STAND_Y - 1.7 + lift - h / 2 + 0.1, 0.4, w, h, true);
  }
};
/** smoke clouds rolling out across the pad from under the stand, started at t0, `n` clouds, thinned by `k` */
const smoke = (out: Stage, t: number, t0: number, k: number, n = 12, zoff = 0, spread = 1) => {
  if (k <= 0.01) return;
  for (let i = 0; i < n; i++) {
    const age = t - t0 - i * 0.11;
    if (age <= 0) continue;
    const side = i % 2 ? 1 : -1, run = 1 - Math.exp(-age * 0.7);
    const x = side * (2.0 + (7 + (i % 4) * 3) * run * spread), z = zoff - 1.2 + ((i % 3) - 1) * 2.2 + 0.8 * run, y = 0.4 + 0.45 * age + (i % 3) * 0.5;
    const s = (3.6 + 5.0 * run + (i % 2) * 1.2) * k * smooth(age / 0.3);
    card(out, `smoke${i % 4}`, 600, 360, (p) => drawSmoke(p, i % 4), x, y + s * 0.2, z, s * 1.6, s * 0.96, true);
  }
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  if (id === 1 || id === 6 || id === 7) { // the pad: fire under the bells, the smoke rolling out, then it dies
    const k = fireAt(id, t);
    fire(out, t, k);
    const t0 = id === 1 ? T_ROARED - 0.05 : 25.0;
    smoke(out, t, t0, smokeAt(id, t), id === 7 ? 10 : 14, id === 7 ? -3.5 : 0, id === 7 ? 0.7 : 1);
    if (id === 1) { burst(out, t, T_ROARED - 0.05, 0, STAND_Y - 1.5, 2, 6); burst(out, t, T_STOPPED - 0.05, 0, 14, 2, 5, "#e0f0ff"); }
    if (id === 6) { burst(out, t, T_LIT - 0.05, 0, STAND_Y - 1.0, 2, 7); void T_ZERO; void T_FIRE; }
    if (id === 7) burst(out, t, T_SILENT - 0.05, 0, STAND_Y + 1.5, 1.5, 3, "#e0f0ff");
    return;
  }
  if (id === 2) { // on the apron: Schirra and Stafford walk to the stand, a crewman waves them in
    const x = walkX(t);
    walker(cam, t, out, I_SCHIRRA, SCHIRRA, "schirra", x, 0, WALK_Z, -1, 0, 1.05, at(t, T_WALLY) ? "grin" : "smile");
    walker(cam, t, out, I_STAFFORD, STAFFORD, "stafford", x + 1.5, 0, WALK_Z - 0.5, -1, 0, 1.05, at(t, T_SEVEN) ? "grin" : "smile");
    front(cam, t, out, 20, PADCREW[0], "p0", 3.2, 6.2, "smile", { wave: 0.7 + 0.3 * Math.sin(t * 6) });
    burst(out, t, T_SEVEN - 0.05, 2.5, 14, 0, 4.5);
    return;
  }
  if (id === 3) { // under the rocket: the pad crew look up at it, proud
    const [cx, , cz] = CREW_AT;
    for (let k = 0; k < 4; k++) front(cam, t, out, 20 + k, PADCREW[k], `p${k}`, cx - 2.4 + k * 1.6, cz + (k % 2) * 0.7, at(t, T_DAY) ? (k % 2 ? "laugh" : "grin") : at(t, T_SURE) ? "grin" : "smile", k === 1 && at(t, T_SURE) ? { wave: 0.8 } : {});
    burst(out, t, T_DAY - 0.05, 0, 10.5, 1.2, 3.5);
    void T_ORBIT;
    return;
  }
  if (id === 4 || id === 10) { // the bunker: the controllers behind the desk, eyes on the window and the clock
    for (let k = 0; k < 4; k++) {
      const [x, , z] = B(-3.3 + k * 2.2, 0, -2.4 - (k % 2) * 0.3);
      const e: Expr = id === 4 ? (at(t, T_TEAM) ? (k % 2 ? "nervous" : "stern") : "neutral") : at(t, T_BLOWS) ? (k % 2 ? "shock" : "pained") : at(t, T_PULL) ? "nervous" : "stern";
      front(cam, t, out, 30 + k, CONTROL[k], `k${k}`, x, z, e, { look: -0.7 }, 0, false);
    }
    if (id === 4) burst(out, t, T_SIXTY - 0.05, BCLOCK[0] + 0.3, BCLOCK[1], BCLOCK[2], 2.2);
    else { burst(out, t, T_BLOWS - 0.05, ...B(-7.6, 2.0, -2.2), 2.6, "#ff9a7a"); void T_RULES; }
    return;
  }
  if (id === 5 || id === 9 || id === 11 || id === 12 || id === 16) { // the capsule
    const ps = C(-SEAT_X, SEAT_Y - 0.12, 0.08), pt = C(SEAT_X, SEAT_Y - 0.12, 0.08);
    let es: Expr = "stern", et: Expr = "stern";
    const ex: FrontOpts = {}, ey: FrontOpts = {};
    if (id === 5) { es = at(t, T_HAND) ? "stern" : "neutral"; et = at(t, T_RING) ? "nervous" : "neutral"; void T_TEN; }
    if (id === 9) { es = at(t, T_STARTED) ? "shock" : "stern"; et = at(t, T_LIFTED) ? "shock" : "stern"; }
    if (id === 11) { es = at(t, T_KEPT) ? "neutral" : at(t, T_FELT) ? "stern" : "nervous"; et = "nervous"; void T_MOVEMENT; }
    if (id === 12) { es = "neutral"; et = at(t, T_FIRE2) ? "shock" : at(t, T_OXYGEN) ? "nervous" : "stern"; void T_STAFF2; }
    if (id === 16) { es = "grin"; et = at(t, T_MUSIC) ? "laugh" : "grin"; ey.wave = 0.35 + 0.15 * Math.sin(t * 9); }
    sit(cam, t, out, I_SCHIRRA, SCHIRRA, "schirra", ps, es, ex);
    sit(cam, t, out, I_STAFFORD, STAFFORD, "stafford", pt, et, ey);
    if (id === 5 || id === 11) { // the D-ring between Schirra's knees, his hand resting on it
      const g = id === 5 ? 0.7 + 0.3 * grow(t, T_HAND, 0.4) : 1;
      card(out, "dring", 200, 160, drawRing, ps[0] + 0.02, ps[1] + 0.42, ps[2] + 0.42, 0.2 * g, 0.16 * g);
      if (id === 5) burst(out, t, T_RING - 0.05, ps[0], ps[1] + 0.5, ps[2] + 0.45, 0.45);
      else burst(out, t, T_STILL - 0.05, ps[0], ps[1] + 0.5, ps[2] + 0.45, 0.4, "#e0f0ff");
    }
    if (id === 9) burst(out, t, T_STARTED - 0.05, CCLOCK[0], CCLOCK[1], CCLOCK[2] + 0.05, 0.35, "#b0ffb8");
    if (id === 12) burst(out, t, T_FIRE2 - 0.05, pt[0] - 0.3, pt[1] + 1.5, pt[2] + 0.1, 0.7, "#ffb070");
    if (id === 16) { // the harmonica at Schirra's mouth, the bells in Stafford's hand, notes floating up
      card(out, "harmonica", 300, 110, drawHarmonica, ps[0], ps[1] + 0.86, ps[2] + 0.3, 0.2, 0.074);
      const sw = q(Math.sin(t * 9), 6);
      card(out, `bells${sw}`, 240, 200, (p) => drawBells(p, sw), pt[0] - 0.02, pt[1] + 0.62, pt[2] + 0.32, 0.22, 0.18);
      for (let k = 0; k < 8; k++) {
        const t0 = T_JINGLE - 0.3 + k * 0.42, a = t - t0;
        if (a < 0 || a > 2.2) continue;
        const kk = smooth(a / 0.25) * (1 - smooth((a - 1.6) / 0.6)), x = ps[0] + 0.15 + 0.12 * Math.sin(a * 3 + k) + (k % 2 ? 0.15 : -0.05), y = ps[1] + 1.0 + 0.4 * a;
        card(out, `note${k % 2}`, 220, 250, (p) => fxNote(p, k % 2, "#1f2a44"), x, y, ps[2] + 0.35, 0.09 * kk, 0.1 * kk);
      }
      burst(out, t, T_SPACE - 0.05, 0, ps[1] + 1.6, ps[2] + 0.3, 0.8);
      void T_HARMONICA;
    }
    return;
  }
  if (id === 8) { // at the rocket's base: thin smoke drifting, the plug drops out of its socket
    smoke(out, t, 26.5, smokeAt(id, t) * 0.6, 8, 0, 0.5);
    burst(out, t, T_FELL - 0.05, PLUG_ROCKET[0] + 0.3, PLUG_ROCKET[1], PLUG_ROCKET[2] + 0.2, 1.0);
    return;
  }
  if (id === 13) { // under the stand: a technician holds up the dust cover; two more stare
    const [x, , z] = COVER_AT, up = grow(t, T_COVER - 0.35, 0.4);
    front(cam, t, out, 20, PADCREW[0], "p0", x, z, at(t, T_FACTORY) ? "grin" : at(t, T_COVER) ? "shock" : "stern", { wave: 0.2 + 0.8 * up });
    front(cam, t, out, 21, PADCREW[1], "p1", x - 1.5, z + 0.5, at(t, T_COVER) ? "shock" : "neutral", { look: 0.6 });
    front(cam, t, out, 22, PADCREW[2], "p2", x + 1.3, z - 0.9, at(t, T_FACTORY) ? "laugh" : at(t, T_COVER) ? "nervous" : "neutral", { look: -0.6 });
    const cx = x + cam.right.x * 0.5, cz = z + cam.right.z * 0.5 + 0.1;
    card(out, "cover", 220, 220, drawCover, cx, 1.35 + 0.75 * up, cz, 0.42, 0.42);
    burst(out, t, T_COVER - 0.05, cx, 2.1, cz, 1.2);
    void T_FOUND;
    return;
  }
  if (id === 14) { // three days later: lift-off
    const lift = riseAt(id, t);
    fire(out, t, 1, lift, 1.6);
    smoke(out, t, 49.6, 1, 16);
    burst(out, t, T_FLEW - 0.05, 0, STAND_Y + lift - 2, 2, 7);
    return;
  }
  if (id === 15) { // orbit: the two capsules nose to nose
    burst(out, t, T_FOOT - 0.05, ORBIT[0], ORBIT[1] + 0.6, ORBIT[2] + 0.4, 0.9, "#e0f0ff");
    return;
  }
  // id 17 (end, golden): evening on the pad: the two astronauts look up at the rocket; then Schirra close
  const [ex, , ez] = END_AT;
  const cu = t * FPS >= F_END_CU;
  front(cam, t, out, I_SCHIRRA, SCHIRRA, "schirra", ex, ez, at(t, T_TOO) ? "laugh" : at(t, T_PILOT) ? "smile" : "smile_closed", cu ? { wave: 0.5 } : { look: -0.3 });
  front(cam, t, out, I_STAFFORD, STAFFORD, "stafford", ex + 1.3, ez - 0.5, at(t, T_SAVED) ? "grin" : "smile", { look: -0.3 });
  for (let k = 0; k < 3; k++) front(cam, t, out, 20 + k, PADCREW[k], `p${k}`, -6 + k * 1.6, 5 + k * 0.8, k % 2 ? "smile" : "smile_closed");
  burst(out, t, T_TOO - 0.05, ex + 0.3, 2.2, ez, 1.0, "#ffe2b0");
  void T_SAVED;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
