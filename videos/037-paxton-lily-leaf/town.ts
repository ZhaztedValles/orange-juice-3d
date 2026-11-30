// Chatsworth, 1849-1850 (our cartoon version): a long stone house with a portico of columns, its front at HOUSE_Z,
// a lawn in front of it crossed by a gravel walk, hedges, flower beds and trees, and to the east Paxton's new lily house:
// a low glass house with a ridged glass roof (ridges and furrows running front to back). The inside of the lily house,
// the boardroom and the Crystal Palace are built in world.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, quad } from "../../src/engine/build";
import { rng, stoneHD, grassHD, ctex } from "../../src/engine/paint";
import { D0, HOUSE_Z, GH, GH_W, GH_D, GH_H } from "./story";

export type Town = Record<string, never>;

const houseStone = () => lam("houseStone037", () => ({ map: stoneHD("houseStone037", ["#d9c9a4", "#d1bf98", "#ddcfac", "#c8b58e"], "#a8956e") }));
const doorMat = () => lam("houseDoor037", () => ({ color: "#3a2a22" }));
const winMat = () => lam("houseWin037", () => ({ color: "#2e3442" }));
/** painted glazing: pale green-grey panes in white iron glazing bars (one tile = 1.2 x 1.2 m) */
export const glassTex = (key: string, pane: string, bar: string) => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = bar; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) {
    const j = (r() - 0.5) * 14;
    const c = new THREE.Color(pane); c.offsetHSL(0, 0, j / 255);
    g.fillStyle = "#" + c.getHexString(); g.fillRect(x * 128 + 7, y * 64 + 5, 114, 54);
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x * 128 + 14, y * 64 + 9, 30, 10);
  }
});
export const glassMat = () => lam("glass037", () => ({ map: glassTex("glassT037", "#9fbcb8", "#eeeee6") }));
export const ironWhite = () => lam("ironWhite037", () => ({ color: "#ecebe2" }));
/** both windings of a quad (seen from either side) */
export const quad2 = (b: Batch, m: THREE.Material, a: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, e: THREE.Vector3, u = 1, v = 1) => {
  b.add(quad(a, c, d, e, u, v), m); b.add(quad(e, d, c, a, u, v), m);
};

/** a great stone house: front plane at frontZ facing +z, w wide, h tall, n columns in its portico */
const greatHouse = (b: Batch, cx: number, frontZ: number, w: number, h: number, n: number) => {
  const S = houseStone(), d = 14, hw = w / 2;
  b.add(boxGeo(V(cx - hw, D0, frontZ - d), V(cx + hw, D0 + h, frontZ), 2), S);
  b.add(boxGeo(V(cx - hw - 0.3, D0 + h, frontZ - d - 0.3), V(cx + hw + 0.3, D0 + h + 0.7, frontZ + 0.3), 2), S); // cornice
  b.add(boxGeo(V(cx - hw - 0.2, D0 + h + 0.7, frontZ - d), V(cx + hw + 0.2, D0 + h + 1.6, frontZ - 0.3), 2), S); // balustrade
  const pw = (n - 1) * 2.0 + 2.4;
  for (let x = cx - hw + 2; x < cx + hw - 1; x += 3.2) {
    if (Math.abs(x - cx) < pw / 2 + 0.8) continue;
    for (const y of [D0 + 1.8, D0 + 0.42 * h, D0 + 0.72 * h]) b.add(boxGeo(V(x - 0.6, y, frontZ - 0.08), V(x + 0.6, y + 2.2, frontZ + 0.08)), winMat());
  }
  const zf = frontZ + 3.0;
  b.add(boxGeo(V(cx - pw / 2 - 0.8, D0, frontZ), V(cx + pw / 2 + 0.8, D0 + 0.35, zf + 0.8), 1), S);
  b.add(boxGeo(V(cx - pw / 2 - 0.4, D0 + 0.35, frontZ), V(cx + pw / 2 + 0.4, D0 + 0.7, zf), 1), S);
  const ch = h * 0.72;
  for (let k = 0; k < n; k++) {
    const x = cx - (n - 1) + k * 2.0, g = new THREE.CylinderGeometry(0.42, 0.48, ch - 0.7, 18);
    g.translate(x, D0 + 0.7 + (ch - 0.7) / 2, frontZ + 2.3); b.add(g, S);
    b.add(boxGeo(V(x - 0.6, D0 + ch - 0.05, frontZ + 1.7), V(x + 0.6, D0 + ch + 0.3, frontZ + 2.9), 1), S);
  }
  b.add(boxGeo(V(cx - pw / 2, D0 + ch + 0.3, frontZ), V(cx + pw / 2, D0 + ch + 1.5, zf), 1), S);
  const py = D0 + ch + 1.5, pz = frontZ + 2.9;
  quad2(b, S, V(cx - pw / 2, py, pz), V(cx + pw / 2, py, pz), V(cx + 0.01, py + 2.0, pz), V(cx - 0.01, py + 2.0, pz));
  quad2(b, S, V(cx - pw / 2, py, pz), V(cx - 0.01, py + 2.0, pz), V(cx - 0.01, py + 2.0, frontZ), V(cx - pw / 2, py, frontZ));
  quad2(b, S, V(cx + 0.01, py + 2.0, pz), V(cx + pw / 2, py, pz), V(cx + pw / 2, py, frontZ), V(cx + 0.01, py + 2.0, frontZ));
  b.add(boxGeo(V(cx - 1.1, D0 + 0.7, frontZ - 0.1), V(cx + 1.1, D0 + 4.4, frontZ + 0.1)), doorMat());
};

