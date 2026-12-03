// The static sets of "The Thames Flooded Their Tunnel": outside, the Rotherhithe bank (stone quay, cobbled street,
// the round brick shaft and its engine chimney, two rows of houses with the café of the analogy among them), the river
// bed and the far Wapping bank with its warehouses; inside, the tunnel set far to the east: the brick shell with its two
// arched bores, the central wall pierced by cross arches, the end wall at the shaft, the rectangular workings and the
// boarded face behind the iron shield. The tunnel's brick never casts a shadow (the sun reaches inside); the shield,
// the banquet dressing and the rails are groups that world.ts shows per shot. Ground pieces abut, never overlap.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, ctex, stoneHD, cobbleHD, planks, brick, bed } from "../../src/engine/paint";
import { BED_Y, FAR_Z, SHAFT, SHAFT_R, CAFE, TUN, BX, BW, SPRING, TL, WORK_Z, TABLE_Z0, TABLE_Z1, MTABLE_Z0, MTABLE_Z1, V3 } from "./story";

const stoneMat = () => lam("stone047", () => ({ map: stoneHD("st047", ["#b8ab92", "#a89a80", "#c4b8a0", "#9e927c"], "#7d7262") }));
const cobMat = () => lam("cob047", () => ({ map: cobbleHD() }));
const brickMat = () => lam("brick047", () => ({ map: brick() }));
const bedMat = () => lam("bed047", () => ({ map: bed() }));
const boards = () => lam("boards047", () => ({ map: planks() }));
const wood = () => lam("wood047", () => ({ color: "#7a5434" }));
const iron = () => lam("iron047", () => ({ color: "#2e3036" }));
const brass = () => lam("brass047", () => ({ color: "#c89a3c" }));
const cloth = () => lam("cloth047", () => ({ color: "#f1ece2" }));
const drape = () => lam("drape047", () => ({ color: "#a8323a", side: THREE.DoubleSide }));
const drapeDark = () => lam("drapeD047", () => ({ color: "#7c2430", side: THREE.DoubleSide }));
const awningTex = () => ctex("awning047", 128, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f1ece2" : "#3f7a5a"; g.fillRect(i * 16, 0, 16, 64); } });
const awning = () => lam("awning047", () => ({ map: awningTex(), side: THREE.DoubleSide }));
const grass = () => lam("grass047", () => ({ color: "#6f8a52" }));
/** the mud and gravel of the tunnel face, seen between the poling boards */
const faceTex = () => ctex("face047", 256, 256, (g, r) => {
  g.fillStyle = "#6e5a44"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,130,100,.5)" : "rgba(60,48,36,.45)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 7, 2 + r() * 5, r() * 3, 0, 7); g.fill(); }
});
const faceMat = () => lam("face047", () => ({ map: faceTex() }));

/** street lamp posts on the quay */
export const LAMPS: V3[] = [[-30, 0, -1.6], [6, 0, -1.6], [28, 0, -1.6], [44, 0, -9.6]];
/** gas lamps of the banquet: [local x, y, z] of each glowing flame (the candelabra on the tables and the wall brackets) */
export const FLAMES: V3[] = [];
for (let z = TABLE_Z0 + 1.5; z < TABLE_Z1; z += 3.2) for (const dx of [-0.32, 0, 0.32]) FLAMES.push([-BX + dx, dx ? 1.72 : 1.92, z]);
for (let z = MTABLE_Z0 + 2; z < MTABLE_Z1; z += 5) FLAMES.push([BX, 1.35, z]);
for (let z = 16; z < 50; z += 6) for (const x of [-BX - BW + 0.18, BX + BW - 0.18]) FLAMES.push([x, 2.9, z]);
/** the warm café window: [x0, x1, y0, y1, z] facing +z */
export const WINDOWS: [number, number, number, number, number][] = [[CAFE[0] + 0.3, CAFE[0] + 2.7, 0.8, 2.3, CAFE[2] + 4.03]];

