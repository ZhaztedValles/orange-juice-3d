// The Flannan Isles Mystery: small shared props (3D, ink-outlined by the world ink pass, cast shadows). Each returns a
// THREE.Group with its origin on the ground (or the waterline), front toward +z unless said otherwise:
//   ropeBox(broken)  the wooden box of mooring and landing ropes kept in the west landing crevice; broken = smashed
//                    open, lid off, planks split, ropes spilling out
//   lifeBuoy()       a red-and-white ring life buoy on a short line (hangs from its top)
//   rowboat()        the Hesperus's landing boat with four oars (bow toward +x, origin at the waterline)
//   wallClock()      the keepers' round wall clock; `userData.hands` = [hour, minute] pivots (rotation.z, clockwise < 0)
//   oilskinPeg()     one set of yellow oilskins (coat and sou'wester) hanging from a peg, for walls (origin at the peg)
//   slate()          the keepers' writing slate in a wooden frame (lean it, lay it flat)
import * as THREE from "three";
import { lam } from "../../../src/engine/build";

const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
const WOOD = "#9a6a3e", ROPE = "#c9a86a";

/** box of ropes, 1.4 x 0.8 x 0.8 m */
export const ropeBox = (broken: boolean) => {
  const g = new THREE.Group(), w = lam("fpBox", () => ({ color: WOOD })), dark = lam("fpBoxIn", () => ({ color: "#5a3c22" })), rope = lam("fpRope", () => ({ color: ROPE }));
  const iron = lam("fpBand", () => ({ color: "#3a3a40" }));
  if (!broken) {
    g.add(mesh(new THREE.BoxGeometry(1.4, 0.8, 0.8), w, 0, 0.4, 0));
    g.add(mesh(new THREE.BoxGeometry(1.46, 0.08, 0.86), dark, 0, 0.84, 0));          // lid
    for (const x of [-0.5, 0.5]) g.add(mesh(new THREE.BoxGeometry(0.06, 0.82, 0.84), iron, x, 0.41, 0));
    return g;
  }
  // smashed: base, two standing sides, one split side lying flat, the lid flung aside, coils and loose ropes
  g.add(mesh(new THREE.BoxGeometry(1.4, 0.08, 0.8), w, 0, 0.04, 0));
  const back = mesh(new THREE.BoxGeometry(1.4, 0.7, 0.06), w, 0, 0.4, -0.37); back.rotation.z = 0.08; g.add(back);
  const side = mesh(new THREE.BoxGeometry(0.06, 0.55, 0.8), w, -0.68, 0.3, 0); side.rotation.z = 0.25; g.add(side);
  const flat1 = mesh(new THREE.BoxGeometry(0.8, 0.05, 0.3), w, 0.5, 0.03, 0.75); flat1.rotation.y = 0.4; g.add(flat1);
  const flat2 = mesh(new THREE.BoxGeometry(0.6, 0.05, 0.28), w, -0.2, 0.03, 0.95); flat2.rotation.y = -0.3; g.add(flat2);
  const lid = mesh(new THREE.BoxGeometry(1.46, 0.08, 0.86), dark, 1.5, 0.15, 0.4); lid.rotation.set(0.2, 0.7, 0.5); g.add(lid);
  for (const [x, z, r] of [[-0.2, 0, 0.32], [0.35, 0.1, 0.28], [0.9, 0.9, 0.3], [-0.9, 0.7, 0.26]] as const) {
    const t = new THREE.TorusGeometry(r, 0.06, 6, 18); t.rotateX(Math.PI / 2); g.add(mesh(t, rope, x, 0.12, z));
  }
  // loose ends trailing away
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.2, 0.15, 0.2), new THREE.Vector3(0.9, 0.05, 0.6), new THREE.Vector3(1.6, 0.05, 1.3), new THREE.Vector3(2.4, 0.05, 1.5)]);
  g.add(mesh(new THREE.TubeGeometry(curve, 24, 0.05, 6), rope));
  const c2 = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.3, 0.15, 0.1), new THREE.Vector3(-1.0, 0.05, 0.8), new THREE.Vector3(-1.4, 0.05, 1.6)]);
  g.add(mesh(new THREE.TubeGeometry(c2, 18, 0.05, 6), rope));
  return g;
};

/** ring life buoy, 0.75 m across, red and white quarters, hanging from its top on a short line; origin at the line's top */
export const lifeBuoy = () => {
  const g = new THREE.Group();
  const red = lam("fpBuoyR", () => ({ color: "#d23a32" })), white = lam("fpBuoyW", () => ({ color: "#f3efe6" }));
  for (let k = 0; k < 4; k++) g.add(mesh(new THREE.TorusGeometry(0.3, 0.08, 8, 10, Math.PI / 2).rotateZ((k * Math.PI) / 2), k % 2 ? white : red, 0, -0.45, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.15, 4), lam("fpRope", () => ({ color: ROPE })), 0, -0.07, 0));
  return g;
};

