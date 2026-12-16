// Chapter 3 places that only this chapter uses: the west shore of Lewis (green hills rising from the water, the
// Breasclete shore station: a row of white keepers' cottages with slate roofs, and a stone pier long enough for the
// Hesperus to lie alongside), the port of Leith (a stone quay with brick warehouses and a crane, where the Archtor
// docks), and two small props (Moore's bag on a bench, a ship's deck lantern).
// Every builder returns a THREE.Group in world coordinates (or its own local frame where said).
import * as THREE from "three";
import { Batch, V, lam, boxGeo, house } from "../../../src/engine/build";
import { ctex, rep, stoneHD } from "../../../src/engine/paint";
import { LEWIS_X, SHORE, PIER, LEITH, lewisH } from "./story";

const M4 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const TAU = Math.PI * 2;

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
  const pier = lam("fi3Pier", () => ({ color: "#9a958c" }));
  b.add(boxGeo(V(PIER.x0, -1, PIER.z0), V(PIER.x1, PIER.top, PIER.z1), 2), pier);
  for (let x = PIER.x0 + 3; x < PIER.x1 - 8; x += 9) b.add(new THREE.CylinderGeometry(0.22, 0.26, 0.6, 8), lam("fi3Bollard", () => ({ color: "#2e2f36" })), M4(x, PIER.top + 0.3, PIER.z0 + 0.5)); // bollards
  // dry-stone dykes up the hill
  const dyke = lam("fi3Dyke", () => ({ color: "#86827a" }));
  for (let k = 0; k < 40; k++) { const x = sx + 12 + k * 3, z = sz - 40; b.add(boxGeo(V(x, lewisH(x, z) - 0.3, z - 0.3), V(x + 3.05, lewisH(x, z) + 0.9, z + 0.3)), dyke); }
  for (let k = 0; k < 30; k++) { const x = sx + 70 + k * 3, z = sz - 280 - k * 1.2; b.add(boxGeo(V(x, lewisH(x, z) - 0.3, z - 0.3), V(x + 3.05, lewisH(x, z) + 0.9, z + 0.3)), dyke); }
  b.build(g);
  return g;
};

// ---------------- Leith ----------------
/** the port of Leith: a stone quay along x whose edge is at z = LEITH z (the dock water south of it), the town ground
 *  behind it, a row of brick and stone warehouses facing the water, a dockside crane, bollards and a few casks */
export const buildLeith = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const [lx, , lz] = LEITH, Q = 2.6; // quay top above the water
  const quay = lam("fi3Quay", () => ({ map: rep(stoneHD("fi3QuayStone", ["#a59f94", "#9a948a", "#b0aa9f", "#8f8a81"], "#6f6a62"), 6, 1) }));
  b.add(boxGeo(V(lx - 260, -2, lz - 24), V(lx + 260, Q, lz), 4), quay);                          // the quay wall and apron
  b.add(boxGeo(V(lx - 600, -2, lz - 700), V(lx + 600, Q - 0.02, lz - 24)), lam("fi3Town", () => ({ color: "#8d8577" }))); // town ground
  b.add(boxGeo(V(lx - 260, Q, lz - 0.6), V(lx + 260, Q + 0.25, lz)), lam("fi3Kerb", () => ({ color: "#d8d2c4" })));       // the white kerb
  for (let x = -120; x <= 120; x += 16) b.add(new THREE.CylinderGeometry(0.3, 0.36, 0.8, 10), lam("fi3Bollard", () => ({ color: "#2e2f36" })), M4(lx + x, Q + 0.4, lz - 1.4));
  // warehouses facing the water (front = +z), 3-4 storeys, gabled
  const xs = [-110, -84, -58, -32, -6, 20, 46, 72, 98, 124];
  xs.forEach((x, k) => house(b, lx + x, lz - 38 - (k % 3), 0, 22 + (k % 2) * 3, 18, 11 + (k % 3) * 2.5, 2 + k, Q));
  // a second row and a church spire behind, for depth
  [-150, -100, -40, 30, 90, 150].forEach((x, k) => house(b, lx + x, lz - 80 - (k % 2) * 6, 0, 26, 16, 14 + (k % 2) * 3, 5 + k, Q));
  b.add(boxGeo(V(lx + 58, Q, lz - 130), V(lx + 66, Q + 26, lz - 122)), lam("fi3Kirk", () => ({ color: "#a39a8a" })));
  b.add(new THREE.ConeGeometry(5.6, 18, 4), lam("fi3Spire", () => ({ color: "#5d6370" })), new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(lx + 62, Q + 35, lz - 126));
  // casks and crates on the apron
  const cask = lam("fi3Cask", () => ({ color: "#7a5434" }));
  for (let k = 0; k < 9; k++) b.add(new THREE.CylinderGeometry(0.42, 0.42, 1.1, 12), cask, M4(lx - 32 + (k % 3) * 1.0 + Math.floor(k / 3) * 0.2, Q + 0.55 + (k >= 6 ? 1.1 : 0), lz - 9 - Math.floor(k / 3) * 0.95));
  b.build(g);
  // the dockside crane: a pedestal, a cab and a jib reaching over the water
  const iron = lam("fi3Iron", () => ({ color: "#2f3340" })), cab = lam("fi3Cab", () => ({ color: "#6b3b2e" }));
  const crane = new THREE.Group(); crane.position.set(lx - 46, Q, lz - 4);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 6, 10), iron); ped.position.y = 3; crane.add(ped);
  const c = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3, 3), cab); c.position.y = 7.5; crane.add(c);
  const jib = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 18), iron); jib.position.set(0, 11.5, 7.5); jib.rotation.x = -0.5; crane.add(jib);
  const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 9, 4), iron); hook.position.set(0, 11, 15.4); crane.add(hook);
  crane.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  g.add(crane);
  return g;
};

// ---------------- props ----------------
/** a keeper's leather bag, open on top, origin at its base centre (long side along local x) */
export const bag = (): THREE.Group => {
  const g = new THREE.Group(), leather = lam("fi3Bag", () => ({ color: "#6a3f24" })), dark = lam("fi3BagD", () => ({ color: "#3a2416" }));
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.3), leather); body.position.y = 0.17; g.add(body);
  for (const z of [-0.15, 0.15]) { const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 6), dark); lip.rotation.z = Math.PI / 2; lip.position.set(0, 0.35, z); g.add(lip); }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 6, 12, Math.PI), dark); handle.position.set(0, 0.36, 0.17); g.add(handle);
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.2), lam("fi3Fold", () => ({ color: "#d9d2c0" }))); shirt.position.set(0.05, 0.34, 0); g.add(shirt);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return g;
};
/** a plank bench against a cottage wall, 1.6 m long along local z, top 0.5 m; origin at its base centre */
export const bench = (): THREE.Group => {
  const g = new THREE.Group(), wood = lam("fi3Bench", () => ({ color: "#7a5434" }));
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 1.6), wood); top.position.y = 0.5; g.add(top);
  for (const z of [-0.65, 0.65]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.08), wood); l.position.set(0, 0.24, z); g.add(l); }
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return g;
};
