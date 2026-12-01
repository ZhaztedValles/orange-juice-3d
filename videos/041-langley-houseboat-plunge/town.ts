// The static sets of "The Houseboat Aerodrome" (our cartoon version): the wooded banks of the river; the houseboat
// (a dark hull, a long wooden shed with windows, the launching track on trestles along its flat roof, the spring
// tower at its back end, a railing around the deck); the hall of the Smithsonian with a desk; a street of houses for
// the newspapers; the sand and dunes of Kitty Hawk with a strip of sea; a country road between fields; and the dock of
// the golden end with its steamship. The river, the sky, the moving things and the cast are posed in world.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, grassHD, cobbleHD, planksHD, ctex } from "../../src/engine/paint";
import {
  WY, BANK_N, BANK_S, BANK_Y, HULL_X, HULL_Z, DECK, SHED_X0, SHED_X1, SHED_Z, ROOF, TRY, TR0, TR1, HALL_Z, STX, KHX, ROADZ,
  DOCKX, DOCK_Y, DOCK_Z, DESK, LAKEX,
} from "./story";

const DS = THREE.DoubleSide;
const grass = () => lam("lawn041", () => ({ map: grassHD() }));
const road = () => lam("road041", () => ({ map: cobbleHD() }));
const wood = () => lam("planks041", () => ({ map: planksHD() }));
const hull = () => lam("hull041", () => ({ color: "#4a3a34" }));
const hullBand = () => lam("hullBand041", () => ({ color: "#b8473a" }));
const iron = () => lam("iron041", () => ({ color: "#3b3a3e" }));
const beam = () => lam("beam041", () => ({ color: "#7a5236" }));
const mud = () => lam("mud041", () => ({ color: "#9c8a66" }));
const sand = () => lam("sand041", () => ({ color: "#e2d2a4" }));
const dirt = () => lam("dirt041", () => ({ color: "#b89c70" }));
/** the shed: weathered boards with a row of windows */
const shedTex = () => ctex("shed041", 512, 256, (g) => {
  g.fillStyle = "#c9b28a"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "rgba(90,64,40,0.35)"; for (let x = 0; x < 512; x += 32) g.fillRect(x, 0, 3, 256);
  for (let i = 0; i < 4; i++) {
    const x = 40 + i * 120;
    g.fillStyle = "#5a4030"; g.fillRect(x - 6, 70, 72, 84);
    g.fillStyle = "#2e3a4a"; g.fillRect(x, 76, 60, 72);
    g.fillStyle = "#c9b28a"; g.fillRect(x + 27, 76, 6, 72); g.fillRect(x, 108, 60, 6);
  }
});
const shed = () => lam("shedMat041", () => ({ map: shedTex() }));
/** the hall: pale plaster walls with painted panels, a dark wood floor */
const plasterTex = () => ctex("plaster041", 512, 512, (g) => {
  g.fillStyle = "#e6dcc6"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#c4b38f"; g.lineWidth = 10;
  g.strokeRect(60, 70, 392, 300);
  g.fillStyle = "#8a5a3e"; g.fillRect(0, 430, 512, 82);
  g.fillStyle = "#6a4430"; g.fillRect(0, 422, 512, 10);
});
const plaster = () => lam("plasterMat041", () => ({ map: plasterTex(), side: DS }));
const column = () => lam("column041", () => ({ color: "#efe6d2" }));
const desk = () => lam("desk041", () => ({ color: "#6a4630" }));
const green = () => lam("deskTop041", () => ({ color: "#3e6a4a" }));
/** the ship of the golden end */
const shipHull = () => lam("shipHull041", () => ({ color: "#2e2a30" }));
const shipWhite = () => lam("shipWhite041", () => ({ color: "#e8e0cc" }));
const funnel = () => lam("funnel041", () => ({ color: "#c8452e" }));

const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r1, r0, h, n);
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { g.translate(x, y, z); return g; };

