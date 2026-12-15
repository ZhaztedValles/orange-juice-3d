// Chapter 3 places that only this chapter uses: the west shore of Lewis (green moor rising from the water, the
// Breasclete shore station: a row of white keepers' cottages with slate roofs, and a long stone pier where the Hesperus
// lies), Moore's room in his cottage (a table with his bag, a chair, a window, a wall calendar for December 1900, a
// candle), the Archtor's chart room (wood panels, a porthole, the chart table with the ship's log, an oil lamp) and the
// quay at Leith (warehouses, a crane, bollards). Every builder returns a THREE.Group in world coordinates.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../../src/engine/build";
import { ctex, rep, planksHD } from "../../../src/engine/paint";
import { NOINK } from "../../../src/engine/ink";
import { COT, CHART, LEWIS_X, SHORE, LEITH, QUAY_Y, PIER, PIER_Y, lewisH } from "./story";

const M4 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const TAU = Math.PI * 2;

// ---------------- painted textures ----------------
const lewisTurf = () => ctex("fi3Moor", 1024, 1024, (g, r) => {
  g.fillStyle = "#8aa85a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,120,90,0.28)" : "rgba(100,130,70,0.35)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 120, 20 + r() * 60, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(150,145,135,0.8)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 4 + r() * 10, 3 + r() * 6, 0, 0, TAU); g.fill(); }
});
const harlTex = () => ctex("fi3Harl", 512, 512, (g, r) => {
  g.fillStyle = "#ece5d6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? "rgba(190,180,160,0.18)" : "rgba(255,255,250,0.25)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 14, 2 + r() * 8, 0, 0, TAU); g.fill(); }
});
const panelTex = () => ctex("fi3Panel", 512, 512, (g) => {
  g.fillStyle = "#7a5134"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(40,24,14,0.55)"; g.lineWidth = 6;
  for (let x = 0; x < 512; x += 128) { g.beginPath(); g.moveTo(x + 3, 0); g.lineTo(x + 3, 512); g.stroke(); }
  g.strokeStyle = "rgba(230,190,140,0.18)"; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 128) g.strokeRect(x + 20, 30, 88, 200), g.strokeRect(x + 20, 280, 88, 200);
});
const warehouseTex = () => ctex("fi3Ware", 512, 512, (g, r) => {
  g.fillStyle = "#b9a58a"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 512; x += 64) {
    g.fillStyle = `rgba(${150 + r() * 40},${130 + r() * 30},${100 + r() * 30},0.45)`; g.fillRect(x + 2, y + 2, 60, 28);
  }
});
/** the wall calendar: "DECEMBER 1900" and the big day number */
export const calTex = (day: number) => ctex(`fi3Cal${day}`, 256, 320, (g) => {
  g.fillStyle = "#f3eee2"; g.fillRect(0, 0, 256, 320);
  g.fillStyle = "#8c2f2f"; g.fillRect(0, 0, 256, 70);
  g.fillStyle = "#f3eee2"; g.font = "bold 30px serif"; g.textAlign = "center"; g.fillText("DECEMBER", 128, 34); g.font = "bold 24px serif"; g.fillText("1900", 128, 62);
  g.fillStyle = "#2a2420"; g.font = "bold 170px serif"; g.fillText(String(day), 128, 260);
  g.strokeStyle = "#2a2420"; g.lineWidth = 6; g.strokeRect(3, 3, 250, 314);
});

