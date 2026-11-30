// The cast and hand-drawn effects of "Unveiled Too Soon" (New York harbor, 28 October 1886): Senator William Evarts
// at the lectern (black coat, grey hair), the sculptor Auguste Bartholdi with the cord (brown coat, dark beard), the
// president seated (stout, moustache), a French guest (top hat, white moustache), the young man with the signal
// handkerchief, the crowd on the grass under umbrellas and the crowd on the city wharf. The drawn effects: rain
// streaks in front of the lens, umbrellas, the white handkerchief, cannon smoke and steam puffs, music notes and
// bursts. Cards that arrive mid-shot grow in slowly (never pop) or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, townsfolk, fxBurst, fxNote } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight } from "../../src/engine/cards";
import {
  D0, DECK, SHOTS, EVARTS, BART, PRES, LESSEPS, SIGNAL, HEAD_Y, TORCH, CITY_Z, WH, F_MIDDLE, F_SOAKING,
  smooth, camAt, rainK, talking, unveilU,
  T_UNVEILED, T_EARLY, T_MIDDLE, T_YORK, T_FLAG, T_CORD, T_SIGNAL, T_PULL, T_POURING, T_BARELY,
  T_PRESIDENT, T_BEGINS, T_PLAN, T_BREATH, T_PAUSE, T_SIGNAL2, T_UP, T_PULLS, T_SLIDES, T_ZERO, T_SOON,
  T_CANNONS, T_BANDS, T_WHISTLES2, T_NOBODY, T_WORD, T_GRUMBLED, T_STEAM, T_HARM, T_DARK, T_FIREWORKS, T_SHIP, T_SENATOR2,
} from "./story";
import { BOATS, PASS_Z, passX, funnelTop } from "./boats";

const EVARTS_O: Outfit = { jacket: "#24242c", pants: "#2a2a32", boots: "#1a161a", hat: "hair", hair: "#bdb6aa", buttons: "#9a9488", skin: SKINS[0] };
const BART_O: Outfit = { jacket: "#4a3628", pants: "#3a3030", boots: "#1e1a1e", hat: "hair", hair: "#2a1e18", moustache: "#2a1e18", skin: SKINS[1] };
const PRES_O: Outfit = { jacket: "#22222a", pants: "#26262e", boots: "#1a161a", hat: "hair", hair: "#5a4030", moustache: "#6a4a2a", build: "stout", skin: SKINS[0] };
const LESSEPS_O: Outfit = { jacket: "#3a3440", pants: "#34303a", boots: "#1a161a", hat: "tophat", moustache: "#ece8de", buttons: "#d8c48a", skin: SKINS[1] };
const SIGNAL_O: Outfit = { jacket: "#3f5a86", pants: "#3a3a44", boots: "#2a1e18", hat: "cap", cap: "#24324e", skin: SKINS[2] };
const MEN = [0, 2, 4, 6].map(townsfolk).concat([1, 2, 3, 4].map((v): Outfit => ({
  jacket: ["#3a3a48", "#4a3a2e", "#2e3a34", "#5a4a3a"][v - 1], pants: "#2e2a34", boots: "#1e1a1e", hat: "hair",
  hair: ["#2a1e18", "#6a4a2a", "#9a9488", "#3a2a1e"][v - 1], moustache: v % 2 ? ["#2a1e18", "", "#9a9488"][v - 1] : undefined, skin: SKINS[v % 4] })));
const FOLK = [0, 1, 2, 3, 4, 5, 6, 7].map(townsfolk);

