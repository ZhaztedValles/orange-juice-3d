// The static sets of "The Lioness Who Wasn't There" (our cartoon version): a green hillside suburb with a road along x,
// villas with garden walls on both sides, a forest road branching north at FX into a deep wood, the open field east
// of the houses with the security camera on its pole, a chicken yard with a coop and a low fence behind a villa; and
// far away the governor's office (a long pale building with columns), its paved plaza, the podium and the picture
// board. The sky, the moving things and the cast are posed in world.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, grassHD, cobbleHD, planksHD, stoneHD, ctex } from "../../src/engine/paint";
import { RY, RW, FX, FOREST_Z, FIELD_X, SECCAM, COOP, OX, OFF_Z, BAR_Z, PODIUM, BOARD } from "./story";

const grass = () => lam("lawn042", () => ({ map: grassHD() }));
const asphalt = () => lam("asphalt042", () => ({ color: "#6e6a70" }));
const kerb = () => lam("kerb042", () => ({ color: "#cfc6b4" }));
const paving = () => lam("paving042", () => ({ map: cobbleHD() }));
const wood = () => lam("planks042", () => ({ map: planksHD() }));
const wallStone = () => lam("gardenWall042", () => ({ map: stoneHD("gw042") }));
const iron = () => lam("iron042", () => ({ color: "#3b3a3e" }));
const beam = () => lam("beam042", () => ({ color: "#7a5236" }));
const dirt = () => lam("dirt042", () => ({ color: "#b89c70" }));
const white = () => lam("white042", () => ({ color: "#efe8da" }));
const coopRoof = () => lam("coopRoof042", () => ({ color: "#9a4a3a" }));
/** the office front: pale stone with tall windows */
const officeTex = () => ctex("office042", 1024, 512, (g) => {
  g.fillStyle = "#e6dcc6"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 8; i++) {
    const x = 40 + i * 124;
    g.fillStyle = "#c4b38f"; g.fillRect(x - 8, 92, 76, 132); g.fillRect(x - 8, 292, 76, 150);
    g.fillStyle = "#3a4a5e"; g.fillRect(x, 100, 60, 116); g.fillRect(x, 300, 60, 134);
    g.fillStyle = "#e6dcc6"; g.fillRect(x + 27, 100, 6, 116); g.fillRect(x + 27, 300, 6, 134);
  }
  g.fillStyle = "#cfc3a8"; g.fillRect(0, 252, 1024, 14); g.fillRect(0, 0, 1024, 30);
});
const office = () => lam("officeMat042", () => ({ map: officeTex() }));
const column = () => lam("column042", () => ({ color: "#efe6d2" }));
/** the picture board: a grainy night still of a pale four-legged shape in grass (unlit, so it reads) */
export const boardTex = () => ctex("board042", 512, 384, (g, r) => {
  g.fillStyle = "#1e2a24"; g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#33463a"; g.fillRect(0, 210, 512, 174);
  g.fillStyle = "#c9b27a";
  g.beginPath(); g.ellipse(250, 220, 70, 30, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(330, 196, 26, 22, 0, 0, Math.PI * 2); g.fill();
  for (const x of [196, 216, 282, 300]) g.fillRect(x, 236, 12, 46);
  g.fillRect(170, 206, 14, 8); g.fillRect(150, 214, 24, 7);
  for (let i = 0; i < 9000; i++) { const v = Math.floor(r() * 120); g.fillStyle = `rgba(${v + 60},${v + 80},${v + 60},0.35)`; g.fillRect(r() * 512, r() * 384, 2, 2); }
  g.fillStyle = "#e8e2d2"; g.font = "bold 22px monospace"; g.fillText("CAM 3  22.11  21:14", 18, 32);
});

const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r1, r0, h, n);
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { g.translate(x, y, z); return g; };

/** ground tiles that abut (never stack): grass everywhere except the road strips, which are raised boxes */
const ground = (b: Batch) => {
  // the grass: four tiles around the road cross (main road along x at |z| < RW, forest road along z at |x - FX| < RW, z < -RW)
  b.add(boxGeo(V(-400, -0.4, RW), V(400, 0, 400), 6), grass());
  b.add(boxGeo(V(-400, -0.4, -400), V(FX - RW, 0, -RW), 6), grass());
  b.add(boxGeo(V(FX + RW, -0.4, -400), V(400, 0, -RW), 6), grass());
  // the roads: asphalt boxes with a kerb, 
  b.add(boxGeo(V(-400, -0.4, -RW), V(400, RY, RW), 4), asphalt());
  b.add(boxGeo(V(FX - RW, -0.4, -400), V(FX + RW, RY, -RW), 4), asphalt());
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(-400, 0, s * RW - 0.2), V(FX - RW, RY + 0.06, s * RW + 0.2)), kerb());
  }
  b.add(boxGeo(V(FX + RW, 0, -RW - 0.2), V(400, RY + 0.06, -RW + 0.2)), kerb());
  b.add(boxGeo(V(FX - RW, 0, RW - 0.2), V(400, RY + 0.06, RW + 0.2)), kerb());
};

