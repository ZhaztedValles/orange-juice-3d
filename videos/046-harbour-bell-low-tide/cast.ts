// The cast and hand-drawn effects of "Puzzle: Someone Stole the Harbour Bell on Lantern Night": old Bram the harbour
// master (navy coat and cap, white moustache), Agnes the net mender (bonnet), Tomas the baker (all in white), Silas the
// fisherman (yellow oilskin), and the villagers of the parade. The drawn things: paper fish lanterns on sticks, Bram's
// hand lantern, the polishing cloth's sparkle, the bell's ring marks, a net on the shed wall, the tray of fish buns and
// their steam, Silas's oars and his thought of rowing on the waves, and the question marks. Cards that arrive mid-shot
// grow in (never pop), or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, SideOpts, INK, townsfolk, fxBurst, fxPuff, fxNote, fxCloud } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight, viewOf } from "../../src/engine/cards";
import {
  SHOTS, BELL, SHED, BAKERY, PIVOT_Y, BRAM_AT, LINE_Z, SUSPECT_X, AGNES_AT, TOMAS_AT, SILAS_AT, LIGHT,
  smooth, clamp01, paradeX, bramX,
  T_STOLE, T_BELL, T_SEA, T_BRASS, T_POLISHED, T_BRAM, T_RANG, T_PARADE, T_FISH, T_GONE, T_ROPE, T_TWO, T_TRUTH,
  T_NETS, T_LAMP, T_BUNS, T_SMELL, T_ROWED, T_POTS, T_NOT, T_NINE2, T_LOOKED, T_HARBOUR, T_SMILED, T_WALKED, T_LIAR,
  T_WHO, T_COMMENTS,
} from "./story";

