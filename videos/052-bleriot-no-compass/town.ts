// The static sets of "He Flew Across the Channel With No Compass": the French coast (the sand beach of Les Baraques
// sloping into the sea, dunes with marram grass, a row of houses along the village street, the farm field inland with a
// wooden shed and hedges), the English coast (a wall of white chalk cliffs rising straight out of the sea onto a green
// cliff top, the meadow with gorse and a fence, Dover Castle on its mound behind: curtain walls, round towers, the great
// square keep, battlements). Ground pieces abut, never overlap: the sand strip and the grass behind share their edge.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, ctex } from "../../src/engine/paint";
import { FR_X1, SAND_Z0, SAND_Z1, SAND_Y, WATER_Y, EN_X0, CLIFF, CASTLE, MEADOW, STREET, FIELD } from "./story";

const tex = (key: string, base: string, cols: string[], n = 420, sx = 6, sy = 4) => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(r() * 256, r() * 256, 3 + r() * sx, 2 + r() * sy); }
});
const grass = () => lam("grass052", () => ({ map: tex("grass052", "#6f8a52", ["rgba(96,124,70,.55)", "rgba(132,156,96,.5)", "rgba(84,110,62,.45)"]) }));
const meadowGrass = () => lam("mgrass052", () => ({ map: tex("mgrass052", "#7b9658", ["rgba(104,132,76,.55)", "rgba(146,168,104,.5)", "rgba(90,118,66,.45)", "rgba(214,204,120,.5)"], 520) }));
const sand = () => lam("sand052", () => ({ map: tex("sand052", "#d6c49a", ["rgba(196,178,138,.6)", "rgba(228,214,176,.6)", "rgba(184,166,128,.5)"], 600, 4, 3) }));
const wetSand = () => lam("wsand052", () => ({ map: tex("wsand052", "#b8a682", ["rgba(160,144,112,.6)", "rgba(200,186,150,.5)"], 500, 5, 2) }));
const chalkTex = () => ctex("chalk052", 256, 256, (g, r) => {
  g.fillStyle = "#e6e0d0"; g.fillRect(0, 0, 256, 256);
  for (let y = 18; y < 256; y += 30 + r() * 16) { g.fillStyle = "rgba(150,146,136,.45)"; for (let x = 0; x < 256; x += 8 + r() * 10) g.fillRect(x, y + r() * 4, 5 + r() * 6, 3); }
  g.strokeStyle = "rgba(170,164,150,.6)"; g.lineWidth = 2;
  for (let i = 0; i < 14; i++) { const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 30, 120 + r() * 136); g.stroke(); }
  for (let i = 0; i < 120; i++) { g.fillStyle = r() < 0.5 ? "rgba(246,242,232,.7)" : "rgba(204,198,184,.5)"; g.fillRect(r() * 256, r() * 256, 4 + r() * 10, 2 + r() * 4); }
});
const chalk = () => lam("chalk052", () => ({ map: chalkTex(), side: THREE.DoubleSide }));
const shingle = () => lam("shingle052", () => ({ map: tex("shingle052", "#9c968a", ["#b4ada0", "#878176", "#c2bcae"], 700, 5, 4) }));
const castleStone = () => lam("cstone052", () => ({ map: ctex("cstone052", 256, 256, (g, r) => {
  g.fillStyle = "#c2b69a"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) for (let x = (y / 16) % 2 ? -12 : 0; x < 256; x += 24) {
    g.fillStyle = ["#b8ab8e", "#cabea2", "#b0a488", "#c6b89a"][Math.floor(r() * 4)]; g.fillRect(x + 1, y + 1, 22, 14);
  }
}) }));
const roofLead = () => lam("lead052", () => ({ color: "#6a6e78" }));
const wood = () => lam("wood052", () => ({ color: "#7a5434" }));
const darkWood = () => lam("dwood052", () => ({ color: "#4e3826" }));
const shedRoof = () => lam("shedroof052", () => ({ color: "#5c6070" }));
const doorDark = () => lam("door052", () => ({ color: "#2a2226" }));

/** a height-field patch over x0..x1, z0..z1 (n segments per axis), y = fy(x, z), world-scale UVs (tile metres) */
const field = (x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, fy: (x: number, z: number) => number, tile = 6) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, fy(x, z)); uv.setXY(i, x / tile, z / tile); }
  g.computeVertexNormals();
  return g;
};

