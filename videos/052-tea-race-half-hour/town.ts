// The static sets of "Two Ships Raced 14,000 Miles From China and Finished Half an Hour Apart": the English shore of the
// Channel (the shingle spit of Dungeness with its banded lighthouse and fishermen's cottages, the white chalk cliffs
// further east), and London (the Thames with its far bank, the stone quay with warehouses, bollards and stacks of tea
// chests, the entrance channel of a dock with a wet tide band on its walls, the dock basin behind). The dock gates,
// the extra heap of chests of the glut and the ships are moving pieces in world.ts. Ground pieces abut, never overlap.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, ctex, stoneHD, cobbleHD, bed } from "../../src/engine/paint";
import { BED_Y, WATER_Y, SHORE_X, LIGHT, CLIFF_Z0, QY, CH_W, CH_Z, BASIN_X, BASIN_Z, FAR_Z, D, QUAY_A } from "./story";

const stoneMat = () => lam("stone052", () => ({ map: stoneHD("st052", ["#b8ab92", "#a89a80", "#c4b8a0", "#9e927c"], "#7d7262") }));
const chalkMat = () => lam("chalk052", () => ({ map: stoneHD("ch052", ["#e8e4d8", "#dcd6c6", "#f0ece2", "#d2cab8"], "#b8b0a0") }));
const cobMat = () => lam("cob052", () => ({ map: cobbleHD() }));
const bedMat = () => lam("bed052", () => ({ map: bed() }));
const iron = () => lam("iron052", () => ({ color: "#2e3036" }));
const wetMat = () => lam("wet052", () => ({ color: "#4a5040" }));
const grassTex = () => ctex("grass052", 256, 256, (g, r) => {
  g.fillStyle = "#6f8a52"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) { g.fillStyle = ["rgba(96,124,70,.55)", "rgba(132,156,96,.5)", "rgba(84,110,62,.45)"][i % 3]; g.fillRect(r() * 256, r() * 256, 3 + r() * 6, 2 + r() * 4); }
});
const grass = () => lam("grass052", () => ({ map: grassTex() }));
const shingleTex = () => ctex("shingle052", 256, 256, (g, r) => {
  g.fillStyle = "#a69c88"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { g.fillStyle = ["#bcb3a2", "#8c8474", "#c8c0ae", "#a89c86"][i % 4]; g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 5, 2 + r() * 4, r() * 3, 0, 7); g.fill(); }
});
const shingle = () => lam("shingle052", () => ({ map: shingleTex() }));
/** a tea chest face: pale plywood, dark corner battens, a red seal and black brush marks (no letters) */
const chestTex = () => ctex("chest052", 128, 128, (g, r) => {
  g.fillStyle = "#c8a46e"; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,112,64,.35)" : "rgba(222,190,140,.35)"; g.fillRect(0, r() * 128, 128, 1 + r() * 2); }
  g.fillStyle = "#4a3222"; g.fillRect(0, 0, 128, 10); g.fillRect(0, 118, 128, 10); g.fillRect(0, 0, 10, 128); g.fillRect(118, 0, 10, 128);
  g.fillStyle = "#b03a30"; g.beginPath(); g.arc(64, 52, 14, 0, 7); g.fill();
  g.strokeStyle = "#1e1a18"; g.lineWidth = 5;
  for (const y of [78, 92]) { g.beginPath(); g.moveTo(36, y); g.lineTo(92, y + 2); g.stroke(); }
});
export const chestMat = () => lam("chest052", () => ({ map: chestTex() }));

/** a stack of tea chests (0.62 m cubes) into batch b: nx by nz at the base, `rows` high, a pyramid-ish top */
export const chests = (b: Batch, x: number, y: number, z: number, nx: number, nz: number, rows: number, seed: number) => {
  const r = rng(seed), s = 0.62;
  for (let k = 0; k < rows; k++) for (let i = 0; i < nx - k; i++) for (let j = 0; j < nz; j++) {
    if (k > 0 && r() < 0.2) continue;
    const cx = x + (i + k * 0.5) * (s + 0.04) + (r() - 0.5) * 0.06, cz = z + j * (s + 0.04) + (r() - 0.5) * 0.06, cy = y + k * s;
    b.add(boxGeo(V(cx - s / 2, cy, cz - s / 2), V(cx + s / 2, cy + s, cz + s / 2)), chestMat());
  }
};

