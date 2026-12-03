// The static sets of "How Nadar Photographed the Pitch-Black Paris Catacombs": outside, a Paris street (cobbles, two
// rows of houses), Nadar's studio with its glass top floor, red sign and a window of framed pictures, the stone
// pavilion over the catacomb stairs, the battery cart with its rows of glass jars and the wires running in at the
// door, the wall fountain with its tap; inside, the catacomb set far to the east: a long quarry gallery with a flat
// rock ceiling, its walls lined with stacked bones to chest height, opening into a wider crypt room; the quarry cart,
// the electric lamp on its stand with a reflector, Nadar's camera on its tripod, the wires along the floor, the
// bucket under a dripping pipe. The catacomb's rock never casts a shadow (the light reaches inside). Ground pieces
// abut, never overlap.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house, kitClone } from "../../src/engine/build";
import { rng, ctex, stoneHD, cobbleHD, planks } from "../../src/engine/paint";
import { STUDIO, PAVILION, FOUNTAIN, CART, TUN, GW, CEIL, ROOM_Z0, ROOM_Z1, RW, GL, QCART, LAMP, CAMERA, V3 } from "./story";

const stoneMat = () => lam("stone048", () => ({ map: stoneHD("st048", ["#d2c4a6", "#c4b596", "#dccfb2", "#bcae90"], "#9a8c72") }));
const rockMat = () => lam("rock048", () => ({ map: stoneHD("rk048", ["#bfae8e", "#b2a282", "#c8b896", "#a89878"], "#8a7a60") }));
const cobMat = () => lam("cob048", () => ({ map: cobbleHD() }));
const boards = () => lam("boards048", () => ({ map: planks() }));
const wood = () => lam("wood048", () => ({ color: "#7a5434" }));
const iron = () => lam("iron048", () => ({ color: "#2e3036" }));
const brass = () => lam("brass048", () => ({ color: "#c89a3c" }));
const glass = () => lam("glass048", () => ({ color: "#9fcfc4" }));
const glassRoof = () => lam("glassroof048", () => ({ color: "#a9c8de" }));
const acid = () => lam("acid048", () => ({ color: "#5f9a8c" }));
const wire = () => lam("wire048", () => ({ color: "#1e1a1c" }));
const grass = () => lam("grass048", () => ({ color: "#7a8f5a" }));
/** stacked bones seen end-on: rows of round knuckle ends between bands of long bones, cream on dark gaps */
const bonesTex = () => ctex("bones048", 512, 256, (g, r) => {
  g.fillStyle = "#4a3e32"; g.fillRect(0, 0, 512, 256);
  for (let row = 0; row < 8; row++) {
    const y = 16 + row * 30;
    if (row % 3 === 2) { // a band of long bones lying along the wall
      for (let x = -20; x < 512; x += 60 + r() * 20) {
        g.fillStyle = ["#e6d8b8", "#dccca8", "#efe2c4"][Math.floor(r() * 3)];
        g.beginPath(); g.roundRect(x, y - 7, 64, 14, 7); g.fill();
        g.beginPath(); g.ellipse(x + 2, y, 9, 10, 0, 0, 7); g.ellipse(x + 62, y, 9, 10, 0, 0, 7); g.fill();
      }
      continue;
    }
    for (let x = 8 + (row % 2) * 9; x < 512; x += 17 + r() * 3) {
      g.fillStyle = ["#eadcbc", "#ddcfae", "#f2e6c8", "#d4c4a2"][Math.floor(r() * 4)];
      g.beginPath(); g.ellipse(x, y + (r() - 0.5) * 3, 8 + r() * 2, 9 + r() * 2, 0, 0, 7); g.fill();
      g.fillStyle = "rgba(120,100,80,.35)"; g.beginPath(); g.ellipse(x + 2, y + 2, 3, 3, 0, 0, 7); g.fill();
    }
  }
});
const bonesMat = () => lam("bones048", () => ({ map: bonesTex() }));
/** the studio sign: red board with a camera drawn in cream (unlit, so a side sun never greys it) */
const signTex = () => ctex("sign048", 512, 128, (g) => {
  g.fillStyle = "#a8323a"; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = "#f1e3b8"; g.lineWidth = 8; g.strokeRect(10, 10, 492, 108);
  g.fillStyle = "#f1e3b8"; g.fillRect(200, 40, 112, 60); g.fillRect(230, 28, 40, 14);
  g.fillStyle = "#a8323a"; g.beginPath(); g.arc(256, 70, 20, 0, 7); g.fill();
  g.fillStyle = "#f1e3b8"; g.beginPath(); g.arc(256, 70, 10, 0, 7); g.fill();
});
/** the studio window: framed sepia pictures of the catacombs (arches, a lamp's glare, workmen at a cart) */
const picsTex = () => ctex("pics048", 512, 256, (g, r) => {
  g.fillStyle = "#2a2226"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 4; i++) {
    const x = 18 + i * 124, y = 30;
    g.fillStyle = "#c89a3c"; g.fillRect(x - 8, y - 8, 108, 196);
    g.fillStyle = "#d9c49a"; g.fillRect(x, y, 92, 180);
    g.fillStyle = "#8a6a48"; g.beginPath(); g.moveTo(x + 10, y + 180); g.lineTo(x + 10, y + 60); g.quadraticCurveTo(x + 46, y + 20, x + 82, y + 60); g.lineTo(x + 82, y + 180); g.fill();
    g.fillStyle = "#e6d2a8"; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(x + 14 + (k % 7) * 11, y + 150 + Math.floor(k / 7) * 12, 4, 0, 7); g.fill(); }
    g.fillStyle = "#4a3426";
    if (i % 2 === 0) { g.fillRect(x + 30, y + 98, 12, 34); g.beginPath(); g.arc(x + 36, y + 92, 8, 0, 7); g.fill(); g.fillRect(x + 48, y + 116, 26, 14); }
    else { g.fillStyle = "#fff2cc"; g.beginPath(); g.arc(x + 46, y + 90, 10 + r() * 4, 0, 7); g.fill(); }
  }
});
const unlit = (key: string, tex: () => THREE.Texture) => {
  let m: THREE.MeshBasicMaterial | null = null;
  return () => (m ??= new THREE.MeshBasicMaterial({ map: tex(), fog: true }));
};
const signMat = unlit("sign048", signTex), picsMat = unlit("pics048", picsTex);

