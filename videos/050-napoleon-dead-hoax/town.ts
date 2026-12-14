// The static sets of "A Fake Colonel Killed Napoleon for One Morning". The quay set (x within +-QX): a stone quay
// along x, a row of houses behind it with the Ship Inn at Dover (west end), the water and its bed, the far bank with
// houses; the quay of Leith further east (bollards, crates). The country (x > QX): fields of grass on both sides of a
// dirt road, hedges and trees, the park pond with its stone rim and lilies, Napoleon's camp (tents, a tricolour on a
// pole). London (x < -QX): a cobbled street between two rows of houses, the turnpike of the Marsh Gate, the Stock
// Exchange (steps, columns, pediment) with its board of prices on an easel. Ground pieces abut, never overlap.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, ctex, stoneHD, cobbleHD, bed, grassHD } from "../../src/engine/paint";
import { BED_Y, FAR_Z, QX, INN, LEITH, ROAD_W, POND, POND_R, CAMP, MARSH_X, EXCH, PLOT, GREEN, V3 } from "./story";

const DS = THREE.DoubleSide;
const stoneMat = () => lam("stone050", () => ({ map: stoneHD("st050", ["#b8ab92", "#a89a80", "#c4b8a0", "#9e927c"], "#7d7262") }));
const cobMat = () => lam("cob050", () => ({ map: cobbleHD() }));
const bedMat = () => lam("bed050", () => ({ map: bed() }));
const grass = () => lam("grass050", () => ({ map: grassHD() }));
const dirtTex = () => ctex("dirt050", 256, 256, (g, r) => {
  g.fillStyle = "#b89a6a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,120,80,.5)" : "rgba(210,190,150,.55)"; g.fillRect(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 3); }
  g.fillStyle = "rgba(120,96,64,.35)"; g.fillRect(0, 70, 256, 14); g.fillRect(0, 172, 256, 14);
});
const dirt = () => lam("dirt050", () => ({ map: dirtTex() }));
const wood = () => lam("wood050", () => ({ color: "#7a5434" }));
const iron = () => lam("iron050", () => ({ color: "#2e3036" }));
const white = () => lam("paint050", () => ({ color: "#ece6d8" }));
const portland = () => lam("portland050", () => ({ map: stoneHD("pt050", ["#e6dfcc", "#ddd5c0", "#ece6d4", "#d4cbb4"], "#b8ae96") }));
const canvasM = () => lam("tent050", () => ({ color: "#e8dfc8", side: DS }));
const flagTex = () => ctex("tricolour050", 192, 128, (g) => {
  g.fillStyle = "#2f4f9a"; g.fillRect(0, 0, 64, 128); g.fillStyle = "#f4f1ea"; g.fillRect(64, 0, 64, 128); g.fillStyle = "#c63a3e"; g.fillRect(128, 0, 64, 128);
});
/** the board of prices: a black board in a wooden frame (the line is drawn by the cast as a card) */
const boardTex = () => ctex("board050", 256, 192, (g) => {
  g.fillStyle = "#6a4630"; g.fillRect(0, 0, 256, 192); g.fillStyle = "#26302c"; g.fillRect(12, 12, 232, 168);
  g.strokeStyle = "rgba(240,236,220,.35)"; g.lineWidth = 2;
  for (let y = 40; y < 180; y += 34) { g.beginPath(); g.moveTo(20, y); g.lineTo(236, y); g.stroke(); }
});

/** the quay lamp posts, Leith's bollards */
export const LAMPS: V3[] = [[-46, 0, -1.4], [-20, 0, -1.4], [20, 0, -1.4], [52, 0, -1.4]];

