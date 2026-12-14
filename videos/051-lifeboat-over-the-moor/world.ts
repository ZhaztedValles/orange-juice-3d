// The whole film as one three.js scene: the sky, the sets (town.ts), the sea, the moored harbour boats, the lifeboat
// Louisa (white hull, blue sheer, oars for the rowing shot) and her four-wheeled carriage (one wheel can come off), the
// ropes from the carriage to the horse team and to the men holding it back, the three-masted ship in trouble, the steam
// tug, the boy's sled, the garden wall's corner and its rubble, clouds, foreground props, the cast.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { V, Kit, Ray, kitClone, setSightLines, boxGeo, Batch, lam } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, cloudHD } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { twoTone } from "../../src/engine/shade";
import { water as waterTex } from "../../src/engine/paint";
import { buildTown, Sets } from "./town";
import { stage } from "./cast";
import {
  FPS, SHOTS, camAt, FOREGROUND, ShotDef, KICK_FRAMES, WATER_Y, HILL, roadY, ON_HILL, ON_LANE, ON_SNOW, HOME_BOAT, LAUNCH, SHIP, S, P, shoreY, laneX,
  boatOnHill, wheelOff, wallUp, sledX, launchZ, shipRoll, tugX, T_LEAVE,
} from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_cone", "tree_oak", "tree_fat", "plant_bush", "lantern"];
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

/** every lens position of the film looking at its subject (houses and props there are left out) */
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

// ---------------- moving pieces ----------------
const mat = (key: string, col: string, side = false) => lam(key + "051", () => ({ color: col, ...(side ? { side: THREE.DoubleSide } : {}) }));
const shadows = (g: THREE.Object3D) => g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
/** a hull (4.4 m long at s = 1) as a batch into g, origin at the keel centre: an extruded hull wall (pointed bow toward
 *  +z), a rim, a plank floor and thwarts */
const hull = (b: Batch, col: string, rimCol: string, k = 1, stern = 0.8, wk = 1, hk = 1) => {
  const w = k * wk;
  const outline = (q: number) => { const sh = new THREE.Shape(); sh.moveTo(-stern * q * w, -2.2 * k); sh.lineTo(stern * q * w, -2.2 * k); sh.quadraticCurveTo(0.95 * q * w, 0.6 * k, 0, 2.2 * k); sh.quadraticCurveTo(-0.95 * q * w, 0.6 * k, -stern * q * w, -2.2 * k); return sh; };
  const wall = outline(1); wall.holes.push(new THREE.Path(outline(0.86).getPoints(24).reverse()));
  const hw = new THREE.ExtrudeGeometry(wall, { depth: 0.75 * k * hk, bevelEnabled: false, curveSegments: 16 }); hw.rotateX(-Math.PI / 2); b.add(hw, mat("hull" + col, col));
  const rim = new THREE.ExtrudeGeometry(wall, { depth: 0.1 * Math.min(k, 2.5), bevelEnabled: false, curveSegments: 16 }); rim.rotateX(-Math.PI / 2); rim.translate(0, 0.75 * k * hk - 0.1 * Math.min(k, 2.5) + 0.02, 0); b.add(rim, mat("rim" + rimCol, rimCol));
  const floor = new THREE.ExtrudeGeometry(outline(0.9), { depth: 0.12 * k, bevelEnabled: false, curveSegments: 16 }); floor.rotateX(-Math.PI / 2); b.add(floor, mat("inside", "#6a4a34"));
};
/** the Louisa: 10.4 m, white with a blue sheer, five thwarts, a little mast stepped down; bow toward +z. Oars are
 *  returned separately so world.ts can row them */