// ---------------- outside ----------------
const ground = (b: Batch) => {
  b.add(boxGeo(V(-400, -1, -11), V(400, 0, 11), 4), cobMat());
  b.add(boxGeo(V(-400, -1, -400), V(400, 0, -11), 3), stoneMat());
  b.add(boxGeo(V(-400, -1, 11), V(400, 0, 400), 3), stoneMat());
  // pavement kerbs
  for (const z of [-11, 10.8]) b.add(boxGeo(V(-400, 0, z), V(400, 0.12, z + 0.2)), stoneMat());
};
/** the studio's extras on its house front (z + 4): a glass top floor, the sign, the picture window */
const studio = (b: Batch, out: THREE.Object3D) => {
  const [x, , z] = STUDIO, fz = z + 4;
  b.add(boxGeo(V(x - 4.6, 8.4, z - 3.6), V(x + 4.6, 10.6, fz + 0.1)), glassRoof());
  for (let k = -4; k <= 4; k++) b.add(boxGeo(V(x + k * 1.1 - 0.06, 8.4, fz + 0.1), V(x + k * 1.1 + 0.06, 10.6, fz + 0.2)), iron());
  b.add(boxGeo(V(x - 4.6, 10.6, z - 3.6), V(x + 4.6, 10.75, fz + 0.2)), iron());
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), signMat()); sign.position.set(x, 6.9, fz + 0.16); out.add(sign);
  const pics = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), picsMat()); pics.position.set(x - 2.0, 1.75, fz + 0.14); out.add(pics);
  b.add(boxGeo(V(x - 3.85, 0.8, fz), V(x - 0.15, 2.7, fz + 0.12)), lam("frame048", () => ({ color: "#3f6e55" })));
};
/** the pavilion over the catacomb stairs: a small stone house with a dark doorway */
const pavilion = (b: Batch) => {
  const [x, , z] = PAVILION;
  b.add(boxGeo(V(x - 3, 0, z - 2.5), V(x - 0.8, 4.6, z + 2.5), 2), stoneMat());
  b.add(boxGeo(V(x + 0.8, 0, z - 2.5), V(x + 3, 4.6, z + 2.5), 2), stoneMat());
  b.add(boxGeo(V(x - 0.8, 2.6, z - 2.5), V(x + 0.8, 4.6, z + 2.5), 2), stoneMat());
  b.add(boxGeo(V(x - 0.8, 0, z - 2.5), V(x + 0.8, 2.6, z + 1.9)), lam("dark048", () => ({ color: "#1c1618" })));
  b.add(boxGeo(V(x - 3.3, 4.6, z - 2.8), V(x + 3.3, 5.0, z + 2.8)), stoneMat());
  // three steps visible inside the door, going down into the dark
  for (let i = 0; i < 3; i++) b.add(boxGeo(V(x - 0.8, 0.02, z + 1.9 - i * 0.35), V(x + 0.8, 0.06, z + 2.25 - i * 0.35)), lam("step048", () => ({ color: ["#8a7c66", "#5e5446", "#3e362e"][i] })));
};
/** the battery cart: a hand cart with two trays of glass jars (zinc rods, carbon blocks), wired in series */
export const JARS: V3[] = [];
for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) JARS.push([CART[0] - 1.05 + k * 0.42, 0.95, CART[2] - 0.45 + row * 0.42]);
const batteryCart = (b: Batch) => {
  const [x, , z] = CART;
  b.add(boxGeo(V(x - 1.4, 0.62, z - 0.75), V(x + 1.4, 0.72, z + 0.75)), boards());
  for (const s of [-1, 1]) b.add(boxGeo(V(x - 1.4, 0.72, z + s * 0.75 - 0.04), V(x + 1.4, 0.9, z + s * 0.75 + 0.04)), wood());
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 16).rotateX(Math.PI / 2).translate(x - 0.3, 0.5, z + s * 0.82), wood());
  b.add(boxGeo(V(x + 1.4, 0.64, z - 0.5), V(x + 2.6, 0.7, z - 0.44)), wood());
  b.add(boxGeo(V(x + 1.4, 0.64, z + 0.44), V(x + 2.6, 0.7, z + 0.5)), wood());
  for (const [jx, , jz] of JARS) {
    b.add(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 12).translate(jx, 0.93, jz), glass());
    b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.28, 12).translate(jx, 0.86, jz), acid());
    b.add(boxGeo(V(jx - 0.03, 1.0, jz - 0.03), V(jx + 0.03, 1.26, jz + 0.03)), iron());
  }
  for (let row = 0; row < 3; row++) b.add(boxGeo(V(x - 1.08, 1.24, z - 0.47 + row * 0.42), V(x + 1.08, 1.27, z - 0.43 + row * 0.42)), brass());
  // two wires from the cart along the cobbles and in at the pavilion door
  const [px, , pz] = PAVILION, dz = pz + 2.0;
  for (const off of [-0.12, 0.12]) {
    b.add(boxGeo(V(x + 1.2, 0.02, z + off - 0.025), V(px + off + 0.025, 0.05, z + off + 0.025)), wire());
    b.add(boxGeo(V(px + off - 0.025, 0.02, dz - 0.3), V(px + off + 0.025, 0.05, z + off + 0.025)), wire());
  }
};
/** the wall fountain on a house front (z + 0): a stone back, a basin, a brass spout; the bucket stands under it */
const fountain = (b: Batch) => {
  const [x, , z] = FOUNTAIN;
  b.add(boxGeo(V(x - 0.9, 0, z), V(x + 0.9, 2.3, z + 0.35)), stoneMat());
  b.add(boxGeo(V(x - 1.0, 2.3, z - 0.02), V(x + 1.0, 2.5, z + 0.45)), stoneMat());
  b.add(boxGeo(V(x - 0.8, 0, z + 0.35), V(x + 0.8, 0.45, z + 0.65)), stoneMat());
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8).rotateX(Math.PI / 2).translate(x, 1.45, z + 0.58), brass());
  b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 8).translate(x, 1.38, z + 0.8), brass());
  b.add(new THREE.SphereGeometry(0.1, 10, 8).translate(x, 1.52, z + 0.42), brass());
};