// ---------------- ground ----------------
const ground = (b: Batch) => {
  // the quay set
  b.add(boxGeo(V(-QX, BED_Y - 1, -12), V(QX, 0, 0), 3), stoneMat());
  b.add(boxGeo(V(-QX, BED_Y - 1, -400), V(QX, 0, -12), 4), cobMat());
  b.add(boxGeo(V(-QX, BED_Y - 1, 0), V(QX, BED_Y, FAR_Z), 8), bedMat());
  b.add(boxGeo(V(-QX, BED_Y - 1, FAR_Z), V(QX, 0.6, 400), 4), stoneMat());
  // London: one cobbled plain
  b.add(boxGeo(V(-760, BED_Y - 1, -400), V(-QX, 0, 400), 4), cobMat());
  // the country: grass on both sides of the road, with the pond's hole left open
  const [px, , pz] = POND, pr = POND_R + 0.5;
  b.add(boxGeo(V(QX, BED_Y - 1, -ROAD_W), V(760, 0, ROAD_W), 3), dirt());
  b.add(boxGeo(V(QX, BED_Y - 1, ROAD_W), V(760, 0, 400), 6), grass());
  b.add(boxGeo(V(QX, BED_Y - 1, -400), V(760, 0, pz - pr), 6), grass());
  b.add(boxGeo(V(QX, BED_Y - 1, pz + pr), V(760, 0, -ROAD_W), 6), grass());
  b.add(boxGeo(V(QX, BED_Y - 1, pz - pr), V(px - pr, 0, pz + pr), 6), grass());
  b.add(boxGeo(V(px + pr, BED_Y - 1, pz - pr), V(760, 0, pz + pr), 6), grass());
};
/** the pond: a sunken square of grass with a round basin cut by a stone rim (the water is world.ts's) */
const pond = (b: Batch) => {
  const [px, , pz] = POND, pr = POND_R + 0.5;
  // floor of the hole, then grass corners filling the square outside the rim
  b.add(boxGeo(V(px - pr, -1.6, pz - pr), V(px + pr, -1.2, pz + pr), 2), bedMat());
  const sh = new THREE.Shape(); sh.moveTo(-pr, -pr); sh.lineTo(pr, -pr); sh.lineTo(pr, pr); sh.lineTo(-pr, pr); sh.lineTo(-pr, -pr);
  sh.holes.push(new THREE.Path().absarc(0, 0, POND_R + 0.1, 0, Math.PI * 2, true));
  const top = new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false, curveSegments: 48 });
  top.rotateX(Math.PI / 2); top.translate(px, 0, pz);
  const uv = top.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 6, uv.getY(i) / 6);
  b.add(top, grass());
  const rim = new THREE.TorusGeometry(POND_R + 0.05, 0.22, 8, 64); rim.rotateX(Math.PI / 2); rim.scale(1, 0.6, 1); rim.translate(px, 0.02, pz);
  b.add(rim, stoneMat());
};
/** Napoleon's camp: four ridge tents and a pole with the tricolour */
const camp = (b: Batch) => {
  const [cx, , cz] = CAMP;
  for (const [dx, dz, s] of [[-7, -14, 1], [3, -16, 1.2], [10, -12, 0.9], [-13, -10, 1.1]]) {
    const w = 2.2 * s, h = 2.0 * s, l = 3.4 * s, x = cx + dx, z = cz + dz;
    for (const side of [-1, 1]) b.add(new THREE.PlaneGeometry(l, Math.hypot(w, h)).rotateX(-Math.PI / 2).rotateX(side * (Math.PI / 2 - Math.atan2(h, w))).translate(x, h / 2, z + side * w / 2), canvasM());
    for (const ex of [-l / 2, l / 2]) { const t = new THREE.BufferGeometry().setFromPoints([V(x + ex, 0, z - w), V(x + ex, h, z), V(x + ex, 0, z + w)]); t.computeVertexNormals(); b.add(t, canvasM()); }
  }
  b.add(new THREE.CylinderGeometry(0.06, 0.08, 6, 8).translate(cx - 5, 3, cz - 9), wood());
};
export const flagGroup = (): THREE.Mesh => {
  const q = new THREE.PlaneGeometry(1.8, 1.2, 8, 1);
  const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: flagTex(), side: DS }));
  m.position.set(CAMP[0] - 5 + 0.9, 5.3, CAMP[2] - 9);
  return m;
};
/** the Marsh Gate: two stone piers and the turnpike bar swung open, a toll house */
const marshGate = (b: Batch) => {
  const x = MARSH_X;
  b.add(boxGeo(V(x - 0.4, 0, -5.6), V(x + 0.4, 2.4, -4.8)), stoneMat());
  b.add(boxGeo(V(x - 0.1, 1.05, -11.5), V(x + 0.1, 1.2, -5.6)), white());
  b.add(boxGeo(V(x + 2, 0, -12.5), V(x + 6, 3.2, -8.5), 2), lam("toll050", () => ({ color: "#d8cdb4" })));
  b.add(new THREE.ConeGeometry(3.2, 1.6, 4).rotateY(Math.PI / 4).translate(x + 4, 4.0, -10.5), lam("tollroof050", () => ({ color: "#6a6e7c" })));
};
/** the Stock Exchange: steps, six columns, an entablature and pediment before a stone front */
const exchange = (b: Batch) => {
  const [x, , z] = EXCH, P = portland();
  for (let k = 0; k < 3; k++) b.add(boxGeo(V(x - 9 + k * 0.4, 0, z - 1.8 + k * 0.45), V(x + 9 - k * 0.4, 0.2 + k * 0.2, z - 1.35 + k * 0.45 + 0.4)), P);
  b.add(boxGeo(V(x - 10, 0, z - 12), V(x + 10, 10, z - 3)), P);
  b.add(boxGeo(V(x - 1.2, 0.6, z - 3.05), V(x + 1.2, 3.8, z - 3.0)), lam("exdoor050", () => ({ color: "#3a2a22" })));
  for (let k = 0; k < 6; k++) b.add(new THREE.CylinderGeometry(0.38, 0.44, 6.4, 16).translate(x - 7 + k * 2.8, 0.6 + 3.2, z - 1.6), P);
  b.add(boxGeo(V(x - 8.2, 7.0, z - 3), V(x + 8.2, 8.0, z - 0.9)), P);
  const ped = new THREE.Shape(); ped.moveTo(-8.4, 0); ped.lineTo(8.4, 0); ped.lineTo(0, 2.3); ped.lineTo(-8.4, 0);
  const pg = new THREE.ExtrudeGeometry(ped, { depth: 2.0, bevelEnabled: false }); pg.translate(x, 8.0, z - 3); b.add(pg, P);
  // the easel with the board of prices, out on the street before the steps
  const bx = x + 3.6, bz = z + 1.6;
  for (const dx of [-0.9, 0.9]) b.add(boxGeo(V(bx + dx - 0.05, 0, bz - 0.05), V(bx + dx + 0.05, 2.0, bz + 0.05)), wood());
};
export const boardMesh = (): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ map: boardTex() }));
  m.position.set(EXCH[0] + 3.6, 2.45, EXCH[2] + 1.66);
  return m;
};
/** Leith quay: bollards, a stack of crates, a coil of rope */
const leith = (b: Batch) => {
  const [x, , z] = LEITH;
  for (const dx of [-8, 3, 12]) b.add(new THREE.CylinderGeometry(0.22, 0.26, 0.7, 10).translate(x + dx, 0.35, -0.5), iron());
  for (const [dx, dz, s] of [[4.5, -4.2, 1], [5.6, -4.6, 0.8], [5.0, -4.3, 0.7]]) b.add(boxGeo(V(x + dx - 0.5 * s, 0, z + dz - 0.5 * s), V(x + dx + 0.5 * s, s, z + dz + 0.5 * s)), wood());
};
const lampPosts = (b: Batch) => {
  for (const [x, , z] of LAMPS) {
    b.add(new THREE.CylinderGeometry(0.08, 0.11, 3.8, 8).translate(x, 1.9, z), iron());
    b.add(boxGeo(V(x - 0.2, 3.8, z - 0.2), V(x + 0.2, 3.95, z + 0.2)), iron());
  }
};

