// Chapter 3 places that only this chapter uses: the west shore of Lewis (the moor, the Breasclete shore-station
// cottages with windows that can glow at night, the little stone pier), Moore's room in the shore station (his bag on
// the bed, the window onto the storm), the quay at Leith with its warehouses, and the smaller Flannan Isles.
// Every builder returns a THREE.Group in world coordinates.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../../src/engine/build";
import { ctex, rep, planksHD } from "../../../src/engine/paint";
import { NOINK } from "../../../src/engine/ink";
import { COT, LEITH, LEWIS_X, SHORE, ISLETS, lewisH } from "./story";

const M4 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const TAU = Math.PI * 2;

// ---------------- painted textures ----------------
const wallpaperTex = () => ctex("fi3Wall", 512, 512, (g, r) => {
  g.fillStyle = "#7d8f78"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(230,225,200,0.18)"; g.lineWidth = 6;
  for (let x = 16; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(220,214,190,0.2)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8, 14, 0, 0, TAU); g.fill(); }
});
const lewisTurf = () => ctex("fi3Moor", 1024, 1024, (g, r) => {
  g.fillStyle = "#8aa85a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,120,90,0.28)" : "rgba(100,130,70,0.35)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 120, 20 + r() * 60, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(150,145,135,0.8)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 4 + r() * 10, 3 + r() * 6, 0, 0, TAU); g.fill(); }
});

// ---------------- Lewis ----------------
/** a keepers' cottage, front (door) toward -x (the sea), origin at the front wall centre on the ground */
const cottage = (b: Batch, glow: THREE.Group, x: number, y: number, z: number, w = 7) => {
  const white = lam("fi3Harl", () => ({ color: "#efe9dc" })), slate = lam("fi3Slate", () => ({ color: "#4a4e58" }));
  const door = lam("fi3CDoor", () => ({ color: "#2f4f7a" })), win = lam("fi3CWin", () => ({ color: "#5d6f96" })), trim = lam("fi3CTrim", () => ({ color: "#d8d2c4" }));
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
    // the lamplit pane for night shots (hidden by default; NOINK, unlit, slightly over 1 so it blooms)
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.0), GLOW);
    pane.position.set(x - 0.14, y + 1.6, z + s * 2.0); pane.rotation.y = -Math.PI / 2; pane.layers.set(NOINK); glow.add(pane);
  }
};
const GLOW = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.08, 0.55) });
/** Lewis: the moor rising east of the waterline, a stone-walled road, the Breasclete cottages, a little stone pier.
 *  `glow` = the lamplit window panes (hidden; show them for Christmas night) */
export const buildLewis = (): { group: THREE.Group; glow: THREE.Group } => {
  const g = new THREE.Group(), b = new Batch(), glow = new THREE.Group(); glow.visible = false; g.add(glow);
  const X0 = LEWIS_X - 60, X1 = LEWIS_X + 900, Z0 = -1400, Z1 = 1400, NX = 96, NZ = 140;
  const geo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, NX, NZ); geo.rotateX(-Math.PI / 2); geo.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, lewisH(x, z)); uv.setXY(i, x / 30, z / 30); }
  geo.computeVertexNormals();
  const moor = new THREE.Mesh(geo, lam("fi3MoorM", () => ({ map: rep(lewisTurf(), 1, 1) }))); moor.receiveShadow = true; g.add(moor);
  // rocks along the waterline
  const rock = lam("fi3Rock", () => ({ color: "#8d8a86" }));
  for (let k = 0; k < 70; k++) {
    const z = -300 + k * 9 + 5 * Math.sin(k * 3.1), x = 2578 - 6 * Math.sin(z * 0.011 + 0.7) + 2 * Math.sin(k * 1.7), s = 0.6 + 0.9 * Math.abs(Math.sin(k * 2.3));
    const r = new THREE.DodecahedronGeometry(s, 0); r.scale(1.4, 0.7, 1.1);
    b.add(r, rock, M4(x, lewisH(x, z) + 0.1, z));
  }
  // the shore station: a row of cottages facing the sea (door toward -x)
  const [sx, , sz] = SHORE;
  for (const dz of [0, 13, 26]) { const cz = sz + dz - 13, cx = sx + 4; cottage(b, glow, cx, lewisH(cx, cz), cz); }
  // a little stone pier running out from the shore below the cottages
  const pierX = sx - 22;
  b.add(boxGeo(V(pierX - 14, -1, sz - 30), V(pierX + 8, 0.9, sz - 26.5), 2), lam("fi3Pier", () => ({ color: "#9a958c" })));
  // dry-stone dykes up the hill
  const dyke = lam("fi3Dyke", () => ({ color: "#86827a" }));
  for (let k = 0; k < 40; k++) { const x = sx + 12 + k * 3, z = sz - 40; b.add(boxGeo(V(x, lewisH(x, z) - 0.3, z - 0.3), V(x + 3.05, lewisH(x, z) + 0.9, z + 0.3)), dyke); }
  for (let k = 0; k < 30; k++) { const x = sx + 70 + k * 3, z = sz - 280 - k * 1.2; b.add(boxGeo(V(x, lewisH(x, z) - 0.3, z - 0.3), V(x + 3.05, lewisH(x, z) + 0.9, z + 0.3)), dyke); }
  b.build(g);
  return { group: g, glow };
};

