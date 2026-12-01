// The cast and hand-drawn effects of "The Legend of the Christmas Thorn": Joseph (a grey-haired traveller in a brown robe,
// always with his walking staff) and his three followers, medieval pilgrims, Cromwell's soldiers in buff coats and steel
// caps, and today's visitors, a guide, school children and their teacher. The drawn things: the staff in Joseph's hand,
// the axe swinging into the trunk, the flying thorn, the spring and winter signs, the question mark, the sprig of
// blossom, the gift box with a little crown, music notes, bursts and puffs. Cards that arrive mid-shot grow in (never
// pop), or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, SideOpts, INK, KID, fxBurst, fxPuff, fxNote } from "../../src/engine/toon";
import { CamInfo, Stage, Who, Place, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  SHOTS, TREE, TOP_Y, CYT, ROW_Z, VISIT, JOE, SLEEP, SOLD, GRAFTS, LAND_X, WATER_Y, F_JOE, F_LAY, F_TOOK,
  smooth, clamp01, hillY, boatZ, climbZ, sinkU, swingU, thornU, CLIMB_X,
  T_BLOOMS, T_CHRISTMAS, T_JOSEPH, T_BIBLE, T_FOLLOWERS, T_LANDED, T_XMAS2, T_SIGHED, T_WEARY, T_WEARYALL, T_PUSH2,
  T_GROUND, T_BURST, T_WHITE, T_BARE, T_CENTURIES, T_CROMWELL, T_SUPER, T_AXE, T_THORN, T_FLEW, T_BLINDED, T_EYE,
  T_TOWN, T_REAL, T_HAWTHORN, T_TWICE, T_SPRING, T_WINTER, T_NOBODY, T_OLDEST, T_CUTS, T_SPRIG, T_KING, T_STILL, T_BLOOMING,
} from "./story";

const JOSEPH: Outfit = { jacket: "#a8865e", pants: "#5a4a3a", boots: "#4a3426", hat: "hair", hair: "#cfc8bc", moustache: "#cfc8bc", dress: "#7a5a3e", skin: SKINS[1] };
const FOLLOW: Outfit[] = [
  { jacket: "#8a9a6e", pants: "#4a4a36", boots: "#3a2a22", hat: "hair", hair: "#3a2a22", moustache: "#3a2a22", dress: "#5f6f4e", skin: SKINS[3] },
  { jacket: "#a07890", pants: "#4a3a44", boots: "#3a2a22", hat: "hair", hair: "#7a4a2c", dress: "#6e5266", skin: SKINS[0] },
  { jacket: "#7a8aae", pants: "#3a4052", boots: "#3a2a22", hat: "hair", hair: "#2a2220", moustache: "#2a2220", dress: "#4f5f7e", skin: SKINS[2] },
];
const PILGRIM: Outfit[] = [0, 1, 2, 3, 4, 5, 6, 7].map((v): Outfit => ({
  jacket: ["#b05a3a", "#5a7a9a", "#8a7a4a", "#6a4a6a", "#4a6a4a", "#a0784a", "#7a3a3a", "#5a5a7a"][v], pants: "#4a4038", boots: "#3a2a22",
  hat: v % 3 === 1 ? "bonnet" : "hair", hair: ["#5a3b2a", "#2a2220", "#9a9488", "#7a4a2c"][v % 4], moustache: v % 4 === 2 ? "#9a9488" : undefined,
  dress: v % 2 ? ["#8a5a6a", "#5a6a8a", "#7a6a4a", "#6a7a5a"][v % 4] : undefined, skin: SKINS[v % 4] }));
const ROUNDHEAD: Outfit[] = [0, 1, 2].map((v): Outfit => ({ jacket: "#c8a26a", pants: "#4a4038", boots: "#2e2420", hat: "cap", cap: "#80868e",
  belt: "#8a2e2a", moustache: v === 1 ? undefined : "#3a2a1e", skin: SKINS[(v + 1) % 4], build: v === 0 ? "stout" : "adult" }));
