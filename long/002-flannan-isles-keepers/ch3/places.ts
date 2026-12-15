// Chapter 3 places that only this chapter uses: the west shore of Lewis as chapter 2 drew it (green hills that rise out of
// the water, the Breasclete shore station: a row of white keepers' cottages with slate roofs, a little stone pier, here
// lengthened so the Hesperus can lie alongside), the cottage windows lit on Christmas night, Joseph Moore's kit bag,
// and Leith harbour (a long stone quay, tall grey warehouses, two quay cranes).
// Every builder returns a THREE.Group in world coordinates.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../../src/engine/build";
import { ctex, rep } from "../../../src/engine/paint";
import { NOINK } from "../../../src/engine/ink";
import { LEWIS_X, SHORE, LEITH, lewisH } from "./story";

const M4 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const TAU = Math.PI * 2;

// ---------------- painted textures ----------------
const lewisTurf = () => ctex("fi3Moor", 1024, 1024, (g, r) => {
  g.fillStyle = "#8aa85a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,120,90,0.28)" : "rgba(100,130,70,0.35)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 120, 20 + r() * 60, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(150,145,135,0.8)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 4 + r() * 10, 3 + r() * 6, 0, 0, TAU); g.fill(); }
});
/** a warehouse front: grey sandstone courses, rows of small dark windows, a loading door per bay */
const warehouseTex = () => ctex("fi3Ware", 512, 512, (g, r) => {
  g.fillStyle = "#9c968c"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) { g.fillStyle = `rgba(60,55,50,${0.05 + r() * 0.06})`; g.fillRect(0, y, 512, 2); }
  for (let fl = 0; fl < 4; fl++) for (let k = 0; k < 4; k++) {
    const x = 28 + k * 124, y = 36 + fl * 118;
    g.fillStyle = "#d8d2c4"; g.fillRect(x - 5, y - 5, 66, 82);
    g.fillStyle = k === 1 || k === 2 ? (fl === 3 ? "#4a3a2c" : "#3a4458") : "#3a4458"; g.fillRect(x, y, 56, 72);
    g.strokeStyle = "#d8d2c4"; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 28, y); g.lineTo(x + 28, y + 72); g.moveTo(x, y + 36); g.lineTo(x + 56, y + 36); g.stroke();
  }
});

// ---------------- Lewis ----------------
/** a keepers' cottage, front (door) toward -x (the sea), origin at the front wall centre on the ground */
const cottage = (b: Batch, x: number, y: number, z: number, w = 7) => {
  const white = lam("fi3Harl", () => ({ color: "#efe9dc" })), slate = lam("fi3Slate", () => ({ color: "#4a4e58" }));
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
  b.add(boxGeo(V(x + D / 2 - 0.4, y + H + 1.2, z + w / 2 - 0.9), V(x + D / 2 + 0.4, y + H + 2.8, z + w / 2 - 0.2)), white); // chimney
  b.add(boxGeo(V(x - 0.08, y, z - 0.5), V(x + 0.02, y + 2.1, z + 0.5)), door);
  b.add(boxGeo(V(x - 0.1, y + 2.1, z - 0.6), V(x + 0.02, y + 2.25, z + 0.6)), trim);
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(x - 0.1, y + 1.0, z + s * 2.0 - 0.55), V(x + 0.02, y + 2.2, z + s * 2.0 + 0.55)), trim);
    b.add(boxGeo(V(x - 0.12, y + 1.1, z + s * 2.0 - 0.45), V(x + 0.02, y + 2.1, z + s * 2.0 + 0.45)), win);
  }
};
/** the cottages' centres along z (door at x = SHORE + 4, facing the sea) */
export const COTTAGES = [-13, 0, 13].map((dz) => SHORE[2] + dz);
/** Lewis: the moor rising east of the waterline, stone dykes, the Breasclete cottages, the stone pier (lengthened) */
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
    const z = -300 + k * 9 + 5 * Math.sin(k * 3.1), x = 2578 - 6 * Math.sin(z * 0.011 + 0.7) + 2 * Math.sin(k * 1.7), s = 0.6 + 0.9 * Math.abs(Math.sin(k * 2.3));
    const r = new THREE.DodecahedronGeometry(s, 0); r.scale(1.4, 0.7, 1.1);
    b.add(r, rock, M4(x, lewisH(x, z) + 0.1, z));
  }
  const [sx, , sz] = SHORE;
  for (const cz of COTTAGES) { const cx = sx + 4; cottage(b, cx, lewisH(cx, cz), cz); }
  // the stone pier, running out from the shore below the cottages, long enough for the Hesperus to lie alongside
  const pierX = sx - 22, pier = lam("fi3Pier", () => ({ color: "#9a958c" }));
  b.add(boxGeo(V(pierX - 72, -1, sz - 30), V(pierX + 8, 0.9, sz - 26.5), 2), pier);
  for (let k = 0; k < 6; k++) { const x = pierX - 66 + k * 11; b.add(new THREE.CylinderGeometry(0.22, 0.26, 0.7, 8), lam("fi3Bollard", () => ({ color: "#2e2a30" })), M4(x, 1.25, sz - 29.4)); }
  const dyke = lam("fi3Dyke", () => ({ color: "#86827a" }));
  for (let k = 0; k < 40; k++) { const x = sx + 12 + k * 3, z = sz - 40; b.add(boxGeo(V(x, lewisH(x, z) - 0.3, z - 0.3), V(x + 3.05, lewisH(x, z) + 0.9, z + 0.3)), dyke); }
  for (let k = 0; k < 30; k++) { const x = sx + 70 + k * 3, z = sz - 280 - k * 1.2; b.add(boxGeo(V(x, lewisH(x, z) - 0.3, z - 0.3), V(x + 3.05, lewisH(x, z) + 0.9, z + 0.3)), dyke); }
  b.build(g);
  return g;
};
/** Christmas night: warm light in the cottage windows (unlit, NOINK; shown only in the night shot) */
export const buildWindowGlow = (): THREE.Group => {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.08, 0.55) });
  const cx = SHORE[0] + 4;
  for (const cz of COTTAGES) for (const s of [-1, 1]) {
    const y = lewisH(cx, cz), p = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.96), m);
    p.position.set(cx - 0.14, y + 1.6, cz + s * 2.0); p.rotation.y = -Math.PI / 2; p.layers.set(NOINK); g.add(p);
  }
  return g;
};
/** Joseph Moore's kit bag, open at the top (a canvas holdall), origin at its base */
export const kitBag = (): THREE.Group => {
  const g = new THREE.Group(), canvas = lam("fi3Bag", () => ({ color: "#8a6a44" })), strap = lam("fi3Strap", () => ({ color: "#3a2a20" }));
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.55, 14, 1, true), canvas); body.position.y = 0.275; body.castShadow = true; g.add(body);
  const base = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), canvas); base.rotation.x = -Math.PI / 2; base.position.y = 0.01; g.add(base);
  const shirt = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 6, 0, TAU, 0, Math.PI / 2), lam("fi3BagIn", () => ({ color: "#e8e2d2" }))); shirt.position.y = 0.48; shirt.scale.y = 0.5; g.add(shirt);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.025, 6, 16), strap); band.rotation.x = Math.PI / 2; band.position.y = 0.52; g.add(band);
  return g;
};

