// The static sets of "They Dragged a Lifeboat 13 Miles Over the Hills to Reach the Sea": the coast (Lynmouth's stone
// quay and cobbled street, the lifeboat house with its slipway, the village rows and the steep green hills behind, the
// harbour pier the storm breaks over; further east the shingle beach of Porlock Weir with its cottages), the sea bed,
// the hill road (a lane climbing one in four between dry-stone walls, grass banks, gorse and thorn trees, the flat moor
// at the top), the Porlock lane (cottages on one side, a garden wall on the other whose corner piece is its own group
// so world.ts can knock it down, the rubble pile it leaves) and the snowy slope of the analogy. Ground pieces abut,
// never overlap: the road strip and the banks beside it share their edge heights.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, ctex, stoneHD, cobbleHD, bed } from "../../src/engine/paint";
import {
  BED_Y, BOATHOUSE, PIER_X0, PIER_X1, PIER_Z, PIER_TOP, BEACH_X0, SHORE_Z0, SHORE_Z1, SHORE_Y, HILL, SLOPE, TOP_X, ROAD_W, roadY,
  LANE, WALL_Z, WALL_GAP, LANE_W, SNOW, snowY, V3,
} from "./story";

const stoneMat = () => lam("stone051", () => ({ map: stoneHD("st051", ["#b8ab92", "#a89a80", "#c4b8a0", "#9e927c"], "#7d7262") }));
const wallMat = () => lam("wall051", () => ({ map: stoneHD("wst051", ["#a59a86", "#968a76", "#b2a690", "#8c826e"], "#6e6656") }));
const cobMat = () => lam("cob051", () => ({ map: cobbleHD() }));
const bedMat = () => lam("bed051", () => ({ map: bed() }));
const wood = () => lam("wood051", () => ({ color: "#7a5434" }));
const darkWood = () => lam("dwood051", () => ({ color: "#4e3826" }));
const slate = () => lam("slate051", () => ({ color: "#5c6070" }));
const iron = () => lam("iron051", () => ({ color: "#2e3036" }));
const grassTex = () => ctex("grass051", 256, 256, (g, r) => {
  g.fillStyle = "#6f8a52"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) { g.fillStyle = ["rgba(96,124,70,.55)", "rgba(132,156,96,.5)", "rgba(84,110,62,.45)"][i % 3]; g.fillRect(r() * 256, r() * 256, 3 + r() * 6, 2 + r() * 4); }
});
const grass = () => lam("grass051", () => ({ map: grassTex() }));
const roadTex = () => ctex("road051", 256, 256, (g, r) => {
  g.fillStyle = "#a08a6c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 380; i++) { g.fillStyle = ["rgba(130,110,84,.6)", "rgba(176,156,126,.55)", "rgba(110,94,74,.5)"][i % 3]; g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 4, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(90,74,56,.45)"; g.lineWidth = 5;
  for (const y of [70, 186]) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 4); g.stroke(); } // cart ruts
});
const road = () => lam("road051", () => ({ map: roadTex() }));
const shingleTex = () => ctex("shingle051", 256, 256, (g, r) => {
  g.fillStyle = "#9c968a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { g.fillStyle = ["#b4ada0", "#878176", "#c2bcae", "#a39a88"][i % 4]; g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 5, 2 + r() * 4, r() * 3, 0, 7); g.fill(); }
});
const shingle = () => lam("shingle051", () => ({ map: shingleTex() }));
const snowTex = () => ctex("snow051", 256, 256, (g, r) => {
  g.fillStyle = "#dfe4ea"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? "rgba(196,206,222,.5)" : "rgba(246,248,252,.6)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 16, 3 + r() * 8, 0, 0, 7); g.fill(); }
});
const snow = () => lam("snow051", () => ({ map: snowTex() }));
const doorDark = () => lam("door051", () => ({ color: "#2a2226" }));
const redDoor = () => lam("rdoor051", () => ({ color: "#8a3a34" }));