// ---------------- drawings ----------------
/** rain (600 x 1000): thin slanted streaks; phase k (0..7) moves them down */
const drawRain = (p: Pen, k: number, n: number) => {
  const g = p.g; g.lineCap = "round";
  let s = 7;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < n; i++) {
    const x = r() * 680 - 40, y = ((r() * 1200 + k * 150) % 1200) - 100, L = 40 + r() * 60;
    g.strokeStyle = `rgba(232,238,246,${(0.28 + 0.3 * r()).toFixed(2)})`; g.lineWidth = 1.5 + r() * 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - L * 0.18, y + L); g.stroke();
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
/** the handkerchief (160 x 160), fluttering by phase */
const drawHanky = (p: Pen, ph: number) => {
  const w = Math.sin(ph) * 14;
  p.poly([[30, 40], [130, 30 + w], [124, 128 - w], [40, 122]], "#f6f3ea", 6);
  p.line([[44, 56], [116, 50 + w]], "#c9c2b0", 3, false);
};
/** smoke or steam (300 x 260): soft round puffs, grown by k */
const drawPuff = (p: Pen, k: number, col: string) => {
  for (const [x, y, r] of [[150, 170, 70], [95, 150, 50], [205, 145, 56], [150, 100, 60], [110, 80, 38], [190, 70, 40]] as const)
    p.ell(x, y - 30 * k, r * (0.55 + 0.45 * k), r * 0.85 * (0.55 + 0.45 * k), col, 0);
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = D0 + 0.04, shadow = true) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, 1));
  if (shadow) blob(out, x, y, z, 1);
};
const card = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false) => {
  if (w > 0.004 && h > 0.004) out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
};
const grow = (t: number, t0: number, d = 0.5) => smooth((t - t0 + 0.07) / d);
/** a glow burst from t0 (0.5 s) that shrinks away */
const burst = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number) => {
  const u = (t - t0 + 1e-6) / 0.5;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15), k = smooth(u / 0.15) * (1 - smooth((u - 0.55) / 0.45));
  card(out, `burst${uq}`, 500, 500, (pn) => fxBurst(pn, uq), x, y, z, s * k, s * k, true);
};
/** a puff from t0 lasting d seconds: grows, rises, fades out by shrinking (never pops) */
const puff = (out: Stage, t: number, t0: number, d: number, x: number, y: number, z: number, s: number, col: string) => {
  const u = (t - t0) / d;
  if (u <= 0 || u >= 1) return;
  const k = q(smooth(u / 0.35), 10), fade = 1 - smooth((u - 0.6) / 0.4), w = s * (0.35 + 0.65 * k) * fade;
  card(out, `puff${col}${k}`, 300, 260, (pn) => drawPuff(pn, k, col), x, y + 0.25 * s * u, z, w, w * (260 / 300), true);
};
const at = (t: number, t0: number) => t >= t0 - 0.07;
/** rain in front of the lens */
const rain = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const kr = rainK(id);
  if (kr <= 0) return;
  const c = camAt(id, Math.round(t * 30)), fx = c.look[0] - c.pos[0], fy = c.look[1] - c.pos[1], fz = c.look[2] - c.pos[2], n = Math.hypot(fx, fy, fz);
  const d = 3.2, k = Math.floor(t * 30) % 8, cnt = Math.round(70 + 110 * kr), h = 2 * d * Math.tan((c.fov * Math.PI) / 360) * 1.15;
  card(out, `rain${cnt}_${k}`, 600, 1000, (pn) => drawRain(pn, k, cnt), cam.pos.x + (fx / n) * d, cam.pos.y + (fy / n) * d, cam.pos.z + (fz / n) * d, h * 0.6, h, true);
};
/** the crowd on the grass in front of the platform, under umbrellas */
const CROWD: [number, number][] = [];
for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) CROWD.push([-11 + k * 2.7 + (r % 2) * 1.2 + Math.sin(k * 3.1 + r) * 0.4, 19.5 + r * 2.3 + Math.cos(k * 1.7) * 0.4]);
const crowd = (cam: CamInfo, t: number, out: Stage, expr: (k: number) => Expr, wave = 0) => {
  CROWD.forEach(([x, z], k) => {
    if (Math.hypot(x - SIGNAL[0], z - SIGNAL[1]) < 1.4 || Math.hypot(x - cam.pos.x, z - cam.pos.z) < 6) return;
    front(cam, t, out, 40 + k, MEN[k % MEN.length], `c${k % MEN.length}`, x, z, expr(k), wave && k % 3 === 0 ? { wave } : {});
    if (k % 3 === 1) card(out, "umb", 320, 220, (pn) => drawUmb(pn, "#2a2a30"), x + 0.15, D0 + 2.05, z + 0.05, 1.3, 0.9);
  });
};
/** Evarts at the lectern; talking toggles his mouth */
const evarts = (cam: CamInfo, t: number, out: Stage, expr?: Expr, extra: FrontOpts = {}) => {
  const e: Expr = expr ?? (talking(t) ? (Math.floor(t * 7) % 2 ? "grin" : "smile_closed") : "neutral");
  front(cam, t, out, 1, EVARTS_O, "evarts", EVARTS[0], EVARTS[1], e, extra, DECK + 0.02);
};
const bart = (cam: CamInfo, t: number, out: Stage, expr: Expr, extra: FrontOpts = {}) => front(cam, t, out, 2, BART_O, "bart", BART[0], BART[1], expr, extra, DECK + 0.02);
const pres = (cam: CamInfo, t: number, out: Stage, expr: Expr) => front(cam, t, out, 3, PRES_O, "pres", PRES[0], PRES[1], expr, { mode: "sit" }, DECK + 0.02);
const lesseps = (cam: CamInfo, t: number, out: Stage, expr: Expr, extra: FrontOpts = {}) => front(cam, t, out, 4, LESSEPS_O, "lesseps", LESSEPS[0], LESSEPS[1], expr, extra, DECK + 0.02);
/** the signal man; the handkerchief is up (waving) from tUp on */
const signal = (cam: CamInfo, t: number, out: Stage, expr: Expr, up: number) => {
  front(cam, t, out, 5, SIGNAL_O, "signal", SIGNAL[0], SIGNAL[1], expr, up > 0 ? { wave: 0.4 + 0.5 * up } : {});
  const g = up > 0 ? smooth(up) : 1, ph = q((t * 9) % (Math.PI * 2), 8);
  const rn = Math.hypot(cam.right.x, cam.right.z) || 1, off = up > 0 ? 0.42 + 0.2 * g : 0.3;
  const hy = up > 0 ? D0 + 1.1 + 0.62 * g : D0 + 0.85, hx = SIGNAL[0] + (off * cam.right.x) / rn, hz = SIGNAL[1] + (off * cam.right.z) / rn + 0.1;
  card(out, `hanky${up > 0 ? ph : 0}`, 160, 160, (pn) => drawHanky(pn, up > 0 ? ph : 0), hx, hy, hz, 0.36, 0.36);
};
/** puffs of steam from the boats' funnels and cannon smoke from the warships, from t0 on */
const harborNoise = (out: Stage, t: number, t0: number) => {
  BOATS.forEach((o, i) => {
    const t1 = t0 + (i % 5) * 0.23;
    for (let j = 0; j < 3; j++) puff(out, t, t1 + j * 1.3, 2.0, ...funnelTop(o), 20 + 4 * (i % 3), "#f4f2ec");
    if (o.war) for (let j = 0; j < 3; j++) {
      const s = j % 2 ? 1 : -1, x = o.x + s * 4 * Math.sin(o.yaw), z = o.z + s * 4 * Math.cos(o.yaw);
      puff(out, t, t0 - 0.1 + j * 0.9 + (i % 3) * 0.3, 2.4, x, D0 + 1, z, 38, "#d9d4cc");
    }
  });
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  if (id === 1) { // hook: the flag slides off her face; then Evarts, mouth open, mid-speech
    if (f < F_MIDDLE) { burst(out, t, T_EARLY - 0.05, 2.2, HEAD_Y + 2.6, 1.4, 3.0); return; }
    evarts(cam, t, out, "shock", { wave: 0.5 });
    bart(cam, t, out, "shock");
    pres(cam, t, out, "shock");
    return;
  }
  if (id === 2) { // the harbor: boats waiting, the platform crowd
    crowd(cam, t, out, () => "smile");
    void T_YORK;
    return;
  }
  if (id === 3) { // the copper giant, her face under the flag
    burst(out, t, T_FLAG - 0.05, 0.6, HEAD_Y + 0.2, 2.6, 3.4);
    return;
  }
  if (id === 4) { // Bartholdi with the cord in his hand
    bart(cam, t, out, at(t, T_CORD) ? "grin" : "smile_closed", { wave: 0.25 });
    evarts(cam, t, out, "neutral");
    return;
  }
  if (id === 5) { // Evarts at the lectern, the signal man ready at the corner
    evarts(cam, t, out, at(t, T_PULL) ? "smile" : "neutral");
    pres(cam, t, out, "smile_closed");
    lesseps(cam, t, out, "neutral");
    signal(cam, t, out, at(t, T_SIGNAL) ? "grin" : "smile", 0);
    return;
  }
  if (id === 6) { // the city wharf in the pouring rain: people under umbrellas peer into the fog
    for (let k = 0; k < 7; k++) {
      const x = WH[0] - 6 + k * 2.2, z = CITY_Z - 2.2 - (k % 2) * 1.3;
      front(cam, t, out, 60 + k, FOLK[k], `w${k}`, x, z, at(t, T_BARELY) ? (k % 2 ? "nervous" : "stern") : at(t, T_POURING) ? "pained" : "neutral");
      card(out, "umbW", 320, 220, (pn) => drawUmb(pn, ["#2a2a30", "#3a2a3a", "#2a3440"][k % 3]), x + 0.12, D0 + 2.1, z + 0.05, 1.35, 0.93);
    }
    return;
  }
  if (id === 7) { // the boats around the island, a thin smoke from each funnel
    BOATS.forEach((o, i) => puff(out, t, 26.3 + (i % 4) * 0.4, 3.5, ...funnelTop(o), 5, "#8e8a86"));
    return;
  }
  if (id === 8) { // the platform: the president sits, Evarts begins
    evarts(cam, t, out, at(t, T_BEGINS) ? undefined : "neutral");
    pres(cam, t, out, at(t, T_PRESIDENT) ? "smile" : "neutral");
    lesseps(cam, t, out, "smile_closed");
    bart(cam, t, out, "smile_closed");
    crowd(cam, t, out, () => "smile");
    return;
  }
  if (id === 9) { // close on Evarts: talking, then a pause for breath
    evarts(cam, t, out, at(t, T_BREATH) ? "whistle" : at(t, T_PLAN) ? undefined : undefined);
    return;
  }
  if (id === 10) { // the signal man takes the pause for the end and waves the handkerchief
    signal(cam, t, out, at(t, T_UP) ? "laugh" : at(t, T_PAUSE) ? "grin" : "neutral", at(t, T_SIGNAL2) ? (t - T_SIGNAL2 + 0.07) / 0.35 : 0);
    crowd(cam, t, out, () => "neutral");
    burst(out, t, T_UP - 0.05, SIGNAL[0] + 0.6 * cam.right.x, D0 + 2.6, SIGNAL[1] + 0.6 * cam.right.z + 0.2, 1.1);
    return;
  }
  if (id === 11) { // Bartholdi pulls; then her face as the soaking flag slides off
    if (f < F_SOAKING) { bart(cam, t, out, at(t, T_PULLS) ? "grin" : "stern", { wave: at(t, T_PULLS) ? 0.15 : 0.35 }); burst(out, t, T_PULLS - 0.05, BART[0] - 0.4, DECK + 2.2, BART[1] + 0.2, 1.0); return; }
    burst(out, t, T_SLIDES + 0.6, 2.2, HEAD_Y + 2.6, 1.4, 3.0);
    return;
  }
  if (id === 12) { // "Zero": Evarts mid-word; the statue bare-faced above
    evarts(cam, t, out, at(t, T_SOON) ? "shock" : "grin");
    pres(cam, t, out, "shock");
    bart(cam, t, out, "laugh");
    burst(out, t, T_ZERO - 0.05, EVARTS[0] + 0.5, DECK + 2.5, EVARTS[1] + 0.3, 1.4);
    void unveilU;
    return;
  }
  if (id === 13) { // the harbor erupts: smoke and steam everywhere, music
    harborNoise(out, t, T_CANNONS - 0.05);
    for (let j = 0; j < 4; j++) {
      const u = grow(t, T_BANDS + j * 0.3, 0.4);
      card(out, `note${j % 3}`, 120, 160, (pn) => fxNote(pn, j % 3), -6 + j * 4, D0 + 6 + j * 1.5 + (t - T_BANDS) * 0.8, 22, 1.6 * u, 2.1 * u);
    }
    void T_WHISTLES2;
    return;
  }
  if (id === 14) { // Evarts keeps talking; nobody can hear: the crowd winces, steam drifts over
    evarts(cam, t, out);
    pres(cam, t, out, at(t, T_NOBODY) ? "pained" : "nervous");
    crowd(cam, t, out, (k) => (at(t, T_NOBODY) ? (k % 2 ? "pained" : "laugh") : "nervous"));
    for (let j = 0; j < 4; j++) puff(out, t, 50.0 + j * 0.8, 2.6, -8 + j * 5, DECK + 7 + j, 4 - j, 5, "#f4f2ec");
    burst(out, t, T_WORD - 0.05, EVARTS[0], DECK + 2.6, EVARTS[1] + 0.3, 1.2);
    return;
  }
  if (id === 15) { // the French guest grumbles; steam drifts behind him
    lesseps(cam, t, out, at(t, T_HARM) ? "stern" : at(t, T_STEAM) ? "nervous" : at(t, T_GRUMBLED) ? "stern" : "neutral");
    for (let j = 0; j < 4; j++) puff(out, t, 54.6 + j * 0.9, 2.8, LESSEPS[0] - 1.6 + j * 1.1, DECK + 2.9 + 0.4 * (j % 2), LESSEPS[1] - 3.2, 2.4, "#f4f2ec");
    burst(out, t, T_HARM - 0.05, LESSEPS[0] + 0.1, DECK + 2.4, LESSEPS[1] + 0.3, 1.0);
    return;
  }
  if (id === 16) { // the dark torch in the rain
    burst(out, t, T_DARK - 0.05, TORCH[0], TORCH[1] + 2.4, TORCH[2] + 1.0, 2.2);
    void T_FIREWORKS;
    return;
  }
  // id 17 (golden): a steamboat passes the statue, people on deck waving
  const bx = passX(t);
  for (let k = 0; k < 4; k++) front(cam, t, out, 80 + k, FOLK[k + 2], `p${k}`, bx - 3 + k * 1.6, PASS_Z + 1.2, at(t, T_SHIP) ? "laugh" : "smile", at(t, T_SHIP) ? { wave: 0.7 } : {}, D0 + 0.3, false);
  void T_SENATOR2; void T_UNVEILED; void T_MIDDLE;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  rain(id, t, cam, out);
  return out;
};
