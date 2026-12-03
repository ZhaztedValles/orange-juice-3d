// The cast and hand-drawn effects of "A Girl Pressed One Key and New York's River Leapt a Hundred Feet": Mary Newton (a girl in a blue dress and bonnet),
// her father General John Newton (army blue, white whiskers), the miners (caps, shirt sleeves), the crowds on the quay,
// a girl at her sandcastle, a boy with a drum, the passers-by of a far-off street and a newsboy. The drawn things: her
// hand on the key, the general's plan of the rock with its tunnels, eddy rings and spray on the reefs, picks, a drill
// steel, sticks of explosive and their crate, rumble lines, the spray and puffs of the blast, a pail and spade, a quilt
// over a drum and its sticks, the newspaper (a picture of the blast, no words). Cards that arrive mid-shot grow in
// (never pop), or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, INK, townsfolk, fxBurst, fxPuff, fxSplash, fxRing } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  SHOTS, T, ROCK, REEFS, SHIP, WATER_Y, DECK, TABLE, MARY_AT, NEWTON_AT, NEWTON_QUAY, KID_AT, KID_AT2, DRUMMER_AT, NEWSBOY, CASTLE,
  STREET, smooth, clamp01, heaveAt, swellAt, shipX,
  T_KEY, T_SKY, T_CAUGHT, T_ARMY, T_NEWTON, T_PROUD, T_BELOW, T_SHAFT, T_TUNNELS, T_FLOOD, T_HONEY, T_PILLARS,
  T_DRILLED, T_HOLES, T_PACKED, T_TONS, T_EXPLOSIVE, T_CROWDED, T_MARY, T_KEY2, T_BRACED, T_THUNDER, T_HEARD, T_DULL, T_BOOM,
  T_ROSE, T_FEET, T_SANDCASTLE, T_INSIDES, T_SCOOPED, T_KICK, T_DROPS, T_MUFFLES, T_BANG, T_BLANKET, T_DRUM,
  T_SHAKE, T_PRINCETON, T_TIMES, T_FRONT, T_ARMY2, T_FINGER, T_JOB,
} from "./story";