// ---------------- Lewis ----------------
/** a keepers' cottage, front (door) toward -x (the sea), origin at the front wall centre on the ground */
const cottage = (b: Batch, x: number, y: number, z: number, w = 7) => {
  const white = lam("fi3HarlM", () => ({ color: "#efe9dc" })), slate = lam("fi3Slate", () => ({ color: "#4a4e58" }));
  const door = lam("fi3CDoor", () => ({ color: "#2f4f7a" })), win = lam("fi3CWin", () => ({ color: "#5d6f96" })), trim = lam("fi3CTrim", () => ({ color: "#d8d2c4" }));
  const D = 5, H = 3.2;
  b.add(boxGeo(V(x, y - 1, z - w / 2), V(x + D, y + H, z + w / 2), 3), white);
  const roof = new THREE.BufferGeometry();
  const p = [x - 0.3, y + H, z - w / 2 - 0.3, x + D / 2, y + H + 2.0, z - w / 2 - 0.3, x + D / 2, y + H + 2.0, z + w / 2 + 0.3, x - 0.3, y + H, z + w / 2 + 0.3,
    x + D + 0.3, y + H, z - w / 2 - 0.3, x + D / 2, y + H + 2.0, z - w / 2 - 0.3, x + D / 2, y + H + 2.0, z + w / 2 + 0.3, x + D + 0.3, y + H, z + w / 2 + 0.3];
  roof.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  roof.setIndex([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7]); roof.computeVertexNormals();
  b.add(roof, slate);
  const gab = new THREE.BufferGeometry();
  gab.setAttribute("position", new THREE.Float32BufferAttribute([x, y + H, z - w / 2, x + D, y + H, z - w / 2, x + D / 2, y + H + 2.0, z - w / 2, x, y + H, z + w / 2, x + D / 2, y + H + 2.0, z + w / 2, x + D, y + H, z + w / 2], 3));
  gab.setIndex([0, 2, 1, 3, 5, 4]); gab.computeVertexNormals();
  b.add(gab, white);
  b.add(boxGeo(V(x + D / 2 - 0.4, y + H + 1.2, z + w / 2 - 0.9), V(x + D / 2 + 0.4, y + H + 2.8, z + w / 2 - 0.2)), white);
  b.add(boxGeo(V(x - 0.08, y, z - 0.5), V(x + 0.02, y + 2.1, z + 0.5)), door);
  b.add(boxGeo(V(x - 0.1, y + 2.1, z - 0.6), V(x + 0.02, y + 2.25, z + 0.6)), trim);
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(x - 0.1, y + 1.0, z + s * 2.0 - 0.55), V(x + 0.02, y + 2.2, z + s * 2.0 + 0.55)), trim);
    b.add(boxGeo(V(x - 0.12, y + 1.1, z + s * 2.0 - 0.45), V(x + 0.02, y + 2.1, z + s * 2.0 + 0.45)), win);
  }
};
/** Lewis: the moor rising east of the waterline, the Breasclete cottages, the long stone pier, dry-stone dykes */
export const buildLewis = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const X0 = LEWIS_X - 60, X1 = LEWIS_X + 900, Z0 = -1400, Z1 = 1400, NX = 96, NZ = 140;
  const geo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, NX, NZ); geo.rotateX(-Math.PI / 2); geo.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, lewisH(x, z)); uv.setXY(i, x / 30, z / 30); }
  geo.computeVertexNormals();
  const moor = new THREE.Mesh(geo, lam("fi3MoorM", () => ({ map: rep(lewisTurf(), 1, 1) }))); moor.receiveShadow = true; g.add(moor);
  const rock = lam("fi3Rock", () => ({ color: "#8d8a86" }));
  for (let k = 0; k < 70; k++) {
    const z = -300 + k * 9 + 5 * Math.sin(k * 3.1);
    if (z > PIER.z0 - 3 && z < PIER.z1 + 3) continue; // keep the pier root clear
    const x = 2578 - 6 * Math.sin(z * 0.011 + 0.7) + 2 * Math.sin(k * 1.7), s = 0.6 + 0.9 * Math.abs(Math.sin(k * 2.3));
    const r = new THREE.DodecahedronGeometry(s, 0); r.scale(1.4, 0.7, 1.1);
    b.add(r, rock, M4(x, lewisH(x, z) + 0.1, z));
  }
  const [sx, , sz] = SHORE;
  for (const dz of [0, 13, 26]) { const cz = sz + dz - 13, cx = sx + 4; cottage(b, cx, lewisH(cx, cz), cz); }
  // the pier: a long stone causeway out into the sea, with bollards along its south edge
  const stone = lam("fi3Pier", () => ({ color: "#9a958c" })), iron = lam("fi3Bollard", () => ({ color: "#2b2c33" }));
  b.add(boxGeo(V(PIER.x0, -2, PIER.z0), V(PIER.x1, PIER_Y, PIER.z1), 2), stone);
  for (let x = PIER.x0 + 3; x < PIER.x1 - 10; x += 9) b.add(new THREE.CylinderGeometry(0.22, 0.28, 0.6, 10), iron, M4(x, PIER_Y + 0.3, PIER.z0 + 0.4));
  const dyke = lam("fi3Dyke", () => ({ color: "#86827a" }));
  for (let k = 0; k < 40; k++) { const x = sx + 12 + k * 3, z = sz - 40; b.add(boxGeo(V(x, lewisH(x, z) - 0.3, z - 0.3), V(x + 3.05, lewisH(x, z) + 0.9, z + 0.3)), dyke); }
  for (let k = 0; k < 30; k++) { const x = sx + 70 + k * 3, z = sz - 280 - k * 1.2; b.add(boxGeo(V(x, lewisH(x, z) - 0.3, z - 0.3), V(x + 3.05, lewisH(x, z) + 0.9, z + 0.3)), dyke); }
  b.build(g);
  return g;
};

