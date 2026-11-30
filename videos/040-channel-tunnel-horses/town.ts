// The static sets of "The Tunnel for Horses" (our cartoon version): the white chalk cliffs of England with a grassy
// top and a beach at their foot; the imagined works (the coach ramp and its stone portal on the beach, the round stone
// island halfway with its inn, stable and ramp, the line of iron air chimneys standing out of the sea); and three
// interiors far away: the hall of the French legislature, the lamp-lit coach tunnel of 1802 and the concrete service
// tunnel of 1990. The sea, the sky, the moving things and the cast are posed in world.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, stoneHD, grassHD, cobbleHD, planksHD, ctex } from "../../src/engine/paint";
import {
  D0, WY, ISR, CLIFF_X, CY, BEACH_X0, BEACH_Y, RAMP_X0, RAMP_X1, RAMP_Y0, RAMP_W, ISL_PX, ISL_RX, INN, CHIMS, CHIM_H, CHIM_R,
  HALL_Z, TUN_Z, SVC_Z, TW, TWALL, TTOP, LAMP_Y, LAMP_DX, SR, SFLOOR, EASEL, CABINET,
} from "./story";

export type Town = { imagined: THREE.Group; real: THREE.Group; lamps: THREE.Vector3[] };

const DS = THREE.DoubleSide;
export const chalk = () => lam("chalk040", () => ({ map: stoneHD("chalk040", ["#eeeadf", "#e6e1d4", "#f3efe6", "#ddd7c8"], "#c9c2b0") }));
const stoneW = () => lam("wall040", () => ({ map: stoneHD("wall040", ["#a9a091", "#a19888", "#b2a999", "#978e7f"], "#7c7467") }));
const tunStone = () => lam("tunStone040", () => ({ map: stoneHD("tunStone040", ["#b5a58c", "#ab9a80", "#bcae96", "#a29178"], "#7d6e58"), side: DS }));
const sand = () => lam("sand040", () => ({ color: "#dccb9e" }));
const grass = () => lam("lawn040", () => ({ map: grassHD() }));
const road = () => lam("road040", () => ({ map: cobbleHD() }));
const wood = () => lam("planks040", () => ({ map: planksHD() }));
const iron = () => lam("iron040", () => ({ color: "#3b3a3e" }));
const ironRim = () => lam("ironRim040", () => ({ color: "#55525a" }));
const dark = () => lam("dark040", () => ({ color: "#1a1418" }));
/** the hall: pale plaster walls with painted panels, a red carpet, columns */
const plasterTex = () => ctex("plaster040", 512, 512, (g) => {
  g.fillStyle = "#e8dcc4"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#c9b896"; g.lineWidth = 10;
  g.strokeRect(60, 70, 392, 300);
  g.fillStyle = "#d8c8a8"; g.fillRect(0, 430, 512, 82);
  g.fillStyle = "#b8a27c"; g.fillRect(0, 422, 512, 10);
});
const plaster = () => lam("plasterMat040", () => ({ map: plasterTex(), side: DS }));
const carpet = () => lam("carpet040", () => ({ color: "#8e3a36", side: DS }));
const column = () => lam("column040", () => ({ color: "#efe6d2" }));
const bench = () => lam("bench040", () => ({ color: "#6a4630" }));
/** the 1990 tunnel: concrete segments, a dark rail-free floor */
const concreteTex = () => ctex("concrete040", 512, 512, (g) => {
  g.fillStyle = "#a7a49c"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(60,58,54,0.35)"; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 6, 512);
  g.fillStyle = "rgba(60,58,54,0.25)"; for (let i = 0; i < 3; i++) g.fillRect(0, i * 171 + 60, 512, 4);
});
const concrete = () => lam("concreteMat040", () => ({ map: concreteTex(), side: DS }));

const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r1, r0, h, n);
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { g.translate(x, y, z); return g; };

/** the white cliffs along x = CLIFF_X (face toward -x), the grass on top, the beach at their foot with the gap of the
 * ramp (filled in the real world) */
