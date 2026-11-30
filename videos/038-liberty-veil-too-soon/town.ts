// Bedloe's Island, 1886 (our cartoon version): a square island of stone walls and grass in the harbor, the low stone
// terrace in its middle, the tall granite pedestal with its cornices, the wooden speakers' platform hung with
// red-white-blue bunting at the foot of the terrace, and the city's stone wharf with its houses far behind (CITY_Z).
// The statue, the flag, the water and the boats are built in world.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, quad, house } from "../../src/engine/build";
import { rng, stoneHD, grassHD, planksHD, ctex } from "../../src/engine/paint";
import { D0, WY, ISL, TER, TER_Y, P_TOP, PLAT_X, PLAT_Z0, PLAT_Z1, DECK, LECTERN, CITY_Z } from "./story";

export type Town = Record<string, never>;

export const granite = () => lam("granite038", () => ({ map: stoneHD("granite038", ["#c9bfae", "#c2b8a6", "#d0c6b4", "#b8ad9a"], "#9c917f") }));
const wallStone = () => lam("wall038", () => ({ map: stoneHD("wall038", ["#a9a091", "#a19888", "#b2a999", "#978e7f"], "#7c7467") }));
export const wood = () => lam("planks038", () => ({ map: planksHD() }));
/** bunting: red, white and blue stripes (one tile = 3 m wide) */
const buntTex = () => ctex("bunt038", 256, 64, (g) => {
  const c = ["#b8343a", "#f1ece0", "#2f4f8f"];
  for (let i = 0; i < 6; i++) { g.fillStyle = c[i % 3]; g.fillRect(i * 43, 0, 43, 64); }
  g.fillStyle = "rgba(0,0,0,0.12)"; for (let i = 0; i < 6; i++) g.fillRect(i * 43 + 36, 0, 7, 64);
});
const bunting = () => lam("bunting038", () => ({ map: buntTex() }));

/** both windings of a quad (seen from either side) */
export const quad2 = (b: Batch, m: THREE.Material, a: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, e: THREE.Vector3, u = 1, v = 1) => {
  b.add(quad(a, c, d, e, u, v), m); b.add(quad(e, d, c, a, u, v), m);
};

/** the granite pedestal on the terrace: a wide base, a cornice, a narrower upper part, a cap; P_TOP on top */
const pedestal = (b: Batch) => {
  const G = granite();
  b.add(boxGeo(V(-6.2, TER_Y, -6.2), V(6.2, TER_Y + 1.2, 6.2), 2), G);
  b.add(boxGeo(V(-5.5, TER_Y + 1.2, -5.5), V(5.5, D0 + 12, 5.5), 2), G);
  b.add(boxGeo(V(-6.1, D0 + 12, -6.1), V(6.1, D0 + 12.8, 6.1), 2), G);
  b.add(boxGeo(V(-4.6, D0 + 12.8, -4.6), V(4.6, P_TOP - 0.6, 4.6), 2), G);
  b.add(boxGeo(V(-5.1, P_TOP - 0.6, -5.1), V(5.1, P_TOP, 5.1), 2), G);
  // dark recessed panels on each face of the base part (the doors and windows of the real one, simplified)
  const dark = lam("pedDark038", () => ({ color: "#5d564c" }));
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(-1.4, TER_Y + 2.2, s * 5.5 - (s > 0 ? 0 : 0.06)), V(1.4, TER_Y + 6.4, s * 5.5 + (s > 0 ? 0.06 : 0))), dark);
    b.add(boxGeo(V(s * 5.5 - (s > 0 ? 0 : 0.06), TER_Y + 2.2, -1.4), V(s * 5.5 + (s > 0 ? 0.06 : 0), TER_Y + 6.4, 1.4)), dark);
    for (const x of [-2.6, 2.6]) b.add(boxGeo(V(x - 0.5, D0 + 13.4, s * 4.6 - (s > 0 ? 0 : 0.06)), V(x + 0.5, D0 + 14.4, s * 4.6 + (s > 0 ? 0.06 : 0))), dark);
  }
};