// ---------------- small props ----------------
/** a wooden crate, 0.9 m, origin at its base centre */
export const crate = (): THREE.Group => {
  const g = new THREE.Group(), w = lam("fi3Crate", () => ({ color: "#a8784a" })), bd = lam("fi3CrateB", () => ({ color: "#6a4228" }));
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), w); m.position.y = 0.4; m.castShadow = true; g.add(m);
  for (const y of [0.12, 0.68]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.08, 0.94), bd); s.position.y = y; s.castShadow = true; g.add(s); }
  return g;
};

// ---------------- the other Flannan Isles ----------------
const islTurf = () => ctex("fi3IsletTurf", 512, 512, (g, r) => {
  g.fillStyle = "#86ad55"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,190,95,0.35)" : "rgba(98,140,62,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 30, r() * 3, 0, TAU); g.fill(); }
});
/** the smaller islands of the group: grey cliffs with a green cap, each a wobbly cone at ISLETS [x, z, radius, height] */
export const buildIslets = (): THREE.Group => {
  const g = new THREE.Group();
  const rock = lam("fi3IsletRock", () => ({ color: "#8f8c88" })), turf = lam("fi3IsletCap", () => ({ map: rep(islTurf(), 1, 1) }));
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

// ---------------- Leith ----------------
/** a dockside warehouse: brick walls, a pitched slate roof along x, loading doors on the quay side (+z) */
const warehouse = (b: Batch, x0: number, x1: number, z0: number, z1: number, h: number, col: string) => {
  const wall = lam("fi3Brick" + col, () => ({ color: col })), roof = lam("fi3WRoof", () => ({ color: "#4a4e58" })), doorM = lam("fi3WDoor", () => ({ color: "#3f2a1c" }));
  b.add(boxGeo(V(x0, 0, z0), V(x1, h, z1)), wall);
  const r = new THREE.BufferGeometry(), zm = (z0 + z1) / 2, rh = h + (z1 - z0) * 0.3;
  r.setAttribute("position", new THREE.Float32BufferAttribute([x0 - 0.3, h, z1 + 0.3, x1 + 0.3, h, z1 + 0.3, x1 + 0.3, rh, zm, x0 - 0.3, rh, zm,
    x0 - 0.3, h, z0 - 0.3, x0 - 0.3, rh, zm, x1 + 0.3, rh, zm, x1 + 0.3, h, z0 - 0.3], 3));
  r.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); r.computeVertexNormals();
  b.add(r, roof);
  for (const s of [x0, x1]) {
    const gb = new THREE.BufferGeometry();
    gb.setAttribute("position", new THREE.Float32BufferAttribute([s, h, z0, s, h, z1, s, rh, zm], 3)); gb.setIndex(s === x0 ? [0, 1, 2] : [0, 2, 1]); gb.computeVertexNormals();
    b.add(gb, wall);
  }
  for (let x = x0 + 4; x < x1 - 2; x += 7) {
    b.add(boxGeo(V(x, 0, z1), V(x + 2.4, 3.4, z1 + 0.12)), doorM);
    b.add(boxGeo(V(x + 0.2, h - 2.6, z1), V(x + 2.2, h - 0.9, z1 + 0.1)), lam("fi3WWin", () => ({ color: "#33405c" })));
  }
};
/** the quay at Leith: a stone quay (top y 2.2) whose face runs along x at local z -3, warehouses behind it, bollards,
 *  crates and a dockside crane; origin LEITH */
