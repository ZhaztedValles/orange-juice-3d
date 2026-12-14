// The cast and hand-drawn effects of "Two Ships Raced 14,000 Miles From China and Finished Half an Hour Apart":
// Captain Keay of the Ariel (navy coat, cap, dark beard), Captain MacKinnon of the Taeping (black coat, cap, red beard),
// the two crews, the pilot and his rowers, the London tea merchants and the betting crowd (top hats, bonnets), the
// bookmaker, the dockmen at the gates, the two owners. The drawn things: the bonus purse, the bookmaker's board (a
// picture of each ship and a growing tally under it, no words), the rockets (a streak, then a starburst), the tugs'
// smoke, bow waves, the price board whose arrow drops, Keay's cup of tea. Cards that arrive mid-shot grow in (never
// pop), or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, townsfolk, fxBurst, fxSplash, fxContact } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, hexOf, setStageLight } from "../../src/engine/cards";
import {
  SHOTS, WATER_Y, SINK, DECK_L, D, QY, QUAY_A, KEAY_DECK, KEAY_QUAY, OWNERS_AT, PILOT_BOAT, F_CLOSE, FPS, ShipPose,
  smooth, arielAt, taepingAt, tideDrop, bobAt, PH_ARIEL, PH_TAEPING, AT_SEA,
  T_FOURTEEN, T_HALF, T_CLIPPERS, T_TEA, T_DOCK, T_BONUS, T_ARIEL, T_TAEPING, T_SAME, T_LONDON, T_BETTING,
  T_DAWN, T_KEAY, T_SAIL, T_INSTINCT, T_TAEPING2, T_SIDE, T_DUNGENESS, T_ROCKETS, T_RACES, T_PILOT, T_TUG,
  T_GATES, T_FIRST, T_LOW, T_ZERO, T_HIGHER, T_SLIPS, T_FOLLOWS, T_LATER, T_OWNERS, T_SPLIT, T_BONUS2,
  T_THREE, T_FLOODED, T_PRICE, T_FELL, T_WORLD, T_WON, T_CHEAPER,
} from "./story";

const KEAY: Outfit = { jacket: "#25304a", pants: "#2a2e3e", boots: "#1e1a18", hat: "cap", cap: "#1c2234", skin: SKINS[0], moustache: "#3a2a22", beard: "#3a2a22", buttons: "#e8c45a", build: "stout" };
const MACK: Outfit = { jacket: "#222228", pants: "#2a2a30", boots: "#1e1a18", hat: "cap", cap: "#1e1e24", skin: SKINS[1], moustache: "#9a4a2a", beard: "#9a4a2a", buttons: "#e8c45a" };
const CREW: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => ({
  jacket: ["#e8e2d4", "#2e3d5e", "#c9483c", "#e8e2d4", "#3a4a6a", "#5a6a4a"][v], pants: ["#3a3a40", "#2e3448", "#4a4a52"][v % 3], boots: "#2a2420",
  hat: "cap", cap: v % 2 ? "#1f2638" : "#3a3a40", skin: SKINS[(v + 1) % 4], moustache: v % 3 === 1 ? "#4a3426" : undefined,
}));
const FOLK: Outfit[] = [0, 1, 2, 3, 4, 5, 6, 7].map((v) => townsfolk(v));
const MEN: Outfit[] = [0, 2, 4, 6].map((v) => ({ ...townsfolk(v), moustache: v % 4 ? "#4a3426" : undefined }));
const BOOKIE: Outfit = { jacket: "#8a5a2a", pants: "#4a3a2a", boots: "#2a2420", hat: "tophat", skin: SKINS[2], moustache: "#2a2020", buttons: "#e8c45a" };
const OWNER_A: Outfit = { jacket: "#2e4a3a", pants: "#2a2e3e", boots: "#1e1a18", hat: "tophat", skin: SKINS[0], moustache: "#8a8078", buttons: "#e8c45a" };
const OWNER_B: Outfit = { jacket: "#3a2a3a", pants: "#2a2a30", boots: "#1e1a18", hat: "tophat", skin: SKINS[3], beard: "#2a2020" };
const DOCKMAN: Outfit[] = [0, 1, 2].map((v) => ({ jacket: ["#6a5a3a", "#4a5a6a", "#7a4a3a"][v], pants: "#3b3f52", boots: "#2a2420", hat: "cap", cap: "#3a3a40", skin: SKINS[(v + 2) % 4] }));
const PILOT: Outfit = { jacket: "#1e2230", pants: "#22242e", boots: "#1e1a18", hat: "tophat", skin: SKINS[1], beard: "#c8c0b8" };
const I_KEAY = 1, I_MACK = 2, I_BOOKIE = 3, I_OA = 4, I_OB = 5, I_PILOT = 6;