const cliffs = (b: Batch, real: Batch, imag: Batch) => {
  // the cliff face: a few slabs stepped a little so the face is not one flat wall
  for (let k = -6; k <= 6; k++) {
    const z0 = k * 50 - 25, z1 = z0 + 50, dx = ((k * 7919) % 5) * 0.9;
    b.add(boxGeo(V(CLIFF_X + dx, WY - 3, z0), V(CLIFF_X + 160, CY, z1), 6), chalk());
    b.add(boxGeo(V(CLIFF_X + dx, CY, z0), V(CLIFF_X + 160, CY + 0.6, z1), 4), grass());
  }
  // the beach, both sides of the ramp gap, and the gap filled in the real world
  b.add(boxGeo(V(BEACH_X0, WY - 2, -300), V(CLIFF_X + 1, BEACH_Y, -RAMP_W - 0.8), 4), sand());
  b.add(boxGeo(V(BEACH_X0, WY - 2, RAMP_W + 0.8), V(CLIFF_X + 1, BEACH_Y, 300), 4), sand());
  b.add(boxGeo(V(RAMP_X1, WY - 2, -RAMP_W - 0.8), V(CLIFF_X + 1, BEACH_Y, RAMP_W + 0.8), 4), sand());
  real.add(boxGeo(V(BEACH_X0, WY - 2, -RAMP_W - 0.8), V(RAMP_X1, BEACH_Y, RAMP_W + 0.8), 4), sand());
  // the ramp: a paved slope down between two stone walls to the portal
  const n = 8;
  for (let i = 0; i < n; i++) {
    const x0 = RAMP_X0 + ((RAMP_X1 - RAMP_X0) * i) / n, x1 = RAMP_X0 + ((RAMP_X1 - RAMP_X0) * (i + 1)) / n;
    const y1 = RAMP_Y0 + ((x1 - RAMP_X0) / (RAMP_X1 - RAMP_X0)) * (BEACH_Y - RAMP_Y0);
    imag.add(boxGeo(V(x0, WY - 2, -RAMP_W), V(x1, y1, RAMP_W), 2), road());
  }
  for (const s of [-1, 1]) imag.add(boxGeo(V(RAMP_X0 - 4, WY - 2, s > 0 ? RAMP_W : -RAMP_W - 0.8), V(RAMP_X1, BEACH_Y + 0.7, s > 0 ? RAMP_W + 0.8 : -RAMP_W), 1.5), stoneW());
  // the portal: a stone front with a dark opening, the tunnel going on under the sea toward -x
  const px = RAMP_X0 - 4;
  imag.add(boxGeo(V(px - 1.2, WY - 2, -RAMP_W - 3), V(px, RAMP_Y0 + 5.6, -RAMP_W + 0.2), 1.5), stoneW());
  imag.add(boxGeo(V(px - 1.2, WY - 2, RAMP_W - 0.2), V(px, RAMP_Y0 + 5.6, RAMP_W + 3), 1.5), stoneW());
  imag.add(boxGeo(V(px - 1.2, RAMP_Y0 + 3.8, -RAMP_W), V(px, RAMP_Y0 + 5.6, RAMP_W), 1.5), stoneW());
  imag.add(boxGeo(V(px - 1.4, RAMP_Y0 + 5.6, -RAMP_W - 3.3), V(px + 0.2, RAMP_Y0 + 6.1, RAMP_W + 3.3), 1.5), stoneW());
  imag.add(boxGeo(V(px - 6, WY - 2, -RAMP_W), V(px - 1.2, RAMP_Y0 + 3.8, RAMP_W)), dark());
  // the ramp floor carries on into the portal
  imag.add(boxGeo(V(px - 1.2, WY - 2, -RAMP_W), V(RAMP_X0, RAMP_Y0, RAMP_W), 2), road());
};

