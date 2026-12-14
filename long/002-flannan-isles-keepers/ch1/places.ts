// Chapter 1 places that only this chapter uses: the Board's drawing office (Edinburgh, the 1890s), the west shore of
// Lewis seen from the sea (green moor rising from the water, the Breasclete cottages), the smaller Flannan Isles around
// Eilean Mor (steep green-topped rocks), and the building-site props (crates, sacks, a hauling rope).
// Every builder returns a THREE.Group in world coordinates.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../../src/engine/build";
import { ctex, rep, planksHD } from "../../../src/engine/paint";
import { NOINK } from "../../../src/engine/ink";
import { OFFICE, LEWIS_X, SHORE, ISLETS, lewisH, V3 } from "./story";

const M4 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const TAU = Math.PI * 2;

// ---------------- painted textures ----------------
/** the lighthouse elevation on the drawing board: tower, gallery, lantern, dimension lines */
const planTex = () => ctex("fi1Plan", 512, 640, (g) => {
  g.fillStyle = "#e9eef4"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "rgba(60,90,150,0.25)"; g.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); }
  for (let y = 0; y < 640; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = "#24407a"; g.lineWidth = 5; g.lineJoin = "round";
  g.beginPath(); g.moveTo(206, 560); g.lineTo(222, 200); g.lineTo(290, 200); g.lineTo(306, 560); g.closePath(); g.stroke(); // tower
  g.strokeRect(196, 186, 120, 16);                                                     // gallery
  g.strokeRect(220, 120, 72, 66);                                                      // lantern
  g.beginPath(); g.moveTo(214, 120); g.lineTo(256, 84); g.lineTo(298, 120); g.stroke(); // dome
  g.beginPath(); g.moveTo(256, 84); g.lineTo(256, 60); g.stroke();
  for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(232 + k * 22, 124); g.lineTo(232 + k * 22, 182); g.stroke(); }
  g.strokeRect(306, 470, 130, 90);                                                     // the house
  g.beginPath(); g.moveTo(60, 560); g.lineTo(460, 560); g.stroke();                    // ground
  g.lineWidth = 3; g.beginPath(); g.moveTo(140, 200); g.lineTo(140, 560); g.stroke();  // dimension line
  for (const y of [200, 560]) { g.beginPath(); g.moveTo(128, y); g.lineTo(152, y); g.stroke(); }
  g.fillStyle = "#24407a"; g.font = "bold 30px serif"; g.fillText("75 ft", 60, 390);
  g.font = "italic 28px serif"; g.fillText("Eilean Mor Light", 150, 620);
});
const wallpaperTex = () => ctex("fi1Wall", 512, 512, (g, r) => {
  g.fillStyle = "#7d8f78"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(230,225,200,0.18)"; g.lineWidth = 6;
  for (let x = 16; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(220,214,190,0.2)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8, 14, 0, 0, TAU); g.fill(); }
});
const lewisTurf = () => ctex("fi1Moor", 1024, 1024, (g, r) => {
  g.fillStyle = "#8aa85a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,120,90,0.28)" : "rgba(100,130,70,0.35)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 120, 20 + r() * 60, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(150,145,135,0.8)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 4 + r() * 10, 3 + r() * 6, 0, 0, TAU); g.fill(); }
});

// ---------------- the drawing office ----------------
/** room 8 x 6 m at OFFICE: back wall z = -3 with a tall window, drawing board leaning on the table (centre, -0.9),
 *  shelves at the left; open toward +z for the camera */
