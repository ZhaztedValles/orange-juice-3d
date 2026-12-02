// The static sets of "The Ice Castle Montreal Attacked With Fireworks" (our cartoon version): the snowy square with
// houses round three sides and lamp posts, the frozen river to the south (an ice plane below the snow bank, so the two
// never z-fight) with the cutting field, the snowshoe club's table in front of its clubhouse, Hutchison's stone yard,
// and the Saint Paul site among the pines. The two ice palaces are built by `palace` into their own groups with a
// material owned by the World, so each canvas can set its own glow.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, ctex, stoneHD } from "../../src/engine/paint";
import { twoTone } from "../../src/engine/shade";
import { PAL, RIVER_Z, ICE_Y, CUT, CLUB, YARD, SP, TABLE, V3 } from "./story";

/** fresh snow: near-white with faint blue-grey drifts */
const snowTex = () => ctex("snow045", 256, 256, (g, r) => {
  g.fillStyle = "#b9c1cd"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? "rgba(160,174,202,.18)" : "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 4 + r() * 10, r() * 3, 0, 7); g.fill(); }
});
export const snow = () => lam("snow045", () => ({ map: snowTex() }));
/** river ice: pale grey-blue with long cracks and wind-swept snow streaks */
const riverTex = () => ctex("river045", 256, 256, (g, r) => {
  g.fillStyle = "#9fb4c8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(235,242,250,.45)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 30 + r() * 50, 4 + r() * 6, 0.1, 0, 7); g.fill(); }
  for (let i = 0; i < 14; i++) { g.strokeStyle = "rgba(70,90,120,.4)"; g.lineWidth = 1.5; g.beginPath(); let x = r() * 256, y = r() * 256; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); }
});
/** ice blocks of about 1 m x 0.5 m in running bond (one texture repeat = 4 m): pale glassy blue, bright joints */
export const iceTex = () => ctex("ice045", 256, 256, (g, r) => {
  g.fillStyle = "#e6f2f8"; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let c = -1; c < 5; c++) {
    const x = c * 64 + (row % 2 ? 32 : 0), y = row * 32;
    const v = 0.9 + r() * 0.2;
    g.fillStyle = `rgb(${Math.round(168 * v)},${Math.round(206 * v)},${Math.round(228 * v)})`;
    g.fillRect(x + 3, y + 3, 58, 26);
    g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(x + 8, y + 6, 22, 4);
  }
});
/** the palace's ice material, owned by one World (its emissive strength is the glow from the lamps inside) */
export const iceMaterial = () => {
  const m = twoTone(new THREE.MeshLambertMaterial({ map: iceTex(), emissive: new THREE.Color("#8fd0ff"), emissiveMap: iceTex(), emissiveIntensity: 0 }));
  return m as THREE.MeshLambertMaterial;
};
const darkIce = () => lam("darkIce045", () => ({ color: "#3e5a78" }));
const iron = () => lam("iron045", () => ({ color: "#2e3036" }));
const wood = () => lam("wood045", () => ({ color: "#8a6440" }));
const cloth = () => lam("cloth045", () => ({ color: "#efe8dc" }));
const stoneMat = () => lam("stone045", () => ({ map: stoneHD("st045", ["#b8ab92", "#a89a80", "#c4b8a0"]) }));
const greyBlock = () => lam("grey045", () => ({ color: "#a59c8c" }));
export const water = () => lam("water045", () => ({ color: "#2f4c6e" }));

