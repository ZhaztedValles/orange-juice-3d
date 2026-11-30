// The cast and hand-drawn props of "Ten Thousand Skaters Started This Race in 1963" (Friesland, 1963): Reinier
// Paping (navy jacket, red woolly cap), the skaters in their caps and scarves, the crowds on the banks, a stall woman
// and a skater with his soup, the stranger with the coat, a boy at the thin ice. The drawn props: a thermometer, a
// question mark, frost flakes, the wind, a bowl of soup and its steam, the warm glow around a skater, the coat, a
// crack in the ice and a winner's wreath. Every prop is an unlit ink-outlined drawing; cards that arrive mid-shot
// grow in slowly or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, KID, fxBurst, fxPuff } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  D0, TOP, CW, SHOTS, smooth, PACK, STRING, DAWN, WINDG, LEADERS, LIE, STALL, SHIV, THIN_X, F_GLARE, F_STRANGER,
  papX, leadX, windX, cuX, guX, fin2X, fin13X, merc,
  T_THOUSAND, T_STARTED, T_HUNDRED, T_END, T_ONE, T_EIGHTEEN, T_DEEP, T_THEN, T_WIND, T_BLEW, T_WHITE, T_TOES, T_GLARE, T_BLIND,
  T_WHY, T_COLDER, T_SOUP, T_BLOWING, T_SO, T_GUST, T_STRIPS, T_FROST, T_ONEBY, T_THOUSANDS, T_STEPPED, T_BROKE, T_ALONE,
  T_LAY, T_LEGS, T_AIR, T_COAT, T_HE, T_WON, T_AND, T_THICK, T_YEARS, T_SO2, T_LIEDOWN, T_HARDEST,
} from "./story";