const louisa = () => {
  const g = new THREE.Group(), b = new Batch(), k = 2.36;
  hull(b, "#e8e2d4", "#2f4f8a", k, 0.62, 0.5, 0.55);
  for (let i = 0; i < 5; i++) { const z = -3.4 + i * 1.6; b.add(boxGeo(V(-0.9, 0.55, z - 0.14), V(0.9, 0.63, z + 0.14)), mat("thwart", "#8a6a48")); }
  b.add(boxGeo(V(-0.05, 0, 4.6), V(0.05, 1.25, 5.0)), mat("stem", "#2f4f8a"));
  b.build(g);
  const oars: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const o = new THREE.Group(), side = i % 2 ? 1 : -1, z = -2.6 + Math.floor(i / 2) * 2.2;
    const m = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.07, 0.1).translate(side * 2.1, 0, 0), mat("oar", "#c8a878"));
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.32).translate(side * 3.9, 0, 0), mat("oar", "#c8a878"));
    o.add(m, blade); o.position.set(side * 0.95, 1.0, z); o.userData.side = side; o.visible = false;
    g.add(o); oars.push(o);
  }
  shadows(g);
  return { g, oars };
};
/** the carriage: two long beams on two axles, four big wheels (separate, one can come off), a drawbar; along +x, origin
 *  on the ground under its centre; the boat rides on top (keel at y 1.18) */