const BRAM: Outfit = { jacket: "#2f3f63", pants: "#2e3140", boots: "#2a2420", hat: "cap", cap: "#24304a", moustache: "#e4ded4", skin: SKINS[1], build: "stout", buttons: "#e8c45a" };
const AGNES: Outfit = { jacket: "#6a4a7a", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#b5653f", skin: SKINS[2] };
const TOMAS: Outfit = { jacket: "#f1ece2", pants: "#6a6f7e", boots: "#3a2a22", hat: "cap", cap: "#f8f5ee", skin: SKINS[0], build: "stout" };
const SILAS: Outfit = { jacket: "#e0b040", pants: "#2f3a4e", boots: "#2a2420", hat: "cap", cap: "#3a4a5a", moustache: "#5a3a24", skin: SKINS[3] };
const FOLK: Outfit[] = [0, 1, 2, 3, 4, 5, 6, 7].map((v) => townsfolk(v));
const I_BRAM = 1, I_AGNES = 2, I_TOMAS = 3, I_SILAS = 4;

// ---------------- drawings ----------------
const FISH = ["#ff8a3a", "#ffd04a", "#ff6a6a", "#ffb0d8"];
/** a paper fish lantern on a stick (200 x 420): the fish glows warm, a little flicker in its belly */
const drawFish = (p: Pen, c: number, k: number) => {
  p.stroke([[100, 416], [100, 150]], 12, "#5a4030");
  p.stroke([[100, 150], [100, 126]], 5, INK);
  const col = FISH[c % FISH.length];
  p.poly([[20, 70], [60, 30], [130, 30], [168, 70], [130, 110], [60, 110]], col, 6);
  p.poly([[160, 70], [196, 36], [196, 104]], col, 6);
  p.ell(95, 70, 46 - k * 3, 24 - k * 2, "#fff4c8", 0);
  p.dot(48, 62, 7);
};
/** Bram's hand lantern (140 x 220): a black frame round a warm glow */
const drawLantern = (p: Pen) => {
  p.arc(70, 30, 26, 22, 180, 360, 6);
  p.poly([[36, 44], [104, 44], [96, 60], [44, 60]], "#2e3036", 5);
  p.poly([[40, 60], [100, 60], [100, 180], [40, 180]], "#ffd890", 6);
  p.ell(70, 120, 18, 30, "#fff6d8", 0);
  p.poly([[34, 180], [106, 180], [106, 200], [34, 200]], "#2e3036", 5);
};
/** a polishing cloth (160 x 120) */
const drawCloth = (p: Pen) => p.poly([[10, 30], [80, 8], [150, 40], [130, 110], [40, 100]], "#f4efe2", 6);
/** a fishing net hung on the wall (320 x 220): brown diamond mesh with corks along the top */
const drawNet = (p: Pen) => {
  const g = p.g; g.strokeStyle = "#7a5a3a"; g.lineWidth = 4;
  for (let i = -6; i < 12; i++) { g.beginPath(); g.moveTo(i * 30, 30); g.lineTo(i * 30 + 190, 215); g.stroke(); g.beginPath(); g.moveTo(i * 30 + 190, 30); g.lineTo(i * 30, 215); g.stroke(); }
  for (let x = 20; x < 320; x += 50) p.ell(x, 26, 14, 10, "#e0a040", 4);
  p.stroke([[6, 26], [314, 26]], 6, "#5a4030");
};
/** a tray of fish-shaped buns (300 x 140) */
const drawBuns = (p: Pen) => {
  p.poly([[10, 90], [290, 90], [270, 130], [30, 130]], "#8a6440", 6);
  for (let i = 0; i < 4; i++) {
    const x = 50 + i * 66;
    p.poly([[x - 30, 74], [x - 10, 50], [x + 22, 50], [x + 32, 74], [x + 22, 96], [x - 10, 96]], "#d89a4a", 5);
    p.poly([[x + 28, 74], [x + 44, 56], [x + 44, 92]], "#d89a4a", 4);
    p.dot(x - 14, 68, 4);
  }
};
/** two oars over the shoulder (420 x 140) */
const drawOars = (p: Pen) => {
  for (const dy of [0, 36]) {
    p.stroke([[20, 40 + dy], [300, 40 + dy]], 12, "#a07a4a");
    p.poly([[290, 26 + dy], [410, 20 + dy], [410, 62 + dy], [290, 54 + dy]], "#c09a5a", 5);
  }
};
/** Silas's story in a thought cloud (360 x 300): a little rowing boat out on blue waves */
const drawRowing = (p: Pen) => {
  p.ell(180, 130, 165, 115, "#ffffff", 7);
  p.ell(60, 270, 20, 16, "#ffffff", 5); p.ell(30, 292, 10, 8, "#ffffff", 4);
  const g = p.g; g.save(); g.beginPath(); g.ellipse(180, 130, 158, 108, 0, 0, Math.PI * 2); g.clip();
  p.poly([[0, 150], [360, 150], [360, 300], [0, 300]], "#4a8fd0", 0);
  for (let x = 20; x < 360; x += 60) p.arc(x, 162, 24, 10, 180, 360, 5, "#e8f4ff");
  p.poly([[110, 120], [250, 120], [230, 160], [130, 160]], "#e0b040", 6);
  p.stroke([[140, 118], [90, 168]], 7, "#a07a4a"); p.stroke([[220, 118], [270, 168]], 7, "#a07a4a");
  p.ell(180, 96, 18, 22, "#3a4a5a", 5);
  g.restore();
};
/** a question mark (200 x 300) in warm white with an ink outline */
const drawQ = (p: Pen) => {
  const g = p.g; g.lineCap = "round"; g.lineJoin = "round";
  const path = () => { g.beginPath(); g.moveTo(52, 92); g.bezierCurveTo(52, 20, 160, 10, 160, 90); g.bezierCurveTo(160, 140, 100, 140, 100, 200); };
  path(); g.strokeStyle = INK; g.lineWidth = 58; g.stroke();
  path(); g.strokeStyle = "#ffe9a8"; g.lineWidth = 36; g.stroke();
  p.ell(100, 262, 26, 26, "#ffe9a8", 8);
};
/** ring marks round the bell (300 x 300): three short arcs either side */
const drawRing = (p: Pen, u: number) => {
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const r = 50 + k * 34 + 30 * u;
    p.arc(150, 150, r, r, s > 0 ? -35 : 145, s > 0 ? 35 : 215, 9 - k * 2, "#fff3b0");
  }
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = 0, shadow = true, scale = 1) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, scale));
  if (shadow) blob(out, x, y, z, (o.build === "kid" ? 0.8 : 1) * scale);
};
/** someone walking along (dx, dz): side or front view picked from the camera */
const walker = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dx: number, dz: number, phase: number, expr: Expr, so: SideOpts = {}, y = 0) => {
  const v = viewOf(cam, x, z, dx, dz);
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: v.side, mirror: v.mirror },
    { mode: "stroll", phase: q(phase, 16), expr, blink: lidAt(t, i) }, { mode: "march", phase: q(phase, 16), expr, blink: lidAt(t, i), stride: Math.max(0.3, v.fs), ...so }, 1));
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
const puff = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, dur = 0.9) => {
  const u = (t - t0) / dur;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15);
  card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y + 0.5 * u, z, s * (0.6 + 0.6 * u), s * (0.6 + 0.6 * u), true);
};
/** a fish lantern held up beside someone (cam-right of them) */
const fish = (cam: CamInfo, out: Stage, t: number, x: number, y: number, z: number, c: number) => {
  const k = Math.floor(t * 6 + c * 1.3) % 3, bob = 0.06 * Math.sin(t * 5 + c);
  card(out, `fish${c % 4}_${k}`, 200, 420, (p) => drawFish(p, c, k), x + cam.right.x * 0.42, y + 1.7 + bob, z + cam.right.z * 0.42, 0.55, 1.15);
};
/** a question mark over someone's head, bobbing */
const qmark = (out: Stage, t: number, t0: number, x: number, z: number, i: number) => {
  const g = grow(t, t0 + i * 0.12, 0.4), y = 2.55 + 0.05 * Math.sin(t * 3 + i);
  card(out, "q", 200, 300, drawQ, x, y, z, 0.42 * g, 0.63 * g);
};
/** fireworks: a slower, bigger burst in the sky */
const drawFw = (p: Pen, u: number, col: string) => {
  const g = p.g, r = 40 + 200 * (1 - (1 - u) ** 3), a = 1 - 0.8 * u;
  g.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const th = (i / 16) * Math.PI * 2 + (i % 2) * 0.1, c = Math.cos(th), s = Math.sin(th), r0 = r * (0.35 + 0.25 * u);
    g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = 12 * (1 - u) + 4;
    g.beginPath(); g.moveTo(250 + c * r0, 250 + s * r0); g.lineTo(250 + c * r, 250 + s * r); g.stroke();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(250 + c * r, 250 + s * r, 7 * (1 - u) + 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
};
const FW = ["#ff6a5a", "#ffe066", "#7ee0ff", "#b8ff8a", "#ff9ae0"];
const firework = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, col: string) => {
  const u = (t - t0 + 1e-6) / 0.9;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15), k = smooth(u / 0.12);
  card(out, `fw${col}${uq}`, 500, 500, (pn) => drawFw(pn, uq, col), x, y, z, s * k, s * k, true);
};

