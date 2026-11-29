// The whole place as one three.js scene: sky, Palace Square (town.ts), the pedestal, the shaft, the scaffold, the
// capstans and ropes, the piles, the sea with the barge and its steamships, the analogy's wagon, clouds, foreground props
// and the cast. update(id, f, camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { Batch, V, lam, Kit, Ray, kitClone, setSightLines, boxGeo } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, grassHD, cloudHD, stoneHD, beam, water, rep } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { buildTown, Town } from "./town";
import { stage } from "./cast";
import {
  FPS, D0, SHOTS, camAt, FOREGROUND, ShotDef, PL_W, PED_W, PED_TOP, COL_L, COL_R0, COL_R1, CAP_H, SC_HALF, SC_H, CAPSTANS,
  SEA_Y, LANE_X, SEA_X1, PILES, TABLE, DECK_H, TABLE_H, TABLE_DZ, raiseU, capAngle, pileTop, bargeZ, shakeAt, cupTip,
  scaffoldOn, capstansOn,
} from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_default", "tree_cone", "lantern", "banner-red"];
export const loadKit = () => loadKenney(KENNEY);
/** sun disc (solid, soft rim) and the flat golden halo (lighting.md 6 / depth.md 6.4: r50 13-26 % of the frame width) */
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


/** a rope between two points (a thin box), added to a batch */
const ropeGeo = (a: THREE.Vector3, b: THREE.Vector3, r = 0.045) => {
  const g = new THREE.CylinderGeometry(r, r, 1, 6, 1);
  const d = b.clone().sub(a), L = d.length();
  g.scale(1, L, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
};
/** a rope mesh that is re-aimed every frame */
class Rope {
  mesh: THREE.Mesh;
  constructor(root: THREE.Object3D, mat: THREE.Material, r = 0.05) {
    this.mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6, 1), mat); this.mesh.castShadow = true; root.add(this.mesh);
  }
  set(a: THREE.Vector3, b: THREE.Vector3) {
    const d = b.clone().sub(a), L = d.length();
    this.mesh.position.copy(a).add(b).multiplyScalar(0.5);
    this.mesh.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    this.mesh.scale.set(1, L, 1);
  }
}
const shadowAll = (o: THREE.Object3D) => o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r1, r0, h, n);
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { g.translate(x, y, z); return g; };

/** the materials of the monument and the works */
const granite = () => lam("granite034", () => ({ map: stoneHD("granite034", ["#9c5f55", "#a6685c", "#93574e", "#a26a60"], "#7d4a43") }));
const pedStone = () => lam("ped034", () => ({ map: stoneHD("ped034", ["#8e6a62", "#987269", "#86625a", "#9a766c"], "#6c5048") }));
const timber = () => lam("timber034", () => ({ map: beam() }));
const rope = () => lam("rope034", () => ({ color: "#b89a6a" }));
const iron = () => lam("iron034", () => ({ color: "#3c3a40" }));
const bronze = () => lam("bronze034", () => ({ color: "#8a6a3c" }));

