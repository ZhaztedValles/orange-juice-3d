// Chapter 3 places that only this chapter uses: the west shore of Lewis seen from the sea (green moor rising from the
// water, the Breasclete cottages, the little stone pier), the smaller Flannan Isles around Eilean Mor, Leith harbour
// (a stone quay and its warehouses, where the Archtor docks) and the inside of a Breasclete cottage (bed, table, window,
// the tear-off calendar, Moore's bag, the Christmas candle).
// Every builder returns a THREE.Group in world coordinates.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../../src/engine/build";
import { ctex, rep, planksHD } from "../../../src/engine/paint";
import { NOINK } from "../../../src/engine/ink";
import { COT, LEITH, LEWIS_X, SHORE, ISLETS, lewisH } from "./story";

const M4 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const TAU = Math.PI * 2;

// ---------------- painted textures ----------------
const lewisTurf = () => ctex("fi3Moor", 1024, 1024, (g, r) => {
  g.fillStyle = "#8aa85a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,120,90,0.28)" : "rgba(100,130,70,0.35)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 120, 20 + r() * 60, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(150,145,135,0.8)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 4 + r() * 10, 3 + r() * 6, 0, 0, TAU); g.fill(); }
});

// ---------------- Lewis ----------------
/** a keepers' cottage, front (door) toward -x (the sea), origin at the front wall centre on the ground */
const cottage = (b: Batch, x: number, y: number, z: number, w = 7) => {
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
  for (const dz of [0, 13, 26]) { const cz = sz + dz - 13, cx = sx + 4; cottage(b, cx, lewisH(cx, cz), cz); }
  // a little stone pier running out from the shore below the cottages
  const pierX = sx - 22;
  b.add(boxGeo(V(pierX - 14, -1, sz - 30), V(pierX + 8, 0.9, sz - 26.5), 2), lam("fi3Pier", () => ({ color: "#9a958c" })));
  // dry-stone dykes up the hill
  const dyke = lam("fi3Dyke", () => ({ color: "#86827a" }));
  for (let k = 0; k < 40; k++) { const x = sx + 12 + k * 3, z = sz - 40; b.add(boxGeo(V(x, lewisH(x, z) - 0.3, z - 0.3), V(x + 3.05, lewisH(x, z) + 0.9, z + 0.3)), dyke); }
  for (let k = 0; k < 30; k++) { const x = sx + 70 + k * 3, z = sz - 280 - k * 1.2; b.add(boxGeo(V(x, lewisH(x, z) - 0.3, z - 0.3), V(x + 3.05, lewisH(x, z) + 0.9, z + 0.3)), dyke); }
  b.build(g);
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

// ---------------- Leith harbour ----------------
const brickTex = () => ctex("fi3Brick", 512, 512, (g, r) => {
  g.fillStyle = "#9a5a44"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < 512; x += 32) {
    g.fillStyle = `rgba(${120 + Math.floor(r() * 40)},${70 + Math.floor(r() * 20)},${55 + Math.floor(r() * 15)},0.55)`; g.fillRect(x + 1, y + 1, 30, 14);
  }
});
/** the quay: a stone wall along x at LEITH (sea toward +z), a row of brick warehouses behind it with slate roofs and
 *  rows of windows, bollards, a few barrels and crates; the Archtor docks against the quay face (z = LEITH z + 8) */
