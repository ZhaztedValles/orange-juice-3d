// The Frisian towns along the frozen canal (our cartoon version): Leeuwarden around the start and finish line at
// x = 0 (two rows of gabled houses on each bank), Franeker around FR_X, farmhouses, windmills and dark evergreens in
// the snow between them. Rows face the canal. The ice and the banks are built in world.ts; the cast lives in cast.ts.
import * as THREE from "three";
import { Batch, prop, house, setSightLines, Kit, Ray } from "../../src/engine/build";
import { rng } from "../../src/engine/paint";
import { TOP, CW, FR_X, STALL, SHIV, THIN_X } from "./story";

export type Town = Record<string, never>;

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), r = rng(1039);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  setSightLines(rays);
  const styles = [1, 3, 5, 2, 0];
  const row = (x0: number, x1: number, side: number, z0: number) => {
    for (let x = x0; x <= x1; x += 10.5) {
      house(b, x, side * z0, side > 0 ? Math.PI : 0, 9, 10, pick([7, 8.4, 9.8]), pick(styles), TOP);
      if (r() < 0.75) house(b, x + 5, side * (z0 + 16), side > 0 ? Math.PI : 0, 9, 10, pick([8.4, 9.8]), pick(styles), TOP);
    }
  };
  // Leeuwarden: both banks around the line
  row(-150, 90, 1, CW + 16); row(-150, 90, -1, CW + 16);
  // Franeker: both banks around FR_X (the bank where Paping lies is kept open in front of the houses)
  row(FR_X - 80, FR_X + 70, 1, CW + 18); row(FR_X - 80, FR_X + 70, -1, CW + 16);
  // farmhouses between the towns
  for (let x = 140; x < FR_X - 120; x += 90 + r() * 60) {
    const s = r() < 0.5 ? 1 : -1;
    if (Math.abs(x - SHIV[0]) < 30 || Math.abs(x - STALL[0]) < 30) continue;
    house(b, x, s * (CW + 30 + r() * 20), s > 0 ? Math.PI : 0, 10, 10, 7, pick(styles), TOP);
  }
  for (let x = FR_X + 160; x < 2000; x += 110 + r() * 60) {
    const s = r() < 0.5 ? 1 : -1;
    if (Math.abs(x - THIN_X) < 30) continue;
    house(b, x, s * (CW + 30 + r() * 20), s > 0 ? Math.PI : 0, 10, 10, 7, pick(styles), TOP);
  }
  // windmills on the polder
  for (const [x, z, yaw] of [[300, -34, 0.4], [420, 46, 2.6], [640, -52, 0.9], [980, 40, 2.2], [1540, -40, 0.5], [1660, 44, 2.8], [-260, 50, 2.4]] as const) {
    prop(b, kit, "windmill", x, TOP, z, 17, yaw);
  }
  // evergreens in the snow, never on the banks' edge
  for (let x = -600; x < 2000; x += 16 + r() * 22) {
    const s = r() < 0.5 ? 1 : -1, z = s * (CW + 22 + r() * 120);
    if (Math.abs(x) < 120 || Math.abs(x - FR_X) < 110) continue;
    if (Math.abs(x - SHIV[0]) < 14 && s > 0) continue;
    prop(b, kit, pick(["tree_cone", "tree_cone", "tree"]), x, TOP, z, 6 + r() * 6, r() * 6);
  }
  b.build(root);
  setSightLines([]);
  return {};
};
