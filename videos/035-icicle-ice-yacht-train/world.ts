// The whole place as one three.js scene: sky, the frozen Hudson (ice, the snowy east bank with the railway, the far
// shore), Poughkeepsie and Ossining (town.ts), the ice yacht Icicle, the small yachts, the Chicago Express (engine,
// tender, three cars), the flatcar with a second Icicle on it, the washtub of the analogy, clouds, foreground props
// and the cast. update(id, f, camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { Batch, V, lam, Kit, Ray, kitClone, setSightLines, boxGeo } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, cloudHD, beam, planks } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { buildTown, Town } from "./town";
import { stage } from "./cast";
import {
  FPS, D0, SHOTS, camAt, FOREGROUND, ShotDef, BANK_Z, BANK_H, RAIL_Z, RAIL_Y, FAR_Z, YZ, Y_HALF, PLANK, FLAT_X, TUB, SMALL,
  X_FIN, BOOM_A, raceT, trainX, yachtX, sailFill, heelAt, homeX,
} from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_cone", "tree", "lantern", "banner-red"];
export const loadKit = () => loadKenney(KENNEY);
const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
/** river ice: pale blue-grey with long skate scratches, a few cracks and frosty patches */
const iceTex = () => ctex("ice035", 256, 256, (g, r) => {
  g.fillStyle = "#a9bccb"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,172,192,.22)" : "rgba(214,226,236,.45)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 20 + r() * 50, 5 + r() * 14, (r() - 0.5) * 0.3, 0, 7); g.fill(); }
  g.lineCap = "round";
  for (let i = 0; i < 18; i++) {
    const x = r() * 256, y = r() * 256, L = 40 + r() * 120;
    g.strokeStyle = "rgba(225,235,244,.55)"; g.lineWidth = 1 + r() * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y + (r() - 0.5) * 12); g.stroke();
  }
  for (let i = 0; i < 4; i++) {
    let x = r() * 256, y = r() * 256; g.strokeStyle = "rgba(110,135,160,.35)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 40; y += 8 + r() * 14; g.lineTo(x, y); }
    g.stroke();
  }
});
/** fresh snow: near-white with faint blue-grey drifts and sparkles */
const snowTex = () => ctex("snow035", 256, 256, (g, r) => {
  g.fillStyle = "#cdd4de"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? "rgba(165,178,204,.18)" : "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 4 + r() * 10, r() * 3, 0, 7); g.fill(); }
});
/** sail canvas: warm cream with vertical cloth seams and a darker leech band */
const sailTex = () => ctex("sail035", 256, 256, (g) => {
  g.fillStyle = "#f0e6cf"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(150,128,96,.45)"; g.lineWidth = 2;
  for (let x = 18; x < 256; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.fillStyle = "rgba(170,146,110,.35)"; g.fillRect(248, 0, 8, 256); g.fillRect(0, 0, 256, 6);
});
/** the red pennant at the masthead and the race flags (unlit: a side sun would grey them) */
const flagTex = (col: string) => ctex("flag035" + col, 64, 64, (g) => { g.fillStyle = col; g.fillRect(0, 0, 64, 64); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(0, 0, 64, 10); });

/** every lens position of the film looking at its subject: centre, sides and top of frame (houses there are left out) */
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a - 8; f < s.b + 8; f += 2) {
    const c = camAt(s.id, Math.max(0, f)), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = fw.length();
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4], [0, -0.85], [-0.6, -0.85], [0.6, -0.85], [0, -1], [-0.7, -1], [0.7, -1], [-1, -0.5], [1, -0.5], [-1, 0], [1, 0]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
};

