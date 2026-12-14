// The cast and hand-drawn effects of "The Last 37 Minutes Before the First Plane Landed in England": Louis Bleriot
// (brown leather jacket, flying cap, big dark moustache), his friend the reporter Charles Fontaine (black coat, top hat)
// with a huge French tricolour, the customs officer (navy, brass buttons, cap) with his ledger, his rival Latham on the
// sea, Bleriot's wife and the sailors on the destroyer, the crowds at Calais and in London, a London newsboy.
// The drawn things: the flag (waving), the newsboy's poster (a plane over the waves and a heap of gold coins, no words),
// the ledger (lines, then a little ship, then a yacht), wind streaks, engine smoke, splashes and puffs. Cards that
// arrive mid-shot grow in (never pop), or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, townsfolk, fxBurst, fxPuff, fxSplash, fxContact } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, hexOf, setStageLight, viewOf } from "../../src/engine/cards";
import {
  SHOTS, V3, FPS, smooth, planeAt, lathamAt, desAt, PlanePose, PAD, SAND_Y, sandY, BLE_SHED, SHED_WRECK, NEWS, STORE, FON, WRECK,
  OFFICER, BLE_MEADOW, F_HOOK_CUT, CL, LATHAM, DES_DECK,
  T_COMPASS, T_FLAG, T_LAND, T_LAMPS, T_FAMOUS, T_CRASHING, T_PLANES, T_PAPER, T_THOUSAND, T_CHANNEL, T_ENGINE, T_DIED, T_DROPPING, T_SEA,
  T_THIRTY, T_LIFTS, T_DESTROYER, T_GUIDE, T_GONE, T_FRANCE, T_TEN, T_GREY, T_CLIFFS, T_WIND, T_EAST, T_DOVER, T_MEADOW, T_WAVING, T_FLAG2,
  T_FRIEND, T_REPORTER, T_PICKED, T_CASTLE, T_CIRCLES, T_CUTS, T_DROPS, T_WHEELS, T_SNAP, T_CLIMBS, T_UNHURT, T_SHOW, T_STORE,
  T_CUSTOMS, T_FORM, T_LOGGED, T_MASTER, T_YACHT, T_OFFICIALLY, T_BOAT,
} from "./story";


const BLE: Outfit = { jacket: "#7a5634", pants: "#3a3a44", boots: "#2a2018", hat: "cap", cap: "#4a3424", skin: SKINS[0], moustache: "#2e2020" };
const FONT: Outfit = { jacket: "#2a2a36", pants: "#2a2a36", boots: "#1e1a18", hat: "tophat", skin: SKINS[1], moustache: "#5a3b2a", buttons: "#d8d0c0" };
const OFF: Outfit = { jacket: "#24304e", pants: "#24304e", boots: "#1e1a18", hat: "cap", cap: "#1c2440", skin: SKINS[2], buttons: "#e8c45a", moustache: "#8a7a6a", build: "stout" };
const LATH: Outfit = { jacket: "#3a3a46", pants: "#5a5040", boots: "#2a2018", hat: "cap", cap: "#d8d0c0", skin: SKINS[0], moustache: "#3a2a22" };
const ALICE: Outfit = { jacket: "#6a4a7a", pants: "#3b3f52", boots: "#2a2420", hat: "bonnet", hair: "#5a3b2a", dress: "#7a5a8a", skin: SKINS[0] };
const SAILOR: Outfit = { jacket: "#26304a", pants: "#26304a", boots: "#1e1a18", hat: "cap", cap: "#f0ece0", skin: SKINS[1] };
const NEWSBOY: Outfit = { jacket: "#8a5a3a", pants: "#3b3f52", boots: "#2a2420", hat: "cap", cap: "#5a6a7a", skin: SKINS[2], build: "kid" };
const MECH: Outfit = { jacket: "#3f5f8a", pants: "#3f5f8a", boots: "#2a2420", hat: "cap", cap: "#3a3a40", skin: SKINS[1] };
const FOLK: Outfit[] = [0, 1, 2, 3, 4, 5, 6, 7].map((v) => townsfolk(v));
const I_BLE = 1, I_FON = 2, I_OFF = 3, I_LAT = 4, I_ALICE = 5, I_BOY = 6, I_MECH = 7;

