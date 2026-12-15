// The static sets of "The Last 60 Seconds Before Gemini 6 Shut Down on the Pad": the launch pad (a concrete apron in
// sand and scrub, the launch stand of four pillars and a deck, a steel flame deflector under it, the red umbilical
// tower with its swing arms, the lowered erector lying behind the stand, low white sheds, the bunker's dome far off),
// the bunker room (concrete walls, a desk row of consoles, tall cabinets, a slit window looking out at the rocket and
// the round countdown clock), the capsule cabin (two seats side by side in a dark shell, two small windows) and orbit
// (the Earth below). Ground pieces abut, never overlap.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo } from "../../src/engine/build";
import { rng, ctex, rep } from "../../src/engine/paint";
import { NOINK } from "../../src/engine/ink";
import { STAND_Y, PILLAR, TOWER, TOWER_H, BUNKER_OUT, B, C, SEAT_X, SEAT_Y, ORBIT, EARTH_R, EARTH_DOWN } from "./story";

const concreteTex = () => ctex("concrete052", 256, 256, (g, r) => {
  g.fillStyle = "#c9c3b6"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 300; i++) { g.fillStyle = ["rgba(176,170,158,.5)", "rgba(214,208,196,.5)", "rgba(160,154,142,.35)"][i % 3]; g.fillRect(r() * 256, r() * 256, 2 + r() * 8, 2 + r() * 6); }
  g.strokeStyle = "rgba(120,114,104,.55)"; g.lineWidth = 3;
  for (const y of [0, 128]) { g.beginPath(); g.moveTo(0, y + 1); g.lineTo(256, y + 1); g.stroke(); }
  for (const x of [0, 128]) { g.beginPath(); g.moveTo(x + 1, 0); g.lineTo(x + 1, 256); g.stroke(); }
});
const concrete = () => lam("concrete052", () => ({ map: concreteTex() }));
const wallConc = () => lam("wallconc052", () => ({ color: "#b8b2a6" }));
const sandTex = () => ctex("sand052", 256, 256, (g, r) => {
  g.fillStyle = "#d8c49a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) { g.fillStyle = ["rgba(196,176,134,.55)", "rgba(230,214,176,.55)", "rgba(150,160,100,.35)"][i % 3]; g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 6, 1 + r() * 4, r() * 3, 0, 7); g.fill(); }
});
const sand = () => lam("sand052", () => ({ map: sandTex() }));
const steel = () => lam("steel052", () => ({ color: "#5a5a60" }));
const rust = () => lam("rust052", () => ({ color: "#6a4a3a" }));
const red = () => lam("tower052", () => ({ color: "#b8483c" }));
const white = () => lam("white052", () => ({ color: "#e6e2d8" }));
const tileTex = () => ctex("tile052", 128, 128, (g) => {
  g.fillStyle = "#8e9a8a"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#9ca896"; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64);
});
const tiles = () => lam("tile052", () => ({ map: tileTex() }));
/** a console face: grey-green panel with rows of coloured lamps, dials and switches */
const consoleTex = () => ctex("console052", 256, 128, (g, r) => {
  g.fillStyle = "#6e7a72"; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "#2a2e2c"; g.lineWidth = 3; g.strokeRect(2, 2, 252, 124);
  for (let i = 0; i < 3; i++) { g.fillStyle = "#e8e4d4"; g.beginPath(); g.arc(40 + i * 88, 40, 20, 0, 7); g.fill(); g.strokeStyle = "#1e2220"; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(40 + i * 88, 40); g.lineTo(40 + i * 88 + 12, 30); g.stroke(); }
  for (let i = 0; i < 18; i++) { g.fillStyle = ["#e2453c", "#e8c45a", "#5ac46a", "#f0f0e0"][Math.floor(r() * 4)]; g.beginPath(); g.arc(16 + (i % 9) * 28, 84 + Math.floor(i / 9) * 22, 6, 0, 7); g.fill(); }
});
const consoleFace = () => lam("console052", () => ({ map: consoleTex() }));
/** a tall cabinet: two tape reels and a lamp strip */
const cabinetTex = () => ctex("cabinet052", 128, 256, (g) => {
  g.fillStyle = "#7c8682"; g.fillRect(0, 0, 128, 256);
  g.strokeStyle = "#2a2e2c"; g.lineWidth = 4; g.strokeRect(4, 4, 120, 248);
  for (const x of [36, 92]) { g.fillStyle = "#3a3e3c"; g.beginPath(); g.arc(x, 70, 24, 0, 7); g.fill(); g.fillStyle = "#c8c4b4"; g.beginPath(); g.arc(x, 70, 8, 0, 7); g.fill(); }
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#e8c45a" : "#5ac46a"; g.fillRect(16 + i * 17, 150, 10, 10); }
  g.fillStyle = "#5a625e"; g.fillRect(16, 180, 96, 56);
});
const cabinet = () => lam("cabinet052", () => ({ map: cabinetTex() }));
/** the slit window's view out to the pad: sky, sand, the rocket and its red tower small in the distance */
const windowTex = () => ctex("window052", 512, 160, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, "#6a9ad8"); gr.addColorStop(1, "#c4d8ee");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 160);
  g.fillStyle = "#d8c49a"; g.fillRect(0, 112, 512, 48);
  g.fillStyle = "#b8483c"; g.fillRect(286, 30, 10, 84);
  g.fillStyle = "#f2f0ea"; g.fillRect(262, 34, 14, 80);
  g.fillStyle = "#2a2a30"; g.beginPath(); g.moveTo(262, 34); g.lineTo(276, 34); g.lineTo(269, 18); g.fill();
  g.strokeStyle = "#1a1a1e"; g.lineWidth = 3; g.strokeRect(262, 34, 14, 80);
  g.strokeStyle = "#2a2622"; g.lineWidth = 14; g.strokeRect(0, 0, 512, 160);
});
/** the cabin wall: dark grey with panel seams and rivets */
const cabinTex = () => ctex("cabin052", 256, 256, (g, r) => {
  g.fillStyle = "#7a7e86"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#4c5058"; g.lineWidth = 4;
  for (const v of [64, 192]) { g.beginPath(); g.moveTo(0, v); g.lineTo(256, v); g.stroke(); g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 256); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "#9a9ea6"; g.beginPath(); g.arc(r() * 256, r() * 256, 2.5, 0, 7); g.fill(); }
  for (let i = 0; i < 8; i++) { g.fillStyle = ["#e8c45a", "#5ac46a", "#e2453c"][i % 3]; g.fillRect(20 + i * 28, 228, 8, 8); }
});
const cabinWall = () => lam("cabin052", () => ({ map: cabinTex() }));
const seatMat = () => lam("seat052", () => ({ color: "#7a7e62" }));
const skyWin = () => new THREE.MeshBasicMaterial({ color: "#a8c8ee", fog: false });
/** the Earth from orbit: deep blue sea, white cloud bands and swirls, a little brown-green land */
const earthTex = () => ctex("earth052", 1024, 512, (g, r) => {
  g.fillStyle = "#2f63a8"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? "#9a8a5a" : "#5f8a4a"; g.beginPath(); g.ellipse(r() * 1024, 60 + r() * 400, 30 + r() * 70, 14 + r() * 40, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(250,252,255,${(0.45 + 0.4 * r()).toFixed(2)})`; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 4 + r() * 18, 2 + r() * 5, (r() - 0.5) * 0.6, 0, 7); g.fill(); }
});

/** a height-field patch over x0..x1, z0..z1, y = fy(x, z), world-scale UVs */
const field = (x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, fy: (x: number, z: number) => number, tile = 6) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, fy(x, z)); uv.setXY(i, x / tile, z / tile); }
  g.computeVertexNormals();
  return g;
};

// ---------------- the pad ----------------
export const APRON = 42, SHORE_Z = -240;
const pad = (b: Batch, kit: Kit, r: () => number, rays: Ray[]) => {
  const A = APRON;
  // the apron, and the sand around it (four strips that abut the apron's edges), the beach falling to the sea behind
  b.add(boxGeo(V(-A, -1, -A), V(A, 0, A), 6), concrete());
  const flat = () => 0;
  b.add(field(-400, 400, A, 400, 80, 36, flat, 5), sand());
  b.add(field(-400, 400, SHORE_Z, -A, 80, 20, flat, 5), sand());
  b.add(field(-400, -A, -A, A, 36, 8, flat, 5), sand());
  b.add(field(A, 400, -A, A, 36, 8, flat, 5), sand());
  b.add(field(-400, 400, SHORE_Z - 30, SHORE_Z, 80, 4, (_x, z) => -2.4 * (SHORE_Z - z) / 30, 5), sand());
  // the launch stand: four pillars, a square deck ring, the steel flame deflector under the rocket
  const P = PILLAR, d0 = STAND_Y - 0.6;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(sx * P - 0.6, 0, sz * P - 0.6), V(sx * P + 0.6, d0, sz * P + 0.6), 1.5), concrete());
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(-P - 0.8, d0, s > 0 ? 1.9 : -P - 0.8), V(P + 0.8, STAND_Y, s > 0 ? P + 0.8 : -1.9), 1.5), concrete());
    b.add(boxGeo(V(s > 0 ? 1.9 : -P - 0.8, d0, -1.9), V(s > 0 ? P + 0.8 : -1.9, STAND_Y, 1.9), 1.5), concrete());
  }
  const wedge = new THREE.BufferGeometry();
  const w = 1.6, h = 1.4;
  wedge.setFromPoints([V(-w, 0, -w), V(w, 0, -w), V(0, h, -w), V(w, 0, w), V(-w, 0, w), V(0, h, w),
    V(-w, 0, -w), V(0, h, -w), V(0, h, w), V(-w, 0, -w), V(0, h, w), V(-w, 0, w),
    V(w, 0, -w), V(w, 0, w), V(0, h, w), V(w, 0, -w), V(0, h, w), V(0, h, -w)]);
  wedge.computeVertexNormals(); b.add(wedge, rust());
  // the umbilical tower: four legs, cross braces every 3 m, platforms, swing arms toward the rocket
  const [tx, , tz] = TOWER, e = 1.2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(tx + sx * e - 0.16, 0, tz + sz * e - 0.16), V(tx + sx * e + 0.16, TOWER_H, tz + sz * e + 0.16)), red());
  for (let y = 3; y <= TOWER_H; y += 3) {
    for (const sz of [-1, 1]) b.add(boxGeo(V(tx - e, y - 0.1, tz + sz * e - 0.1), V(tx + e, y + 0.1, tz + sz * e + 0.1)), y % 6 ? red() : white());
    for (const sx of [-1, 1]) b.add(boxGeo(V(tx + sx * e - 0.1, y - 0.1, tz - e), V(tx + sx * e + 0.1, y + 0.1, tz + e)), y % 6 ? red() : white());
    if (y % 6 === 0) b.add(boxGeo(V(tx - e - 0.3, y, tz - e - 0.3), V(tx + e + 0.3, y + 0.12, tz + e + 0.3)), steel());
  }
  for (const y of [14, 22, 29]) b.add(boxGeo(V(2.4, y - 0.25, tz - 0.35), V(tx - e, y + 0.25, tz + 0.35)), red());
  // the lowered erector lying on the apron behind the stand (a long truss on low trestles)
  for (const sx of [-1, 1]) for (const yy of [0.5, 2.6]) b.add(boxGeo(V(sx * 1.6 - 0.15, yy, -40), V(sx * 1.6 + 0.15, yy + 0.3, -6)), red());
  for (let z = -40; z <= -6; z += 2.5) {
    for (const sx of [-1, 1]) b.add(boxGeo(V(sx * 1.6 - 0.1, 0.5, z - 0.1), V(sx * 1.6 + 0.1, 2.9, z + 0.1)), red());
    b.add(boxGeo(V(-1.6, 2.6, z - 0.08), V(1.6, 2.75, z + 0.08)), white());
  }
  // low white sheds and a fuel trailer round the edge of the apron; the bunker's dome far off
  setSightLines(rays);
  for (const [x, z, w2, d2, h2] of [[-30, -20, 10, 6, 3.6], [28, -30, 8, 6, 3.2], [-34, 18, 6, 5, 3]] as const) {
    b.add(boxGeo(V(x - w2 / 2, 0, z - d2 / 2), V(x + w2 / 2, h2, z + d2 / 2), 2), white());
    b.add(boxGeo(V(x - w2 / 2 - 0.2, h2, z - d2 / 2 - 0.2), V(x + w2 / 2 + 0.2, h2 + 0.25, z + d2 / 2 + 0.2)), steel());
  }
  const tank = new THREE.CylinderGeometry(1.2, 1.2, 7, 16).rotateZ(Math.PI / 2).translate(-18, 1.6, 26); b.add(tank, white());
  setSightLines([]);
  const dome = new THREE.SphereGeometry(14, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); dome.translate(BUNKER_OUT[0], 0, BUNKER_OUT[2]); b.add(dome, wallConc());
  // scrub, palmettos and a few low trees on the sand
  for (let i = 0; i < 160; i++) {
    const x = -300 + r() * 600, z = SHORE_Z + 10 + r() * 600;
    if (Math.abs(x) < A + 3 && Math.abs(z) < A + 3) continue;
    prop(b, kit, "plant_bush", x, 0, z, 0.8 + r() * 1.0, r() * 6);
  }
  for (let i = 0; i < 40; i++) {
    const x = -300 + r() * 600, z = SHORE_Z + 20 + r() * 560;
    if (Math.abs(x) < A + 12 && Math.abs(z) < A + 12) continue;
    prop(b, kit, i % 2 ? "tree_fat" : "tree_oak", x, 0, z, 3 + r() * 3, r() * 6);
  }
};

// ---------------- the bunker room ----------------
/** the clock on the bunker's side wall (x = -7.6), its centre */
export const BCLOCK = B(-3.0, 3.6, -6.96);
const bunker = (b: Batch, root: THREE.Object3D) => {
  b.add(boxGeo(V(...B(-8, -1, -7)), V(...B(8, 0, 9)), 1.2), tiles());
  b.add(boxGeo(V(...B(-8.6, 0, -7.6)), V(...B(8.6, 6, -7))), wallConc());
  b.add(boxGeo(V(...B(-8.6, 0, -7)), V(...B(-8, 6, 9))), wallConc());
  b.add(boxGeo(V(...B(8, 0, -7)), V(...B(8.6, 6, 9))), wallConc());
  // the desk row the controllers sit behind (a sloped face toward the room), cabinets along the back wall
  const [bx, , bz] = B(0, 0, 0);
  b.add(boxGeo(V(bx - 5.5, 0, bz - 1.8), V(bx + 5.5, 0.62, bz - 1.0)), steel());
  const face = new THREE.PlaneGeometry(11, 0.62).rotateX(-0.9).translate(bx, 0.8, bz - 1.2);
  const uv = face.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 4);
  b.add(face, consoleFace());
  b.add(boxGeo(V(bx - 5.5, 0.62, bz - 1.8), V(bx + 5.5, 1.0, bz - 1.5)), steel());
  for (let k = 0; k < 6; k++) {
    const x = bx - 6.2 + k * 2.3;
    const cab = boxGeo(V(x, 0, bz - 7), V(x + 1.6, 2.6, bz - 6.3));
    b.add(cab, cabinet());
  }
  // the slit window in the side wall (a painted view out to the pad) and the clock face beside it
  const win = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.3), new THREE.MeshBasicMaterial({ map: windowTex(), fog: false }));
  win.position.set(...B(-7.98, 2.0, -2.2)); win.rotation.y = Math.PI / 2; win.layers.set(NOINK); root.add(win);
  b.add(boxGeo(V(...B(-8.0, 1.25, -4.5)), V(...B(-7.7, 1.35, 0.1))), steel());
};

// ---------------- the capsule cabin ----------------
/** the capsule clock (shot 9): its centre, facing the camera */
export const CCLOCK = C(0.7, 0.98, 1.12);
const cabin = (b: Batch, root: THREE.Object3D) => {
  b.add(boxGeo(V(...C(-1.4, -0.5, -1.2)), V(...C(1.4, 0, 1.6)), 0.6), cabinWall());
  b.add(boxGeo(V(...C(-1.6, 0, -1.3)), V(...C(1.6, 3.6, -0.95)), 1.2), cabinWall());
  for (const s of [-1, 1]) {
    const g = new THREE.BoxGeometry(0.3, 3.4, 2.6); g.translate(0, 1.7, 0); g.rotateY(-s * 0.32); g.translate(s * 1.45, 0, 0.1); g.translate(...C(0, 0, 0));
    b.add(g, cabinWall());
  }
  for (const s of [-1, 1]) { // the two ejection seats: a tall back, a headrest and the seat pan
    const x = s * SEAT_X;
    b.add(boxGeo(V(...C(x - 0.36, 0, -0.62)), V(...C(x + 0.36, 1.85, -0.42))), seatMat());
    b.add(boxGeo(V(...C(x - 0.22, 1.85, -0.6)), V(...C(x + 0.22, 2.15, -0.44))), seatMat());
    b.add(boxGeo(V(...C(x - 0.36, SEAT_Y - 0.12, -0.45)), V(...C(x + 0.36, SEAT_Y, 0.35))), seatMat());
    b.add(boxGeo(V(...C(x - 0.39, 0, -0.45)), V(...C(x + 0.39, SEAT_Y - 0.12, 0.3))), steel());
    // the hatch window above each seat
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), skyWin());
    w.position.set(...C(x, 2.75, -0.94)); w.layers.set(NOINK); root.add(w);
    b.add(new THREE.TorusGeometry(0.24, 0.05, 8, 24).translate(...C(x, 2.75, -0.93)), steel());
  }
};

// ---------------- orbit ----------------
const orbit = (root: THREE.Object3D) => {
  const m = lam("earth052", () => ({ map: rep(earthTex(), 8, 4) }));
  const g = new THREE.SphereGeometry(EARTH_R, 160, 80);
  const e = new THREE.Mesh(g, m); e.position.set(ORBIT[0], ORBIT[1] - EARTH_R - EARTH_DOWN, ORBIT[2]); e.rotation.set(0.3, 0.8, 0.2);
  e.receiveShadow = false; root.add(e);
  return e;
};

export type Sets = { earth: THREE.Mesh };
export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Sets => {
  const b = new Batch(), r = rng(5206);
  setSightLines([]);
  pad(b, kit, r, rays);
  bunker(b, root);
  cabin(b, root);
  b.build(root);
  setSightLines([]);
  const earth = orbit(root);
  return { earth };
};