/** a height-field patch over x0..x1, z0..z1 (n segments per axis), y = fy(x, z), world-scale UVs (tile metres) */
const field = (x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, fy: (x: number, z: number) => number, tile = 6) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, fy(x, z)); uv.setXY(i, x / tile, z / tile); }
  g.computeVertexNormals();
  return g;
};
/** a box draped over a height function: subdivided along x, every vertex lifted by fy(x, z) */
const drape = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, fy: (x: number, z: number) => number, n: number) => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0, n, 1, 1);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute, nm = g.getAttribute("normal") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    p.setY(i, y + fy(x, z));
    const ax = Math.abs(nm.getX(i)), ay = Math.abs(nm.getY(i));
    uv.setXY(i, ax > 0.5 ? z / 1.5 : x / 1.5, ay > 0.5 ? z / 1.5 : y / 1.5);
  }
  g.computeVertexNormals();
  return g;
};

// ---------------- the coast ----------------
const coast = (b: Batch) => {
  // Lynmouth: cobbled street, stone quay, the sea bed; the beach land and the shingle of Porlock Weir further east
  b.add(boxGeo(V(-400, BED_Y - 1, -400), V(BEACH_X0, 0, -12), 4), cobMat());
  b.add(boxGeo(V(-400, BED_Y - 1, -12), V(BEACH_X0, 0, 0), 3), stoneMat());
  b.add(boxGeo(V(-400, BED_Y - 1, 0), V(BEACH_X0, BED_Y, 400), 8), bedMat());
  b.add(boxGeo(V(BEACH_X0, BED_Y - 1, -400), V(400, 0, SHORE_Z0), 4), grass());
  b.add(field(BEACH_X0, 400, SHORE_Z0, SHORE_Z1, 40, 6, (_x, z) => SHORE_Y * (z - SHORE_Z0) / (SHORE_Z1 - SHORE_Z0), 3), shingle());
  b.add(boxGeo(V(BEACH_X0, BED_Y - 1, SHORE_Z1), V(400, BED_Y, 400), 8), bedMat());
  // the harbour pier and the lamp at its end
  b.add(boxGeo(V(PIER_X0, BED_Y, 0), V(PIER_X1, PIER_TOP, PIER_Z), 2), stoneMat());
  b.add(new THREE.CylinderGeometry(0.12, 0.16, 3.4, 8).translate((PIER_X0 + PIER_X1) / 2, PIER_TOP + 1.7, PIER_Z - 1.2), iron());
  b.add(boxGeo(V((PIER_X0 + PIER_X1) / 2 - 0.3, PIER_TOP + 3.4, PIER_Z - 1.5), V((PIER_X0 + PIER_X1) / 2 + 0.3, PIER_TOP + 4.0, PIER_Z - 0.9)), lam("lampglass051", () => ({ color: "#f0d890" })));
  // the slipway from the lifeboat house down into the harbour
  const [bx, , bz] = BOATHOUSE;
  const slip = new THREE.BoxGeometry(5, 0.4, 10, 1, 1, 1); slip.translate(0, -0.2, 5); slip.rotateX(0.24); slip.translate(bx, 0, 0);
  b.add(slip, stoneMat());
  void bz;
};
/** the lifeboat house: stone walls, a slate gable roof, the big dark doorway facing the sea, a red side door */
const boathouse = (b: Batch) => {
  const [x, , z] = BOATHOUSE, w = 4.4, d = 8, hw = 5.2;
  b.add(boxGeo(V(x - w, 0, z - d), V(x + w, hw, z), 2), stoneMat());
  for (const s of [-1, 1]) {
    const r = new THREE.BoxGeometry(w + 0.6, 0.22, d + 0.8); r.translate(s * (w + 0.6) / 2, 0, 0); r.rotateZ(-s * 0.55); r.translate(x, hw + 1.25, z - d / 2);
    b.add(r, slate());
  }
  const gable = new THREE.BufferGeometry().setFromPoints([V(x - w, hw, z + 0.01), V(x + w, hw, z + 0.01), V(x, hw + 2.5, z + 0.01)]);
  gable.computeVertexNormals(); b.add(gable, stoneMat());
  const back = new THREE.BufferGeometry().setFromPoints([V(x + w, hw, z - d - 0.01), V(x - w, hw, z - d - 0.01), V(x, hw + 2.5, z - d - 0.01)]);
  back.computeVertexNormals(); b.add(back, stoneMat());
  b.add(boxGeo(V(x - 2.6, 0, z - 0.05), V(x + 2.6, 4.2, z + 0.04)), doorDark());
  b.add(boxGeo(V(x - 2.9, 4.2, z - 0.05), V(x + 2.9, 4.5, z + 0.12)), wood());
  b.add(boxGeo(V(x + w - 0.01, 0, z - 3.2), V(x + w + 0.04, 2.1, z - 2.2)), redDoor());
};
/** the village: two rows of houses behind the quay, the hills behind; Porlock Weir's cottages along the beach */
const village = (b: Batch, kit: Kit, r: () => number, rays: Ray[]) => {
  setSightLines(rays);
  let k = 0;
  for (let x = -70; x <= 60; x += 9.5 + r() * 1.5) { if (x > -16 && x < 4) continue; house(b, x, -18, 0, 8.5, 8, [7, 8.4, 9.8][k % 3], k, 0); k++; }
  for (let x = -72; x <= 62; x += 11 + r() * 3) { house(b, x, -36 - r() * 4, 0, 9, 8, [8.4, 7, 9.8][k % 3], k, 0); k++; }
  for (let x = BEACH_X0 + 12; x <= 260; x += 10 + r() * 3) { if (Math.abs(x - 150) < 9) continue; house(b, x, -22, 0, 8, 7, [7, 8.4][k % 2], k, 0); k++; }
  setSightLines([]);
  for (const [cx, cz, sx, sy, sz] of [[-20, -150, 130, 60, 70], [120, -170, 170, 70, 80], [-160, -120, 90, 48, 60]] as const) {
    const h = new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); h.scale(sx, sy, sz); h.translate(cx, -2, cz); b.add(h, grass());
  }
  for (let i = 0; i < 46; i++) {
    const x = -150 + r() * 330, z = -70 - r() * 30;
    prop(b, kit, i % 3 ? "tree_cone" : "tree_oak", x, 0, z, 5 + r() * 4, r() * 6);
  }
  // boats drawn up on the shingle and a capstan at Porlock Weir
  for (const [x, z, yaw] of [[118, -6, 0.4], [182, -7, -0.3], [204, -5, 0.2]] as const) {
    const hb = new THREE.CylinderGeometry(0.9, 0.9, 4.2, 12, 1, false, 0, Math.PI); hb.rotateZ(Math.PI / 2); hb.rotateX(Math.PI); hb.translate(0, 0.9, 0); hb.rotateY(yaw); hb.translate(x, 0, z);
    b.add(hb, lam("hullup051", () => ({ color: "#3f6fb5", side: THREE.DoubleSide })));
  }
  b.add(new THREE.CylinderGeometry(0.4, 0.5, 1.0, 10).translate(134, 0.5, -9), darkWood());
};