const MARY: Outfit = { jacket: "#5a8fc2", pants: "#3b3f52", boots: "#2a2420", hat: "bonnet", dress: "#6fa0d0", skin: SKINS[0], build: "kid" };
const NEWTON: Outfit = { jacket: "#2a3550", pants: "#2e3448", boots: "#1e1a18", hat: "hair", hair: "#d8d2c8", skin: SKINS[1], moustache: "#e8e4dc", build: "stout", buttons: "#e8c45a", belt: "#c8a24a" };
const MINERS: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => ({
  jacket: ["#c8b08a", "#9a7a5a", "#b8a890", "#7a6a5a", "#a88a6a", "#8a8a7a"][v], pants: ["#4a4a52", "#3a3a40", "#5a4a3a"][v % 3],
  boots: "#2a2420", hat: "cap", cap: ["#3a3430", "#5a4a3a", "#2e3036"][v % 3], skin: SKINS[v % 4], moustache: v % 3 === 1 ? "#4a3426" : undefined,
}));
const GENTS: Outfit[] = [0, 1, 2, 3].map((v) => ({
  jacket: ["#2e3448", "#4a2e3a", "#2e4a3e", "#5a3a2a"][v], pants: "#2a2c36", boots: "#1e1a18", hat: v % 2 ? "tophat" : "cap", cap: "#3a3430",
  skin: SKINS[(v + 1) % 4], moustache: v % 2 ? "#4a3426" : undefined, buttons: "#e8c45a", build: v === 0 ? "stout" : undefined,
}));
const FOLK: Outfit[] = [...[0, 1, 2, 3, 4, 5].map((v) => townsfolk(v)), ...GENTS];
const SANDGIRL: Outfit = { jacket: "#d9a441", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a", dress: "#e8b85a", skin: SKINS[2], build: "kid" };
const DRUMBOY: Outfit = { jacket: "#b8463c", pants: "#3b5b9a", boots: "#2a2420", hat: "cap", cap: "#2e3448", skin: SKINS[3], build: "kid" };
const NEWSBOY_O: Outfit = { jacket: "#7a6a5a", pants: "#4a4a52", boots: "#2a2420", hat: "cap", cap: "#5a4a3a", skin: SKINS[1], build: "kid" };
const I_MARY = 1, I_NEWTON = 2, I_SANDGIRL = 5, I_DRUMBOY = 6, I_NEWSBOY = 7;

// ---------------- drawings ----------------
/** a girl's hand, fingers together, pressing (120 x 100) */
const drawHand = (p: Pen) => { p.poly([[14, 30], [70, 18], [104, 34], [108, 60], [90, 80], [30, 82], [12, 60]], SKINS[0], 6); p.stroke([[60, 34], [96, 46]], 4, "#d9a088"); p.stroke([[58, 52], [98, 60]], 4, "#d9a088"); };
/** the general's plan (260 x 160): the rock above the water line, the grid of galleries and pillars below */
const drawPlan = (p: Pen) => {
  p.poly([[8, 14], [252, 8], [254, 152], [6, 154]], "#f2ead2", 6);
  p.stroke([[16, 62], [244, 62]], 5, "#3f6fb5");
  p.poly([[60, 62], [90, 36], [150, 30], [196, 44], [214, 62]], "#a89a86", 4);
  p.poly([[50, 62], [224, 62], [214, 138], [60, 138]], "#c9bfae", 4);
  for (let x = 66; x < 210; x += 26) for (let y = 74; y < 130; y += 20) p.poly([[x, y], [x + 12, y], [x + 12, y + 10], [x, y + 10]], "#5a5450", 2);
};
/** a stick of explosive (60 x 180): red paper, a fuse wire */
const drawStick = (p: Pen) => { p.poly([[14, 30], [46, 30], [46, 170], [14, 170]], "#c9373a", 6); p.stroke([[30, 30], [34, 8]], 4, INK); };
/** a crate of explosive (240 x 180): planks, the sticks showing on top */
const drawCrate = (p: Pen) => {
  for (let k = 0; k < 6; k++) p.poly([[28 + k * 30, 20], [52 + k * 30, 20], [52 + k * 30, 70], [28 + k * 30, 70]], "#c9373a", 4);
  p.poly([[10, 56], [230, 56], [226, 172], [14, 172]], "#a8744a", 7);
  p.stroke([[16, 112], [224, 112]], 5, "#7d5234");
};
/** a drill steel (40 x 260) */
const drawSteel = (p: Pen) => p.stroke([[20, 10], [20, 250]], 10, "#7a7e88");
/** rumble lines (300 x 200): three curved strokes */
const drawRumble = (p: Pen, k: number) => { for (let i = 0; i < 3; i++) p.arc(150, 100, 60 + i * 34 + k * 6, 40 + i * 20, 200, 340, 9 - i * 2, "#fff3b0"); };
/** a pail and a spade (260 x 200) */
const drawPail = (p: Pen) => {
  p.poly([[20, 60], [130, 60], [116, 190], [34, 190]], "#3f8fd0", 7); p.arc(75, 60, 55, 50, 180, 360, 5, INK);
  p.stroke([[200, 190], [228, 40]], 9, "#a07a4a"); p.poly([[176, 190], [228, 176], [236, 198], [180, 198]], "#e2453c", 5);
};
/** a drum under a thick patchwork quilt (300 x 260) */
const drawQuiltDrum = (p: Pen) => {
  p.poly([[70, 140], [230, 140], [230, 240], [70, 240]], "#f1ece0", 8);
  p.poly([[62, 222], [238, 222], [238, 246], [62, 246]], "#c9373a", 7);
  p.poly([[20, 170], [60, 70], [150, 40], [240, 70], [280, 170], [240, 190], [150, 176], [60, 190]], "#7b5ac9", 9);
  p.stroke([[60, 70], [100, 180]], 5, "#d9a441"); p.stroke([[150, 40], [150, 176]], 5, "#d9a441"); p.stroke([[240, 70], [200, 182]], 5, "#d9a441");
  p.stroke([[40, 120], [260, 120]], 5, "#d9a441");
};
/** a drumstick (40 x 200) */
const drawStickD = (p: Pen) => { p.stroke([[20, 190], [20, 30]], 9, "#a07a4a"); p.ell(20, 24, 13, 13, "#f1ece0", 5); };
/** an open newspaper (300 x 220): columns of grey lines and a picture of the white water over the river; no words */
const drawPaper = (p: Pen) => {
  p.poly([[10, 20], [290, 10], [292, 210], [8, 214]], "#f4efe2", 6);
  p.poly([[24, 34], [276, 28], [278, 130], [24, 134]], "#dfe8f0", 4);
  p.poly([[24, 112], [278, 108], [278, 130], [24, 134]], "#4a8fd0", 3);
  p.poly([[96, 112], [110, 70], [130, 42], [150, 30], [172, 44], [190, 72], [204, 110]], "#ffffff", 5);
  for (let y = 150; y < 204; y += 14) { p.stroke([[24, y], [140, y]], 5, "#9a948a"); p.stroke([[158, y], [276, y]], 5, "#9a948a"); }
};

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
/** a looping splash card, phase-shifted per index */
const splash = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, i = 0) => {
  if (t < t0 - 0.07) return;
  const u = ((t - t0) * 1.6 + i * 0.37) % 1, uq = q(u, 12), g = grow(t, t0, 0.3);
  card(out, `splash${uq}`, 400, 400, (pn) => fxSplash(pn, uq), x, y, z, s * g, s * g, true);
};
/** looping eddy rings lying flat on the water */
const ring = (out: Stage, t: number, x: number, z: number, s: number, i: number) => {
  const u = (t * 0.6 + i * 0.29) % 1, uq = q(u, 12);
  out.fx.push({ key: `ring${uq}`, cw: 400, ch: 400, draw: (pn) => fxRing(pn, uq), x, y: WATER_Y + 0.04, z, w: s, h: s, soft: true, flat: true });
};
const rumble = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number) => {
  for (let k = 0; k < 3; k++) {
    const u = clamp01((t - t0 - k * 0.35) / 0.6);
    if (u > 0 && u < 1) { const kq = q(u, 6); card(out, `rumble${kq}`, 300, 200, (p) => drawRumble(p, kq), x, y + 0.2 * k, z, s, s * 0.65, true); }
  }
};
const L = (x: number, z: number): [number, number] => { const p = T(x, 0, z); return [p[0], p[2]]; };