/** the round island halfway: a stone wall from the sea, grass on top, the inn, a stable, a road, its ramp */
const island = (b: Batch, kit: Kit) => {
  const wall = cyl(ISR + 1.5, ISR, D0 - WY + 2.5, 48); b.add(at(wall, 0, (D0 + WY - 2.5) / 2 - 0.3, 0), stoneW());
  const top = cyl(ISR - 0.4, ISR - 0.4, 0.3, 48); b.add(at(top, 0, D0 - 0.15, 0), grass());
  // the road: from the ramp across to the inn, cobbles laid on the grass
  b.add(boxGeo(V(-16, D0, -2.6), V(ISL_RX, D0 + 0.04, 2.6), 2), road());
  b.add(boxGeo(V(INN[0] - 3, D0, -2.6), V(INN[0] + 3, D0 + 0.04, INN[1] + 0.2), 2), road());
  // the ramp down into the island's portal (toward +x, where the tunnel comes in from England)
  const n = 6;
  for (let i = 0; i < n; i++) {
    const x0 = ISL_RX + ((ISL_PX - ISL_RX) * i) / n, x1 = ISL_RX + ((ISL_PX - ISL_RX) * (i + 1)) / n;
    const y0 = D0 - ((x0 - ISL_RX) / (ISL_PX - ISL_RX)) * 1.6;
    b.add(boxGeo(V(x0, D0 - 2.4, -2.6), V(x1, y0 + 0.04, 2.6), 2), road());
  }
  for (const s of [-1, 1]) b.add(boxGeo(V(ISL_RX, D0 - 2.4, s > 0 ? 2.6 : -3.3), V(ISL_PX + 1.2, D0 + 0.6, s > 0 ? 3.3 : -2.6), 1.5), stoneW());
  b.add(boxGeo(V(ISL_PX, D0 - 2, -3.3), V(ISL_PX + 1.2, D0 + 2.6, 3.3), 1.5), stoneW());
  b.add(boxGeo(V(ISL_PX - 0.05, D0 - 1.6, -2.2), V(ISL_PX + 0.01, D0 + 1.4, 2.2)), dark());
  // the inn (front toward +z) and a stable (open front with hay)
  b.add(boxGeo(V(6, D0, -15), V(16, D0 + 3.4, -14.6), 1.5), wood());
  b.add(boxGeo(V(6, D0 + 3.4, -15), V(16, D0 + 3.7, -10.5), 1.5), lam("stableRoof040", () => ({ color: "#8a4a36" })));
  for (const x of [6.2, 11, 15.8]) b.add(boxGeo(V(x - 0.15, D0, -10.8), V(x + 0.15, D0 + 3.4, -10.5)), wood());
  b.add(boxGeo(V(7, D0, -14.4), V(10, D0 + 0.9, -13)), lam("hay040", () => ({ color: "#d8b65a" })));
  // a little harbour wall with bollards on the south side
  for (let x = -12; x <= 12; x += 6) b.add(boxGeo(V(x - 0.2, D0, ISR - 2.2), V(x + 0.2, D0 + 0.8, ISR - 1.8)), iron());
  // a few trees and hedges at the back
  const r = rng(4040);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.05 + (i / 8) * 0.9), rr = 19 + r() * 6, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (Math.hypot(x - INN[0], z - INN[1]) < 13) continue;
    prop(b, kit, ["tree_oak", "tree_default", "tree_fat"][i % 3], x, D0, z, 6 + r() * 2.5, r() * 6);
  }
  for (let x = -20; x <= -6; x += 4) prop(b, kit, "hedge", x, D0, 9, 0.9, 0);
};