export const buildOffice = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const [ox, , oz] = OFFICE;
  const floor = lam("fi1Floor", () => ({ map: rep(planksHD(), 2, 2) })), wall = lam("fi1WallM", () => ({ map: rep(wallpaperTex(), 2, 1) }));
  const wood = lam("fi1Wood", () => ({ color: "#6a4228" })), dark = lam("fi1Dark", () => ({ color: "#3f2a1c" })), pane = lam("fi1Pane", () => ({ color: "#bcd3ea" }));
  b.add(boxGeo(V(ox - 4, -0.1, oz - 3), V(ox + 4, 0, oz + 3.5)), floor);
  b.add(boxGeo(V(ox - 4, 0, oz - 3.2), V(ox + 4, 3.2, oz - 3)), wall);
  b.add(boxGeo(V(ox - 4.2, 0, oz - 3), V(ox - 4, 3.2, oz + 3)), wall);
  b.add(boxGeo(V(ox + 4, 0, oz - 3), V(ox + 4.2, 3.2, oz + 3)), wall);
  b.add(boxGeo(V(ox + 1.0, 0.9, oz - 3.05), V(ox + 2.8, 2.9, oz - 2.98)), dark);   // window frame
  b.add(boxGeo(V(ox + 1.1, 1.0, oz - 3.0), V(ox + 2.7, 2.8, oz - 2.96)), pane);
  b.add(boxGeo(V(ox + 1.88, 1.0, oz - 2.97), V(ox + 1.92, 2.8, oz - 2.94)), dark);
  b.add(boxGeo(V(ox + 1.1, 1.88, oz - 2.97), V(ox + 2.7, 1.92, oz - 2.94)), dark);
  // the big table
  b.add(boxGeo(V(ox - 1.6, 0.86, oz - 1.4), V(ox + 1.0, 0.94, oz - 0.2)), wood);
  for (const [x, z] of [[-1.5, -1.3], [0.9, -1.3], [-1.5, -0.3], [0.9, -0.3]]) b.add(boxGeo(V(ox + x - 0.05, 0, oz + z - 0.05), V(ox + x + 0.05, 0.86, oz + z + 0.05)), dark);
  // shelves with books on the left wall
  b.add(boxGeo(V(ox - 3.9, 0, oz - 2.9), V(ox - 2.6, 2.4, oz - 2.5)), dark);
  const bookCols = ["#8c2f2f", "#2f4f7a", "#5a6e3a", "#a8842e", "#4a3550"];
  for (let s = 0; s < 4; s++) for (let k = 0; k < 9; k++) {
    const x0 = ox - 3.85 + k * 0.135, y0 = 0.15 + s * 0.58, h = 0.32 + ((k * 7 + s * 3) % 5) * 0.03;
    b.add(boxGeo(V(x0, y0, oz - 2.85), V(x0 + 0.11, y0 + h, oz - 2.55)), lam(`fi2Book${(k + s) % 5}`, () => ({ color: bookCols[(k + s) % 5] })));
  }
  b.build(g);
  // the drawing board leaning on the back of the table, the plan on it (unlit-free: Lambert with the painted plan)
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.5, 0.04), lam("fi1Board", () => ({ color: "#8a5a36" })));
  board.position.set(ox - 0.3, 1.62, oz - 1.25); board.rotation.x = -0.18; board.castShadow = true; g.add(board);
  const plan = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.33), lam("fi1PlanM", () => ({ map: planTex() })));
  plan.position.set(0, 0, 0.025); board.add(plan);
  // rolled plans on the table
  for (const [x, z, r] of [[0.55, -0.6, 0.2], [0.75, -0.45, 0.5]]) {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 10), lam("fi1Roll", () => ({ color: "#e9e2cf" })));
    roll.rotation.set(0, r, Math.PI / 2); roll.position.set(ox + x, 0.99, oz + z); roll.castShadow = true; g.add(roll);
  }
  // a pane of daylight on the floor
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshBasicMaterial({ color: "#fff6dc", transparent: true, opacity: 0.18, depthWrite: false }));
  spill.rotation.x = -Math.PI / 2; spill.position.set(ox + 1.9, 0.01, oz - 1.6); spill.layers.set(NOINK); g.add(spill);
  return g;
};