// ---------------- drawings ----------------
/** a fat leather purse of coins (220 x 220) */
const drawPurse = (p: Pen) => {
  p.poly([[60, 90], [160, 90], [196, 170], [170, 206], [50, 206], [24, 170]], "#8a5a2a", 7);
  p.poly([[84, 60], [136, 60], [150, 92], [70, 92]], "#a06a34", 6);
  p.stroke([[70, 92], [150, 92]], 8, "#3a2a1a");
  for (const [x, y] of [[84, 40], [112, 32], [140, 44]] as const) p.ell(x, y, 18, 14, "#e8c45a", 5);
};
/** the bookmaker's board (300 x 240): a green-hulled ship and a black-hulled ship drawn on it, a tally under each */
const drawBoard = (p: Pen, na: number, nb: number) => {
  p.poly([[8, 8], [292, 8], [292, 232], [8, 232]], "#2e3a32", 8);
  const ship = (x: number, hullC: string) => {
    p.poly([[x - 50, 96], [x + 50, 96], [x + 36, 116], [x - 40, 116]], hullC, 4);
    for (const dx of [-26, 0, 24]) { p.stroke([[x + dx, 96], [x + dx, 40]], 4, "#d8d0c0"); p.poly([[x + dx - 14, 52], [x + dx + 14, 52], [x + dx + 12, 86], [x + dx - 12, 86]], "#f2ead8", 3); }
  };
  ship(80, "#3f6a50"); ship(220, "#141418");
  p.stroke([[150, 30], [150, 214]], 4, "#d8d0c0");
  const tally = (x: number, n: number) => { for (let i = 0; i < n; i++) { const gx = x - 46 + (i % 5) * 18 + Math.floor(i / 5) * 4, gy = 140 + Math.floor(i / 10) * 44; if (i % 5 === 4) p.stroke([[gx - 76, gy + 30], [gx - 4, gy + 4]], 5, "#f0ece2"); else p.stroke([[gx, gy], [gx, gy + 34]], 5, "#f0ece2"); } };
  tally(80, na); tally(220, nb);
};
/** the price board (260 x 300): a pale board on a post, a red arrow pointing down that slides down by u (0..1) */
const drawPrice = (p: Pen, u: number) => {
  p.poly([[120, 200], [140, 200], [140, 296], [120, 296]], "#6a4a30", 5);
  p.poly([[14, 10], [246, 10], [246, 210], [14, 210]], "#efe3c4", 7);
  p.ell(70, 60, 26, 20, "#c8a46e", 4); // a little tea chest picture
  p.poly([[50, 50], [90, 50], [90, 74], [50, 74]], "#c8a46e", 4);
  const y = 40 + 100 * u;
  p.poly([[160, y], [200, y], [200, y + 60], [222, y + 60], [180, y + 100], [138, y + 60], [160, y + 60]], "#c9373a", 6);
};
/** a cup of tea on a saucer (200 x 200), a curl of steam */
const drawCup = (p: Pen, steam: number) => {
  p.ell(100, 160, 80, 18, "#f2ead8", 5);
  p.poly([[44, 90], [156, 90], [140, 156], [60, 156]], "#f2ead8", 6);
  p.ell(100, 92, 56, 12, "#8a4a22", 4);
  p.ell(168, 112, 18, 22, "rgba(0,0,0,0)", 6);
  if (steam > 0) { p.g.save(); p.g.globalAlpha = steam; p.stroke([[90, 70], [76, 50], [96, 32], [84, 10]], 5, "#ffffff"); p.stroke([[118, 72], [108, 52], [124, 34]], 5, "#ffffff"); p.g.restore(); }
};
/** a rocket's streak (60 x 400), bright at the head */
const drawStreak = (p: Pen) => { for (let i = 0; i < 8; i++) p.ell(30, 40 + i * 44, 10 - i, 22, `rgba(255,${230 - i * 12},${150 - i * 12},${(1 - i / 9).toFixed(2)})`, 0); };
/** smoke from a funnel, age u */
const drawSmoke = (p: Pen, u: number) => {
  const a = (0.85 * (1 - u)).toFixed(3);
  for (let i = 0; i < 4; i++) { const an = ((200 + i * 50) * Math.PI) / 180, d = 20 + 50 * u, r = (36 + 10 * (i % 2)) * (0.7 + 0.5 * u); p.ell(150 + d * Math.cos(an), 150 + d * 0.6 * Math.sin(an), r, r * 0.85, `rgba(60,58,62,${a})`, 0); }
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
let GOLD = false;
const foot = (out: Stage, x: number, y: number, z: number, sc = 1) => {
  const cc = hexOf(GOLD ? [0.24, 0.2, 0.33] : [0.2, 0.21, 0.33], 1);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x, y: y + 0.09, z, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot: 0 });
};
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = 0, flat = true, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  if (flat) blob(out, x, y, z, scale); else foot(out, x, y, z, scale);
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
/** a looping splash card, phase-shifted per index, present for the whole shot */
const splash = (out: Stage, t: number, x: number, y: number, z: number, s: number, i = 0, rate = 1.6) => {
  const u = ((t * rate) + i * 0.37) % 1, uq = q(u, 12);
  card(out, `splash${uq}`, 800, 800, (pn) => fxSplash(pn, uq), x, y, z, s, s, true);
};
/** a point on a ship's deck (local lx across, lz along toward the bow) in the world, riding the hull's heave */
const deck = (p: ShipPose, ph: number, t: number, lx: number, lz: number, drop = 0): [number, number, number] => {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  return [p.x + lx * c + lz * s, WATER_Y - SINK - drop + DECK_L + bobAt(p.sails, t, ph), p.z - lx * s + lz * c];
};
/** someone standing on a deck */
const onDeck = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, p: ShipPose, ph: number, lx: number, lz: number, expr: Expr, extra: FrontOpts = {}, drop = 0) => {
  const [x, y, z] = deck(p, ph, t, lx, lz, drop);
  front(cam, t, out, i, o, okey, x, z, expr, extra, y, false);
};
/** bow waves of a ship under sail */
const bowWave = (out: Stage, t: number, p: ShipPose, k: number, s = 5) => {
  const [x, , z] = deck(p, 0, t, 0, 17.4);
  splash(out, t, x + 1.2, WATER_Y + 0.9, z, s, k, 1.3);
  splash(out, t, x - 1.2, WATER_Y + 0.9, z - 1.5, s * 0.8, k + 1, 1.3);
};
/** a crowd of n on the quay in a block: x0, z0, columns, spacing; expression per member */
const crowd = (cam: CamInfo, t: number, out: Stage, base: number, n: number, x0: number, z0: number, cols: number, sp: number, ex: (k: number) => Expr, wave: (k: number) => number) => {
  for (let k = 0; k < n; k++) {
    const x = x0 + (k % cols) * sp + ((k / cols | 0) % 2) * sp * 0.5, z = z0 - (k / cols | 0) * sp * 0.9;
    const w = wave(k);
    front(cam, t, out, base + k, FOLK[k % FOLK.length], `f${k % FOLK.length}`, x, z, ex(k), w > 0 ? { wave: w } : {}, QY);
  }
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const A = arielAt(id, t), T = taepingAt(id, t), drop = tideDrop(id);
  if (AT_SEA.has(id)) {
    if (A.sails > 0.5) bowWave(out, t, A, 0);
    if (T.on && T.sails > 0.5) bowWave(out, t, T, 3, id === 4 || id === 5 ? 9 : 5);
  }
  if (id === 1) { // the hook: the two clippers side by side, their crews tiny at the rails
    for (let k = 0; k < 3; k++) onDeck(cam, t, out, 10 + k, CREW[k], `c${k}`, A, PH_ARIEL, -2.6 + k * 0.4, 6 + k * 2.4, at(t, T_HALF) ? "grin" : "stern", k === 1 ? { wave: 0.7 } : {});
    for (let k = 0; k < 3; k++) onDeck(cam, t, out, 20 + k, CREW[k + 3], `c${k + 3}`, T, PH_TAEPING, 2.6 - k * 0.4, 6 + k * 2.4, at(t, T_HALF) ? "grin" : "stern", k === 0 ? { wave: 0.8 } : {});
    burst(out, t, T_FOURTEEN - 0.05, -12, 30, 0, 12);
    burst(out, t, T_HALF - 0.05, -13, 12, 12, 9, "#e0f0ff");
    return;
  }
  if (id === 2) { // the tea quay: a merchant with the bonus purse, a clerk, porters walking past with chests
    const [qx, qy, qz] = QUAY_A;
    front(cam, t, out, 30, MEN[0], "m0", qx + 0.4, qz - 0.6, at(t, T_BONUS) ? "grin" : at(t, T_CLIPPERS) ? "smile" : "neutral", at(t, T_BONUS) ? { wave: 0.8 } : { look: 0.3 }, qy);
    front(cam, t, out, 31, MEN[1], "m1", qx + 2.2, qz - 1.6, at(t, T_TEA) ? "smile" : "neutral", { look: -0.3 }, qy);
    front(cam, t, out, 32, FOLK[1], "f1", qx - 1.6, qz - 2.0, at(t, T_DOCK) ? "grin" : "smile", {}, qy);
    for (let k = 0; k < 2; k++) front(cam, t, out, 33 + k, DOCKMAN[k], `d${k}`, qx - 4 + k * 1.2 + 0.6 * (t - 5), qz - 3.6 - k * 0.8, "stern", { wave: 0.5 }, qy);
    const g = grow(t, T_BONUS - 0.35, 0.4);
    card(out, "purse", 220, 220, drawPurse, qx + 0.4 + cam.right.x * 0.55, qy + 0.9 + 0.2 * g, qz - 0.4 + cam.right.z * 0.55, 0.62 * g, 0.62 * g);
    burst(out, t, T_BONUS - 0.05, qx + 0.6, qy + 2.6, qz - 0.4, 1.6);
    burst(out, t, T_CLIPPERS - 0.05, qx + 1.2, qy + 2.6, qz - 3, 1.2, "#e0f0ff");
    return;
  }
  if (id === 3) { // the betting crowd round the bookmaker's board; the tallies grow on "Taeping" and "betting"
    const [qx, qy, qz] = QUAY_A, bx = qx + 3.2, bz = qz - 2.4;
    front(cam, t, out, I_BOOKIE, BOOKIE, "bookie", bx + 1.4, bz + 0.3, at(t, T_BETTING) ? "laugh" : "grin", { wave: at(t, T_SAME) ? 0.9 : 0.4 }, qy);
    const na = at(t, T_ARIEL) ? (at(t, T_BETTING) ? 9 : 6) : 3, nb = at(t, T_TAEPING) ? (at(t, T_BETTING) ? 10 : 6) : 3;
    card(out, `board${na}|${nb}`, 300, 240, (p) => drawBoard(p, na, nb), bx - 0.6, qy + 1.9, bz - 0.3, 1.5, 1.2);
    for (let k = 0; k < 6; k++) {
      const x = bx - 2.6 + (k % 3) * 1.1 + (k > 2 ? 0.5 : 0), z = bz + 1.8 + (k > 2 ? 1.1 : 0);
      front(cam, t, out, 40 + k, k % 2 ? FOLK[k] : MEN[(k >> 1) % 4], `b${k}`, x, z, at(t, T_BETTING) ? (k % 2 ? "laugh" : "grin") : at(t, T_LONDON) ? "grin" : "smile", at(t, T_BETTING) && k % 2 === 0 ? { wave: 0.9 } : {}, qy);
    }
    burst(out, t, T_TAEPING - 0.05, bx - 0.2, qy + 2.6, bz - 0.3, 1.0);
    burst(out, t, T_BETTING - 0.05, bx - 0.6, qy + 2.9, bz - 0.3, 1.6);
    return;
  }
  if (id === 4) { // dawn on the Ariel: Keay at the stern rail turns, sees something, and stares; a helmsman at the wheel
    const [kx, ky, kz] = KEAY_DECK;
    front(cam, t, out, I_KEAY, KEAY, "keay", kx, kz, at(t, T_SAIL) ? "shock" : at(t, T_KEAY) ? "stern" : "neutral", at(t, T_SAIL) ? { wave: 0.9, look: -0.5 } : { look: at(t, T_DAWN) ? -0.6 : 0.3 }, ky + bobAt(1, t, PH_ARIEL), false);
    onDeck(cam, t, out, 11, CREW[1], "c1", A, PH_ARIEL, 1.8, -14.8, at(t, T_SAIL) ? "nervous" : "neutral");
    burst(out, t, T_SAIL - 0.05, kx - 0.3, ky + 2.4, kz - 0.5, 1.2);
    return;
  }
  if (id === 5) { // astern: the far sail on the horizon, closing
    const [x, , z] = deck(T, PH_TAEPING, t, 0, 0);
    burst(out, t, T_TAEPING2 - 0.05, x, 26, z, 24);
    void T_INSTINCT;
    return;
  }
  if (id === 6) { // side by side up the Channel
    for (let k = 0; k < 2; k++) onDeck(cam, t, out, 10 + k, CREW[k], `c${k}`, A, PH_ARIEL, -2.4 + k * 4.4, 4, "grin");
    for (let k = 0; k < 2; k++) onDeck(cam, t, out, 20 + k, CREW[k + 3], `c${k + 3}`, T, PH_TAEPING, -2.4 + k * 4.4, 4, "stern");
    burst(out, t, T_SIDE - 0.05, -14, 22, 6, 14);
    return;
  }
  if (id === 7) { // off Dungeness: the Ariel hove to, rockets go up from her deck; the Taeping comes up fast behind
    GOLD = true;
    onDeck(cam, t, out, I_KEAY, KEAY, "keay", A, PH_ARIEL, -1.2, -12, at(t, T_RACES) ? "shock" : "stern", { wave: 0.8 });
    for (let k = 0; k < 3; k++) onDeck(cam, t, out, 10 + k, CREW[k], `c${k}`, A, PH_ARIEL, -2.6 + k * 1.3, 6 - k * 1.8, at(t, T_ROCKETS) ? "grin" : "nervous");
    for (const [t0, dx] of [[T_ROCKETS - 0.6, -2], [T_ROCKETS + 0.25, 3], [T_ROCKETS + 1.0, -5]] as const) {
      const u = (t - t0) / 0.6;
      if (u >= 0 && u < 1) card(out, "streak", 60, 400, drawStreak, dx * u, DECK_L + 4 + 24 * u, 4, 0.9, 6, true, -0.08 * dx);
      burst(out, t, t0 + 0.6, dx, DECK_L + 30, 4, 14, "#ffd27a");
    }
    burst(out, t, T_RACES - 0.05, T.x, 24, T.z + 6, 14, "#e0f0ff");
    void T_DUNGENESS;
    return;
  }
  if (id === 8) { // the pilot stands up in his boat alongside; Keay leans over the rail; rowers hold water
    GOLD = true;
    const [bx, , bz] = PILOT_BOAT, by = WATER_Y - 0.45 + 0.1 * Math.sin(t * 2.0) + 0.55;
    front(cam, t, out, I_PILOT, PILOT, "pilot", bx + 0.2, bz + 0.6, at(t, T_PILOT) ? "grin" : "smile", { wave: at(t, T_PILOT) ? 1.0 : 0.6 }, by, false);
    for (let k = 0; k < 2; k++) out.places.push(person(cam, who(12 + k, CREW[k + 2], `c${k + 2}`), bx - 0.1, by - 0.1, bz - 1.4 + k * 2.6 - 0.6, { side: false, mirror: false }, { mode: "sit", expr: "stern", blink: lidAt(t, 12 + k) }, {}, 1));
    onDeck(cam, t, out, I_KEAY, KEAY, "keay", A, PH_ARIEL, -2.9, 2.2, at(t, T_PILOT) ? "laugh" : "grin", { wave: 0.7 });
    onDeck(cam, t, out, 10, CREW[0], "c0", A, PH_ARIEL, -2.9, 4.6, "smile");
    burst(out, t, T_PILOT - 0.05, bx + 0.2, by + 2.4, bz + 0.6, 1.4);
    return;
  }
  if (id === 9) { // up the Thames: smoke from the tugs; the Taeping's crew wave back at the Ariel
    for (const [p, k] of [[T, 0], [A, 1]] as const) {
      const fx = p.x + 34 - 0.2, fy = WATER_Y - 0.7 + 5.6, fz = p.z;
      for (let ts = Math.floor((t - 2.4) / 0.4) * 0.4; ts <= t; ts += 0.4) { const a = t - ts; if (a >= 0 && a < 2.4) { const u = q(a / 2.4, 12); card(out, `smoke${u}`, 300, 300, (pp) => drawSmoke(pp, u), fx - a * 1.6, fy + a * 1.3, fz, 2.4 + a * 1.4, 2.4 + a * 1.4, true); } }
      splash(out, t, p.x + 34 + 5, WATER_Y + 0.6, p.z, 3, k, 1.2);
    }
    for (let k = 0; k < 3; k++) onDeck(cam, t, out, 20 + k, CREW[k + 3], `c${k + 3}`, T, PH_TAEPING, -2.4 + k * 2.4, -10, at(t, T_TUG) ? "laugh" : "grin", k === 1 ? { wave: 0.9 } : {});
    onDeck(cam, t, out, I_MACK, MACK, "mack", T, PH_TAEPING, 0.5, -14, "grin");
    burst(out, t, T_TUG - 0.05, T.x + 34, 6, T.z, 6);
    return;
  }
  if (id === 10) { // night at the gates: shut; the water too low; dockmen shake their heads, Keay waits at the bow
    GOLD = true;
    onDeck(cam, t, out, I_KEAY, KEAY, "keay", A, PH_ARIEL, 0.6, 12.5, at(t, T_LOW) ? "pained" : at(t, T_FIRST) ? "grin" : "stern", at(t, T_FIRST) && !at(t, T_LOW) ? { wave: 0.8 } : {}, drop);
    for (let k = 0; k < 2; k++) onDeck(cam, t, out, 10 + k, CREW[k], `c${k}`, A, PH_ARIEL, -2 + k * 3.6, 9.5, at(t, T_LOW) ? "nervous" : "smile", {}, drop);
    front(cam, t, out, 30, DOCKMAN[0], "d0", D(-10.5, 0, 0)[0], D(0, 0, -12.6)[2], at(t, T_LOW) ? "nervous" : "stern", at(t, T_GATES) ? { wave: 0.5 } : {}, QY);
    front(cam, t, out, 31, DOCKMAN[1], "d1", D(10.8, 0, 0)[0], D(0, 0, -15.6)[2], at(t, T_LOW) ? "pained" : "neutral", {}, QY);
    burst(out, t, T_LOW - 0.05, ...D(0, QY + 2.2, -13), 2.4);
    return;
  }
  if (id === 11) { // the Taeping slides in through her open gates; MacKinnon at the bow; the crowd cheers on "Zero"
    GOLD = true;
    onDeck(cam, t, out, I_MACK, MACK, "mack", T, PH_TAEPING, 0.4, 12.6, at(t, T_ZERO) ? "laugh" : "grin", at(t, T_ZERO) ? { wave: 1.0 } : {});
    for (let k = 0; k < 3; k++) onDeck(cam, t, out, 20 + k, CREW[k + 3], `c${k + 3}`, T, PH_TAEPING, -2.2 + k * 2.2, 9, at(t, T_ZERO) ? "laugh" : "grin", at(t, T_HIGHER) && k !== 1 ? { wave: 0.9 } : {});
    crowd(cam, t, out, 40, 8, D(-17, 0, 0)[0], D(0, 0, -20)[2], 4, 1.5, (k) => (at(t, T_ZERO) ? (k % 2 ? "laugh" : "grin") : "smile"), (k) => (at(t, T_ZERO) && k % 2 ? 0.9 : 0));
    crowd(cam, t, out, 50, 6, D(11, 0, 0)[0], D(0, 0, -20)[2], 3, 1.5, (k) => (at(t, T_ZERO) ? (k % 2 ? "grin" : "laugh") : "smile"), (k) => (at(t, T_SLIPS) && k % 2 === 0 ? 0.9 : 0));
    burst(out, t, T_ZERO - 0.05, ...D(0, 14, -16), 12);
    burst(out, t, T_SLIPS - 0.05, ...D(0, 9, -24), 7, "#e0f0ff");
    return;
  }
  if (id === 12) { // half an hour later the gates swing open and the Ariel follows in; Keay shrugs
    GOLD = true;
    onDeck(cam, t, out, I_KEAY, KEAY, "keay", A, PH_ARIEL, 0.6, 12.5, at(t, T_LATER) ? "smile_closed" : "nervous", at(t, T_LATER) ? { wave: 0.4 } : {});
    for (let k = 0; k < 2; k++) onDeck(cam, t, out, 10 + k, CREW[k], `c${k}`, A, PH_ARIEL, -2 + k * 3.6, 9, "nervous");
    front(cam, t, out, 30, DOCKMAN[0], "d0", D(12.5, 0, 0)[0], D(0, 0, -10)[2], "stern", { wave: 0.6 }, QY);
    burst(out, t, T_LATER - 0.05, ...D(0, 9, 14), 4, "#e0f0ff");
    void T_FOLLOWS;
    return;
  }
  if (id === 13) { // the owners: one purse, then on "split" two, one in each hand
    GOLD = true;
    const [ox, oy, oz] = OWNERS_AT, rx = cam.right.x, rz = cam.right.z;
    front(cam, t, out, I_OA, OWNER_A, "oa", ox - rx * 0.75, oz - rz * 0.75, at(t, T_SPLIT) ? "grin" : at(t, T_OWNERS) ? "stern" : "neutral", at(t, T_SPLIT) ? { wave: 0.6 } : { look: 0.5 }, oy);
    front(cam, t, out, I_OB, OWNER_B, "ob", ox + rx * 0.75, oz + rz * 0.75, at(t, T_SPLIT) ? "laugh" : at(t, T_OWNERS) ? "stern" : "neutral", at(t, T_SPLIT) ? { wave: 0.6 } : { look: -0.5 }, oy);
    const sp = smooth((t - (T_SPLIT - 0.1)) / 0.35), g = grow(t, T_OWNERS - 0.2, 0.4);
    for (const s of [-1, 1]) card(out, "purse", 220, 220, drawPurse, ox + rx * s * 0.62 * sp, oy + 0.62 + 0.15 * sp, oz + rz * s * 0.62 * sp + 0.2, (0.6 - 0.12 * sp) * g, (0.6 - 0.12 * sp) * g);
    burst(out, t, T_SPLIT - 0.05, ox, oy + 2.5, oz + 0.2, 1.4);
    void T_BONUS2;
    return;
  }
  if (id === 14) { // days later: the quay heaped with chests, merchants glum; the price board's arrow drops
    const [qx, qy, qz] = QUAY_A;
    for (let k = 0; k < 5; k++) front(cam, t, out, 30 + k, k % 2 ? FOLK[k] : MEN[(k >> 1) % 4], `g${k}`, qx - 3.5 + k * 1.5, qz + 1.4 - (k % 2) * 0.8, at(t, T_FELL) ? (k % 2 ? "pained" : "shock") : at(t, T_FLOODED) ? "nervous" : "stern", {}, qy);
    const u = smooth((t - (T_FELL - 0.15)) / 0.4) * 0.8 + 0.2 * smooth((t - (T_PRICE - 0.2)) / 0.4);
    card(out, `price${q(u, 20)}`, 260, 300, (p) => drawPrice(p, q(u, 20)), qx + 2.0, qy + 1.55, qz + 0.2, 1.3, 1.5);
    burst(out, t, T_FLOODED - 0.05, qx - 2, qy + 3.6, qz - 3, 3);
    burst(out, t, T_FELL - 0.05, qx + 2.0, qy + 2.6, qz + 0.2, 1.6, "#e0f0ff");
    void T_THREE;
    return;
  }
  // id 15 (end, golden): Keay on the basin quay with a cup of the new tea, the two ships behind; he tastes it
  GOLD = true;
  const [kx, ky, kz] = KEAY_QUAY, close = t >= F_CLOSE / FPS;
  front(cam, t, out, I_KEAY, KEAY, "keay", kx, kz, at(t, T_CHEAPER) ? "pained" : at(t, T_WON) ? "stern" : "smile", { look: -0.3 }, ky);
  const lift = smooth((t - (T_WON - 0.3)) / 0.4);
  card(out, "cup", 200, 200, (p) => drawCup(p, 0.8), kx + cam.right.x * 0.42, ky + 1.1 + 0.28 * lift, kz + cam.right.z * 0.42 - 0.15, 0.36, 0.36);
  for (let k = 0; k < 4; k++) front(cam, t, out, 10 + k, CREW[k], `c${k}`, kx - 5 + k * 1.4, kz + 3.2 + (k % 2) * 0.8, "smile", k % 2 ? { mode: "sit" } : {}, ky);
  if (!close) burst(out, t, T_WORLD - 0.05, kx - 1, 18, kz + 40, 14);
  burst(out, t, T_CHEAPER - 0.05, kx + 0.35, ky + 2.1, kz, 0.9, "#e0f0ff");
  void INK;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  GOLD = SHOTS[id - 1].light === "golden";
  scene(id, t, cam, out);
  return out;
};
