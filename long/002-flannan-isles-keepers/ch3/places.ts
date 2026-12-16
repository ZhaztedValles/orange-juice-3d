// Chapter 3 places that only this chapter uses: the west shore of Lewis seen from the sea (green moor rising from the
// water, the Breasclete shore-station cottages, a little stone pier), the smaller Flannan Isles around Eilean Mor, and
// the inside of Joseph Moore's cottage at Breasclete (his bed and bag, the table with a candle and a sprig of holly,
// the wall calendar of December 1900, a window onto the gale). Every builder returns a THREE.Group in world coordinates.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../../src/engine/build";
import { ctex, rep, planksHD } from "../../../src/engine/paint";
import { NOINK } from "../../../src/engine/ink";
import { COTTAGE, LEWIS_X, SHORE, ISLETS, lewisH } from "./story";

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

// ---------------- Moore's cottage room at Breasclete ----------------
/** a page of the wall calendar: DECEMBER 1900 and the day in big figures */
const calTex = (day: number) => ctex(`fi3Cal${day}`, 256, 320, (g) => {
  g.fillStyle = "#f3eddc"; g.fillRect(0, 0, 256, 320);
  g.fillStyle = "#9a2f2a"; g.fillRect(0, 0, 256, 70);
  g.fillStyle = "#f6efe0"; g.font = "bold 34px serif"; g.textAlign = "center"; g.fillText("DECEMBER", 128, 36); g.font = "bold 24px serif"; g.fillText("1900", 128, 62);
  g.fillStyle = "#24242a"; g.font = "bold 150px serif"; g.fillText(String(day), 128, 230);
  g.fillStyle = "#5a5048"; g.font = "italic 26px serif"; g.fillText(["Thursday", "Friday", "Saturday"][day - 20] ?? "", 128, 290);
});
/** the storm outside the window: grey sky over a grey sea with white crests */
const stormTex = () => ctex("fi3Storm", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#7f8a99"); gr.addColorStop(0.55, "#9aa4b0"); gr.addColorStop(0.56, "#4d5f70"); gr.addColorStop(1, "#3a4a5a");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(230,236,240,0.55)"; g.beginPath(); g.ellipse(r() * 256, 150 + r() * 100, 10 + r() * 18, 2 + r() * 2, 0, 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(220,228,236,0.35)"; g.lineWidth = 1.5;
  for (let i = 0; i < 40; i++) { const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 26); g.stroke(); }
});
/** the room: 8 x 6.5 m at COTTAGE, open toward +z for the camera. Back wall z = -3 with the window (x 0.6..2.0) and the
 *  calendar (x -0.4, y 1.75); the bed along the left wall with the open bag on it; the table (x 0.9, z -0.6) with the
 *  candle and the holly; a dresser on the right. Returns the group and the three calendar pages (show one). */