// ---------------- the hill road ----------------
/** height of the hill set's ground at local (x, z): the road profile along x, a bank rising on the north (z < 0) side,
 *  the ground falling away gently on the south side (where the cameras stand), rolling further out */
export const hillY = (x: number, z: number) => {
  const base = roadY(x), e = ROAD_W / 2;
  if (z < -e) { const d = -z - e; return base + Math.min(7, d * 0.55) + 0.8 * Math.sin(x * 0.11 + d * 0.2) * Math.min(1, d / 8); }
  if (z > e) { const d = z - e; return base - Math.min(2.4, d * 0.12) + 0.7 * Math.sin(x * 0.07 + d * 0.15) * Math.min(1, d / 10); }
  return base;
};
const hillRoad = (b: Batch, kit: Kit, r: () => number) => {
  const [ox, oy, oz] = HILL, e = ROAD_W / 2;
  const lift = (fy: (x: number, z: number) => number) => (x: number, z: number) => oy + fy(x - ox, z - oz);
  // the road strip and the banks either side, sharing the edge heights
  b.add(field(ox - 80, ox + 240, oz - e, oz + e, 160, 2, lift((x) => roadY(x)), 4), road());
  b.add(field(ox - 80, ox + 240, oz - 120, oz - e, 160, 24, lift(hillY), 6), grass());
  b.add(field(ox - 80, ox + 240, oz + e, oz + 160, 160, 26, lift(hillY), 6), grass());
  // dry-stone walls along both edges, following the slope
  for (const zc of [-e - 0.3]) b.add(drape(ox - 60, ox + 220, 0, 0.95, oz + zc - 0.3, oz + zc + 0.3, lift((x) => roadY(x)), 140), wallMat());
  // gorse along the walls, thorn trees bent by the wind on the banks, heather on the moor top
  for (let i = 0; i < 70; i++) {
    const x = -50 + r() * 260, side = r() < 0.5 ? -1 : 1, z = side * (e + 1.4 + r() * 9);
    if (side > 0 && z < e + 2.5) continue;
    prop(b, kit, "plant_bush", ox + x, oy + hillY(x, z), oz + z, 0.7 + r() * 0.7, r() * 6);
  }
  for (let i = 0; i < 26; i++) {
    const x = -40 + r() * 240, z = -(e + 8 + r() * 40);
    prop(b, kit, i % 2 ? "tree_oak" : "tree_fat", ox + x, oy + hillY(x, z), oz + z, 3.5 + r() * 3, r() * 6);
  }
  for (let i = 0; i < 18; i++) {
    const x = -40 + r() * 240, z = e + 14 + r() * 60;
    prop(b, kit, "tree_oak", ox + x, oy + hillY(x, z), oz + z, 4 + r() * 3, r() * 6);
  }
  // a five-bar gate in the north wall near the top, a milestone by the road
  const gx = TOP_X - 14;
  for (let k = 0; k < 5; k++) b.add(boxGeo(V(ox + gx - 1.5, oy + roadY(gx) + 0.25 + k * 0.22, oz - e - 0.62), V(ox + gx + 1.5, oy + roadY(gx) + 0.33 + k * 0.22, oz - e - 0.55)), wood());
  b.add(boxGeo(V(ox + 22, oy + roadY(22) - 0.2, oz + e - 0.2), V(ox + 22.5, oy + roadY(22.5) + 0.75, oz + e + 0.1)), lam("mile051", () => ({ color: "#d8d0bc" })));
  void SLOPE;
};

