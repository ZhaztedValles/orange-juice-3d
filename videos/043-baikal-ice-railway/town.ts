// Baikal station on the west shore (our cartoon version): a station house and a row of railway cottages behind the
// line (north of it, facing the rails), a few cottages south of the line around the analogy's yard, dark evergreens
// on the land, and a scatter of evergreens far along the shore. The ice, the rails, the ferry and the huts are built in
// world.ts; the cast lives in cast.ts.
import * as THREE from "three";
import { Batch, prop, house, setSightLines, Kit, Ray } from "../../src/engine/build";
import { rng } from "../../src/engine/paint";
import { D0, TRAMP, PRINT } from "./story";

export type Town = Record<string, never>;

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), r = rng(1043), y = D0;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  setSightLines(rays);
  const styles = [1, 3, 5, 2];
  const clear = (x: number, z: number, cx: number, cz: number, d: number) => Math.hypot(x - cx, z - cz) > d;
  // the station house by the line, then the cottages behind it
  house(b, -32, 14, Math.PI, 16, 8, 7, 3, y);
  for (let x = -60; x >= -260; x -= 12) {
    house(b, x, 18, Math.PI, 9, 10, pick([7, 8.4]), pick(styles), y);
    if (r() < 0.7) house(b, x - 5, 34, Math.PI, 9, 10, pick([7, 8.4, 9.8]), pick(styles), y);
  }
  // south of the line: cottages facing the yard of the analogy (away from the shore and the print room)
  for (let x = -40; x >= -220; x -= 13) {
    if (clear(x, -52, TRAMP[0], TRAMP[1], 14)) house(b, x, -52, 0, 9, 10, pick([7, 8.4]), pick(styles), y);
  }
  // evergreens on the land (never on the rails, the yard, the shore drift or the print room)
  for (let x = -880; x < -12; x += 9 + r() * 12) {
    for (const side of [1, -1]) {
      const z = side * (44 + r() * 160);
      if (!clear(x, z, TRAMP[0], TRAMP[1], 16) || !clear(x, z, PRINT[0], PRINT[1], 30)) continue;
      prop(b, kit, pick(["tree_cone", "tree_cone", "tree"]), x, y, z, 7 + r() * 6, r() * 6);
    }
  }
  // a few trees right by the station and the yard
  for (const [x, z] of [[-48, 9], [-86, -28], [-54, -40], [-20, 26]] as const) prop(b, kit, "tree_cone", x, y, z, 8 + r() * 3, r() * 6);
  b.build(root);
  setSightLines([]);
  return {};
};