/** the crowd on the quay: rows behind the quay edge, the stand left clear; expressions per beat */
const CROWD: [number, number, number][] = [];
for (let row = 0; row < 4; row++) for (let x = -44 + (row % 2) * 0.8; x < 44; x += 1.55) {
  if (x > -18.5 && x < -9.5) continue;
  if (row === 0 && x > 19.5 && x < 23.5) continue;
  CROWD.push([x + 0.3 * Math.sin(x * 3.1), -1.4 - row * 1.5 - 0.3 * Math.cos(x * 2.3), CROWD.length]);
}
const crowd = (cam: CamInfo, t: number, out: Stage, exprAt: (n: number) => Expr, near: number, wave = -1) => {
  for (const [x, z, n] of CROWD) {
    const dx = x - cam.pos.x, dz = z - cam.pos.z, d = Math.hypot(dx, dz);
    if (d > 120) continue;
    const i = 100 + n, o = FOLK[n % FOLK.length], ex = exprAt(n);
    const extra: FrontOpts = wave >= 0 && n % 3 === 0 ? { wave: wave + 0.3 * Math.sin(t * 6 + n) } : {};
    out.places.push(person(cam, who(i, o, `c${n % FOLK.length}`), x, 0, z, { side: false, mirror: false }, { mode: "stand", expr: ex, blink: d < near ? lidAt(t, i) : false, ...extra }, {}, 1));
    if (d < near) blob(out, x, 0, z, 1);
  }
};
/** Mary and the general on the stand; her hand comes down on the key at `press` */
const stand = (cam: CamInfo, t: number, out: Stage, press: number, mary: Expr, newton: Expr, maryX: FrontOpts = {}, newtonX: FrontOpts = {}) => {
  front(cam, t, out, I_MARY, MARY, "mary", MARY_AT[0], MARY_AT[2], mary, maryX, DECK);
  front(cam, t, out, I_NEWTON, NEWTON, "newton", NEWTON_AT[0], NEWTON_AT[2], newton, newtonX, DECK);
  if (press > 0) {
    const down = smooth((t - press + 0.2) / 0.2);
    card(out, "hand", 120, 100, drawHand, TABLE[0] - 0.4, DECK + 1.02 - 0.05 * down, TABLE[2] - 0.02, 0.16, 0.13);
  }
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  if (id === 1) { // hook: Mary at the key, the general beside her; she presses on "key"
    stand(cam, t, out, T_KEY, at(t, T_KEY) ? "grin" : "nervous", at(t, T_KEY) ? "stern" : "smile", {}, { look: -0.5 });
    burst(out, t, T_KEY - 0.05, TABLE[0] - 0.4, DECK + 1.1, TABLE[2], 0.7);
    crowd(cam, t, out, (n) => (n % 3 ? "nervous" : "neutral"), 30);
    return;
  }
  if (id === 2) { // the whole river heaves up over the rock; the crowd stares
    crowd(cam, t, out, (n) => (at(t, T_SKY) ? (n % 2 ? "shock" : "relief_open") : "nervous"), 30);
    const h = heaveAt(2, t), [x, , z] = ROCK;
    for (let k = 0; k < 5; k++) splash(out, t, 4.4, x - 20 + k * 10, WATER_Y + 1 + 3 * h, z - 22, 10 * (0.5 + 0.5 * h), k);
    for (let k = 0; k < 4; k++) puff(out, t, 4.45 + k * 0.2, x - 18 + k * 12, WATER_Y + 18 * h + (k % 2) * 4, z - 4, 13, 1.5);
    return;
  }
  if (id === 3) { // Hell Gate from above: eddies round the reefs; the ship strikes one on "caught"
    REEFS.forEach(([x, z, s], k) => { ring(out, t, x + 3, z + 2, 7 + s * 2, k); ring(out, t, x - 2, z - 3, 5 + s, k + 3); });
    ring(out, t, ROCK[0] - 22, ROCK[2] + 8, 12, 9); ring(out, t, ROCK[0] + 24, ROCK[2] - 6, 14, 10);
    const sx = shipX(t) + 6.5;
    burst(out, t, T_CAUGHT - 0.05, sx, WATER_Y + 2.2, SHIP[2], 7, "#e0f0ff");
    splash(out, t, T_CAUGHT - 0.05, sx, WATER_Y + 1.2, SHIP[2], 5, 0);
    return;
  }
  if (id === 4) { // General Newton on the quay with his plan; a burst of pride on "proud"
    const [x, , z] = NEWTON_QUAY;
    front(cam, t, out, I_NEWTON, NEWTON, "newton", x, z, at(t, T_PROUD) ? "grin" : at(t, T_NEWTON) ? "smile" : "stern", { look: 0.4 });
    const g = 0.6 + 0.4 * grow(t, T_PROUD - 0.3, 0.4);
    card(out, "plan", 260, 160, drawPlan, x + cam.right.x * 0.55, 1.2, z + cam.right.z * 0.55 + 0.2, 0.75 * g, 0.46 * g);
    burst(out, t, T_PROUD - 0.05, x, 2.3, z, 1.4);
    for (let k = 0; k < 3; k++) walker(cam, t, out, 60 + k, FOLK[k + 6], `f${k + 6}`, 14 - k * 3 + 0.9 * (t - 11), -8.6 - (k % 2) * 1.6, 1, 0, (t * 1.4 + k * 0.3) % 1, "neutral");
    void T_ARMY;
    return;
  }
  if (id === 5) { // Flood Rock from the water: men climb down into the shaft shed; a ring of eddies
    const [x, , z] = ROCK;
    for (let k = 0; k < 3; k++) front(cam, t, out, 20 + k, MINERS[k], `m${k}`, x - 4 + k * 1.3, z - 3.0 - (k % 2) * 0.6, k === 1 ? "stern" : "neutral", { prop: ["hammer", 0.2] }, 1.35, false);
    ring(out, t, x - 26, z - 6, 10, 1); ring(out, t, x + 26, z - 4, 12, 2);
    burst(out, t, T_BELOW - 0.05, x - 4, 4.6, z - 2, 4.2);
    return;
  }
  if (id === 6) { // in the mine at the foot of the shaft: picks at the rock face, the carts roll out
    for (let k = 0; k < 3; k++) {
      const [x, z] = L(-3.9 + k * 0.9, 14.8 - (k % 2) * 0.5), sw = (Math.sin(t * 5 + k * 2) + 1) / 2;
      front(cam, t, out, 20 + k, MINERS[k], `m${k}`, x, z, k === 1 ? "stern" : "neutral", { prop: ["hammer", q(sw, 6)] });
    }
    const [lx, lz] = L(-4.3, 9.4);
    front(cam, t, out, 23, MINERS[3], "m3", lx, lz, at(t, T_TUNNELS) ? "grin" : "neutral", { wave: 0.4 });
    burst(out, t, T_TUNNELS - 0.05, ...([L(-3, 15.4)].map(([a, b]) => [a, 1.8, b])[0] as [number, number, number]), 1.6);
    void T_SHAFT; void T_FLOOD;
    return;
  }
  if (id === 7) { // the hall of pillars: miners with lanterns along the aisles; bursts on "honeycomb" and "pillars"
    for (let k = 0; k < 4; k++) { const [x, z] = L(-9 + (k % 2) * 6 + 0.2, 10 + k * 6.2); walker(cam, t, out, 20 + k, MINERS[k], `m${k}`, x, z - 0.8 * t + 18, 0, -1, (t * 1.3 + k * 0.27) % 1, "neutral"); }
    burst(out, t, T_HONEY - 0.05, ...([L(-9, 22)].map(([a, b]) => [a, 2.4, b])[0] as [number, number, number]), 3.4);
    burst(out, t, T_PILLARS - 0.05, ...([L(-6, 13)].map(([a, b]) => [a, 2.6, b])[0] as [number, number, number]), 2.2);
    return;
  }
  if (id === 8) { // drilling and packing a pillar: one holds the steel, one swings the hammer; sticks go into the holes
    const [x0, z0] = L(-0.4, 17.05), [x1, z1] = L(0.75, 16.95), sw = (Math.sin(t * 6) + 1) / 2;
    front(cam, t, out, 20, MINERS[0], "m0", x0, z0, "stern", {});
    card(out, "steel", 40, 260, drawSteel, x0 + 0.18, 1.3, z0 + 0.2, 0.05, 0.62, false, -1.2);
    if (t < T_PACKED - 0.3) front(cam, t, out, 21, MINERS[1], "m1", x1, z1, "neutral", { prop: ["hammer", q(sw, 6)] });
    else front(cam, t, out, 21, MINERS[1], "m1", x1, z1, at(t, T_EXPLOSIVE) ? "grin" : "nervous", { wave: 0.5 });
    const [cx, cz] = L(1.7, 16.2);
    card(out, "crate", 240, 180, drawCrate, cx, 0.4, cz, 0.7, 0.52);
    for (let k = 0; k < 4; k++) {
      const t0 = T_PACKED - 0.2 + k * 0.45, u = clamp01((t - t0) / 0.35), [hx, hz] = L(-0.7 + (k % 3) * 0.7, 17.75);
      if (t > t0 - 0.07) card(out, "stick", 60, 180, drawStick, cx + (hx - cx) * u, 0.7 + (0.8 + (k % 2) * 0.9 - 0.7) * u, cz + (hz - 0.05 - cz) * u, 0.07, 0.2, false, 1.57 * u);
    }
    burst(out, t, T_DRILLED - 0.05, x0 + 0.3, 1.3, z0 + 0.4, 0.8);
    burst(out, t, T_EXPLOSIVE - 0.05, cx, 0.8, cz, 1.4, "#ffd2b0");
    void T_HOLES; void T_TONS;
    return;
  }
  if (id === 9) { // the packed quay; the crowd cheers and waves on "crowded"
    crowd(cam, t, out, (n) => (n % 4 === 0 ? "grin" : n % 4 === 1 ? "smile" : "neutral"), 25, at(t, T_CROWDED) ? 0.6 : -1);
    stand(cam, t, out, 0, "smile", "stern");
    return;
  }
  if (id === 10) { // Mary close at the key; she presses on "key"
    stand(cam, t, out, T_KEY2, at(t, T_KEY2) ? "grin" : at(t, T_MARY) ? "nervous" : "neutral", "stern", {}, { look: -0.5 });
    burst(out, t, T_KEY2 - 0.05, TABLE[0] - 0.4, DECK + 1.1, TABLE[2], 0.6);
    crowd(cam, t, out, () => "nervous", 30);
    return;
  }
  if (id === 11) { // the crowd braces, then the dull boom: rumble lines over the rock, puzzled faces
    crowd(cam, t, out, (n) => (at(t, T_DULL) ? (n % 2 ? "dazed" : "relief_open") : at(t, T_BRACED) ? (n % 2 ? "nervous" : "pained") : "neutral"), 30);
    const [x, , z] = ROCK, s = swellAt(11, t);
    rumble(out, t, T_HEARD, x, WATER_Y + 4, z, 16);
    if (s > 0.01) puff(out, t, T_BOOM - 0.1, x, WATER_Y + 2, z, 10, 1.4);
    void T_THUNDER;
    return;
  }
  if (id === 12) { // nine acres of river rise about a hundred feet; spray all round, the crowd's hats go up
    crowd(cam, t, out, (n) => (at(t, T_ROSE) ? (n % 3 ? "shock" : "laugh") : "relief_open"), 30, at(t, T_FEET) ? 0.7 : -1);
    stand(cam, t, out, 0, at(t, T_ROSE) ? "laugh" : "shock", at(t, T_FEET) ? "grin" : "shock");
    const h = heaveAt(12, t), [x, , z] = ROCK;
    for (let k = 0; k < 6; k++) splash(out, t, 40.8, x - 24 + k * 9.5, WATER_Y + 1.5 + 4 * h, z - 22, 11 * (0.4 + 0.6 * h), k);
    for (let k = 0; k < 5; k++) puff(out, t, 41.0 + k * 0.4, x - 20 + k * 10, WATER_Y + 20 * h + (k % 2) * 5, z - 4, 14, 1.8);
    burst(out, t, T_FEET - 0.05, x, WATER_Y + 30, z, 22, "#ffffff");
    return;
  }
  if (id === 13) { // the analogy: a girl kneels by her sandcastle; she scoops out its insides
    const [x, , z] = KID_AT;
    front(cam, t, out, I_SANDGIRL, SANDGIRL, "sand", x, z, at(t, T_SCOOPED) ? "grin" : "smile", at(t, T_INSIDES) ? { wave: 0.2 + 0.3 * Math.abs(Math.sin(t * 4)) } : { look: -0.5 }, 0.25);
    card(out, "pail", 260, 200, drawPail, CASTLE[0] - 0.95, 0.5, CASTLE[2] + 0.2, 0.5, 0.38);
    burst(out, t, T_SANDCASTLE - 0.05, CASTLE[0], 0.95, CASTLE[2], 0.9);
    for (let k = 0; k < 3; k++) puff(out, t, T_SCOOPED - 0.2 + k * 0.25, CASTLE[0] - 0.1 + k * 0.1, 0.35, CASTLE[2] + 0.35, 0.25, 0.6);
    return;
  }
  if (id === 14) { // the kick: her foot taps the thin pillars; the roof drops in a puff of sand
    const [x, , z] = KID_AT2;
    front(cam, t, out, I_SANDGIRL, SANDGIRL, "sand", x, z, at(t, T_DROPS) ? "laugh" : at(t, T_KICK) ? "grin" : "smile", {}, 0.25);
    burst(out, t, T_KICK - 0.05, CASTLE[0] + 0.4, 0.4, CASTLE[2] + 0.2, 0.5);
    puff(out, t, T_DROPS - 0.1, CASTLE[0], 0.35, CASTLE[2] + 0.2, 0.7, 1.0);
    puff(out, t, T_DROPS, CASTLE[0] - 0.3, 0.3, CASTLE[2] + 0.1, 0.5, 0.9);
    return;
  }
  if (id === 15) { // a boy beats a drum under a quilt: the bang comes out as a tiny puff
    const [x, , z] = DRUMMER_AT, beat = Math.abs(Math.sin(t * 5));
    front(cam, t, out, I_DRUMBOY, DRUMBOY, "drum", x, z - 0.4, at(t, T_DRUM) ? "laugh" : at(t, T_BANG) ? "dazed" : "grin", {});
    card(out, "qdrum", 300, 260, drawQuiltDrum, x + cam.right.x * 0.1, 0.55, z + 0.35, 0.95, 0.82);
    card(out, "dstick", 40, 200, drawStickD, x - 0.35, 0.95 + 0.15 * beat, z + 0.45, 0.07, 0.36, false, 0.5);
    card(out, "dstick", 40, 200, drawStickD, x + 0.35, 0.95 + 0.15 * (1 - beat), z + 0.45, 0.07, 0.36, false, -0.5);
    puff(out, t, T_BANG - 0.05, x, 0.95, z + 0.4, 0.35, 0.6);
    burst(out, t, T_DRUM - 0.05, x, 1.6, z + 0.2, 0.9);
    void T_MUFFLES; void T_BLANKET;
    return;
  }
  if (id === 16) { // a quiet far-off street: the shake rattles a cup and the sign; then a newsboy holds up the front page
    const [sx, , sz] = STREET;
    for (let k = 0; k < 2; k++) front(cam, t, out, 80 + k, FOLK[k + 1], `f${k + 1}`, sx - 2.6 + k * 1.4, sz - 2.2 - k * 0.5, at(t, T_SHAKE) ? (k ? "shock" : "nervous") : "smile", {});
    rumble(out, t, T_SHAKE, sx - 1.5, 3.2, sz - 3, 3.2);
    const [nx, , nz] = NEWSBOY, g = grow(t, T_TIMES - 0.3, 0.5);
    front(cam, t, out, I_NEWSBOY, NEWSBOY_O, "newsboy", nx, nz, at(t, T_FRONT) ? "laugh" : "grin", { wave: 0.6 + 0.2 * g });
    card(out, "paper", 300, 220, drawPaper, nx + cam.right.x * 0.1, 1.55 + 0.2 * g, nz + 0.35, 0.8 * (0.4 + 0.6 * g), 0.58 * (0.4 + 0.6 * g));
    burst(out, t, T_FRONT - 0.05, nx, 2.1, nz + 0.2, 1.6);
    void T_PRINCETON;
    return;
  }
  // id 17 (end, golden): calm water where the rock stood; the crowd drifts home; Mary lifts one finger on "finger"
  crowd(cam, t, out, (n) => (n % 3 ? "smile" : "smile_closed"), 30);
  for (let k = 0; k < 4; k++) walker(cam, t, out, 60 + k, MINERS[k], `m${k}`, -2 + k * 1.4 - 0.9 * (t - 60), -1.0 - (k % 2) * 0.5, -1, 0, (t * 1.4 + k * 0.3) % 1, "grin");
  stand(cam, t, out, 0, at(t, T_FINGER) ? "grin" : "smile", at(t, T_JOB) ? "laugh" : "grin", at(t, T_FINGER) ? { wave: 0.9 } : {});
  burst(out, t, T_FINGER - 0.05, MARY_AT[0] + 0.3, DECK + 1.5, MARY_AT[2] + 0.1, 0.8, "#ffe2b0");
  void T_ARMY2; void fxSplash; void T_HONEY; void NEWTON_AT;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
