// The towns along the frozen Hudson (our cartoon version): Poughkeepsie around the start line, with a small station by
// the rails, and Ossining around the finish; farmhouses and dark evergreens along the snowy east bank between them,
// and a line of evergreens on the far (west) shore. Rows face the river. The ice, the bank and the railway are built in
// world.ts; the cast lives in cast.ts.
import * as THREE from "three";
import { Batch, prop, house, setSightLines, Kit, Ray } from "../../src/engine/build";
import { rng } from "../../src/engine/paint";
import { D0, BANK_H, FAR_Z, X_FIN, TUB } from "./story";

export type Town = Record<string, never>;

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), r = rng(1035), top = D0 + BANK_H;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  setSightLines(rays);
  const styles = [1, 3, 5, 2];
  const clearOfTub = (x: number, z: number) => Math.abs(x - TUB[0]) > 16 || z > TUB[1] + 14;
  // Poughkeepsie: two rows of houses behind the railway, the station by the start line
  for (let x = -240; x <= 50; x += 11) {
    if (clearOfTub(x, 36)) house(b, x, 36, Math.PI, 9, 10, pick([7, 8.4, 9.8]), pick(styles), top);
    if (r() < 0.8) house(b, x + 5, 52, Math.PI, 9, 10, pick([8.4, 9.8]), pick(styles), top);
  }
  house(b, -12, 26, Math.PI, 12, 6, 6.2, 3, top);
  // Ossining around the finish
  for (let x = X_FIN - 90; x <= X_FIN + 80; x += 11) {
    house(b, x, 36, Math.PI, 9, 10, pick([7, 8.4, 9.8]), pick(styles), top);
    if (r() < 0.6) house(b, x + 5, 52, Math.PI, 9, 10, pick([8.4, 9.8]), pick(styles), top);
  }
  // farmhouses between the towns
  for (let x = 140; x < X_FIN - 140; x += 120 + r() * 60) house(b, x, 38 + r() * 14, Math.PI, 9, 10, 7, pick(styles), top);
  // evergreens along the east bank (never on the rails or the telegraph line)
  for (let x = -880; x < 2650; x += 14 + r() * 16) {
    const z = 28 + r() * 70;
    if (Math.abs(x - TUB[0]) < 30 && z < TUB[1] + 30) continue; // keep the washtub corner clear
    prop(b, kit, pick(["tree_cone", "tree_cone", "tree"]), x, top, z, 7 + r() * 6, r() * 6);
  }
  // the far shore: a line of evergreens on the west bank
  for (let x = -880; x < 2650; x += 18 + r() * 18) {
    prop(b, kit, pick(["tree_cone", "tree"]), x, D0 + 3, FAR_Z - 8 - r() * 60, 9 + r() * 7, r() * 6);
  }
  b.build(root);
  setSightLines([]);
  return {};
};