// ---------------- Leith ----------------
/** Leith harbour: the quay face along x at LEITH z (water to +z), a quay 30 m deep, a row of four-storey warehouses
 *  behind it, two iron quay cranes, bollards; the Archtor lies alongside */
export const buildLeith = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const [lx, , lz] = LEITH;
  const quay = lam("fi3Quay", () => ({ color: "#a39d92" })), edge = lam("fi3QuayEdge", () => ({ color: "#7d776e" }));
  b.add(boxGeo(V(lx - 260, -2, lz - 60), V(lx + 260, 2.2, lz), 4), quay);
  b.add(boxGeo(V(lx - 260, 2.2, lz - 0.6), V(lx + 260, 2.5, lz)), edge);
  const ware = lam("fi3WareM", () => ({ map: rep(warehouseTex(), 1, 1) })), roofM = lam("fi3WRoof", () => ({ color: "#4a4e58" }));
  for (let k = 0; k < 9; k++) {
    const x0 = lx - 200 + k * 44, h = 15 + (k % 3) * 2.5;
    const box = new THREE.BoxGeometry(40, h, 18);
    const uv = box.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i));
    b.add(box, ware, M4(x0 + 20, 2.2 + h / 2, lz - 42));
    const rf = new THREE.CylinderGeometry(0.01, 13, 4, 4, 1); rf.rotateY(Math.PI / 4); rf.scale(2.2, 1, 1.0);
    b.add(rf, roofM, M4(x0 + 20, 2.2 + h + 2, lz - 42));
  }
  const iron = lam("fi3Iron", () => ({ color: "#3a3d46" }));
  for (const cx of [lx - 70, lx + 60]) {
    b.add(boxGeo(V(cx - 2, 2.2, lz - 8), V(cx + 2, 4, lz - 3)), iron);
    b.add(new THREE.CylinderGeometry(0.45, 0.6, 12, 8), iron, M4(cx, 10, lz - 5.5));
    const jib = new THREE.CylinderGeometry(0.25, 0.25, 16, 6); jib.rotateX(-1.0);
    b.add(jib, iron, M4(cx, 19, lz + 1.5));
  }
  for (let k = 0; k < 12; k++) b.add(new THREE.CylinderGeometry(0.25, 0.3, 0.8, 8), iron, M4(lx - 120 + k * 22, 2.6, lz - 1.4));
  b.build(g);
  return g;
};