/** the speakers' platform: plank deck on posts, bunting along the front, a lectern, chairs */
const platform = (b: Batch) => {
  const W = wood(), x0 = -PLAT_X, x1 = PLAT_X;
  b.add(boxGeo(V(x0, DECK - 0.2, PLAT_Z0), V(x1, DECK, PLAT_Z1), 1.5), W);
  for (let x = x0 + 0.3; x <= x1 - 0.2; x += 2.6) for (const z of [PLAT_Z0 + 0.3, PLAT_Z1 - 0.3]) b.add(boxGeo(V(x - 0.12, D0, z - 0.12), V(x + 0.12, DECK - 0.2, z + 0.12)), W);
  // bunting skirt on the front and sides (just in front of the posts)
  quad2(b, bunting(), V(x0, D0 + 0.15, PLAT_Z1 + 0.04), V(x1, D0 + 0.15, PLAT_Z1 + 0.04), V(x1, DECK - 0.02, PLAT_Z1 + 0.04), V(x0, DECK - 0.02, PLAT_Z1 + 0.04), (x1 - x0) / 3, 1);
  for (const s of [-1, 1]) {
    const x = s * (PLAT_X + 0.04);
    quad2(b, bunting(), V(x, D0 + 0.15, PLAT_Z0), V(x, D0 + 0.15, PLAT_Z1), V(x, DECK - 0.02, PLAT_Z1), V(x, DECK - 0.02, PLAT_Z0), (PLAT_Z1 - PLAT_Z0) / 3, 1);
  }
  // a rail along the back with bunting
  b.add(boxGeo(V(x0, DECK, PLAT_Z0), V(x1, DECK + 0.08, PLAT_Z0 + 0.1)), W);
  // the lectern (front edge toward +z), draped
  const [lx, lz] = LECTERN, cloth = lam("lecternCloth038", () => ({ color: "#7a2a30" }));
  b.add(boxGeo(V(lx - 0.42, DECK, lz - 0.25), V(lx + 0.42, DECK + 1.05, lz + 0.25)), cloth);
  const top = boxGeo(V(lx - 0.5, DECK + 1.05, lz - 0.32), V(lx + 0.5, DECK + 1.13, lz + 0.32)); b.add(top, W);
  // chairs (seat + back) for the guests behind
  const C = lam("chair038", () => ({ color: "#5a3a26" }));
  for (const x of [-6.0, -4.0, -2.6, -1.2, 2.6, 5.8]) {
    b.add(boxGeo(V(x - 0.25, DECK + 0.45, 12.35), V(x + 0.25, DECK + 0.52, 12.85)), C);
    b.add(boxGeo(V(x - 0.25, DECK, 12.3), V(x + 0.25, DECK + 1.05, 12.38)), C);
    for (const dx of [-0.2, 0.2]) b.add(boxGeo(V(x + dx - 0.03, DECK, 12.75), V(x + dx + 0.03, DECK + 0.45, 12.81)), C);
  }
};

/** the city: a long stone wharf at CITY_Z (facing +z, the harbor), a cobbled street and a row of houses behind */
const city = (b: Batch) => {
  const S = wallStone(), z = CITY_Z;
  b.add(boxGeo(V(-260, WY - 3, z - 90), V(260, D0, z), 3), S);
  const r = rng(388);
  for (let x = -240; x < 240; x += 0) {
    const w = 9 + r() * 5, h = 8.4 + Math.floor(r() * 3) * 1.4;
    house(b, x + w / 2, z - 22 - r() * 2, 0, w, 9, h, Math.floor(r() * 8), D0);
    x += w + 0.6;
  }
  for (let x = -220; x < 240; x += 0) {
    const w = 10 + r() * 6, h = 9.8 + Math.floor(r() * 3) * 1.4;
    house(b, x + w / 2, z - 42 - r() * 3, 0, w, 9, h, Math.floor(r() * 8), D0);
    x += w + 1.5;
  }
  // bollards along the wharf edge
  const I = lam("iron038", () => ({ color: "#3a3836" }));
  for (let x = -60; x <= 60; x += 6) b.add(boxGeo(V(x - 0.18, D0, z - 1.0), V(x + 0.18, D0 + 0.7, z - 0.64)), I);
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), r = rng(1038);
  const grass = lam("lawn038", () => ({ map: grassHD() }));
  setSightLines([]);
  // the island: stone walls from the water, grass on top (the grass slab abuts the wall top, never overlaps)
  b.add(boxGeo(V(-ISL, WY - 3, -ISL), V(ISL, D0 - 0.3, ISL), 2), wallStone());
  b.add(boxGeo(V(-ISL + 0.6, D0 - 0.3, -ISL + 0.6), V(ISL - 0.6, D0, ISL - 0.6), 3), grass);
  // the terrace (the old star fort, simplified to a square) and its parapet
  b.add(boxGeo(V(-TER, D0, -TER), V(TER, TER_Y, TER), 2), wallStone());
  b.add(boxGeo(V(-TER, TER_Y, -TER), V(TER, TER_Y + 0.5, -TER + 0.6), 1), wallStone());
  for (const s of [-1, 1]) b.add(boxGeo(V(s > 0 ? TER - 0.6 : -TER, TER_Y, -TER), V(s > 0 ? TER : -TER + 0.6, TER_Y + 0.5, TER), 1), wallStone());
  pedestal(b);
  platform(b);
  city(b);
  setSightLines(rays);
  // a few trees on the island's back half; hedges along the walls
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, rr = 22 + r() * 9, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (z > 8) continue;
    prop(b, kit, ["tree_oak", "tree_default", "tree_fat"][i % 3], x, D0, z, 7 + r() * 3, r() * 6);
  }
  for (let x = -30; x <= 30; x += 7) prop(b, kit, "hedge", x, D0, ISL - 2.0, 0.9, 0);
  b.build(root);
  setSightLines([]);
  return {};
};