// ---------------- the Porlock lane ----------------
const lane = (b: Batch, kit: Kit, r: () => number, rays: Ray[]) => {
  const [ox, oy, oz] = LANE;
  b.add(boxGeo(V(ox - 120, oy - 1, oz - 120), V(ox + 120, oy, oz + 120), 4), cobMat());
  // the garden wall along the south of the lane (its corner piece is separate, in wallGroup)
  for (const [x0, x1] of [[-60, -WALL_GAP], [WALL_GAP, 60]]) b.add(boxGeo(V(ox + x0, oy, oz + WALL_Z), V(ox + x1, oy + 1.7, oz + WALL_Z + 0.55), 1), wallMat());
  b.add(boxGeo(V(ox - 60, oy + 1.7, oz + WALL_Z - 0.05), V(ox - WALL_GAP, oy + 1.86, oz + WALL_Z + 0.6)), lam("cope051", () => ({ color: "#8c826e" })));
  b.add(boxGeo(V(ox + WALL_GAP, oy + 1.7, oz + WALL_Z - 0.05), V(ox + 60, oy + 1.86, oz + WALL_Z + 0.6)), lam("cope051", () => ({ color: "#8c826e" })));
  setSightLines(rays);
  let k = 3;
  for (let x = -40; x <= 40; x += 8.6 + r() * 1.2) { house(b, ox + x, oz - LANE_W / 2 - 4.2, 0, 8, 7.6, [7, 8.4][k % 2], k, oy); k++; }
  for (let x = -36; x <= 40; x += 12 + r() * 3) { house(b, ox + x, oz + 16 + r() * 3, Math.PI, 9, 8, [8.4, 9.8][k % 2], k, oy); k++; }
  setSightLines([]);
  for (let i = 0; i < 18; i++) prop(b, kit, i % 3 ? "plant_bush" : "tree_oak", ox - 40 + r() * 80, oy, oz + WALL_Z + 2.2 + r() * 7, i % 3 ? 1.0 + r() * 0.6 : 4 + r() * 2, r() * 6);
};
/** the corner of the garden wall that juts into the lane (its own group: world.ts lowers it into the ground) */
export const wallGroup = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  b.add(boxGeo(V(-WALL_GAP, 0, -1.0), V(WALL_GAP, 1.7, 0.55), 1), wallMat());
  b.add(boxGeo(V(-WALL_GAP - 0.05, 1.7, -1.05), V(WALL_GAP + 0.05, 1.86, 0.6)), lam("cope051", () => ({ color: "#8c826e" })));
  b.build(g);
  return g;
};
/** the rubble the corner leaves: a low pile of stones (its own group: world.ts grows it) */
export const rubbleGroup = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch(), r = rng(77);
  for (let i = 0; i < 22; i++) {
    const s = 0.18 + r() * 0.16, x = (r() - 0.5) * 4.2, z = r() * 1.6;
    b.add(new THREE.DodecahedronGeometry(s, 0).translate(x, s * 0.6, z), wallMat());
  }
  b.build(g);
  return g;
};