// ---------------- the shots ----------------
const [BX, , BZ] = BELL;
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  if (id === 1) { // hook: the empty rope swings; Bram with his lantern stares at it; the harbour of mud beyond
    front(cam, t, out, I_BRAM, BRAM, "bram", 0.4, -0.6, at(t, T_SEA) ? "stern" : at(t, T_BELL) ? "shock" : "nervous", { look: 0.6 });
    card(out, "lantern", 140, 220, drawLantern, 0.4 + cam.right.x * 0.45, 0.95, -0.6 + cam.right.z * 0.45, 0.32, 0.5);
    burst(out, t, T_BELL - 0.05, BX, PIVOT_Y - 0.6, BZ + 0.3, 1.6);
    burst(out, t, T_SEA - 0.05, 4, -1.6, 20, 4.5, "#ffe2b0");
    void T_STOLE;
    return;
  }
  if (id === 2) { // day: the village from over the harbour; villagers on the quay, Bram at the bell
    front(cam, t, out, I_BRAM, BRAM, "bram", BRAM_AT[0], BRAM_AT[2], "smile");
    for (let k = 0; k < 4; k++) walker(cam, t, out, 20 + k, FOLK[k], `f${k}`, -14 + k * 6 + 0.9 * (t - 5), -4 - (k % 2) * 2.5, 1, 0, (t * 1.4 + k * 0.3) % 1, "smile");
    return;
  }
  if (id === 3) { // day: Bram polishes the bell, proud; sparkle on "polished", grin on "Bram"
    const rub = 0.75 + 0.15 * Math.sin(t * 9);
    front(cam, t, out, I_BRAM, BRAM, "bram", BRAM_AT[0], BRAM_AT[2], at(t, T_BRAM) ? "grin" : at(t, T_BRASS) ? "smile" : "smile_closed", { wave: rub });
    card(out, "cloth", 160, 120, drawCloth, BX - 0.45, PIVOT_Y - 0.55 + 0.08 * Math.sin(t * 9), BZ + 0.5, 0.34, 0.26);
    burst(out, t, T_POLISHED - 0.05, BX + 0.2, PIVOT_Y - 0.5, BZ + 0.55, 1.2, "#fff6c8");
    burst(out, t, T_BRAM - 0.05, BX - 0.3, PIVOT_Y - 0.3, BZ + 0.55, 0.9, "#fff6c8");
    return;
  }
  if (id === 4) { // evening: Bram pulls the rope, the bell rings, the villagers gather with fish lanterns
    const pull = clamp01(1 - Math.abs(t - T_RANG) / 0.35);
    front(cam, t, out, I_BRAM, BRAM, "bram", BRAM_AT[0], BRAM_AT[2], at(t, T_RANG) ? "laugh" : "smile", { wave: 0.5 + 0.4 * pull });
    for (let s = 0; s < 3; s++) {
      const u = clamp01((t - T_RANG - s * 0.45) / 0.7);
      if (u > 0 && u < 1) card(out, `ring${q(u, 10)}`, 300, 300, (p) => drawRing(p, q(u, 10)), BX, PIVOT_Y - 0.5, BZ + 0.3, 2.2 * Math.sin(Math.PI * u), 2.2 * Math.sin(Math.PI * u), true);
    }
    for (let k = 0; k < 3; k++) {
      const u = clamp01((t - T_RANG - 0.2 - k * 0.35) / 1.2);
      card(out, `note${k % 2}`, 200, 240, (p) => fxNote(p, k % 2, "#fff3b0"), BX + (k - 1) * 0.9, PIVOT_Y + 0.2 + 0.8 * u, BZ + 0.4, 0.4 * Math.sin(Math.PI * u), 0.48 * Math.sin(Math.PI * u), true);
    }
    for (let k = 0; k < 3; k++) {
      const x = 2.2 + k * 1.3, z = -4.0 - (k % 2) * 1.2;
      front(cam, t, out, 20 + k, FOLK[k], `f${k}`, x, z, at(t, T_PARADE) ? "grin" : "smile", {});
      fish(cam, out, t, x, 0, z, k);
    }
    return;
  }
  if (id === 5) { // the lantern parade along the quay toward the hill, fish glowing
    const x0 = paradeX(t);
    for (let k = 0; k < 9; k++) {
      const x = x0 + k * 1.2 + (k % 2) * 0.3, z = -3.2 - (k % 3) * 1.1;
      walker(cam, t, out, 20 + k, FOLK[k % 8], `f${k % 8}`, x, z, -1, 0, (t * 1.5 + k * 0.31) % 1, at(t, T_FISH) ? (k % 2 ? "laugh" : "grin") : "smile");
      fish(cam, out, t, x, 0, z, k);
    }
    return;
  }
  if (id === 6) return; // the tide runs out: the harbour alone
  if (id === 7) { // Bram comes back with his lantern; the bell is gone
    const x = bramX(t), walking = t < 27.9;
    if (walking) walker(cam, t, out, I_BRAM, BRAM, "bram", x, -1.6, 1, 0, (t * 1.4) % 1, "whistle");
    else front(cam, t, out, I_BRAM, BRAM, "bram", x, -1.6, at(t, T_GONE) ? "shock" : "neutral", { look: 0.4 });
    card(out, "lantern", 140, 220, drawLantern, x + cam.right.x * 0.45, 0.95, -1.6 + cam.right.z * 0.45, 0.32, 0.5);
    burst(out, t, T_GONE - 0.05, BX, PIVOT_Y - 0.6, BZ, 1.8);
    return;
  }
  if (id === 8) { // the empty rope against the sky; the lighthouse beyond
    void T_ROPE; void LIGHT;
    return;
  }
  if (id === 9) { // the three suspects in a row; question marks; Bram to one side
    const cast: [Outfit, string, number][] = [[AGNES, "agnes", I_AGNES], [TOMAS, "tomas", I_TOMAS], [SILAS, "silas", I_SILAS]];
    cast.forEach(([o, key, i], k) => {
      front(cam, t, out, i, o, key, SUSPECT_X[k], LINE_Z, at(t, T_TRUTH) ? "smile_closed" : "nervous");
      qmark(out, t, 32.4, SUSPECT_X[k], LINE_Z, k);
    });
    front(cam, t, out, I_BRAM, BRAM, "bram", 13.4, -2.2, at(t, T_TWO) ? "stern" : "neutral");
    return;
  }
  if (id === 10) { // Agnes at her shed: the net on the wall, the window lit
    front(cam, t, out, I_AGNES, AGNES, "agnes", AGNES_AT[0], AGNES_AT[2], at(t, T_LAMP) ? "smile" : at(t, T_NETS) ? "smile_closed" : "neutral", at(t, T_LAMP) ? { wave: 0.7 } : {});
    card(out, "net", 320, 220, drawNet, SHED[0] - 1.25, 1.35, SHED[2] + 1.36, 1.1, 0.76);
    burst(out, t, T_LAMP - 0.05, SHED[0], 1.4, SHED[2] + 1.5, 1.6, "#ffe2a0");
    return;
  }
  if (id === 11) { // Tomas at the bakery with a tray of buns; steam rises on "smell"
    front(cam, t, out, I_TOMAS, TOMAS, "tomas", TOMAS_AT[0], TOMAS_AT[2], at(t, T_SMELL) ? "grin" : "smile", { wave: 0.3 });
    const g = grow(t, T_BUNS - 0.1, 0.4);
    const tx = TOMAS_AT[0] + cam.right.x * 0.55, tz = TOMAS_AT[2] + cam.right.z * 0.55 + 0.2;
    card(out, "buns", 300, 140, drawBuns, tx, 1.15, tz, 0.8 * (0.4 + 0.6 * g), 0.37 * (0.4 + 0.6 * g));
    for (let k = 0; k < 3; k++) puff(out, t, T_SMELL - 0.1 + k * 0.3, tx - 0.2 + k * 0.2, 1.35, tz, 0.55, 1.2);
    return;
  }
  if (id === 12) { // Silas with his oars on the quay; his story in a thought cloud; the stranded boats behind him
    front(cam, t, out, I_SILAS, SILAS, "silas", SILAS_AT[0], SILAS_AT[2], at(t, T_NINE2) ? "smile_closed" : at(t, T_NOT) ? "grin" : at(t, T_ROWED) ? "smile" : "neutral", at(t, T_POTS) && !at(t, T_NINE2) ? { wave: 0.8 } : {});
    card(out, "oars", 420, 140, drawOars, SILAS_AT[0] - cam.right.x * 0.55, 0.85, SILAS_AT[2] - cam.right.z * 0.55 - 0.15, 1.1, 0.37, false, 0.9);
    const g = grow(t, T_ROWED - 0.12, 0.45);
    card(out, "rowing", 360, 300, drawRowing, SILAS_AT[0] + cam.right.x * 0.6, 2.3, SILAS_AT[2] + cam.right.z * 0.75 + 0.2, 1.25 * g, 1.04 * g);
    return;
  }
  if (id === 13) { // Bram looks along the faces (seen past him), then out at the harbour
    front(cam, t, out, I_BRAM, BRAM, "bram", 8.1, -1.9, at(t, T_HARBOUR) ? "stern" : "neutral", { look: Math.sin((t - T_LOOKED) * 2.2) });
    const cast: [Outfit, string, number][] = [[AGNES, "agnes", I_AGNES], [TOMAS, "tomas", I_TOMAS], [SILAS, "silas", I_SILAS]];
    cast.forEach(([o, key, i], k) => front(cam, t, out, i, o, key, SUSPECT_X[k], LINE_Z, "nervous"));
    return;
  }
  if (id === 14) { // Bram smiles and walks straight toward the lens
    const z = -0.8 - 2.4 * smooth((t - T_WALKED + 0.1) / 1.4), walking = t > T_WALKED - 0.1 && t < T_WALKED + 1.3;
    if (walking) walker(cam, t, out, I_BRAM, BRAM, "bram", 9, z, 0, -1, (t * 1.5) % 1, "grin");
    else front(cam, t, out, I_BRAM, BRAM, "bram", 9, z, at(t, T_LIAR) ? "grin" : at(t, T_SMILED) ? "smile" : "neutral");
    return;
  }
  // id 15 (end): the three suspects with question marks; fireworks over the harbour
  const cast: [Outfit, string, number][] = [[AGNES, "agnes", I_AGNES], [TOMAS, "tomas", I_TOMAS], [SILAS, "silas", I_SILAS]];
  cast.forEach(([o, key, i], k) => {
    front(cam, t, out, i, o, key, SUSPECT_X[k], LINE_Z, k === 1 ? "smile_closed" : "neutral");
    qmark(out, t, T_WHO - 0.2, SUSPECT_X[k], LINE_Z, k);
  });
  for (let i = 0; i < 9; i++) firework(out, t, 60.6 + i * 0.6, -5 + ((i * 7) % 11) * 2.8, 14 + ((i * 5) % 7) * 1.4, 40 + ((i * 3) % 5) * 3, 10, FW[i % FW.length]);
  void T_COMMENTS; void fxCloud;
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
