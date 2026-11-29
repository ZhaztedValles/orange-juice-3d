// The cast and hand-drawn props of "A Sailboat With No Water Under It Raced an Express Train" (the Hudson, 1871):
// John Roosevelt (top hat, dark coat, moustache) and his crewman in a navy jacket, the engine driver in his cab, the
// families of Poughkeepsie on the ice, the starter with his flag, railway workers, a washerwoman and a boy at the
// washtub, the crowd at Ossining. The drawn props: a long measuring arrow, the starter's flag, a question mark, a puff
// of breeze, the bar of soap, the arrows of the explanation, music notes, smoke from the engine and spray from the
// skates. Every prop is an unlit ink-outlined drawing; cards that arrive mid-shot grow in slowly or arrive on a cut.
import { Pen, SKINS, Outfit, Expr, FrontOpts, townsfolk, KID, fxBurst, fxPuff, fxNote } from "../../src/engine/toon";
import { CamInfo, Stage, Who, q, lidAt, person, blob, setStageLight } from "../../src/engine/cards";
import {
  D0, SHOTS, BANK_H, RAIL_Z, RAIL_Y, YZ, PLANK, FLAT_X, TUB, FAMS, SMALL, JOHN, STARTER, X_FIN, smooth, raceT, trainX, yachtX,
  heelAt, homeX, F_SAILBOATS, F_SAILS, F_SKATES, T_GO,
  T_RACED, T_WON, T_PROUD, T_RICH, T_ROOSEVELT, T_PRESIDENT, T_SEVENTY, T_LONG, T_BIG, T_FLATCAR, T_CHICAGO, T_SET, T_SIDE,
  T_ROARED, T_SANG, T_HOW, T_BREEZE, T_STEAM, T_SOAP, T_SQUEEZE, T_SHOOTS, T_FORWARD, T_ALONG, T_NEVER, T_OUTRUNS, T_SEVENTYFIVE,
  T_AHEAD, T_LOST, T_BOAT2, T_BACK, T_TRAIN2, T_GIANT2,
} from "./story";

const JOHN_O: Outfit = { jacket: "#2a2a34", pants: "#2e2a34", boots: "#1e1a1e", hat: "tophat", buttons: "#e8c45a", moustache: "#4a3020", build: "stout", skin: SKINS[0] };
const CREW: Outfit = { jacket: "#26305a", pants: "#4a4a52", boots: "#1e1a1e", hat: "cap", cap: "#26305a", buttons: "#e8c45a", skin: SKINS[1] };
const DRIVER: Outfit = { jacket: "#4a5a72", pants: "#3a4456", boots: "#2a2228", hat: "cap", cap: "#5a6a80", moustache: "#5a3a2a", skin: SKINS[2] };
const STARTER_O: Outfit = { jacket: "#a8432f", pants: "#3a3440", boots: "#1e1a1e", hat: "tophat", buttons: "#e8c45a", skin: SKINS[3] };
const WORK = [0, 1].map((v): Outfit => ({ jacket: ["#6a5a48", "#a84a3c"][v], pants: "#4a4a52", boots: "#3a2a20", hat: "cap", cap: "#4f4438", moustache: v ? "#5a3a2a" : undefined, skin: SKINS[(v + 2) % 4] }));
const FOLK = [0, 1, 2, 3, 4, 5, 6, 7].map(townsfolk);
const INKC = "#241726";