// ---------------- Moore's room at Breasclete ----------------
export type Cottage = { group: THREE.Group; calendar: THREE.Mesh; candle: THREE.Mesh; bag: THREE.Group };
/** room 7 x 5.4 m at COT, open toward +z: back wall z = -2.7 with the window (right) and the calendar (left), the
 *  table at the centre (top 0.78, x -0.9..0.9, z -0.5..0.5) with Moore's bag, a chair behind it, a box bed at the right */
export const buildCottage = (): Cottage => {
  const g = new THREE.Group(), b = new Batch();
  const [ox, , oz] = COT;
  const floor = lam("fi3Floor", () => ({ map: rep(planksHD(), 2, 2) })), wall = lam("fi3WallM", () => ({ map: rep(harlTex(), 2, 1) }));
  const wood = lam("fi3Wood", () => ({ color: "#7a5434" })), dark = lam("fi3Dark", () => ({ color: "#4a3020" }));
  b.add(boxGeo(V(ox - 3.5, -0.1, oz - 2.7), V(ox + 3.5, 0, oz + 4)), floor);
  b.add(boxGeo(V(ox - 3.5, 0, oz - 2.9), V(ox + 3.5, 2.9, oz - 2.7)), wall);
  b.add(boxGeo(V(ox - 3.7, 0, oz - 2.9), V(ox - 3.5, 2.9, oz + 2.4)), wall);
  b.add(boxGeo(V(ox + 3.5, 0, oz - 2.9), V(ox + 3.7, 2.9, oz + 2.4)), wall);
  b.add(boxGeo(V(ox - 3.7, 2.9, oz - 2.9), V(ox + 3.7, 3.05, oz + 2.4)), lam("fi3Ceil", () => ({ color: "#5a4030" })));
  // the window (back wall, right of centre): sash, panes of grey sky, sill
  b.add(boxGeo(V(ox + 0.6, 0.95, oz - 2.72), V(ox + 2.0, 2.25, oz - 2.66)), lam("fi3Sash", () => ({ color: "#f4f0e6" })));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.72, 0.78, 0.86) }));
  pane.position.set(ox + 1.3, 1.6, oz - 2.65); pane.layers.set(NOINK); g.add(pane);
  b.add(boxGeo(V(ox + 1.27, 1.0, oz - 2.65), V(ox + 1.33, 2.2, oz - 2.62)), lam("fi3Sash", () => ({ color: "#f4f0e6" })));
  b.add(boxGeo(V(ox + 0.62, 1.57, oz - 2.65), V(ox + 1.98, 1.63, oz - 2.62)), lam("fi3Sash", () => ({ color: "#f4f0e6" })));
  b.add(boxGeo(V(ox + 0.5, 0.9, oz - 2.7), V(ox + 2.1, 0.97, oz - 2.5)), wood);
  // the table, the chair behind it
  b.add(boxGeo(V(ox - 0.9, 0.72, oz - 0.5), V(ox + 0.9, 0.78, oz + 0.5)), wood);
  for (const [x, z] of [[-0.82, -0.42], [0.82, -0.42], [-0.82, 0.42], [0.82, 0.42]]) b.add(boxGeo(V(ox + x - 0.04, 0, oz + z - 0.04), V(ox + x + 0.04, 0.72, oz + z + 0.04)), dark);
  b.add(boxGeo(V(ox - 0.25, 0.42, oz - 1.25), V(ox + 0.25, 0.47, oz - 0.8)), wood);
  b.add(boxGeo(V(ox - 0.25, 0.47, oz - 1.3), V(ox + 0.25, 1.05, oz - 1.25)), wood);
  for (const [x, z] of [[-0.22, -1.22], [0.22, -1.22], [-0.22, -0.83], [0.22, -0.83]]) b.add(boxGeo(V(ox + x - 0.03, 0, oz + z - 0.03), V(ox + x + 0.03, 0.42, oz + z + 0.03)), dark);
  // the box bed against the right wall, a red check blanket
  b.add(boxGeo(V(ox + 2.0, 0, oz - 2.6), V(ox + 3.5, 0.55, oz - 0.6)), dark);
  b.add(boxGeo(V(ox + 2.05, 0.55, oz - 2.55), V(ox + 3.45, 0.7, oz - 0.65)), lam("fi3Blanket", () => ({ color: "#a83a34" })));
  // a shelf with plates on the left wall
  b.add(boxGeo(V(ox - 3.5, 1.5, oz - 0.6), V(ox - 3.2, 1.55, oz + 0.9)), wood);
  for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 14), lam("fi3Plate", () => ({ color: "#e9eef4" })), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(ox - 3.3, 1.69, oz - 0.4 + k * 0.38));
  // a folded shirt beside it
  b.add(boxGeo(V(ox - 0.7, 0.78, oz - 0.25), V(ox - 0.3, 0.84, oz + 0.15)), lam("fi3Shirt", () => ({ color: "#efe9dc" })));
  b.build(g);
  // Moore's bag: a brown leather holdall with a handle (a group, origin at its base centre: on the table, then on the floor)
  const bag = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.28), lam("fi3Bag", () => ({ color: "#8a5030" }))); body.position.y = 0.14; body.castShadow = true; bag.add(body);
  const hnd = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 12, Math.PI), lam("fi3BagH", () => ({ color: "#3a2214" }))); hnd.position.y = 0.28; bag.add(hnd);
  g.add(bag);
  // the calendar on the back wall, left
  const calendar = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.75), new THREE.MeshLambertMaterial({ map: calTex(20) }));
  calendar.position.set(ox - 2.1, 1.65, oz - 2.68); calendar.castShadow = false; g.add(calendar);
  const nail = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), dark); nail.position.set(ox - 2.1, 2.05, oz - 2.67); g.add(nail);
  // the candle (lit at Christmas) in a brass holder on the table
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.03, 12), lam("fi3Brass", () => ({ color: "#d9b04a" })));
  holder.position.set(ox - 0.45, 0.795, oz + 0.25); g.add(holder);
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 10), lam("fi3Wax", () => ({ color: "#f4ecd8" })));
  wax.position.set(ox - 0.45, 0.91, oz + 0.25); g.add(wax);
  const candle = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.2, 0.6) }));
  candle.scale.set(1, 1.8, 1); candle.position.set(ox - 0.45, 1.04, oz + 0.25); candle.layers.set(NOINK); candle.visible = false; g.add(candle);
  return { group: g, calendar, candle, bag };
};