const PAPING: Outfit = { jacket: "#24324f", pants: "#2a2a34", boots: "#1e1a1e", hat: "cap", cap: "#c0402e", skin: SKINS[0] };
const SK_COATS = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9", "#a8432f", "#4a5a72"];
const SK_CAPS = ["#e8dcc0", "#2f4a6a", "#c8402e", "#3a3440", "#d9a441", "#e8dcc0", "#2f5a46", "#c25a7a"];
const SKATERS: Outfit[] = SK_COATS.map((c, v) => ({ jacket: c, pants: v % 3 ? "#3b3f52" : "#4a4a52", boots: "#2a2228", hat: v % 4 === 3 ? "hair" : "cap", cap: SK_CAPS[v], hair: "#5a3b2a", moustache: v === 6 ? "#5a3a2a" : undefined, skin: SKINS[v % 4] }));
const STRANGER: Outfit = { jacket: "#6a5a48", pants: "#4a4a52", boots: "#3a2a20", hat: "cap", cap: "#4f4438", moustache: "#4a3020", build: "stout", skin: SKINS[2] };
const STALL_W: Outfit = { jacket: "#8c3b4a", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#d9a441", skin: SKINS[1] };
const INKC = "#241726";

// ---------------- drawings ----------------
/** a thermometer (160 x 512): glass tube, bulb, tick marks, red mercury up to level m (0..1) */
const drawTherm = (m: number) => (p: Pen) => {
  const g = p.g;
  g.lineJoin = "round"; g.lineWidth = 12; g.strokeStyle = INKC; g.fillStyle = "#eef3f8";
  g.beginPath(); g.moveTo(56, 420); g.lineTo(56, 60); g.arc(80, 60, 24, Math.PI, 0); g.lineTo(104, 420); g.closePath(); g.fill(); g.stroke();
  p.ell(80, 450, 50, 50, "#d6453a", 12);
  const top = 400 - m * 300 - 40;
  g.fillStyle = "#d6453a"; g.fillRect(68, top, 24, 430 - top);
  g.strokeStyle = INKC; g.lineWidth = 6;
  for (let y = 100; y <= 380; y += 40) { g.beginPath(); g.moveTo(104, y); g.lineTo(130, y); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(62, 70, 6, 300);
};
/** a big question mark (160 x 220) */
const drawQ = (p: Pen) => {
  const g = p.g; g.font = "bold 200px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 14; g.strokeStyle = INKC; g.strokeText("?", 80, 116); g.fillStyle = "#f0b83a"; g.fillText("?", 80, 116);
};
/** a frost flake (128 x 128): six white spokes with ink edges */
const drawFlake = (p: Pen) => {
  const g = p.g; g.lineCap = "round";
  for (const [w, c] of [[16, INKC], [8, "#f4f8fc"]] as const) {
    g.strokeStyle = c; g.lineWidth = w; g.beginPath();
    for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3; g.moveTo(64 - 46 * Math.cos(a), 64 - 46 * Math.sin(a)); g.lineTo(64 + 46 * Math.cos(a), 64 + 46 * Math.sin(a)); }
    g.stroke();
  }
};
/** the wind (300 x 160): three curling strokes */
const drawBreeze = (p: Pen) => {
  const g = p.g; g.lineCap = "round";
  for (const [y, l] of [[40, 230], [84, 260], [126, 200]] as const) {
    for (const [w, c] of [[18, INKC], [9, "#dfeefa"]] as const) {
      g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(20, y); g.lineTo(20 + l - 30, y);
      g.arc(20 + l - 30, y - 18, 18, Math.PI / 2, -Math.PI * 0.9, true); g.stroke();
    }
  }
};
/** a bowl of hot soup (240 x 150) */
const drawBowl = (p: Pen) => {
  const g = p.g; g.lineJoin = "round"; g.lineWidth = 10; g.strokeStyle = INKC;
  g.fillStyle = "#d98a3a"; g.beginPath(); g.ellipse(120, 52, 100, 22, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#3f6fb5"; g.beginPath(); g.moveTo(20, 52); g.quadraticCurveTo(26, 138, 120, 140); g.quadraticCurveTo(214, 138, 220, 52);
  g.quadraticCurveTo(120, 84, 20, 52); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(40, 72, 14, 36);
};
/** the warm layer around a skater (256 x 256): a soft orange glow ring */
const drawGlow = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 126);
  gr.addColorStop(0, "rgba(255,170,80,.62)"); gr.addColorStop(0.6, "rgba(255,160,70,.5)"); gr.addColorStop(1, "rgba(255,150,60,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};
/** the stranger's coat (220 x 280): a long brown overcoat held up by the collar */
const drawCoat = (p: Pen) => {
  p.poly([[70, 20], [150, 20], [196, 70], [210, 268], [10, 268], [24, 70]], "#7a5a3a", 10);
  p.poly([[110, 24], [96, 120], [110, 262], [124, 120]], "#5e4430", 6);
  for (const y of [110, 160, 210]) p.ell(126, y, 9, 9, "#e8c45a", 5);
  p.poly([[70, 20], [110, 70], [150, 20], [130, 14], [90, 14]], "#5e4430", 7);
};
/** a crack in the ice (512 x 256, flat): jagged ink lines */
const drawCrack = (p: Pen) => {
  const g = p.g; g.lineCap = "round"; g.lineJoin = "round";
  const paths: [number, number][][] = [[[20, 140], [110, 120], [170, 150], [250, 110], [330, 140], [420, 100], [500, 120]], [[170, 150], [200, 210], [240, 240]], [[330, 140], [350, 60], [390, 20]]];
  for (const [w, c] of [[16, INKC], [6, "#e9f1f8"]] as const) { g.strokeStyle = c; g.lineWidth = w; for (const pts of paths) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } }
};
/** the winner's wreath (220 x 220): a green laurel ring with a red ribbon */
const drawWreath = (p: Pen) => {
  const g = p.g;
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; p.ell(110 + 72 * Math.cos(a), 104 + 72 * Math.sin(a), 22, 13, k % 2 ? "#4f8a3a" : "#5d9a44", 6); }
  g.lineWidth = 0;
  p.poly([[96, 170], [124, 170], [140, 214], [110, 196], [80, 214]], "#d6453a", 7);
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = D0 + 0.04, shadow = true) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, 1));
  if (shadow) blob(out, x, y, z, 1);
};
/** a skater gliding along x (dir +1 / -1): side view with a long slow stroke and a forward lean, or a front view */
const skater = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dir: number, ph: number, expr: Expr, lean = 0.12, wave = 0) => {
  const v = viewOf(cam, x, z, dir, 0), phase = q((ph + t * 0.75) % 1, 40), y = D0 + 0.04;
  const pl = person(cam, who(i, o, okey), x, y, z, { side: v.side, mirror: v.mirror },
    { mode: "march", phase, expr, blink: lidAt(t, i), lift: 30, ...(wave ? { wave } : {}) }, { mode: "march", phase, expr, blink: lidAt(t, i), stride: 1.2 * Math.max(0.3, v.fs) }, 1);
  if (v.side) { const right = dir * cam.right.x > 0; pl.roll = right ? -lean : lean; }
  out.places.push(pl);
  blob(out, x, y, z, 1);
};
/** someone lying on his back in the snow with his legs in the air: the seated swing pose turned onto its back */
const lying = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, y: number, z: number, expr: Expr) => {
  const pl = person(cam, who(i, o, okey), x, y, z, { side: true, mirror: false }, {}, { mode: "swing", pose: 0.9, expr, blink: lidAt(t, i) }, 1);
  pl.roll = Math.PI / 2 - 0.1;
  out.places.push(pl);
  blob(out, x - 0.2, y, z, 1.6);
};
const grow = (t: number, t0: number, d = 0.8) => smooth((t - t0 + 0.07) / d);
const card = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false, rot = 0) => {
  if (w > 0.004 && h > 0.004) out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft, rot });
};
const flat = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, z: number, w: number, h: number, rot = 0) => {
  if (w > 0.004 && h > 0.004) out.fx.push({ key, cw, ch, draw, x, y: D0 + 0.06, z, w, h, flat: true, rot });
};
const burst = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, col = "#fff3b0") => {
  const u = (t - t0 + 1e-6) / 0.5;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15), k = smooth(u / 0.15) * (1 - smooth((u - 0.55) / 0.45));
  card(out, `burst${col}${uq}`, 500, 500, (pn) => fxBurst(pn, uq, col), x, y, z, s * k, s * k, true);
};
const puffAt = (out: Stage, u: number, x: number, y: number, z: number, s: number) => {
  if (u < 0 || u >= 1) return;
  const uq = q(u, 20);
  card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y, z, s, s, true);
};
const at = (t: number, t0: number) => t >= t0 - 0.07;
const hs = (i: number, s = 0) => { const v = Math.sin(i * 91.7 + s * 47.3) * 43758.5453; return v - Math.floor(v); };
/** blown snow: puffs streaking low across the ice toward -x (the wind comes from the east, +x) */
const drift = (out: Stage, t: number, x0: number, strength = 1) => {
  for (let k = 0; k < 14; k++) {
    const life = 1.6, ts = t + hs(k) * life, u = (ts % life) / life, n = Math.floor(ts / life);
    const x = x0 + 16 - u * 22, z = -6 + hs(k, n) * 12, y = D0 + 0.2 + u * 0.6 + hs(k, n + 3) * 0.5;
    puffAt(out, u, x, y, z, (0.7 + u * 1.3) * strength);
  }
};
/** frost on a skater's brows: two flakes either side of the face */
const frost = (cam: CamInfo, out: Stage, x: number, y: number, z: number, s: number) => {
  const r = cam.right;
  card(out, "flake", 128, 128, drawFlake, x - r.x * 0.17, y, z - r.z * 0.17, 0.16 * s, 0.16 * s);
  card(out, "flake", 128, 128, drawFlake, x + r.x * 0.2, y + 0.06, z + r.z * 0.2, 0.13 * s, 0.13 * s);
};
/** a crowd along a bank (side +1 north, -1 south) between x0 and x1 */
const crowd = (cam: CamInfo, t: number, out: Stage, x0: number, x1: number, side: number, n: number, e: Expr, cheer: boolean, base = 60) => {
  for (let k = 0; k < n; k++) {
    const x = x0 + ((x1 - x0) * (k + 0.5)) / n + (hs(k, side) - 0.5) * 0.8, z = side * (CW + 1.6 + (k % 2) * 1.3 + hs(k, 2) * 0.4);
    front(cam, t, out, base + k, SKATERS[(k * 3 + (side > 0 ? 0 : 1)) % 8], `c${(k * 3 + (side > 0 ? 0 : 1)) % 8}`, x, z, cheer && k % 3 === 0 ? "laugh" : e, cheer && k % 2 === 0 ? { wave: 0.7 + 0.2 * Math.sin(t * 6 + k) } : {}, TOP + 0.02);
  }
};