// ---------------- drawings ----------------
/** a long two-headed measuring arrow (1024 x 96) */
const drawMeasure = (p: Pen) => {
  p.poly([[8, 48], [88, 6], [88, 30], [936, 30], [936, 6], [1016, 48], [936, 90], [936, 66], [88, 66], [88, 90]], "#f0b83a", 7);
};
/** the starter's flag on a stick (200 x 200) */
const drawFlag = (p: Pen) => {
  p.line([[40, 196], [40, 12]], "#6b4a2e", 12);
  p.poly([[44, 14], [190, 30], [176, 78], [190, 118], [44, 104]], "#d6453a", 7);
};
/** a big question mark (160 x 220) */
const drawQ = (p: Pen) => {
  const g = p.g; g.font = "bold 200px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 14; g.strokeStyle = INKC; g.strokeText("?", 80, 116); g.fillStyle = "#f0b83a"; g.fillText("?", 80, 116);
};
/** a gentle breeze (300 x 160): three curling wind strokes */
const drawBreeze = (p: Pen) => {
  const g = p.g; g.lineCap = "round";
  for (const [y, l] of [[40, 230], [84, 260], [126, 200]] as const) {
    for (const [w, c] of [[18, INKC], [9, "#dfeefa"]] as const) {
      g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(20, y); g.lineTo(20 + l - 30, y);
      g.arc(20 + l - 30, y - 18, 18, Math.PI / 2, -Math.PI * 0.9, true); g.stroke();
    }
  }
};
/** the wet bar of soap (240 x 150): a rounded cream bar with bubbles */
const drawSoap = (p: Pen) => {
  const g = p.g;
  g.lineJoin = "round"; g.lineWidth = 10; g.strokeStyle = INKC; g.fillStyle = "#f3d98a";
  g.beginPath(); g.moveTo(50, 40); g.lineTo(190, 40); g.quadraticCurveTo(222, 40, 222, 75); g.quadraticCurveTo(222, 112, 190, 112);
  g.lineTo(50, 112); g.quadraticCurveTo(18, 112, 18, 75); g.quadraticCurveTo(18, 40, 50, 40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(52, 52, 90, 12);
  for (const [x, y, r] of [[40, 26, 12], [70, 16, 8], [200, 24, 10], [214, 128, 8], [30, 132, 9]] as const) p.ell(x, y, r, r, "#eef6fb", 4);
};
/** a straight arrow pointing right (512 x 160) in a colour */
const arrow = (col: string) => (p: Pen) => p.poly([[10, 54], [360, 54], [360, 12], [500, 80], [360, 148], [360, 106], [10, 106]], col, 8);
/** a sideways arrow crossed out (512 x 300) */
const drawNoSide = (p: Pen) => {
  p.poly([[10, 124], [360, 124], [360, 82], [500, 150], [360, 218], [360, 176], [10, 176]], "#7ab4e0", 8);
  const g = p.g; g.lineCap = "round";
  for (const [w, c] of [[40, INKC], [24, "#d6453a"]] as const) {
    g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(150, 30); g.lineTo(360, 270); g.moveTo(360, 30); g.lineTo(150, 270); g.stroke();
  }
};

// ---------------- staging helpers ----------------
const who = (i: number, o: Outfit, okey: string) => ({ i, o, okey } as Who);
const front = (cam: CamInfo, t: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, extra: FrontOpts = {}, y = D0 + 0.04, shadow = true) => {
  out.places.push(person(cam, who(i, o, okey), x, y, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i), ...extra }, {}, 1));
  if (shadow) blob(out, x, y, z, 1);
};
const grow = (t: number, t0: number, d = 0.8) => smooth((t - t0 + 0.07) / d);
const card = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false, rot = 0) => {
  if (w > 0.004 && h > 0.004) out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft, rot });
};
const flat = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, z: number, w: number, h: number, rot = 0) => {
  if (w > 0.004 && h > 0.004) out.fx.push({ key, cw, ch, draw, x, y: D0 + 0.05, z, w, h, flat: true, rot });
};
const burst = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number) => {
  const u = (t - t0 + 1e-6) / 0.5;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 15), k = smooth(u / 0.15) * (1 - smooth((u - 0.55) / 0.45));
  card(out, `burst${uq}`, 500, 500, (pn) => fxBurst(pn, uq), x, y, z, s * k, s * k, true);
};
const puffAt = (out: Stage, u: number, x: number, y: number, z: number, s: number) => {
  if (u < 0 || u >= 1) return;
  const uq = q(u, 20);
  card(out, `puff${uq}`, 300, 300, (pn) => fxPuff(pn, uq), x, y, z, s, s, true);
};
const at = (t: number, t0: number) => t >= t0 - 0.07;

