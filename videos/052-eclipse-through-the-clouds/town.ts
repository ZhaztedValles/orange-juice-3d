// The static sets of "The Last 302 Seconds Before Einstein Became Famous": the island (a green hillside of Principe's
// cocoa plantation: the telescope's timber stand on a beaten-earth yard, the open-sided hut with its palm-thatch roof,
// the plate table and the metronome table, the cream plantation house with its veranda, palms and cocoa trees, the
// steep green peaks behind, a sand beach and the sea in front), the sea bed under the open sea, and the town (a stone
// court before a college front, a blackboard on an easel; a street of brick and stone houses for London). Ground pieces
// abut, never overlap.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, ctex, stoneHD, cobbleHD, bed } from "../../src/engine/paint";
import { BED_Y, SHORE_Z, TEL, HUT, PLATES, METRO, TABLE_H, TOWN, Tn } from "./story";

const stoneMat = () => lam("stone052", () => ({ map: stoneHD("st052", ["#c4b8a0", "#b8ab92", "#cfc4ac", "#ab9f88"], "#8a7f6c") }));
const cobMat = () => lam("cob052", () => ({ map: cobbleHD() }));
const bedMat = () => lam("bed052", () => ({ map: bed() }));
const wood = () => lam("wood052", () => ({ color: "#7a5434" }));
const darkWood = () => lam("dwood052", () => ({ color: "#4e3826" }));
const thatch = () => lam("thatch052", () => ({ color: "#b89a5c" }));
const cream = () => lam("cream052", () => ({ color: "#e6d8b8" }));
const roofRed = () => lam("roofred052", () => ({ color: "#a8553e" }));
const grassTex = () => ctex("grass052", 256, 256, (g, r) => {
  g.fillStyle = "#6f9a4e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) { g.fillStyle = ["rgba(88,130,62,.55)", "rgba(128,168,90,.5)", "rgba(76,116,58,.45)"][i % 3]; g.fillRect(r() * 256, r() * 256, 3 + r() * 6, 2 + r() * 4); }
});
const grass = () => lam("grass052", () => ({ map: grassTex() }));
const earthTex = () => ctex("earth052", 256, 256, (g, r) => {
  g.fillStyle = "#b08a62"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 380; i++) { g.fillStyle = ["rgba(150,112,80,.6)", "rgba(196,160,120,.55)", "rgba(130,98,70,.5)"][i % 3]; g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 4, r() * 3, 0, 7); g.fill(); }
});
const earth = () => lam("earth052", () => ({ map: earthTex() }));
const sandTex = () => ctex("sand052", 256, 256, (g, r) => {
  g.fillStyle = "#dcc89a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(200,178,134,.5)" : "rgba(236,222,186,.5)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 8, 2 + r() * 4, 0, 0, 7); g.fill(); }
});
const sand = () => lam("sand052", () => ({ map: sandTex() }));
const boardTex = () => ctex("board052", 256, 160, (g, r) => {
  g.fillStyle = "#2c3a34"; g.fillRect(0, 0, 256, 160);
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(255,255,255,.04)"; g.beginPath(); g.ellipse(r() * 256, r() * 160, 20 + r() * 30, 6 + r() * 10, 0, 0, 7); g.fill(); }
});
const board = () => lam("board052", () => ({ map: boardTex() }));

/** a height-field patch over x0..x1, z0..z1 (n segments per axis), y = fy(x, z), world-scale UVs (tile metres) */
const field = (x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, fy: (x: number, z: number) => number, tile = 6) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, fy(x, z)); uv.setXY(i, x / tile, z / tile); }
  g.computeVertexNormals();
  return g;
};

/** island ground height: flat round the telescope yard, rising gently inland (z < -20) toward the peaks */
export const islandY = (x: number, z: number) => {
  const d = Math.hypot(x, z);
  const rise = Math.max(0, -z - 24) * 0.12 + 0.6 * Math.sin(x * 0.05) * Math.min(1, Math.max(0, d - 20) / 20);
  return Math.min(rise, 30);
};