// ---------------- outside ----------------
const ground = (b: Batch) => {
  b.add(boxGeo(V(-400, BED_Y - 1, -12), V(400, 0, 0), 3), stoneMat());
  b.add(boxGeo(V(-400, BED_Y - 1, -400), V(400, 0, -12), 4), cobMat());
  b.add(boxGeo(V(-400, BED_Y - 1, 0), V(400, BED_Y, FAR_Z), 8), bedMat());
  b.add(boxGeo(V(-400, BED_Y - 1, FAR_Z), V(400, 0.6, 400), 4), stoneMat());
  // stone steps down the quay wall
  for (let i = 0; i < 8; i++) b.add(boxGeo(V(10.5, -2.4 + i * 0.3 - 0.3, 0), V(11.7, -2.4 + i * 0.3, 0.35 + (7 - i) * 0.3), 2), stoneMat());
};
/** the round brick shaft over the tunnel's start, its engine house and tall chimney */
const shaft = (b: Batch) => {
  const [x, , z] = SHAFT;
  const g = new THREE.CylinderGeometry(SHAFT_R, SHAFT_R, 5.2, 40, 1, true); g.translate(x, 2.6, z);
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (2 * Math.PI * SHAFT_R) / 2, uv.getY(i) * 2.6);
  b.add(g, brickMat());
  b.add(new THREE.TorusGeometry(SHAFT_R, 0.3, 6, 40).rotateX(Math.PI / 2).translate(x, 5.25, z), stoneMat());
  b.add(new THREE.CircleGeometry(SHAFT_R - 0.05, 40).rotateX(-Math.PI / 2).translate(x, 4.2, z), boards());
  // the engine house and its chimney, behind the shaft
  b.add(boxGeo(V(x - 4, 0, z - 15), V(x + 4, 6, z - 9), 2), brickMat());
  const r = new THREE.BoxGeometry(8.6, 0.2, 6.8); r.translate(x, 6.1, z - 12); b.add(r, lam("slate047", () => ({ color: "#5c6070" })));
  b.add(boxGeo(V(x + 1.5, 0, z - 14.2), V(x + 3.0, 19, z - 12.7), 2), brickMat());
  b.add(boxGeo(V(x + 1.3, 19, z - 14.4), V(x + 3.2, 19.6, z - 12.5)), stoneMat());
};
const lampPosts = (b: Batch) => {
  for (const [x, , z] of LAMPS) {
    b.add(new THREE.CylinderGeometry(0.08, 0.11, 3.8, 8).translate(x, 1.9, z), iron());
    b.add(boxGeo(V(x - 0.2, 3.8, z - 0.2), V(x + 0.2, 3.95, z + 0.2)), iron());
  }
};
/** the café: a frame round its window, a striped awning, two little tables outside */
const cafe = (b: Batch) => {
  const [x, , z] = CAFE, fz = z + 4;
  for (const [x0, x1, y0, y1] of [[0.15, 2.85, 0.68, 0.8], [0.15, 2.85, 2.3, 2.45], [0.15, 0.3, 0.68, 2.45], [2.7, 2.85, 0.68, 2.45]])
    b.add(boxGeo(V(x + x0, y0, fz), V(x + x1, y1, fz + 0.12)), lam("cframe047", () => ({ color: "#3f6e55" })));
  const a = new THREE.PlaneGeometry(6.4, 1.6); a.rotateX(-Math.PI / 2 + 0.45); a.translate(x + 0.3, 2.95, fz + 0.72); b.add(a, awning());
  for (const dx of [-2.2, 3.4]) {
    b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 14).translate(x + dx, 0.75, fz + 1.6), cloth());
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 6).translate(x + dx, 0.37, fz + 1.6), iron());
  }
};