/** where a spot on Icicle's deck is (local x along the backbone, z across it, y above the ice), heel included */
const onBoard = (tau: number, lx: number, lz: number, ly = 1.0): [number, number, number] => {
  const th = heelAt(tau), zh = lz - PLANK;
  return [yachtX(tau) + lx, D0 + ly * Math.cos(th) - zh * Math.sin(th), YZ + PLANK + ly * Math.sin(th) + zh * Math.cos(th)];
};
/** John at the tiller and the crewman by the mast foot, riding Icicle */
const crew = (cam: CamInfo, t: number, out: Stage, tau: number, eJ: Expr, eC: Expr, waveJ = 0, waveC = 0) => {
  const [jx, jy, jz] = onBoard(tau, -9.4, 0.3);
  out.places.push(person(cam, who(1, JOHN_O, "john"), jx, jy, jz, { side: false, mirror: false }, { mode: "stand", expr: eJ, blink: lidAt(t, 1), ...(waveJ ? { wave: waveJ } : {}) }, {}, 1));
  const [cx, cy, cz] = onBoard(tau, -8.3, -0.55);
  out.places.push(person(cam, who(2, CREW, "crew"), cx, cy, cz, { side: false, mirror: false }, { mode: "stand", expr: eC, blink: lidAt(t, 2), ...(waveC ? { wave: waveC } : {}) }, {}, 1));
};
/** the engine driver in his cab, looking out on the river side */
const driver = (cam: CamInfo, t: number, out: Stage, x: number, e: Expr, wave = 0) =>
  front(cam, t, out, 3, DRIVER, "driver", x - 4.2, RAIL_Z - 0.75, e, wave ? { wave } : {}, RAIL_Y + 0.95, false);
/** the engine's smoke: puffs left in the air behind the stack, rising and drifting toward the shore */
const smoke = (out: Stage, t: number, X: (s: number) => number, toTau: (s: number) => number, big = 1) => {
  const step = 0.2, life = 2.2;
  for (let ts = Math.floor((t - life) / step) * step; ts <= t; ts += step) {
    const a = t - ts;
    if (a < 0 || a >= life) continue;
    const x0 = X(toTau(ts)), moving = Math.abs(X(toTau(ts + 0.05)) - x0) > 0.02;
    if (!moving) continue;
    puffAt(out, a / life, x0 + 4.0 - a * 0.8, RAIL_Y + 5.3 + a * 1.6, RAIL_Z + a * 1.3, (1.3 + a * 2.0) * big);
  }
};
/** snow spray kicked up by the leeward runner */
const spray = (out: Stage, t: number, tau0: number) => {
  const step = 0.1, life = 0.7;
  for (let ts = Math.floor((t - life) / step) * step; ts <= t; ts += step) {
    const a = t - ts;
    if (a < 0 || a >= life) continue;
    const tau = tau0 + (ts - t);
    if (tau < T_GO + 0.6) continue;
    puffAt(out, a / life, yachtX(tau) + 2.0, D0 + 0.25 + a * 0.5, YZ + PLANK + 0.3 + a * 0.6, 0.5 + a * 1.4);
    puffAt(out, a / life, yachtX(tau) - 9.8, D0 + 0.2 + a * 0.4, YZ + 0.4 + a * 0.4, 0.35 + a * 1.0);
  }
};
/** the starter's flag: held up, dropped on "set off" */
const starterFlag = (cam: CamInfo, out: Stage, t: number) => {
  const [x, z] = STARTER, drop = smooth((t - T_SET + 0.15) / 0.3), r = cam.right;
  card(out, "flag", 200, 200, drawFlag, x + r.x * 0.55, D0 + 2.05 - drop * 0.5, z + r.z * 0.55, 0.75, 0.75, false, -drop * 1.1);
};

