// The whole film as one three.js scene: the sky, the sets (town.ts), the sea, Bleriot's little monoplane (linen wing,
// open girder tail, two-blade propeller that can snap off, wheels that fold on the pancake landing) and three more of
// its kind (Latham's on the sea, the old crash by the lamp shed, the one on show in the store), the destroyer,
// clouds, foreground props, the cast.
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
  FPS, SHOTS, camAt, FOREGROUND, ShotDef, KICK_FRAMES, planeAt, lathamAt, desAt, PlanePose, SHED_WRECK, STORE,
} from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_cone", "tree_oak", "tree_fat", "tree_default", "plant_bush", "hedge", "grass_large", "grass", "lantern"];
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
const mat = (key: string, col: string, side = false) => lam(key + "052", () => ({ color: col, ...(side ? { side: THREE.DoubleSide } : {}) }));
const shadows = (g: THREE.Object3D) => g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
/** a rod (square section w) from a to b, as geometry for a batch */
const rod = (a: THREE.Vector3, b: THREE.Vector3, w: number) => {
  const g = new THREE.BoxGeometry(w, w, a.distanceTo(b)).translate(0, 0, a.distanceTo(b) / 2);
  const m = new THREE.Matrix4().lookAt(a, b, Math.abs(b.y - a.y) > 0.98 * a.distanceTo(b) ? V(1, 0, 0) : V(0, 1, 0));
  // lookAt aims -z: flip to aim +z
  m.multiply(new THREE.Matrix4().makeRotationY(Math.PI));
  g.applyMatrix4(m); g.translate(a.x, a.y, a.z);
  return g;
};
/** linen wing cloth with darker rib lines */
const linenTex = (col: string) => ctex("linen052" + col, 256, 256, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(120,95,60,0.28)";
  for (let i = 0; i < 9; i++) g.fillRect(0, i * 29 + 6, 256, 3);
});
/** a hull (4.4 m long at k = 1) as a batch, origin at the keel centre, bow toward +z */
const hull = (b: Batch, col: string, rimCol: string, k = 1, stern = 0.8, wk = 1, hk = 1) => {
  const w = k * wk;
  const outline = (q: number) => { const sh = new THREE.Shape(); sh.moveTo(-stern * q * w, -2.2 * k); sh.lineTo(stern * q * w, -2.2 * k); sh.quadraticCurveTo(0.95 * q * w, 0.6 * k, 0, 2.2 * k); sh.quadraticCurveTo(-0.95 * q * w, 0.6 * k, -stern * q * w, -2.2 * k); return sh; };
  const wall = outline(1); wall.holes.push(new THREE.Path(outline(0.86).getPoints(24).reverse()));
  const hw = new THREE.ExtrudeGeometry(wall, { depth: 0.75 * k * hk, bevelEnabled: false, curveSegments: 16 }); hw.rotateX(-Math.PI / 2); b.add(hw, mat("hull" + col, col));
  const rim = new THREE.ExtrudeGeometry(wall, { depth: 0.1 * Math.min(k, 2.5), bevelEnabled: false, curveSegments: 16 }); rim.rotateX(-Math.PI / 2); rim.translate(0, 0.75 * k * hk - 0.1 * Math.min(k, 2.5) + 0.02, 0); b.add(rim, mat("rim" + rimCol, rimCol));
  const floor = new THREE.ExtrudeGeometry(outline(0.9), { depth: 0.12 * k, bevelEnabled: false, curveSegments: 16 }); floor.rotateX(-Math.PI / 2); floor.translate(0, 0.75 * k * hk - 0.12 * k - 0.3, 0); b.add(floor, mat("deck" + col, "#8a7a68"));
};

/** a Bleriot-type monoplane: nose along +x, the point under the wheels at the origin. Span about 7.8 m, length 7.6 m.
 *  Returns the group, the propeller (spins about x), the snapping blade, and the landing gear (folds back) */
