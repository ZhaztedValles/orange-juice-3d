// The static sets of "A Girl Pressed One Key and New York's River Leapt a Hundred Feet": outside, the Manhattan shore of the East River (stone quay, cobbled
// street, two rows of houses and a hill of trees behind, the firing stand with its striped awning, the table with the
// brass key and the battery box, the sandbox of the analogy), the river bed, the hidden reefs, Flood Rock in mid-stream
// with the mine's shed, derrick and boiler chimney, and the far Astoria bank with its houses; inside, the mine set far to
// the east: a low hall cut in the rock, its roof on a grid of square stone pillars, the shaft opening with its ladder,
// a rail line down one aisle, ore carts, and the rock face being dug (shown in one shot). The mine's rock never casts a
// shadow (the sun reaches inside). Ground pieces abut, never overlap.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, ctex, stoneHD, cobbleHD, planks, bed } from "../../src/engine/paint";
import {
  BED_Y, FAR_Z, ROCK, RX, RZ, ROCK_TOP, REEFS, STAND, DECK, TABLE, SANDBOX, CASTLE, TUN, HX, CEIL, HL, PIL, PX, PZ, V3,
} from "./story";

const stoneMat = () => lam("stone049", () => ({ map: stoneHD("st049", ["#b8ab92", "#a89a80", "#c4b8a0", "#9e927c"], "#7d7262") }));
const cobMat = () => lam("cob049", () => ({ map: cobbleHD() }));
const bedMat = () => lam("bed049", () => ({ map: bed() }));
const boards = () => lam("boards049", () => ({ map: planks() }));
const wood = () => lam("wood049", () => ({ color: "#7a5434" }));
const darkWood = () => lam("dwood049", () => ({ color: "#4e3826" }));
const iron = () => lam("iron049", () => ({ color: "#2e3036" }));
const brass = () => lam("brass049", () => ({ color: "#c89a3c" }));
const grass = () => lam("grass049", () => ({ color: "#6f8a52" }));
/** the grey-brown gneiss of the reefs and of the mine */
const rockTex = () => ctex("rock049", 512, 512, (g, r) => {
  g.fillStyle = "#8a8276"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = ["rgba(120,112,100,.55)", "rgba(156,148,134,.5)", "rgba(96,90,82,.45)", "rgba(140,128,110,.5)"][i % 4];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 34, 6 + r() * 20, r() * 3, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(60,56,50,.55)"; g.lineWidth = 3;
  for (let i = 0; i < 26; i++) { g.beginPath(); const x = r() * 512, y = r() * 512; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 120, y + (r() - 0.5) * 60); g.stroke(); }
});
const rockMat = () => lam("rock049", () => ({ map: rockTex(), color: "#9a948c" }));
const mineRock = () => lam("mrock049", () => ({ map: rockTex(), color: "#e6c49a" }));
const sandTex = () => ctex("sand049", 256, 256, (g, r) => {
  g.fillStyle = "#dcc28c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? "rgba(190,160,110,.5)" : "rgba(240,222,176,.6)"; g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3); }
});
const sand = () => lam("sand049", () => ({ map: sandTex() }));
const awningTex = () => ctex("awning049", 128, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f1ece2" : "#b8463c"; g.fillRect(i * 16, 0, 16, 64); } });
const awning = () => lam("awning049", () => ({ map: awningTex(), side: THREE.DoubleSide }));

/** street lamp posts on the quay */
export const LAMPS: V3[] = [[-30, 0, -1.6], [30, 0, -1.6]];
/** lanterns hung in the mine (local x, y, z of each glowing flame) */
export const FLAMES: V3[] = [];
for (const z of [3.5, 10, 16, 22, 28, 34, 40]) for (const x of [-9, -3, 3, 9]) FLAMES.push([x, CEIL - 0.75, z]);

/** a lumpy dome: an oval hemisphere pushed in and out by noise */
const lumpy = (rx: number, h: number, rz: number, seed: number, y0: number) => {
  const g = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
    const n = 1 + 0.08 * Math.sin(a * 5 + seed) + 0.05 * Math.sin(a * 11 + seed * 2.3) + 0.06 * Math.sin(y * 7 + a * 3 + seed);
    p.setXYZ(i, x * rx * n, y0 + y * h * (0.92 + 0.12 * Math.sin(a * 4 + seed * 1.7)), z * rz * n);
  }
  g.computeVertexNormals();
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx * 0.6, uv.getY(i) * h * 0.25);
  return g;
};