const ropeGeo = (a: THREE.Vector3, b: THREE.Vector3, r = 0.045) => {
  const g = new THREE.CylinderGeometry(r, r, 1, 6, 1);
  const d = b.clone().sub(a), L = d.length();
  g.scale(1, L, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
};
const shadowAll = (o: THREE.Object3D) => o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r1, r0, h, n);
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { g.translate(x, y, z); return g; };
/** a cylinder lying along x */
const cylX = (r: number, len: number, x: number, y: number, z: number, n = 24) => { const g = new THREE.CylinderGeometry(r, r, len, n); g.rotateZ(Math.PI / 2); g.translate(x, y, z); return g; };
const MC = (k: string, c: string) => lam(k, () => ({ color: c }));
const box = (b: Batch, a: number[], c: number[], m: THREE.Material, tile = 1) => b.add(boxGeo(V(a[0], a[1], a[2]), V(c[0], c[1], c[2]), tile), m);

const timber = () => lam("timber035", () => ({ map: beam() }));
const wood = () => lam("planks035", () => ({ map: planks() }));
const iron = () => MC("iron035", "#34323a");
const brass = () => MC("brass035", "#b8924a");
const rope = () => MC("rope035", "#b89a6a");

/** a bilinear sail patch (u along the foot from the luff, v up), cambered by bulge(u, v) along local +z */
const sailGeo = (p00: number[], p10: number[], p01: number[], p11: number[], bulge: (u: number, v: number) => number, nu = 12, nv = 10) => {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), pos = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    const x = (1 - v) * ((1 - u) * p00[0] + u * p10[0]) + v * ((1 - u) * p01[0] + u * p11[0]);
    const y = (1 - v) * ((1 - u) * p00[1] + u * p10[1]) + v * ((1 - u) * p01[1] + u * p11[1]);
    pos.setXYZ(i, x, y, bulge(u, v));
  }
  g.computeVertexNormals();
  return g;
};
const MAST_X = 4.0, MAST_H = 16.5, BOOM_Y = 1.9, BOOM_L = 14.5;
type Yacht = { g: THREE.Group; hinge: THREE.Group; sails: THREE.Group[]; spars: THREE.Group[] };
/** an ice yacht (local: centre of the backbone on the ice, heading +x): backbone, runner plank, three runners, cockpit,
 *  mast, boom and gaff, mainsail and jib (or the sail furled on the boom). The body hangs from a hinge on the leeward
 *  runner (+z) so it can heel; the sails sit in groups at the mast whose z scale is the fill. */
