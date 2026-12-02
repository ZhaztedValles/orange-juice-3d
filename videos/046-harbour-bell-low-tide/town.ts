// The static sets of "Puzzle: Someone Stole the Harbour Bell on Lantern Night" (our invented village of Gullhaven):
// the stone quay (land for z < 0), the harbour floor of wet mud south of it between two stone breakwaters, the sea bed
// beyond (the open sea is a plane above it), the bell frame's posts and beam, Agnes's net shed with its lit window,
// the bakery with its glowing shop window, lamp posts, bollards, lobster pots, the row of houses and the hill behind.
// The mud box ends where the sea bed begins (they abut, never overlap), and every water plane sits well clear of the
// ground under it, so nothing z-fights.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house, quad } from "../../src/engine/build";
import { rng, ctex, stoneHD, cobbleHD, planks } from "../../src/engine/paint";
import { MUD_Y, MUD_Z1, BELL, PIVOT_Y, SHED, BAKERY, LIGHT, V3 } from "./story";

/** wet harbour mud: grey-brown with pale sky-coloured puddles and darker ripples */
const mudTex = () => ctex("mud046", 256, 256, (g, r) => {
  g.fillStyle = "#6e604c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(60,50,40,.35)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 18 + r() * 40, 3 + r() * 5, 0.05, 0, 7); g.fill(); }
  for (let i = 0; i < 14; i++) { g.fillStyle = "rgba(190,196,210,.55)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 22, 4 + r() * 8, 0.1, 0, 7); g.fill(); }
});
export const mud = () => lam("mud046", () => ({ map: mudTex() }));
const stoneMat = () => lam("stone046", () => ({ map: stoneHD("st046", ["#b8ab92", "#a89a80", "#c4b8a0", "#9e927c"], "#7d7262") }));
const cobMat = () => lam("cob046", () => ({ map: cobbleHD() }));
const wood = () => lam("wood046", () => ({ color: "#7a5434" }));
const darkWood = () => lam("frame046", () => ({ color: "#9a6c42" }));
const shedMat = () => lam("shed046", () => ({ map: planks() }));
const roofMat = () => lam("sroof046", () => ({ color: "#5a4a48" }));
const iron = () => lam("iron046", () => ({ color: "#2e3036" }));
const grass = () => lam("grass046", () => ({ color: "#6f8a52" }));
const white = () => lam("white046", () => ({ color: "#ece6da" }));
const red = () => lam("red046", () => ({ color: "#b8403a" }));
const pot = () => lam("pot046", () => ({ color: "#8a6a44" }));
export const seaBed = () => lam("bed046", () => ({ color: "#4a4a40" }));

/** street lamp posts on the quay (their heads glow in the evening shots, world.ts) */
export const LAMPS: V3[] = [[-17, 0, -1.6], [22, 0, -1.6], [-4, 0, -9.6], [30, 0, -9.6]];
/** the warm windows (unlit, HDR in the evening so they bloom): [x0, x1, y0, y1, z] facing +z */
export const WINDOWS: [number, number, number, number, number][] = [
  [SHED[0] - 0.55, SHED[0] + 0.55, 1.0, 1.8, SHED[2] + 1.32],
  [BAKERY[0] + 0.4, BAKERY[0] + 2.6, 0.8, 2.3, BAKERY[2] + 4.03],
];

const ground = (b: Batch) => {
  // the quay and the land: stone paving to the quay edge (its south face is the quay wall above the mud)
  b.add(boxGeo(V(-400, MUD_Y - 1.4, -12), V(400, 0, 0), 3), stoneMat());
  b.add(boxGeo(V(-400, MUD_Y - 1.4, -400), V(400, 0, -12), 4), cobMat());
  // the harbour floor, then the sea bed (abutting at MUD_Z1)
  b.add(boxGeo(V(-400, MUD_Y - 1.4, 0), V(400, MUD_Y, MUD_Z1), 6), mud());
  b.add(boxGeo(V(-400, MUD_Y - 3, MUD_Z1), V(400, MUD_Y - 1.4, 900), 8), seaBed());
  // the breakwaters: two stone arms from the quay out to sea
  for (const x of [-36, 36]) b.add(boxGeo(V(x - 2, MUD_Y - 1.4, 0), V(x + 2, 0.3, 56), 3), stoneMat());
  // stone steps down the quay wall west of the bell
  for (let i = 0; i < 8; i++) b.add(boxGeo(V(-10.5, MUD_Y + i * 0.33 - 0.33, 0), V(-9.3, MUD_Y + i * 0.33, 0.35 + (7 - i) * 0.32), 2), stoneMat());
};
/** the bell frame: two posts and a beam; the bell and rope hang from the pivot (world.ts) */
const bellFrame = (b: Batch) => {
  const [x, , z] = BELL;
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(x + s * 1.15 - 0.13, 0, z - 0.13), V(x + s * 1.15 + 0.13, PIVOT_Y + 0.25, z + 0.13)), darkWood());
    b.add(boxGeo(V(x + s * 1.15 - 0.3, 0, z - 0.3), V(x + s * 1.15 + 0.3, 0.25, z + 0.3)), stoneMat());
  }
  b.add(boxGeo(V(x - 1.5, PIVOT_Y, z - 0.16), V(x + 1.5, PIVOT_Y + 0.3, z + 0.16)), darkWood());
  b.add(boxGeo(V(x - 1.6, PIVOT_Y + 0.3, z - 0.24), V(x + 1.6, PIVOT_Y + 0.42, z + 0.24)), darkWood());
};
/** Agnes's net shed: plank walls, a sloping roof, a door; the lit window is in WINDOWS */
const shed = (b: Batch) => {
  const [x, , z] = SHED;
  b.add(boxGeo(V(x - 1.8, 0, z - 1.3), V(x + 1.8, 2.5, z + 1.3), 2), shedMat());
  const r = new THREE.BoxGeometry(4.2, 0.16, 3.4); r.rotateX(-0.22); r.translate(x, 2.82, z); b.add(r, roofMat());
  b.add(quad(V(x + 0.8, 0, z + 1.31), V(x + 1.55, 0, z + 1.31), V(x + 1.55, 2.0, z + 1.31), V(x + 0.8, 2.0, z + 1.31)), darkWood());
  for (const [x0, x1, y0, y1] of [[-0.65, 0.65, 0.9, 1.0], [-0.65, 0.65, 1.8, 1.9], [-0.65, -0.55, 0.9, 1.9], [0.55, 0.65, 0.9, 1.9]])
    b.add(boxGeo(V(x + x0, y0, z + 1.3), V(x + x1, y1, z + 1.4)), white());
  // a barrel and floats by the door
  b.add(new THREE.CylinderGeometry(0.35, 0.32, 0.9, 12).translate(x - 1.3, 0.45, z + 1.8), wood());
};
/** the bakery front: frame round the glowing shop window */
const bakery = (b: Batch) => {
  const [x, , z] = BAKERY, fz = z + 4;
  for (const [x0, x1, y0, y1] of [[0.25, 2.75, 0.68, 0.8], [0.25, 2.75, 2.3, 2.45], [0.25, 0.4, 0.68, 2.45], [2.6, 2.75, 0.68, 2.45]])
    b.add(boxGeo(V(x + x0, y0, fz), V(x + x1, y1, fz + 0.12)), lam("bframe046", () => ({ color: "#3f6e55" })));
};
/** a lobster pot: a slatted half-barrel crate */
const lobsterPot = (b: Batch, x: number, y: number, z: number, yaw: number) => {
  const g = new THREE.CylinderGeometry(0.32, 0.32, 0.8, 10, 1, false, 0, Math.PI);
  g.rotateZ(Math.PI / 2); g.rotateY(yaw); g.translate(x, y, z);
  b.add(g, pot());
  const base = new THREE.BoxGeometry(0.8, 0.05, 0.64); base.rotateY(yaw); base.translate(x, y + 0.02, z); b.add(base, pot());
};
const lampPosts = (b: Batch) => {
  for (const [x, , z] of LAMPS) {
    b.add(new THREE.CylinderGeometry(0.08, 0.11, 3.8, 8).translate(x, 1.9, z), iron());
    b.add(boxGeo(V(x - 0.2, 3.8, z - 0.2), V(x + 0.2, 3.9, z + 0.2)), iron());
  }
};
/** the little lighthouse at the end of the east breakwater (its lamp glows in world.ts) */
const lighthouse = (b: Batch) => {
  const [x, y, z] = LIGHT;
  for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(1.55 - i * 0.12, 1.67 - i * 0.12, 2, 16).translate(x, y + 1 + i * 2, z), i % 2 ? red() : white());
  b.add(new THREE.CylinderGeometry(1.4, 1.4, 0.2, 16).translate(x, y + 8.1, z), iron());
  b.add(new THREE.ConeGeometry(1.1, 1.2, 16).translate(x, y + 9.9, z), red());
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): void => {
  const b = new Batch(), r = rng(4606);
  setSightLines([]);
  ground(b);
  bellFrame(b);
  shed(b);
  bakery(b);
  lampPosts(b);
  lighthouse(b);
  // bollards along the quay edge, lobster pots and coiled rope by Silas
  for (const x of [-22, -14, 4, 16, 26]) b.add(new THREE.CylinderGeometry(0.22, 0.26, 0.7, 10).translate(x, 0.35, -0.5), iron());
  lobsterPot(b, -7.0, 0, -2.4, 0.2); lobsterPot(b, -7.4, 0, -1.4, -0.3); lobsterPot(b, -7.1, 0.64, -1.9, 0.1);
  b.add(new THREE.TorusGeometry(0.35, 0.08, 6, 14).rotateX(Math.PI / 2).translate(-3.6, 0.08, -0.6), lam("rope046", () => ({ color: "#c8b080" })));
  // the hill behind the village (grass), its top far away
  const hill = new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); hill.scale(140, 34, 70); hill.translate(-30, -2, -110); b.add(hill, grass());
  setSightLines(rays);
  // the row of houses facing the quay (fronts at z = -11), the bakery among them
  let k = 0;
  for (let x = -44; x <= 44; x += 9.5 + r() * 1.5) {
    if (Math.abs(x - BAKERY[0]) < 5.5) continue;
    house(b, x, -15, 0, 8.5, 8, [7, 8.4, 9.8][k % 3], k, 0); k++;
  }
  house(b, BAKERY[0], BAKERY[2], 0, 9, 8, 8.4, 2, 0);
  // a second row up the slope, then trees on the hill
  for (let x = -60; x <= 40; x += 11 + r() * 3) { house(b, x, -34 - r() * 4, 0, 9, 8, [8.4, 7, 9.8][k % 3], k, 0); k++; }
  for (let i = 0; i < 50; i++) {
    const x = -150 + r() * 240, z = -60 - r() * 60;
    const y = 34 * Math.sqrt(Math.max(0, 1 - ((x + 30) / 140) ** 2 - ((z + 110) / 70) ** 2)) - 2.5;
    if (y < 1) continue;
    prop(b, kit, "tree_cone", x, y, z, 5 + r() * 4, r() * 6);
  }
  // houses along the far side of the breakwaters
  for (const x of [-52, -62, 52, 62]) house(b, x, -7, x < 0 ? Math.PI / 2 : -Math.PI / 2, 8, 8, 7, k++, 0);
  b.build(root);
  setSightLines([]);
};