// ---------------- the snowy slope ----------------
const snowSlope = (b: Batch, kit: Kit, r: () => number) => {
  const [ox, oy, oz] = SNOW;
  const fy = (x: number, z: number) => oy + snowY(x - ox) + 0.5 * Math.sin((x - ox) * 0.15) * Math.min(1, Math.abs(z - oz) / 12) + Math.max(0, -(z - oz) - 10) * 0.25;
  b.add(field(ox - 160, ox + 160, oz - 140, oz + 140, 120, 80, fy, 5), snow());
  for (let i = 0; i < 40; i++) {
    const x = -90 + r() * 180, z = -60 + r() * 50;
    if (Math.abs(z) < 12) continue;
    prop(b, kit, "tree_cone", ox + x, fy(ox + x, oz + z), oz + z, 4 + r() * 3, r() * 6);
  }
  for (let i = 0; i < 10; i++) { const x = -40 + i * 7; b.add(boxGeo(V(ox + x - 0.07, fy(ox + x, oz - 9) - 0.1, oz - 9.07), V(ox + x + 0.07, fy(ox + x, oz - 9) + 1.1, oz - 8.93)), darkWood()); }
  b.add(drape(ox - 40, ox + 26, 0.7, 0.8, oz - 9.05, oz - 8.95, (x, z) => fy(x, z), 40), darkWood());
};

export type Sets = { wall: THREE.Group; rubble: THREE.Group };
export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Sets => {
  const b = new Batch(), r = rng(5106);
  setSightLines([]);
  coast(b);
  boathouse(b);
  village(b, kit, r, rays);
  hillRoad(b, kit, r);
  lane(b, kit, r, rays);
  snowSlope(b, kit, r);
  b.build(root);
  setSightLines([]);
  const wall = wallGroup(); wall.position.set(LANE[0], LANE[1], LANE[2] + WALL_Z); root.add(wall);
  const rubble = rubbleGroup(); rubble.position.set(LANE[0], LANE[1], LANE[2] + WALL_Z + 0.7); root.add(rubble);
  for (const grp of [wall, rubble]) grp.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { wall, rubble };
};
export const hillAt = (lx: number, lz: number): V3 => [HILL[0] + lx, HILL[1] + hillY(lx, lz), HILL[2] + lz];