export const buildLeith = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const [lx, , lz] = LEITH;
  const stone = lam("fi3Quay", () => ({ color: "#9b968c" })), top = lam("fi3QuayTop", () => ({ color: "#b4ada0" }));
  const brick = lam("fi3BrickM", () => ({ map: rep(brickTex(), 3, 2) })), roof = lam("fi3WRoof", () => ({ color: "#4a4e58" }));
  const win = lam("fi3WWin", () => ({ color: "#3a4258" })), trim = lam("fi3WTrim", () => ({ color: "#e3dccb" })), iron = lam("fi3Iron", () => ({ color: "#2b2c33" }));
  b.add(boxGeo(V(lx - 260, -4, lz - 160), V(lx + 260, 2.4, lz)), stone);
  b.add(boxGeo(V(lx - 260, 2.4, lz - 160), V(lx + 260, 2.5, lz - 0.2)), top);
  for (let k = 0; k < 26; k++) b.add(new THREE.CylinderGeometry(0.28, 0.34, 0.8, 10), iron, M4(lx - 250 + k * 20, 2.9, lz - 1.2));
  // warehouses
  for (let k = 0; k < 9; k++) {
    const x0 = lx - 240 + k * 54, w = 48, h = 11 + ((k * 5) % 3) * 3, z0 = lz - 46, d = 24;
    b.add(boxGeo(V(x0, 2.5, z0 - d), V(x0 + w, 2.5 + h, z0), 3), brick);
    const rg = new THREE.BufferGeometry(), y1 = 2.5 + h, y2 = y1 + 6;
    rg.setAttribute("position", new THREE.Float32BufferAttribute([x0 - 0.5, y1, z0 + 0.5, x0 + w + 0.5, y1, z0 + 0.5, x0 + w + 0.5, y2, z0 - d / 2, x0 - 0.5, y2, z0 - d / 2,
      x0 - 0.5, y1, z0 - d - 0.5, x0 + w + 0.5, y1, z0 - d - 0.5, x0 + w + 0.5, y2, z0 - d / 2, x0 - 0.5, y2, z0 - d / 2], 3));
    rg.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]); rg.computeVertexNormals();
    b.add(rg, roof);
    for (let r = 0; r < Math.floor(h / 3.6); r++) for (let c = 0; c < 6; c++) {
      const wx = x0 + 4 + c * 7.6, wy = 4.4 + r * 3.6;
      b.add(boxGeo(V(wx - 0.1, wy - 0.1, z0), V(wx + 1.9, wy + 2.1, z0 + 0.08)), trim);
      b.add(boxGeo(V(wx, wy, z0 + 0.02), V(wx + 1.8, wy + 2.0, z0 + 0.12)), win);
    }
    b.add(boxGeo(V(x0 + w / 2 - 2, 2.5, z0), V(x0 + w / 2 + 2, 6.5, z0 + 0.14)), lam("fi3WDoor", () => ({ color: "#3f5a46" })));
  }
  // barrels and crates along the quay
  const wood = lam("fi3Barrel", () => ({ color: "#8a5a36" })), crateM = lam("fi3CrateM", () => ({ color: "#a8784a" }));
  for (let k = 0; k < 14; k++) {
    const x = lx - 120 + k * 17 + 4 * Math.sin(k * 2.1), z = lz - 10 - 6 * Math.abs(Math.sin(k * 1.3));
    if (k % 2) b.add(new THREE.CylinderGeometry(0.45, 0.45, 1.1, 12), wood, M4(x, 3.05, z));
    else b.add(new THREE.BoxGeometry(1.1, 1.0, 1.1), crateM, M4(x, 3.0, z));
  }
  b.build(g);
  return g;
};

// ---------------- the cottage interior ----------------
/** a tear-off calendar leaf for 20, 21 or 22 December */
export const calTex = (day: number) => ctex(`fi3Cal${day}`, 256, 320, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 256, 320);
  g.fillStyle = "#a8342e"; g.fillRect(0, 0, 256, 70);
  g.fillStyle = "#fff6e8"; g.font = "bold 34px serif"; g.textAlign = "center"; g.fillText("DECEMBER", 128, 48);
  g.fillStyle = "#24242a"; g.font = "bold 150px serif"; g.fillText(String(day), 128, 228);
  g.font = "italic 26px serif"; g.fillText("1900", 128, 290);
});
export type Cottage = { group: THREE.Group; calendar: THREE.Mesh; candle: THREE.Group; bag: THREE.Group; holly: THREE.Group; spots: { candle: [number, number, number] } };
/** a room 6 x 5 m at COT, open toward +z for the camera: whitewashed walls, plank floor, the window in the back wall
 *  (x -1.2, grey sky), the box bed on the right (x 1.6..2.9), a table and two chairs on the left, the peat fire in the
 *  left wall, the calendar on the back wall (x 1.45, y 1.72); Moore's bag on the bed; the Christmas candle and holly */