/** clinker landing boat, 6 m, with four oars out; bow toward +x, origin at the waterline */
export const rowboat = () => {
  const g = new THREE.Group();
  const hg = new THREE.SphereGeometry(1, 22, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); hg.scale(3, 0.85, 0.95);
  const hull = new THREE.Mesh(hg, lam("fpHull", () => ({ color: "#f1ece0", side: THREE.DoubleSide }))); hull.position.y = 0.45; hull.castShadow = true; g.add(hull);
  const gun = new THREE.TorusGeometry(1, 0.06, 6, 30); gun.rotateX(Math.PI / 2); gun.scale(3, 1, 0.95);
  g.add(mesh(gun, lam("fpGun", () => ({ color: "#2f4f7a" })), 0, 0.45, 0));
  for (const x of [-1.2, 0, 1.2]) g.add(mesh(new THREE.BoxGeometry(0.25, 0.06, 1.7), lam("fpThwart", () => ({ color: WOOD })), x, 0.3, 0));
  const oarM = lam("fpOar", () => ({ color: "#c9a06a" }));
  for (const x of [-0.6, 0.6]) for (const s of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(x, 0.5, s * 0.9);
    const shaft = mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 6), oarM, 0, 0, s * 1.3); shaft.rotation.x = Math.PI / 2; o.add(shaft);
    o.add(mesh(new THREE.BoxGeometry(0.08, 0.02, 0.6), oarM, 0, 0, s * 2.7));
    o.rotation.x = s * -0.35; o.name = "oar"; g.add(o);
  }
  return g;
};

/** round wall clock, 0.4 m across, face toward +z; origin at the centre. userData.hands = [hour, minute] */
export const wallClock = () => {
  const g = new THREE.Group();
  const rim = new THREE.CylinderGeometry(0.22, 0.22, 0.08, 28); rim.rotateX(Math.PI / 2);
  g.add(mesh(rim, lam("fpClockRim", () => ({ color: "#5a3c22" }))));
  const face = new THREE.CircleGeometry(0.19, 28); g.add(mesh(face, lam("fpClockFace", () => ({ color: "#f6f1e4" })), 0, 0, 0.041));
  const tick = lam("fpTick", () => ({ color: "#2a2a30" }));
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.add(mesh(new THREE.BoxGeometry(0.015, 0.035, 0.01), tick, Math.sin(a) * 0.16, Math.cos(a) * 0.16, 0.045)); }
  const hands: THREE.Group[] = [];
  for (const [len, w] of [[0.1, 0.022], [0.15, 0.014]] as const) {
    const p = new THREE.Group(); p.position.z = 0.05; p.add(mesh(new THREE.BoxGeometry(w, len, 0.008), tick, 0, len / 2 - 0.01, 0)); g.add(p); hands.push(p);
  }
  g.userData.hands = hands;
  return g;
};

/** yellow oilskin coat and sou'wester hanging from a wall peg; hangs toward -y, front toward +z; origin at the peg */
export const oilskinPeg = () => {
  const g = new THREE.Group(), oil = lam("fpOil", () => ({ color: "#e3b23c" })), oilD = lam("fpOilD", () => ({ color: "#c4922c" }));
  g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 6).rotateX(Math.PI / 2), lam("fpPeg", () => ({ color: WOOD })), 0, 0, 0.06));
  const coat = new THREE.CylinderGeometry(0.2, 0.32, 1.05, 12, 1, false, 0, Math.PI); coat.rotateY(-Math.PI / 2); coat.scale(1, 1, 0.45);
  g.add(mesh(coat, oil, 0, -0.62, 0.05));
  g.add(mesh(new THREE.BoxGeometry(0.4, 0.08, 0.14), oilD, 0, -0.12, 0.06));                       // shoulders
  for (const s of [-1, 1]) { const sl = mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.7, 8), oilD, s * 0.25, -0.5, 0.08); sl.rotation.z = s * 0.12; g.add(sl); }
  const hat = new THREE.SphereGeometry(0.15, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); g.add(mesh(hat, oil, 0, 0.08, 0.12));
  const brim = new THREE.CylinderGeometry(0.24, 0.24, 0.02, 16); g.add(mesh(brim, oilD, 0, 0.08, 0.12));
  return g;
};

/** writing slate in a wooden frame, 0.4 x 0.3 m, face toward +z; origin at the centre */
export const slate = () => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.42, 0.32, 0.02), lam("fpSlateFr", () => ({ color: WOOD }))));
  g.add(mesh(new THREE.BoxGeometry(0.36, 0.26, 0.022), lam("fpSlate", () => ({ color: "#3a3f48" }))));
  const chalk = lam("fpChalk", () => ({ color: "#e6e4dc" }));
  for (let k = 0; k < 5; k++) g.add(mesh(new THREE.BoxGeometry(0.1 + (k % 3) * 0.06, 0.008, 0.002), chalk, -0.1 + (k % 2) * 0.03, 0.09 - k * 0.045, 0.012));
  return g;
};