// ---------------- the shots ----------------
const scene = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const f = Math.round(t * 30), tau = raceT(id, t);
  if (id === 1) { // the hook: Icicle overtakes the express
    crew(cam, t, out, tau, at(t, T_WON) ? "laugh" : at(t, T_RACED) ? "grin" : "smile", at(t, T_WON) ? "laugh" : "shock", 0, at(t, T_WON) ? 0.9 : 0);
    driver(cam, t, out, trainX(tau), at(t, T_WON) ? "dazed" : "nervous");
    smoke(out, t, trainX, (s) => raceT(1, s), 1.2);
    spray(out, t, tau);
    burst(out, t, T_WON - 0.05, yachtX(tau) + 8, D0 + 3, YZ, 3.2);
    return;
  }
  if (id === 2) {
    if (f < F_SAILBOATS) { // the families of Poughkeepsie on the ice with their small yachts
      FAMS.forEach(([x, z, k]) => front(cam, t, out, 20 + k, FOLK[k], `f${k}`, x, z, at(t, T_PROUD) ? "grin" : at(t, T_RICH) ? "smile" : "smile_closed", (k === 2 || k === 4) && at(t, T_PROUD) ? { wave: 0.7 } : {}));
      return;
    }
    const [sx, sz] = SMALL[2]; // close: a small yacht's skate on the ice, a boy beside it
    front(cam, t, out, 30, KID, "kid", sx + 4.6, sz + 4.9, "grin", { wave: 0.6 });
    return;
  }
  if (id === 3) { // John Roosevelt beside Icicle
    const [jx, jz] = JOHN;
    front(cam, t, out, 1, JOHN_O, "john", jx, jz, at(t, T_PRESIDENT) ? "grin" : at(t, T_ROOSEVELT) ? "smile" : "smile_closed", at(t, T_PRESIDENT) ? { wave: 0.6 } : {});
    front(cam, t, out, 2, CREW, "crew", jx - 1.6, jz - 2.4, "smile");
    return;
  }
  if (id === 4) { // the whole of Icicle: John small beside it, the measuring arrow along it
    const [jx, jz] = JOHN;
    front(cam, t, out, 1, JOHN_O, "john", jx, jz, "grin", at(t, T_LONG) ? { wave: 0.8 } : {});
    const g = grow(t, T_SEVENTY - 0.2, 0.6);
    flat(out, "measure", 1024, 96, drawMeasure, -4 + 0.5, YZ + 3.2, 21.5 * g, 1.6);
    return;
  }
  if (id === 5) { // the flatcar: Icicle rides on it; two workers and John beside it on the bank
    const y = D0 + BANK_H + 0.02;
    front(cam, t, out, 40, WORK[0], "w0", FLAT_X + 6.5, RAIL_Z - 3.2, at(t, T_FLATCAR) ? "grin" : "pained", {}, y);
    front(cam, t, out, 41, WORK[1], "w1", FLAT_X - 5.0, RAIL_Z - 3.0, at(t, T_BIG) ? "shock" : "neutral", at(t, T_BIG) ? { wave: 0.7 } : {}, y);
    front(cam, t, out, 1, JOHN_O, "john", FLAT_X + 1.2, RAIL_Z - 3.8, at(t, T_FLATCAR) ? "grin" : "smile", {}, y);
    return;
  }
  if (id === 6) { // the railway along the shore: the express rolls in; John and his crewman by Icicle look up
    front(cam, t, out, 1, JOHN_O, "john", -42.5, YZ + 1.6, at(t, T_CHICAGO) ? "grin" : "smile", {});
    front(cam, t, out, 2, CREW, "crew", -44.2, YZ + 3.0, at(t, T_CHICAGO) ? "shock" : "neutral");
    driver(cam, t, out, trainX(t), "grin", at(t, T_CHICAGO) ? 0.6 : 0);
    smoke(out, t, trainX, (s) => s);
    return;
  }
  if (id === 7) { // the start: the starter drops his flag, the crowd cheers
    const [sx, sz] = STARTER;
    front(cam, t, out, 10, STARTER_O, "starter", sx, sz, at(t, T_SET) ? "grin" : "stern", { wave: at(t, T_SET) ? 0.4 : 0.95 });
    starterFlag(cam, out, t);
    for (let k = 0; k < 5; k++) front(cam, t, out, 20 + k, FOLK[k + 2], `f${k + 2}`, 21 + k * 1.6, YZ + 7.6 + (k % 2) * 1.1, at(t, T_SIDE) ? (k % 2 ? "laugh" : "grin") : "smile", at(t, T_SIDE) && k % 2 === 0 ? { wave: 0.8 } : {});
    crew(cam, t, out, tau, at(t, T_SET) ? "grin" : "stern", "stern");
    driver(cam, t, out, trainX(tau), "stern");
    smoke(out, t, trainX, (s) => s);
    spray(out, t, tau);
    return;
  }
  if (id === 8) { // the race: the engine roars, the sails fill, the skates sing
    if (f < F_SAILS) {
      driver(cam, t, out, trainX(tau), at(t, T_ROARED) ? "laugh" : "grin");
      smoke(out, t, trainX, (s) => s, at(t, T_ROARED) ? 1.3 : 1.0);
      burst(out, t, T_ROARED - 0.05, trainX(tau) + 4.0, RAIL_Y + 5.6, RAIL_Z - 0.5, 2.6);
      return;
    }
    crew(cam, t, out, tau, "grin", "laugh");
    spray(out, t, tau);
    if (f >= F_SKATES) for (let k = 0; k < 3; k++) {
      const t0 = T_SANG - 0.1 + k * 0.28, u = (t - t0) / 1.2;
      if (u < 0 || u >= 1) continue;
      const kq = q(u, 12), k2 = smooth(u / 0.2) * (1 - smooth((u - 0.7) / 0.3));
      const [nx, , nz] = onBoard(tau, 2.6 - u * 2.0, PLANK - 0.2, 0);
      card(out, `note${k}`, 200, 200, (pn) => fxNote(pn, k % 2), nx, D0 + 0.6 + kq * 1.2, nz + 0.6, 0.42 * k2, 0.42 * k2);
    }
    return;
  }
  if (id === 9) { // how can a breeze keep up with steam? both of them, the question between them
    crew(cam, t, out, tau, at(t, T_STEAM) ? "nervous" : "grin", "stern");
    driver(cam, t, out, trainX(tau), "grin");
    smoke(out, t, trainX, (s) => s);
    spray(out, t, tau);
    const gq = grow(t, T_HOW - 0.25, 0.5), gb = grow(t, T_BREEZE - 0.3, 0.5);
    card(out, "q", 160, 220, drawQ, yachtX(tau) + 6, D0 + 9, YZ + 9, 1.4 * gq, 1.9 * gq);
    card(out, "breeze", 300, 160, drawBreeze, yachtX(tau) + 1, D0 + 6.5, YZ - 6, 2.6 * gb, 1.4 * gb);
    return;
  }
  if (id === 10) { // the analogy: a wet bar of soap squeezed from the side shoots forward
    const [bx, bz] = TUB, y = D0 + BANK_H + 0.02;
    const shot = t >= T_SHOOTS - 0.1;
    front(cam, t, out, 50, FOLK[1], "f1", bx - 0.45, bz - 0.85, at(t, T_FORWARD) ? "laugh" : at(t, T_SHOOTS) ? "shock" : at(t, T_SQUEEZE) ? "pained" : "smile", shot ? {} : { wave: 0.25 }, y);
    front(cam, t, out, 51, KID, "kid", bx + 1.15, bz - 0.35, at(t, T_FORWARD) ? "laugh" : "smile", at(t, T_FORWARD) ? { wave: 0.8 } : {}, y);
    const sq = smooth((t - T_SQUEEZE + 0.1) / 0.5) * (1 - smooth((t - T_SHOOTS + 0.1) / 0.1));
    const u = Math.max(0, (t - T_SHOOTS + 0.1) / 0.7), r = cam.right;
    const sx = bx - 0.35 + r.x * u * 3.2, sz = bz - 0.2 + r.z * u * 3.2, sy = y + 1.15 + Math.sin(Math.min(1, u) * Math.PI) * 0.6 - Math.max(0, u - 1) * 0.0;
    if (u < 1.6) card(out, "soap", 240, 150, drawSoap, sx, sy, sz, 0.36 * (1 - 0.3 * sq), 0.22 * (1 + 0.25 * sq), false, -u * 0.8);
    burst(out, t, T_SHOOTS - 0.05, bx - 0.35, y + 1.2, bz - 0.15, 0.9);
    puffAt(out, (t - T_SHOOTS) / 0.8, bx - 0.2 + r.x * 0.4, y + 1.15, bz - 0.15 + r.z * 0.4, 0.6);
    void T_SOAP;
    return;
  }
  if (id === 11) { // from above: wind from the side, motion along the skates, never sideways
    const x = yachtX(tau), gf = grow(t, T_ALONG - 0.25, 0.5), gn = grow(t, T_NEVER - 0.25, 0.5);
    flat(out, "wind", 512, 160, arrow("#7ab4e0"), x + 1, YZ - 11, 7.5, 2.3, -Math.PI / 2);
    flat(out, "fwd", 512, 160, arrow("#6abf5a"), x + 17, YZ, 9 * gf, 2.8 * gf);
    flat(out, "noside", 512, 300, drawNoSide, x - 1, YZ + 11, 6.5 * gn, 3.8 * gn, -Math.PI / 2);
    crew(cam, t, out, tau, "grin", "grin");
    spray(out, t, tau);
    return;
  }
  if (id === 12) { // Icicle overtakes the express at full speed
    crew(cam, t, out, tau, at(t, T_SEVENTYFIVE) ? "laugh" : "grin", at(t, T_OUTRUNS) ? "laugh" : "grin", 0, at(t, T_SEVENTYFIVE) ? 0.9 : 0);
    driver(cam, t, out, trainX(tau), at(t, T_OUTRUNS) ? "shock" : "stern");
    smoke(out, t, trainX, (s) => s, 1.2);
    spray(out, t, tau);
    burst(out, t, T_SEVENTYFIVE - 0.05, yachtX(tau) + 9, D0 + 2.5, YZ - 2, 3.0);
    return;
  }
  if (id === 13) { // the finish at Ossining: the crowd cheers, the express comes in behind
    for (let k = 0; k < 6; k++) {
      const x = X_FIN - 14 + k * 2.0, z = YZ + 9.5 + (k % 2) * 1.2;
      front(cam, t, out, 20 + k, FOLK[(k + 3) % 8], `f${(k + 3) % 8}`, x, z, at(t, T_BOAT2) ? "laugh" : at(t, T_AHEAD) ? "grin" : "smile", at(t, T_AHEAD) && k % 2 === 0 ? { wave: 0.9 } : {});
    }
    crew(cam, t, out, tau, at(t, T_AHEAD) ? "laugh" : "grin", "laugh", at(t, T_LOST) ? 0.8 : 0);
    driver(cam, t, out, trainX(tau), at(t, T_LOST) ? "dazed" : "nervous");
    smoke(out, t, trainX, (s) => s);
    spray(out, t, tau);
    burst(out, t, T_AHEAD - 0.05, X_FIN, D0 + 3.5, YZ, 3.4);
    return;
  }
  // id 14 (golden): the ride home: Icicle on the flatcar behind the engine, John and his crewman waving from the deck
  const tx = homeX(t), dy = RAIL_Y + 1.25;
  front(cam, t, out, 1, JOHN_O, "john", tx - 24.1 - 3.5, RAIL_Z - 0.95, at(t, T_BACK) ? "laugh" : "grin", { wave: at(t, T_GIANT2) ? 0.9 : 0.5 }, dy, false);
  front(cam, t, out, 2, CREW, "crew", tx - 24.1 + 5.5, RAIL_Z - 0.9, "laugh", at(t, T_TRAIN2) ? { wave: 0.8 } : {}, dy, false);
  driver(cam, t, out, tx, "grin", 0.6);
  smoke(out, t, homeX, (s) => s);
  burst(out, t, T_TRAIN2 - 0.05, tx - 24.1, RAIL_Y + 5.5, RAIL_Z - 1, 3.0);
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(cam, SHOTS[id - 1].light);
  scene(id, t, cam, out);
  return out;
};
