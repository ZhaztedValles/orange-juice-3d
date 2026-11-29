// London, 1873 (our cartoon version): a cobbled street along x. On its north side the grand bank: a long stone block
// with a portico of columns, an entablature and steps, its front at BANK_Z; rows of brick and plaster houses either side
// of it. On the south side, fronts at SOUTH_Z: a row of houses, a smaller second bank at BANK2_X and the merchant firm
// at FIRM_X (a house with a hanging sign). The hall, the room, the cell and the quay are built in world.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, house, setSightLines, Kit, Ray, boxGeo } from "../../src/engine/build";
import { rng, cobbleHD, stoneHD } from "../../src/engine/paint";
import { D0, BANK_Z, SOUTH_Z, BANK2_X, FIRM_X } from "./story";

export type Town = Record<string, never>;

const bankStone = () => lam("bankStone036", () => ({ map: stoneHD("bankStone036", ["#d8ccb4", "#cfc2a8", "#ddd2bc", "#c9bba0"], "#a8987c") }));
const doorMat = () => lam("bankDoor036", () => ({ color: "#3a2a22" }));
const winMat = () => lam("bankWin036", () => ({ color: "#2e3442" }));

/** a bank building: front plane at frontZ facing s (+1 = +z), w wide, h tall, n columns in its portico */
export const bankBlock = (b: Batch, cx: number, frontZ: number, s: 1 | -1, w: number, h: number, n: number) => {
  const S = bankStone(), d = 12, hw = w / 2;
  const zb = frontZ - s * d, z0 = Math.min(zb, frontZ), z1 = Math.max(zb, frontZ);
  b.add(boxGeo(V(cx - hw, D0, z0), V(cx + hw, D0 + h, z1), 2), S);
  b.add(boxGeo(V(cx - hw - 0.3, D0 + h, z0 - 0.3), V(cx + hw + 0.3, D0 + h + 0.7, z1 + 0.3), 2), S); // cornice
  // windows in two rows along the front, either side of the portico
  const pw = (n - 1) * 2.0 + 2.4;
  for (let x = cx - hw + 2; x < cx + hw - 1; x += 3.2) {
    if (Math.abs(x - cx) < pw / 2 + 0.8) continue;
    for (const y of [D0 + 2.0, D0 + 0.55 * h]) b.add(boxGeo(V(x - 0.6, y, frontZ - 0.08), V(x + 0.6, y + 2.4, frontZ + 0.08)), winMat());
  }
  // the portico: steps, columns, entablature and a low pediment
  const zf = frontZ + s * 3.0, zs0 = Math.min(frontZ, zf), zs1 = Math.max(frontZ, zf);
  b.add(boxGeo(V(cx - pw / 2 - 0.8, D0, zs0), V(cx + pw / 2 + 0.8, D0 + 0.35, zs1 + (s > 0 ? 0.8 : 0) - (s < 0 ? 0.8 : 0)), 1), S);
  b.add(boxGeo(V(cx - pw / 2 - 0.4, D0 + 0.35, zs0), V(cx + pw / 2 + 0.4, D0 + 0.7, zs1), 1), S);
  const ch = h * 0.72;
  for (let k = 0; k < n; k++) {
    const x = cx - (n - 1) + k * 2.0, g = new THREE.CylinderGeometry(0.42, 0.48, ch - 0.7, 18);
    g.translate(x, D0 + 0.7 + (ch - 0.7) / 2, frontZ + s * 2.3); b.add(g, S);
    b.add(boxGeo(V(x - 0.6, D0 + ch - 0.05, frontZ + s * 2.3 - 0.6), V(x + 0.6, D0 + ch + 0.3, frontZ + s * 2.3 + 0.6), 1), S);
  }
  b.add(boxGeo(V(cx - pw / 2, D0 + ch + 0.3, zs0), V(cx + pw / 2, D0 + ch + 1.5, zs1), 1), S);
  const ped = new THREE.BufferGeometry(), py = D0 + ch + 1.5, pz = frontZ + s * 2.9;
  ped.setAttribute("position", new THREE.Float32BufferAttribute([cx - pw / 2, py, pz, cx + pw / 2, py, pz, cx, py + 2.0, pz,
    cx - pw / 2, py, frontZ, cx, py + 2.0, frontZ, cx + pw / 2, py, frontZ], 3));
  ped.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4, 1, 5, 4, 1, 4, 2, 0, 2, 1, 0, 3, 2, 3, 4, 2, 1, 4, 5, 1, 2, 4]); // both windings: seen from either side
  ped.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.3, 0, 0, 0.5, 0.3, 1, 0], 2));
  ped.computeVertexNormals(); b.add(ped, S);
  // the big door
  b.add(boxGeo(V(cx - 1.1, D0 + 0.7, frontZ - 0.1), V(cx + 1.1, D0 + 4.4, frontZ + 0.1)), doorMat());
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), r = rng(1036);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const cob = lam("cobble036", () => ({ map: cobbleHD() }));
  setSightLines([]);
  // the cobbled street and pavements between the two rows (the grass ground lies 1.5 m lower and is covered here)
  b.add(boxGeo(V(-110, D0 - 1.5, BANK_Z - 14), V(110, D0 + 0.04, SOUTH_Z + 12), 3), cob);
  bankBlock(b, 0, BANK_Z, 1, 34, 13, 6);
  bankBlock(b, BANK2_X, SOUTH_Z, -1, 16, 10, 4);
  setSightLines(rays);
  const styles = [1, 2, 3, 5];
  // the north row either side of the bank
  for (const x0 of [-95, 22]) for (let k = 0; k < 8; k++) house(b, x0 + k * 9.2, BANK_Z - 5, 0, 9, 10, k % 3 === 1 ? 9.8 : 8.4, pick(styles), D0);
  // the south row, leaving room for the second bank; the firm is the house at FIRM_X
  for (let k = 0; k < 21; k++) {
    const x = -95 + k * 9.2;
    if (Math.abs(x - BANK2_X) < 12 || Math.abs(x - FIRM_X) < 9.2) continue;
    house(b, x, SOUTH_Z + 5, Math.PI, 9, 10, k % 3 === 2 ? 9.8 : 8.4, pick(styles), D0);
  }
  house(b, FIRM_X, SOUTH_Z + 5, Math.PI, 9.2, 10, 9.8, 3, D0);
  // trees behind the rows
  for (let i = 0; i < 40; i++) {
    const x = -110 + r() * 220, z = r() < 0.5 ? BANK_Z - 26 - r() * 30 : SOUTH_Z + 22 + r() * 30;
    prop(b, kit, pick(["tree_default", "tree_default", "tree_cone"]), x, D0, z, 9 + r() * 5, r() * 6);
  }
  b.build(root);
  setSightLines([]);
  return {};
};