// ---------------- inside: the catacombs ----------------
const catacombs = (b: Batch) => {
  // floor: the gallery and the crypt room (abutting pieces)
  b.add(boxGeo(V(-GW, -0.3, -2), V(GW, 0, ROOM_Z0), 2), rockMat());
  b.add(boxGeo(V(-RW, -0.3, ROOM_Z0), V(RW, 0, ROOM_Z1), 2), rockMat());
  b.add(boxGeo(V(-GW, -0.3, ROOM_Z1), V(GW, 0, GL), 2), rockMat());
  // ceilings
  b.add(boxGeo(V(-GW - 1, CEIL, -2), V(GW + 1, CEIL + 0.6, ROOM_Z0), 2, true), rockMat());
  b.add(boxGeo(V(-RW - 1, CEIL + 0.3, ROOM_Z0), V(RW + 1, CEIL + 0.9, ROOM_Z1), 2, true), rockMat());
  b.add(boxGeo(V(-GW - 1, CEIL, ROOM_Z1), V(GW + 1, CEIL + 0.6, GL), 2, true), rockMat());
  // gallery walls (rock), bone stacks in front of them to chest height
  for (const [z0, z1] of [[-2, ROOM_Z0], [ROOM_Z1, GL]]) for (const s of [-1, 1]) {
    b.add(boxGeo(V(s > 0 ? GW : -GW - 1, 0, z0), V(s > 0 ? GW + 1 : -GW, CEIL, z1), 2), rockMat());
    b.add(boxGeo(V(s > 0 ? GW - 0.55 : -GW, 0, z0 + (z0 < 0 ? 2 : 0)), V(s > 0 ? GW : -GW + 0.55, 1.55, z1), 1.5), bonesMat());
    b.add(boxGeo(V(s > 0 ? GW - 0.6 : -GW, 1.55, z0 + (z0 < 0 ? 2 : 0)), V(s > 0 ? GW : -GW + 0.6, 1.68, z1)), stoneMat());
  }
  // crypt room walls: sides, and the end walls either side of the gallery openings
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(s > 0 ? RW : -RW - 1, 0, ROOM_Z0), V(s > 0 ? RW + 1 : -RW, CEIL + 0.3, ROOM_Z1), 2), rockMat());
    b.add(boxGeo(V(s > 0 ? RW - 0.6 : -RW, 0, ROOM_Z0 + 0.6), V(s > 0 ? RW : -RW + 0.6, 1.55, ROOM_Z1 - 0.6), 1.5), bonesMat());
    b.add(boxGeo(V(s > 0 ? RW - 0.65 : -RW, 1.55, ROOM_Z0 + 0.6), V(s > 0 ? RW : -RW + 0.65, 1.68, ROOM_Z1 - 0.6)), stoneMat());
    for (const [zw0, zw1, zb0, zb1] of [[ROOM_Z0 - 0.6, ROOM_Z0, ROOM_Z0, ROOM_Z0 + 0.6], [ROOM_Z1, ROOM_Z1 + 0.6, ROOM_Z1 - 0.6, ROOM_Z1]]) {
      const xa = s > 0 ? GW + 1 : -RW - 1, xb = s > 0 ? RW + 1 : -GW - 1;
      b.add(boxGeo(V(xa, 0, zw0), V(xb, CEIL + 0.3, zw1), 2), rockMat());
      b.add(boxGeo(V(s > 0 ? GW : -RW + 0.6, 0, zb0), V(s > 0 ? RW - 0.6 : -GW, 1.55, zb1), 1.5), bonesMat());
      b.add(boxGeo(V(s > 0 ? GW : -RW + 0.6, 1.55, zb0), V(s > 0 ? RW - 0.6 : -GW, 1.68, zb1)), stoneMat());
    }
  }
  // stone pillars propping the crypt's ceiling
  for (const [x, z] of [[-3.4, 33], [3.6, 30.5]]) b.add(boxGeo(V(x - 0.45, 0, z - 0.45), V(x + 0.45, CEIL + 0.3, z + 0.45), 2), stoneMat());
  // the stairs coming down at the near end (z < 0), and the far end of the gallery fading into the dark
  for (let i = 0; i < 7; i++) b.add(boxGeo(V(-GW, 0, -0.35 - i * 0.3), V(GW, 0.2 + i * 0.2, -0.05 - i * 0.3)), stoneMat());
  b.add(boxGeo(V(-GW, 0, GL), V(GW, CEIL, GL + 0.3)), lam("dark048", () => ({ color: "#1c1618" })));
  b.add(boxGeo(V(-GW, 0, -2.6), V(GW, CEIL, -2.2)), rockMat());
  // the wires along the floor, from the stairs to the lamp
  for (const off of [-0.1, 0.1]) {
    b.add(boxGeo(V(-1.5 + off - 0.02, 0.01, -0.4), V(-1.5 + off + 0.02, 0.04, LAMP[2] - 1.5)), wire());
    b.add(boxGeo(V(LAMP[0] + off - 0.02, 0.01, LAMP[2] - 1.5), V(-1.5 + off + 0.02, 0.04, LAMP[2] - 1.5 + 0.04)), wire());
    b.add(boxGeo(V(LAMP[0] + off - 0.02, 0.01, LAMP[2] - 1.5), V(LAMP[0] + off + 0.02, 0.04, LAMP[2])), wire());
  }
};
/** the electric lamp: a tall iron stand with a reflector dish turned toward the crypt (its glowing arc is world.ts's) */
export const LAMP_GLOW: V3 = [LAMP[0] + 0.25, 2.25, LAMP[2] + 0.25];
const lampStand = (b: Batch) => {
  const [x, , z] = LAMP;
  b.add(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 8).translate(x, 1.1, z), iron());
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; b.add(boxGeo(V(x + Math.cos(a) * 0.4 - 0.03, 0, z + Math.sin(a) * 0.4 - 0.03), V(x + Math.cos(a) * 0.05 + 0.03, 0.06, z + Math.sin(a) * 0.05 + 0.03)), iron()); }
  const dish = new THREE.CylinderGeometry(0.42, 0.12, 0.3, 16, 1, true);
  dish.rotateX(Math.PI / 2); dish.rotateY(Math.PI / 4); dish.translate(x + 0.1, 2.25, z + 0.1);
  b.add(dish, brass());
  b.add(boxGeo(V(x - 0.12, 2.05, z - 0.12), V(x + 0.12, 2.15, z + 0.12)), iron());
};
/** Nadar's camera on its tripod: a wooden box, a brass lens toward +z, three legs */
export const LENS_AT: V3 = [CAMERA[0], 1.45, CAMERA[2] + 0.55];
const tripodCamera = (b: Batch) => {
  const [x, , z] = CAMERA;
  b.add(boxGeo(V(x - 0.24, 1.25, z - 0.35), V(x + 0.24, 1.65, z + 0.3)), lam("camwood048", () => ({ color: "#8a5a34" })));
  b.add(boxGeo(V(x - 0.2, 1.29, z + 0.3), V(x + 0.2, 1.61, z + 0.36)), iron());
  b.add(new THREE.CylinderGeometry(0.09, 0.1, 0.24, 12).rotateX(Math.PI / 2).translate(x, 1.45, z + 0.46), brass());
  const top = V(x, 1.25, z);
  for (const [dx, dz] of [[-0.45, -0.3], [0.45, -0.3], [0, 0.5]]) {
    const foot = V(x + dx, 0, z + dz), d = top.clone().sub(foot), L = d.length();
    const leg = new THREE.CylinderGeometry(0.025, 0.035, L, 6); leg.translate(0, L / 2, 0);
    leg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); leg.translate(foot.x, foot.y, foot.z);
    b.add(leg, wood());
  }
};
/** the bucket under the dripping pipe in the crypt (local), and its pipe in the rock above */
export const CBUCKET: V3 = [0.2, 0, 33.4];
const pipe = (b: Batch) => {
  const [x, , z] = CBUCKET;
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8).translate(x, CEIL + 0.3 - 0.4, z), iron());
};
/** a few loose stones in the crypt */
const stones = (b: Batch, r: () => number) => {
  for (let i = 0; i < 9; i++) {
    const x = -RW + 1 + r() * (2 * RW - 2), z = ROOM_Z0 + 2 + r() * (ROOM_Z1 - ROOM_Z0 - 4), s = 0.18 + r() * 0.2;
    if (Math.abs(x - QCART[0]) < 1.8 && Math.abs(z - QCART[2]) < 1.6) continue;
    if (Math.abs(x - CAMERA[0]) < 1.2 && Math.abs(z - CAMERA[2]) < 1.2) continue;
    if (Math.abs(x - CBUCKET[0]) < 0.8 && Math.abs(z - CBUCKET[2]) < 0.8) continue;
    b.add(new THREE.DodecahedronGeometry(s, 0).translate(x, s * 0.7, z), stoneMat());
  }
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): void => {
  const b = new Batch(), r = rng(4806);
  setSightLines([]);
  ground(b);
  studio(b, root);
  pavilion(b);
  batteryCart(b);
  fountain(b);
  const hill = new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); hill.scale(160, 22, 50); hill.translate(10, -2, -150); b.add(hill, grass());
  setSightLines(rays);
  let k = 0;
  house(b, STUDIO[0], STUDIO[2], 0, 9.5, 8, 8.4, 1, 0);
  for (let x = -50; x <= 60; x += 9.5 + r() * 1.5) {
    if (Math.abs(x - STUDIO[0]) < 9) continue;
    if (Math.abs(x - PAVILION[0]) < 8) continue;
    house(b, x, -15, 0, 8.5, 8, [7, 8.4, 9.8][k % 3], k, 0); k++;
  }
  for (let x = -55; x <= 60; x += 9.5 + r() * 2) { house(b, x, 15, Math.PI, 9, 8, [8.4, 9.8, 7][k % 3], k, 0); k++; }
  for (let x = -70; x <= 70; x += 11 + r() * 3) { house(b, x, -36 - r() * 4, 0, 9, 8, [9.8, 8.4, 7][k % 3], k, 0); k++; }
  for (let i = 0; i < 30; i++) {
    const x = -140 + r() * 280, z = -90 - r() * 40;
    const y = 22 * Math.sqrt(Math.max(0, 1 - ((x - 10) / 160) ** 2 - ((z + 150) / 50) ** 2)) - 2.5;
    if (y < 1) continue;
    prop(b, kit, "tree_cone", x, y, z, 5 + r() * 4, r() * 6);
  }
  b.build(root);
  setSightLines([]);
  // the catacomb set (its own batch: its rock casts no shadow, so the light reaches inside)
  const tg = new THREE.Group(), tb = new Batch();
  catacombs(tb);
  lampStand(tb);
  tripodCamera(tb);
  pipe(tb);
  stones(tb, r);
  tb.build(tg, false);
  const qc = kitClone(kit, "cart", 1.0);
  if (qc) { qc.position.set(...QCART); qc.rotation.y = Math.PI / 2 + 0.25; tg.add(qc); }
  tg.position.set(...TUN);
  root.add(tg);
};