// ---------------- outside ----------------
const ground = (b: Batch) => {
  b.add(boxGeo(V(-400, BED_Y - 1, -12), V(400, 0, 0), 3), stoneMat());
  b.add(boxGeo(V(-400, BED_Y - 1, -400), V(400, 0, -12), 4), cobMat());
  b.add(boxGeo(V(-400, BED_Y - 1, 0), V(400, BED_Y, FAR_Z), 8), bedMat());
  b.add(boxGeo(V(-400, BED_Y - 1, FAR_Z), V(400, 0.6, 400), 4), stoneMat());
};
/** the reefs: humps of rock just breaking the surface */
const reefs = (b: Batch) => {
  REEFS.forEach(([x, z, s], k) => { const g = lumpy(s * 1.6, -0.95 + 0.12 * s - BED_Y, s, k * 1.9, 0); g.translate(x, BED_Y, z); b.add(g, rockMat()); });
};
/** Flood Rock with the mine's shed, its derrick over the shaft, the boiler house and its chimney (its own group) */
export const rockGroup = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch(), [cx, , cz] = ROCK;
  const dome = lumpy(RX, ROCK_TOP - BED_Y, RZ, 3.1, 0); dome.translate(cx, BED_Y, cz); b.add(dome, rockMat());
  const y = ROCK_TOP - 0.25;
  // the shed over the shaft: plank walls, a slate roof
  b.add(boxGeo(V(cx - 7, y, cz - 2), V(cx - 1, y + 3.2, cz + 2.5), 2), boards());
  const roof = new THREE.BoxGeometry(6.8, 0.2, 5.4); roof.rotateX(0.0); roof.translate(cx - 4, y + 3.35, cz + 0.25); b.add(roof, lam("slate049", () => ({ color: "#5c6070" })));
  b.add(boxGeo(V(cx - 4.6, y, cz - 2.05), V(cx - 3.4, y + 2.2, cz - 2.0)), darkWood());
  // the boiler house and its tall iron chimney
  b.add(boxGeo(V(cx + 4, y, cz + 1), V(cx + 9, y + 3.6, cz + 5), 2), lam("brick049", () => ({ color: "#9a5a44" })));
  b.add(new THREE.BoxGeometry(5.6, 0.2, 4.6).translate(cx + 6.5, y + 3.75, cz + 3), lam("slate049", () => ({ color: "#5c6070" })));
  b.add(new THREE.CylinderGeometry(0.45, 0.55, 11, 12).translate(cx + 7.6, y + 5.5, cz + 4.0), iron());
  // the derrick over the shaft: three legs and a pulley
  const apex = V(cx + 1.2, y + 8.5, cz - 1);
  for (const [dx, dz] of [[-2.2, -1.8], [2.2, -1.8], [0, 2.4]]) {
    const foot = V(cx + 1.2 + dx, y, cz - 1 + dz), d = apex.clone().sub(foot), L = d.length();
    const beam = new THREE.CylinderGeometry(0.12, 0.15, L, 8); beam.translate(0, L / 2, 0);
    beam.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); beam.translate(foot.x, foot.y, foot.z);
    b.add(beam, lam("dwood049b", () => ({ color: "#6a4a30" })));
  }
  b.add(new THREE.CylinderGeometry(0.35, 0.35, 0.3, 12).rotateZ(Math.PI / 2).translate(apex.x, apex.y - 0.3, apex.z), iron());
  // stacks of timber and barrels on the rock
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(cx - 12 + k * 0.1, y + k * 0.25, cz - 4), V(cx - 9 + k * 0.1, y + 0.25 + k * 0.25, cz - 3)), wood());
  for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(0.4, 0.4, 0.95, 12).translate(cx - 10 + k * 0.9, y + 0.47, cz + 3.2), darkWood());
  b.build(g);
  return g;
};
/** the firing stand: plank deck, rail, a striped awning on four posts, the table with the key and the battery box */
const stand = (b: Batch) => {
  const [x, , z] = STAND, x0 = x - 3.2, x1 = x + 3.2, z0 = z - 2.2, z1 = z + 2.4;
  b.add(boxGeo(V(x0, 0, z0), V(x1, DECK, z1), 1), boards());
  for (const [px, pz] of [[x0 + 0.15, z0 + 0.15], [x1 - 0.15, z0 + 0.15], [x0 + 0.15, z1 - 0.15], [x1 - 0.15, z1 - 0.15]])
    b.add(boxGeo(V(px - 0.08, DECK, pz - 0.08), V(px + 0.08, DECK + 3.0, pz + 0.08)), wood());
  const a = new THREE.PlaneGeometry(6.8, 5.0); a.rotateX(-Math.PI / 2 + 0.12); a.translate(x, DECK + 3.1, z + 0.1); b.add(a, awning());
  // a low rail along the back and the sides (below chest height of the people on the deck)
  b.add(boxGeo(V(x0, DECK + 0.85, z0), V(x1, DECK + 0.93, z0 + 0.08)), wood());
  for (const sx of [x0, x1 - 0.08]) b.add(boxGeo(V(sx, DECK + 0.85, z0), V(sx + 0.08, DECK + 0.93, z1 - 1.6)), wood());
  // the table, the key on its wooden base, the battery box
  const [tx, ty, tz] = TABLE;
  b.add(boxGeo(V(tx - 0.6, ty + 0.78, tz - 0.38), V(tx + 0.6, ty + 0.84, tz + 0.38)), lam("baize049", () => ({ color: "#3f6e55" })));
  for (const [lx, lz] of [[-0.52, -0.3], [0.52, -0.3], [-0.52, 0.3], [0.52, 0.3]]) b.add(boxGeo(V(tx + lx - 0.04, ty, tz + lz - 0.04), V(tx + lx + 0.04, ty + 0.78, tz + lz + 0.04)), darkWood());
  b.add(boxGeo(V(tx - 0.42, ty + 0.84, tz - 0.12), V(tx - 0.02, ty + 0.9, tz + 0.12)), darkWood());
  b.add(boxGeo(V(tx + 0.1, ty + 0.84, tz - 0.2), V(tx + 0.5, ty + 1.1, tz + 0.18)), lam("battery049", () => ({ color: "#2a3a4a" })));
  for (const dx of [0.2, 0.4]) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8).translate(tx + dx, ty + 1.13, tz), brass());
  // the wire from the stand down the quay steps to the river
  b.add(boxGeo(V(tx + 0.48, 0.02, tz - 0.02), V(tx + 0.52, ty + 0.9, tz + 0.02)), iron());
  b.add(boxGeo(V(tx + 0.48, 0.0, tz - 0.02), V(tx + 0.52, 0.03, 0)), iron());
};
/** the brass key lever itself (its own mesh, so world.ts can press it) */
export const keyLever = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  b.add(boxGeo(V(-0.17, 0, -0.025), V(0.05, 0.03, 0.025)), brass());
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.035, 12).translate(-0.17, 0.045, 0), lam("knob049", () => ({ color: "#1e1a18" })));
  b.build(g, false);
  return g;
};
const lampPosts = (b: Batch) => {
  for (const [x, , z] of LAMPS) {
    b.add(new THREE.CylinderGeometry(0.08, 0.11, 3.8, 8).translate(x, 1.9, z), iron());
    b.add(boxGeo(V(x - 0.2, 3.8, z - 0.2), V(x + 0.2, 3.95, z + 0.2)), iron());
  }
};
/** the sandbox: a plank frame round a bed of sand */
const sandbox = (b: Batch) => {
  const [x, , z] = SANDBOX, hx = 5.5, hz = 3.0;
  b.add(boxGeo(V(x - hx, 0, z - hz), V(x + hx, 0.25, z + hz), 2), sand());
  for (const [a0, a1, c0, c1] of [[-hx - 0.15, hx + 0.15, -hz - 0.15, -hz], [-hx - 0.15, hx + 0.15, hz, hz + 0.15], [-hx - 0.15, -hx, -hz, hz], [hx, hx + 0.15, -hz, hz]])
    b.add(boxGeo(V(x + a0, 0, z + c0), V(x + a1, 0.34, z + c1)), wood());
};
/** the sandcastle: a mound, a roof slab on four thin pillars over the scooped-out hollow, towers on the roof
 *  (the roof and towers are one group so world.ts can drop them; the pillars another, squashed as it falls) */