export const buildCottage = (): Cottage => {
  const g = new THREE.Group(), b = new Batch();
  const [ox, , oz] = COT;
  const P = (x: number, y: number, z: number) => V(ox + x, y, oz + z);
  const floor = lam("fi3CFloor", () => ({ map: rep(planksHD(), 2, 2) })), wall = lam("fi3CWall", () => ({ color: "#ece5d6" }));
  const wood = lam("fi3CWood", () => ({ color: "#7a5032" })), dark = lam("fi3CDark", () => ({ color: "#4a3020" })), blanket = lam("fi3CBlanket", () => ({ color: "#8c3a34" }));
  b.add(boxGeo(P(-3, -0.1, -2.5), P(3, 0, 4)), floor);
  b.add(boxGeo(P(-3, 0, -2.7), P(3, 3.0, -2.5)), wall);
  b.add(boxGeo(P(-3.2, 0, -2.7), P(-3, 3.0, 3)), wall);
  b.add(boxGeo(P(3, 0, -2.7), P(3.2, 3.0, 3)), wall);
  b.add(boxGeo(P(-3.2, 3.0, -2.7), P(3.2, 3.15, 3)), dark);
  for (let k = 0; k < 4; k++) b.add(boxGeo(P(-3, 2.82, -2.5 + k * 1.5), P(3, 2.98, -2.3 + k * 1.5)), dark); // beams
  // the window (back wall): deep frame, grey sky panes
  b.add(boxGeo(P(-1.9, 1.0, -2.52), P(-0.5, 2.3, -2.42)), lam("fi3CSash", () => ({ color: "#f4f0e6" })));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.78, 0.82, 0.9) }));
  pane.position.set(ox - 1.2, 1.65, oz - 2.41); pane.layers.set(NOINK); g.add(pane);
  b.add(boxGeo(P(-1.23, 1.05, -2.41), P(-1.17, 2.25, -2.38)), lam("fi3CSash", () => ({ color: "#f4f0e6" })));
  b.add(boxGeo(P(-1.85, 1.62, -2.41), P(-0.55, 1.68, -2.38)), lam("fi3CSash", () => ({ color: "#f4f0e6" })));
  b.add(boxGeo(P(-2.0, 0.95, -2.5), P(-0.4, 1.0, -2.25)), wood); // sill
  // the box bed (right)
  b.add(boxGeo(P(1.6, 0, -2.5), P(2.95, 0.55, -0.4)), dark);
  b.add(boxGeo(P(1.65, 0.55, -2.45), P(2.9, 0.68, -0.45)), lam("fi3CMat", () => ({ color: "#eee6d4" })));
  b.add(boxGeo(P(1.65, 0.68, -1.6), P(2.9, 0.76, -0.45)), blanket);
  b.add(boxGeo(P(1.8, 0.68, -2.4), P(2.75, 0.84, -2.0)), lam("fi3CPillow", () => ({ color: "#f6f2ea" })));
  b.add(boxGeo(P(1.55, 0, -2.5), P(1.65, 1.4, -0.4)), dark);
  // the table and chairs (left), the fireplace in the left wall
  b.add(boxGeo(P(-2.0, 0.74, -1.3), P(-0.6, 0.8, -0.3)), wood);
  for (const [x, z] of [[-1.92, -1.22], [-0.68, -1.22], [-1.92, -0.38], [-0.68, -0.38]] as const) b.add(boxGeo(P(x - 0.04, 0, z - 0.04), P(x + 0.04, 0.74, z + 0.04)), wood);
  for (const [x, z] of [[-2.35, -0.8], [-0.25, -0.8]] as const) {
    b.add(boxGeo(P(x - 0.22, 0.44, z - 0.21), P(x + 0.22, 0.49, z + 0.21)), wood);
    for (const [dx, dz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]] as const) b.add(boxGeo(P(x + dx - 0.02, 0, z + dz - 0.02), P(x + dx + 0.02, 0.44, z + dz + 0.02)), wood);
  }
  b.add(boxGeo(P(-3.0, 0, 0.4), P(-2.6, 1.3, 1.8)), lam("fi3CHearth", () => ({ color: "#8d8a86" })));
  b.add(boxGeo(P(-2.62, 0.1, 0.7), P(-2.58, 0.8, 1.5)), lam("fi3CFireBack", () => ({ color: "#2b2420" })));
  b.add(boxGeo(P(-3.0, 1.3, 0.3), P(-2.5, 1.4, 1.9)), wood); // mantel
  b.build(g);
  // the calendar on the back wall
  const calendar = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.4), lam("fi3CalM", () => ({ map: calTex(20) })));
  calendar.position.set(ox + 1.45, 1.72, oz - 2.48); g.add(calendar);
  const nail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.03), lam("fi3CalBar", () => ({ color: "#4a3020" })));
  nail.position.set(ox + 1.45, 1.94, oz - 2.47); g.add(nail);
  // Moore's bag on the bed: a brown leather holdall, open, a folded jersey beside it
  const bag = new THREE.Group();
  const leather = lam("fi3Bag", () => ({ color: "#6a3f22" }));
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.3, 0.3), leather); body.position.y = 0.15; body.castShadow = true; bag.add(body);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.04, 0.06), lam("fi3BagLip", () => ({ color: "#4a2a18" }))); lip.position.set(0, 0.31, -0.13); lip.rotation.x = -0.5; bag.add(lip);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 6, 16, Math.PI), leather); handle.position.set(0, 0.31, 0.02); bag.add(handle);
  const jersey = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.32), lam("fi3Jersey", () => ({ color: "#2a3550" }))); jersey.position.set(0.55, 0.05, 0.05); jersey.castShadow = true; bag.add(jersey);
  bag.position.set(ox + 2.2, 0.76, oz - 1.1); bag.rotation.y = 0.2; g.add(bag);
  // the Christmas candle on the window sill, and a sprig of holly on the table
  const candle = new THREE.Group();
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 10), lam("fi3Wax", () => ({ color: "#f3ead2" }))); wax.position.y = 0.11; candle.add(wax);
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.03, 12), lam("fi3Holder", () => ({ color: "#c9a24a" }))); holder.position.y = 0.015; candle.add(holder);
  candle.position.set(ox - 1.2, 1.0, oz - 2.36); g.add(candle);
  const holly = new THREE.Group();
  const leaf = lam("fi3Holly", () => ({ color: "#2f6a3a" })), berry = lam("fi3Berry", () => ({ color: "#c42e2a" }));
  for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), leaf); m.scale.set(1.6, 0.3, 0.8); m.position.set(Math.cos(k) * 0.08, 0.02, Math.sin(k * 1.7) * 0.06); m.rotation.y = k; holly.add(m); }
  for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), berry); m.position.set(-0.02 + k * 0.015, 0.05, 0.01 * (k % 2)); holly.add(m); }
  holly.position.set(ox - 1.3, 0.8, oz - 0.8); g.add(holly);
  return { group: g, calendar, candle, bag, holly, spots: { candle: [ox - 1.2, 1.25, oz - 2.36] } };
};