// ---------------- the palaces ----------------
export type PalaceSpec = typeof PAL;
/** a cylinder whose UVs repeat the ice blocks at world scale */
const iceCyl = (r: number, h: number) => {
  const g = new THREE.CylinderGeometry(r, r, h, 16, 1, false);
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 2 * Math.PI * r) / 4, (uv.getY(i) * h) / 4);
  return g;
};
/** merlons along a straight wall top from (x0, z0) to (x1, z1) at height y */
const merlons = (b: Batch, m: THREE.Material, x0: number, z0: number, x1: number, z1: number, y: number, th: number) => {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.floor(L / 2));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.25) / n, u2 = (i + 0.75) / n;
    const ax = x0 + (x1 - x0) * u, az = z0 + (z1 - z0) * u, bx = x0 + (x1 - x0) * u2, bz = z0 + (z1 - z0) * u2;
    b.add(boxGeo(V(Math.min(ax, bx) - (x1 === x0 ? th / 2 : 0), y, Math.min(az, bz) - (z1 === z0 ? th / 2 : 0)),
      V(Math.max(ax, bx) + (x1 === x0 ? th / 2 : 0), y + 1.1, Math.max(az, bz) + (z1 === z0 ? th / 2 : 0)), 4), m);
  }
};
/** a round tower of radius r and height h at (x, z) with a ring of merlons */
const tower = (b: Batch, m: THREE.Material, x: number, z: number, r: number, h: number) => {
  b.add(iceCyl(r, h).translate(x, h / 2, z), m);
  b.add(iceCyl(r + 0.4, 0.6).translate(x, h + 0.3, z), m);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, cx = x + Math.cos(a) * (r + 0.05), cz = z + Math.sin(a) * (r + 0.05);
    b.add(boxGeo(V(cx - 0.45, h + 0.6, cz - 0.45), V(cx + 0.45, h + 1.6, cz + 0.45), 4), m);
  }
};
/** the ice palace centred at (cx, cz): a curtain wall with a gate on its +z side, round corner towers, a square keep and
 * its tall central tower; arched dark windows are boxes of darker ice set just proud of the walls */
export const palace = (root: THREE.Object3D, mat: THREE.Material, cx: number, cz: number, P: PalaceSpec) => {
  const b = new Batch(), g = new THREE.Group(), th = 2, W = P.wallH;
  const X0 = cx - P.hx, X1 = cx + P.hx, Z0 = cz - P.hz, Z1 = cz + P.hz;
  // curtain walls (the front one split by the gate, with a lintel over it)
  b.add(boxGeo(V(X0, 0, Z0), V(X1, W, Z0 + th), 4), mat);
  b.add(boxGeo(V(X0, 0, Z0 + th), V(X0 + th, W, Z1 - th), 4), mat);
  b.add(boxGeo(V(X1 - th, 0, Z0 + th), V(X1, W, Z1 - th), 4), mat);
  b.add(boxGeo(V(X0, 0, Z1 - th), V(cx - 2.6, W, Z1), 4), mat);
  b.add(boxGeo(V(cx + 2.6, 0, Z1 - th), V(X1, W, Z1), 4), mat);
  b.add(boxGeo(V(cx - 2.6, 4.6, Z1 - th), V(cx + 2.6, W, Z1), 4), mat);
  // gate towers either side of the gate
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(cx + s * 2.6 - (s > 0 ? 0 : 2.4), 0, Z1 - 2.6), V(cx + s * 2.6 + (s > 0 ? 2.4 : 0), W + 2.5, Z1 + 0.6), 4), mat);
    merlons(b, mat, cx + s * 2.6 - (s > 0 ? 0 : 2.4), Z1 + 0.3, cx + s * 2.6 + (s > 0 ? 2.4 : 0), Z1 + 0.3, W + 2.5, 0.8);
  }
  // merlons on the curtain walls
  merlons(b, mat, X0 + 3, Z1 - 0.4, cx - 5, Z1 - 0.4, W, 0.8);
  merlons(b, mat, cx + 5, Z1 - 0.4, X1 - 3, Z1 - 0.4, W, 0.8);
  merlons(b, mat, X0 + 3, Z0 + 0.4, X1 - 3, Z0 + 0.4, W, 0.8);
  merlons(b, mat, X0 + 0.4, Z0 + 3, X0 + 0.4, Z1 - 3, W, 0.8);
  merlons(b, mat, X1 - 0.4, Z0 + 3, X1 - 0.4, Z1 - 3, W, 0.8);
  // corner towers
  for (const [x, z] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) tower(b, mat, x, z, P.towerR, P.towerH);
  // the keep and its central tower
  const kx0 = cx - P.keepHx, kx1 = cx + P.keepHx, kz0 = cz - P.keepHz - 1, kz1 = cz + P.keepHz - 1;
  b.add(boxGeo(V(kx0, 0, kz0), V(kx1, P.keepH, kz1), 4), mat);
  merlons(b, mat, kx0 + 0.4, kz1 - 0.4, kx1 - 0.4, kz1 - 0.4, P.keepH, 0.8);
  merlons(b, mat, kx0 + 0.4, kz0 + 0.4, kx1 - 0.4, kz0 + 0.4, P.keepH, 0.8);
  merlons(b, mat, kx0 + 0.4, kz0 + 1.6, kx0 + 0.4, kz1 - 1.6, P.keepH, 0.8);
  merlons(b, mat, kx1 - 0.4, kz0 + 1.6, kx1 - 0.4, kz1 - 1.6, P.keepH, 0.8);
  const tz = cz - 1;
  b.add(boxGeo(V(cx - 2.2, P.keepH, tz - 2.2), V(cx + 2.2, P.spireH, tz + 2.2), 4), mat);
  b.add(boxGeo(V(cx - 2.6, P.spireH, tz - 2.6), V(cx + 2.6, P.spireH + 0.6, tz + 2.6), 4), mat);
  merlons(b, mat, cx - 2.4, tz + 2.2, cx + 2.4, tz + 2.2, P.spireH + 0.6, 0.8);
  merlons(b, mat, cx - 2.4, tz - 2.2, cx + 2.4, tz - 2.2, P.spireH + 0.6, 0.8);
  // dark arched windows: on the keep front, the central tower front, the corner towers' fronts
  const win = (x: number, y: number, z: number, w: number, h: number) => {
    b.add(boxGeo(V(x - w / 2, y, z), V(x + w / 2, y + h, z + 0.12)), darkIce());
    b.add(new THREE.CylinderGeometry(w / 2, w / 2, 0.12, 12, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).rotateY(0).translate(x, y + h, z + 0.06), darkIce());
  };
  for (const dx of [-3.6, 0, 3.6]) win(cx + dx, P.keepH - 5.5, kz1, 1.2, 2.4);
  win(cx, P.spireH - 5, tz + 2.2, 1.2, 2.6);
  // the gate's dark mouth (a recess at the back of the opening)
  b.add(boxGeo(V(cx - 2.6, 0, Z1 - th - 0.2), V(cx + 2.6, 4.6, Z1 - th)), darkIce());
  b.build(g);
  root.add(g);
  return g;
};