export const castleGroups = (): { roof: THREE.Group; pillars: THREE.Group; base: THREE.Group } => {
  const [x, y, z] = CASTLE;
  const base = new THREE.Group(), bb = new Batch();
  const m = lumpy(0.75, 0.08, 0.55, 2, 0); m.translate(x, y - 0.06, z); bb.add(m, sand());
  bb.build(base);
  const pillars = new THREE.Group(), pb = new Batch();
  for (const [dx, dz] of [[-0.36, -0.22], [0.36, -0.22], [-0.36, 0.22], [0.36, 0.22], [0, -0.22], [0, 0.22]])
    pb.add(new THREE.CylinderGeometry(0.035, 0.045, 0.26, 8).translate(dx, 0.13, dz), sand());
  pb.build(pillars); pillars.position.set(x, y, z);
  const roof = new THREE.Group(), rb = new Batch();
  rb.add(boxGeo(V(-0.46, 0, -0.3), V(0.46, 0.09, 0.3)), sand());
  for (const [dx, dz, h] of [[-0.32, -0.16, 0.3], [0.32, -0.16, 0.3], [0, 0.02, 0.42], [-0.32, 0.18, 0.24], [0.32, 0.18, 0.24]]) {
    rb.add(new THREE.CylinderGeometry(0.075, 0.09, h, 12).translate(dx, 0.09 + h / 2, dz), sand());
    for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2; rb.add(boxGeo(V(dx + Math.cos(a) * 0.07 - 0.02, 0.09 + h, dz + Math.sin(a) * 0.07 - 0.02), V(dx + Math.cos(a) * 0.07 + 0.02, 0.09 + h + 0.04, dz + Math.sin(a) * 0.07 + 0.02)), sand()); }
  }
  rb.build(roof); roof.position.set(x, y + 0.26, z);
  for (const grp of [base, pillars, roof]) grp.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { roof, pillars, base };
};