export const buildLeith = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const [lx, , lz] = LEITH, L = (x: number, y: number, z: number) => V(lx + x, y, lz + z);
  const stone = lam("fi3Quay", () => ({ color: "#9a958c" })), cobble = lam("fi3Cobble", () => ({ color: "#7d7a74" })), iron = lam("fi3Iron", () => ({ color: "#2e2a30" }));
  b.add(boxGeo(L(-200, -2, -60), L(200, 2.2, -3)), stone);
  b.add(boxGeo(L(-200, 2.2, -60), L(200, 2.25, -6)), cobble);
  for (let x = -60; x <= 60; x += 15) b.add(new THREE.CylinderGeometry(0.3, 0.35, 0.8, 10), iron, M4(lx + x, 2.6, lz - 4));
  warehouse(b, lx - 120, lx - 40, lz - 52, lz - 26, 9, "#8a4a3a");
  warehouse(b, lx - 34, lx + 40, lz - 56, lz - 28, 11, "#7a5a4a");
  warehouse(b, lx + 46, lx + 130, lz - 50, lz - 26, 8, "#8a4a3a");
  // a dockside crane: a post and a jib over the quay edge
  b.add(boxGeo(L(52, 2.2, -12), L(54, 12, -10)), iron);
  const jib = new THREE.CylinderGeometry(0.25, 0.25, 14, 6); jib.rotateX(Math.PI / 2 - 0.5);
  b.add(jib, iron, M4(lx + 53, 15, lz - 5));
  b.build(g);
  for (const [x, z, h] of [[-20, -12, 0], [-19, -12, 0.8], [-18, -13.1, 0], [10, -14, 0], [11, -14, 0], [10.5, -14, 0.8]] as const) {
    const c = crate(); c.position.set(lx + x, 2.25 + h, lz + z); c.rotation.y = x * 0.3; c.scale.setScalar(1.3); g.add(c);
  }
  return g;
};

// ---------------- Moore's room at the shore station ----------------
const blanketTex = () => ctex("fi3Blanket", 256, 256, (g) => {
  g.fillStyle = "#4a5f8a"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(230,220,200,0.35)";
  for (let k = 0; k < 256; k += 64) { g.fillRect(k, 0, 18, 256); g.fillRect(0, k, 256, 18); }
});
/** a room 6 x 5 m at COT, open toward +z: back wall z = -2.5 with a window (x 0.6..2.2, y 1.0..2.2), a bed on the
 *  left (x -2.9..-1.3, z -2.4..-0.4), Moore's carpet bag open on the bed, a table and a chair on the right, a stove.
 *  `pane` = the window glass (set its colour per shot: grey storm daylight). */