// ---------------- Lewis ----------------
/** a keepers' cottage, front (door) toward -x (the sea), origin at the front wall centre on the ground */
const cottage = (b: Batch, x: number, y: number, z: number, w = 7) => {
  const white = lam("fi1Harl", () => ({ color: "#efe9dc" })), slate = lam("fi1Slate", () => ({ color: "#4a4e58" }));
  const door = lam("fi1CDoor", () => ({ color: "#2f4f7a" })), win = lam("fi1CWin", () => ({ color: "#5d6f96" })), trim = lam("fi1CTrim", () => ({ color: "#d8d2c4" }));
  const D = 5, H = 3.2;
  b.add(boxGeo(V(x, y - 1, z - w / 2), V(x + D, y + H, z + w / 2), 3), white);
  // the slate roof: two slopes along z
  const roof = new THREE.BufferGeometry();
  const p = [x - 0.3, y + H, z - w / 2 - 0.3, x + D / 2, y + H + 2.0, z - w / 2 - 0.3, x + D / 2, y + H + 2.0, z + w / 2 + 0.3, x - 0.3, y + H, z + w / 2 + 0.3,
    x + D + 0.3, y + H, z - w / 2 - 0.3, x + D / 2, y + H + 2.0, z - w / 2 - 0.3, x + D / 2, y + H + 2.0, z + w / 2 + 0.3, x + D + 0.3, y + H, z + w / 2 + 0.3];
  roof.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  roof.setIndex([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7]); roof.computeVertexNormals();
  b.add(roof, slate);
  // gable ends
  const gab = new THREE.BufferGeometry();
  gab.setAttribute("position", new THREE.Float32BufferAttribute([x, y + H, z - w / 2, x + D, y + H, z - w / 2, x + D / 2, y + H + 2.0, z - w / 2, x, y + H, z + w / 2, x + D / 2, y + H + 2.0, z + w / 2, x + D, y + H, z + w / 2], 3));
  gab.setIndex([0, 2, 1, 3, 5, 4]); gab.computeVertexNormals();
  b.add(gab, white);
  b.add(boxGeo(V(x + D / 2 - 0.4, y + H + 1.2, z + w / 2 - 0.9), V(x + D / 2 + 0.4, y + H + 2.8, z + w / 2 - 0.2)), white); // chimney
  b.add(boxGeo(V(x - 0.08, y, z - 0.5), V(x + 0.02, y + 2.1, z + 0.5)), door);
  b.add(boxGeo(V(x - 0.1, y + 2.1, z - 0.6), V(x + 0.02, y + 2.25, z + 0.6)), trim);
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(x - 0.1, y + 1.0, z + s * 2.0 - 0.55), V(x + 0.02, y + 2.2, z + s * 2.0 + 0.55)), trim);
    b.add(boxGeo(V(x - 0.12, y + 1.1, z + s * 2.0 - 0.45), V(x + 0.02, y + 2.1, z + s * 2.0 + 0.45)), win);
  }
};
/** Lewis: the moor rising east of the waterline, a stone-walled road, the Breasclete cottages, a little stone pier */
export const buildLewis = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const X0 = LEWIS_X - 60, X1 = LEWIS_X + 900, Z0 = -1400, Z1 = 1400, NX = 96, NZ = 140;
  const geo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, NX, NZ); geo.rotateX(-Math.PI / 2); geo.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, lewisH(x, z)); uv.setXY(i, x / 30, z / 30); }
  geo.computeVertexNormals();
  const moor = new THREE.Mesh(geo, lam("fi1MoorM", () => ({ map: rep(lewisTurf(), 1, 1) }))); moor.receiveShadow = true; g.add(moor);
  // rocks along the waterline
  const rock = lam("fi1Rock", () => ({ color: "#8d8a86" }));
  for (let k = 0; k < 70; k++) {
    const z = -300 + k * 9 + 5 * Math.sin(k * 3.1), x = 2578 - 6 * Math.sin(z * 0.011 + 0.7) + 2 * Math.sin(k * 1.7), s = 0.6 + 0.9 * Math.abs(Math.sin(k * 2.3));
    const r = new THREE.DodecahedronGeometry(s, 0); r.scale(1.4, 0.7, 1.1);
    b.add(r, rock, M4(x, lewisH(x, z) + 0.1, z));
  }
  // the shore station: a row of cottages facing the sea (door toward -x)
  const [sx, , sz] = SHORE;
  for (const dz of [0, 13, 26]) { const cz = sz + dz - 13, cx = sx + 4; cottage(b, cx, lewisH(cx, cz), cz); }
  // a little stone pier running out from the shore below the cottages
  const pierX = sx - 22;
  b.add(boxGeo(V(pierX - 14, -1, sz - 30), V(pierX + 8, 0.9, sz - 26.5), 2), lam("fi1Pier", () => ({ color: "#9a958c" })));
  // dry-stone dykes up the hill
  const dyke = lam("fi1Dyke", () => ({ color: "#86827a" }));
  for (let k = 0; k < 40; k++) { const x = sx + 12 + k * 3, z = sz - 40; b.add(boxGeo(V(x, lewisH(x, z) - 0.3, z - 0.3), V(x + 3.05, lewisH(x, z) + 0.9, z + 0.3)), dyke); }
  for (let k = 0; k < 30; k++) { const x = sx + 70 + k * 3, z = sz - 280 - k * 1.2; b.add(boxGeo(V(x, lewisH(x, z) - 0.3, z - 0.3), V(x + 3.05, lewisH(x, z) + 0.9, z + 0.3)), dyke); }
  b.build(g);
  return g;
};