/** the two banks along the river, a muddy edge, trees along them */
const banks = (b: Batch, kit: Kit) => {
  for (const s of [-1, 1]) {
    const z0 = s < 0 ? -420 : BANK_S, z1 = s < 0 ? -BANK_N : 420;
    b.add(boxGeo(V(-700, WY - 3, z0), V(700, BANK_Y, z1), 6), grass());
    b.add(boxGeo(V(-700, WY - 3, s < 0 ? -BANK_N : BANK_S - 4), V(700, 0.5, s < 0 ? -BANK_N + 4 : BANK_S), 4), mud());
  }
  const r = rng(1903);
  for (let x = -620; x <= 620; x += 9) {
    prop(b, kit, ["tree_oak", "tree_default", "tree_fat", "tree_detailed"][Math.floor(r() * 4)], x + r() * 5, BANK_Y, -BANK_N - 5 - r() * 18, 7 + r() * 4, r() * 6);
    if (r() < 0.6) prop(b, kit, ["tree_oak", "tree_default", "tree-high-round"][Math.floor(r() * 3)], x + r() * 5, BANK_Y, -BANK_N - 26 - r() * 30, 8 + r() * 5, r() * 6);
    prop(b, kit, ["tree_oak", "tree_default", "tree_fat"][Math.floor(r() * 3)], x + r() * 5, BANK_Y, BANK_S + 6 + r() * 20, 7 + r() * 4, r() * 6);
  }
};

/** the houseboat at the origin, with the launching track on its roof */
const houseboat = (b: Batch) => {
  b.add(boxGeo(V(-HULL_X, WY - 0.8, -HULL_Z), V(HULL_X, DECK - 0.2, HULL_Z), 2), hull());
  b.add(boxGeo(V(-HULL_X - 0.05, DECK - 0.55, -HULL_Z - 0.05), V(HULL_X + 0.05, DECK - 0.2, HULL_Z + 0.05)), hullBand());
  b.add(boxGeo(V(-HULL_X, DECK - 0.2, -HULL_Z), V(HULL_X, DECK, HULL_Z), 2), wood());
  // the shed
  b.add(boxGeo(V(SHED_X0, DECK, -SHED_Z), V(SHED_X1, ROOF, SHED_Z), 6), shed());
  b.add(boxGeo(V(SHED_X0 - 0.3, ROOF, -SHED_Z - 0.3), V(SHED_X1 + 0.3, ROOF + 0.25, SHED_Z + 0.3), 2), beam());
  // a door on the deck side
  b.add(boxGeo(V(-3.6, DECK, SHED_Z), V(-2.2, DECK + 2.3, SHED_Z + 0.06)), lam("door041", () => ({ color: "#5a3a26" })));
  // the deck railing: posts and a top rail on three sides
  for (let x = -HULL_X + 0.4; x <= HULL_X - 0.3; x += 2.4) for (const z of [-HULL_Z + 0.2, HULL_Z - 0.2])
    b.add(boxGeo(V(x - 0.06, DECK, z - 0.06), V(x + 0.06, DECK + 1.0, z + 0.06)), beam());
  for (const z of [-HULL_Z + 0.2, HULL_Z - 0.2]) b.add(boxGeo(V(-HULL_X + 0.3, DECK + 0.95, z - 0.07), V(HULL_X - 0.3, DECK + 1.07, z + 0.07)), beam());
  // the track: two rails on trestles along the roof, overhanging the front end of the shed
  for (const z of [-0.9, 0.9]) b.add(boxGeo(V(TR0, TRY - 0.22, z - 0.1), V(TR1, TRY, z + 0.1)), iron());
  b.add(boxGeo(V(TR0, TRY - 0.4, -1.1), V(TR1, TRY - 0.22, 1.1), 1.5), beam());
  for (let x = TR0 + 1; x <= TR1 - 0.5; x += 3) for (const z of [-1.0, 1.0])
    b.add(boxGeo(V(x - 0.12, ROOF + 0.25, z - 0.12), V(x + 0.12, TRY - 0.4, z + 0.12)), beam());
  // diagonal props under the overhang
  for (const z of [-1.0, 1.0]) {
    const g = boxGeo(V(-0.1, -1.6, -0.1), V(0.1, 1.6, 0.1)); g.rotateZ(-0.6); g.translate(SHED_X1 + 1.3, ROOF - 0.3, z);
    b.add(g, beam());
  }
  // the spring tower at the back of the track
  b.add(boxGeo(V(TR0 - 1.2, ROOF + 0.25, -1.3), V(TR0 + 0.4, TRY + 2.4, 1.3), 1.5), beam());
  b.add(at(cyl(0.45, 0.45, 2.2, 14), TR0 - 0.4, TRY + 1.2, 0), iron());
  // a little stair box from the deck to the roof at the back
  b.add(boxGeo(V(SHED_X0 - 1.6, DECK, -1.2), V(SHED_X0, ROOF, 1.2), 1.5), beam());
};