export const buildCottageRoom = (): { group: THREE.Group; pages: THREE.Mesh[]; flame: THREE.Mesh } => {
  const g = new THREE.Group(), b = new Batch();
  const [ox, , oz] = COTTAGE;
  const floor = lam("fi3Floor", () => ({ map: rep(planksHD(), 2, 2) })), wall = lam("fi3WallM", () => ({ map: rep(wallpaperTex(), 2, 1) }));
  const wood = lam("fi3Wood", () => ({ color: "#6a4228" })), dark = lam("fi3Dark", () => ({ color: "#3f2a1c" })), trim = lam("fi3Trim", () => ({ color: "#efe9dc" }));
  b.add(boxGeo(V(ox - 4, -0.1, oz - 3), V(ox + 4, 0, oz + 3.5)), floor);
  b.add(boxGeo(V(ox - 4, 0, oz - 3.2), V(ox + 4, 3.0, oz - 3)), wall);
  b.add(boxGeo(V(ox - 4.2, 0, oz - 3), V(ox - 4, 3.0, oz + 3)), wall);
  b.add(boxGeo(V(ox + 4, 0, oz - 3), V(ox + 4.2, 3.0, oz + 3)), wall);
  b.add(boxGeo(V(ox - 4.2, 3.0, oz - 3.2), V(ox + 4.2, 3.15, oz + 3)), lam("fi3Ceil", () => ({ color: "#e9e2d0" })));
  // the window onto the gale
  b.add(boxGeo(V(ox + 0.5, 0.95, oz - 3.02), V(ox + 2.1, 2.45, oz - 2.96)), trim);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.3), new THREE.MeshBasicMaterial({ map: stormTex() }));
  view.position.set(ox + 1.3, 1.7, oz - 2.95); view.layers.set(NOINK); g.add(view);
  b.add(boxGeo(V(ox + 1.27, 1.05, oz - 2.95), V(ox + 1.33, 2.35, oz - 2.92)), trim);
  b.add(boxGeo(V(ox + 0.6, 1.67, oz - 2.95), V(ox + 2.0, 1.73, oz - 2.92)), trim);
  b.add(boxGeo(V(ox + 0.4, 0.88, oz - 3.0), V(ox + 2.2, 0.95, oz - 2.8)), trim);   // sill
  // the bed along the left wall, a red check blanket, the pillow
  b.add(boxGeo(V(ox - 3.95, 0, oz - 2.9), V(ox - 2.75, 0.45, oz - 0.7)), dark);
  b.add(boxGeo(V(ox - 3.95, 0, oz - 3.0), V(ox - 2.75, 1.0, oz - 2.85)), dark);
  b.add(boxGeo(V(ox - 3.9, 0.45, oz - 2.85), V(ox - 2.8, 0.58, oz - 0.75)), lam("fi3Blanket", () => ({ color: "#9a3a34" })));
  b.add(boxGeo(V(ox - 3.75, 0.58, oz - 2.8), V(ox - 2.95, 0.72, oz - 2.45)), lam("fi3Pillow", () => ({ color: "#f6f2ea" })));
  // the open kit bag on the bed: a brown leather bag with a dark mouth and a folded jersey inside
  const leather = lam("fi3Bag", () => ({ color: "#7a4a2a" }));
  b.add(boxGeo(V(ox - 3.7, 0.58, oz - 1.85), V(ox - 3.0, 0.98, oz - 1.35)), leather);
  b.add(boxGeo(V(ox - 3.62, 0.97, oz - 1.78), V(ox - 3.08, 0.99, oz - 1.42)), lam("fi3BagIn", () => ({ color: "#2a1f1c" })));
  b.add(boxGeo(V(ox - 3.55, 0.97, oz - 1.72), V(ox - 3.2, 1.03, oz - 1.5)), lam("fi3Jersey", () => ({ color: "#2a3550" })));
  b.add(new THREE.TorusGeometry(0.16, 0.025, 6, 12, Math.PI), dark, new THREE.Matrix4().makeTranslation(ox - 3.35, 0.99, oz - 1.6));
  // the table with a cloth, the candle, the holly; two chairs
  b.add(boxGeo(V(ox + 0.2, 0.74, oz - 1.1), V(ox + 1.6, 0.8, oz - 0.1)), wood);
  for (const [x, z] of [[0.28, -1.02], [1.52, -1.02], [0.28, -0.18], [1.52, -0.18]] as const) b.add(boxGeo(V(ox + x - 0.04, 0, oz + z - 0.04), V(ox + x + 0.04, 0.74, oz + z + 0.04)), wood);
  b.add(boxGeo(V(ox + 0.45, 0.8, oz - 0.9), V(ox + 1.35, 0.81, oz - 0.3)), lam("fi3Cloth", () => ({ color: "#f1ece0" })));
  b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.04, 12), lam("fi3Holder", () => ({ color: "#c9a24a" })), M4(ox + 0.9, 0.83, oz - 0.6));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10), lam("fi3Candle", () => ({ color: "#f4efe2" })), M4(ox + 0.9, 0.96, oz - 0.6));
  const holly = lam("fi3Holly", () => ({ color: "#2f6a3a" })), berry = lam("fi3Berry", () => ({ color: "#c0302a" }));
  for (let k = 0; k < 5; k++) { const l = new THREE.SphereGeometry(0.06, 8, 6); l.scale(1.6, 0.4, 0.8); b.add(l, holly, new THREE.Matrix4().makeRotationY(k * 1.25).setPosition(ox + 1.18 + 0.06 * Math.cos(k * 1.25), 0.83, oz - 0.45 + 0.06 * Math.sin(k * 1.25))); }
  for (const [x, z] of [[1.16, -0.44], [1.21, -0.47], [1.19, -0.41]] as const) b.add(new THREE.SphereGeometry(0.018, 8, 6), berry, M4(ox + x, 0.86, oz + z));
  for (const x of [0.0, 1.8]) {
    b.add(boxGeo(V(ox + x - 0.2, 0.44, oz - 0.8), V(ox + x + 0.2, 0.48, oz - 0.4)), wood);
    for (const [lx, lz] of [[-0.17, -0.77], [0.17, -0.77], [-0.17, -0.43], [0.17, -0.43]] as const) b.add(boxGeo(V(ox + x + lx - 0.02, 0, oz + lz - 0.02), V(ox + x + lx + 0.02, 0.44, oz + lz + 0.02)), wood);
  }
  // a dresser on the right with plates, a framed picture of a lighthouse
  b.add(boxGeo(V(ox + 2.6, 0, oz - 2.95), V(ox + 3.9, 0.95, oz - 2.45)), dark);
  b.add(boxGeo(V(ox + 2.6, 0.95, oz - 2.95), V(ox + 3.9, 2.1, oz - 2.85)), wood);
  for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 16), lam("fi3Plate", () => ({ color: "#e9eef4" })), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(ox + 2.82 + k * 0.29, 1.5, oz - 2.83));
  b.add(boxGeo(V(ox - 2.2, 1.5, oz - 2.99), V(ox - 1.6, 2.2, oz - 2.95)), dark);
  b.add(boxGeo(V(ox - 2.15, 1.55, oz - 2.95), V(ox - 1.65, 2.15, oz - 2.94)), lam("fi3Pic", () => ({ color: "#b9c7d6" })));
  b.add(boxGeo(V(ox - 1.94, 1.62, oz - 2.94), V(ox - 1.86, 2.0, oz - 2.93)), trim);
  b.build(g);
  // the calendar pages (one visible at a time; the world picks the day)
  const pages = [20, 21, 22].map((d) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.525), lam(`fi3CalM${d}`, () => ({ map: calTex(d) })));
    m.position.set(ox - 0.4, 1.75, oz - 2.93); m.visible = d === 20; g.add(m); return m;
  });
  // the candle flame (unlit, NOINK; the world shows it at night and for Christmas)
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.2, 0.6) }));
  flame.scale.set(1, 1.8, 1); flame.position.set(ox + 0.9, 1.1, oz - 0.6); flame.layers.set(NOINK); g.add(flame);
  return { group: g, pages, flame };
};