// ---------------- the ground ----------------
const ground = (b: Batch) => {
  // the snowy city north of the river bank (a box whose south face is the bank above the ice)
  b.add(boxGeo(V(-700, -1.2, -700), V(900, 0, RIVER_Z), 6), snow());
  // the square's paths: trodden snow, a hair above the ground
};

/** the club's long table with a white cloth, plates and mugs, two benches */
const table = (b: Batch) => {
  const [x, , z] = TABLE, L = 3.4;
  b.add(boxGeo(V(x - L, 0.74, z - 0.55), V(x + L, 0.82, z + 0.55)), cloth());
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(x + sx * (L - 0.25) - 0.06, 0, z + sz * 0.4 - 0.06), V(x + sx * (L - 0.25) + 0.06, 0.74, z + sz * 0.4 + 0.06)), wood());
  for (const dz of [-1.05, 1.05]) b.add(boxGeo(V(x - L, 0.4, z + dz - 0.18), V(x + L, 0.48, z + dz + 0.18)), wood());
  for (let i = 0; i < 6; i++) {
    const px = x - L + 0.6 + i * 1.15;
    for (const dz of [-0.3, 0.3]) {
      b.add(new THREE.CylinderGeometry(0.16, 0.14, 0.03, 12).translate(px, 0.835, z + dz), lam("plate045", () => ({ color: "#f4f2ee" })));
      b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 8).translate(px + 0.22, 0.9, z + dz), lam("mug045", () => ({ color: "#b07a3a" })));
    }
  }
};
/** Hutchison's stone yard: a pile of dressed grey blocks and the block he is shaping on a low bench */
const yard = (b: Batch, r: () => number) => {
  const [x, , z] = YARD;
  for (let i = 0; i < 9; i++) {
    const bx = x + 2.6 + (i % 3) * 1.05, bz = z - 0.8 + Math.floor(i / 3) * 0.75 - (i % 2) * 0.1, y = 0;
    b.add(boxGeo(V(bx - 0.45, y, bz - 0.3), V(bx + 0.45, y + 0.55, bz + 0.3)), greyBlock());
    if (i < 4) b.add(boxGeo(V(bx - 0.4, 0.55, bz - 0.27), V(bx + 0.4, 1.05, bz + 0.27)), greyBlock());
  }
  b.add(boxGeo(V(x - 1.0, 0, z + 2.0), V(x + 0.2, 0.5, z + 2.8)), wood());
  b.add(boxGeo(V(x - 0.85, 0.5, z + 2.1), V(x + 0.05, 1.05, z + 2.7)), stoneMat());
  void r;
};
/** the cutting field on the river: a long open channel of dark water and stacked blocks waiting for the sleds */
const cutField = (b: Batch, ice: THREE.Material) => {
  const [x, y, z] = CUT;
  b.add(boxGeo(V(x - 5, y - 0.3, z - 0.45), V(x + 5, y + 0.03, z + 0.45)), water());
  for (let i = 0; i < 6; i++) {
    const bx = x - 6 + (i % 3) * 1.1, bz = z - 4 + Math.floor(i / 3) * 0.6;
    b.add(boxGeo(V(bx - 0.5, y, bz - 0.25), V(bx + 0.5, y + 0.5, bz + 0.25), 4), ice);
  }
};
/** a sled: two runners, a plank bed and a tow rope bar */
export const sledGeo = (b: Batch) => {
  b.add(boxGeo(V(-0.6, 0.18, -1.0), V(0.6, 0.3, 1.0)), wood());
  for (const s of [-1, 1]) b.add(boxGeo(V(s * 0.55 - 0.05, 0, -1.1), V(s * 0.55 + 0.05, 0.18, 1.1)), iron());
  b.add(boxGeo(V(-0.6, 0.18, -1.25), V(0.6, 0.3, -1.1)), wood());
};
/** street lamp posts round the square (their heads glow in the golden shots, world.ts) */
export const LAMPS: V3[] = [[-24, 0, 17], [24, 0, 17], [-26, 0, -20], [26, 0, -20]];
const lampPosts = (b: Batch) => {
  for (const [x, , z] of LAMPS) {
    b.add(new THREE.CylinderGeometry(0.09, 0.12, 4.2, 8).translate(x, 2.1, z), iron());
    b.add(boxGeo(V(x - 0.22, 4.2, z - 0.22), V(x + 0.22, 4.3, z + 0.22)), iron());
  }
};

