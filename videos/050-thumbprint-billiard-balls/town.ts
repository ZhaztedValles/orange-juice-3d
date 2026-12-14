// Denmark Hill, 1902 (our cartoon version): a cobbled street along x. On its north side the smart villa at x = 0: a
// cream stucco block with a cornice, a porch with steps and real 3D windows (white frames, sills standing out of the
// wall); its ground-floor window at WIN has a freshly painted white sill (the sill top is a separate glossy material).
// Rows of brick and plaster houses either side of the villa and along the south side. The interiors are built in
// world.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, house, setSightLines, Kit, Ray, boxGeo } from "../../src/engine/build";
import { rng, cobbleHD, stoneHD } from "../../src/engine/paint";
import { D0, N_Z, SOUTH_Z, WIN, SILL_OUT } from "./story";

export type Town = Record<string, never>;

const stucco = () => lam("stucco050", () => ({ map: stoneHD("stucco050", ["#e8dcc0", "#e2d5b8", "#ebe0c6", "#ddd0b0"], "#c9b994") }));
const trim = () => lam("trim050", () => ({ color: "#f4f0e6" }));
const glass = () => lam("glass050", () => ({ color: "#34405a" }));
const dark = () => lam("dark050", () => ({ color: "#1f2430" }));
const door = () => lam("door050", () => ({ color: "#2f4a3a" }));
const roofM = () => lam("roof050", () => ({ color: "#5f6474" }));
/** the fresh paint of the hero sill: brighter than the frames */
export const wetPaint = () => lam("wet050", () => ({ color: "#fffdf6" }));

/** one 3D window in a wall facing +z at fz: centre x, sill top y, w x h opening; `open` = lower sash raised (a dark gap) */
const win3 = (b: Batch, x: number, y: number, fz: number, w: number, h: number, open = false, wet = false) => {
  const T = trim(), f = 0.1, o = 0.08;
  b.add(boxGeo(V(x - w / 2, y, fz - 0.05), V(x + w / 2, y + h, fz + 0.02)), glass());
  if (open) b.add(boxGeo(V(x - w / 2 + f, y + 0.02, fz - 0.04), V(x + w / 2 - f, y + 0.62, fz + 0.03)), dark());
  b.add(boxGeo(V(x - w / 2 - f, y, fz), V(x - w / 2, y + h, fz + o)), T);
  b.add(boxGeo(V(x + w / 2, y, fz), V(x + w / 2 + f, y + h, fz + o)), T);
  b.add(boxGeo(V(x - w / 2 - f, y + h, fz), V(x + w / 2 + f, y + h + f, fz + o)), T);
  b.add(boxGeo(V(x - w / 2, y + h * 0.5 - 0.03, fz), V(x + w / 2, y + h * 0.5 + 0.03, fz + 0.05)), T); // meeting rail
  b.add(boxGeo(V(x - 0.02, y, fz), V(x + 0.02, y + h, fz + 0.04)), T); // glazing bar
  // the sill: a slab standing out of the wall; the hero sill gets the wet top
  b.add(boxGeo(V(x - w / 2 - 0.18, y - 0.14, fz), V(x + w / 2 + 0.18, y - 0.02, fz + (wet ? SILL_OUT : 0.22))), T);
  b.add(boxGeo(V(x - w / 2 - 0.18, y - 0.02, fz), V(x + w / 2 + 0.18, y, fz + (wet ? SILL_OUT : 0.22))), wet ? wetPaint() : T);
  b.add(boxGeo(V(x - w / 2 - 0.2, y + h + f, fz), V(x + w / 2 + 0.2, y + h + f + 0.16, fz + 0.16)), T); // hood
};