export type Plane = { g: THREE.Group; body: THREE.Group; prop: THREE.Group; blade: THREE.Mesh; gear: THREE.Group };
const makePlane = (cloth: string, woodCol: string, tag: string): Plane => {
  const g = new THREE.Group(), body = new THREE.Group(), b = new Batch();
  const linen = lam("linen" + tag + "052", () => ({ map: linenTex(cloth), side: THREE.DoubleSide }));
  const wood = mat("pwood" + tag, woodCol), dark = mat("engine", "#2c2a2e"), wire = mat("wire", "#3a3436");
  // the covered front of the fuselage and the open girder tail
  b.add(boxGeo(V(0.2, 0.95, -0.38), V(2.3, 1.6, 0.38)), linen);
  const L: [number, number][] = [[0.95, -0.38], [0.95, 0.38], [1.6, -0.38], [1.6, 0.38]];
  const T: [number, number][] = [[1.3, -0.05], [1.3, 0.05], [1.48, -0.05], [1.48, 0.05]];
  for (let i = 0; i < 4; i++) b.add(rod(V(0.2, L[i][0], L[i][1]), V(-5.2, T[i][0], T[i][1]), 0.06), wood);
  for (const x of [-1.0, -2.4, -3.8]) {
    const u = (0.2 - x) / 5.4, y0 = 0.95 + (1.3 - 0.95) * u, y1 = 1.6 + (1.48 - 1.6) * u, zz = 0.38 + (0.05 - 0.38) * u;
    for (const s of [-1, 1]) b.add(rod(V(x, y0, s * zz), V(x, y1, s * zz), 0.045), wood);
    b.add(rod(V(x, y1, -zz), V(x, y1, zz), 0.045), wood);
    b.add(rod(V(x, y0, -zz), V(x, y1, zz), 0.03), wire);
  }
  // the engine: a dark drum with three cylinders fanned upward
  b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 16).rotateZ(Math.PI / 2).translate(2.45, 1.27, 0), dark);
  for (const a of [-0.9, 0, 0.9]) b.add(new THREE.BoxGeometry(0.2, 0.42, 0.2).translate(0, 0.42, 0).rotateX(a).translate(2.45, 1.27, 0), dark);
  // the wing: two halves with a little dihedral, the cabane and its wires
  for (const s of [-1, 1]) {
    const h = new THREE.BoxGeometry(1.9, 0.06, 3.5).translate(0, 0, s * 1.75).rotateX(-s * 0.04).translate(1.35, 1.62, s * 0.38);
    b.add(h, linen);
    for (const x of [0.5, 2.2]) b.add(rod(V(1.35, 2.55, 0), V(x, 1.75, s * 3.6), 0.018), wire);
    for (const x of [0.5, 2.2]) b.add(rod(V(1.35, 0.55, 0), V(x, 1.65, s * 3.6), 0.018), wire);
  }
  b.add(rod(V(1.0, 1.6, -0.3), V(1.35, 2.55, 0), 0.05), wood); b.add(rod(V(1.7, 1.6, 0.3), V(1.35, 2.55, 0), 0.05), wood);
  b.add(rod(V(1.0, 1.6, 0.3), V(1.35, 2.55, 0), 0.05), wood); b.add(rod(V(1.7, 1.6, -0.3), V(1.35, 2.55, 0), 0.05), wood);
  // the tail: the stabiliser with its elevator tips and the small rudder
  b.add(boxGeo(V(-5.3, 1.36, -1.1), V(-4.3, 1.42, 1.1)), linen);
  b.add(boxGeo(V(-5.65, 1.3, -0.04), V(-5.15, 2.25, 0.04)), linen);
  b.add(rod(V(-5.0, 1.3, 0), V(-5.3, 0.25, 0), 0.05), wood); // the tail skid
  // the seat
  b.add(boxGeo(V(-0.7, 1.0, -0.28), V(-0.15, 1.08, 0.28)), wood);
  b.build(body);
  // the landing gear: two struts and wheels under the front, folding back about the axle line
  const gear = new THREE.Group(), gb = new Batch();
  gear.position.set(1.3, 0.95, 0);
  for (const s of [-1, 1]) {
    gb.add(rod(V(0, 0, s * 0.3), V(0, -0.6, s * 0.75), 0.07), wood);
    gb.add(rod(V(0.4, 0, s * 0.3), V(0, -0.6, s * 0.75), 0.05), wood);
    gb.add(new THREE.TorusGeometry(0.29, 0.055, 8, 24).translate(0, -0.62, s * 0.8), mat("tyre", "#2e3036"));
    gb.add(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10).rotateX(Math.PI / 2).translate(0, -0.62, s * 0.8), dark);
    for (let k = 0; k < 6; k++) gb.add(new THREE.BoxGeometry(0.025, 0.56, 0.025).rotateZ((k / 6) * Math.PI).translate(0, -0.62, s * 0.8), wire);
  }
  gb.add(rod(V(0, -0.6, -0.75), V(0, -0.6, 0.75), 0.05), dark);
  gb.build(gear);
  body.add(gear);
  // the propeller: two blades; the second can snap off
  const prop = new THREE.Group(); prop.position.set(2.72, 1.27, 0);
  const bladeGeo = new THREE.BoxGeometry(0.05, 1.0, 0.17).translate(0, 0.52, 0);
  const pm = mat("blade", "#8a5a34");
  const b1 = new THREE.Mesh(bladeGeo, pm), b2 = new THREE.Mesh(bladeGeo.clone().rotateX(Math.PI), pm);
  b1.rotation.y = 0.25; b2.rotation.y = -0.25;
  prop.add(b1, b2, new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 10).rotateZ(Math.PI / 2), dark));
  body.add(prop);
  g.add(body);
  shadows(g);
  return { g, body, prop, blade: b2, gear };
};
/** set a plane to a pose: position, heading, pitch about its wing axis, bank about its nose axis, propeller, damage */
const posePlane = (pl: Plane, ps: PlanePose) => {
  pl.g.position.set(...ps.p); pl.g.rotation.set(ps.roll, ps.yaw, ps.pitch, "YZX");
  pl.prop.rotation.x = ps.spin;
  pl.gear.rotation.z = 1.05 * ps.broken; pl.gear.position.y = 0.95 - 0.12 * ps.broken;
  pl.body.position.y = -0.1 * ps.broken;
  const k = ps.blade;
  if (pl.blade.parent !== pl.prop) pl.prop.add(pl.blade);
  pl.blade.position.set(0.25 * k, -1.0 * k * k, 0.55 * k); pl.blade.rotation.set(Math.PI * 0.5 * k, -0.25 + 0.9 * k, 1.2 * k);
};
/** the destroyer: a long grey hull, bridge, three funnels, a mast; bow toward +z */
import { DES_DECK } from "./story";
export { DES_DECK };
const destroyer = () => {
  const g = new THREE.Group(), b = new Batch();
  hull(b, "#5d6470", "#3a3e46", 7, 0.55, 0.42, 0.55);
  const top = 0.75 * 7 * 0.55, grey = mat("dgrey", "#7a828c");
  b.add(boxGeo(V(-1.6, top - 0.5, 6), V(1.6, top + 2.4, 9.5)), grey);
  b.add(boxGeo(V(-1.9, top + 2.4, 6.6), V(1.9, top + 2.6, 9.0)), mat("ddark", "#3a3e46"));
  for (const z of [-4, 0, 4]) {
    b.add(new THREE.CylinderGeometry(0.7, 0.75, 4.2, 14).translate(0, top + 1.6, z), grey);
    b.add(new THREE.CylinderGeometry(0.72, 0.72, 0.5, 14).translate(0, top + 3.6, z), mat("ddark", "#3a3e46"));
  }
  b.add(new THREE.CylinderGeometry(0.1, 0.14, 9, 8).translate(0, top + 4.5, 10.5), mat("dmast", "#4a4034"));
  b.build(g);
  shadows(g);
  return g;
};
/** per-shot sun tweaks (az / el in degrees) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = {};
/** fog [near, far] per shot: the mist of the ten minutes alone (7), a long view of the cliffs from the sea (8) */
const fogAt = (id: number): [number, number] => (id === 7 ? [2, 70] : id === 8 ? [80, 760] : id === 1 || id === 15 ? [60, 640] : [45, 520]);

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
  private plane: Plane; private latham: Plane; private shedWreck: Plane; private showPlane: Plane;
  private des: THREE.Group;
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
    // ---- the sea: one plane in cells from the foot of the Dover cliffs out over the whole Channel ----
    this.waterMat = twoTone(new THREE.MeshLambertMaterial({ map: waterTex() })) as THREE.MeshLambertMaterial;
    const w = new THREE.PlaneGeometry(6500, 3100, 130, 62); w.rotateX(-Math.PI / 2); w.translate(250, 0, 1510);
    const uv = w.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 6500) / 16, (uv.getY(i) * 3100) / 16);
    this.sea = new THREE.Mesh(w, this.waterMat); this.sea.receiveShadow = true; R.add(this.sea);
    // ---- the aeroplanes, the destroyer, the yacht ----
    this.plane = makePlane("#e9dcbc", "#7a5434", "b"); R.add(this.plane.g);
    this.latham = makePlane("#efe6c8", "#5a3a26", "l"); R.add(this.latham.g);
    this.shedWreck = makePlane("#e9dcbc", "#7a5434", "b"); R.add(this.shedWreck.g);
    posePlane(this.shedWreck, { p: [SHED_WRECK[0], SHED_WRECK[1] - 0.3, SHED_WRECK[2]], yaw: 0.7, pitch: -0.42, roll: 0.22, spin: 0.5, broken: 1, blade: 1 });
    this.showPlane = makePlane("#efe3c4", "#7a5434", "b"); R.add(this.showPlane.g);
    posePlane(this.showPlane, { p: [STORE[0] + 0.6, 0.5, STORE[2] - 6.2], yaw: Math.PI - 0.35, pitch: 0, roll: 0, spin: 0.3, broken: 0, blade: 0 });
    this.des = destroyer(); R.add(this.des);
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
      m.visible = id !== 7;
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- the sea ----
    this.sea.visible = id !== 3 && id !== 13;
    this.waterMat.color.set(id === 7 ? "#9ea4a6" : id === 4 ? "#aab4ac" : "#b4bcac");
    // ---- the aeroplanes ----
    const ps = planeAt(id, t);
    this.plane.g.visible = !!ps;
    if (ps) posePlane(this.plane, ps);
    this.latham.g.visible = id === 4;
    if (id === 4) posePlane(this.latham, lathamAt(t));
    // ---- the destroyer ----
    this.des.visible = id === 5 || id === 6;
    const d = desAt(t);
    this.des.position.set(d[0], -1.2 + 0.08 * Math.sin(t * 1.3), d[2]); this.des.rotation.set(0.01 * Math.sin(t * 1.1), 0, 0.015 * Math.sin(t * 0.9));
    void KICK_FRAMES;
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
      const [w2, h, k] = p.size ?? [300, 500, 0.5];
      ac.r = this.pool.req(p.key, w2, h, k, p.draw);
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
    void this.sets;
    return focus;
  }
}