// ---------------- the Archtor's chart room ----------------
/** room 5 x 4 m at CHART, open toward +z: panelled walls, a porthole in the back wall, the chart table (top 0.95,
 *  x -0.8..0.8, z -0.4..0.4) with the open log, an oil lamp hanging at its left end */
export const buildChart = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const [ox, , oz] = CHART;
  const panel = lam("fi3PanelM", () => ({ map: rep(panelTex(), 2, 1) })), floor = lam("fi3CFloor", () => ({ map: rep(planksHD(), 2, 2) }));
  const dark = lam("fi3Dark", () => ({ color: "#4a3020" })), brass = lam("fi3Brass", () => ({ color: "#d9b04a" }));
  b.add(boxGeo(V(ox - 2.5, -0.1, oz - 2), V(ox + 2.5, 0, oz + 4)), floor);
  b.add(boxGeo(V(ox - 2.5, 0, oz - 2.2), V(ox + 2.5, 2.4, oz - 2)), panel);
  b.add(boxGeo(V(ox - 2.7, 0, oz - 2.2), V(ox - 2.5, 2.4, oz + 2)), panel);
  b.add(boxGeo(V(ox + 2.5, 0, oz - 2.2), V(ox + 2.7, 2.4, oz + 2)), panel);
  b.add(boxGeo(V(ox - 2.7, 2.4, oz - 2.2), V(ox + 2.7, 2.55, oz + 2)), dark);
  // the porthole: a brass ring round a dark night pane
  b.add(new THREE.TorusGeometry(0.3, 0.05, 8, 24), brass, M4(ox + 1.2, 1.6, oz - 1.97));
  const night = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.12, 0.16, 0.32) }));
  night.position.set(ox + 1.2, 1.6, oz - 1.98); night.layers.set(NOINK); g.add(night);
  // the chart table with a chart and the open log
  b.add(boxGeo(V(ox - 0.8, 0, oz - 0.4), V(ox + 0.8, 0.95, oz + 0.4)), dark);
  b.add(boxGeo(V(ox - 0.75, 0.95, oz - 0.36), V(ox + 0.55, 0.96, oz + 0.36)), lam("fi3Chart", () => ({ color: "#e8dcbc" })));
  b.add(boxGeo(V(ox + 0.05, 0.96, oz - 0.05), V(ox + 0.65, 0.99, oz + 0.35)), lam("fi3Log", () => ({ color: "#f6f1e4" })));
  b.add(boxGeo(V(ox + 0.33, 0.96, oz - 0.06), V(ox + 0.37, 1.0, oz + 0.36)), lam("fi3LogSp", () => ({ color: "#5a2a22" })));
  // the hanging oil lamp
  b.add(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 4), dark, M4(ox - 1.1, 2.15, oz - 0.1));
  b.add(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 12), brass, M4(ox - 1.1, 1.86, oz - 0.1));
  b.add(new THREE.CylinderGeometry(0.06, 0.1, 0.18, 12), brass, M4(ox - 1.1, 1.66, oz - 0.1));
  b.build(g);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.2, 0.6) }));
  flame.scale.set(1, 1.6, 1); flame.position.set(ox - 1.1, 1.78, oz - 0.1); flame.layers.set(NOINK); g.add(flame);
  return g;
};