// ---------------- drawings ----------------
/** the French tricolour on its pole (300 x 300; pole at x 40 from y 20 to 300), the cloth waving with phase ph */
const drawFlag = (p: Pen, ph: number) => {
  const N = 12, top = 34, h = 120, x0 = 44, x1 = 290;
  const wv = (x: number) => 9 * Math.sin(ph * Math.PI * 2 - (x - x0) / 38) * ((x - x0) / (x1 - x0));
  const band = (a: number, b: number, col: string) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= N; i++) { const x = a + ((b - a) * i) / N; pts.push([x, top + wv(x)]); }
    for (let i = N; i >= 0; i--) { const x = a + ((b - a) * i) / N; pts.push([x, top + h + wv(x)]); }
    p.poly(pts, col, 0);
  };
  const w3 = (x1 - x0) / 3;
  band(x0, x0 + w3, "#2a4fa0"); band(x0 + w3, x0 + 2 * w3, "#f6f2e8"); band(x0 + 2 * w3, x1, "#d8343a");
  const out: [number, number][] = [];
  for (let i = 0; i <= N; i++) { const x = x0 + ((x1 - x0) * i) / N; out.push([x, top + wv(x)]); }
  for (let i = N; i >= 0; i--) { const x = x0 + ((x1 - x0) * i) / N; out.push([x, top + h + wv(x)]); }
  p.poly(out, null, 5);
  p.line([[40, 22], [40, 296]], "#6a4a30", 9);
  p.dot(40, 20, 9, "#d8b048");
};
/** the newsboy's poster (300 x 260): a little monoplane over the waves and a heap of gold coins, no words */
const drawPoster = (p: Pen) => {
  p.poly([[8, 8], [292, 8], [292, 252], [8, 252]], "#f2ead6", 6);
  p.poly([[24, 24], [276, 24], [276, 150], [24, 150]], "#cfe2ee", 3);
  for (let i = 0; i < 4; i++) p.arc(60 + i * 60, 140, 30, 10, 180, 360, 4, "#5a86a8");
  p.poly([[110, 86], [190, 82], [196, 94], [104, 98]], "#e8d8b0", 4);
  p.stroke([[150, 92], [150, 112]], 4, INK);
  p.poly([[80, 86], [112, 88], [112, 94], [80, 92]], "#7a5434", 3);
  p.poly([[64, 80], [78, 80], [80, 96], [66, 96]], "#e8d8b0", 3);
  p.stroke([[198, 78], [198, 106]], 5, "#7a5434");
  for (let i = 0; i < 9; i++) { const x = 90 + (i % 5) * 30 + (i >= 5 ? 15 : 0), y = i >= 5 ? 196 : 222; p.ell(x, y, 16, 9, "#e8c040", 4); p.ell(x, y - 2, 9, 4, "#f6dc70", 0); }
  p.ell(150, 172, 16, 9, "#e8c040", 4);
};
/** the customs ledger (300 x 200): an open book; the right page shows a little ship (k1), which becomes a yacht (k2) */
const drawLedger = (p: Pen, k1: number, k2: number) => {
  p.poly([[10, 30], [148, 20], [150, 190], [12, 184]], "#f4ecd8", 6);
  p.poly([[150, 20], [290, 30], [288, 184], [150, 190]], "#efe6d0", 6);
  for (let i = 0; i < 7; i++) p.stroke([[30, 52 + i * 18], [132, 46 + i * 18]], 3, "#9a8e78");
  for (let i = 0; i < 2; i++) p.stroke([[168, 46 + i * 18], [270, 50 + i * 18]], 3, "#9a8e78");
  const g = p.g;
  if (k1 > 0 && k2 < 1) { // a ship's master: a little steamer
    g.save(); g.globalAlpha = k1 * (1 - k2);
    p.poly([[176, 140], [268, 140], [256, 164], [188, 164]], "#3a3430", 4);
    p.poly([[200, 116], [240, 116], [240, 140], [200, 140]], "#e8e2d4", 3);
    p.poly([[218, 96], [230, 96], [230, 116], [218, 116]], "#c9483c", 3);
    g.restore();
  }
  if (k2 > 0) { // a yacht
    g.save(); g.globalAlpha = k2;
    p.poly([[180, 150], [266, 150], [254, 170], [192, 170]], "#f0ece0", 4);
    p.stroke([[222, 150], [222, 86]], 4, "#6a4a34");
    p.poly([[224, 90], [224, 146], [256, 146]], "#f4ead2", 4);
    p.poly([[220, 94], [220, 146], [194, 146]], "#f4ead2", 4);
    for (let i = 0; i < 3; i++) p.arc(196 + i * 26, 176, 12, 4, 180, 360, 3, "#5a86a8");
    g.restore();
  }
};
/** wind streaks (400 x 200), phase u */
const drawWind = (p: Pen, u: number) => {
  for (let i = 0; i < 3; i++) {
    const y = 50 + i * 50, x0 = 20 + 60 * u + i * 20;
    p.stroke([[x0, y], [x0 + 120, y - 10], [x0 + 220, y + 4], [x0 + 300, y - 6]], 7, "rgba(255,255,255,0.9)");
  }
};
/** engine smoke (300 x 300), age u */
const drawSmoke = (p: Pen, u: number) => {
  const a = (0.85 * (1 - u)).toFixed(3);
  for (let i = 0; i < 4; i++) { const an = ((200 + i * 50) * Math.PI) / 180, d = 20 + 50 * u, r = (36 + 10 * (i % 2)) * (0.7 + 0.5 * u); p.ell(150 + d * Math.cos(an), 150 + d * 0.6 * Math.sin(an), r, r * 0.85, `rgba(70,68,72,${a})`, 0); }
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
let GOLD = false;
const foot = (out: Stage, x: number, y: number, z: number, sc = 1) => {
  const cc = hexOf(GOLD ? [0.24, 0.2, 0.33] : [0.2, 0.21, 0.33], 1);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x, y: y + 0.05, z, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot: 0 });
};
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = 0, flat = true, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  if (flat) blob(out, x, y, z, scale); else foot(out, x, y, z, scale);
};
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, y: number, z: number, dx: number, dz: number, v: number, expr: Expr) => {
  const vw = viewOf(cam, x, z, dx, dz), phase = q((t * v * 1.25 + i * 0.37) % 1, 16);
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: vw.side, mirror: vw.mirror },
    { mode: "stroll", phase, expr, blink: lidAt(t, i) }, { mode: "march", phase, expr, blink: lidAt(t, i), stride: Math.max(0.3, vw.fs) }, 1));
  blob(out, x, y, z, 1);
};
/** someone sitting in the cockpit of a plane pose */
const pilot = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, ps: PlanePose, expr: Expr, extra: FrontOpts = {}) => {
  const lx = -0.45, c = Math.cos(ps.yaw), s = Math.sin(ps.yaw);
  const x = ps.p[0] + c * lx, z = ps.p[2] - s * lx, y = ps.p[1] + 0.72 + Math.sin(ps.pitch) * lx - 0.1 * ps.broken;
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "sit", expr, blink: lidAt(t, i), ...extra }, {}, 1));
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
/** a one-shot splash: rises, then falls away (no loop, so no pops) */
const splashOnce = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, dur = 1.2) => {
  const u = (t - t0) / dur;
  if (u < 0 || u >= 1) return;
  const uq = q(u * 0.95, 30), k = Math.sin(Math.PI * Math.min(1, u * 1.4)) * (1 - smooth((u - 0.6) / 0.4));
  card(out, `splash${uq}`, 800, 800, (pn) => fxSplash(pn, uq), x, y + s * 0.3 * k, z, s * (0.5 + 0.5 * k), s * k, true);
};
/** a stream of smoke puffs trailing from a point that moves with the plane, from t0 */
const smokeTrail = (out: Stage, t: number, t0: number, at3: (ts: number) => V3, s: number, dur = 1.6) => {
  for (let ts = Math.ceil((t0) / 0.2) * 0.2; ts <= t; ts += 0.2) {
    const a = t - ts;
    if (a < 0 || a >= dur) continue;
    const u = q(a / dur, 12), [x, y, z] = at3(ts);
    card(out, `smoke${u}`, 300, 300, (p) => drawSmoke(p, u), x, y + 0.5 * a, z, s * (0.6 + a), s * (0.6 + a), true);
  }
};
/** Fontaine's waving flag beside his raised hand: pole foot near the hand, cloth out to screen-right */
const flag = (out: Stage, cam: CamInfo, t: number, x: number, y: number, z: number, s: number, rate = 1.6) => {
  const ph = q((t * rate) % 1, 16);
  card(out, `flag${ph}`, 300, 300, (p) => drawFlag(p, ph), x + cam.right.x * s * 0.62, y + s * 0.3, z + cam.right.z * s * 0.62, s, s);
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * FPS);
  const ps = planeAt(id, t);
  if (id === 1) {
    if (f < F_HOOK_CUT) { // the chase over the sea: Bleriot alone in his seat, peering ahead
      pilot(cam, t, out, I_BLE, BLE, "ble", ps!, at(t, T_COMPASS) ? "nervous" : "stern", { look: at(t, T_COMPASS) ? 0.5 : 0 });
      burst(out, t, T_COMPASS - 0.05, ps!.p[0] - 1, ps!.p[1] + 3.2, ps!.p[2], 2.2);
      return;
    }
    // on the cliff top: Fontaine waves the big flag at the little plane coming in
    pilot(cam, t, out, I_BLE, BLE, "ble", ps!, "stern");
    const [fx, fy, fz] = FON;
    front(cam, t, out, I_FON, FONT, "fon", fx, fz, at(t, T_LAND) ? "grin" : "shock", { wave: 1.0 }, fy);
    flag(out, cam, t, fx, fy + 1.6, fz, 2.2);
    burst(out, t, T_FLAG - 0.05, fx + cam.right.x * 1.2, fy + 3.2, fz + cam.right.z * 1.2, 2.0);
    return;
  }
  if (id === 2) { // Calais: Bleriot proud of his brass car lamps; behind him, his last crash
    const [bx, by, bz] = BLE_SHED;
    front(cam, t, out, I_BLE, BLE, "ble", bx, bz, at(t, T_CRASHING) ? "nervous" : at(t, T_LAMPS) ? "grin" : "smile", at(t, T_LAMPS) && !at(t, T_FAMOUS) ? { wave: 0.6 } : {}, by);
    const [wx, wy, wz] = SHED_WRECK;
    front(cam, t, out, I_MECH, MECH, "mech", wx - 3.2, wz + 2.0, at(t, T_PLANES) ? "laugh" : "nervous", { look: 0.5 }, wy);
    for (let k = 0; k < 3; k++) puff(out, t, T_CRASHING - 0.12 + k * 0.22, wx + 1.4 - k * 1.2, wy + 0.4, wz + 0.6, 1.5, 1.0);
    burst(out, t, T_CRASHING - 0.05, wx, wy + 2.2, wz, 2.0);
    return;
  }
  if (id === 3) { // London: the newsboy holds up the poster; people stop to look
    const [nx, , nz] = NEWS;
    front(cam, t, out, I_BOY, NEWSBOY, "boy", nx, nz, at(t, T_THOUSAND) ? "laugh" : "grin", { wave: at(t, T_PAPER) ? 0.9 : 0.4 });
    const g = grow(t, 11.3, 0.4);
    card(out, "poster", 300, 260, drawPoster, nx + cam.right.x * 1.15, 1.55, nz + cam.right.z * 1.15 + 0.2, 1.2 * (0.4 + 0.6 * g), 1.04 * (0.4 + 0.6 * g));
    front(cam, t, out, 20, FOLK[1], "f1", nx + 3.0, nz - 1.4, at(t, T_THOUSAND) ? "shock" : "neutral");
    front(cam, t, out, 21, FOLK[2], "f2", nx - 2.4, nz - 2.2, at(t, T_CHANNEL) ? "grin" : "nervous");
    for (let k = 0; k < 3; k++) walker(cam, t, out, 30 + k, FOLK[3 + k], `w${k}`, nx - 14 + 1.2 * (t - 11.4) + k * 6, 0, nz - 6 - (k % 2), 1, 0, 1.2, "smile");
    burst(out, t, T_THOUSAND - 0.05, nx + cam.right.x * 1.15, 2.4, nz + 0.2, 1.4);
    return;
  }
  if (id === 4) { // Latham: the engine dies, the plane drops onto the sea, he sits on it
    const lp = lathamAt(t);
    pilot(cam, t, out, I_LAT, LATH, "lat", lp, at(t, T_DROPPING) ? "dazed" : at(t, T_DIED) ? "shock" : "stern");
    const nose = (ts: number): V3 => { const p = lathamAt(ts).p; return [p[0] + 2.6, p[1] + 1.3, p[2]]; };
    smokeTrail(out, t, T_DIED - 0.1, nose, 1.0, 1.4);
    splashOnce(out, t, T_DROPPING - 0.1, lp.p[0] + 1.0, 0.4, LATHAM[2] + 0.5, 6.5, 1.3);
    burst(out, t, T_DIED - 0.05, nose(t)[0], nose(t)[1] + 1.4, nose(t)[2], 1.6);
    void T_ENGINE; void T_SEA;
    return;
  }
  if (id === 5) { // Calais at dawn: the take-off run, the crowd cheers
    GOLD = true;
    pilot(cam, t, out, I_BLE, BLE, "ble", ps!, at(t, T_LIFTS) ? "grin" : "stern");
    for (let k = 0; k < 8; k++) {
      const x = PAD[0] + 9 + (k % 4) * 1.6, z = PAD[2] - 6 + Math.floor(k / 4) * 9 + k * 1.3;
      front(cam, t, out, 40 + k, k % 3 ? FOLK[k % 8] : MECH, `c${k}`, x, z, at(t, T_LIFTS) ? (k % 2 ? "laugh" : "grin") : "nervous", at(t, T_LIFTS) ? { wave: 0.8 + 0.1 * (k % 2) } : {}, sandY(z));
    }
    if (ps!.p[1] < SAND_Y + 1.0) for (let k = 0; k < 2; k++) puff(out, t, Math.floor(t * 3 + k * 0.5) / 3, ps!.p[0] + (k ? 0.8 : -0.8), SAND_Y + 0.3, ps!.p[2] - 1.0, 0.9, 0.6);
    burst(out, t, T_LIFTS - 0.05, ps!.p[0], ps!.p[1] + 3.0, ps!.p[2], 2.4, "#ffe2b0");
    void T_THIRTY;
    return;
  }
  if (id === 6) { // the destroyer: his wife and the sailors wave as he passes overhead
    GOLD = true;
    const d = desAt(t);
    pilot(cam, t, out, I_BLE, BLE, "ble", ps!, "grin");
    front(cam, t, out, I_ALICE, ALICE, "alice", d[0] - 1.2, d[2] - 6.0, at(t, T_DESTROYER) ? "laugh" : "nervous", { wave: 1.0 }, DES_DECK, false);
    for (let k = 0; k < 3; k++) front(cam, t, out, 50 + k, SAILOR, "sailor", d[0] - 1.0 + (k % 2) * 0.5, d[2] - 4.2 + k * 1.6, at(t, T_GUIDE) ? "grin" : "shock", k === 1 ? { wave: 0.9 } : {}, DES_DECK, false);
    const pp = ps!.p;
    burst(out, t, T_DESTROYER - 0.05, pp[0], pp[1] + 2.5, pp[2], 3.0, "#ffe2b0");
    return;
  }
  if (id === 7) { // alone in the mist
    pilot(cam, t, out, I_BLE, BLE, "ble", ps!, at(t, T_TEN) ? "dazed" : at(t, T_GONE) ? "nervous" : "stern", { look: at(t, T_FRANCE) && !at(t, T_TEN) ? -0.6 : at(t, T_GONE) ? 0.6 : 0 });
    burst(out, t, T_GREY - 0.05, ps!.p[0] - 0.4, ps!.p[1] + 3.0, ps!.p[2] - 0.4, 1.4, "#e0f0ff");
    return;
  }
  if (id === 8) { // the cliffs on his left; the wind pushes him east
    pilot(cam, t, out, I_BLE, BLE, "ble", ps!, at(t, T_EAST) ? "pained" : at(t, T_CLIFFS) ? "grin" : "stern");
    if (at(t, T_WIND)) for (let k = 0; k < 3; k++) {
      const u = q(((t - T_WIND) * 0.8 + k * 0.33) % 1, 16), g = grow(t, T_WIND, 0.4);
      card(out, `wind${u}`, 400, 200, (p) => drawWind(p, u), ps!.p[0] - 6 + k * 2, ps!.p[1] + 1 + k * 1.5, ps!.p[2] + 2 - k * 5, 6 * g, 3 * g, true);
    }
    burst(out, t, T_CLIFFS - 0.05, ps!.p[0] - 18, ps!.p[1] + 4, ps!.p[2] - 60, 8, "#e0f0ff");
    void T_DOVER;
    return;
  }
  if (id === 9) { // on the meadow: Fontaine waves the huge flag; the plane comes along the coast
    pilot(cam, t, out, I_BLE, BLE, "ble", ps!, "stern");
    const [fx, fy, fz] = FON;
    front(cam, t, out, I_FON, FONT, "fon", fx, fz, at(t, T_FLAG2) ? "laugh" : at(t, T_WAVING) ? "grin" : "nervous", { wave: 1.0 }, fy);
    flag(out, cam, t, fx, fy + 1.6, fz, 2.4, at(t, T_WAVING) ? 2.4 : 1.4);
    burst(out, t, T_FLAG2 - 0.05, fx + cam.right.x * 1.3, fy + 3.4, fz + cam.right.z * 1.3, 2.2);
    void T_MEADOW;
    return;
  }
  if (id === 10) { // Fontaine close: the friend, the reporter; he points at the field by the castle
    const [fx, fy, fz] = FON;
    front(cam, t, out, I_FON, FONT, "fon", fx, fz, at(t, T_CASTLE) ? "laugh" : at(t, T_REPORTER) ? "grin" : "smile", at(t, T_PICKED) ? { wave: 0.5, look: -0.5 } : { wave: 1.0 }, fy);
    flag(out, cam, t, fx, fy + 1.6, fz, 2.0, 1.8);
    burst(out, t, T_REPORTER - 0.05, fx - cam.right.x * 0.9, fy + 2.6, fz - cam.right.z * 0.9, 1.2);
    void T_FRIEND;
    return;
  }
  if (id === 11) { // the drop onto the meadow; Fontaine and two farm hands watch
    const [fx, , fz] = FON;
    pilot(cam, t, out, I_BLE, BLE, "ble", ps!, at(t, T_DROPS) ? "shock" : at(t, T_CUTS) ? "pained" : "stern");
    front(cam, t, out, I_FON, FONT, "fon", fx - 4, fz - 18, at(t, T_DROPS) ? "shock" : "grin", { wave: 1.0 }, CL);
    flag(out, cam, t, fx - 4, CL + 1.6, fz - 18, 2.0, 2.2);
    for (let k = 0; k < 2; k++) front(cam, t, out, 60 + k, FOLK[6 + k], `h${k}`, WRECK[0] - 10 - k * 2.2, WRECK[2] + 8 + k * 1.5, at(t, T_DROPS) ? "shock" : "nervous", {}, CL);
    for (let k = 0; k < 4; k++) puff(out, t, T_DROPS - 0.08 + k * 0.12, WRECK[0] - 2 + k * 1.6, CL + 0.3, WRECK[2] + (k % 2 ? 1 : -1), 2.0, 1.1);
    burst(out, t, T_DROPS - 0.05, WRECK[0], CL + 3.6, WRECK[2], 3.4);
    void T_CIRCLES;
    return;
  }
  if (id === 12) { // the wreck close: the blade snaps; Bleriot climbs out unhurt; Fontaine runs up
    const out2 = at(t, T_CLIMBS + 0.25);
    if (!out2) pilot(cam, t, out, I_BLE, BLE, "ble", ps!, at(t, T_SNAP) ? "shock" : "dazed");
    else front(cam, t, out, I_BLE, BLE, "ble", WRECK[0] - 4.4, WRECK[2] + 1.4, at(t, T_UNHURT) ? "laugh" : "grin", at(t, T_UNHURT) ? { wave: 0.9 } : {}, CL);
    const run = smooth((t - 48.6) / 1.4);
    front(cam, t, out, I_FON, FONT, "fon", WRECK[0] - 10 + 3.6 * run, WRECK[2] + 3.6 - 0.6 * run, at(t, T_UNHURT) ? "laugh" : "shock", { wave: 0.8 }, CL);
    for (let k = 0; k < 2; k++) puff(out, t, T_SNAP - 0.1 + k * 0.2, WRECK[0] - 3.0, CL + 0.9 - k * 0.4, WRECK[2] + 0.5, 1.2, 0.8);
    burst(out, t, T_SNAP - 0.05, WRECK[0] - 3.0, CL + 2.0, WRECK[2] + 0.4, 1.6);
    burst(out, t, T_UNHURT - 0.05, WRECK[0] - 4.4, CL + 2.6, WRECK[2] + 1.4, 1.4);
    void T_WHEELS;
    return;
  }
  if (id === 13) { // London that week: a crowd in front of the store, the plane inside
    const [sx, , sz] = STORE;
    for (let k = 0; k < 12; k++) {
      const x = sx - 11 + (k % 6) * 4.2 + (k >= 6 ? 2 : 0), z = sz + 3.0 + (k >= 6 ? 3.2 : 0) + (k % 2) * 0.7;
      front(cam, t, out, 70 + k, FOLK[k % 8], `s${k}`, x, z, at(t, T_STORE) ? (k % 3 ? "grin" : "laugh") : k % 2 ? "shock" : "smile", at(t, T_SHOW) && k % 3 === 0 ? { wave: 0.8 } : {});
    }
    for (let k = 0; k < 3; k++) walker(cam, t, out, 90 + k, FOLK[(k + 3) % 8], `sw${k}`, sx - 26 + 1.3 * (t - 50.6) + k * 3, 0, sz + 9 + k * 0.8, 1, 0, 1.3, "grin");
    burst(out, t, T_STORE - 0.05, sx + 0.6, 4.6, sz - 4, 3.0);
    return;
  }
  if (id === 14) { // the customs officer logs the arrival; his ledger shows a ship, then a yacht
    const [ox, oy, oz] = OFFICER;
    front(cam, t, out, I_OFF, OFF, "off", ox, oz, at(t, T_YACHT) ? "grin" : at(t, T_LOGGED) ? "stern" : "neutral", { wave: 0.35 }, oy);
    const [bx, by, bz] = BLE_MEADOW;
    front(cam, t, out, I_BLE, BLE, "ble", bx, bz, at(t, T_YACHT) ? "laugh" : at(t, T_FORM) ? "nervous" : "smile", {}, by);
    front(cam, t, out, I_FON, FONT, "fon", bx + 1.8, bz - 1.2, at(t, T_YACHT) ? "laugh" : "grin", {}, by);
    const g = grow(t, T_CUSTOMS - 0.2, 0.45), k1 = grow(t, T_MASTER - 0.4, 0.4), k2 = grow(t, T_YACHT - 0.3, 0.35);
    const lk1 = q(k1, 10), lk2 = q(k2, 10);
    card(out, `ledger${lk1}|${lk2}`, 300, 200, (p) => drawLedger(p, lk1, lk2), ox + cam.right.x * 0.8, oy + 2.35, oz + cam.right.z * 0.8 + 0.3, 0.9 * (0.3 + 0.7 * g), 0.6 * (0.3 + 0.7 * g));
    burst(out, t, T_LOGGED - 0.05, ox + cam.right.x * 0.8, oy + 2.8, oz + 0.3, 1.0);
    burst(out, t, T_YACHT - 0.05, ox + cam.right.x * 0.8, oy + 2.8, oz + 0.3, 1.3, "#e0f0ff");
    return;
  }
  // id 15 (end, golden): from off the cliff edge back over the meadow: the officer, Bleriot and Fontaine by the plane
  GOLD = true;
  const [wx, wy, wz] = WRECK;
  front(cam, t, out, I_OFF, OFF, "off", wx - 3.4, wz + 4.2, at(t, T_BOAT) ? "grin" : "neutral", { wave: 0.35 }, wy);
  front(cam, t, out, I_BLE, BLE, "ble", wx - 1.4, wz + 5.0, at(t, T_BOAT) ? "laugh" : "smile", at(t, T_OFFICIALLY) ? { wave: 0.7 } : {}, wy);
  front(cam, t, out, I_FON, FONT, "fon", wx + 0.8, wz + 4.4, "grin", { wave: 1.0 }, wy);
  flag(out, cam, t, wx + 0.8, wy + 1.6, wz + 4.4, 1.8, 1.2);
  const lk = q(grow(t, T_BOAT - 0.35, 0.35), 10);
  card(out, `ledger1|${lk}`, 300, 200, (p) => drawLedger(p, 1, lk), wx - 3.4 - cam.right.x * 0.9, wy + 2.3, wz + 4.2 - cam.right.z * 0.9 + 0.3, 0.9, 0.6);
  burst(out, t, T_BOAT - 0.05, wx - 3.4 - cam.right.x * 0.9, wy + 2.8, wz + 4.5, 1.6, "#ffe2b0");
  void f; void INK;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  GOLD = SHOTS[id - 1].light === "golden";
  scene(id, t, cam, out);
  return out;
};