/** the new lily house: a low stone plinth, glass walls on white iron posts and a ridge-and-furrow glass roof */
export const lilyHouse = (b: Batch, cx: number, cz: number, w: number, d: number, h: number) => {
  const G = glassMat(), I = ironWhite(), S = houseStone();
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
  b.add(boxGeo(V(x0 - 0.2, D0, z0 - 0.2), V(x1 + 0.2, D0 + 0.6, z1 + 0.2), 1), S);
  // glass walls (thin boxes, glazed both sides) and the white posts
  b.add(boxGeo(V(x0, D0 + 0.6, z1 - 0.06), V(x1, D0 + h, z1), 1.2), G);
  b.add(boxGeo(V(x0, D0 + 0.6, z0), V(x1, D0 + h, z0 + 0.06), 1.2), G);
  b.add(boxGeo(V(x0, D0 + 0.6, z0), V(x0 + 0.06, D0 + h, z1), 1.2), G);
  b.add(boxGeo(V(x1 - 0.06, D0 + 0.6, z0), V(x1, D0 + h, z1), 1.2), G);
  for (let x = x0; x <= x1 + 0.01; x += w / 7) for (const z of [z0, z1]) b.add(boxGeo(V(x - 0.1, D0 + 0.6, z - 0.1), V(x + 0.1, D0 + h + 0.05, z + 0.1)), I);
  for (let z = z0; z <= z1 + 0.01; z += d / 4) for (const x of [x0, x1]) b.add(boxGeo(V(x - 0.1, D0 + 0.6, z - 0.1), V(x + 0.1, D0 + h + 0.05, z + 0.1)), I);
  b.add(boxGeo(V(x0 - 0.15, D0 + h, z1 - 0.15), V(x1 + 0.15, D0 + h + 0.18, z1 + 0.15)), I);
  b.add(boxGeo(V(x0 - 0.15, D0 + h, z0 - 0.15), V(x1 + 0.15, D0 + h + 0.18, z0 + 0.15)), I);
  // the roof: n ridges running front to back, each a shallow glass prism; white ridge bars and end gables
  const n = 7, rw = w / n, ry = D0 + h + 0.18, rh = 0.75;
  for (let k = 0; k < n; k++) {
    const a = x0 + k * rw, m = a + rw / 2, e = a + rw;
    quad2(b, G, V(a, ry, z1), V(m, ry + rh, z1), V(m, ry + rh, z0), V(a, ry, z0), d / 1.2, 1);
    quad2(b, G, V(m, ry + rh, z1), V(e, ry, z1), V(e, ry, z0), V(m, ry + rh, z0), d / 1.2, 1);
    b.add(boxGeo(V(m - 0.06, ry + rh - 0.05, z0 - 0.1), V(m + 0.06, ry + rh + 0.07, z1 + 0.1)), I);
    for (const z of [z0, z1]) quad2(b, I, V(a, ry, z), V(e, ry, z), V(m + 0.01, ry + rh, z), V(m - 0.01, ry + rh, z));
  }
  // the door in the front
  b.add(boxGeo(V(cx - 0.7, D0 + 0.6, z1 - 0.02), V(cx + 0.7, D0 + 3.0, z1 + 0.08)), lam("ghDoor037", () => ({ color: "#5e7a62" })));
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), r = rng(1037);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const lawn = lam("lawn037", () => ({ map: grassHD() }));
  const gravel = lam("gravel037", () => ({ map: stoneHD("gravel037", ["#cdbd9c", "#c6b592", "#d3c4a4", "#bfae8a"], "#ad9c7a") }));
  setSightLines([]);
  // the lawn slab (the grass ground lies 1.5 m lower) and the gravel walk along the front of the house, abutting
  b.add(boxGeo(V(-110, D0 - 1.5, HOUSE_Z - 30), V(110, D0 + 0.02, HOUSE_Z + 6), 3), gravel);
  b.add(boxGeo(V(-110, D0 - 1.5, HOUSE_Z + 6), V(110, D0 + 0.02, 60), 3), lawn);
  greatHouse(b, 0, HOUSE_Z, 34, 13, 6);
  lilyHouse(b, GH[0], GH[1], GH_W, GH_D, GH_H);
  setSightLines(rays);
  // low hedges along the walk, flower beds, trees behind and around
  for (let x = -40; x <= 12; x += 6.5) prop(b, kit, "hedge", x, D0, HOUSE_Z + 6.6, 1.0, 0);
  for (const [x, z] of [[-20, 8], [-8, 9], [6, 9.5], [-26, 12]] as const) for (let k = 0; k < 4; k++)
    prop(b, kit, pick(["flower_redA", "flower_yellowA", "flower_purpleA"]), x + (k % 2) * 0.7, D0, z + Math.floor(k / 2) * 0.7, 0.6, r() * 6);
  for (let i = 0; i < 46; i++) {
    const x = -110 + r() * 220, z = r() < 0.55 ? HOUSE_Z - 22 - r() * 30 : 24 + r() * 30;
    prop(b, kit, pick(["tree_default", "tree_oak", "tree_cone", "tree_fat"]), x, D0, z, 9 + r() * 5, r() * 6);
  }
  for (const [x, z] of [[40, -10], [44, 2], [38, 10], [-36, -2], [-46, 6]] as const) prop(b, kit, "tree_oak", x, D0, z, 10 + r() * 3, r() * 6);
  b.build(root);
  setSightLines([]);
  return {};
};