/** the smart villa: front plane at fz facing +z, centred at cx */
const villa = (b: Batch, cx: number, fz: number) => {
  const S = stucco(), w = 14, d = 12, h = 9.6, z0 = fz - d;
  b.add(boxGeo(V(cx - w / 2, D0, z0), V(cx + w / 2, D0 + h, fz), 2), S);
  b.add(boxGeo(V(cx - w / 2 - 0.3, D0, z0 - 0.1), V(cx + w / 2 + 0.3, D0 + 0.5, fz + 0.12), 1), lam("plinth050", () => ({ color: "#b8a888" })));
  b.add(boxGeo(V(cx - w / 2 - 0.35, D0 + h, z0 - 0.35), V(cx + w / 2 + 0.35, D0 + h + 0.55, fz + 0.35), 1), trim()); // cornice
  b.add(boxGeo(V(cx - w / 2 - 0.2, D0 + 4.6, fz), V(cx + w / 2 + 0.2, D0 + 4.8, fz + 0.14), 1), trim()); // string course
  // a low hipped roof
  const r = new THREE.BufferGeometry(), y0 = D0 + h + 0.55, y1 = y0 + 2.6, L = cx - w / 2 - 0.35, R = cx + w / 2 + 0.35, F = fz + 0.35, B = z0 - 0.35;
  r.setAttribute("position", new THREE.Float32BufferAttribute([L, y0, F, R, y0, F, R - 3, y1, F - 3, L + 3, y1, F - 3, L, y0, B, R, y0, B, R - 3, y1, B + 3, L + 3, y1, B + 3], 3));
  r.setIndex([0, 1, 2, 0, 2, 3, 5, 4, 7, 5, 7, 6, 4, 0, 3, 4, 3, 7, 1, 5, 6, 1, 6, 2, 3, 2, 6, 3, 6, 7]);
  r.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
  r.computeVertexNormals(); b.add(r, roofM());
  // chimneys
  for (const x of [cx - 5, cx + 5]) b.add(boxGeo(V(x - 0.5, y0, z0 + 4), V(x + 0.5, y1 + 1.4, z0 + 5.2), 1), lam("chim050", () => ({ color: "#a2604a" })));
  // the porch: steps, two columns, a flat canopy, the front door
  b.add(boxGeo(V(cx - 2.0, D0, fz), V(cx + 2.0, D0 + 0.25, fz + 2.2), 1), S);
  b.add(boxGeo(V(cx - 1.6, D0 + 0.25, fz), V(cx + 1.6, D0 + 0.5, fz + 1.6), 1), S);
  for (const x of [cx - 1.3, cx + 1.3]) { const g = new THREE.CylinderGeometry(0.16, 0.18, 3.2, 14); g.translate(x, D0 + 0.5 + 1.6, fz + 1.35); b.add(g, trim()); }
  b.add(boxGeo(V(cx - 1.7, D0 + 3.7, fz), V(cx + 1.7, D0 + 3.95, fz + 1.7), 1), trim());
  b.add(boxGeo(V(cx - 0.6, D0 + 0.5, fz - 0.02), V(cx + 0.6, D0 + 2.9, fz + 0.06)), door());
  // the windows: ground floor (the hero window at WIN, lower sash raised) and the first floor
  for (const x of [cx - 5.0, cx - 3.0, WIN[0], WIN[0] + 2.0]) win3(b, x, D0 + 1.0, fz, 1.2, 1.8, x === WIN[0], x === WIN[0]);
  for (const x of [cx - 4.6, cx - 1.5, cx + 1.5, cx + 4.6]) win3(b, x, D0 + 5.6, fz, 1.1, 1.7);
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), r = rng(1050);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const cob = lam("cobble050", () => ({ map: cobbleHD() }));
  setSightLines([]);
  // the cobbled street and pavements between the two rows (the grass ground lies 1.5 m lower and is covered here)
  b.add(boxGeo(V(-110, D0 - 1.5, N_Z - 14), V(110, D0 + 0.04, SOUTH_Z + 12), 3), cob);
  villa(b, 0, N_Z);
  setSightLines(rays);
  const styles = [1, 2, 3, 5];
  // the north row either side of the villa
  for (const x0 of [-92, 12]) for (let k = 0; k < 9; k++) house(b, x0 + k * 9.2, N_Z - 5, 0, 9, 10, k % 3 === 1 ? 9.8 : 8.4, pick(styles), D0);
  // the south row
  for (let k = 0; k < 21; k++) house(b, -95 + k * 9.2, SOUTH_Z + 5, Math.PI, 9, 10, k % 3 === 2 ? 9.8 : 8.4, pick(styles), D0);
  // trees behind the rows
  for (let i = 0; i < 40; i++) {
    const x = -110 + r() * 220, z = r() < 0.5 ? N_Z - 26 - r() * 30 : SOUTH_Z + 22 + r() * 30;
    prop(b, kit, pick(["tree_default", "tree_default", "tree_cone"]), x, D0, z, 9 + r() * 5, r() * 6);
  }
  b.build(root);
  setSightLines([]);
  return {};
};