/** villas with low garden walls along the road */
const villas = (b: Batch) => {
  let k = 0;
  for (let x = -76; x <= 18; x += 15.5) {
    house(b, x, -17, 0, 10, 9, [7, 8.4, 9.8][k % 3], k, 0);
    k++;
  }
  for (let x = -70; x <= 40; x += 15.5) {
    if (Math.abs(x - COOP[0]) < 6) { k++; continue; }
    house(b, x, 17.5, Math.PI, 10, 9, [8.4, 7, 9.8][k % 3], k + 2, 0);
    k++;
  }
  // garden walls with gaps for the gates
  for (const s of [-1, 1]) for (let x = -80; x < 44; x += 7.75) {
    if (s < 0 && x > FX - 8 && x < FX + 8) continue;
    if (s > 0 && (x < -12 || x > 0)) continue; // the south side keeps only the cat's wall: the other walls would block the road shots
    b.add(boxGeo(V(x + 0.6, 0, s * 6.2 - 0.25), V(x + 6.4, 1.0, s * 6.2 + 0.25), 2), wallStone());
  }
};

/** the forest: dense trees north of the edge, along both sides of the forest road */
const forest = (b: Batch, kit: Kit) => {
  const r = rng(2611);
  for (let x = -140; x <= 160; x += 6.5) for (let z = FOREST_Z - 2; z > -210; z -= 6.5) {
    const xx = x + r() * 4, zz = z - r() * 4;
    if (Math.abs(xx - FX) < RW + 2.5) continue;
    if (Math.hypot(xx - FX, zz - FOREST_Z) > 160) continue;
    prop(b, kit, ["tree_oak", "tree_default", "tree_fat", "tree_detailed", "tree-high-round", "tree_cone"][Math.floor(r() * 6)], xx, 0, zz, 8 + r() * 6, r() * 6);
  }
  // bushes along the edge
  for (let x = -120; x <= 120; x += 5) {
    if (Math.abs(x - FX) < RW + 3) continue;
    prop(b, kit, r() < 0.5 ? "plant_bushLarge" : "plant_bushDetailed", x + r() * 3, 0, FOREST_Z + 2 + r() * 3, 1.6 + r() * 0.8, r() * 6);
  }
  // gardens: a few trees behind the villas
  for (let x = -80; x <= 40; x += 9) {
    prop(b, kit, ["tree_oak", "tree_default", "tree-high-round"][Math.floor(r() * 3)], x + r() * 4, 0, -27 - r() * 8, 7 + r() * 3, r() * 6);
    if (Math.abs(x - COOP[0]) > 12) prop(b, kit, ["tree_oak", "tree_default", "tree_fat"][Math.floor(r() * 3)], x + r() * 4, 0, 30 + r() * 10, 7 + r() * 3, r() * 6);
  }
  // the far hills of trees beyond the field
  for (let z = -120; z < 120; z += 8) prop(b, kit, ["tree_oak", "tree_default", "tree_fat"][Math.floor(r() * 3)], FIELD_X + 70 + r() * 20, 0, z + r() * 4, 9 + r() * 5, r() * 6);
};

/** the security camera on its pole at the edge of the field */
const secCam = (b: Batch) => {
  const [x, y, z] = SECCAM;
  b.add(at(cyl(0.12, 0.1, y, 10), x, y / 2, z), iron());
  b.add(boxGeo(V(x - 0.1, y - 0.1, z - 0.1), V(x + 0.6, y + 0.05, z + 0.1)), iron());
  const box = boxGeo(V(-0.2, -0.2, -0.45), V(0.2, 0.2, 0.45)); box.rotateY(-1.25); box.rotateZ(-0.2); box.translate(x + 0.7, y - 0.15, z + 0.0);
  b.add(box, white());
};