const WHEELS: [number, number][] = [[-3.1, -1.25], [-3.1, 1.25], [3.1, -1.25], [3.1, 1.25]];
const carriage = () => {
  const g = new THREE.Group(), b = new Batch(), wood = mat("cwood", "#6a4a30"), dark = mat("cdark", "#3a2a20");
  for (const z of [-0.75, 0.75]) b.add(boxGeo(V(-4.6, 0.95, z - 0.14), V(4.6, 1.18, z + 0.14)), wood);
  for (const x of [-3.1, 3.1]) b.add(boxGeo(V(x - 0.1, 0.72, -1.2), V(x + 0.1, 0.9, 1.2)), dark);
  for (const x of [-1.6, 0, 1.6]) b.add(boxGeo(V(x - 0.12, 1.0, -0.9), V(x + 0.12, 1.2, 0.9)), wood);
  b.add(boxGeo(V(4.6, 0.92, -0.08), V(6.8, 1.04, 0.08)), dark); // the drawbar
  b.add(boxGeo(V(6.7, 0.92, -0.7), V(6.86, 1.04, 0.7)), dark); // the swingle bar the traces hook on
  b.build(g);
  const wheels: THREE.Group[] = [];
  for (const [x, z] of WHEELS) {
    const w = new THREE.Group(), wb = new Batch();
    wb.add(new THREE.TorusGeometry(0.74, 0.07, 8, 28), mat("tyre", "#2e3036"));
    wb.add(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 12).rotateX(Math.PI / 2), dark);
    for (let s = 0; s < 8; s++) wb.add(new THREE.BoxGeometry(0.06, 1.4, 0.06).rotateZ((s / 8) * Math.PI), wood);
    wb.add(new THREE.TorusGeometry(0.68, 0.06, 6, 28), wood);
    wb.build(w);
    w.position.set(x, 0.8, z); g.add(w); wheels.push(w);
  }
  shadows(g);
  return { g, wheels };
};
/** the three-masted ship: a long dark hull, three masts with furled and torn sails; bow toward +z */
const ship = () => {
  const g = new THREE.Group(), b = new Batch();
  hull(b, "#3a3430", "#c8b890", 6.5, 0.7, 0.55, 0.8);
  b.add(boxGeo(V(-3.0, 3.6, -11), V(3.0, 3.8, 11)), mat("deck", "#8a6a48"));
  for (const [z, h] of [[-7, 20], [0, 24], [7, 21]] as const) {
    b.add(new THREE.CylinderGeometry(0.22, 0.3, h, 8).translate(0, 3.8 + h / 2, z), mat("mast", "#4a3424"));
    for (const [y, w] of [[0.45, 9], [0.7, 7], [0.9, 5]] as const) b.add(new THREE.CylinderGeometry(0.12, 0.12, w, 6).rotateZ(Math.PI / 2).translate(0, 3.8 + h * y, z), mat("mast", "#4a3424"));
    const sail = new THREE.PlaneGeometry(6.4, 4.2, 4, 1), p = sail.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.6 * Math.cos((p.getX(i) / 6.4) * Math.PI));
    sail.translate(0, 3.8 + h * 0.58, z + 0.3); b.add(sail, mat("sail", "#e6dcc4", true));
  }
  b.build(g);
  shadows(g);
  return g;
};
/** a little steam tug: a black hull, a white deckhouse, a red funnel; bow toward +z */
const tug = () => {
  const g = new THREE.Group(), b = new Batch();
  hull(b, "#26262c", "#c9483c", 2.6, 0.75, 0.6, 0.6);
  b.add(boxGeo(V(-1.1, 0.3, -2.2), V(1.1, 2.4, 1.4)), mat("house", "#e8e2d4"));
  b.add(new THREE.CylinderGeometry(0.45, 0.5, 2.6, 12).translate(0, 3.6, -0.2), mat("funnel", "#c9483c"));
  b.add(new THREE.CylinderGeometry(0.47, 0.47, 0.5, 12).translate(0, 5.0, -0.2), mat("ftop", "#1e1e22"));
  b.build(g);
  shadows(g);
  return g;
};
/** small boats moored in the harbour and off the beach: x, z, yaw, colour */
const MOORED: [number, number, number, string][] = [[-24, 8, 0.4, "#b8463c"], [-34, 12, -0.3, "#3f6fb5"], [6, 10, 1.2, "#e0b04a"], [-44, 6, 0.9, "#5a7a4a"]];
const dinghy = (col: string) => { const g = new THREE.Group(), b = new Batch(); hull(b, col, "#3a2a22", 1, 0.8, 0.7, 1); b.build(g); shadows(g); return g; };
/** the boy's sled: two runners curled up at the front, a slatted seat; along +x */
const sled = () => {
  const g = new THREE.Group(), b = new Batch(), wood = mat("sled", "#b8463c"), run = mat("runner", "#3a2a20");
  for (const z of [-0.28, 0.28]) {
    b.add(boxGeo(V(-0.7, 0, z - 0.03), V(0.55, 0.05, z + 0.03)), run);
    b.add(new THREE.TorusGeometry(0.14, 0.025, 6, 12, Math.PI).rotateZ(-Math.PI / 2).translate(0.55, 0.14, z), run);
    for (const x of [-0.5, 0.0, 0.4]) b.add(boxGeo(V(x - 0.03, 0.05, z - 0.03), V(x + 0.03, 0.24, z + 0.03)), run);
  }
  for (const x of [-0.6, -0.35, -0.1, 0.15, 0.4]) b.add(boxGeo(V(x - 0.09, 0.24, -0.36), V(x + 0.09, 0.29, 0.36)), wood);
  b.build(g);
  shadows(g);
  return g;
};
/** a rope as a thin box stretched between two points */
class Rope {
  m: THREE.Mesh;
  constructor(root: THREE.Object3D, w = 0.04) { this.m = new THREE.Mesh(new THREE.BoxGeometry(w, w, 1).translate(0, 0, 0.5), mat("rope", "#8a7458")); this.m.castShadow = true; root.add(this.m); }
  set(a: THREE.Vector3, b: THREE.Vector3) { this.m.visible = true; this.m.position.copy(a); this.m.lookAt(b); this.m.scale.set(1, 1, a.distanceTo(b)); }
}

/** per-shot sun tweaks (az / el in degrees) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = {};
/** fog [near, far] per shot */
const fogAt = (id: number): [number, number] => (id === 2 ? [70, 640] : [45, 520]);