// ---------------- inside: the mine ----------------
const mine = (b: Batch) => {
  const R = mineRock();
  // the floor, the roof with the shaft opening (x within +-1.8, z from 0.4 to 3.6), the walls
  b.add(boxGeo(V(-HX, -0.4, -0.4), V(HX, 0, HL), 3), R);
  for (const [x0, x1, z0, z1] of [[-HX, -1.8, -0.4, HL], [1.8, HX, -0.4, HL], [-1.8, 1.8, -0.4, 0.4], [-1.8, 1.8, 3.6, HL]])
    b.add(boxGeo(V(x0, CEIL, z0), V(x1, CEIL + 0.8, z1), 3, true), R);
  b.add(boxGeo(V(-HX - 0.8, -0.4, -0.4), V(-HX, CEIL + 0.8, HL), 3), R);
  b.add(boxGeo(V(HX, -0.4, -0.4), V(HX + 0.8, CEIL + 0.8, HL), 3), R);
  b.add(boxGeo(V(-HX - 0.8, -0.4, -1.2), V(HX + 0.8, CEIL + 0.8, -0.4), 3), R);
  b.add(boxGeo(V(-HX - 0.8, -0.4, HL), V(HX + 0.8, CEIL + 0.8, HL + 0.8), 3), R);
  // the shaft walls above the opening (timber lined) and its ladder
  for (const [x0, x1, z0, z1] of [[-2.0, -1.8, 0.4, 3.6], [1.8, 2.0, 0.4, 3.6], [-2.0, 2.0, 0.2, 0.4], [-2.0, 2.0, 3.6, 3.8]])
    b.add(boxGeo(V(x0, CEIL + 0.8, z0), V(x1, CEIL + 7, z1), 1), boards());
  for (const dx of [-0.35, 0.35]) b.add(boxGeo(V(dx - 0.05, 0, 0.55), V(dx + 0.05, CEIL + 4, 0.65)), wood());
  for (let y = 0.3; y < CEIL + 4; y += 0.35) b.add(boxGeo(V(-0.35, y, 0.56), V(0.35, y + 0.05, 0.64)), wood());
  // the pillars of the honeycomb, rough-hewn, with rows of drill holes on their faces
  for (const x of PX) for (const z of PZ) {
    b.add(boxGeo(V(x - PIL / 2, 0, z - PIL / 2), V(x + PIL / 2, CEIL, z + PIL / 2), 2), R);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
      b.add(boxGeo(V(x - 0.7 + i * 0.7 - 0.05, 0.8 + j * 0.9 - 0.05, z - PIL / 2 - 0.01), V(x - 0.7 + i * 0.7 + 0.05, 0.8 + j * 0.9 + 0.05, z - PIL / 2)), lam("hole049", () => ({ color: "#2a2420" })));
  }
  // the rail line down the aisle at x = -3, with sleepers
  for (let z = 1; z < HL - 1; z += 0.8) b.add(boxGeo(V(-3.7, 0, z - 0.1), V(-2.3, 0.08, z + 0.1)), wood());
  for (const dx of [-0.45, 0.45]) b.add(boxGeo(V(-3 + dx - 0.03, 0.08, 1), V(-3 + dx + 0.03, 0.18, HL - 1)), iron());
  // the lantern hooks
  for (const [x, , z] of FLAMES) b.add(boxGeo(V(x - 0.02, CEIL - 0.6, z - 0.02), V(x + 0.02, CEIL, z + 0.02)), iron());
};
/** the rock face being dug (shot 6): a rough wall across the aisle */
export const faceGroup = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const f = lumpy(1.9, CEIL + 0.4, 0.9, 7, 0); f.translate(-3, -0.2, 16.6); b.add(f, mineRock());
  for (let k = 0; k < 5; k++) { const s = lumpy(0.25 + 0.06 * k, 0.2, 0.22, k, 0); s.translate(-3.8 + k * 0.4, 0, 15.2 - (k % 2) * 0.4); b.add(s, mineRock()); }
  b.build(g, false);
  return g;
};
/** an ore cart (its own group): a box on four wheels */
export const cartGroup = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  b.add(boxGeo(V(-0.5, 0.3, -0.7), V(0.5, 1.0, 0.7)), lam("cart049", () => ({ color: "#5a5e68" })));
  b.add(boxGeo(V(-0.42, 0.98, -0.6), V(0.42, 1.12, 0.6)), mineRock());
  for (const dx of [-0.45, 0.45]) for (const dz of [-0.45, 0.45]) b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12).rotateZ(Math.PI / 2).translate(dx, 0.18, dz), iron());
  b.build(g, false);
  return g;
};

