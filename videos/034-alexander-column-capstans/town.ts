// Palace Square in Saint Petersburg, 1832 (our cartoon version): a wide cobbled square, long rows of tall plastered
// facades on all four sides, trees beyond them. The pedestal, the shaft, the scaffold, the capstans, the sea and the
// analogy's wagon are built in world.ts (they move or come and go per shot). The cast lives in cast.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, house, setSightLines, Kit, Ray, boxGeo } from "../../src/engine/build";
import { rng, cobbleHD } from "../../src/engine/paint";
import { D0 } from "./story";

export type Town = Record<string, never>;

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), r = rng(1034);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const cob = lam("cobble034", () => ({ map: cobbleHD() }));

  // the cobbled square (it ends where the grass begins; the sea starts further west at SEA_X1)
  setSightLines([]);
  b.add(boxGeo(V(-90, D0 - 1.5, -90), V(90, D0 + 0.04, 90), 3), cob);
  setSightLines(rays);
  // the long facades around the square: north and south rows, west and east rows (fronts face the square)
  const styles = [1, 3, 5];
  for (let k = 0; k < 15; k++) {
    const x = -63 + k * 9;
    house(b, x, -64, 0, 9, 10, k % 3 === 1 ? 9.8 : 8.4, pick(styles), D0);
    house(b, x, 64, Math.PI, 9, 10, k % 3 === 1 ? 9.8 : 8.4, pick(styles), D0);
  }
  for (let k = 0; k < 13; k++) {
    const z = -54 + k * 9;
    house(b, -66, z, Math.PI / 2, 9, 10, k % 2 ? 9.8 : 8.4, pick(styles), D0);
    house(b, 66, z, -Math.PI / 2, 9, 10, k % 2 ? 9.8 : 8.4, pick(styles), D0);
  }
  // trees beyond the facades
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2, d = 82 + r() * 40;
    prop(b, kit, pick(["tree_default", "tree_default", "tree_cone"]), Math.cos(a) * d, D0, Math.sin(a) * d, 10 + r() * 6, r() * 6);
  }
  b.build(root);
  setSightLines([]);
  return {};
};