/** spectators standing on the ice along the course near the finish line (side +1 / -1) */
const iceCrowd = (cam: CamInfo, t: number, out: Stage, x0: number, x1: number, side: number, n: number, e: Expr, cheer: boolean) => {
  for (let k = 0; k < n; k++) {
    const x = x0 + ((x1 - x0) * (k + 0.5)) / n, z = side * (4.6 + (k % 2) * 1.2 + hs(k, side + 5) * 0.4), o = (k * 5 + (side > 0 ? 2 : 3)) % 8;
    front(cam, t, out, 80 + k + (side > 0 ? 0 : 10), SKATERS[o], `c${o}`, x, z, cheer && k % 3 === 1 ? "laugh" : e, cheer && k % 2 === 1 ? { wave: 0.7 + 0.2 * Math.sin(t * 6 + k) } : {});
  }
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  if (id === 1) { // the hook: nearly ten thousand set off
    PACK.forEach((s, k) => skater(cam, t, out, 100 + k, SKATERS[s.o], `s${s.o}`, s.x0 + s.v * t, s.z, 1, s.ph, at(t, T_STARTED) ? (k % 3 ? "grin" : "laugh") : "smile", 0.1));
    crowd(cam, t, out, -80, -8, 1, 14, "grin", at(t, T_THOUSAND));
    crowd(cam, t, out, -80, -8, -1, 10, "smile", at(t, T_STARTED));
    return;
  }
  if (id === 2) { // the finish (golden): three worn-out skaters, of all of them
    const E: Expr[] = ["dazed", "pained", "nervous"];
    [-1.4, 1.3, -0.1].forEach((z, k) => skater(cam, t, out, 1 + k, SKATERS[k * 3 % 8], `s${k * 3 % 8}`, fin2X(t, k), z, -1, k * 0.3, at(t, T_END) && k === 0 ? "relief" : E[k], 0.2));
    iceCrowd(cam, t, out, 6, 26, 1, 6, "grin", at(t, T_HUNDRED));
    iceCrowd(cam, t, out, 6, 26, -1, 6, "smile", at(t, T_HUNDRED));
    return;
  }
  if (id === 3) { // the aerial: a string of skaters along the canal
    STRING.forEach((s, k) => skater(cam, t, out, 140 + k, SKATERS[s.o], `s${s.o}`, s.x0 + s.v * (t - 7.6), s.z, 1, s.ph, "stern", 0.1));
    return;
  }
  if (id === 4) { // dawn: off they go at eighteen below, the thermometer at the bottom
    DAWN.forEach((s, k) => skater(cam, t, out, 170 + k, SKATERS[s.o], `s${s.o}`, s.x0 + s.v * (t - T_ONE), s.z, 1, s.ph, at(t, T_DEEP) ? "nervous" : "stern", 0.12));
    const g = grow(t, T_EIGHTEEN - 0.25, 0.5);
    card(out, "therm0", 160, 512, drawTherm(0), 14, D0 + 3.0, 3.6, 0.9 * g, 2.9 * g);
    return;
  }
  if (id === 5) { // the wind: the group bent double, snow streaking across the ice
    const x = windX(t), hard = at(t, T_WIND);
    WINDG.forEach((s, k) => skater(cam, t, out, 190 + k, SKATERS[s.o], `s${s.o}`, x + s.x0, s.z, 1, s.ph, hard ? (k % 2 ? "pained" : "stern") : "stern", hard ? 0.24 : 0.12));
    drift(out, t, x, hard ? 1.2 : 0.6);
    const g = grow(t, T_WIND - 0.25, 0.5);
    card(out, "breeze", 300, 160, drawBreeze, x - 1.0, D0 + 3.3, 0.6, 1.9 * g, 1.0 * g);
    void T_BLEW;
    return;
  }
  if (id === 6) { // close-ups: frosted brows, numb toes, then the glare
    const x = cuX(t);
    if (f < F_GLARE) {
      skater(cam, t, out, 3, SKATERS[2], "s2", x, 0, 1, 0.2, at(t, T_TOES) ? "nervous" : "pained", 0.16);
      frost(cam, out, x, D0 + 1.78, 0, grow(t, T_WHITE - 0.4, 0.4) + 0.001);
      drift(out, t, x - 6, 0.5);
      return;
    }
    skater(cam, t, out, 4, SKATERS[5], "s5", x, 3.0, 1, 0.6, at(t, T_BLIND) ? "dazed" : "pained", 0.16);
    const k = 0.75 + 0.25 * Math.sin(t * 3);
    card(out, "glare", 500, 500, (pn) => fxBurst(pn, 0.45, "#ffffff"), x + 1.2, D0 + 2.6, 4.2, 3.2 * k, 3.2 * k, true);
    void T_GLARE;
    return;
  }
  if (id === 7) { // the mystery: the mercury climbs, and still they freeze
    const [sx, sz] = SHIV, jit = 0.02 * Math.sin(t * 40);
    front(cam, t, out, 5, SKATERS[7], "s7", sx + jit, sz, at(t, T_COLDER) ? "shock" : "nervous", {}, TOP + 0.02);
    const m = q(merc(t), 20);
    card(out, `therm${m}`, 160, 512, drawTherm(m), sx - 0.8, TOP + 1.45, sz - 0.2, 0.55, 1.75);
    const g = grow(t, T_WHY - 0.25, 0.5);
    card(out, "q", 160, 220, drawQ, sx + 0.8, TOP + 2.6, sz - 0.4, 0.55 * g, 0.75 * g);
    return;
  }
  if (id === 8) { // the analogy (golden): blowing on hot soup
    const [x, z] = STALL;
    front(cam, t, out, 6, STALL_W, "stallw", x - 0.75, z - 0.9, at(t, T_BLOWING) ? "laugh" : "smile");
    const blowing = at(t, T_BLOWING);
    front(cam, t, out, 7, SKATERS[4], "s4", x + 0.45, z + 0.7, blowing ? "whistle" : at(t, T_SOUP) ? "grin" : "smile");
    const bx = x + 0.05, by = D0 + 1.45, bz = z + 1.25, r = cam.right;
    card(out, "bowl", 240, 150, drawBowl, bx, by, bz, 0.42, 0.26);
    for (let k = 0; k < 5; k++) { // the steam: straight up, then blown sideways off the bowl
      const life = 1.4, ts = t + k * (life / 5), u = (ts % life) / life;
      const side = blowing ? -u * 1.3 : 0;
      puffAt(out, u, bx + r.x * side, by + 0.15 + u * (blowing ? 0.35 : 0.9), bz + 0.1 + r.z * side, 0.3 + u * 0.45);
    }
    return;
  }
  if (id === 9) { // the warm layer stripped off by the gusts
    const x = guX(t), r = cam.right;
    skater(cam, t, out, 8, SKATERS[6], "s6", x, 0, 1, 0.4, at(t, T_FROST) ? "pained" : at(t, T_STRIPS) ? "nervous" : "stern", 0.14);
    const strip = smooth((t - T_STRIPS + 0.1) / 2.2);
    const gw = 1.0 - 0.75 * strip;
    card(out, "glow", 256, 256, drawGlow, x, D0 + 1.05, 0, 1.7 * gw, 2.5 * gw, true);
    for (let k = 0; k < 6; k++) { // wisps of warmth torn away toward -x
      const t0 = T_STRIPS + k * 0.45, u = (t - t0) / 1.3;
      if (u < 0 || u >= 1) continue;
      card(out, "glowbit", 256, 256, drawGlow, x - 0.4 - u * 3.2, D0 + 0.8 + (k % 3) * 0.4 + u * 0.5, -r.z * 0.2, 0.7 * (1 - u) * smooth(u / 0.2), 0.7 * (1 - u) * smooth(u / 0.2), true);
    }
    const gb = grow(t, T_GUST - 0.25, 0.5);
    card(out, "breeze", 300, 160, drawBreeze, x + 1.6, D0 + 2.4, 0.4, 1.6 * gb, 0.85 * gb);
    frost(cam, out, x, D0 + 1.78, 0, grow(t, T_FROST - 0.25, 0.4) + 0.001);
    drift(out, t, x - 4, 0.5);
    void T_SO;
    return;
  }
  if (id === 10) { // one by one they give up: sitting in the snow on the bank, a few still skating
    const E: Expr[] = ["dazed", "pained", "relief", "nervous", "dazed", "pained"];
    for (let k = 0; k < 6; k++) front(cam, t, out, 200 + k, SKATERS[(k + 2) % 8], `s${(k + 2) % 8}`, 922 + k * 2.6, CW + 1.5 + (k % 2) * 1.3, E[k], { mode: "sit" }, TOP + 0.02);
    for (let k = 0; k < 3; k++) { // climbing out: standing at the foot of the bank
      const u = smooth((t - T_STEPPED - k * 0.5) / 0.7);
      front(cam, t, out, 210 + k, SKATERS[(k + 5) % 8], `s${(k + 5) % 8}`, 936 + k * 3.2, CW - 0.7 + 1.6 * u, u > 0.6 ? "relief" : "pained", {}, D0 + 0.04 + (TOP - D0 - 0.02) * smooth(u * 1.6));
    }
    for (let k = 0; k < 2; k++) skater(cam, t, out, 220 + k, SKATERS[k * 4 % 8], `s${k * 4 % 8}`, 916 + k * 4 + (t - T_ONEBY) * 3.0, -2 + k * 2.6, 1, k * 0.5, "stern", 0.18);
    void T_THOUSANDS;
    return;
  }
  if (id === 11) { // Paping breaks away
    const x = papX(t);
    skater(cam, t, out, 9, PAPING, "paping", x, 0, 1, 0.1, at(t, T_ALONE) ? "grin" : at(t, T_BROKE) ? "stern" : "neutral", at(t, T_BROKE) ? 0.22 : 0.14);
    LEADERS.forEach(([, z], k) => skater(cam, t, out, 230 + k, SKATERS[(k * 3 + 1) % 8], `s${(k * 3 + 1) % 8}`, leadX(t, k), z, 1, k * 0.33, at(t, T_BROKE) ? "pained" : "stern", 0.14));
    return;
  }
  if (id === 12) { // Franeker: the lie-down, then the coat
    const [lx, lz] = LIE;
    lying(cam, t, out, 9, PAPING, "paping", lx, TOP + 0.02, lz, at(t, T_AIR) ? "laugh" : at(t, T_LEGS) ? "grin" : "relief_open");
    if (f < F_STRANGER) {
      front(cam, t, out, 240, SKATERS[1], "s1", lx - 4.4, lz + 1.6, at(t, T_LAY) ? "shock" : "smile", {}, TOP + 0.02);
      front(cam, t, out, 241, SKATERS[3], "s3", lx - 6.0, lz + 0.8, at(t, T_LEGS) ? "laugh" : "smile", {}, TOP + 0.02);
      return;
    }
    front(cam, t, out, 11, STRANGER, "stranger", lx + 1.1, lz + 1.6, at(t, T_COAT) ? "grin" : "smile", { wave: 0.3 }, TOP + 0.02);
    card(out, "coat", 220, 280, drawCoat, lx + 0.95, TOP + 1.1, lz + 1.1, 0.62, 0.8);
    return;
  }
  if (id === 13) { // the finish (golden): Paping comes in alone
    const x = fin13X(t);
    skater(cam, t, out, 9, PAPING, "paping", x, 0.5, -1, 0.1, at(t, T_WON) ? "laugh" : "grin", 0.16, at(t, T_WON) ? 0.9 : 0);
    iceCrowd(cam, t, out, 4, 22, 1, 6, "grin", at(t, T_WON));
    iceCrowd(cam, t, out, 4, 22, -1, 6, "grin", at(t, T_WON));
    burst(out, t, T_WON - 0.05, x - 1, D0 + 2.4, 0.5, 3.0);
    void T_HE; void T_AND;
    return;
  }
  if (id === 14) { // years later: thin ice, a crack, a boy on the bank
    front(cam, t, out, 12, KID, "kid", THIN_X - 2.0, CW + 1.4, at(t, T_THICK) ? "shock" : "nervous", at(t, T_YEARS) ? { wave: 0.5 } : {}, TOP + 0.02);
    const g = grow(t, T_THICK - 0.25, 0.4);
    flat(out, "crack", 512, 256, drawCrack, THIN_X + 1.0, 4.6, 6.0 * g, 3.0 * g, 0.3);
    return;
  }
  // id 15 (golden): the payoff: the winner flat on his back in the snow, legs up, wreath on his chest, the crowd laughing
  const lx = 1.6, lz = 11.6;
  lying(cam, t, out, 9, PAPING, "paping", lx, TOP + 0.02, lz, at(t, T_LIEDOWN) ? "laugh" : "grin");
  card(out, "wreath", 220, 220, drawWreath, lx - cam.right.x * 0.5, TOP + 0.4, lz - 0.3 - cam.right.z * 0.5, 0.5, 0.5);
  const E: Expr[] = ["laugh", "grin", "laugh", "smile", "laugh"];
  for (let k = 0; k < 5; k++) front(cam, t, out, 250 + k, SKATERS[(k * 3 + 2) % 8], `s${(k * 3 + 2) % 8}`, lx - 3.6 + k * 1.9, lz + 2.0 + (k % 2) * 0.8, at(t, T_HARDEST) ? E[k] : "smile", at(t, T_LIEDOWN) && k % 2 === 0 ? { wave: 0.8 } : {}, TOP + 0.02);
  burst(out, t, T_LIEDOWN - 0.05, lx + 0.3, TOP + 1.4, lz - 0.2, 2.2);
  void T_SO2;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