// ---------------- the Channel shore ----------------
const shore = (b: Batch, kit: Kit, r: () => number, rays: Ray[]) => {
  // the shingle spit (low), grass behind it, then the chalk cliffs with grass on top
  b.add(boxGeo(V(SHORE_X, BED_Y - 1, -900), V(SHORE_X + 110, 0.6, CLIFF_Z0), 4), shingle());
  b.add(boxGeo(V(SHORE_X + 110, BED_Y - 1, -900), V(1600, 0.6, CLIFF_Z0), 6), grass());
  b.add(boxGeo(V(SHORE_X + 20, BED_Y - 1, CLIFF_Z0), V(1600, 38, 1600), 3), chalkMat());
  b.add(boxGeo(V(SHORE_X + 20, 38, CLIFF_Z0), V(1600, 39.2, 1600), 6), grass());
  // the lighthouse: a tapering tower in red and white bands, a gallery, the lamp room (its glass in world.ts), a cap
  const [lx, , lz] = LIGHT, red = lam("lhred052", () => ({ color: "#b8453c" })), white = lam("lhwhite052", () => ({ color: "#ece6da" }));
  for (let k = 0; k < 6; k++) {
    const y0 = 0.6 + k * 4.6, r0 = 3.4 - k * 0.32, r1 = 3.4 - (k + 1) * 0.32;
    b.add(new THREE.CylinderGeometry(r1, r0, 4.6, 20).translate(lx, y0 + 2.3, lz), k % 2 ? white : red);
  }
  const top = 0.6 + 6 * 4.6;
  b.add(new THREE.CylinderGeometry(2.6, 2.6, 0.4, 20).translate(lx, top + 0.2, lz), iron());
  b.add(new THREE.ConeGeometry(1.9, 2.2, 16).translate(lx, top + 4.6, lz), lam("lhcap052", () => ({ color: "#2e3a3a" })));
  // fishermen's cottages on the shingle
  setSightLines(rays);
  let k = 0;
  for (const [x, z] of [[226, 30], [236, 104], [244, 60], [262, 130], [214, 140]] as const) { house(b, x, z, -Math.PI / 2, 8, 7, [7, 8.4][k % 2], k + 2, 0.6); k++; }
  setSightLines([]);
  for (let i = 0; i < 30; i++) prop(b, kit, "tree_oak", SHORE_X + 130 + r() * 300, 0.6, -300 + r() * 520, 5 + r() * 4, r() * 6);
  for (let i = 0; i < 26; i++) prop(b, kit, "plant_bush", SHORE_X + 30 + r() * 80, 0.6, -200 + r() * 420, 0.7 + r() * 0.6, r() * 6);
};