const makeYacht = (sailUp: boolean, key: string): Yacht => {
  const g = new THREE.Group(), hinge = new THREE.Group(), body = new THREE.Group(), b = new Batch(), T = timber();
  hinge.position.z = PLANK; body.position.z = -PLANK; hinge.add(body); g.add(hinge);
  const dark = MC("ywood035", "#5a3e2a"), trim = MC("ytrim035", "#2f4a6a");
  box(b, [-Y_HALF, 0.62, -0.22], [Y_HALF, 1.0, 0.22], T);
  box(b, [2.1, 0.45, -PLANK], [2.9, 0.62, PLANK], T);
  for (const z of [-PLANK + 0.2, PLANK - 0.2]) {
    box(b, [1.2, 0.12, z - 0.12], [3.8, 0.45, z + 0.12], dark);
    box(b, [1.0, 0, z - 0.035], [4.0, 0.13, z + 0.035], iron());
  }
  box(b, [-10.6, 0.12, -0.1], [-8.8, 0.62, 0.1], dark);
  box(b, [-10.8, 0, -0.035], [-8.6, 0.13, 0.035], iron());
  // the cockpit tub at the stern
  box(b, [-10.4, 0.95, -1.1], [-7.6, 1.05, 1.1], wood());
  for (const z of [-1.1, 1.0]) box(b, [-10.4, 1.05, z], [-7.6, 1.5, z + 0.1], trim);
  for (const x of [-10.4, -7.7]) box(b, [x, 1.05, -1.1], [x + 0.1, 1.5, 1.1], trim);
  box(b, [-11.6, 1.05, -0.05], [-10.3, 1.15, 0.05], dark); // the tiller
  // the mast, its stays and the masthead pennant staff
  b.add(at(cyl(0.17, 0.12, MAST_H - 1.0, 12), MAST_X, 1.0 + (MAST_H - 1.0) / 2, 0), T);
  b.add(ropeGeo(V(MAST_X, MAST_H - 0.3, 0), V(Y_HALF - 0.1, 1.0, 0), 0.03), rope());
  for (const z of [-PLANK + 0.3, PLANK - 0.3]) b.add(ropeGeo(V(MAST_X, MAST_H - 0.6, 0), V(2.5, 0.62, z), 0.03), rope());
  b.add(ropeGeo(V(MAST_X, MAST_H - 0.3, 0), V(-8, 1.1, 0), 0.025), rope());
  b.build(body); shadowAll(body);
  const pen = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ map: flagTex("#c8402e"), side: THREE.DoubleSide }));
  pen.position.set(MAST_X - 0.8, MAST_H - 0.25, 0); body.add(pen);
  const sails: THREE.Group[] = [], spars: THREE.Group[] = [];
  const sp = new THREE.Group(), sb = new Batch();
  sp.position.set(MAST_X, 0, 0); body.add(sp); spars.push(sp);
  sb.add(cylX(0.1, BOOM_L, -BOOM_L / 2, BOOM_Y, 0, 10), T);
  if (sailUp) {
    const gl = Math.hypot(9.5, 3.5), gg = cylX(0.08, gl, 0, 0, 0, 8); gg.rotateZ(-Math.atan2(3.5, 9.5)); gg.translate(-4.75, 11.5 + 1.75, 0); sb.add(gg, T);
  } else {
    sb.add(cylX(0.36, BOOM_L - 1.2, -BOOM_L / 2 + 0.2, BOOM_Y + 0.4, 0, 14), MC("furl035", "#e8dcc0"));
  }
  sb.build(sp); shadowAll(sp);
  if (sailUp) {
    const sm = lam("sail035", () => ({ map: sailTex() })); sm.side = THREE.DoubleSide;
    const main = new THREE.Group(); main.position.set(MAST_X, 0, 0); body.add(main); sails.push(main);
    const mg = new THREE.Mesh(sailGeo([0, BOOM_Y + 0.08], [-BOOM_L + 0.3, BOOM_Y + 0.08], [-0.05, 11.4], [-9.4, 14.9], (u, v) => 1.7 * 16 * u * (1 - u) * v * (1 - v) * (1 - 0.35 * u)), sm);
    mg.castShadow = true; mg.receiveShadow = true; main.add(mg);
    const jib = new THREE.Group(); jib.position.set(MAST_X, 0, 0); body.add(jib); sails.push(jib);
    const jg = new THREE.Mesh(sailGeo([Y_HALF - MAST_X - 0.3, 1.15], [-2.4, 1.7], [0.1, MAST_H - 1.0], [0.1, MAST_H - 1.0], (u, v) => 0.9 * 4 * u * (1 - u) * (1 - v)), sm);
    jg.castShadow = true; jg.receiveShadow = true; jib.add(jg);
  }
  g.name = key;
  return { g, hinge, sails, spars };
};
const poseYacht = (y: Yacht, x: number, z: number, heel: number, fill: number, boom = BOOM_A, yaw = 0) => {
  y.g.position.set(x, D0, z); y.g.rotation.y = yaw;
  y.hinge.rotation.x = heel;
  y.sails.forEach((s, k) => { s.rotation.y = k ? boom * 0.75 : boom; s.scale.set(1, 1, Math.max(0.04, fill)); });
  y.spars.forEach((s) => { s.rotation.y = boom; });
};

