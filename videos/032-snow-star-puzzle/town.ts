// Pinehollow, an invented snowy town: a cobbled square along x, the town hall on the north side (a cream facade with
// a columned porch, a green door and three stone steps, where the star lay), houses on both sides, the giant fir tree
// in the square west of the hall, a chestnut cart, and the church tower with its clock at the west end. Two ground
// sets: bare cobbles (before the snowfall) and snow (from five on: the square, the steps, a snowman). The cast and
// drawn props live in cast.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, house, setSightLines, Kit, Ray, boxGeo, quad } from "../../src/engine/build";
import { rng, ctex, cobbleHD, stoneHD } from "../../src/engine/paint";
import { D0, CLOCK, TREE, RISE, STEP_W, STEP_Z0, STEP_D, TOP_D, SNOW_H } from "./story";

/** the clock face: cream dial, 12 ticks, hands at the given time (hours) */
const clockTex = (hrs: number) => ctex(`clock032_${hrs}`, 256, 256, (g) => {
  g.fillStyle = "#2a2430"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
  g.fillStyle = "#f2ead6"; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill();
  g.strokeStyle = "#2a2430";
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.lineWidth = k % 3 ? 5 : 10; g.beginPath(); g.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); g.lineTo(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104); g.stroke(); }
  g.lineCap = "round";
  const ah = (hrs / 12) * Math.PI * 2, am = (hrs % 1) * Math.PI * 2;
  g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ah) * 58, 128 - Math.cos(ah) * 58); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(am) * 88, 128 - Math.cos(am) * 88); g.stroke();
  g.fillStyle = "#2a2430"; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill();
});
/** fresh snow: near-white with faint blue-grey drifts and sparkles */
const snowTex = () => ctex("snow032", 256, 256, (g, r) => {
  g.fillStyle = "#e9edf2"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? "rgba(170,182,205,.16)" : "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 4 + r() * 10, r() * 3, 0, 7); g.fill(); }
});
/** the pediment's painted wreath (unlit, so the side sun cannot grey it) */
const wreathTex = () => ctex("wreath032", 128, 128, (g) => {
  g.fillStyle = "#efe6cf"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#241726"; g.lineWidth = 26; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.stroke();
  g.strokeStyle = "#3f7a46"; g.lineWidth = 18; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.stroke();
  g.fillStyle = "#c23a34"; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; g.beginPath(); g.arc(64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40, 6, 0, 7); g.fill(); }
  g.fillStyle = "#c23a34"; g.beginPath(); g.moveTo(64, 100); g.lineTo(46, 124); g.lineTo(60, 104); g.lineTo(68, 104); g.lineTo(82, 124); g.closePath(); g.fill();
});