// ---------------- inside: the tunnel ----------------
/** the outline of the two bores (one hole in the shell; the central wall below the spring line is its own piece) */
const boresHole = () => {
  const p = new THREE.Path();
  p.moveTo(-BX - BW, -0.3); p.lineTo(BX + BW, -0.3); p.lineTo(BX + BW, SPRING);
  p.absarc(BX, SPRING, BW, 0, Math.PI, false);
  p.lineTo(-BX + BW, SPRING);
  p.absarc(-BX, SPRING, BW, 0, Math.PI, false);
  p.lineTo(-BX - BW, -0.3);
  return p;
};
const uvScale = (g: THREE.BufferGeometry, k: number) => {
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * k);
  return g;
};
const tunnelShell = (b: Batch) => {
  const outer = new THREE.Shape();
  outer.moveTo(-7.2, -0.6); outer.lineTo(7.2, -0.6); outer.lineTo(7.2, 8.4); outer.lineTo(-7.2, 8.4); outer.lineTo(-7.2, -0.6);
  outer.holes.push(boresHole());
  b.add(uvScale(new THREE.ExtrudeGeometry(outer, { depth: WORK_Z, bevelEnabled: false, curveSegments: 20 }), 0.5), brickMat());
  // the central wall between the bores, cross arches every 7 m (shape in z-y, extruded across x)
  const w = new THREE.Shape(), hw = BX - BW;
  w.moveTo(0, -0.3); w.lineTo(WORK_Z, -0.3); w.lineTo(WORK_Z, SPRING); w.lineTo(0, SPRING); w.lineTo(0, -0.3);
  for (let z = 6; z < WORK_Z - 3; z += 7) {
    const h = new THREE.Path();
    h.moveTo(z - 1, 0); h.lineTo(z + 1, 0); h.lineTo(z + 1, 2.3); h.absarc(z, 2.3, 1, 0, Math.PI, false); h.lineTo(z - 1, 0);
    w.holes.push(h);
  }
  const wg = new THREE.ExtrudeGeometry(w, { depth: 2 * hw, bevelEnabled: false, curveSegments: 12 });
  wg.rotateY(-Math.PI / 2); wg.translate(hw, 0, 0);
  b.add(uvScale(wg, 0.5), brickMat());
  // the floors of the bores (stone flags), the end wall at the shaft
  for (const s of [-1, 1]) b.add(boxGeo(V(s * BX - BW, -0.3, 0), V(s * BX + BW, 0, TL), 2), stoneMat());
  b.add(boxGeo(V(-hw, -0.3, WORK_Z), V(hw, 0, TL), 2), stoneMat());
  b.add(boxGeo(V(-7.2, -0.6, -0.6), V(7.2, 8.4, 0), 2), brickMat());
  // the workings: a rectangular box of timber and brick from the end of the lining to the face
  b.add(boxGeo(V(-7.2, -0.6, WORK_Z), V(-BX - BW, 8.4, TL + 0.6), 2), brickMat());
  b.add(boxGeo(V(BX + BW, -0.6, WORK_Z), V(7.2, 8.4, TL + 0.6), 2), brickMat());
  b.add(boxGeo(V(-BX - BW, 6.3, WORK_Z), V(BX + BW, 8.4, TL + 0.6), 2, true), boards());
  for (const x of [-BX - BW + 0.15, BX + BW - 0.15]) for (const z of [WORK_Z + 0.4, WORK_Z + 2.2])
    b.add(boxGeo(V(x - 0.15, 0, z - 0.15), V(x + 0.15, 6.3, z + 0.15)), wood());
  // the face: poling boards over the mud
  b.add(boxGeo(V(-BX - BW, 0, TL), V(BX + BW, 6.3, TL + 0.5), 1), faceMat());
};
/** the iron shield at the face: twelve frames of three cells each, poling boards in the cells */
export const shieldGroup = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch(), x0 = -BX - BW, x1 = BX + BW, n = 12, z0 = TL - 1.1, z1 = TL - 0.35;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    b.add(boxGeo(V(x - 0.08, 0, z0), V(x + 0.08, 6.3, z1)), iron());
  }
  for (const y of [0.12, 2.1, 4.15, 6.15]) b.add(boxGeo(V(x0, y - 0.1, z0 - 0.15), V(x1, y + 0.1, z1)), iron());
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const xa = x0 + ((x1 - x0) * i) / n + 0.08, xb = x0 + ((x1 - x0) * (i + 1)) / n - 0.08, ya = 0.22 + k * 2.03, yb = ya + 1.83;
    for (let j = 0; j < 4; j++) b.add(boxGeo(V(xa, ya + (j * (yb - ya)) / 4 + 0.02, TL - 0.12), V(xb, ya + ((j + 1) * (yb - ya)) / 4 - 0.02, TL - 0.02)), boards());
  }
  // the screw jacks behind the frames, against the brickwork
  for (let i = 0; i < n; i += 2) {
    const x = x0 + ((x1 - x0) * (i + 1)) / n;
    for (const y of [0.4, 5.9]) b.add(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 8).rotateX(Math.PI / 2).translate(x, y, z0 - 0.8), iron());
  }
  b.build(g, false);
  return g;
};
/** the banquet dressing: the long table, gas candelabra, crimson drapes on the walls, the miners' table next door */
export const banquetGroup = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  b.add(boxGeo(V(-BX - 0.62, 0, TABLE_Z0), V(-BX + 0.62, 0.8, TABLE_Z1)), cloth());
  for (let z = TABLE_Z0 + 1.5; z < TABLE_Z1; z += 3.2) {
    b.add(new THREE.CylinderGeometry(0.035, 0.05, 1.1, 8).translate(-BX, 1.35, z), brass());
    b.add(boxGeo(V(-BX - 0.34, 1.6, z - 0.025), V(-BX + 0.34, 1.64, z + 0.025)), brass());
    for (const dx of [-0.32, 0.32]) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 6).translate(-BX + dx, 1.66, z), brass());
    b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 10).translate(-BX, 0.84, z), brass());
  }
  // plates along both sides
  for (let z = TABLE_Z0 + 0.8; z < TABLE_Z1; z += 1.2) for (const dx of [-0.38, 0.38]) b.add(new THREE.CylinderGeometry(0.14, 0.12, 0.03, 12).translate(-BX + dx, 0.815, z), lam("plate047", () => ({ color: "#fbf8f0" })));
  // drapes: folded crimson curtains on both walls of the west bore and swags between them
  for (const s of [-1, 1]) {
    const x = -BX + s * (BW - 0.06);
    for (let z = 14; z < 48; z += 4) {
      const c = new THREE.PlaneGeometry(1.1, 3.1, 8, 1), pos = c.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.09 * Math.sin(pos.getX(i) * 14));
      c.rotateY(s > 0 ? -Math.PI / 2 : Math.PI / 2); c.translate(x - s * 0.08, 1.95, z);
      b.add(c, drape());
      const sw = new THREE.CylinderGeometry(1.5, 1.5, 0.5, 16, 1, true, 0, Math.PI); sw.rotateZ(Math.PI / 2); sw.rotateX(Math.PI);
      sw.scale(1, 0.45, 1); sw.translate(x - s * 0.1, 3.5, z + 2);
      b.add(sw, drapeDark());
    }
  }
  // wall brackets for the gas lamps
  for (let z = 16; z < 50; z += 6) for (const x of [-BX - BW + 0.12, BX + BW - 0.12]) b.add(boxGeo(V(x - 0.08, 2.5, z - 0.05), V(x + 0.08, 2.8, z + 0.05)), brass());
  // the miners' table: bare planks on trestles, benches either side
  b.add(boxGeo(V(BX - 0.55, 0.68, MTABLE_Z0), V(BX + 0.55, 0.78, MTABLE_Z1)), boards());
  for (let z = MTABLE_Z0 + 1; z < MTABLE_Z1; z += 4) for (const dx of [-0.4, 0.4]) b.add(boxGeo(V(BX + dx - 0.06, 0, z - 0.06), V(BX + dx + 0.06, 0.68, z + 0.06)), wood());
  for (let z = MTABLE_Z0 + 2; z < MTABLE_Z1; z += 5) b.add(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 8).translate(BX, 1.03, z), brass());
  b.build(g, false);
  return g;
};
/** the finished tunnel: rails and sleepers in both bores, and the dark of the bores running on past the old face */
export const railsGroup = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  for (const s of [-1, 1]) {
    for (let z = 0.4; z < TL; z += 0.7) b.add(boxGeo(V(s * BX - 1.1, 0, z - 0.12), V(s * BX + 1.1, 0.12, z + 0.12)), wood());
    for (const dx of [-0.72, 0.72]) b.add(boxGeo(V(s * BX + dx - 0.04, 0.12, 0), V(s * BX + dx + 0.04, 0.26, TL)), iron());
  }
  b.add(boxGeo(V(-BX - BW, 0, TL - 0.4), V(BX + BW, 6.3, TL - 0.3)), lam("dark047", () => ({ color: "#1a1418" })));
  b.build(g, false);
  return g;
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): { shield: THREE.Group; banquet: THREE.Group; rails: THREE.Group } => {
  const b = new Batch(), r = rng(4706);
  setSightLines([]);
  ground(b);
  shaft(b);
  lampPosts(b);
  cafe(b);
  for (const x of [-34, -2, 16, 24]) b.add(new THREE.CylinderGeometry(0.22, 0.26, 0.7, 10).translate(x, 0.35, -0.5), iron());
  const hill = new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); hill.scale(160, 26, 60); hill.translate(10, -2, -140); b.add(hill, grass());
  setSightLines(rays);
  let k = 0;
  for (let x = -46; x <= 58; x += 9.5 + r() * 1.5) {
    if (x > -30 && x < -2) continue; // the shaft and its engine house
    if (Math.abs(x - CAFE[0]) < 5.5) continue;
    house(b, x, -15, 0, 8.5, 8, [7, 8.4, 9.8][k % 3], k, 0); k++;
  }
  house(b, CAFE[0], CAFE[2], 0, 9, 8, 8.4, 1, 0);
  for (let x = -60; x <= 60; x += 11 + r() * 3) { house(b, x, -36 - r() * 4, 0, 9, 8, [8.4, 7, 9.8][k % 3], k, 0); k++; }
  for (let i = 0; i < 40; i++) {
    const x = -140 + r() * 280, z = -80 - r() * 50;
    const y = 26 * Math.sqrt(Math.max(0, 1 - ((x - 10) / 160) ** 2 - ((z + 140) / 60) ** 2)) - 2.5;
    if (y < 1) continue;
    prop(b, kit, "tree_cone", x, y, z, 5 + r() * 4, r() * 6);
  }
  // the Wapping warehouses on the far bank, facing the river
  for (let x = -120; x <= 120; x += 12 + r() * 3) { house(b, x, FAR_Z + 10, Math.PI, 11, 10, [12, 14, 10][k % 3], k, 0.6); k++; }
  b.build(root);
  setSightLines([]);
  // the tunnel set (its own batch: its brick casts no shadow, so the sun reaches inside)
  const tg = new THREE.Group(), tb = new Batch();
  tunnelShell(tb);
  tb.build(tg, false);
  const shield = shieldGroup(), banquet = banquetGroup(), rails = railsGroup();
  tg.add(shield, banquet, rails);
  tg.position.set(...TUN);
  root.add(tg);
  return { shield, banquet, rails };
};