type Veh = { g: THREE.Group; wheels: { o: THREE.Object3D; r: number }[] };
const wheel = (rad: number, hub: THREE.Material, spokes = 10) => {
  const w = new THREE.Group(), blk = iron();
  w.add(new THREE.Mesh(new THREE.TorusGeometry(rad - 0.05, 0.05, 6, 28), blk));
  w.add(new THREE.Mesh(new THREE.TorusGeometry(rad - 0.11, 0.03, 5, 28), hub));
  for (let i = 0; i < spokes; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2 * (rad - 0.11), 0.04), hub); s.rotation.z = (i / spokes) * Math.PI; w.add(s); }
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 10), hub); c.rotation.x = Math.PI / 2; w.add(c);
  for (const m of w.children) m.castShadow = true;
  return w;
};
const wheels = (v: Veh, list: [number, number][], hub: THREE.Material, half = 0.78) => {
  for (const [wx, rr] of list) for (const sz of [-half, half]) { const w = wheel(rr, hub); w.position.set(wx, rr, sz); v.g.add(w); v.wheels.push({ o: w, r: rr }); }
};
/** the locomotive (local: rail top y = 0, heading +x, the smokebox front at x = 4.6) */
const makeLoco = (): Veh => {
  const v: Veh = { g: new THREE.Group(), wheels: [] }, b = new Batch();
  const green = MC("locoGreen035", "#2f5a46"), red = MC("locoRed035", "#8a3a2e"), steel = MC("steel035", "#c9ccd4");
  wheels(v, [[-1.0, 0.85], [-2.9, 0.85]], red);
  wheels(v, [[2.4, 0.42], [3.6, 0.42]], red, 0.72);
  box(b, [-5.2, 0.55, -0.75], [4.6, 0.85, 0.75], iron());
  b.add(cylX(0.72, 7.0, 0.1, 2.15, 0), green);
  for (const x of [-2.2, -0.4, 1.6]) b.add(cylX(0.745, 0.1, x, 2.15, 0), brass());
  b.add(cylX(0.78, 1.0, 4.1, 2.15, 0), iron());
  b.add(at(cyl(0.26, 0.26, 1.1, 16), 4.0, 3.4, 0), iron());
  b.add(at(cyl(0.3, 0.78, 1.1, 18), 4.0, 4.5, 0), iron());
  b.add(at(cyl(0.8, 0.8, 0.14, 18), 4.0, 5.1, 0), iron());
  b.add(at(cyl(0.4, 0.36, 0.7, 16), 0.4, 3.1, 0), brass());
  b.add(at(new THREE.SphereGeometry(0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0.4, 3.45, 0), brass());
  b.add(at(cyl(0.26, 0.22, 0.45, 12), 2.3, 3.0, 0), brass());
  box(b, [3.85, 2.95, -0.36], [4.6, 3.65, 0.36], red); // the headlamp box
  b.add(cylX(0.2, 0.06, 4.62, 3.3, 0, 16), MC("lamp035", "#f4e2a0"));
  // the cab: lower walls, window posts, back wall, roof
  box(b, [-5.2, 0.85, -1.25], [-3.0, 0.95, 1.25], wood());
  for (const z of [-1.25, 1.15]) {
    box(b, [-5.2, 0.95, z], [-3.0, 2.3, z + 0.1], red);
    for (const x of [-5.2, -4.15, -3.1]) box(b, [x, 2.3, z], [x + 0.1, 3.6, z + 0.1], red);
  }
  box(b, [-5.2, 0.95, -1.25], [-5.1, 2.3, 1.25], red);
  box(b, [-3.1, 0.95, -1.25], [-3.0, 3.6, 1.25], red);
  box(b, [-5.5, 3.6, -1.45], [-2.8, 3.8, 1.45], MC("roof035", "#3a3036"));
  // the pilot (cowcatcher): a beam and slanted bars
  box(b, [4.5, 0.7, -0.85], [4.75, 1.0, 0.85], red);
  for (let k = 0; k < 7; k++) { const z = -0.72 + k * 0.24; b.add(ropeGeo(V(4.65, 0.95, z), V(5.9, 0.1, z * 1.05), 0.05), red); }
  b.add(ropeGeo(V(5.9, 0.1, -0.8), V(5.9, 0.1, 0.8), 0.06), red);
  for (const z of [-0.98, 0.98]) {
    b.add(cylX(0.3, 1.1, 2.9, 1.0, z, 14), iron());
    box(b, [-3.0, 0.8, z * 1.02 - 0.04], [-0.9, 0.92, z * 1.02 + 0.04], steel);
  }
  b.add(at(cyl(0.2, 0.12, 0.35, 12), 1.6, 3.05, 0), brass()); // the bell
  b.build(v.g); shadowAll(v.g);
  return v;
};
const makeTender = (): Veh => {
  const v: Veh = { g: new THREE.Group(), wheels: [] }, b = new Batch(), green = MC("locoGreen035", "#2f5a46");
  wheels(v, [[-2.2, 0.42], [-1.2, 0.42], [1.2, 0.42], [2.2, 0.42]], iron(), 0.72);
  box(b, [-3.2, 0.55, -1.2], [3.2, 0.85, 1.2], iron());
  box(b, [-3.2, 0.85, -1.25], [3.2, 2.3, 1.25], green);
  box(b, [-3.25, 2.2, -1.3], [3.25, 2.35, 1.3], brass());
  const coal = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), MC("coal035", "#2a2628"));
  coal.scale.set(1.6, 0.5, 1.1); coal.position.set(1.4, 2.3, 0); v.g.add(coal);
  b.build(v.g); shadowAll(v.g);
  return v;
};
const makeCar = (k: number): Veh => {
  const v: Veh = { g: new THREE.Group(), wheels: [] }, b = new Batch(), body = MC(`car${k}035`, k % 2 ? "#8f3b30" : "#b5683a");
  const roofM = MC("roof035", "#3a3036"), win = MC("win035", "#3a3446"), cream = MC("carTrim035", "#e8dcbc");
  wheels(v, [[-6.3, 0.45], [-5.2, 0.45], [5.2, 0.45], [6.3, 0.45]], iron(), 0.72);
  box(b, [-7.8, 0.7, -1.3], [7.8, 1.0, 1.3], iron());
  box(b, [-7.8, 1.0, -1.4], [7.8, 3.4, 1.4], body);
  box(b, [-7.82, 2.0, -1.42], [7.82, 2.08, 1.42], cream);
  box(b, [-8.0, 3.4, -1.55], [8.0, 3.55, 1.55], roofM);
  box(b, [-7.2, 3.55, -0.8], [7.2, 3.95, 0.8], roofM);
  for (let i = 0; i < 10; i++) { const x = -6.7 + i * 1.4; box(b, [x, 2.15, -1.43], [x + 0.75, 2.95, 1.43], win); }
  for (const s of [-1, 1]) box(b, s < 0 ? [-8.5, 0.95, -1.2] : [7.8, 0.95, -1.2], s < 0 ? [-7.8, 1.05, 1.2] : [8.5, 1.05, 1.2], wood());
  b.build(v.g); shadowAll(v.g);
  return v;
};
/** the flatcar with the second Icicle on it, sail furled (local: rail top y = 0, deck top 1.25) */
const makeFlat = (): { v: Veh; y: Yacht } => {
  const v: Veh = { g: new THREE.Group(), wheels: [] }, b = new Batch();
  wheels(v, [[-9.6, 0.45], [-8.5, 0.45], [8.5, 0.45], [9.6, 0.45]], iron(), 0.72);
  box(b, [-11.5, 0.7, -1.3], [11.5, 1.0, 1.3], iron());
  box(b, [-11.5, 1.0, -1.4], [11.5, 1.25, 1.4], wood());
  for (const x of [-6, 2.5, 8]) box(b, [x - 0.4, 1.25, -0.6], [x + 0.4, 1.87, 0.6], timber()); // the cradles under the backbone
  b.build(v.g); shadowAll(v.g);
  const y = makeYacht(false, "icicle-flat");
  v.g.add(y.g);
  return { v, y };
};
/** the analogy's washtub corner on the bank: a tub, a stool, a clothesline with two sheets */
const makeTub = () => {
  const g = new THREE.Group(), b = new Batch(), T = timber();
  b.add(at(cyl(0.62, 0.55, 0.7, 24), 0, 0.35, 0), wood());
  for (const y of [0.12, 0.58]) b.add(at(cyl(0.64, 0.6, 0.06, 24), 0, y, 0), iron());
  b.add(at(cyl(0.56, 0.56, 0.02, 24), 0, 0.62, 0), MC("suds035", "#eef2f6"));
  box(b, [0.9, 0, -0.25], [1.4, 0.5, 0.25], wood());
  for (const x of [-3.2, 3.4]) b.add(at(cyl(0.07, 0.07, 2.4, 8), x, 1.2, -2.2), T);
  b.add(ropeGeo(V(-3.2, 2.3, -2.2), V(3.4, 2.3, -2.2), 0.02), rope());
  const cloth = lam("sheet035", () => ({ color: "#eae4d4" })); cloth.side = THREE.DoubleSide;
  for (const [x0, x1] of [[-2.6, -0.9], [0.4, 2.4]]) b.add(boxGeo(V(x0, 1.15, -2.22), V(x1, 2.28, -2.19), 1), cloth);
  b.build(g); shadowAll(g);
  return g;
};
/** a race flag on a pole: start line and finish line */
const makePole = (col: string) => {
  const g = new THREE.Group(), b = new Batch();
  b.add(at(cyl(0.06, 0.05, 4.2, 8), 0, 2.1, 0), MC("pole035", "#efe9dc"));
  b.build(g); shadowAll(g);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.8), new THREE.MeshBasicMaterial({ map: flagTex(col), side: THREE.DoubleSide }));
  fl.position.set(-0.68, 3.75, 0); g.add(fl);
  return g;
};

