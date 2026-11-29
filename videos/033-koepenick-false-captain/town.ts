// Koepenick in October 1906 (our cartoon version): a cobbled square along x, the brick town hall on the north side
// (a brick porch with stone columns, a dark oak door and three stone steps, a corner tower with a slate spire),
// houses on both sides, a junk dealer's cart to the east, the statue's stone plinth left of the steps, and the
// church tower with its clock at the west end. The cast and drawn props live in cast.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, house, setSightLines, Kit, Ray, boxGeo, quad } from "../../src/engine/build";
import { rng, ctex, cobbleHD, stoneHD, brick, rep } from "../../src/engine/paint";
import { D0, CLOCK, RISE, STEP_W, STEP_Z0, STEP_D, TOP_D, PLINTH, CART } from "./story";

/** the clock face: cream dial, 12 ticks, hands at the given time (hours) */
const clockTex = (hrs: number) => ctex(`clock033_${hrs}`, 256, 256, (g) => {
  g.fillStyle = "#2a2430"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
  g.fillStyle = "#f2ead6"; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill();
  g.strokeStyle = "#2a2430";
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.lineWidth = k % 3 ? 5 : 10; g.beginPath(); g.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); g.lineTo(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104); g.stroke(); }
  g.lineCap = "round";
  const ah = (hrs / 12) * Math.PI * 2, am = (hrs % 1) * Math.PI * 2;
  g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ah) * 58, 128 - Math.cos(ah) * 58); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(am) * 88, 128 - Math.cos(am) * 88); g.stroke();
  g.fillStyle = "#2a2430"; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill();
});
/** the town crest over the porch: a red and white shield with a gold key (unlit, so the side sun cannot grey it) */
const crestTex = () => ctex("crest033", 128, 128, (g) => {
  g.fillStyle = "#b9583c"; g.fillRect(0, 0, 128, 128);
  const sh = () => { g.beginPath(); g.moveTo(24, 18); g.lineTo(104, 18); g.lineTo(104, 70); g.quadraticCurveTo(104, 104, 64, 118); g.quadraticCurveTo(24, 104, 24, 70); g.closePath(); };
  g.fillStyle = "#241726"; g.save(); g.translate(64, 68); g.scale(1.12, 1.1); g.translate(-64, -68); sh(); g.fill(); g.restore();
  g.fillStyle = "#f2ead6"; sh(); g.fill();
  g.save(); sh(); g.clip(); g.fillStyle = "#c23a34"; g.fillRect(64, 0, 64, 128); g.restore();
  g.fillStyle = "#d8ac3a"; g.beginPath(); g.arc(64, 44, 11, 0, 7); g.fill(); g.fillRect(60, 50, 8, 46); g.fillRect(68, 80, 12, 6); g.fillRect(68, 90, 9, 6);
});