/** one iron air chimney standing out of the sea: rings, a flared top and a cap */
const chimney = (b: Batch, x: number, z: number) => {
  b.add(at(cyl(CHIM_R * 1.25, CHIM_R, 3, 24), x, WY + 0.5, z), ironRim());
  b.add(at(cyl(CHIM_R, CHIM_R * 0.9, CHIM_H, 24), x, WY + CHIM_H / 2, z), iron());
  for (let k = 1; k < 5; k++) b.add(at(cyl(CHIM_R * 0.97 + 0.08, CHIM_R * 0.97 + 0.08, 0.3, 24), x, WY + k * 3.2, z), ironRim());
  b.add(at(cyl(CHIM_R * 0.9, CHIM_R * 1.25, 1.0, 24), x, WY + CHIM_H + 0.5, z), ironRim());
  b.add(at(cyl(CHIM_R * 1.4, CHIM_R * 1.4, 0.25, 24), x, WY + CHIM_H + 1.6, z), iron());
  for (const s of [-1, 1]) b.add(boxGeo(V(x + s * 0.6 - 0.1, WY + CHIM_H + 1.0, z - 0.1), V(x + s * 0.6 + 0.1, WY + CHIM_H + 1.6, z + 0.1)), iron());
};

/** the hall: floor, back and side walls, columns, benches in rows, the easel and the cabinet with its drawer */
const hall = (b: Batch) => {
  const z0 = HALL_Z - 6, z1 = HALL_Z + 16;
  b.add(boxGeo(V(-11, -0.2, z0), V(11, 0, z1), 2), wood());
  b.add(boxGeo(V(-0.9, 0, z0), V(0.9, 0.02, z1)), carpet());
  b.add(boxGeo(V(-11, 0, z0 - 0.3), V(11, 9, z0), 6), plaster());
  for (const s of [-1, 1]) b.add(boxGeo(V(s > 0 ? 11 : -11.3, 0, z0), V(s > 0 ? 11.3 : -11, 9, z1), 6), plaster());
  b.add(boxGeo(V(-11.3, 9, z0 - 0.3), V(11.3, 9.3, z1)), plaster());
  for (const x of [-9, -5, 5, 9]) {
    b.add(at(cyl(0.38, 0.32, 8.2, 16), x, 4.3, z0 + 0.6), column());
    b.add(boxGeo(V(x - 0.55, 0, z0 + 0.05), V(x + 0.55, 0.4, z0 + 1.15)), column());
    b.add(boxGeo(V(x - 0.55, 8.4, z0 + 0.05), V(x + 0.55, 8.9, z0 + 1.15)), column());
  }
  // a dais under the back wall
  b.add(boxGeo(V(-7, 0, z0), V(7, 0.3, z0 + 2.2), 1.5), wood());
  // benches in rows facing the back wall
  for (let r = 0; r < 4; r++) for (const s of [-1, 1]) {
    const z = HALL_Z + 2 + r * 2.4, xa = s > 0 ? 1.0 : -6.5, xb = s > 0 ? 6.5 : -1.0;
    b.add(boxGeo(V(xa, 0.45, z), V(xb, 0.55, z + 0.6)), bench());
    b.add(boxGeo(V(xa, 0, z - 0.1), V(xb, 1.0, z)), bench());
  }
  // the easel: three legs and a ledge (the drawing itself is a card in cast.ts)
  const [ex, ez] = EASEL;
  for (const dx of [-0.55, 0.55]) b.add(boxGeo(V(ex + dx - 0.04, 0, ez - 0.04), V(ex + dx + 0.04, 2.5, ez + 0.04)), bench());
  b.add(boxGeo(V(ex - 0.04, 0, ez - 0.6), V(ex + 0.04, 2.4, ez - 0.52)), bench());
  b.add(boxGeo(V(ex - 0.7, 0.95, ez - 0.02), V(ex + 0.7, 1.02, ez + 0.12)), bench());
  // the cabinet (its drawer slides in world.ts)
  const [cx, cz] = CABINET;
  b.add(boxGeo(V(cx - 0.8, 0, cz - 0.4), V(cx + 0.8, 1.1, cz + 0.4)), bench());
  b.add(boxGeo(V(cx - 0.85, 1.1, cz - 0.45), V(cx + 0.85, 1.16, cz + 0.45)), lam("cabTop040", () => ({ color: "#4a2e20" })));
};