const SUN_SHOT: Record<number, { az?: number; el?: number }> = {};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private town!: Town;
  private clouds: THREE.Mesh[] = [];
  private icicle!: Yacht; private small: Yacht[] = [];
  private loco!: Veh; private tender!: Veh; private cars: Veh[] = []; private flat!: { v: Veh; y: Yacht };
  private tub!: THREE.Group; private poles: THREE.Group[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root;
    // ---- sky + light ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- ground: the ice, the snowy bank (top + front face), the far shore. Planes abut, never overlap. ----
    const X0 = -900, X1 = 2700, W = X1 - X0;
    const plane = (w: number, d: number, nx: number, nz: number, cx: number, y: number, cz: number, tile: number, mat: THREE.Material, vertical = false) => {
      const g = new THREE.PlaneGeometry(w, d, nx, nz);
      if (vertical) g.rotateY(Math.PI); else g.rotateX(-Math.PI / 2);
      g.translate(cx, y, cz);
      const uv = g.getAttribute("uv") as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / tile, (uv.getY(i) * d) / tile);
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); R.add(m);
      return m;
    };
    const ice = lam("ice035", () => ({ map: iceTex() })), snow = lam("snow035", () => ({ map: snowTex() }));
    for (const t of [ice.map, snow.map]) if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    plane(W, BANK_Z - FAR_Z, 120, 12, X0 + W / 2, D0, (BANK_Z + FAR_Z) / 2, 9, ice);
    plane(W, 500, 120, 20, X0 + W / 2, D0 + BANK_H, BANK_Z + 250, 6, snow);
    plane(W, BANK_H, 120, 1, X0 + W / 2, D0 + BANK_H / 2, BANK_Z, 6, snow, true);
    plane(W, 600, 60, 10, X0 + W / 2, D0 + 3, FAR_Z - 300, 8, snow);
    { const g = new THREE.PlaneGeometry(W, 3, 60, 1); g.translate(X0 + W / 2, D0 + 1.5, FAR_Z); // the far shore's face toward the river (+z)
      const m = new THREE.Mesh(g, snow); m.receiveShadow = true; R.add(m); }
    // ---- the railway: ties and two rails along the bank, telegraph poles beside it ----
    { const b = new Batch(), T = timber(), ty = D0 + BANK_H;
      for (let x = X0; x < X1; x += 1.1) box(b, [x - 0.13, ty, RAIL_Z - 1.2], [x + 0.13, ty + 0.08, RAIL_Z + 1.2], T);
      for (let x = X0; x < X1; x += 60) for (const z of [RAIL_Z - 0.72, RAIL_Z + 0.72]) box(b, [x, ty + 0.08, z - 0.04], [x + 60, RAIL_Y, z + 0.04], iron());
      for (let x = X0 + 20; x < X1; x += 45) {
        b.add(at(cyl(0.12, 0.1, 7, 8), x, ty + 3.5, RAIL_Z + 4.5), T);
        box(b, [x - 0.08, ty + 6.3, RAIL_Z + 3.6], [x + 0.08, ty + 6.45, RAIL_Z + 5.4], T);
      }
      b.build(R); }
    // ---- Icicle, the small yachts, the train, the flatcar, the tub, the race flags ----
    this.icicle = makeYacht(true, "icicle"); R.add(this.icicle.g);
    for (let k = 0; k < SMALL.length; k++) { const y = makeYacht(true, "small" + k); y.g.scale.setScalar(0.45); this.small.push(y); R.add(y.g); }
    this.loco = makeLoco(); this.tender = makeTender();
    R.add(this.loco.g, this.tender.g);
    for (let k = 0; k < 3; k++) { const c = makeCar(k); this.cars.push(c); R.add(c.g); }
    this.flat = makeFlat(); R.add(this.flat.v.g);
    this.flat.y.g.position.set(0, 1.25, 0);
    this.tub = makeTub(); this.tub.position.set(TUB[0], D0 + BANK_H, TUB[1]); R.add(this.tub);
    for (const [x, z, col] of [[6.5, YZ - 9, "#c8402e"], [6.5, YZ + 7.5, "#c8402e"], [X_FIN, YZ - 10, "#2f6a3e"], [X_FIN, YZ + 8, "#2f6a3e"]] as const) {
      const p = makePole(col); p.position.set(x, D0, z); this.poles.push(p); R.add(p);
    }
    this.town = buildTown(R, kit, sightLines());
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
    setSightLines([]);
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(SUN_SHOT[id]?.az ?? L.az), el = THREE.MathUtils.degToRad(SUN_SHOT[id]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }
  private place(v: Veh, x: number, show = true) {
    v.g.visible = show;
    if (!show) return;
    v.g.position.set(x, RAIL_Y, RAIL_Z);
    for (const w of v.wheels) w.o.rotation.z = -x / w.r;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc + halo, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.position.x = cam.position.x + Math.cos((i / 9) * Math.PI * 2 + 0.3) * (620 + (i % 3) * 60);
      m.position.z = cam.position.z + Math.sin((i / 9) * Math.PI * 2 + 0.3) * (620 + (i % 3) * 60);
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- the yachts and the train, per shot ----
    const tau = raceT(id, t), racing = id === 1 || (id >= 6 && id <= 9) || id >= 11 && id <= 13;
    this.icicle.g.visible = id !== 5 && id !== 10 && id !== 14;
    if (racing) poseYacht(this.icicle, yachtX(tau), YZ, heelAt(tau), sailFill(tau));
    else poseYacht(this.icicle, yachtX(0), YZ, 0, 0.12 + 0.03 * Math.sin(t * 2.1), 0.12);
    this.small.forEach((y, k) => {
      y.g.visible = id === 2;
      const [x, z, yaw] = SMALL[k];
      poseYacht(y, x, z, 0, 0.35 + 0.08 * Math.sin(t * 1.7 + k), 0.25 + 0.05 * k, yaw);
    });
    const home = id === 14, train = racing || home, tx = home ? homeX(t) : trainX(tau);
    this.place(this.loco, tx, train);
    this.place(this.tender, tx - 8.8, train);
    this.cars.forEach((cv, k) => this.place(cv, tx - 20.4 - k * 16.2, train && !home));
    if (home) this.place(this.flat.v, tx - 24.1, true);
    else this.place(this.flat.v, FLAT_X, id === 5);
    this.tub.visible = id === 10;
    this.poles.forEach((p, k) => { p.visible = k < 2 ? id >= 6 && id <= 7 : id === 13; });

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