export type Sets = { rock: THREE.Group; face: THREE.Group; castle: { roof: THREE.Group; pillars: THREE.Group; base: THREE.Group }; key: THREE.Group };
export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Sets => {
  const b = new Batch(), r = rng(4906);
  setSightLines([]);
  ground(b);
  reefs(b);
  stand(b);
  lampPosts(b);
  sandbox(b);
  for (const x of [-36, -22, 6, 18, 36]) b.add(new THREE.CylinderGeometry(0.22, 0.26, 0.7, 10).translate(x, 0.35, -0.5), iron());
  const hill = new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); hill.scale(160, 26, 60); hill.translate(10, -2, -140); b.add(hill, grass());
  setSightLines(rays);
  let k = 0;
  for (let x = -64; x <= 64; x += 9.5 + r() * 1.5) { house(b, x, -15, 0, 8.5, 8, [7, 8.4, 9.8][k % 3], k, 0); k++; }
  for (let x = -66; x <= 66; x += 11 + r() * 3) { house(b, x, -36 - r() * 4, 0, 9, 8, [8.4, 7, 9.8][k % 3], k, 0); k++; }
  for (let i = 0; i < 40; i++) {
    const x = -140 + r() * 280, z = -80 - r() * 50;
    const y = 26 * Math.sqrt(Math.max(0, 1 - ((x - 10) / 160) ** 2 - ((z + 140) / 60) ** 2)) - 2.5;
    if (y < 1) continue;
    prop(b, kit, "tree_cone", x, y, z, 5 + r() * 4, r() * 6);
  }
  // the Astoria bank: houses facing the river, trees behind
  for (let x = -130; x <= 130; x += 12 + r() * 3) { house(b, x, FAR_Z + 10, Math.PI, 10, 9, [8.4, 9.8, 7][k % 3], k, 0.6); k++; }
  for (let i = 0; i < 30; i++) prop(b, kit, "tree_cone", -150 + r() * 300, 0.6, FAR_Z + 24 + r() * 30, 6 + r() * 4, r() * 6);
  b.build(root);
  setSightLines([]);
  const rock = rockGroup(); root.add(rock);
  const castle = castleGroups(); root.add(castle.base, castle.pillars, castle.roof);
  const key = keyLever(); key.position.set(TABLE[0] - 0.2, TABLE[1] + 0.9, TABLE[2]); root.add(key);
  // the mine set (its own batch: its rock casts no shadow, so the sun reaches inside)
  const tg = new THREE.Group(), tb = new Batch();
  mine(tb);
  tb.build(tg, false);
  const face = faceGroup(); tg.add(face);
  tg.position.set(...TUN);
  root.add(tg);
  return { rock, face, castle, key };
};