/** the chicken yard: a low plank fence, the coop on legs with a ramp, a patch of earth */
const yard = (b: Batch) => {
  const [cx, , cz] = COOP;
  b.add(boxGeo(V(cx - 6, 0, cz - 5), V(cx + 6, 0.02, cz + 5), 2), dirt());
  for (let x = cx - 6; x <= cx + 6; x += 1.5) for (const z of [cz - 5, cz + 5]) b.add(boxGeo(V(x - 0.05, 0, z - 0.05), V(x + 0.05, 0.9, z + 0.05)), beam());
  for (const z of [cz - 5, cz + 5]) b.add(boxGeo(V(cx - 6, 0.55, z - 0.04), V(cx + 6, 0.68, z + 0.04)), beam());
  // the coop
  const x0 = cx - 3.2, x1 = cx - 0.6, z0 = cz + 0.6, z1 = cz + 3.0;
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]] as const) b.add(boxGeo(V(x - 0.08, 0, z - 0.08), V(x + 0.08, 0.7, z + 0.08)), beam());
  b.add(boxGeo(V(x0, 0.7, z0), V(x1, 2.0, z1), 2), wood());
  const roof = boxGeo(V(x0 - 0.3, 2.0, z0 - 0.3), V(x1 + 0.3, 2.15, z1 + 0.3)); b.add(roof, coopRoof());
  b.add(boxGeo(V(x0 + 0.9, 0.9, z0 - 0.03), V(x0 + 1.6, 1.6, z0)), lam("coopDoor042", () => ({ color: "#3a2a22" })));
  const ramp = boxGeo(V(-0.35, -0.03, -0.9), V(0.35, 0.03, 0.9)); ramp.rotateX(-0.45); ramp.translate(x0 + 1.25, 0.38, z0 - 0.8); b.add(ramp, wood());
};

/** the barrier across the forest road: two posts and a red-and-white bar */
const barTex = () => ctex("bar042", 256, 32, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#efe8da" : "#c8352e"; g.fillRect(i * 32, 0, 32, 32); }
});
const barrier = (b: Batch) => {
  for (const s of [-1, 1]) b.add(boxGeo(V(FX + s * (RW + 0.3) - 0.12, 0, BAR_Z - 0.12), V(FX + s * (RW + 0.3) + 0.12, 1.1, BAR_Z + 0.12)), iron());
  b.add(boxGeo(V(FX - RW - 0.4, 0.85, BAR_Z - 0.08), V(FX + RW + 0.4, 1.05, BAR_Z + 0.08)), lam("barMat042", () => ({ map: barTex() })));
};

/** the governor's office: a long building with a portico, a paved plaza, the podium and the picture board */
const govOffice = (b: Batch, kit: Kit) => {
  b.add(boxGeo(V(OX - 60, 0, -60), V(OX + 60, 0.05, 40), 3), paving());
  b.add(boxGeo(V(OX - 24, 0, OFF_Z - 10), V(OX + 24, 13, OFF_Z), 13), office());
  b.add(boxGeo(V(OX - 25, 13, OFF_Z - 10.5), V(OX + 25, 14, OFF_Z + 0.6)), column());
  b.add(boxGeo(V(OX - 9, 0.05, OFF_Z), V(OX + 9, 0.5, OFF_Z + 3.2), 2), column());
  for (let x = OX - 8; x <= OX + 8; x += 3.2) b.add(at(cyl(0.45, 0.38, 9.0, 16), x, 0.5 + 4.5, OFF_Z + 2.4), column());
  b.add(boxGeo(V(OX - 9, 9.5, OFF_Z), V(OX + 9, 11, OFF_Z + 3.2)), column());
  // the podium with two microphones
  const [px, pz] = PODIUM;
  b.add(boxGeo(V(px - 0.55, 0.05, pz + 0.45), V(px + 0.55, 1.15, pz + 0.95)), lam("podium042", () => ({ color: "#5a3a2a" })));
  for (const dx of [-0.18, 0.18]) {
    const s = cyl(0.015, 0.015, 0.45, 6); s.rotateX(-0.5); s.translate(px + dx, 1.32, pz + 0.85); b.add(s, iron());
    b.add(at(new THREE.SphereGeometry(0.06, 10, 8), px + dx, 1.52, pz + 0.98), iron());
  }
  // the picture board on its easel (the picture itself is a separate unlit mesh in world.ts)
  const [bx, , bz] = BOARD;
  for (const dx of [-1.3, 1.3]) b.add(boxGeo(V(bx + dx - 0.06, 0.05, bz - 0.06), V(bx + dx + 0.06, 2.9, bz + 0.06)), beam());
  b.add(boxGeo(V(bx - 1.45, 1.1, bz - 0.12), V(bx + 1.45, 3.0, bz - 0.04)), beam());
  // planters along the plaza
  const r = rng(42);
  for (const x of [OX - 14, OX - 8, OX + 8, OX + 14]) prop(b, kit, "hedge", x, 0.05, OFF_Z + 5, 1.2, 0);
  for (let i = 0; i < 6; i++) prop(b, kit, ["tree_oak", "tree-high-round"][i % 2], OX - 40 + i * 16 + r() * 3, 0.05, 30 + r() * 6, 8 + r() * 3, r() * 6);
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): void => {
  const b = new Batch();
  setSightLines([]);
  ground(b);
  secCam(b);
  barrier(b);
  yard(b);
  villas(b);
  setSightLines(rays);
  forest(b, kit);
  govOffice(b, kit);
  b.build(root);
  setSightLines([]);
};