/** a palm: a leaning trunk of stacked cylinders and a crown of drooping fronds */
const palm = (b: Batch, x: number, z: number, h: number, lean: number, yaw: number, r: () => number) => {
  const y0 = islandY(x, z), n = 6, trunk = lam("palmtrunk052", () => ({ color: "#8a7056" })), leaf = lam("palmleaf052", () => ({ color: "#4f8a3e", side: THREE.DoubleSide }));
  let px = x, py = y0, pz = z;
  const dx = Math.cos(yaw), dz = Math.sin(yaw);
  for (let i = 0; i < n; i++) {
    const seg = h / n, k = (i + 1) / n, off = lean * k * k * h;
    const nx = x + dx * off, nz = z + dz * off, ny = y0 + seg * (i + 1);
    const g = new THREE.CylinderGeometry(0.16 - 0.012 * i, 0.2 - 0.012 * i, Math.hypot(nx - px, ny - py, nz - pz), 7);
    g.translate(0, Math.hypot(nx - px, ny - py, nz - pz) / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(nx - px, ny - py, nz - pz).normalize());
    g.applyQuaternion(q); g.translate(px, py, pz);
    b.add(g, trunk);
    px = nx; py = ny; pz = nz;
  }
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + r() * 0.4, L = 2.4 + r() * 0.8;
    const f = new THREE.PlaneGeometry(L, 0.55, 4, 1), p = f.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + L / 2) / L; p.setX(i, u * L); p.setY(i, p.getY(i) * (1 - 0.7 * u)); p.setZ(i, -1.1 * u * u); }
    f.rotateX(-Math.PI / 2 + 0.25); f.rotateY(-a); f.translate(px, py + 0.1, pz);
    f.computeVertexNormals();
    b.add(f, leaf);
  }
};

// ---------------- the island ----------------
const island = (b: Batch, kit: Kit, r: () => number, rays: Ray[]) => {
  // the hillside, the beaten-earth yard round the telescope (a separate square, cut out of the grass), the beach
  const yard = 7;
  b.add(field(-300, 300, -400, -yard, 120, 80, islandY, 6), grass());
  b.add(field(-300, -yard, -yard, yard, 60, 4, islandY, 6), grass());
  b.add(field(yard, 300, -yard, yard, 60, 4, islandY, 6), grass());
  b.add(field(-300, 300, yard, SHORE_Z - 6, 120, 12, islandY, 6), grass());
  b.add(field(-yard, yard, -yard, yard, 8, 8, () => 0, 3), earth());
  b.add(field(-300, 300, SHORE_Z - 6, SHORE_Z + 14, 60, 6, (_x, z) => -2.0 * Math.max(0, z - SHORE_Z + 6) / 20, 4), sand());
  // the peaks behind
  for (const [cx, cz, sx, sy, sz] of [[-60, -260, 140, 120, 90], [110, -300, 160, 150, 100], [-200, -220, 110, 80, 80], [240, -230, 100, 70, 80]] as const) {
    const h = new THREE.SphereGeometry(1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2); h.scale(sx, sy, sz); h.translate(cx, -2, cz); b.add(h, grass());
  }
  // the telescope stand: two timber posts and a cross beam, a heavy base frame (the tube itself is in world.ts)
  const [tx, , tz] = TEL;
  b.add(boxGeo(V(tx - 0.9, 0, tz - 0.9), V(tx + 0.9, 0.22, tz + 0.9)), darkWood());
  for (const s of [-1, 1]) b.add(boxGeo(V(tx + s * 0.55 - 0.1, 0.22, tz - 0.1), V(tx + s * 0.55 + 0.1, 1.95, tz + 0.1)), wood());
  b.add(boxGeo(V(tx - 0.65, 1.8, tz - 0.12), V(tx + 0.65, 1.95, tz + 0.12)), wood());
  // the plate table and the metronome table
  for (const [x, , z] of [PLATES, METRO]) {
    b.add(boxGeo(V(x - 0.55, TABLE_H - 0.06, z - 0.4), V(x + 0.55, TABLE_H, z + 0.4)), wood());
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(boxGeo(V(x + sx * 0.48 - 0.04, 0, z + sz * 0.33 - 0.04), V(x + sx * 0.48 + 0.04, TABLE_H - 0.06, z + sz * 0.33 + 0.04)), darkWood());
  }
  // the open-sided hut: four posts and a sloping palm-thatch roof
  const [hx, , hz] = HUT, hw = 3.8, hd = 1.6;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(boxGeo(V(hx + sx * hw - 0.08, 0, hz + sz * hd - 0.08), V(hx + sx * hw + 0.08, sz > 0 ? 2.9 : 2.5, hz + sz * hd + 0.08)), wood());
  const roof = new THREE.BoxGeometry(2 * hw + 1.0, 0.16, 2 * hd + 1.2); roof.rotateX(-0.12); roof.translate(hx, 2.78, hz);
  b.add(roof, thatch());
  // the plantation house: cream walls, a red roof, a veranda on posts
  setSightLines(rays);
  house(b, -16, -22, 0.25, 12, 9, 8.4, 2, 0);
  house(b, 14, -30, -0.2, 9, 8, 7, 4, 0);
  setSightLines([]);
  const vx = -16, vz = -16.5;
  b.add(boxGeo(V(vx - 6.5, 0, vz - 1.0), V(vx + 6.5, 0.4, vz + 1.6)), cream());
  for (let k = 0; k < 6; k++) b.add(boxGeo(V(vx - 6.2 + k * 2.48 - 0.1, 0.4, vz + 1.3), V(vx - 6.2 + k * 2.48 + 0.1, 3.2, vz + 1.5)), cream());
  const vr = new THREE.BoxGeometry(13.4, 0.15, 3.0); vr.rotateX(0.18); vr.translate(vx, 3.35, vz + 0.4); b.add(vr, roofRed());
  // palms and cocoa trees (Kenney fat trees), bushes; kept off the yard and the camera lines
  setSightLines(rays);
  for (let i = 0; i < 34; i++) {
    const x = -90 + r() * 180, z = -70 + r() * 110;
    if (Math.hypot(x, z) < 12 || (z > 0 && Math.abs(x) < 16)) continue;
    palm(b, x, z, 7 + r() * 5, 0.12 + r() * 0.15, r() * 6.28, r);
  }
  for (let i = 0; i < 40; i++) {
    const x = -110 + r() * 220, z = -90 + r() * 70;
    if (Math.hypot(x, z) < 16) continue;
    prop(b, kit, i % 2 ? "tree_fat" : "tree_oak", x, islandY(x, z), z, 3.2 + r() * 2.0, r() * 6);
  }
  for (let i = 0; i < 26; i++) {
    const x = -40 + r() * 80, z = -30 + r() * 60;
    if (Math.hypot(x, z) < 9) continue;
    prop(b, kit, "plant_bush", x, islandY(x, z), z, 0.8 + r() * 0.6, r() * 6);
  }
  setSightLines([]);
  // the sea bed under the open water
  b.add(boxGeo(V(-1400, BED_Y - 1, SHORE_Z + 14), V(1400, BED_Y, 1600), 8), bedMat());
};

