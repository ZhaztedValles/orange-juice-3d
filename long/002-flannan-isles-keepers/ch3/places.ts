// Chapter 3 places that only this chapter uses: the west shore of Lewis (green moor rising from the water, the
// Breasclete shore station: a row of white keepers' cottages with slate roofs, and the little stone pier where the
// Hesperus waits out the weather), the smaller Flannan Isles around Eilean Mor (steep green-topped rocks), and Joseph
// Moore's kit bag. Every builder returns a THREE.Group in world coordinates (or its own local frame where said).
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../../src/engine/build";
import { ctex, rep } from "../../../src/engine/paint";
import { LEWIS_X, SHORE, ISLETS, lewisH } from "./story";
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

// ---------------- props ----------------
/** Joseph Moore's kit bag: a canvas sailor's bag tied at the top, 0.9 m tall, origin at its base */
export const kitBag = (): THREE.Group => {
  const g = new THREE.Group(), canvas = lam("fi3Bag", () => ({ color: "#c9b98e" })), cord = lam("fi3Cord", () => ({ color: "#5a4030" }));
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.8, 12), canvas); m.position.y = 0.4; m.castShadow = true; g.add(m);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.18, 12), canvas); top.position.y = 0.89; top.castShadow = true; g.add(top);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 12), cord); tie.rotation.x = Math.PI / 2; tie.position.y = 0.84; g.add(tie);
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