/** the hall: floor, back and side walls, columns, the desk, a few glass cases */
const hall = (b: Batch) => {
  const z0 = HALL_Z - 6, z1 = HALL_Z + 18;
  b.add(boxGeo(V(-11, -0.2, z0), V(11, 0, z1), 2), wood());
  b.add(boxGeo(V(-11, 0, z0 - 0.3), V(11, 10, z0), 6), plaster());
  for (const s of [-1, 1]) b.add(boxGeo(V(s > 0 ? 11 : -11.3, 0, z0), V(s > 0 ? 11.3 : -11, 10, z1), 6), plaster());
  b.add(boxGeo(V(-11.3, 10, z0 - 0.3), V(11.3, 10.3, z1)), plaster());
  for (const x of [-9, -5, 5, 9]) {
    b.add(at(cyl(0.38, 0.32, 9.2, 16), x, 4.8, z0 + 0.6), column());
    b.add(boxGeo(V(x - 0.55, 0, z0 + 0.05), V(x + 0.55, 0.4, z0 + 1.15)), column());
    b.add(boxGeo(V(x - 0.55, 9.4, z0 + 0.05), V(x + 0.55, 9.9, z0 + 1.15)), column());
  }
  // the desk
  const [dx, dz] = DESK;
  b.add(boxGeo(V(dx - 1.5, 0, dz - 0.5), V(dx + 1.5, 0.8, dz + 0.5)), desk());
  b.add(boxGeo(V(dx - 1.55, 0.8, dz - 0.55), V(dx + 1.55, 0.86, dz + 0.55)), green());
  // glass cases along the side walls (for the museum shot)
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const x = s * 8.6, z = HALL_Z + 3 + k * 4.5;
    b.add(boxGeo(V(x - 0.8, 0, z - 1.2), V(x + 0.8, 0.9, z + 1.2)), desk());
    b.add(boxGeo(V(x - 0.75, 0.9, z - 1.15), V(x + 0.75, 1.6, z + 1.15)), lam("glass041", () => ({ color: "#bcd4dc" })));
  }
};

/** a street of houses along z at x = STX, the cobbled road between them */
const street = (b: Batch) => {
  b.add(boxGeo(V(STX - 30, -0.3, -60), V(STX + 30, 0, 60), 2), road());
  let k = 0;
  for (let z = -40; z <= 30; z += 10.5) {
    house(b, STX - 9, z, Math.PI / 2, 10, 8, [7, 8.4, 9.8][k % 3], k, 0);
    house(b, STX + 9, z + 4, -Math.PI / 2, 10, 8, [8.4, 9.8, 7][k % 3], k + 3, 0);
    k++;
  }
  // a row of houses across the far end of the street
  for (let x = -10; x <= 10; x += 10.5) house(b, STX + x, -50, 0, 10, 8, 8.4, k++, 0);
};

/** Kitty Hawk: sand, dunes, a strip of sea behind them */
const kittyHawk = (b: Batch, kit: Kit) => {
  b.add(boxGeo(V(KHX - 200, -0.3, -50), V(KHX + 200, 0, 120), 4), sand());
  const r = rng(1217);
  for (let i = 0; i < 14; i++) {
    const g = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    const x = KHX - 160 + i * 24 + r() * 10, z = -26 - r() * 18;
    g.scale(14 + r() * 10, 3 + r() * 5, 8 + r() * 6); g.translate(x, -0.1, z);
    b.add(g, sand());
  }
  for (let i = 0; i < 26; i++) prop(b, kit, "grass_large", KHX - 150 + i * 12 + r() * 6, 0, -12 - r() * 8, 0.8 + r() * 0.5, r() * 6);
};