const MODERN: Outfit[] = [
  { jacket: "#c2453a", pants: "#3b4a6a", boots: "#3a2a22", hat: "hair", hair: "#5a3b2a", skin: SKINS[0] },
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#d8a23a", moustache: "#2a2220", skin: SKINS[3] },
  { jacket: "#d8a23a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#2a2220", skin: SKINS[2] },
];
const GUIDE: Outfit = { jacket: "#3f7a5a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#9a9488", skin: SKINS[1] };
const TEACHER: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a", skin: SKINS[2] };
const KIDS: Outfit[] = [0, 1, 2, 3, 4, 5].map((v): Outfit => ({ ...KID, jacket: ["#2f4f8a", "#c2453a", "#2f4f8a", "#3f8f6a", "#2f4f8a", "#d8a23a"][v],
  pants: "#3b3f52", boots: "#2a2a30", hat: v % 2 ? "cap" : "hair", cap: ["#e2453c", "#e8c45a", "#3f8f6a"][v % 3], hair: ["#5a3b2a", "#2a2220", "#c88a4a"][v % 3], skin: SKINS[v % 4] }));
const rad = (d: number) => (d * Math.PI) / 180;

// ---------------- drawings ----------------
/** the walking staff (60 x 600): a gnarled pale-brown stick with a knob at the top */
const drawStaff = (p: Pen) => {
  p.stroke([[30, 590], [26, 400], [34, 200], [28, 40]], 16, "#8a6440");
  p.ell(29, 34, 15, 18, "#7a5434", 5);
};
/** the axe (400 x 140): a long handle to the right, the blade at the left end */
const drawAxe = (p: Pen) => {
  p.stroke([[110, 70], [390, 70]], 18, "#8a5a34");
  p.poly([[40, 20], [120, 48], [120, 92], [40, 120], [22, 70]], "#8d949c", 6);
  p.poly([[40, 20], [22, 70], [40, 120], [50, 70]], "#c9ccd2", 0);
};
/** a thorn (120 x 60), point to the left */
const drawThorn = (p: Pen) => { p.poly([[8, 30], [110, 14], [110, 46]], "#33241e", 5); };
/** spring (300 x 300): a yellow sun over a green sprig with pink blossom */
const drawSpring = (p: Pen) => {
  p.ell(200, 90, 52, 52, "#ffd25a", 7);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; p.stroke([[200 + Math.cos(a) * 66, 90 + Math.sin(a) * 66], [200 + Math.cos(a) * 88, 90 + Math.sin(a) * 88]], 8, "#f0b43a"); }
  p.stroke([[60, 280], [110, 200], [150, 150]], 12, "#6a4a32");
  for (const [x, y] of [[96, 214], [128, 176], [150, 150], [80, 246]] as const) { p.ell(x - 22, y, 20, 12, "#6aa84a", 5); p.ell(x + 10, y - 18, 17, 17, "#f2a6c0", 5); p.dot(x + 10, y - 18, 5, "#e8c45a"); }
};
/** winter (300 x 300): a six-armed snowflake */
const drawFlake = (p: Pen) => {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, ex = 150 + Math.cos(a) * 120, ey = 150 + Math.sin(a) * 120;
    p.stroke([[150, 150], [ex, ey]], 22, "#dff0ff");
    for (const k of [0.55, 0.78]) {
      const mx = 150 + Math.cos(a) * 120 * k, my = 150 + Math.sin(a) * 120 * k;
      for (const s of [-1, 1]) p.stroke([[mx, my], [mx + Math.cos(a + s * 0.8) * 34, my + Math.sin(a + s * 0.8) * 34]], 14, "#dff0ff");
    }
  }
  p.ell(150, 150, 22, 22, "#eef8ff", 6);
};
/** a sprig of winter blossom (240 x 200) */
const drawSprig = (p: Pen) => {
  p.stroke([[20, 180], [110, 110], [220, 60]], 12, "#5e4636");
  p.stroke([[110, 110], [140, 40]], 9, "#5e4636");
  for (const [x, y] of [[220, 52], [190, 70], [140, 34], [160, 86], [128, 60], [98, 100]] as const) { p.ell(x, y, 20, 18, "#f6f2ea", 5); p.dot(x, y, 5, "#e8c45a"); }
};
/** a gift box with a red ribbon and a little gold crown on the lid (260 x 260) */
const drawGift = (p: Pen) => {
  p.poly([[40, 120], [220, 120], [220, 250], [40, 250]], "#2f4f8a", 7);
  p.poly([[30, 96], [230, 96], [230, 128], [30, 128]], "#3a5ea0", 7);
  p.poly([[118, 96], [142, 96], [142, 250], [118, 250]], "#d8302e", 4);
  p.poly([[80, 92], [94, 40], [112, 70], [130, 30], [148, 70], [166, 40], [180, 92]], "#e8c45a", 6);
};
/** a question mark (200 x 300) */
const drawQ = (p: Pen, col: string) => {
  const g = p.g; g.font = "bold 260px sans-serif"; g.textAlign = "center"; g.lineWidth = 14; g.strokeStyle = INK; g.lineJoin = "round";
  g.strokeText("?", 100, 260); g.fillStyle = col; g.fillText("?", 100, 260);
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = hillY(x, z), shadow = true, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  if (shadow) blob(out, x, y, z, (o.build === "kid" ? 0.8 : 1) * scale);
};
/** someone walking along (dx, dz): side or front view picked from the camera */
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dx: number, dz: number, phase: number, expr: Expr, so: SideOpts = {}, y = hillY(x, z)) => {
  const v = viewOf(cam, x, z, dx, dz);
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: v.side, mirror: v.mirror },
    { mode: "march", phase: q(phase, 16), expr, blink: lidAt(t, i) }, { mode: "march", phase: q(phase, 16), expr, blink: lidAt(t, i), stride: Math.max(0.3, v.fs), ...so }, 1));
  blob(out, x, y, z, o.build === "kid" ? 0.8 : 1);
};
/** someone lying asleep on their side: the standing drawing turned a quarter, feet toward screen right */
const sleeper = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, y: number, z: number) => {
  const r = cam.right, fx = x + r.x * 0.95, fz = z + r.z * 0.95;
  const p = person(cam, who(i, o, okey), fx, y + 0.3, fz, { side: false, mirror: false }, { mode: "stand", expr: "smile_closed", blink: 1 }, {}, 1);
  const pl: Place = { ...p, roll: Math.PI / 2 };
  out.places.push(pl);
  blob(out, x, y, z, 1.5, 0.8);
  void t;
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
/** Joseph's staff held at his side (cam-right of him, or ahead of him when walking along dz) */
const staff = (cam: CamInfo, out: Stage, x: number, y: number, z: number, ahead: [number, number] | null = null) => {
  const ox = ahead ? ahead[0] * 0.38 : cam.right.x * 0.36, oz = ahead ? ahead[1] * 0.38 : cam.right.z * 0.36;
  card(out, "staff", 60, 600, drawStaff, x + ox, y + 0.98, z + oz, 0.19, 1.9);
};
/** music notes rising and drifting from a singer's head (seamless: each note lives 1.2 s, 4 in flight) */
const notes = (out: Stage, t: number, x: number, y: number, z: number, seed: number, fade = 1) => {
  for (let k = 0; k < 2; k++) {
    const ph = (t / 1.2 + seed * 0.37 + k * 0.5) % 1, s = 0.32 * fade * smooth(ph / 0.15) * (1 - smooth((ph - 0.8) / 0.2));
    const kind = (seed + k) % 3;
    card(out, `note${kind}`, 160, 200, (p) => fxNote(p, kind), x + 0.3 * Math.sin(ph * 4 + seed), y + 0.9 * ph, z, s * 0.8, s);
  }
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30);
  if (id === 1) { // hook: the thorn in blossom on the snowy crown; visitors under it look up
    VISIT.forEach(([x, z], k) => front(cam, t, out, 1 + k, MODERN[k], `m${k}`, x, z, at(t, T_BLOOMS) ? (k === 1 ? "laugh" : "grin") : "smile", k === 2 && at(t, T_BLOOMS) && !at(t, T_CHRISTMAS + 0.4) ? { wave: 0.7 } : {}));
    burst(out, t, T_BLOOMS - 0.05, TREE[0], TOP_Y + 4.6, TREE[2] + 0.8, 3.0);
    return;
  }
  if (id === 2) { // the levels from above; then Joseph standing in his boat with his staff
    if (f < F_JOE) return;
    const z = boatZ(t), y = WATER_Y - 0.35 + 0.32;
    front(cam, t, out, 10, JOSEPH, "joseph", LAND_X + 0.1, z - 1.2, at(t, T_BIBLE) ? "smile" : "stern", {}, y, false);
    staff(cam, out, LAND_X + 0.1, y, z - 1.2);
    for (let k = 0; k < 2; k++) front(cam, t, out, 11 + k, FOLLOW[k], `f${k}`, LAND_X - 0.5 + k * 1.0, z + 1.2 + k * 0.6, "neutral", {}, y, false);
    void T_JOSEPH;
    return;
  }
  if (id === 3) { // the boat sails in and lands on the snowy bank; Christmas Day: a sparkle as the bow touches
    const z = boatZ(t), y = WATER_Y - 0.35 + 0.32;
    front(cam, t, out, 10, JOSEPH, "joseph", LAND_X, z - 2.0, at(t, T_LANDED) ? "grin" : "stern", at(t, T_XMAS2) ? { wave: 0.6 } : {}, y, false);
    staff(cam, out, LAND_X, y, z - 2.0);
    for (let k = 0; k < 3; k++) front(cam, t, out, 11 + k, FOLLOW[k], `f${k}`, LAND_X - 0.5 + (k % 2) * 1.0, z - 0.4 + k * 1.1, at(t, T_LANDED) ? "smile" : "neutral", {}, y, false);
    burst(out, t, T_XMAS2 - 0.05, LAND_X, 2.6, z - 3.8, 1.8);
    void T_FOLLOWERS;
    return;
  }
  if (id === 4) { // the climb up the south slope; they stop, worn out: "we are weary all"
    const tStop = T_SIGHED + 0.25, tw = Math.min(t, tStop), z0 = climbZ(t);
    for (let k = 0; k < 4; k++) {
      const o = k === 0 ? JOSEPH : FOLLOW[k - 1], x = CLIMB_X + (k % 2 ? 0.9 : -0.3) * (k ? 1 : 0), z = z0 + k * 1.25;
      const expr: Expr = at(t, T_WEARYALL) ? (k === 0 ? "smile" : "relief") : at(t, T_WEARY) ? "pained" : at(t, T_SIGHED) ? "dazed" : "nervous";
      walker(cam, t, out, 10 + k, o, k ? `f${k - 1}` : "joseph", x, z, 0, -1, (tw * 1.5 + k * 0.3) % 1, expr);
      if (k === 0) staff(cam, out, x, hillY(x, z), z, [0, -1]);
    }
    puff(out, t, T_SIGHED, CLIMB_X - 0.3, hillY(CLIMB_X, z0) + 1.9, z0 - 0.5, 0.8);
    return;
  }
  if (id === 5) { // golden evening: Joseph pushes the staff into the frozen crown; then he lies down by it to sleep
    if (f < F_LAY) {
      const [x, z] = JOE;
      front(cam, t, out, 10, JOSEPH, "joseph", x, z, at(t, T_GROUND) ? "smile_closed" : at(t, T_PUSH2) ? "pained" : "nervous", { wave: 0.15 + 0.2 * (1 - sinkU(t)) });
      puff(out, t, T_PUSH2 + 0.05, TREE[0] + 0.2, TOP_Y - 0.25, TREE[2] + 0.3, 0.7);
      return;
    }
    sleeper(cam, t, out, 10, JOSEPH, "joseph", SLEEP[0], SLEEP[1], SLEEP[2]);
    for (let k = 0; k < 2; k++) sleeper(cam, t, out, 11 + k, FOLLOW[k], `f${k}`, -2.6 - k * 0.6, TOP_Y - 0.1 - k * 0.15, 2.4 + k * 1.6);
    return;
  }
  if (id === 6) { // golden morning: Joseph still asleep while the staff grows roots, boughs and thorns
    sleeper(cam, t, out, 10, JOSEPH, "joseph", SLEEP[0], SLEEP[1], SLEEP[2]);
    return;
  }
  if (id === 7) { // the crown among the bare trees: it bursts into white blossom; Joseph and his followers gape
    const P: [number, number][] = [[-2.4, 2.0], [-0.6, 3.2], [1.6, 2.9], [-3.0, 3.8]];
    P.forEach(([x, z], k) => {
      const expr: Expr = at(t, T_WHITE) ? (k % 2 ? "laugh" : "grin") : at(t, T_BURST) ? "shock" : at(t, T_BARE) ? "neutral" : "smile_closed";
      front(cam, t, out, 10 + k, k ? FOLLOW[k - 1] : JOSEPH, k ? `f${k - 1}` : "joseph", x, z, expr, k === 0 && at(t, T_WHITE) ? { wave: 0.8 } : {});
    });
    burst(out, t, T_BURST - 0.05, TREE[0], TOP_Y + 3.4, TREE[2] + 0.5, 3.2);
    return;
  }
  if (id === 8) { // pilgrims climb to the tree across the years
    for (let k = 0; k < 6; k++) {
      const a = 0.35 + k * 0.17, d = 9 + (k % 3) * 3.5 - (t - 31.6) * 1.1, x = Math.sin(a) * d, z = Math.cos(a) * d;
      walker(cam, t, out, 20 + k, PILGRIM[k], `p${k}`, x, z, -Math.sin(a), -Math.cos(a), (t * 1.6 + k * 0.29) % 1, k % 2 ? "smile" : "grin");
    }
    for (let k = 0; k < 2; k++) front(cam, t, out, 26 + k, PILGRIM[6 + k], `p${6 + k}`, 1.2 + k * 1.6, 2.8 - k * 0.4, at(t, T_CENTURIES) ? "laugh" : "smile", k === 0 ? { wave: 0.7 } : {});
    return;
  }
  if (id === 9) { // Cromwell's soldiers at the tree; their officer points at it; cut to the axe biting the trunk
    if (f < F_TOOK) {
      for (let k = 0; k < 3; k++) front(cam, t, out, 30 + k, ROUNDHEAD[k], `r${k}`, SOLD[0] - k * 1.2, SOLD[1] + k * 0.9, at(t, T_SUPER) ? "stern" : at(t, T_CROMWELL) ? "neutral" : "stern", k === 0 && at(t, T_SUPER) ? { wave: 0.9 } : {});
      return;
    }
    const r = cam.right, u = swingU(t), th = rad(70 + 110 * u);
    const px = TREE[0] + r.x * 1.25, py = TOP_Y + 0.55, pz = TREE[2] + r.z * 1.25 + 0.25, L = 0.62;
    const cx = px + r.x * Math.cos(th) * L, cy = py + Math.sin(th) * L, cz = pz + r.z * Math.cos(th) * L;
    card(out, "axe", 400, 140, drawAxe, cx, cy, cz, 1.24, 0.43, false, th - Math.PI);
    burst(out, t, T_AXE - 0.05, TREE[0] + r.x * 0.15, TOP_Y + 0.72, TREE[2] + r.z * 0.15 + 0.3, 1.5, "#f4d8a0");
    puff(out, t, T_AXE, TREE[0] + r.x * 0.2, TOP_Y + 0.6, TREE[2] + 0.3, 0.6);
    return;
  }
  if (id === 10) { // the felled tree; a thorn flies off it into the soldier's eye
    const [sx, sz] = SOLD, sy = hillY(sx, sz);
    const hurt = at(t, T_BLINDED);
    front(cam, t, out, 30, ROUNDHEAD[0], "r0", sx, sz, hurt ? "pained" : at(t, T_THORN) ? "shock" : "grin", hurt ? { wave: 1.0 } : {});
    for (let k = 1; k < 3; k++) front(cam, t, out, 30 + k, ROUNDHEAD[k], `r${k}`, sx - 1.6 * k, sz - 1.4 + k * 0.3, at(t, T_EYE) ? "shock" : "neutral");
    const u = thornU(t);
    if (u > 0 && u < 1) {
      const x0 = TREE[0] + 0.4, y0 = TOP_Y + 1.0, z0 = TREE[2] - 1.4, x1 = sx + 0.08, y1 = sy + 1.78, z1 = sz + 0.2;
      const k = smooth(u / 0.15) * (1 - smooth((u - 0.8) / 0.2));
      card(out, "thorn", 120, 60, drawThorn, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + 0.6 * Math.sin(Math.PI * u), z0 + (z1 - z0) * u, 0.32 * k, 0.16 * k, false, rad(-20 + 360 * u));
    }
    burst(out, t, T_BLINDED - 0.05, sx + 0.12, sy + 1.8, sz + 0.25, 1.1, "#ffd2a0");
    void T_FLEW;
    return;
  }
  if (id === 11) { // the town's gardens: grafts of the thorn in bloom; townsfolk by them
    [GRAFTS[0], GRAFTS[4], GRAFTS[6]].forEach(([x, z], k) => front(cam, t, out, 40 + k, PILGRIM[k + 2], `p${k + 2}`, x + 2.4, z + 1.8, "smile", k === 1 ? { wave: 0.7 } : {}, 0));
    void T_TOWN;
    return;
  }
  if (id === 12) { // today: a guide shows the blossom; signs for spring and winter grow either side of the tree
    front(cam, t, out, 50, GUIDE, "guide", 1.8, 2.6, at(t, T_TWICE) ? "grin" : "smile", at(t, T_HAWTHORN) ? { wave: 0.9 } : {});
    for (let k = 0; k < 2; k++) front(cam, t, out, 51 + k, MODERN[k], `m${k}`, 3.4 + k * 1.2, 4.6 - k * 0.3, at(t, T_WINTER) ? "laugh" : "smile");
    const r = cam.right, gs = grow(t, T_SPRING - 0.1, 0.4), gw = grow(t, T_WINTER - 0.1, 0.4);
    card(out, "spring", 300, 300, drawSpring, TREE[0] - r.x * 0.55, TOP_Y + 3.4, TREE[2] - r.z * 0.55 + 1.6, 1.15 * gs, 1.15 * gs);
    card(out, "flake", 300, 300, drawFlake, TREE[0] + r.x * 0.9, TOP_Y + 3.4, TREE[2] + r.z * 0.9 + 1.6, 1.1 * gw, 1.1 * gw);
    burst(out, t, T_TWICE - 0.05, TREE[0], TOP_Y + 3.6, TREE[2] + 0.8, 2.4);
    void T_REAL;
    return;
  }
  if (id === 13) { // golden dusk: the crown against the sky; a question mark grows over it
    const g = grow(t, T_NOBODY - 0.15, 0.45);
    card(out, "q", 200, 300, (p) => drawQ(p, "#fff3b0"), TREE[0], TOP_Y + 7.6, TREE[2] + 0.5, 1.7 * g, 2.55 * g);
    return;
  }
  if (id === 14) { // the churchyard thorn: the children sing; the oldest cuts a sprig of blossom for the King
    const [tx, , tz] = CYT;
    for (let k = 0; k < 5; k++) {
      const x = tx - 3.2 + k * 1.15, z = ROW_Z + (k % 2) * 0.5;
      front(cam, t, out, 60 + k, KIDS[k], `k${k}`, x, z, at(t, T_CUTS) ? (k % 2 ? "grin" : "laugh") : k % 2 ? "whistle" : "laugh", {}, 0);
      notes(out, t, x, 1.75, z, k, 1 - smooth((t - T_CUTS + 0.35) / 0.35));
    }
    const ox = tx + 1.4, oz = tz + 1.8, hold = grow(t, T_CUTS - 0.1, 0.35);
    front(cam, t, out, 66, KIDS[5], "k5", ox, oz, at(t, T_SPRIG) ? "grin" : at(t, T_OLDEST) ? "smile" : "laugh", at(t, T_CUTS) ? { wave: 0.8 } : {}, 0, true, 1.12);
    card(out, "sprig", 240, 200, drawSprig, ox + cam.right.x * 0.45, 1.85, oz + cam.right.z * 0.45 + 0.1, 0.62 * hold, 0.52 * hold);
    front(cam, t, out, 67, TEACHER, "teacher", tx + 2.7, ROW_Z - 1.6, at(t, T_KING) ? "grin" : "smile", {}, 0);
    const gk = grow(t, T_KING - 0.2, 0.4);
    card(out, "gift", 260, 260, drawGift, tx + 2.3, 0.3, ROW_Z + 0.6, 0.6 * gk, 0.6 * gk);
    burst(out, t, T_SPRIG - 0.05, ox + cam.right.x * 0.45, 2.0, oz + 0.2, 1.2);
    return;
  }
  // id 15 (golden end): the old axe head in the snow; up on the crown the thorn still blooms, visitors under it
  VISIT.forEach(([x, z], k) => front(cam, t, out, 70 + k, MODERN[k], `m${k}`, x, z, at(t, T_STILL) ? "grin" : "smile_closed", {}));
  burst(out, t, T_BLOOMING - 0.05, TREE[0], TOP_Y + 4.8, TREE[2] + 0.8, 2.6, "#ffe9c0");
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