export const buildTown = (root: THREE.Object3D, kit: Kit, ice: THREE.Material, rays: Ray[] = []): void => {
  const b = new Batch(), r = rng(4505);
  setSightLines([]);
  ground(b);
  table(b);
  yard(b, r);
  cutField(b, ice);
  lampPosts(b);
  setSightLines(rays);
  // houses round the square: a row to the north facing south, rows west and east facing in
  let k = 0;
  for (let x = -60; x <= 60; x += 12 + r() * 2) { house(b, x, -52, 0, 9, 8, [7, 8.4, 9.8][k % 3], k, 0); k++; }
  for (let z = -40; z <= 30; z += 12 + r() * 2) { house(b, -56, z, Math.PI / 2, 9, 8, [8.4, 7, 9.8][k % 3], k, 0); k++; }
  for (let z = -40; z <= 30; z += 12 + r() * 2) { house(b, 56, z, -Math.PI / 2, 9, 8, [9.8, 8.4, 7][k % 3], k, 0); k++; }
  // the clubhouse behind the table and the houses by the stone yard
  house(b, CLUB[0], CLUB[2] - 3, 0, 11, 8, 8.4, 3, 0);
  house(b, CLUB[0] - 13, CLUB[2] - 3, 0, 9, 8, 7, 4, 0);
  house(b, YARD[0], YARD[2] - 4, 0, 10, 8, 7, 5, 0);
  house(b, YARD[0] + 12, YARD[2] - 4, 0, 9, 8, 9.8, 1, 0);
  // dark pines along the bank and round the Saint Paul site
  for (let i = 0; i < 40; i++) {
    const x = -200 + r() * 400, z = RIVER_Z - 6 - r() * 14;
    if (Math.abs(x - CUT[0]) < 14 || Math.abs(x) < 30) continue;
    prop(b, kit, "tree_cone", x, 0, z, 6 + r() * 5, r() * 6);
  }
  for (let i = 0; i < 70; i++) {
    const a = r() * Math.PI * 2, d = 34 + r() * 60, x = SP[0] + Math.cos(a) * d, z = SP[2] + Math.sin(a) * d * 0.8;
    if (z > SP[2] + 22 && Math.abs(x - SP[0]) < 40) continue;
    prop(b, kit, "tree_cone", x, 0, z, 7 + r() * 7, r() * 6);
  }
  b.build(root);
  // the river ice south of the bank
  const w = new THREE.PlaneGeometry(1600, 800, 1, 1); w.rotateX(-Math.PI / 2); w.translate(100, ICE_Y, RIVER_Z + 400);
  const uv = w.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1600 / 12, uv.getY(i) * 800 / 12);
  const wm = new THREE.Mesh(w, lam("river045", () => ({ map: riverTex() }))); wm.receiveShadow = true; root.add(wm);
  setSightLines([]);
};