/** the shaft with its base ring and capital, built along local +y from the pivot (the centre of the pedestal top) */
const makeShaft = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(at(cyl(COL_R0, COL_R1, COL_L, 40), 0, COL_L / 2, 0), granite());
  b.add(at(cyl(COL_R0 + 0.22, COL_R0 + 0.12, 0.5, 40), 0, 0.25, 0), bronze());
  b.add(at(cyl(COL_R1 + 0.15, COL_R1 + 0.3, 0.5, 40), 0, COL_L - 0.2, 0), bronze());
  b.add(boxGeo(V(-2.1, COL_L + 0.3, -2.1), V(2.1, COL_L + CAP_H, 2.1), 1), bronze());
  b.add(at(cyl(1.25, 1.1, 1.2, 32), 0, COL_L + CAP_H + 0.6, 0), bronze());
  b.build(g); shadowAll(g);
  return g;
};
/** the pedestal: a plinth step and a granite block with a cornice */
const makePedestal = () => {
  const g = new THREE.Group(), b = new Batch(), hw = PL_W / 2, pw = PED_W / 2;
  b.add(boxGeo(V(-hw, D0, -hw), V(hw, D0 + 0.5, hw), 1), pedStone());
  b.add(boxGeo(V(-pw, D0 + 0.5, -pw), V(pw, PED_TOP - 0.4, pw), 1), pedStone());
  b.add(boxGeo(V(-pw - 0.25, PED_TOP - 0.4, -pw - 0.25), V(pw + 0.25, PED_TOP, pw + 0.25), 1), pedStone());
  b.build(g); shadowAll(g);
  return g;
};
/** the scaffold tower (open on its +x face below the top so the shaft can swing up into it) and the timber cribs */
const makeScaffold = () => {
  const g = new THREE.Group(), b = new Batch(), h = SC_HALF, w = 0.28, top = D0 + SC_H, T = timber();
  const post = (x: number, z: number) => b.add(boxGeo(V(x - w, D0, z - w), V(x + w, top, z + w), 1), T);
  for (const [x, z] of [[-h, -h], [h, -h], [-h, h], [h, h], [-h, 0]] as const) post(x, z);
  for (let y = D0 + 4; y < top; y += 4) {
    b.add(boxGeo(V(-h, y, -h - 0.15), V(h, y + 0.3, -h + 0.15), 1), T);
    b.add(boxGeo(V(-h, y, h - 0.15), V(h, y + 0.3, h + 0.15), 1), T);
    b.add(boxGeo(V(-h - 0.15, y, -h), V(-h + 0.15, y + 0.3, h), 1), T);
  }
  for (const s of [-1, 1]) for (let y = D0; y < top - 4; y += 8) { // diagonal braces on the z faces
    b.add(ropeGeo(V(-h, y + 0.3, s * h), V(0, y + 7.7, s * h), 0.14), T);
    b.add(ropeGeo(V(h, y + 0.3, s * h), V(0, y + 7.7, s * h), 0.14), T);
  }
  b.add(boxGeo(V(h - 0.15, top - 0.4, -h), V(h + 0.15, top, h), 1), T);
  for (const z of [-1.3, 1.3]) b.add(boxGeo(V(-h, top - 0.45, z - 0.2), V(h, top - 0.05, z + 0.2), 1), T);
  for (const x of [-1.6, 1.6]) for (const z of [-1.3, 1.3]) b.add(boxGeo(V(x - 0.3, top - 1.0, z - 0.25), V(x + 0.3, top - 0.45, z + 0.25), 1), iron());
  // the timber cribs the shaft lay on, along +x
  for (const x of [7, 12, 17, 22]) b.add(boxGeo(V(x - 0.8, D0, -1.7), V(x + 0.8, PED_TOP - COL_R0 + 0.02 + x * 0.0078, 1.7), 1), T);
  b.build(g); shadowAll(g);
  return g;
};
/** one capstan: platform and drum (static) plus the bars (turned per frame) */
const makeCapstanBars = () => {
  const b = new Batch(), g = new THREE.Group();
  for (const a of [0, Math.PI / 2]) {
    const bar = boxGeo(V(-1.75, 1.0, -0.07), V(1.75, 1.14, 0.07), 1); bar.rotateY(a); b.add(bar, timber());
  }
  b.build(g); shadowAll(g);
  return g;
};
/** the barge with the shaft on its deck and the two paddle steamships towing it (local: the barge's centre, heading +z) */
const makeFleet = () => {
  const g = new THREE.Group(), b = new Batch(), T = timber();
  b.add(boxGeo(V(-4.6, -1.2, -17), V(4.6, 1.0, 17), 2), lam("barge034", () => ({ color: "#6a4a32" })));
  b.add(boxGeo(V(-4.6, 1.0, -17), V(4.6, 1.08, 17), 2), lam("deck034", () => ({ color: "#b08a5e" })));
  for (const z of [-10, -3, 4, 11]) b.add(boxGeo(V(-1.6, 1.08, z - 0.6), V(1.6, 1.4, z + 0.6), 1), T);
  const sh = cyl(COL_R0, COL_R1, COL_L, 32); sh.rotateX(Math.PI / 2); sh.translate(0, 1.4 + COL_R0, 0); b.add(sh, granite());
  const hull = lam("steamHull034", () => ({ color: "#2f2b33" })), cab = lam("steamCab034", () => ({ color: "#ece6d6" }));
  const fun = lam("steamFun034", () => ({ color: "#c99a52" })), funTop = lam("steamFunTop034", () => ({ color: "#26232a" }));
  for (const sx of [-7, 7]) {
    const z0 = 44;
    b.add(boxGeo(V(sx - 2.2, -1.0, z0 - 9), V(sx + 2.2, 1.0, z0 + 9), 2), hull);
    b.add(boxGeo(V(sx - 1.5, 1.0, z0 - 3), V(sx + 1.5, 2.4, z0 + 2), 1), cab);
    b.add(at(cyl(0.55, 0.55, 4.5, 14), sx, 3.4, z0 + 4), fun);
    b.add(at(cyl(0.58, 0.58, 0.5, 14), sx, 5.6, z0 + 4), funTop);
    for (const s of [-1, 1]) { const pw = cyl(1.7, 1.7, 0.7, 20); pw.rotateZ(Math.PI / 2); pw.translate(sx + s * 2.55, 0.4, z0); b.add(pw, cab); }
    b.add(at(cyl(0.12, 0.16, 9, 8), sx, 5.5, z0 - 5), lam("mast034", () => ({ color: "#6b4a2e" })));
    b.add(ropeGeo(V(sx, 0.9, z0 - 9), V(sx * 0.25, 1.0, 17), 0.07), rope());
  }
  b.build(g); shadowAll(g);
  return g;
};
/** the analogy: rails, a flat wagon, a table, a full mug and an empty paper cup (local: the wagon's centre on the ground) */
const makeWagon = () => {
  const g = new THREE.Group(), b = new Batch(), T = timber();
  for (const z of [-0.72, 0.72]) b.add(boxGeo(V(-20, 0, z - 0.04), V(20, 0.14, z + 0.04), 1), iron());
  for (let x = -20; x <= 20; x += 0.9) b.add(boxGeo(V(x - 0.12, 0, -1.1), V(x + 0.12, 0.06, 1.1), 1), T);
  const car = new THREE.Group(), cb = new Batch();
  cb.add(boxGeo(V(-1.9, DECK_H - 0.22, -1.1), V(1.9, DECK_H, 1.1), 1), T);
  for (const x of [-1.2, 1.2]) for (const z of [-0.72, 0.72]) { const w = cyl(0.42, 0.42, 0.1, 20); w.rotateX(Math.PI / 2); w.translate(x, 0.56, z); cb.add(w, iron()); }
  const top = TABLE_H, tz = TABLE_DZ;
  cb.add(boxGeo(V(-0.6, top - 0.05, tz - 0.38), V(0.6, top, tz + 0.38), 1), lam("tableTop034", () => ({ color: "#9a6a40" })));
  for (const x of [-0.52, 0.52]) for (const z of [-0.3, 0.3]) cb.add(boxGeo(V(x - 0.03, DECK_H, tz + z - 0.03), V(x + 0.03, top - 0.05, tz + z + 0.03), 1), T);
  // the full mug
  cb.add(at(cyl(0.075, 0.075, 0.14, 24), -0.2, top + 0.07, tz), lam("mug034", () => ({ color: "#2f5f8a" })));
  cb.add(at(cyl(0.066, 0.066, 0.01, 24), -0.2, top + 0.132, tz), lam("coffee034", () => ({ color: "#4a2c1c" })));
  const hd = new THREE.TorusGeometry(0.04, 0.012, 8, 16); hd.translate(-0.2 - 0.085, top + 0.075, tz); cb.add(hd, lam("mug034", () => ({ color: "#2f5f8a" })));
  cb.build(car);
  const cup = new THREE.Group(), pb = new Batch();
  // the paper cup: pivot at its right base edge so it tips over to the right
  pb.add(at(cyl(0.042, 0.058, 0.15, 24), -0.042, 0.075, 0), lam("cup034", () => ({ color: "#f2ede2" })));
  pb.add(at(cyl(0.05, 0.054, 0.03, 24), -0.042, 0.09, 0), lam("cupBand034", () => ({ color: "#c94a3a" })));
  pb.build(cup); cup.position.set(0.2 + 0.042, top, tz); cup.name = "cup"; car.add(cup);
  car.name = "car"; g.add(car);
  b.build(g); shadowAll(g);
  return g;
};