// ---------------- London ----------------
const london = (b: Batch, kit: Kit, r: () => number, rays: Ray[]) => {
  const [ox, , oz] = D(0, 0, 0), Q = (x0: number, z0: number, x1: number, z1: number) => b.add(boxGeo(V(ox + x0, BED_Y - 1, oz + z0), V(ox + x1, QY, oz + z1), 3), stoneMat());
  // the river and dock bed, under everything
  b.add(boxGeo(V(ox - 520, BED_Y - 1.5, oz - 420), V(ox + 520, BED_Y, oz + 420), 8), bedMat());
  // the quays: either side of the entrance channel, either side of the basin, behind the basin; the far bank
  Q(-520, CH_Z, -CH_W, 0); Q(CH_W, CH_Z, 520, 0);
  Q(-520, BASIN_Z, -BASIN_X, CH_Z); Q(BASIN_X, BASIN_Z, 520, CH_Z);
  Q(-520, -420, 520, BASIN_Z);
  Q(-520, FAR_Z, 520, 420);
  // cobbles on top of the near quays (a thin layer on the stone, abutting at the top face)
  for (const [x0, z0, x1, z1] of [[-520, CH_Z, -CH_W, -3], [CH_W, CH_Z, 520, -3], [-520, BASIN_Z, -BASIN_X, CH_Z], [BASIN_X, BASIN_Z, 520, CH_Z], [-520, -420, 520, BASIN_Z - 3]] as const)
    b.add(boxGeo(V(ox + x0 + (x0 === CH_W || x0 === BASIN_X ? 3 : 0), QY, oz + z0), V(ox + x1 - (x1 === -CH_W || x1 === -BASIN_X ? 3 : 0), QY + 0.02, oz + z1), 4), cobMat());
  // the wet tide band: thin strips on the walls the water touches
  const lo = WATER_Y - 1.9, hi = WATER_Y + 0.14;
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(ox + s * CH_W - (s > 0 ? 0.04 : 0), lo, oz + CH_Z), V(ox + s * CH_W + (s < 0 ? 0.04 : 0), hi, oz)), wetMat());
    b.add(boxGeo(V(ox + (s > 0 ? CH_W : -520), lo, oz), V(ox + (s > 0 ? 520 : -CH_W), hi, oz + 0.04)), wetMat());
    b.add(boxGeo(V(ox + s * BASIN_X - (s > 0 ? 0.04 : 0), lo, oz + BASIN_Z), V(ox + s * BASIN_X + (s < 0 ? 0.04 : 0), hi, oz + CH_Z)), wetMat());
  }
  b.add(boxGeo(V(ox - BASIN_X, lo, oz + BASIN_Z), V(ox + BASIN_X, hi, oz + BASIN_Z + 0.04)), wetMat());
  // bollards along the quay edges
  for (let x = -300; x <= 300; x += 14) if (Math.abs(x) > CH_W + 2) b.add(new THREE.CylinderGeometry(0.22, 0.28, 0.8, 10).translate(ox + x, QY + 0.4, oz - 0.9), iron());
  for (let z = BASIN_Z + 8; z < CH_Z; z += 14) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.22, 0.28, 0.8, 10).translate(ox + s * (BASIN_X + 0.9), QY + 0.4, oz + z), iron());
  // warehouses: behind the river quays (fronts toward the river), round the basin, along the far bank
  setSightLines(rays);
  let k = 0;
  for (let x = -300; x <= 300; x += 10 + r() * 2) { if (Math.abs(x) < CH_W + 8) continue; house(b, ox + x, oz - 36, 0, 9, 9, [9.8, 8.4, 11][k % 3], k, QY); k++; }
  for (let z = BASIN_Z + 10; z < CH_Z - 4; z += 11 + r() * 2) for (const s of [-1, 1]) { house(b, ox + s * (BASIN_X + 12), oz + z, -s * Math.PI / 2, 10, 9, [9.8, 11][k % 2], k, QY); k++; }
  for (let x = -60; x <= 60; x += 11 + r() * 2) { house(b, ox + x, oz + BASIN_Z - 22, 0, 10, 9, [9.8, 11, 8.4][k % 3], k, QY); k++; }
  for (let x = -320; x <= 320; x += 9.5 + r() * 2) { house(b, ox + x, oz + FAR_Z + 9, Math.PI, 8.5, 8, [7, 8.4, 9.8][k % 3], k, QY); k++; }
  setSightLines([]);
  // tea chests on the tea quay, barrels, a few trees in the far streets
  const [qx, , qz] = QUAY_A;
  chests(b, qx - 6.5, QY, qz - 7, 6, 3, 4, 11);
  chests(b, qx + 4.5, QY, qz - 8, 5, 3, 3, 12);
  chests(b, qx - 2, QY, qz - 10.5, 4, 2, 2, 13);
  for (const [x, z] of [[qx + 11, qz - 4], [qx + 11.8, qz - 4.6], [qx - 10, qz - 5]] as const) b.add(new THREE.CylinderGeometry(0.4, 0.4, 0.95, 12).translate(x, QY + 0.48, z), lam("barrel052", () => ({ color: "#7a5434" })));
  for (let i = 0; i < 24; i++) prop(b, kit, "tree_oak", ox - 300 + r() * 600, QY, oz + FAR_Z + 30 + r() * 60, 6 + r() * 4, r() * 6);
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(5206);
  setSightLines([]);
  shore(b, kit, r, rays);
  london(b, kit, r, rays);
  b.build(root);
  setSightLines([]);
};