export const buildCottageRoom = (): { group: THREE.Group; pane: THREE.MeshBasicMaterial } => {
  const g = new THREE.Group(), b = new Batch();
  const P = (x: number, y: number, z: number) => V(COT[0] + x, y, COT[2] + z);
  const floor = lam("fi3Floor", () => ({ map: rep(planksHD(), 2, 2) })), wall = lam("fi3WallM", () => ({ map: rep(wallpaperTex(), 2, 1) }));
  const wood = lam("fi3Wood", () => ({ color: "#6a4228" })), dark = lam("fi3Dark", () => ({ color: "#3f2a1c" })), iron = lam("fi3Stove", () => ({ color: "#2e2a30" }));
  b.add(boxGeo(P(-3, -0.1, -2.5), P(3, 0, 3)), floor);
  b.add(boxGeo(P(-3, 0, -2.7), P(0.6, 2.8, -2.5)), wall);
  b.add(boxGeo(P(2.2, 0, -2.7), P(3, 2.8, -2.5)), wall);
  b.add(boxGeo(P(0.6, 0, -2.7), P(2.2, 1.0, -2.5)), wall);
  b.add(boxGeo(P(0.6, 2.2, -2.7), P(2.2, 2.8, -2.5)), wall);
  b.add(boxGeo(P(-3.2, 0, -2.7), P(-3, 2.8, 3)), wall);
  b.add(boxGeo(P(3, 0, -2.7), P(3.2, 2.8, 3)), wall);
  b.add(boxGeo(P(-3.2, 2.8, -2.7), P(3.2, 2.9, 3)), wall);
  // window frame and cross bars
  b.add(boxGeo(P(0.55, 0.95, -2.52), P(2.25, 1.05, -2.4)), dark);
  b.add(boxGeo(P(0.55, 2.15, -2.52), P(2.25, 2.25, -2.4)), dark);
  b.add(boxGeo(P(1.36, 1.0, -2.55), P(1.44, 2.2, -2.5)), dark);
  b.add(boxGeo(P(0.6, 1.56, -2.55), P(2.2, 1.64, -2.5)), dark);
  // the bed
  b.add(boxGeo(P(-2.9, 0, -2.4), P(-1.3, 0.45, -0.4)), wood);
  b.add(boxGeo(P(-2.95, 0, -2.5), P(-1.25, 1.0, -2.38)), dark);
  b.add(boxGeo(P(-2.8, 0.45, -2.35), P(-1.4, 0.6, -0.5)), lam("fi3Blanket", () => ({ map: blanketTex() })));
  b.add(boxGeo(P(-2.5, 0.6, -2.3), P(-1.7, 0.74, -1.95)), lam("fi3Pillow", () => ({ color: "#f2ede2" })));
  // table and chair on the right, a stove in the corner
  b.add(boxGeo(P(1.4, 0.74, -0.6), P(2.6, 0.8, 0.4)), wood);
  for (const [x, z] of [[1.45, -0.55], [2.55, -0.55], [1.45, 0.35], [2.55, 0.35]]) b.add(boxGeo(P(x - 0.04, 0, z - 0.04), P(x + 0.04, 0.74, z + 0.04)), dark);
  b.add(boxGeo(P(2.0, 0.45, 0.7), P(2.45, 0.5, 1.15)), wood);
  b.add(boxGeo(P(2.0, 0.5, 1.1), P(2.45, 1.0, 1.15)), wood);
  b.add(boxGeo(P(-2.9, 0, 0.6), P(-2.2, 0.9, 1.3)), iron);
  b.add(new THREE.CylinderGeometry(0.09, 0.09, 1.9, 8), iron, M4(COT[0] - 2.55, 1.85, COT[2] + 0.95));
  // the carpet bag, open on the bed, folded clothes beside it
  b.add(boxGeo(P(-2.35, 0.6, -1.45), P(-1.65, 0.98, -1.05)), lam("fi3Bag", () => ({ color: "#7a3a2e" })));
  b.add(boxGeo(P(-2.3, 0.98, -1.4), P(-1.7, 1.0, -1.1)), lam("fi3BagIn", () => ({ color: "#3a2520" })));
  b.add(new THREE.TorusGeometry(0.16, 0.025, 6, 16, Math.PI), dark, M4(COT[0] - 2.0, 0.98, COT[2] - 1.25));
  b.add(boxGeo(P(-2.75, 0.6, -0.95), P(-2.35, 0.72, -0.6)), lam("fi3Cloth", () => ({ color: "#24304f" })));
  b.add(boxGeo(P(-2.72, 0.72, -0.92), P(-2.38, 0.8, -0.63)), lam("fi3Shirt", () => ({ color: "#efe9dc" })));
  b.build(g);
  const pane = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.72, 0.78, 0.86) });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), pane); glass.position.set(COT[0] + 1.4, 1.6, COT[2] - 2.6); glass.layers.set(NOINK); g.add(glass);
  // the grey daylight from the window on the floor
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshBasicMaterial({ color: "#e8eef6", transparent: true, opacity: 0.14, depthWrite: false }));
  spill.rotation.x = -Math.PI / 2; spill.position.set(COT[0] + 1.4, 0.01, COT[2] - 1.4); spill.layers.set(NOINK); g.add(spill);
  return { group: g, pane };
};