const SUN_SHOT: Record<number, { az?: number; el?: number }> = {};
type Mats = Record<string, THREE.Material>;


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
  private pedestal!: THREE.Group; private shaft!: THREE.Group; private scaffold!: THREE.Group; private capstans!: THREE.Group;
  private bars: THREE.Group[] = []; private lifts: Rope[] = []; private piles: THREE.Mesh[] = []; private fleet!: THREE.Group;
  private sea!: THREE.Mesh; private wagon!: THREE.Group; private car!: THREE.Object3D; private cup!: THREE.Object3D;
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


    // ---- ground (60 x 60 cells: one huge two-triangle quad lost its texture and fog on single frames in 006) ----
    // grass east of SEA_X1, the sea west of it: the two planes abut, never overlap
    const b = new Batch();
    const grass = lam("grassHD", () => ({ map: grassHD() }));
    const gg = new THREE.PlaneGeometry(1800, 1800, 60, 60);
    gg.rotateX(-Math.PI / 2); gg.translate(SEA_X1 + 900, D0 - 1.5, 0);
    const uv = gg.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 450, uv.getY(i) * 450);
    b.add(gg, grass);
    b.build(R);
    const sg = new THREE.PlaneGeometry(1800, 1800, 60, 60);
    sg.rotateX(-Math.PI / 2); sg.translate(SEA_X1 - 900, SEA_Y, 0);
    const suv = sg.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < suv.count; i++) suv.setXY(i, suv.getX(i) * 300, suv.getY(i) * 300);
    this.sea = new THREE.Mesh(sg, lam("sea034", () => ({ map: rep(water(), 1, 1) }))); this.sea.receiveShadow = true; R.add(this.sea);
    // ---- the monument, the works and the analogy ----
    this.pedestal = makePedestal(); R.add(this.pedestal);
    this.shaft = makeShaft(); this.shaft.position.set(0, PED_TOP, 0); R.add(this.shaft);
    this.scaffold = makeScaffold(); R.add(this.scaffold);
    this.capstans = new THREE.Group(); R.add(this.capstans);
    { const cb = new Batch(), T = timber();
      for (const [x, z] of CAPSTANS) {
        cb.add(at(cyl(0.85, 0.85, 0.14, 20), x, D0 + 0.07, z), T);
        cb.add(at(cyl(0.42, 0.46, 1.2, 16), x, D0 + 0.6, z), T);
        cb.add(at(cyl(0.6, 0.6, 0.14, 16), x, D0 + 1.25, z), iron());
        const cx = Math.sign(x) * SC_HALF, cz = Math.sign(z) * SC_HALF; // the rope runs to the nearest foot of the scaffold
        cb.add(ropeGeo(V(x, D0 + 0.75, z).lerp(V(cx, D0 + 0.9, cz), 0.03), V(cx, D0 + 0.9, cz)), rope());
        const bars = makeCapstanBars(); bars.position.set(x, D0, z); this.bars.push(bars); this.capstans.add(bars);
      }
      cb.build(this.capstans); shadowAll(this.capstans); }
    for (let k = 0; k < 4; k++) this.lifts.push(new Rope(R, rope(), 0.06));
    for (let k = 0; k < PILES.length; k++) {
      const m = new THREE.Mesh(boxGeo(V(-0.2, -6, -0.2), V(0.2, 0, 0.2), 1), timber()); m.castShadow = true; m.receiveShadow = true;
      m.position.set(PILES[k][0], D0 + 1.5, PILES[k][1]); this.piles.push(m); R.add(m);
    }
    this.fleet = makeFleet(); R.add(this.fleet);
    this.wagon = makeWagon(); this.wagon.position.set(TABLE[0], D0 + 0.04, TABLE[1]); R.add(this.wagon);
    this.car = this.wagon.getObjectByName("car")!; this.cup = this.wagon.getObjectByName("cup")!;
    this.town = buildTown(R, kit, sightLines());
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
    setSightLines([]);
  }

  /** camera-relative sun, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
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
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az); // screen right = (-fz, fx)
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK); // sky, clouds and sun sprites live on the no-ink layer but are still rendered
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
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
    // ---- the monument and the works, per shot ----
    const sea = id === 3, piles = id === 4;
    this.pedestal.visible = !sea && !piles; this.shaft.visible = !sea && !piles;
    const u = raiseU(id, t), th = (u * Math.PI) / 2;
    this.shaft.rotation.set(0, 0, th - Math.PI / 2);
    this.scaffold.visible = scaffoldOn(id); this.capstans.visible = capstansOn(id);
    const ca = capAngle(t);
    this.bars.forEach((g, k) => { g.rotation.y = ca * (k % 2 ? 1 : -1) + k * 0.4; });
    const ax = Math.cos(th), ay = Math.sin(th), A = 21.5;
    this.lifts.forEach((r, k) => {
      r.mesh.visible = scaffoldOn(id);
      const z = k < 2 ? -1.3 : 1.3, x = k % 2 ? 1.6 : -1.6;
      r.set(V(x, D0 + SC_H - 1.0, z), V(ax * A + (k % 2 ? 0.3 : -0.3) * ay, PED_TOP + ay * A, z * 1.05));
    });
    this.piles.forEach((m, k) => { m.visible = piles; m.position.y = D0 + pileTop(t, k); });
    this.fleet.visible = sea;
    this.fleet.position.set(LANE_X, SEA_Y, bargeZ(t));
    this.wagon.visible = id === 9;
    const sh = shakeAt(t);
    this.car.position.set(sh, Math.abs(sh) * 0.6, 0);
    const tip = cupTip(t), wob = t < 49.1 ? sh * 6 : 0;
    this.cup.rotation.set(0, 0, -tip * (Math.PI / 2) * 0.98 - Math.max(0, wob));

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