export type Town = { bare: THREE.Group; snow: THREE.Group; clock: THREE.MeshBasicMaterial; clockMaps: Record<string, THREE.Texture> };

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), bb = new Batch(), bs = new Batch(), r = rng(1032);
  const bare = new THREE.Group(), snow = new THREE.Group();
  root.add(bare, snow);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const cob = lam("cobble032", () => ({ map: cobbleHD() }));
  const snowM = lam("snow032", () => ({ map: snowTex() }));
  const stone = lam("stone032", () => ({ map: stoneHD("stone032", ["#c9bda6", "#bcae96", "#d3c6ae", "#b4a68e"], "#8f8270") }));
  const cream = lam("cream032", () => ({ color: "#e9dfc4" }));
  const door = lam("door032", () => ({ color: "#2f5a44" }));
  const brass = lam("brass032", () => ({ color: "#c9a23e" }));
  const fir = lam("fir032", () => ({ color: "#2f5a3a" }));
  const firD = lam("firD032", () => ({ color: "#284c33" }));
  const bark = lam("bark032", () => ({ color: "#5a3d2a" }));
  const unlit = (map: THREE.Texture) => new THREE.MeshBasicMaterial({ map, fog: true });

  // ================= the square, the town hall and the fir (the cameras look at them: built before the sight lines) =================
  setSightLines([]);
  const G0 = V(-70, D0 - 1.5, -60), G1 = V(260, D0 + 0.04, 60);
  bb.add(boxGeo(G0, G1, 3), cob);
  bs.add(boxGeo(G0, G1, 4), snowM);
  // the town hall: a tall house, a columned porch, a door at the top of three steps
  house(b, 0, -8.5, 0, 9, 9, 9.8, 1, D0);
  const zf = STEP_Z0;
  for (let k = 0; k < 3; k++) { // step k: height (k+1)*RISE, depth from the facade
    const dz = TOP_D + (2 - k) * STEP_D, y1 = D0 + (k + 1) * RISE, w = STEP_W + (2 - k) * 0.3;
    b.add(boxGeo(V(-w, D0, zf), V(w, y1, zf + dz), 1), stone);
    // the snow on what shows of this step's tread
    const z0 = k === 2 ? zf : zf + TOP_D + (1 - k) * STEP_D;
    bs.add(boxGeo(V(-w, y1, z0), V(w, y1 + SNOW_H, zf + dz), 1), snowM);
  }
  const TY = D0 + 3 * RISE;
  // the porch block stands proud of the facade (it hides the house's own door and trim)
  b.add(boxGeo(V(-2.4, TY, zf), V(2.4, TY + 3.4, zf + 0.4), 1), cream);
  b.add(quad(V(-0.85, TY, zf + 0.41), V(0.85, TY, zf + 0.41), V(0.85, TY + 2.7, zf + 0.41), V(-0.85, TY + 2.7, zf + 0.41)), door);
  for (const [x0, x1, y0, y1] of [[-1.05, -0.85, TY, TY + 2.9], [0.85, 1.05, TY, TY + 2.9], [-1.05, 1.05, TY + 2.7, TY + 2.9]] as const)
    b.add(boxGeo(V(x0, y0, zf + 0.4), V(x1, y1, zf + 0.52), 1), cream);
  b.add(boxGeo(V(0.45, TY + 1.25, zf + 0.41), V(0.6, TY + 1.4, zf + 0.49), 1), brass);
  for (const s of [-1, 1]) { // the porch columns and their plinths
    const c = new THREE.CylinderGeometry(0.2, 0.22, 3.4, 14); c.translate(s * 1.75, TY + 1.7, zf + TOP_D - 0.3); b.add(c, cream);
    b.add(boxGeo(V(s * 1.75 - 0.3, TY, zf + TOP_D - 0.6), V(s * 1.75 + 0.3, TY + 0.18, zf + TOP_D), 1), stone);
  }
  b.add(boxGeo(V(-2.3, TY + 3.4, zf), V(2.3, TY + 3.75, zf + TOP_D), 1), cream);
  const ped = new THREE.BufferGeometry().setFromPoints([V(-2.4, TY + 3.75, zf + TOP_D), V(2.4, TY + 3.75, zf + TOP_D), V(0, TY + 4.75, zf + TOP_D)]);
  ped.setIndex([0, 1, 2]); ped.computeVertexNormals(); b.add(ped, cream);
  b.add(quad(V(-0.45, TY + 3.85, zf + TOP_D + 0.01), V(0.45, TY + 3.85, zf + TOP_D + 0.01), V(0.45, TY + 4.6, zf + TOP_D + 0.01), V(-0.45, TY + 4.6, zf + TOP_D + 0.01)), unlit(wreathTex()));
  // the giant fir: a trunk and four stacked cones, gold and red baubles
  const [tx, ty, tz] = TREE;
  b.add(new THREE.CylinderGeometry(0.35, 0.45, 2.0, 10).translate(tx, ty + 1.0, tz), bark);
  const tiers: [number, number, number][] = [[3.6, 4.2, 1.6], [3.0, 3.8, 4.2], [2.3, 3.4, 6.6], [1.4, 3.0, 8.8]];
  tiers.forEach(([rad, h, y], i) => b.add(new THREE.ConeGeometry(rad, h, 12).translate(tx, ty + y + h / 2 - 0.4, tz), i % 2 ? firD : fir));
  const red = lam("bauR032", () => ({ color: "#c23a34" })), gold = lam("bauG032", () => ({ color: "#d8ac3a" }));
  for (let i = 0; i < 26; i++) {
    const tier = tiers[i % 4], a = r() * Math.PI * 2, u = 0.15 + r() * 0.55;
    const y = ty + tier[2] - 0.4 + u * tier[1], rr = tier[0] * (1 - u) + 0.05;
    b.add(new THREE.SphereGeometry(0.18, 10, 8).translate(tx + Math.cos(a) * rr, y, tz + Math.sin(a) * rr), i % 2 ? red : gold);
  }
  // the church tower closing the west end of the square, its clock facing east
  const [cx, cy, cz] = CLOCK;
  b.add(boxGeo(V(cx - 6, D0, cz - 3), V(cx, D0 + 22, cz + 3), 3), stone);
  const sp = new THREE.ConeGeometry(4.3, 9, 4); sp.rotateY(Math.PI / 4); sp.translate(cx - 3, D0 + 26.5, cz); b.add(sp, lam("spire032", () => ({ color: "#6f7890" })));
  for (const s of [-1, 1]) b.add(boxGeo(V(cx - 0.2, D0 + 19, cz + s * 1.4 - 0.5), V(cx + 0.01, D0 + 21, cz + s * 1.4 + 0.5), 1), lam("louvre032", () => ({ color: "#3a3440" })));
  const clockMaps: Record<string, THREE.Texture> = { "4": clockTex(4), "5": clockTex(5), "6.5": clockTex(6.5) };
  const clock = new THREE.MeshBasicMaterial({ map: clockMaps["4"], fog: true });
  const cq = new THREE.Mesh(quad(V(cx + 0.02, cy - 1.6, cz + 1.6), V(cx + 0.02, cy - 1.6, cz - 1.6), V(cx + 0.02, cy + 1.6, cz - 1.6), V(cx + 0.02, cy + 1.6, cz + 1.6)), clock);
  root.add(cq);
  // the snowman Bruno built with the children (snowy shots only)
  const white = lam("snowman032", () => ({ color: "#eef1f5" }));
  const [smx, smz] = [-5.2, 4.6];
  for (const [rad, y] of [[0.62, 0.55], [0.45, 1.45], [0.32, 2.1]] as const) bs.add(new THREE.SphereGeometry(rad, 18, 12).translate(smx, D0 + y, smz), white);
  bs.add(new THREE.ConeGeometry(0.07, 0.38, 10).rotateX(Math.PI / 2).translate(smx, D0 + 2.1, smz + 0.48), lam("carrot032", () => ({ color: "#e0742c" })));
  const coal = lam("coal032", () => ({ color: "#2a2430" }));
  for (const [dx, dy] of [[-0.11, 2.2], [0.11, 2.2], [0, 1.6], [0, 1.4], [0, 1.2]] as const) bs.add(new THREE.SphereGeometry(0.05, 8, 6).translate(smx + dx, D0 + dy, smz + (dy > 2 ? 0.29 : 0.44)), coal);

  setSightLines(rays);
  // houses: north side (fronts face +z), south side (fronts face -z)
  for (const x of [-27, -18, 9.5, 18.5, 27.5]) house(b, x, -8.5, 0, 8, 9, pick([7, 8.4, 9.8]), Math.floor(r() * 6), D0);
  for (const x of [-26, -17, -8, 1, 10, 19, 28]) house(b, x, 12.5, Math.PI, 8, 9, pick([7, 8.4, 9.8]), Math.floor(r() * 6), D0);
  // pines beyond the houses
  for (let i = 0; i < 40; i++) prop(b, kit, pick(["tree_cone", "tree_cone", "tree_default"]), -70 + r() * 130, D0, (r() < 0.5 ? -1 : 1) * (24 + r() * 40), 9 + r() * 6, r() * 6);
  prop(b, kit, "cart", 11.2, D0, -2.9, 1.6, 0.3);
  for (const [x, z] of [[-4.9, -3.3], [4.9, -3.3]] as const) prop(b, kit, "lantern", x, D0, z, 2.6, 0);
  b.build(root);
  bb.build(bare);
  bs.build(snow);
  setSightLines([]);
  return { bare, snow, clock, clockMaps };
};