export type Town = { clock: THREE.MeshBasicMaterial };

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), r = rng(1033);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const cob = lam("cobble033", () => ({ map: cobbleHD() }));
  const stone = lam("stone033", () => ({ map: stoneHD("stone033", ["#c9bda6", "#bcae96", "#d3c6ae", "#b4a68e"], "#8f8270") }));
  const brk = lam("brick033", () => ({ map: rep(brick(), 1, 1) }));
  const trim = lam("trim033", () => ({ color: "#d9cdb2" }));
  const door = lam("door033", () => ({ color: "#4a3022" }));
  const brass = lam("brass033", () => ({ color: "#c9a23e" }));
  const slate = lam("slate033", () => ({ color: "#5f6a80" }));
  const unlit = (map: THREE.Texture) => new THREE.MeshBasicMaterial({ map, fog: true });

  // ================= the square and the town hall (the cameras look at them: built before the sight lines) =================
  setSightLines([]);
  b.add(boxGeo(V(-70, D0 - 1.5, -60), V(260, D0 + 0.04, 60), 3), cob);
  // the town hall: a tall brick house, a brick porch, a door at the top of three steps, a corner tower
  house(b, 0, -8.5, 0, 9, 9, 9.8, 7, D0);
  const zf = STEP_Z0;
  for (let k = 0; k < 3; k++) { // step k: height (k+1)*RISE, depth from the facade
    const dz = TOP_D + (2 - k) * STEP_D, y1 = D0 + (k + 1) * RISE, w = STEP_W + (2 - k) * 0.3;
    b.add(boxGeo(V(-w, D0, zf), V(w, y1, zf + dz), 1), stone);
  }
  const TY = D0 + 3 * RISE;
  b.add(boxGeo(V(-2.4, TY, zf), V(2.4, TY + 3.4, zf + 0.4), 1), brk);
  b.add(quad(V(-0.85, TY, zf + 0.41), V(0.85, TY, zf + 0.41), V(0.85, TY + 2.7, zf + 0.41), V(-0.85, TY + 2.7, zf + 0.41)), door);
  for (const [x0, x1, y0, y1] of [[-1.05, -0.85, TY, TY + 2.9], [0.85, 1.05, TY, TY + 2.9], [-1.05, 1.05, TY + 2.7, TY + 2.9]] as const)
    b.add(boxGeo(V(x0, y0, zf + 0.4), V(x1, y1, zf + 0.52), 1), trim);
  b.add(boxGeo(V(0.45, TY + 1.25, zf + 0.41), V(0.6, TY + 1.4, zf + 0.49), 1), brass);
  for (const s of [-1, 1]) { // the porch columns and their plinths
    const c = new THREE.CylinderGeometry(0.2, 0.22, 3.4, 14); c.translate(s * 1.75, TY + 1.7, zf + TOP_D - 0.3); b.add(c, stone);
    b.add(boxGeo(V(s * 1.75 - 0.3, TY, zf + TOP_D - 0.6), V(s * 1.75 + 0.3, TY + 0.18, zf + TOP_D), 1), stone);
  }
  b.add(boxGeo(V(-2.3, TY + 3.4, zf), V(2.3, TY + 3.75, zf + TOP_D), 1), trim);
  const ped = new THREE.BufferGeometry().setFromPoints([V(-2.4, TY + 3.75, zf + TOP_D), V(2.4, TY + 3.75, zf + TOP_D), V(0, TY + 5.0, zf + TOP_D)]);
  ped.setIndex([0, 1, 2]); ped.computeVertexNormals(); b.add(ped, lam("ped033", () => ({ color: "#b9583c" })));
  b.add(quad(V(-0.45, TY + 3.85, zf + TOP_D + 0.01), V(0.45, TY + 3.85, zf + TOP_D + 0.01), V(0.45, TY + 4.75, zf + TOP_D + 0.01), V(-0.45, TY + 4.75, zf + TOP_D + 0.01)), unlit(crestTex()));
  // the corner tower (east end of the hall): brick shaft, stone band, slate spire
  b.add(boxGeo(V(2.6, D0, -11.2), V(6.0, D0 + 17.5, -6.2), 2), brk);
  b.add(boxGeo(V(2.4, D0 + 15.0, -11.4), V(6.2, D0 + 15.6, -6.0), 1), trim);
  const tsp = new THREE.ConeGeometry(2.6, 7.5, 4); tsp.rotateY(Math.PI / 4); tsp.translate(4.3, D0 + 21.25, -8.7); b.add(tsp, slate);
  for (const x of [3.5, 5.1]) b.add(quad(V(x - 0.35, D0 + 12.2, -6.19), V(x + 0.35, D0 + 12.2, -6.19), V(x + 0.35, D0 + 14.0, -6.19), V(x - 0.35, D0 + 14.0, -6.19)), lam("twin033", () => ({ color: "#2a2a3a" })));
  // the statue's plinth
  const [px, ph, pz] = PLINTH;
  b.add(boxGeo(V(px - 0.7, D0, pz - 0.7), V(px + 0.7, D0 + 0.25, pz + 0.7), 1), stone);
  b.add(boxGeo(V(px - 0.5, D0 + 0.25, pz - 0.5), V(px + 0.5, D0 + ph, pz + 0.5), 1), stone);
  // the church tower closing the west end of the square, its clock facing east
  const [cx, cy, cz] = CLOCK;
  b.add(boxGeo(V(cx - 6, D0, cz - 3), V(cx, D0 + 22, cz + 3), 3), stone);
  const sp = new THREE.ConeGeometry(4.3, 9, 4); sp.rotateY(Math.PI / 4); sp.translate(cx - 3, D0 + 26.5, cz); b.add(sp, lam("spire033", () => ({ color: "#6f7890" })));
  for (const s of [-1, 1]) b.add(boxGeo(V(cx - 0.2, D0 + 19, cz + s * 1.4 - 0.5), V(cx + 0.01, D0 + 21, cz + s * 1.4 + 0.5), 1), lam("louvre033", () => ({ color: "#3a3440" })));
  const clock = new THREE.MeshBasicMaterial({ map: clockTex(11.5), fog: true });
  const cq = new THREE.Mesh(quad(V(cx + 0.02, cy - 1.6, cz + 1.6), V(cx + 0.02, cy - 1.6, cz - 1.6), V(cx + 0.02, cy + 1.6, cz - 1.6), V(cx + 0.02, cy + 1.6, cz + 1.6)), clock);
  root.add(cq);

  // the house of the analogy's door (shot 10 looks straight at it)
  house(b, -17, -8.5, 0, 8, 9, 8.4, 0, D0);
  setSightLines(rays);
  // houses: north side (fronts face +z), south side (fronts face -z)
  for (const x of [-27, 10.5, 19.5, 28.5, 37.5]) house(b, x, -8.5, 0, 8, 9, pick([7, 8.4, 9.8]), Math.floor(r() * 7), D0);
  for (const x of [-26, -17, -8, 1, 10, 19, 28, 37]) house(b, x, 12.5, Math.PI, 8, 9, pick([7, 8.4, 9.8]), Math.floor(r() * 7), D0);
  // trees beyond the houses
  for (let i = 0; i < 40; i++) prop(b, kit, pick(["tree_default", "tree_default", "tree_cone"]), -70 + r() * 140, D0, (r() < 0.5 ? -1 : 1) * (24 + r() * 40), 9 + r() * 6, r() * 6);
  prop(b, kit, "cart", CART[0], D0, CART[1], 1.6, 0.3);
  for (const [x, z] of [[-4.9, -3.3], [4.9, -3.3]] as const) prop(b, kit, "lantern", x, D0, z, 2.6, 0);
  b.build(root);
  setSightLines([]);
  return { clock };
};
