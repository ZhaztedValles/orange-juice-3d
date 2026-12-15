// The static sets of the Channel balloon story: the chalk cliffs of Dover (a white face at x = 0, the grass top with
// hedges, a few trees and cottages inland), the French chalk cliffs at FR_X with the land beyond, and the big forest
// with its landing clearing and the tall tree Jeffries grabs. Ground pieces abut, never overlap: the grass top sits
// on the chalk body, inset from the cliff edge. The sea, the balloon and the cast live in world.ts and cast.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, house, setSightLines, Kit, Ray, boxGeo } from "../../src/engine/build";
import { rng, ctex, grassHD } from "../../src/engine/paint";
import { SEA, ENG, FRA, FR_X, LAUNCH, CLEAR, CLEAR_R, GRAB_TREE, GRAB_H, FOREST0, FOREST1 } from "./story";

/** chalk: warm white with grey-beige streaks and flint bands (muted, never pure white) */
const chalkTex = () => ctex("chalk052", 256, 256, (g, r) => {
  g.fillStyle = "#e2dac6"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = ["rgba(200,190,170,.55)", "rgba(240,236,224,.6)", "rgba(176,166,146,.4)"][i % 3]; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 20 + r() * 60, 0, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(120,110,96,.5)"; g.lineWidth = 2;
  for (let i = 0; i < 14; i++) { let x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 14; y += 12 + r() * 16; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 2; i++) { const y = 60 + i * 120 + r() * 20; for (let x = 0; x < 256; x += 9) { g.fillStyle = "rgba(70,66,64,.55)"; g.beginPath(); g.ellipse(x + r() * 4, y + r() * 4, 3, 2, 0, 0, 7); g.fill(); } }
});
const chalk = () => lam("chalk052", () => ({ map: chalkTex() }));
const grass = () => lam("grassHD", () => ({ map: grassHD() }));
/** the canopy seen from above, beyond the modelled trees: dark greens in round clumps */
const canopyTex = () => ctex("canopy052", 256, 256, (g, r) => {
  g.fillStyle = "#4e6a3c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) { g.fillStyle = ["#5f7d46", "#435c34", "#6b8a50", "#3c5230"][i % 4]; g.beginPath(); g.arc(r() * 256, r() * 256, 8 + r() * 14, 0, 7); g.fill(); }
});
const canopy = () => lam("canopy052", () => ({ map: canopyTex() }));

/** horizontal quad at y over x0..x1, z0..z1, split into cells (big quads lose fog on single frames) */
const flat = (x0: number, x1: number, z0: number, z1: number, y: number, tile: number, nx = 20, nz = 20) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0)) / tile, (uv.getY(i) * (z1 - z0)) / tile);
  return g;
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(1052);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const TREES = ["tree_oak", "tree_default", "tree_fat", "tree-high-round", "tree_detailed"];
  setSightLines([]);
  // ---- England: the chalk body with its white face toward the sea, the grass top inset from the edge ----
  b.add(boxGeo(V(-900, SEA - 6, -900), V(0, ENG - 0.3, 900), 6), chalk());
  b.add(boxGeo(V(-1.2, ENG - 0.3, -900), V(0, ENG, 900), 4), chalk());
  b.add(flat(-900, -1.2, -900, 900, ENG, 4, 60, 60), grass());
  // a few fallen chalk blocks at the cliff foot
  for (let i = 0; i < 14; i++) { const z = -300 + i * 45 + r() * 20, s = 3 + r() * 5; b.add(boxGeo(V(-2, SEA - 1, z), V(s, SEA + s * 0.6, z + s)), chalk()); }
  // ---- France: the same chalk with the face toward England, the land beyond ----
  b.add(boxGeo(V(FR_X, SEA - 6, -900), V(2600, FRA - 0.3, 900), 6), chalk());
  b.add(boxGeo(V(FR_X, FRA - 0.3, -900), V(FR_X + 1.2, FRA, 900), 4), chalk());
  const [CX, , CZ] = CLEAR;
  // grass near the cliff edge and in the forest (under the modelled trees), canopy texture far off
  b.add(flat(FR_X + 1.2, FOREST1, -140, 120, FRA, 4, 60, 30), grass());
  b.add(flat(FR_X + 1.2, FOREST1, -900, -140, FRA, 6, 40, 30), canopy());
  b.add(flat(FR_X + 1.2, FOREST1, 120, 900, FRA, 6, 40, 30), canopy());
  b.add(flat(FOREST1, 2600, -900, 900, FRA, 6, 30, 40), canopy());

  setSightLines(rays);
  // ---- Dover cliff top: hedges along the fields, trees and cottages inland ----
  const [LX, , LZ] = LAUNCH;
  for (let i = 0; i < 30; i++) prop(b, kit, "hedge", -90, ENG, -150 + i * 10, 1.4, Math.PI / 2);
  for (let i = 0; i < 26; i++) {
    const x = -110 - r() * 220, z = -240 + r() * 480;
    prop(b, kit, pick(TREES), x, ENG, z, 8 + r() * 5, r() * 6);
  }
  for (let i = 0; i < 6; i++) house(b, -150 - (i % 3) * 14, -40 + Math.floor(i / 3) * 30 + i * 6, Math.PI / 2, 8, 7, pick([7, 8.4]), pick([0, 1, 3]), ENG);
  for (let i = 0; i < 6; i++) prop(b, kit, "plant_bush", LX - 14 + i * 5 + r() * 2, ENG, LZ - 16 - r() * 6, 1.2 + r() * 0.5, r() * 6);
  // ---- the French cliff top: a few bushes by the edge ----
  for (let i = 0; i < 20; i++) prop(b, kit, "plant_bush", FR_X + 6 + r() * 20, FRA, -200 + i * 20 + r() * 8, 1.4 + r() * 0.8, r() * 6);
  // ---- the forest: trees on a jittered grid, the clearing kept open, the grab tree on its own ----
  const [GX, , GZ] = GRAB_TREE;
  for (let x = FOREST0; x < FOREST1; x += 8.5) for (let z = -130; z < 110; z += 8.5) {
    const tx = x + (r() - 0.5) * 5, tz = z + (r() - 0.5) * 5, h = 10 + r() * 3.5, name = pick(TREES), yaw = r() * 6;
    if (Math.hypot(tx - CX, tz - CZ) < CLEAR_R) continue;
    if (Math.hypot(tx - GX, tz - GZ) < 7 || (Math.abs(tz - GZ - 3.2) < 5 && tx > GX - 40 && tx < GX + 6)) continue;
    prop(b, kit, name, tx, FRA, tz, h, yaw);
  }
  prop(b, kit, "tree_oak", GX, FRA, GZ, GRAB_H, 0.6);
  // bushes round the clearing's edge
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; if (Math.cos(a) > 0.6) continue; prop(b, kit, "plant_bush", CX + (CLEAR_R - 3) * Math.sin(a), FRA, CZ + (CLEAR_R - 3) * Math.cos(a), 1.3 + 0.4 * r(), r() * 6); }
  b.build(root);
  setSightLines([]);
  return {};
};
