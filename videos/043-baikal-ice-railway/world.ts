// The whole place as one three.js scene: sky, Lake Baikal frozen over (the ice east of the shore line x = 0, the snowy
// land west of it, mountains around), Baikal station (town.ts), the railway on the land and out across the ice, the
// buffer stop, the frozen icebreaker ferry, the warm huts along the ice line, the steam train of shot 2, the
// horse-drawn wagons, the sledge with an engine in pieces, the analogy's trampoline, the paper-walled room of the
// Japanese print, clouds, foreground props and the cast. update(id, f, camera) poses everything for shot `id` at
// frame f (pure function).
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
  FPS, D0, SHOTS, camAt, FOREGROUND, ShotDef, RAIL_Y, STOP_X, LAY_X, FERRY, HUTS, HUT_Z, TRAMP, PRINT,
  wagonX, sledX, locoX, matDip, torn, farX, N_FAR,
} from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_cone", "tree", "lantern"];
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
/** lake ice: clear blue-grey with white cracks, wind-swept snow streaks and darker clear patches */
const iceTex = () => ctex("ice043", 256, 256, (g, r) => {
  g.fillStyle = "#9fb6c9"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 22; i++) { g.fillStyle = r() < 0.45 ? "rgba(120,150,178,.25)" : "rgba(220,230,240,.45)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 24 + r() * 56, 6 + r() * 16, (r() - 0.5) * 0.4, 0, 7); g.fill(); }
  g.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    let x = r() * 256, y = r() * 256; g.strokeStyle = "rgba(240,246,252,.7)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 50; y += 6 + r() * 16; g.lineTo(x, y); }
    g.stroke();
  }
});
/** fresh snow: near-white with faint blue-grey drifts */
const snowTex = () => ctex("snow043", 256, 256, (g, r) => {
  g.fillStyle = "#cdd4de"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? "rgba(165,178,204,.18)" : "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 4 + r() * 10, r() * 3, 0, 7); g.fill(); }
});
/** the mountains: dark rock streaks under snow */
const rockTex = () => ctex("rock043", 256, 256, (g, r) => {
  g.fillStyle = "#c9d0dc"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(92,96,116,.45)"; g.lineWidth = 2 + r() * 5; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 40, 120 + r() * 136); g.stroke(); }
});
/** a paper screen panel: cream rice paper in a grid of thin wooden bars */
const paperTex = () => ctex("paper043", 256, 256, (g) => {
  g.fillStyle = "#efe6cf"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#6a4a32"; g.lineWidth = 6;
  for (let x = 0; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let y = 0; y <= 256; y += 85) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
});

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
const cylX = (r: number, len: number, x: number, y: number, z: number, n = 24) => { const g = new THREE.CylinderGeometry(r, r, len, n); g.rotateZ(Math.PI / 2); g.translate(x, y, z); return g; };
const MC = (k: string, c: string) => lam(k, () => ({ color: c }));
const box = (b: Batch, a: number[], c: number[], m: THREE.Material, tile = 1) => b.add(boxGeo(V(a[0], a[1], a[2]), V(c[0], c[1], c[2]), tile), m);