export type Sets = { flag: THREE.Mesh; board: THREE.Mesh };
export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Sets => {
  const b = new Batch(), r = rng(5006);
  setSightLines([]);
  ground(b);
  pond(b);
  camp(b);
  marshGate(b);
  exchange(b);
  leith(b);
  lampPosts(b);
  setSightLines(rays);
  let k = 0;
  // the quay houses (the inn among them), the far bank
  house(b, INN[0], INN[2], 0, 9, 8, 8.4, 3, 0);
  for (let x = -100; x <= 100; x += 10 + r() * 1.5) { if (Math.abs(x - INN[0]) < 9.5) continue; house(b, x, -15, 0, 8.5, 8, [7, 8.4, 9.8][k % 3], k, 0); k++; }
  for (let x = -110; x <= 110; x += 12 + r() * 3) { house(b, x, FAR_Z + 10, Math.PI, 10, 9, [8.4, 9.8, 7][k % 3], k, 0.6); k++; }
  // London: two rows of houses facing the street (the Exchange, the plotters' and Cochrane's doors kept free)
  for (let x = -640; x <= -190; x += 9.2 + r() * 1.2) {
    if (Math.abs(x - EXCH[0]) > 11) house(b, x, -11, 0, 8.6, 8, [8.4, 9.8, 7][k % 3], k, 0);
    house(b, x + 4, 11, Math.PI, 8.6, 8, [7, 9.8, 8.4][k % 3], k + 1, 0);
    k += 2;
  }
  // the country: hedges along the road, trees in the fields, round the pond and the camp
  for (let x = 180; x < 700; x += 3.2) { if (Math.abs(x - POND[0]) > 10) prop(b, kit, "hedge", x, 0, -ROAD_W - 1.2, 1.2, 0); if (x < 225 || x > 350) prop(b, kit, "hedge", x + 1.6, 0, ROAD_W + 1.2, 1.2, 0); }
  for (let i = 0; i < 70; i++) {
    const x = 180 + r() * 520, z = (r() < 0.5 ? -1 : 1) * (12 + r() * 70);
    if (Math.hypot(x - POND[0], z - POND[2]) < 14 || Math.hypot(x - CAMP[0], z - CAMP[2]) < 18) continue;
    prop(b, kit, r() < 0.5 ? "tree_oak" : "tree_default", x, 0, z, 6 + r() * 4, r() * 6);
  }
  for (const [dx, dz] of [[-12, -8], [10, -10], [12, 4], [-9, 6]]) prop(b, kit, "tree_fat", POND[0] + dx, 0, POND[2] + dz, 6, dx);
  b.build(root);
  setSightLines([]);
  const flag = flagGroup(); root.add(flag);
  const board = boardMesh(); root.add(board);
  return { flag, board };
};