/** the country road of the analogy: fields, the road along x, fence posts, trees */
const countryRoad = (b: Batch, kit: Kit) => {
  b.add(boxGeo(V(-200, -0.3, ROADZ - 120), V(260, 0, ROADZ + 60), 6), grass());
  b.add(boxGeo(V(-200, 0, ROADZ - 2.2), V(260, 0.03, ROADZ + 2.2), 2), dirt());
  for (let x = -40; x < 120; x += 3.2) b.add(boxGeo(V(x - 0.08, 0, ROADZ - 3.4), V(x + 0.08, 1.1, ROADZ - 3.24)), beam());
  b.add(boxGeo(V(-40, 0.8, ROADZ - 3.38), V(120, 0.9, ROADZ - 3.26)), beam());
  const r = rng(1902);
  for (let x = -40; x < 160; x += 11) prop(b, kit, ["tree_oak", "tree_default", "tree_fat"][Math.floor(r() * 3)], x + r() * 5, 0, ROADZ - 14 - r() * 30, 6 + r() * 4, r() * 6);
};

/** the dock of the golden end and the steamship lying off it */
const dock = (b: Batch) => {
  b.add(boxGeo(V(DOCKX - 14, DOCK_Y - 0.25, DOCK_Z), V(DOCKX + 14, DOCK_Y, BANK_S - 2), 2), wood());
  for (let x = DOCKX - 13; x <= DOCKX + 13; x += 3.25) b.add(at(cyl(0.22, 0.22, 3.2, 10), x, DOCK_Y - 1.6, DOCK_Z + 0.3), beam());
  for (const x of [DOCKX - 8, DOCKX + 6]) b.add(at(cyl(0.25, 0.3, 0.7, 12), x, DOCK_Y + 0.35, DOCK_Z + 0.7), iron());
  // crates and barrels on the dock
  b.add(boxGeo(V(DOCKX - 9, DOCK_Y, DOCK_Z + 3), V(DOCKX - 7.6, DOCK_Y + 1.2, DOCK_Z + 4.4)), beam());
  b.add(boxGeo(V(DOCKX - 7.4, DOCK_Y, DOCK_Z + 3.4), V(DOCKX - 6.4, DOCK_Y + 0.9, DOCK_Z + 4.4)), beam());
};
/** the steamship (its own group: it sails off) */
export const ship = (b: Batch) => {
  b.add(boxGeo(V(-14, WY - 1.0, -3.4), V(12, WY + 2.4, 3.4), 2), shipHull());
  const bow = new THREE.CylinderGeometry(3.4, 3.4, 3.4, 3, 1, false, -Math.PI / 2, Math.PI);
  bow.scale(1.6, 1, 1); bow.translate(12, WY + 0.7, 0); b.add(bow, shipHull());
  b.add(boxGeo(V(-14, WY + 2.4, -3.4), V(12, WY + 2.6, 3.4), 2), wood());
  b.add(boxGeo(V(-9, WY + 2.6, -2.2), V(1, WY + 5.0, 2.2), 2), shipWhite());
  b.add(at(cyl(0.9, 0.9, 4.2, 18), -3.5, WY + 7.1, 0), funnel());
  b.add(at(cyl(0.95, 0.95, 0.8, 18), -3.5, WY + 8.8, 0), iron());
};

export type Town = { river: THREE.Group };

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), inside = new Batch(), boat = new Batch();
  setSightLines([]);
  houseboat(boat);
  hall(inside);
  dock(b);
  setSightLines(rays);
  banks(b, kit);
  street(b);
  kittyHawk(b, kit);
  countryRoad(b, kit);
  void LAKEX;
  b.build(root);
  inside.build(root, false);
  const river = new THREE.Group();
  boat.build(river);
  root.add(river);
  setSightLines([]);
  return { river };
};