/** where the carriage stands for a shot: position, pitch, heading (+1 bow along +x) */
export const carriagePose = (id: number, t: number): { p: THREE.Vector3; pitch: number; dir: number; yaw: number } | null => {
  if (ON_HILL.has(id)) {
    const { x, dir } = boatOnHill(id, t), y0 = roadY(x - 3.1), y1 = roadY(x + 3.1);
    return { p: V(HILL[0] + x, HILL[1] + (y0 + y1) / 2, HILL[2]), pitch: Math.atan2(y1 - y0, 6.2), dir, yaw: 0 };
  }
  if (id === 9) return { p: V(...P(laneX(t), 0, -0.55)), pitch: 0, dir: 1, yaw: 0 };
  if (id >= 3 && id <= 6) return { p: V(...HOME_BOAT), pitch: 0, dir: 1, yaw: 0 };
  if (id === 14 || id === 16) return { p: V(LAUNCH[0], 0, LAUNCH[2]), pitch: 0, dir: 1, yaw: -Math.PI / 2 };
  return null;
};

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
  private clouds: THREE.Mesh[] = [];
  private sea: THREE.Mesh; private waterMat: THREE.MeshLambertMaterial;
  private boat: THREE.Group; private oars: THREE.Group[];
  private cartOuter = new THREE.Group(); private cartInner = new THREE.Group(); private cart: THREE.Group; private wheels: THREE.Group[];
  private boatSeat = new THREE.Group();
  private ship: THREE.Group; private tug: THREE.Group; private sled: THREE.Group;
  private moored: { g: THREE.Group; m: [number, number, number, string] }[] = [];
  private ropes: Rope[] = [];
  private sets!: Sets;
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
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.3, d = 600 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], transparent: true, depthWrite: false, fog: false }));
      const w = 200 + (i % 4) * 40;
      m.position.set(Math.cos(a) * d, 90 + (i % 4) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    this.sets = buildTown(R, kit, sightLines());
    // ---- the sea (its own plane over the coast only, well above the bed) ----
    this.waterMat = twoTone(new THREE.MeshLambertMaterial({ map: waterTex() })) as THREE.MeshLambertMaterial;
    const w = new THREE.PlaneGeometry(800, 400, 1, 1); w.rotateX(-Math.PI / 2); w.translate(0, 0, 200);
    const uv = w.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 800) / 16, (uv.getY(i) * 400) / 16);
    this.sea = new THREE.Mesh(w, this.waterMat); this.sea.receiveShadow = true; this.sea.position.y = WATER_Y; R.add(this.sea);
    // ---- the boat, the carriage, the ship, the tug, the sled, the moored boats, the ropes ----
    const L = louisa(); this.boat = L.g; this.oars = L.oars; R.add(this.boat);
    const C = carriage(); this.cart = C.g; this.wheels = C.wheels;
    this.cartInner.add(this.cart); this.cartOuter.add(this.cartInner); R.add(this.cartOuter);
    this.boatSeat.position.set(0, 1.18, 0); this.boatSeat.rotation.y = Math.PI / 2; this.cart.add(this.boatSeat);
    this.ship = ship(); R.add(this.ship);
    this.tug = tug(); R.add(this.tug);
    this.sled = sled(); R.add(this.sled);
    for (const m of MOORED) { const g = dinghy(m[3]); R.add(g); this.moored.push({ g, m }); }
    for (let k = 0; k < 4; k++) this.ropes.push(new Rope(R));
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
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the carriage (and the boat on it unless `boatOff`) */
  private poseCarriage(id: number, t: number) {
    const cp = carriagePose(id, t);
    this.cartOuter.visible = !!cp;
    if (!cp) return null;
    this.cartOuter.position.copy(cp.p); this.cartOuter.rotation.set(0, cp.yaw, cp.pitch, "YZX");
    this.cartInner.rotation.set(0, cp.dir > 0 ? 0 : Math.PI, 0);
    // rolling wheels (the off wheel lies in the road)
    const off = wheelOff(id, t), dist = ON_HILL.has(id) ? boatOnHill(id, t).x : 0;
    this.wheels.forEach((w, i) => {
      const [x, z] = WHEELS[i];
      if (i === 1 && off > 0) { // the rear near wheel: slides off its axle and falls flat beside the carriage
        w.position.set(x - 0.3 * off, 0.8 - 0.62 * off, z + 1.1 * off); w.rotation.set(-1.45 * off, 0, 0);
      } else { w.position.set(x, 0.8, z); w.rotation.set(0, 0, -dist / 0.8 * cp.dir); }
    });
    this.cart.rotation.set(0.07 * off, 0, 0);
    return cp;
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
    [this.fog.near, this.fog.far] = fogAt(id);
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
      const m = this.clouds[i], mat2 = m.material as THREE.MeshBasicMaterial;
      m.position.x = cam.position.x + Math.cos((i / 12) * Math.PI * 2 + 0.3) * (600 + (i % 3) * 60);
      m.position.z = cam.position.z + Math.sin((i / 12) * Math.PI * 2 + 0.3) * (600 + (i % 3) * 60);
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat2.map = this.cloudMaps[s.light][i % 4];
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- the sea and its boats ----
    const away = ON_HILL.has(id) || ON_LANE.has(id) || ON_SNOW.has(id);
    this.sea.visible = !away;
    this.waterMat.color.set(id === 5 ? "#9ea8a4" : "#b4bcac");
    const rough = id === 5 || id === 15 ? 1 : 0.3;
    for (const { g, m } of this.moored) {
      g.visible = !away && id !== 15;
      g.position.set(m[0], WATER_Y - 0.3 + 0.12 * rough * Math.sin(t * 2.1 + m[0]), m[1]);
      g.rotation.set(0.05 * rough * Math.sin(t * 1.7 + m[1]), m[2], 0.06 * rough * Math.sin(t * 1.9 + m[0]));
    }
    // ---- the carriage and the Louisa ----
    const cp = this.poseCarriage(id, t);
    for (const o of this.oars) o.visible = false;
    const boatOn = id < 14 && !ON_SNOW.has(id);
    if (boatOn && cp) { // riding on the carriage
      if (this.boat.parent !== this.boatSeat) this.boatSeat.add(this.boat);
      this.boat.visible = true; this.boat.position.set(0, 0, 0); this.boat.rotation.set(0, 0, 0);
    } else {
      if (this.boat.parent !== this.root) this.root.add(this.boat);
      this.boat.visible = id >= 14;
      if (id === 14) { // off the carriage on the beach, down the shingle and afloat
        const z = launchZ(t), on = Math.max(0, Math.min(1, 1 - (z - LAUNCH[2] - 3.4) / 3.2)), y = Math.max(WATER_Y - 0.75, shoreY(z) + 1.18 * on);
        const afloat = y <= WATER_Y - 0.74;
        this.boat.position.set(LAUNCH[0], y + (afloat ? 0.12 * Math.sin(t * 2.2) : 0), z);
        this.boat.rotation.set(afloat ? 0.05 * Math.sin(t * 2.2) : Math.atan2(shoreY(z - 2) - shoreY(z + 2), 4) * (1 - on), 0, afloat ? 0.04 * Math.sin(t * 1.6) : 0);
      } else if (id === 16) { // far out by the ship
        this.boat.position.set(SHIP[0] - 30, WATER_Y - 0.75 + 0.2 * Math.sin(t * 2.2), SHIP[2] - 34); this.boat.rotation.set(0.06 * Math.sin(t * 2.2), 0.4, 0);
      } else if (id === 15) { // at sea beside the ship, rowing hard to hold station
        this.boat.position.set(SHIP[0] - 12, WATER_Y - 0.75 + 0.25 * Math.sin(t * 2.2), SHIP[2] - 6);
        this.boat.rotation.set(0.08 * Math.sin(t * 2.2), 0.5, 0.07 * Math.sin(t * 1.8));
        const ph = (t * 1.1) % 1;
        for (const o of this.oars) { o.visible = true; o.rotation.set(0, (o.userData.side as number) * (0.5 * Math.sin(ph * Math.PI * 2)), (o.userData.side as number) * (0.18 + 0.1 * Math.cos(ph * Math.PI * 2))); }
      }
    }
    // on the beach the carriage stays put while the boat leaves it
    // ---- the ship and the tug (shots 15; the ship far off in 14) ----
    this.ship.visible = id >= 14;
    this.ship.position.set(SHIP[0], WATER_Y - 1.2, SHIP[2]); this.ship.rotation.set(0, -0.6, id === 15 ? shipRoll(t) : 0.02);
    this.tug.visible = id === 15;
    this.tug.position.set(tugX(t), WATER_Y - 0.6, SHIP[2] - 14); this.tug.rotation.set(0, -Math.PI / 2, 0.04 * Math.sin(t * 1.5));
    // ---- the sled ----
    this.sled.visible = ON_SNOW.has(id);
    if (ON_SNOW.has(id)) {
      const x = sledX(id, t), p = S(x, 0.03, 0.2), a = Math.atan2(-(S(x + 0.5, 0, 0)[1] - S(x - 0.5, 0, 0)[1]), 1);
      this.sled.position.set(...p); this.sled.rotation.set(0, 0, -a);
    }
    // ---- the garden wall ----
    const wu = wallUp(id, t);
    this.sets.wall.visible = wu > 0.01; this.sets.wall.scale.set(1, Math.max(0.01, wu), 1);
    this.sets.rubble.visible = wu < 0.99; this.sets.rubble.scale.set(1, Math.max(0.01, 1 - wu), 1);
    // ---- ropes: traces from the carriage to the team; in 13 two ropes back from the stern to the men behind ----
    for (const r of this.ropes) r.m.visible = false;
    if (cp && ON_HILL.has(id)) {
      this.cartOuter.updateMatrixWorld(true);
      const tip = (z: number) => V(6.78, 0.98, z).applyMatrix4(this.cart.matrixWorld);
      const lead = ON_HILL.has(id) ? boatOnHill(id, t).x + 8.6 * cp.dir : 0;
      for (const [k, z] of [[0, -0.6], [1, 0.6]] as const) {
        const a = tip(z), b = V(HILL[0] + lead - 1.4 * cp.dir, HILL[1] + roadY(lead - 1.4 * cp.dir) + 1.35, HILL[2] + z * 1.2);
        this.ropes[k].set(a, b);
      }
      if (id === 13) {
        const back = (z: number) => V(-4.5, 0.98, z).applyMatrix4(this.cart.matrixWorld);
        const bx = boatOnHill(id, t).x + 7.6;
        for (const [k, z] of [[2, -0.7], [3, 0.7]] as const) this.ropes[k].set(back(z), V(HILL[0] + bx, HILL[1] + roadY(bx) + 1.1, HILL[2] + z * 1.3));
      }
    }
    void KICK_FRAMES; void T_LEAVE;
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
      const ac = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      ac.r = this.pool.req(p.key, w, h, k, p.draw);
      ac.mesh.visible = true;
      ac.mesh.position.set(p.x, p.y, p.z);
      ac.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      ac.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (ac.mat.emissiveMap) ac.mat.emissive.set(tint);
      ac.mesh.castShadow = L.actorShadow;
      used.push(ac);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const ef = this.fx(fi++);
      ef.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      ef.use(!!p.soft);
      ef.mesh.visible = true;
      ef.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) ef.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { ef.mesh.quaternion.copy(cam.quaternion); ef.mesh.rotateZ(p.rot ?? 0); }
      ef.mesh.scale.set(p.w, p.h, 1);
      fused.push(ef);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const ac of used) ac.bind();
    for (const ef of fused) ef.bind();
    return focus;
  }
}