// ---------------- building-site props ----------------
/** a wooden crate, 0.9 m, origin at its base centre */
export const crate = (): THREE.Group => {
  const g = new THREE.Group(), w = lam("fi1Crate", () => ({ color: "#a8784a" })), bd = lam("fi1CrateB", () => ({ color: "#6a4228" }));
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), w); m.position.y = 0.4; m.castShadow = true; g.add(m);
  for (const y of [0.12, 0.68]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.08, 0.94), bd); s.position.y = y; s.castShadow = true; g.add(s); }
  return g;
};
/** a sack of cement / coal, origin at its base */
export const sack = (): THREE.Group => {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), lam("fi1Sack", () => ({ color: "#d8cba8" })));
  m.scale.set(1, 0.55, 0.7); m.position.y = 0.22; m.castShadow = true; g.add(m); return g;
};
/** a hauling rope between two world points (a thin cylinder), updated per frame */
export class Rope {
  mesh: THREE.Mesh;
  constructor(parent: THREE.Object3D) {
    this.mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5), lam("fi1Rope", () => ({ color: "#c9a86a" })));
    this.mesh.castShadow = true; parent.add(this.mesh);
  }
  set(a: V3, b: V3) {
    const va = V(...a), vb = V(...b), d = vb.clone().sub(va), L = d.length();
    this.mesh.position.copy(va).addScaledVector(d, 0.5);
    this.mesh.scale.set(1, L, 1);
    this.mesh.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  }
}

// ---------------- the other Flannan Isles ----------------
const islTurf = () => ctex("fi1IsletTurf", 512, 512, (g, r) => {
  g.fillStyle = "#86ad55"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,190,95,0.35)" : "rgba(98,140,62,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 30, r() * 3, 0, TAU); g.fill(); }
});
/** the smaller islands of the group: grey cliffs with a green cap, each a wobbly cone at ISLETS [x, z, radius, height] */
export const buildIslets = (): THREE.Group => {
  const g = new THREE.Group();
  const rock = lam("fi1IsletRock", () => ({ color: "#8f8c88" })), turf = lam("fi1IsletCap", () => ({ map: rep(islTurf(), 1, 1) }));
  ISLETS.forEach(([x, z, r, h], k) => {
    const side = new THREE.CylinderGeometry(r * 0.74, r * 1.08, h + 6, 28, 3);
    const p = side.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), pz = p.getZ(i), a = Math.atan2(pz, px), w = 1 + 0.12 * Math.sin(3 * a + k) + 0.06 * Math.sin(7 * a + 2 * k);
      p.setX(i, px * w); p.setZ(i, pz * w * 0.7);
    }
    side.computeVertexNormals();
    const m = new THREE.Mesh(side, rock); m.position.set(x, (h - 6) / 2, z); m.castShadow = m.receiveShadow = true; g.add(m);
    const cap = new THREE.SphereGeometry(r * 0.76, 28, 8, 0, TAU, 0, Math.PI / 2);
    const c = cap.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < c.count; i++) {
      const px = c.getX(i), pz = c.getZ(i), a = Math.atan2(pz, px), w = 1 + 0.12 * Math.sin(3 * a + k) + 0.06 * Math.sin(7 * a + 2 * k);
      c.setX(i, px * w); c.setZ(i, pz * w * 0.7); c.setY(i, c.getY(i) * (h * 0.22) / (r * 0.76));
    }
    cap.computeVertexNormals();
    const cm = new THREE.Mesh(cap, turf); cm.position.set(x, h - 0.2, z); cm.receiveShadow = true; g.add(cm);
  });
  return g;
};