// ---------------- Leith ----------------
/** the quay at Leith: a stone quay (top QUAY_Y) north of z = LEITH z, a row of warehouses behind it, a crane, bollards */
export const buildLeith = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const [lx, , lz] = LEITH;
  const stone = lam("fi3Quay", () => ({ color: "#8f8a82" })), ware = lam("fi3WareM", () => ({ map: rep(warehouseTex(), 2, 1) }));
  const roof = lam("fi3WRoof", () => ({ color: "#4a4e58" })), door = lam("fi3WDoor", () => ({ color: "#3a2a20" })), iron = lam("fi3Bollard", () => ({ color: "#2b2c33" }));
  b.add(boxGeo(V(lx - 400, -2, lz - 300), V(lx + 400, QUAY_Y, lz), 3), stone);
  for (let k = 0; k < 9; k++) {
    const x0 = lx - 190 + k * 38, w = 32 + (k % 3) * 2, d = 22, h = 11 + (k % 2) * 4, z1 = lz - 18;
    b.add(boxGeo(V(x0, QUAY_Y, z1 - d), V(x0 + w, QUAY_Y + h, z1), 4), ware);
    const r = new THREE.BufferGeometry(), y = QUAY_Y + h, zc = z1 - d / 2;
    r.setAttribute("position", new THREE.Float32BufferAttribute([x0 - 0.5, y, z1 + 0.5, x0 + w + 0.5, y, z1 + 0.5, x0 + w + 0.5, y + 5, zc, x0 - 0.5, y + 5, zc,
      x0 - 0.5, y, z1 - d - 0.5, x0 + w + 0.5, y, z1 - d - 0.5, x0 + w + 0.5, y + 5, zc, x0 - 0.5, y + 5, zc], 3));
    r.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]); r.computeVertexNormals();
    b.add(r, roof);
    const gb = new THREE.BufferGeometry();
    gb.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x0, y, z1 - d, x0, y + 5, zc, x0 + w, y, z1, x0 + w, y + 5, zc, x0 + w, y, z1 - d], 3));
    gb.setIndex([0, 2, 1, 3, 5, 4]); gb.computeVertexNormals();
    b.add(gb, ware);
    for (let j = 0; j < 3; j++) b.add(boxGeo(V(x0 + 5 + j * 10, QUAY_Y, z1 - 0.02), V(x0 + 9 + j * 10, QUAY_Y + 5, z1 + 0.08)), door);
  }
  for (let x = lx - 150; x < lx + 150; x += 14) b.add(new THREE.CylinderGeometry(0.3, 0.38, 0.8, 10), iron, M4(x, QUAY_Y + 0.4, lz - 1.2));
  // a dockside crane: a post and a raked jib
  const crane = lam("fi3Crane", () => ({ color: "#5a3a2a" }));
  b.add(boxGeo(V(lx + 60, QUAY_Y, lz - 6), V(lx + 62, QUAY_Y + 9, lz - 4)), crane);
  const jib = new THREE.BoxGeometry(1, 1, 16); jib.translate(0, 0, 7.5);
  b.add(jib, crane, new THREE.Matrix4().makeRotationX(-0.55).setPosition(lx + 61, QUAY_Y + 9, lz - 5));
  // crates and barrels on the quay
  const crateM = lam("fi3Crate", () => ({ color: "#a8784a" })), barrel = lam("fi3Barrel", () => ({ color: "#7a5434" }));
  for (const [x, z, h] of [[-12, -6, 0], [-10.8, -6.3, 0], [-11.4, -6.1, 1.1], [24, -8, 0], [25.2, -7.6, 0]] as const) b.add(boxGeo(V(lx + x, QUAY_Y + h, lz + z), V(lx + x + 1.1, QUAY_Y + h + 1.1, lz + z + 1.1)), crateM);
  for (const [x, z] of [[-4, -5], [-3, -5.6], [-3.6, -4.4], [30, -6]] as const) b.add(new THREE.CylinderGeometry(0.4, 0.4, 1.1, 12), barrel, M4(lx + x, QUAY_Y + 0.55, lz + z));
  b.build(g);
  return g;
};
