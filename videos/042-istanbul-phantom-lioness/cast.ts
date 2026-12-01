// The cast and hand-drawn effects of "The Lioness Who Wasn't There": the searchers (police in navy, commandos in olive,
// vets in white coats), the governor's spokesman and officials, the driver in his car, a family at their door, a
// neighbour filming a house cat, and the animals: the sandy big-cat shape (always far, small or half hidden: nobody ever
// saw it clearly), a big brown dog, chickens, a ginger house cat. The drawn things: the bait tray, the camera trap,
// the phone, the red cross, bursts and puffs. Cards that arrive mid-shot grow in or walk in (never pop), or arrive on a
// cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, SideOpts, INK, KID, fxBurst, fxPuff } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  RY, FX, FOREST_Z, COOP, OX, BAR_Z, SHOTS, BUSH, PODIUM, BOARD, DOOR, OWNER, WALL_CAT, F_SECCAM, F_BAIT, F_OTHERS,
  smooth, clamp01, beastField, carX, leapU, dogX, fileZ,
  T_HUNTING, T_ANNOUNCED, T_NEVER, T_SANDY, T_DRIVER, T_JUMPED, T_CAR, T_GOVERNOR, T_FOUND, T_ALIVE, T_VETS, T_POLICE,
  T_COMMANDOS, T_HOME, T_SEALED, T_BAIT, T_CAMERAS, T_BUSHES, T_CHICKENS, T_NEVER2, T_LOOK, T_PICTURES, T_NOT, T_BIGCAT,
  T_DOG, T_CATS, T_ASKING, T_LIONESS2, T_EMPTIED, T_LION3, T_DOG2, T_CONFIDENT, T_COMMENTS, T_SEVENTY,
} from "./story";

const POLICE: Outfit[] = [0, 1, 2, 3].map((v): Outfit => ({ jacket: "#2f3f66", pants: "#262c40", boots: INK, hat: "cap", cap: "#1f2a48",
  belt: "#1e1a1e", moustache: v % 2 ? "#3a2a1e" : undefined, skin: SKINS[(v + 1) % 4] }));
const COMMANDO: Outfit[] = [0, 1, 2, 3, 4].map((v): Outfit => ({ jacket: "#56603e", pants: "#4a4a36", boots: "#2a2418", hat: "cap", cap: "#3e4630",
  belt: "#2a2418", moustache: v % 3 === 1 ? "#2a201a" : undefined, skin: SKINS[v % 4] }));
const VET: Outfit[] = [0, 1].map((v): Outfit => ({ jacket: "#eeece4", pants: "#4a5a72", boots: "#3a3a44", hat: "hair", hair: ["#5a3b2a", "#2a2220"][v], skin: SKINS[(v + 2) % 4] }));
const SPOKES: Outfit = { jacket: "#2a2a34", pants: "#2e2a34", boots: "#1e1a1e", hat: "hair", hair: "#3a3436", moustache: "#3a3436", build: "stout", skin: SKINS[1] };
const OFFICIALS: Outfit[] = [0, 1, 2].map((v): Outfit => ({ jacket: ["#3a3a46", "#4a3a34", "#2e3a4a"][v], pants: "#2e2a34", boots: "#1e1a1e", hat: "hair",
  hair: ["#9a9488", "#2a2220", "#5a3b2a"][v], moustache: v === 0 ? "#9a9488" : undefined, skin: SKINS[v % 4] }));