// ---------------- the French coast ----------------
const france = (b: Batch, kit: Kit, r: () => number, rays: Ray[]) => {
  // dry sand from the street to the top of the beach, the wet sand sloping under the sea, grass inland
  b.add(field(-1700, FR_X1, -150, SAND_Z0, 60, 8, (x, z) => (z < -40 ? 0.6 * Math.max(0, Math.sin((x + 1700) * 0.05)) * Math.min(1, (-40 - z) / 20) * Math.min(1, (z + 150) / 30) : 0), 4), sand());
  b.add(field(-1700, FR_X1, SAND_Z0, SAND_Z1, 60, 6, (_x, z) => SAND_Y * (z - SAND_Z0) / (SAND_Z1 - SAND_Z0), 4), wetSand());
  b.add(field(-1700, FR_X1, -600, -150, 40, 20, (x, z) => 0.8 * Math.sin(x * 0.02) * Math.sin(z * 0.03) * Math.min(1, (-150 - z) / 30), 6), grass());
  // the dunes behind the beach, tufts of marram on them
  for (let i = 0; i < 22; i++) {
    const x = -1600 + i * 42 + r() * 16, z = -52 - r() * 18, sx = 14 + r() * 10, sy = 3 + r() * 2.5;
    if (Math.abs(x + 1000) < 12) continue; // the gap the street comes through
    const d = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2); d.scale(sx, sy, 9 + r() * 4); d.translate(x, -0.6, z); b.add(d, sand());
    for (let k = 0; k < 3; k++) prop(b, kit, "plant_bush", x + (r() - 0.5) * sx, sy - 1.6, z + (r() - 0.5) * 6, 0.7 + r() * 0.4, r() * 6);
  }
  // Les Baraques: houses along the street behind the dunes
  setSightLines(rays);
  let k = 0;
  for (let x = -1090; x <= -910; x += 10 + r() * 2) { house(b, x, STREET[2] - 13, 0, 8.5, 8, [7, 8.4, 9.8][k % 3], k, 0); k++; }
  for (let x = -1084; x <= -916; x += 12 + r() * 3) { house(b, x, STREET[2] + 13, Math.PI, 9, 8, [8.4, 7][k % 2], k, 0); k++; }
  setSightLines([]);
  // the farm field: a wooden shed with its big doors open, a hedge, trees
  const [fx, , fz] = FIELD;
  b.add(boxGeo(V(fx - 6, 0, fz - 26), V(fx + 10, 5, fz - 16), 2), wood());
  for (const s of [-1, 1]) { const rf = new THREE.BoxGeometry(17.4, 0.2, 6.2); rf.translate(0, 0, s * 3.0); rf.rotateX(s * 0.42); rf.translate(fx + 2, 6.15, fz - 21); b.add(rf, shedRoof()); }
  b.add(boxGeo(V(fx - 3, 0, fz - 16.05), V(fx + 7, 4.2, fz - 15.95)), doorDark());
  const gable = new THREE.BufferGeometry().setFromPoints([V(fx - 6, 5, fz - 15.99), V(fx + 10, 5, fz - 15.99), V(fx + 2, 7.4, fz - 21)]);
  gable.computeVertexNormals(); b.add(gable, wood());
  for (let i = 0; i < 30; i++) prop(b, kit, "plant_bush", fx - 60 + i * 4 + r(), 0, fz - 40 + r(), 1.3 + r() * 0.5, r() * 6);
  for (let i = 0; i < 26; i++) prop(b, kit, i % 3 ? "tree_oak" : "tree_fat", fx - 90 + r() * 180, 0, fz - 50 - r() * 60, 5 + r() * 4, r() * 6);
  for (let i = 0; i < 10; i++) prop(b, kit, "tree_oak", fx + 30 + r() * 40, 0, fz + 10 + r() * 40, 4 + r() * 3, r() * 6);
};

// ---------------- the English coast ----------------
/** the cliff face: a vertical chalk wall along z = 0 from the sea bed to CLIFF, bulging seaward in buttresses that fade
 *  out toward the top so its rim meets the straight edge of the cliff-top grass */