// ---------------- the town ----------------
const town = (b: Batch, kit: Kit, r: () => number, rays: Ray[]) => {
  const [ox, oy, oz] = TOWN;
  b.add(boxGeo(V(ox - 120, oy - 1, oz - 120), V(ox - 8, oy, oz + 120), 4), cobMat());
  b.add(boxGeo(V(ox - 8, oy - 1, oz - 120), V(ox + 120, oy, oz + 120), 3), stoneMat());
  // the college front: a long stone range with a tower gate behind the court
  b.add(boxGeo(V(ox - 6, oy, oz - 16), V(ox + 26, oy + 11, oz - 10), 2), stoneMat());
  b.add(boxGeo(V(ox + 6, oy, oz - 17), V(ox + 12, oy + 17, oz - 9.6), 2), stoneMat());
  for (let k = 0; k < 7; k++) {
    const x = ox - 3 + k * 4.2;
    if (Math.abs(x - (ox + 9)) < 3.5) continue;
    for (const y of [2.2, 6.4]) b.add(boxGeo(V(x - 0.7, oy + y, oz - 9.98), V(x + 0.7, oy + y + 2.4, oz - 9.9)), lam("win052", () => ({ color: "#3a4256" })));
  }
  b.add(boxGeo(V(ox + 7.6, oy, oz - 9.62), V(ox + 10.4, oy + 4.2, oz - 9.55)), lam("gate052", () => ({ color: "#4a3428" })));
  // lawn squares in the court
  b.add(boxGeo(V(ox + 13, oy, oz - 7), V(ox + 24, oy + 0.03, oz + 3)), grass());
  // the blackboard on its easel
  const [bx, by, bz] = Tn(4.1, 0, -2.2);
  b.add(boxGeo(V(bx - 1.3, by + 1.0, bz - 0.05), V(bx + 1.3, by + 2.6, bz + 0.05)), board());
  b.add(boxGeo(V(bx - 1.38, by + 0.92, bz - 0.07), V(bx + 1.38, by + 1.0, bz + 0.09)), wood());
  for (const s of [-1, 1]) {
    const leg = new THREE.BoxGeometry(0.08, 2.9, 0.08); leg.rotateX(0.12); leg.translate(bx + s * 1.1, by + 1.42, bz - 0.12); b.add(leg, wood());
  }
  const back = new THREE.BoxGeometry(0.08, 2.9, 0.08); back.rotateX(-0.32); back.translate(bx, by + 1.38, bz - 0.55); b.add(back, wood());
  // the London street: two rows of houses along z, west of the court
  setSightLines(rays);
  let k = 0;
  for (let z = -40; z <= 40; z += 9 + r() * 1.5) { house(b, ox - 30, oz + z, Math.PI / 2, 8.5, 8, [8.4, 9.8, 7][k % 3], k, oy); k++; }
  for (let z = -40; z <= 40; z += 10 + r() * 2) { if (Math.abs(z - 6) < 6) continue; house(b, ox - 11, oz + z - 18, -Math.PI / 2, 8.5, 8, [9.8, 8.4][k % 2], k, oy); k++; }
  setSightLines([]);
  for (let i = 0; i < 10; i++) prop(b, kit, "tree_oak", ox + 14 + r() * 10, oy, oz + 6 + r() * 12, 5 + r() * 2, r() * 6);
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(5206);
  setSightLines([]);
  island(b, kit, r, rays);
  town(b, kit, r, rays);
  b.build(root);
  setSightLines([]);
};