const timber = () => lam("timber043", () => ({ map: beam() }));
const wood = () => lam("planks043", () => ({ map: planks() }));
const iron = () => MC("iron043", "#34323a");
const brass = () => MC("brass043", "#b8924a");
const rope = () => MC("rope043", "#8a6a4a");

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
/** the locomotive (local: rail top y = 0, heading +x, the smokebox front at x = 4.6): Russian green with red wheels */
const makeLoco = (): Veh => {
  const v: Veh = { g: new THREE.Group(), wheels: [] }, b = new Batch();
  const green = MC("locoGreen043", "#2f5a46"), red = MC("locoRed043", "#8a3a2e");
  wheels(v, [[-1.0, 0.85], [-2.9, 0.85]], red);
  wheels(v, [[2.4, 0.42], [3.6, 0.42]], red, 0.72);
  box(b, [-5.2, 0.55, -0.75], [4.6, 0.85, 0.75], iron());
  b.add(cylX(0.72, 7.0, 0.1, 2.15, 0), green);
  for (const x of [-2.2, -0.4, 1.6]) b.add(cylX(0.745, 0.1, x, 2.15, 0), brass());
  b.add(cylX(0.78, 1.0, 4.1, 2.15, 0), iron());
  b.add(at(cyl(0.26, 0.26, 1.1, 16), 4.0, 3.4, 0), iron());
  b.add(at(cyl(0.3, 0.6, 0.9, 18), 4.0, 4.4, 0), iron());
  b.add(at(cyl(0.4, 0.36, 0.7, 16), 0.4, 3.1, 0), brass());
  b.add(at(new THREE.SphereGeometry(0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0.4, 3.45, 0), brass());
  box(b, [3.85, 2.95, -0.36], [4.6, 3.65, 0.36], red);
  b.add(cylX(0.2, 0.06, 4.62, 3.3, 0, 16), MC("lamp043", "#f4e2a0"));
  box(b, [-5.2, 0.85, -1.25], [-3.0, 0.95, 1.25], wood());
  for (const z of [-1.25, 1.15]) {
    box(b, [-5.2, 0.95, z], [-3.0, 2.3, z + 0.1], green);
    for (const x of [-5.2, -4.15, -3.1]) box(b, [x, 2.3, z], [x + 0.1, 3.6, z + 0.1], green);
  }
  box(b, [-5.2, 0.95, -1.25], [-5.1, 2.3, 1.25], green);
  box(b, [-3.1, 0.95, -1.25], [-3.0, 3.6, 1.25], green);
  box(b, [-5.5, 3.6, -1.45], [-2.8, 3.8, 1.45], MC("roof043", "#3a3036"));
  box(b, [4.5, 0.7, -0.85], [4.75, 1.0, 0.85], red);
  for (let k = 0; k < 7; k++) { const z = -0.72 + k * 0.24; b.add(ropeGeo(V(4.65, 0.95, z), V(5.9, 0.1, z * 1.05), 0.05), red); }
  b.add(ropeGeo(V(5.9, 0.1, -0.8), V(5.9, 0.1, 0.8), 0.06), red);
  for (const z of [-0.98, 0.98]) b.add(cylX(0.3, 1.1, 2.9, 1.0, z, 14), iron());
  b.build(v.g); shadowAll(v.g);
  return v;
};
const makeTender = (): Veh => {
  const v: Veh = { g: new THREE.Group(), wheels: [] }, b = new Batch(), green = MC("locoGreen043", "#2f5a46");
  wheels(v, [[-2.2, 0.42], [-1.2, 0.42], [1.2, 0.42], [2.2, 0.42]], iron(), 0.72);
  box(b, [-3.2, 0.55, -1.2], [3.2, 0.85, 1.2], iron());
  box(b, [-3.2, 0.85, -1.25], [3.2, 2.3, 1.25], green);
  const logs = MC("logs043", "#7a5a3a"); // Siberian engines burned wood: a stack of logs
  for (let i = 0; i < 4; i++) b.add(cylX(0.22, 5.6, 0, 2.5 + (i % 2) * 0.3, -0.7 + i * 0.46, 10), logs);
  b.build(v.g); shadowAll(v.g);
  return v;
};
/** a goods van (k 0, brown) or a passenger car (k 1, green with windows); local: rail top y = 0, length 13 m */
const makeCar = (k: number): Veh => {
  const v: Veh = { g: new THREE.Group(), wheels: [] }, b = new Batch(), body = MC(`car${k}043`, k ? "#3f6a52" : "#8a4a32");
  const roofM = MC("roof043", "#3a3036"), win = MC("win043", "#3a3446"), cream = MC("carTrim043", "#e8dcbc");
  wheels(v, [[-5.0, 0.45], [-4.0, 0.45], [4.0, 0.45], [5.0, 0.45]], iron(), 0.72);
  box(b, [-6.5, 0.7, -1.3], [6.5, 1.0, 1.3], iron());
  box(b, [-6.5, 1.0, -1.4], [6.5, 3.3, 1.4], body);
  box(b, [-6.7, 3.3, -1.55], [6.7, 3.45, 1.55], roofM);
  if (k) {
    box(b, [-6.52, 2.0, -1.42], [6.52, 2.08, 1.42], cream);
    for (let i = 0; i < 8; i++) { const x = -5.6 + i * 1.45; box(b, [x, 2.15, -1.43], [x + 0.75, 2.95, 1.43], win); }
  } else {
    for (const x of [-6.0, -2.0, 2.0, 6.0]) box(b, [x - 0.08, 1.0, -1.44], [x + 0.08, 3.3, 1.44], cream);
    box(b, [-1.2, 1.2, -1.45], [1.2, 3.0, 1.45], MC("door043", "#6e3a28"));
  }
  box(b, [6.5, 0.85, -0.12], [7.3, 1.0, 0.12], iron()); // the drawbar the horses' traces hook onto
  b.build(v.g); shadowAll(v.g);
  return v;
};
/** the sledge with a locomotive in pieces: a boiler, a cab roof and loose driving wheels (local: ice y = 0, heading +x) */
const makeSledge = () => {
  const g = new THREE.Group(), b = new Batch(), T = timber();
  for (const z of [-1.0, 1.0]) { box(b, [-4.2, 0, z - 0.1], [4.0, 0.22, z + 0.1], T); b.add(at(cyl(0.11, 0.11, 0.2, 10), 4.1, 0.12, z), T); }
  box(b, [-4.0, 0.22, -1.3], [3.8, 0.4, 1.3], wood());
  b.add(cylX(0.72, 5.4, -0.6, 1.15, 0), MC("locoGreen043", "#2f5a46"));
  for (const x of [-2.6, -0.6, 1.4]) b.add(cylX(0.745, 0.1, x, 1.15, 0), brass());
  b.add(at(cyl(0.26, 0.26, 0.9, 16), 1.6, 2.2, 0), iron());
  for (const x of [-3.4, 3.0]) box(b, [x - 0.15, 0.4, -1.1], [x + 0.15, 0.75, 1.1], T); // chocks
  box(b, [2.6, 0.4, -1.3], [3.7, 0.6, 1.3], MC("roof043", "#3a3036"));
  b.add(ropeGeo(V(-3.6, 0.4, -1.2), V(-0.6, 1.9, 0), 0.04), rope());
  b.add(ropeGeo(V(1.2, 0.4, 1.2), V(-0.6, 1.9, 0), 0.04), rope());
  b.add(ropeGeo(V(4.0, 0.2, 0), V(5.6, 1.0, 0), 0.05), rope());
  b.build(g);
  const red = MC("locoRed043", "#8a3a2e");
  for (const [x, z] of [[2.9, -1.45], [2.9, 1.45]] as const) { const w = wheel(0.85, red); w.position.set(x - 0.4, 1.1, z); w.rotation.y = 0; g.add(w); }
  shadowAll(g);
  return g;
};
/** a warm hut: a log cabin with a pitched plank roof, a door, a small window and a stove pipe (local: ground y = 0) */
const makeHut = () => {
  const g = new THREE.Group(), b = new Batch(), T = timber();
  box(b, [-2.4, 0, -1.8], [2.4, 2.3, 1.8], T, 1.5);
  const roof = MC("hutRoof043", "#5a4232");
  for (const s of [-1, 1]) { const r = boxGeo(V(-2.7, -0.08, 0), V(2.7, 0.08, 2.25), 1); r.rotateX(0.55); if (s < 0) r.rotateY(Math.PI); r.translate(0, 3.42, 0); b.add(r, roof); }
  for (const s of [-1, 1]) { // the gable ends (both windings, so neither side is culled)
    const x = s * 2.38, t = new THREE.BufferGeometry();
    t.setAttribute("position", new THREE.Float32BufferAttribute([x, 2.3, -1.8, x, 2.3, 1.8, x, 3.42, 0, x, 2.3, 1.8, x, 2.3, -1.8, x, 3.42, 0], 3));
    t.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.5, 1, 0, 0, 0, 0.5, 0.5], 2)); t.computeVertexNormals(); b.add(t, T);
  }
  box(b, [-0.55, 0, -1.84], [0.55, 1.8, -1.78], MC("hutDoor043", "#6a3a26"));
  box(b, [1.0, 1.0, -1.84], [1.7, 1.6, -1.78], MC("hutWin043", "#f0c070"));
  b.add(at(cyl(0.14, 0.14, 1.6, 10), 1.4, 3.3, 0.6), iron());
  b.build(g); shadowAll(g);
  return g;
};
/** the icebreaker ferry frozen into the lake: a black hull, white deck houses, four funnels (local: waterline y = 0, along x) */
const makeFerry = () => {
  const g = new THREE.Group(), b = new Batch(), L = 56, W = 11;
  const hull = MC("hull043", "#2c2a30"), white = MC("deck043", "#e6e2d6"), fun = MC("funnel043", "#c49a3a"), red = MC("boot043", "#8a3a2e");
  box(b, [-L / 2, -0.6, -W / 2], [L / 2, 4.2, W / 2], hull);
  box(b, [-L / 2, -0.6, -W / 2 - 0.02], [L / 2, 0.4, W / 2 + 0.02], red);
  const q = W * 0.3535, bow = boxGeo(V(-q, -0.6, -q), V(q, 4.2, q), 1); bow.rotateY(Math.PI / 4); bow.translate(L / 2, 0, 0); b.add(bow, hull);
  box(b, [-L / 2 + 6, 4.2, -W / 2 + 1.2], [L / 2 - 8, 7.4, W / 2 - 1.2], white);
  box(b, [L / 2 - 12, 7.4, -3], [L / 2 - 8, 9.6, 3], white);
  for (let i = 0; i < 4; i++) { const x = -L / 2 + 13 + i * 8; b.add(at(cyl(1.0, 1.0, 7, 16), x, 10.9, 0), fun); b.add(at(cyl(1.06, 1.06, 0.8, 16), x, 13.8, 0), MC("funTop043", "#2c2a30")); }
  for (const x of [-L / 2 + 8, L / 2 - 16]) b.add(at(cyl(0.18, 0.14, 14, 8), x, 11.4, 0), timber());
  // heaped ice slabs along the hull: the lake has frozen around it
  const ice = MC("slab043", "#c4d4e2");
  for (let i = 0; i < 26; i++) {
    const x = -L / 2 - 2 + i * ((L + 10) / 25), z = (i % 2 ? 1 : -1) * (W / 2 + 0.8 + (i % 3) * 0.5);
    const s = boxGeo(V(-1.4, -0.4, -0.9), V(1.4, 0.5, 0.9), 1); s.rotateZ(0.25 * Math.sin(i * 1.7)); s.rotateY(i * 0.9); s.translate(x, 0.1, z); b.add(s, ice);
  }
  b.build(g); shadowAll(g);
  return g;
};
/** the analogy's trampoline: a ring frame on legs and a mat (its own mesh, dipped per frame) */
const TR_R = 1.8, TR_H = 0.9;
const makeTramp = () => {
  const g = new THREE.Group(), b = new Batch(), fr = MC("trFrame043", "#3a5a8a");
  const ring = new THREE.TorusGeometry(TR_R, 0.06, 8, 40); ring.rotateX(Math.PI / 2); ring.translate(0, TR_H, 0); b.add(ring, fr);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; b.add(ropeGeo(V(Math.cos(a) * TR_R, TR_H, Math.sin(a) * TR_R), V(Math.cos(a) * TR_R * 1.08, 0, Math.sin(a) * TR_R * 1.08), 0.05), fr); }
  const pad = new THREE.TorusGeometry(TR_R - 0.12, 0.1, 6, 40); pad.rotateX(Math.PI / 2); pad.translate(0, TR_H + 0.02, 0); b.add(pad, MC("trPad043", "#e0a03c"));
  b.build(g); shadowAll(g);
  const mg = new THREE.CircleGeometry(TR_R - 0.2, 40, 0, Math.PI * 2); mg.rotateX(-Math.PI / 2);
  const mat = new THREE.Mesh(mg, MC("trMat043", "#2a2c3a")); mat.position.y = TR_H; mat.receiveShadow = true; g.add(mat);
  const base = (mg.getAttribute("position") as THREE.BufferAttribute).array.slice() as Float32Array;
  return { g, mat, base };
};
/** the room of the Japanese print: a wooden floor, a wall of paper panels, a low post at each side */
const makeRoom = () => {
  const g = new THREE.Group(), b = new Batch();
  box(b, [-7, 0, -4], [7, 0.15, 3], wood());
  const pm = lam("paper043", () => ({ map: paperTex() }));
  box(b, [-7, 0.15, 3], [7, 6.5, 3.3], pm, 3);
  for (const x of [-7, -2.4, 2.4, 7]) box(b, [x - 0.18, 0.15, 2.7], [x + 0.18, 6.5, 3.0], timber());
  box(b, [-7.2, 6.3, 2.6], [7.2, 6.8, 3.4], timber());
  b.build(g); shadowAll(g);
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
  private iceNear = new THREE.Group(); private iceFar = new THREE.Group(); private bufferStop = new THREE.Group();
  private loco!: Veh; private tender!: Veh; private trainCars: Veh[] = [];
  private wagons: Veh[] = []; private wagonFar: Veh[] = []; private sledge!: THREE.Group;
  private traces: THREE.Mesh[] = [];
  private tramp!: { g: THREE.Group; mat: THREE.Mesh; base: Float32Array };
  private room!: THREE.Group;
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

    // ---- ground: the ice east of x = 0, the snowy land west of it (abutting at the shore line) ----
    const Z0 = -900, Z1 = 900, DZ = Z1 - Z0;
    const plane = (w: number, d: number, nx: number, nz: number, cx: number, cz: number, tile: number, mat: THREE.Material) => {
      const g = new THREE.PlaneGeometry(w, d, nx, nz);
      g.rotateX(-Math.PI / 2);
      g.translate(cx, D0, cz);
      const uv = g.getAttribute("uv") as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / tile, (uv.getY(i) * d) / tile);
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); R.add(m);
      return m;
    };
    const ice = lam("ice043", () => ({ map: iceTex() })), snow = lam("snow043", () => ({ map: snowTex() }));
    for (const t of [ice.map, snow.map]) if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    plane(3000, DZ, 100, 60, 1500, (Z0 + Z1) / 2, 10, ice);
    plane(900, DZ, 40, 60, -450, (Z0 + Z1) / 2, 6, snow);
    // a ragged snow drift along the shore line (low mounds on the land side)
    { const b = new Batch(), dm = MC("drift043", "#dfe5ee");
      for (let z = -300; z < 300; z += 3.2) {
        if (Math.abs(z) < 4) continue; // the rails pass here
        const s = new THREE.SphereGeometry(1.6, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); s.scale(1.2, 0.32 + 0.12 * Math.abs(Math.sin(z * 0.7)), 1.0); s.translate(-1.8, D0, z); b.add(s, dm);
      }
      b.build(R); }
    // the mountains around the lake (far, half in the fog) and the land's hills behind the station
    { const b = new Batch(), rm = lam("rock043", () => ({ map: rockTex() }));
      const peaks: [number, number, number, number][] = [[-520, 260, 160, 240], [-640, -60, 210, 300], [-560, -420, 170, 260], [-300, 520, 150, 230],
        [600, 560, 230, 330], [900, 380, 260, 360], [1150, 120, 300, 400], [900, -520, 260, 360], [520, -640, 220, 300], [-200, -700, 180, 260]];
      for (const [x, z, h, r] of peaks) { const c = new THREE.ConeGeometry(r, h, 9, 3); c.translate(x, D0 + h / 2 - 2, z); b.add(c, rm); }
      b.build(R); }
    // ---- the railway: on the land (always), on the ice near the shore (shot 5 on), and on out across the lake ----
    const rails = (g: THREE.Object3D, x0: number, x1: number) => {
      const b = new Batch(), T = timber();
      for (let x = x0 + 0.5; x < x1; x += 1.1) box(b, [x - 0.13, D0, -1.2], [x + 0.13, D0 + 0.08, 1.2], T);
      for (let x = x0; x < x1; x += 60) for (const z of [-0.72, 0.72]) box(b, [x, D0 + 0.08, z - 0.04], [Math.min(x + 60, x1), RAIL_Y, z + 0.04], iron());
      b.build(g);
    };
    rails(R, -900, STOP_X + 0.2);
    rails(this.iceNear, STOP_X + 0.2, LAY_X); rails(this.iceFar, LAY_X, 2400);
    { const b = new Batch(), T = timber(); // the land rails under the station run on past the stop in every shot but 2-4
      // telegraph poles beside the ice line
      for (let x = 40; x < 2400; x += 70) { b.add(at(cyl(0.12, 0.1, 7, 8), x, D0 + 3.5, -4.2), T); box(b, [x - 0.08, D0 + 6.3, -5.1], [x + 0.08, D0 + 6.45, -3.3], T); }
      b.build(this.iceFar); }
    R.add(this.iceNear, this.iceFar);
    { const b = new Batch(), T = timber(); // the buffer stop at the end of the line
      box(b, [STOP_X - 0.6, D0, -1.0], [STOP_X, D0 + 1.0, 1.0], T);
      box(b, [STOP_X - 0.3, D0 + 1.0, -1.3], [STOP_X + 0.2, D0 + 1.5, 1.3], MC("stopRed043", "#a8402e"));
      for (const z of [-0.72, 0.72]) b.add(ropeGeo(V(STOP_X - 4, RAIL_Y, z), V(STOP_X - 0.2, D0 + 1.2, z), 0.08), iron());
      b.build(this.bufferStop); shadowAll(this.bufferStop); R.add(this.bufferStop); }
    // ---- the ferry, the huts, the train, the wagons, the sledge, the trampoline, the print room ----
    const ferry = makeFerry(); ferry.position.set(FERRY[0], D0, FERRY[1]); ferry.rotation.y = 0.12; R.add(ferry);
    for (const hx of HUTS) { const h = makeHut(); h.position.set(hx, D0, HUT_Z); R.add(h); }
    this.loco = makeLoco(); this.tender = makeTender(); R.add(this.loco.g, this.tender.g);
    for (let k = 0; k < 3; k++) { const c = makeCar(k % 2); this.trainCars.push(c); R.add(c.g); }
    for (let k = 0; k < 1; k++) { const c = makeCar(k); this.wagons.push(c); R.add(c.g); }
    for (let k = 0; k < N_FAR; k++) { const c = makeCar(k % 2); this.wagonFar.push(c); R.add(c.g); }
    this.sledge = makeSledge(); R.add(this.sledge);
    const tm = rope();
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), tm); m.castShadow = true; this.traces.push(m); R.add(m); }
    this.tramp = makeTramp(); this.tramp.g.position.set(TRAMP[0], D0, TRAMP[1]); R.add(this.tramp.g);
    this.room = makeRoom(); this.room.position.set(PRINT[0], D0, PRINT[1]); R.add(this.room);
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
    v.g.position.set(x, RAIL_Y, 0);
    for (const w of v.wheels) w.o.rotation.z = -x / w.r;
  }
  /** a pair of traces from a drawbar at x0 to the horses' collars ahead */
  private trace(i: number, x0: number, show: boolean, dx = 4.4) {
    for (let k = 0; k < 2; k++) {
      const m = this.traces[i * 2 + k]; m.visible = show;
      if (!show) continue;
      const a = V(x0, RAIL_Y + 0.95, 0), b = V(x0 + dx, D0 + 1.35, k ? 0.6 : -0.6), d = b.clone().sub(a);
      m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, d.length(), 1);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    }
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
    // ---- the railway and its traffic, per shot ----
    const before = id >= 2 && id <= 4; // the line ends at the shore until Khilkov's order
    this.bufferStop.visible = before;
    this.iceNear.visible = !before;
    this.iceFar.visible = !before && id !== 5;
    const train = id === 2, lx = locoX(t);
    this.place(this.loco, lx, train);
    this.place(this.tender, lx - 8.8, train);
    this.trainCars.forEach((cv, k) => this.place(cv, lx - 20.2 - k * 14.6, train));
    const wx = wagonX(id, t), wOn = id === 1 || id === 7 || id === 8 || id === 12;
    this.place(this.wagons[0], wx, wOn);
    this.trace(0, wx + 7.3, wOn, 2.6);
    const sl = id === 8, sx = sledX(t);
    this.sledge.visible = sl; this.sledge.position.set(sx, D0, 0);
    this.trace(1, sx + 5.6, sl, 3.0);
    // the far wagons of the aerial (10)
    this.wagonFar.forEach((cv, k) => this.place(cv, farX(k, t), id === 10));
    // the trampoline mat
    this.tramp.g.visible = id === 9;
    if (id === 9) {
      const p = (this.tramp.mat.geometry as THREE.BufferGeometry).getAttribute("position") as THREE.BufferAttribute, B = this.tramp.base, dip = matDip(t), R2 = (TR_R - 0.2) ** 2;
      for (let i = 0; i < p.count; i++) { const x = B[i * 3], z = B[i * 3 + 2], r2 = (x * x + z * z) / R2; p.setY(i, B[i * 3 + 1] - dip * Math.max(0, 1 - r2) ** 1.3); }
      p.needsUpdate = true; (this.tramp.mat.geometry as THREE.BufferGeometry).computeVertexNormals();
      this.tramp.mat.visible = !torn(t);
    }
    this.room.visible = id === 11;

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