const cliffs = (b: Batch, r: () => number) => {
  const x0 = EN_X0, x1 = 1900, nx = 240, ny = 10, y0 = WATER_Y - 3;
  const g = new THREE.PlaneGeometry(x1 - x0, CLIFF - y0, nx, ny);
  g.translate((x0 + x1) / 2, (y0 + CLIFF) / 2, 0);
  const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
  const ph = [r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), top = clamp((CLIFF - y) / 6), foot = 1 + 0.6 * clamp((4 - y) / 6);
    const bulge = (1.6 + 1.4 * Math.sin(x * 0.09 + ph[0]) + 0.9 * Math.sin(x * 0.31 + ph[1]) + 0.5 * Math.sin(x * 0.77 + ph[2])) * top * foot;
    p.setZ(i, Math.max(0, bulge));
    uv.setXY(i, x / 14, y / 14);
  }
  g.computeVertexNormals();
  b.add(g, chalk());
  // the west end of the cliffs: a chalk wall running inland
  const w = new THREE.PlaneGeometry(600, CLIFF - y0, 1, 1); w.rotateY(Math.PI / 2); w.translate(x0, (y0 + CLIFF) / 2, -300);
  const wuv = w.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < wuv.count; i++) wuv.setXY(i, wuv.getX(i) * 600 / 14, wuv.getY(i) * (CLIFF - y0) / 14);
  b.add(w, chalk());
  // a strip of shingle at the foot of the cliffs
  b.add(field(x0, x1, 3.5, 12, 80, 2, (_x, z) => WATER_Y + 0.4 - 0.25 * (z - 3.5), 3), shingle());
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** the cliff-top: rolling grass rising gently inland, a flat meadow, a hill under the castle */
export const topY = (x: number, z: number) => {
  const d = -z, hill = 14 * Math.exp(-(((x - CASTLE[0]) / 90) ** 2 + ((z - CASTLE[2]) / 80) ** 2));
  const meadow = Math.exp(-(((x - MEADOW[0]) / 60) ** 2 + ((z - MEADOW[2]) / 45) ** 2));
  return CLIFF + (Math.min(8, d * 0.03) + 1.2 * Math.sin(x * 0.03) * clamp(d / 30) + hill) * (1 - meadow) * clamp(d / 6);
};
const england = (b: Batch, kit: Kit, r: () => number) => {
  b.add(field(EN_X0, 1900, -600, 0, 240, 120, topY, 6), meadowGrass());
  // gorse and thorn bushes, a post-and-rail fence across the meadow's inland side, trees on the far slopes
  for (let i = 0; i < 70; i++) {
    const x = EN_X0 + 20 + r() * 1100, z = -4 - r() * 200;
    if (Math.hypot((x - MEADOW[0]) / 1.3, z - MEADOW[2]) < 46) continue;
    if (Math.hypot(x - CASTLE[0], z - CASTLE[2]) < 70) continue;
    prop(b, kit, "plant_bush", x, topY(x, z), z, 0.9 + r() * 0.8, r() * 6);
  }
  for (let i = 0; i < 24; i++) { const x = MEADOW[0] - 60 + i * 5; b.add(boxGeo(V(x - 0.08, topY(x, MEADOW[2] - 52) - 0.2, MEADOW[2] - 52.08), V(x + 0.08, topY(x, MEADOW[2] - 52) + 1.2, MEADOW[2] - 51.92)), darkWood()); }
  for (const yy of [0.5, 1.0]) for (let i = 0; i < 23; i++) { const x = MEADOW[0] - 60 + i * 5; b.add(boxGeo(V(x, topY(x, MEADOW[2] - 52) + yy - 0.05, MEADOW[2] - 52.05), V(x + 5, topY(x + 5, MEADOW[2] - 52) + yy + 0.05, MEADOW[2] - 51.95)), wood()); }
  for (let i = 0; i < 40; i++) {
    const x = EN_X0 + 40 + r() * 1100, z = -260 - r() * 200;
    prop(b, kit, i % 2 ? "tree_oak" : "tree_fat", x, topY(x, z), z, 6 + r() * 4, r() * 6);
  }
};
/** Dover Castle: a curtain wall with round towers on a mound, the great square keep with corner turrets, battlements */
const castle = (b: Batch) => {
  const [cx, , cz] = CASTLE, base = topY(cx, cz) - 1.5, lo = base - 10, st = castleStone();
  const merlons = (x0: number, z0: number, x1: number, z1: number, y: number, t: number) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / 2.2);
    for (let i = 0; i < n; i += 2) {
      const a = i / n, c = (i + 1) / n;
      b.add(boxGeo(V(Math.min(x0 + (x1 - x0) * a, x0 + (x1 - x0) * c) - t, y, Math.min(z0 + (z1 - z0) * a, z0 + (z1 - z0) * c) - t),
        V(Math.max(x0 + (x1 - x0) * a, x0 + (x1 - x0) * c) + t, y + 1.4, Math.max(z0 + (z1 - z0) * a, z0 + (z1 - z0) * c) + t), 2), st);
    }
  };
  // the curtain wall: a square 90 m across, 9 m high, round towers at the corners and halfway along
  const h = 9, R = 45, T = 1.6;
  for (const [x0, z0, x1, z1] of [[-R, -R, R, -R], [-R, R, R, R], [-R, -R, -R, R], [R, -R, R, R]]) {
    b.add(boxGeo(V(cx + Math.min(x0, x1) - T, lo, cz + Math.min(z0, z1) - T), V(cx + Math.max(x0, x1) + T, base + h, cz + Math.max(z0, z1) + T), 2), st);
    merlons(cx + x0, cz + z0, cx + x1, cz + z1, base + h, T);
  }
  for (const [x, z] of [[-R, -R], [R, -R], [-R, R], [R, R], [0, R], [-R, 0], [R, 0], [0, -R]]) {
    b.add(new THREE.CylinderGeometry(4.2, 4.6, h + 14, 20).translate(cx + x, lo + (h + 14) / 2, cz + z), st);
    for (let i = 0; i < 10; i += 2) { const a = (i / 10) * Math.PI * 2; b.add(boxGeo(V(cx + x + 4 * Math.cos(a) - 0.7, base + h + 4, cz + z + 4 * Math.sin(a) - 0.7), V(cx + x + 4 * Math.cos(a) + 0.7, base + h + 5.3, cz + z + 4 * Math.sin(a) + 0.7)), st); }
  }
  // the gatehouse on the sea side
  b.add(boxGeo(V(cx - 5, lo, cz + R - 1), V(cx + 5, base + h + 3, cz + R + 5), 2), st);
  b.add(boxGeo(V(cx - 1.8, base, cz + R + 5.01), V(cx + 1.8, base + 5, cz + R + 5.05)), doorDark());
  // the great keep: 30 m square, 26 m high, square turrets at the corners, a lead roof hidden behind battlements
  const K = 15, kh = 26;
  b.add(boxGeo(V(cx - K, base, cz - K), V(cx + K, base + kh, cz + K), 2), st);
  b.add(boxGeo(V(cx - K + 1, base + kh - 0.5, cz - K + 1), V(cx + K - 1, base + kh + 0.3, cz + K - 1)), roofLead());
  for (const [x0, z0, x1, z1] of [[-K, -K, K, -K], [-K, K, K, K], [-K, -K, -K, K], [K, -K, K, K]]) merlons(cx + x0, cz + z0, cx + x1, cz + z1, base + kh, 0.5);
  for (const [x, z] of [[-K, -K], [K, -K], [-K, K], [K, K]]) {
    b.add(boxGeo(V(cx + x - 2.6, base, cz + z - 2.6), V(cx + x + 2.6, base + kh + 4, cz + z + 2.6), 2), st);
    merlons(cx + x - 2.6, cz + z + 2.6, cx + x + 2.6, cz + z + 2.6, base + kh + 4, 0.4);
  }
  // dark slit windows on the keep's sea face
  for (const y of [8, 15, 21]) for (const x of [-9, -3, 3, 9]) b.add(boxGeo(V(cx + x - 0.5, base + y, cz + K + 0.01), V(cx + x + 0.5, base + y + 2.4, cz + K + 0.06)), doorDark());
  // a flagpole on the keep
  b.add(new THREE.CylinderGeometry(0.15, 0.15, 9, 8).translate(cx + K - 4, base + kh + 4.5, cz + K - 4), darkWood());
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(5207);
  setSightLines([]);
  france(b, kit, r, rays);
  cliffs(b, r);
  england(b, kit, r);
  castle(b);
  b.build(root);
  setSightLines([]);
};