/** the coach tunnel of 1802 along x: paved road, stone walls, a vault of two slopes and a flat crown, lamps on both walls */
const tunnel1802 = (b: Batch, lamps: THREE.Vector3[]) => {
  const z = TUN_Z, x0 = -220, x1 = 60;
  b.add(boxGeo(V(x0, -0.3, z - TW), V(x1, 0, z + TW), 2), road());
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(x0, 0, s > 0 ? z + TW : z - TW - 0.4), V(x1, TWALL, s > 0 ? z + TW + 0.4 : z - TW), 2), tunStone());
    // the vault slope: a tilted slab from the wall top to the crown
    const g = boxGeo(V(x0, -0.15, -1.1), V(x1, 0.15, 1.1), 2);
    g.rotateX(s * 0.62); g.translate(0, TWALL + 0.62, z + s * (TW - 0.95));
    b.add(g, tunStone());
  }
  b.add(boxGeo(V(x0, TTOP - 0.1, z - 1.0), V(x1, TTOP + 0.2, z + 1.0), 2), tunStone());
  // the end walls (dark, far away beyond the fog of the lamps)
  for (let x = x0 + 4; x < x1 - 2; x += LAMP_DX) for (const s of [-1, 1]) {
    const lz = z + s * (TW - 0.3);
    b.add(boxGeo(V(x - 0.05, LAMP_Y - 0.55, s > 0 ? z + TW - 0.32 : z - TW + 0.22), V(x + 0.05, LAMP_Y - 0.15, s > 0 ? z + TW - 0.22 : z - TW + 0.32)), iron());
    b.add(boxGeo(V(x - 0.16, LAMP_Y - 0.2, lz - 0.16), V(x + 0.16, LAMP_Y - 0.14, lz + 0.16)), iron());
    b.add(boxGeo(V(x - 0.18, LAMP_Y + 0.28, lz - 0.18), V(x + 0.18, LAMP_Y + 0.34, lz + 0.18)), iron());
    lamps.push(V(x, LAMP_Y + 0.06, lz));
  }
};

/** the service tunnel of 1990: a concrete tube along x, a flat walkway, strip lights along the top; the rock wall with
 * its hole is built in world.ts (it opens) */
const tunnel1990 = (b: Batch) => {
  const z = SVC_Z, g = new THREE.CylinderGeometry(SR, SR, 120, 32, 1, true);
  g.rotateZ(Math.PI / 2); g.translate(0, SFLOOR + SR - 0.6, z);
  b.add(g, concrete());
  b.add(boxGeo(V(-60, SFLOOR - 0.2, z - 1.9), V(60, SFLOOR, z + 1.9), 2), lam("walk040", () => ({ color: "#6e6a64" })));
  // a pipe along the wall, a few cable brackets
  const pipe = new THREE.CylinderGeometry(0.12, 0.12, 120, 10); pipe.rotateZ(Math.PI / 2); pipe.translate(0, SFLOOR + 2.4, z - 2.15);
  b.add(pipe, lam("pipe040", () => ({ color: "#3e6a4a" })));
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), inside = new Batch(), ib = new Batch(), rb = new Batch(), lamps: THREE.Vector3[] = [];
  setSightLines([]);
  cliffs(b, rb, ib);
  hall(inside);
  tunnel1802(inside, lamps);
  tunnel1990(inside);
  house(ib, INN[0], INN[1] - 4.5, 0, 10, 8, 8.4, 2, D0);
  setSightLines(rays);
  island(ib, kit);
  for (const x of CHIMS) chimney(ib, x, 0);
  // bushes along the clifftop edge
  const r = rng(1802);
  for (let z = -60; z <= 60; z += 9) prop(b, kit, "plant_bushLarge", CLIFF_X + 3 + r() * 2, CY + 0.6, z + r() * 3, 1.2 + r() * 0.5, r() * 6);
  b.build(root);
  inside.build(root, false);
  const imagined = new THREE.Group(), real = new THREE.Group();
  ib.build(imagined); rb.build(real);
  root.add(imagined, real);
  setSightLines([]);
  return { imagined, real, lamps };
};