const DRIVER: Outfit = { jacket: "#c25a3a", pants: "#3b3f52", boots: "#3a2a22", hat: "hair", hair: "#2a2220", moustache: "#2a2220", skin: SKINS[1] };
const MUM: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a", skin: SKINS[2] };
const KIDS: Outfit[] = [{ ...KID, skin: SKINS[2] }, { ...KID, jacket: "#3f8f6a", hat: "hair", hair: "#5a3b2a", skin: SKINS[2] }];
const NEIGHBOUR: Outfit = { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#7a4a2c", skin: SKINS[0] };
const SAND = "#d9b56e", DOGC = "#8a5a34", GINGER = "#e8954a";
const rad = (d: number) => (d * Math.PI) / 180;

// ---------------- drawings ----------------
type Kind = "big" | "dog" | "cat";
type BeastOpts = { kind: Kind; coat: string; phase: number; flip: boolean; leap?: number; dim?: number };
const darker = (hex: string, k = 0.72) => {
  const n = parseInt(hex.slice(1), 16);
  return "#" + [16, 8, 0].map((s) => Math.round(((n >> s) & 255) * k).toString(16).padStart(2, "0")).join("");
};
/** a four-legged animal in side view on a 640 x 400 canvas, facing right (flip: left); paws on y = 388.
 * big: a long low sandy cat shape with a tufted tail and small round ears; dog: deeper chest, floppy ear, muzzle,
 * wagging tail; cat: small, pointed ears, tail up. leap 0..1 stretches it into a bound. */
const drawBeast = (p: Pen, o: BeastOpts) => {
  const g = p.g;
  g.save();
  if (o.flip) { g.translate(640, 0); g.scale(-1, 1); }
  const c = o.coat, d = darker(c), by = o.kind === "dog" ? 230 : 250, lp = Math.sin(Math.PI * (o.leap ?? 0));
  const stretch = 1 + 0.25 * lp;
  // legs (far pair first): a trot swings them; in a leap the fore legs reach forward and the hind legs push back
  const legs: [number, number, boolean, boolean][] = [[220, 0.5, false, false], [420, 0, false, true], [245, 0, true, false], [445, 0.5, true, true]];
  for (const [x0, ph, near, fore] of legs) {
    const x = 330 + (x0 - 330) * stretch;
    const s = o.phase >= 0 ? Math.sin((o.phase + ph) * Math.PI * 2) : 0, lift = o.phase >= 0 ? Math.max(0, -Math.cos((o.phase + ph) * Math.PI * 2)) * 16 : 0;
    const reach = lp * (fore ? 90 : -90);
    const fx = x + 30 * s + reach, fy = 376 - lift - lp * 40;
    p.stroke([[x, by + 30], [x + 8 * s + reach * 0.4, by + 80], [fx, fy]], o.kind === "cat" ? 26 : 30, near ? c : d);
    p.ell(fx + 8, fy + 6, 20, 10, near ? c : d, 5);
  }
  // tail
  if (o.kind === "big") { p.line([[150, by - 10], [96, by + 40], [80, by + 110]], c, 16); p.ell(80, by + 118, 16, 22, "#5a3a22", 5); }
  else if (o.kind === "dog") p.line([[150, by - 20], [110, by - 70 - 12 * Math.sin((o.phase + 0.25) * Math.PI * 4)], [96, by - 100]], c, 18);
  else p.line([[150, by - 10], [118, by - 80], [134, by - 150]], c, 18);
  // body
  p.ell(320, by, 175 * stretch, o.kind === "dog" ? 78 : 64, c, 9);
  if (o.kind !== "cat") p.ell(320, by + 30, 140 * stretch, 26, mixTo(c, "#f4ead8", 0.35), 0);
  // head
  const hx = 330 + 170 * stretch + 20, hy = by - (o.kind === "dog" ? 80 : 50);
  if (o.kind === "dog") {
    p.poly([[hx - 60, hy + 10], [hx + 20, hy - 40], [hx + 60, hy + 10], [hx + 30, hy + 90], [hx - 40, hy + 80]], c, 8);
    p.ell(hx + 70, hy + 30, 44, 30, mixTo(c, "#f4ead8", 0.3), 7);
    p.ell(hx + 108, hy + 22, 13, 11, INK, 0);
    p.poly([[hx - 30, hy - 20], [hx + 10, hy - 30], [hx - 10, hy + 60], [hx - 40, hy + 50]], d, 7); // floppy ear
    p.ell(hx + 22, hy, 10, 10, "#ffffff", 4); p.dot(hx + 25, hy + 1, 6, INK);
  } else {
    const r = o.kind === "big" ? 62 : 58;
    if (o.kind === "big") for (const ex of [-40, -14]) p.ell(hx + ex, hy - r + 16, 13, 12, d, 5);
    else for (const ex of [-34, 16]) p.poly([[hx + ex - 20, hy - r + 20], [hx + ex, hy - r - 36], [hx + ex + 22, hy - r + 16]], c, 6);
    p.ell(hx, hy, o.kind === "big" ? r * 1.1 : r, r * (o.kind === "big" ? 0.74 : 0.86), c, 8);
    p.ell(hx + r * (o.kind === "big" ? 0.85 : 0.7), hy + 16, r * 0.5, r * 0.34, mixTo(c, "#f4ead8", 0.45), 6);
    p.ell(hx + r * (o.kind === "big" ? 1.25 : 1.08), hy + 8, 9, 7, o.kind === "big" ? "#6a4030" : "#e07a7a", 0);
    if (o.kind === "cat") { p.ell(hx + 14, hy - 12, 9, 12, "#c8e06a", 4); p.dot(hx + 17, hy - 12, 4, INK); }
    else p.dot(hx + 18, hy - 12, 7, INK);
  }
  g.restore();
  if (o.dim) { g.fillStyle = `rgba(40,30,50,${o.dim})`; g.globalCompositeOperation = "source-atop"; g.fillRect(0, 0, 640, 400); g.globalCompositeOperation = "source-over"; }
};
const mixTo = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** the ginger house cat sitting, seen from the front (360 x 420): smug = eyes half shut, chin up */
const drawCatSit = (p: Pen, smug: number, blink: number) => {
  const c = GINGER, d = darker(c);
  p.line([[250, 380], [320, 360], [330, 280]], c, 24); // tail curled round
  p.ell(180, 300, 110, 105, c, 9);
  p.ell(180, 320, 62, 74, "#f6e2c8", 0);
  for (const s of [-1, 1]) p.ell(180 + s * 52, 396, 34, 18, c, 6);
  const hy = 150 - 10 * smug;
  for (const s of [-1, 1]) p.poly([[180 + s * 30, hy - 60], [180 + s * 80, hy - 130], [180 + s * 96, hy - 30]], c, 7);
  for (const s of [-1, 1]) p.poly([[180 + s * 44, hy - 62], [180 + s * 76, hy - 106], [180 + s * 82, hy - 50]], "#f2b48a", 0);
  p.ell(180, hy, 98, 82, c, 9);
  for (const s of [-1, 1]) p.stroke([[180 + s * 40, hy - 60], [180 + s * 30, hy - 36]], 7, d);
  p.ell(180, hy + 34, 40, 26, "#f6e2c8", 0);
  p.poly([[170, hy + 14], [190, hy + 14], [180, hy + 26]], "#e07a7a", 4);
  p.stroke([[180, hy + 26], [168, hy + 40]], 5); p.stroke([[180, hy + 26], [192, hy + 40]], 5);
  for (const s of [-1, 1]) for (const k of [0, 1]) p.stroke([[180 + s * 48, hy + 22 + k * 12], [180 + s * 110, hy + 14 + k * 20]], 4);
  const lid = Math.max(blink, 0.55 * smug);
  for (const s of [-1, 1]) {
    const ex = 180 + s * 38, ey = hy - 6;
    if (lid > 0.9) { p.stroke([[ex - 16, ey], [ex + 16, ey]], 6); continue; }
    p.ell(ex, ey, 17, 19, "#c8e06a", 5);
    p.ell(ex, ey + 2, 5, 14 * (1 - lid), INK, 0);
    if (lid > 0) { p.poly([[ex - 19, ey - 21], [ex + 19, ey - 21], [ex + 19, ey - 21 + 40 * lid], [ex - 19, ey - 21 + 40 * lid]], c, 0); p.stroke([[ex - 18, ey - 21 + 40 * lid], [ex + 18, ey - 21 + 40 * lid]], 6); }
  }
};
/** a chicken in side view (240 x 240) facing right (flip: left); peck lowers the head */
const drawChicken = (p: Pen, peck: number, flip: boolean, brown: boolean) => {
  const g = p.g; g.save();
  if (flip) { g.translate(240, 0); g.scale(-1, 1); }
  const c = brown ? "#c0703a" : "#f2ede2";
  for (const x of [104, 132]) p.stroke([[x, 170], [x + 4, 222]], 7, "#e8a43a");
  p.poly([[40, 100], [70, 70], [90, 120]], darker(c, 0.85), 6);
  p.ell(110, 140, 62, 48, c, 7);
  p.ell(102, 140, 30, 20, darker(c, 0.9), 0);
  p.rot = [rad(55 * peck), 150, 120];
  p.ell(170, 82, 30, 30, c, 7);
  p.poly([[160, 50], [172, 40], [182, 52], [190, 46], [192, 62]], "#d8402e", 4);
  p.poly([[196, 80], [222, 88], [196, 96]], "#e8a43a", 4);
  p.ell(186, 106, 6, 10, "#d8402e", 0);
  p.dot(180, 76, 5, INK);
  p.rot = null;
  g.restore();
};
/** the bait tray (300 x 160): a tin plate with meat */
const drawBait = (p: Pen) => {
  p.ell(150, 110, 130, 38, "#b8bcc4", 7);
  p.ell(110, 92, 44, 26, "#c4545a", 6); p.ell(176, 96, 50, 24, "#b84850", 6);
  p.ell(110, 86, 16, 8, "#f2d6c8", 0); p.ell(180, 90, 14, 7, "#f2d6c8", 0);
};
/** the camera trap strapped to a trunk (220 x 280): an olive box with a lens and a red light */
const drawTrap = (p: Pen) => {
  p.poly([[40, 40], [180, 40], [184, 240], [36, 240]], "#56603e", 8);
  p.stroke([[20, 90], [200, 90]], 10, "#2a2418"); p.stroke([[20, 200], [200, 200]], 10, "#2a2418");
  p.ell(110, 140, 42, 42, "#2a2a30", 7); p.ell(110, 140, 22, 22, "#3a5a7a", 4); p.ell(102, 132, 6, 6, "#bcd4e0", 0);
  p.ell(160, 66, 9, 9, "#ff4a3a", 3);
};
/** a phone held up (100 x 170) */
const drawPhone = (p: Pen) => {
  p.poly([[14, 10], [86, 10], [86, 160], [14, 160]], "#2a2a30", 7);
  p.poly([[22, 22], [78, 22], [78, 146], [22, 146]], "#7fb6d8", 0);
  p.ell(50, 84, 14, 14, "#e8954a", 0); p.ell(50, 140, 6, 6, "#ff4a3a", 0);
};
/** the big red cross over the picture (400 x 300), k = how much of it is drawn */
const drawCross = (p: Pen, k: number) => {
  const a = clamp01(k * 2), b = clamp01(k * 2 - 1);
  if (a > 0) p.line([[40, 30], [40 + 320 * a, 30 + 240 * a]], "#d8302e", 34, false);
  if (b > 0) p.line([[360, 30], [360 - 320 * b, 30 + 240 * b]], "#d8302e", 34, false);
};
/** a question mark (200 x 300) */
const drawQ = (p: Pen, col: string) => {
  const g = p.g; g.font = "bold 260px sans-serif"; g.textAlign = "center"; g.lineWidth = 14; g.strokeStyle = INK; g.lineJoin = "round";
  g.strokeText("?", 100, 260); g.fillStyle = col; g.fillText("?", 100, 260);
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = RY, shadow = true) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, 1));
  if (shadow) blob(out, x, y, z, o.build === "kid" ? 0.8 : 1);
};
/** someone walking along (dx, dz): side or front view picked from the camera */
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dx: number, dz: number, phase: number, expr: Expr, so: SideOpts = {}, y = RY) => {
  const v = viewOf(cam, x, z, dx, dz);
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: v.side, mirror: v.mirror },
    { mode: "march", phase: q(phase, 16), expr, blink: lidAt(t, i) }, { mode: "march", phase: q(phase, 16), expr, blink: lidAt(t, i), stride: Math.max(0.3, v.fs), ...so }, 1));
  blob(out, x, y, z, o.build === "kid" ? 0.8 : 1);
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
const puff = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number) => {
  const u = (t - t0) / 0.9;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15);
  card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y + 0.4 * u, z, s * (0.6 + 0.6 * u), s * (0.6 + 0.6 * u), true);
};
/** an animal card standing on the ground at (x, z); size = body length in metres; facing +x unless the camera mirrors */
const beast = (cam: CamInfo, out: Stage, key: string, o: Omit<BeastOpts, "flip">, x: number, z: number, len: number, dirX = 1, y = RY, lift = 0) => {
  const flip = dirX * cam.right.x + 0 < 0;
  const ph = o.phase >= 0 ? q(o.phase, 12) : -1, lp = q(o.leap ?? 0, 12), dm = q(o.dim ?? 0, 10);
  const w = len * 1.45, h = w * 0.625;
  out.fx.push({ key: `beast|${key}|${o.kind}|${o.coat}|${ph}|${lp}|${dm}|${flip}`, cw: 640, ch: 400, draw: (p) => drawBeast(p, { ...o, phase: ph, leap: lp, dim: dm, flip }),
    x, y: y + h / 2 - 0.02 * w + lift, z, w, h });
  if (lift < 0.3) blob(out, x, y, z, len * 0.9, 1 - lift);
};
const chicken = (out: Stage, t: number, k: number, x: number, z: number, flip: boolean) => {
  const peck = q(Math.max(0, Math.sin(t * 3.1 + k * 1.7)) ** 3, 4);
  card(out, `hen${k % 2}${peck}${flip}`, 240, 240, (p) => drawChicken(p, peck, flip, k % 2 === 1), x, 0.33, z, 0.62, 0.62);
  blob(out, x, 0, z, 0.55);
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  if (id === 1) { // hook: police and commandos close in on a bush at the forest edge; nothing there
    const [bx, , bz] = BUSH;
    for (let k = 0; k < 5; k++) {
      const o = k % 2 ? POLICE[k % 4] : COMMANDO[k], x = bx - 2.8 + k * 1.4, z = bz + 3.8 - Math.abs(k - 2) * 0.7 - 0.6 * smooth((t - 0.3) / 3);
      const expr: Expr = at(t, T_NEVER) ? (k % 2 ? "dazed" : "shock") : at(t, T_HUNTING) ? "stern" : "nervous";
      front(cam, t, out, 1 + k, o, `s${k}`, x, z, expr, k === 2 && at(t, T_ANNOUNCED) ? { wave: 0.6 } : {});
    }
    puff(out, t, T_NEVER - 0.1, bx, 0.9, bz + 0.6, 1.6);
    const qk = grow(t, T_NEVER, 0.4);
    card(out, "q", 200, 300, (p) => drawQ(p, "#fff3b0"), bx + 0.2, 3.1, bz + 0.8, 1.0 * qk, 1.5 * qk);
    return;
  }
  if (id === 2) { // golden: the suburb at dusk; then the security camera's view: a big sandy shape crosses the field
    const [x, , z] = beastField(t);
    if (f >= F_SECCAM) beast(cam, out, "field", { kind: "big", coat: SAND, phase: (t * 1.4) % 1, dim: 0.35 }, x, z, 1.9, 1);
    void T_SANDY;
    return;
  }
  if (id === 3) { // golden: the driver; the animal bounds across in front of his car
    const cx = carX(t);
    front(cam, t, out, 10, DRIVER, "driver", cx - 0.3, -1.1, at(t, T_JUMPED) ? "shock" : at(t, T_DRIVER) ? "neutral" : "smile", { mode: "sit" }, RY + 0.55, false);
    const u = leapU(t);
    if (u < 1) { // it waits behind the garden wall across the road, then bounds over the road and out past the lens
      const z = -9 + 19 * u, ly = 0.9 * Math.sin(Math.PI * Math.min(1, u * 1.6)) + (u > 0.6 ? 0.2 : 0) * 0;
      beast(cam, out, "leap", { kind: "big", coat: SAND, phase: -1, leap: u, dim: 0.25 }, cx + 3.6, z, 1.9, 1, RY, ly);
    }
    burst(out, t, T_JUMPED + 0.15, cx + 2.6, 2.4, -0.6, 1.4);
    void T_CAR;
    return;
  }
  if (id === 4) { // the office: the spokesman at the podium; two officials; punch on "found"
    const [px, pz] = PODIUM;
    front(cam, t, out, 20, SPOKES, "spokes", px, pz, at(t, T_ALIVE) ? "stern" : at(t, T_FOUND) ? "grin" : "neutral", at(t, T_FOUND) && !at(t, T_ALIVE + 0.4) ? { wave: 0.7 } : {}, 0.05);
    for (let k = 0; k < 2; k++) front(cam, t, out, 21 + k, OFFICIALS[k], `off${k}`, px - 2.2 + k * 4.4, pz - 1.4, at(t, T_FOUND) ? "smile" : "neutral", {}, 0.05);
    burst(out, t, T_FOUND - 0.05, px + 0.9, 2.6, pz + 0.6, 1.3);
    void T_GOVERNOR;
    return;
  }
  if (id === 5) { // the convoy: police by their cars, vets with a crate, commandos march up the road
    for (let k = 0; k < 3; k++) front(cam, t, out, 30 + k, POLICE[k], `p${k}`, -1 + k * 3.4, -3.2 + (k % 2) * 0.8, at(t, T_POLICE) ? "stern" : "neutral", k === 1 && at(t, T_POLICE) ? { wave: 0.6 } : {});
    for (let k = 0; k < 2; k++) front(cam, t, out, 34 + k, VET[k], `v${k}`, 3.0 + k * 1.3, 2.4, at(t, T_VETS) ? "smile" : "neutral");
    for (let k = 0; k < 4; k++) {
      const x = -16 + (t - 21) * 1.5 + k * 1.6 - Math.floor(k / 2) * 3.2, z = 0.9 + (k % 2) * 1.4;
      walker(cam, t, out, 40 + k, COMMANDO[k], `c${k}`, x, z, 1, 0, (t * 1.9 + (k % 2) * 0.5) % 1, at(t, T_COMMANDOS) ? "stern" : "neutral");
    }
    burst(out, t, T_COMMANDOS - 0.05, -9 + (t - 21) * 1.5, 2.6, 1.6, 1.3);
    void T_SEVENTY;
    return;
  }
  if (id === 6) { // a family hurries in at their gate; the barrier across the forest road, two officers
    const [dx, dz] = DOOR, home = smooth((t - T_HOME + 0.3) / 1.4);
    front(cam, t, out, 50, MUM, "mum", dx, dz - 0.5, "nervous", { wave: 0.7 });
    for (let k = 0; k < 2; k++) walker(cam, t, out, 51 + k, KIDS[k], `k${k}`, dx - 1.6 + k * 0.9 + 1.2 * home, dz - 1.6 + 0.8 * home, 1, 0.5, (t * 2.2 + k * 0.5) % 1, "nervous");
    for (let k = 0; k < 2; k++) front(cam, t, out, 53 + k, POLICE[k + 2], `p${k + 2}`, FX - 2.2 + k * 4.4, BAR_Z + 1.4, at(t, T_SEALED) ? "stern" : "neutral", k === 0 && at(t, T_SEALED) ? { wave: 0.8 } : {});
    burst(out, t, T_SEALED - 0.05, FX, 2.3, BAR_Z + 0.6, 1.6);
    return;
  }
  if (id === 7) { // drones over the trees; then the bait tray and the camera trap at a trunk, a vet kneeling
    if (f < F_BAIT) return;
    const bk = grow(t, T_BAIT - 0.3, 0.5);
    card(out, "bait", 300, 160, drawBait, FX + 6.0, RY + 0.1, FOREST_Z - 5.2, 1.0, 0.53 * bk);
    card(out, "trap", 220, 280, drawTrap, FX + 8.4, 0.95, FOREST_Z - 7.4, 0.42, 0.53);
    front(cam, t, out, 60, VET[0], "v0", FX + 5.0, FOREST_Z - 5.9, at(t, T_BUSHES) ? "smile" : "stern", at(t, T_BAIT) && !at(t, T_CAMERAS) ? { wave: 0.4 } : {}, 0);
    front(cam, t, out, 61, COMMANDO[1], "c1", FX + 9.4, FOREST_Z - 8.0, "stern", at(t, T_CAMERAS) ? { wave: 0.5 } : {}, 0);
    return;
  }
  if (id === 8) { // golden night yard: the sandy shape pads past the chickens; they don't even look up
    for (let k = 0; k < 5; k++) chicken(out, t, k, COOP[0] - 3.6 + k * 1.3 + 0.2 * (k % 2), COOP[2] - 3.0 - (k % 3) * 0.7, k % 2 === 0);
    const x = COOP[0] - 9 + (t - 37.0) * 2.4;
    beast(cam, out, "yard", { kind: "big", coat: SAND, phase: (t * 1.3) % 1, dim: 0.45 }, x, COOP[2] - 1.2, 1.9, 1, 0);
    void T_CHICKENS; void T_NEVER2;
    return;
  }
  if (id === 9) { // the office: the officials at the board, look again; the red cross over the picture
    const [bx, , bz] = BOARD;
    for (let k = 0; k < 3; k++) front(cam, t, out, 70 + k, k === 0 ? SPOKES : OFFICIALS[k], k === 0 ? "spokes" : `off${k}`, bx - 2.6 + k * 1.3, bz + 1.6 + (k % 2) * 0.5,
      at(t, T_BIGCAT) ? (k === 1 ? "pained" : "nervous") : at(t, T_NOT) ? "shock" : at(t, T_LOOK) ? "stern" : "neutral", k === 2 && at(t, T_PICTURES) && !at(t, T_NOT) ? { wave: 0.6 } : {}, 0.05);
    const ck = clamp01((t - T_NOT + 0.1) / 0.45);
    if (ck > 0) card(out, `cross${q(ck, 12)}`, 400, 300, (p) => drawCross(p, q(ck, 12)), bx, 2.05, bz + 0.05, 2.6, 1.95);
    burst(out, t, T_NOT - 0.05, bx + 1.0, 3.2, bz + 0.3, 1.4, "#ffd2a0");
    return;
  }
  if (id === 10) { // a big brown dog trots down the street; then a neighbour holds up her cat for a phone video
    if (f < F_OTHERS) { beast(cam, out, "dog", { kind: "dog", coat: DOGC, phase: (t * 2.0) % 1 }, dogX(t), 0.8, 1.05, 1); return; }
    const [ox, oz] = OWNER;
    front(cam, t, out, 80, NEIGHBOUR, "neighbour", ox, oz, at(t, T_LIONESS2) ? "laugh" : at(t, T_ASKING) ? "grin" : "smile", { wave: 0.75 });
    card(out, "phone", 100, 170, drawPhone, ox + 0.5 * cam.right.x, 1.78, oz + 0.5 * cam.right.z - 0.1, 0.16, 0.27);
    const lift = 0.06 * Math.sin(t * 3);
    card(out, `catHeld${q(lidAt(t, 81), 2)}`, 360, 420, (p) => drawCatSit(p, 0.2, q(lidAt(t, 81), 2)), ox - 0.05 * cam.right.x, 1.2 + lift, oz - 0.3, 0.6, 0.7);
    void T_CATS; void T_DOG;
    return;
  }
  if (id === 11) { // the empty forest road: the commandos file in under the trees
    for (let k = 0; k < 5; k++) walker(cam, t, out, 90 + k, COMMANDO[k], `c${k}`, FX - 0.9 + (k % 2) * 1.8, fileZ(t) - k * 2.2, 0, -1, (t * 1.9 + k * 0.3) % 1, "stern");
    void T_EMPTIED;
    return;
  }
  // id 12 (golden): up the road a big cat shape at the forest end, a dog, and the confident ginger cat on the wall
  beast(cam, out, "endBig", { kind: "big", coat: SAND, phase: -1, dim: 0.4 }, 9.5, -2.4, 1.9, -1);
  beast(cam, out, "endDog", { kind: "dog", coat: DOGC, phase: -1 }, 4.0, 1.4, 1.05, -1);
  const smug = smooth((t - T_CONFIDENT + 0.1) / 0.5);
  card(out, `catWall${q(smug, 8)}${q(lidAt(t, 99), 2)}`, 360, 420, (p) => drawCatSit(p, q(smug, 8), q(lidAt(t, 99), 2)), WALL_CAT[0], WALL_CAT[1] + 0.36, WALL_CAT[2], 0.62, 0.72);
  burst(out, t, T_LION3 - 0.05, 9.5, 2.5, -2.2, 1.4); burst(out, t, T_DOG2 - 0.05, 4.0, 1.7, 1.6, 1.0); burst(out, t, T_CONFIDENT - 0.05, WALL_CAT[0] + 0.3, 2.3, WALL_CAT[2], 0.9);
  void T_COMMENTS; void OX;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
