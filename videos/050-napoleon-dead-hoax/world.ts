// The whole film as one three.js scene: the sky, the quay of Dover / the Thames / Leith with its water, the country
// road, the park pond and Napoleon's camp, the London street with the Exchange (town.ts); the boats (the fisherman's
// boat on the Thames, a tall ship at Leith), the Ship Inn's hanging sign, the glowing lanterns of the night shots, the
// pond's water, the tricolour, clouds, foreground props and the cast.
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
import { FPS, SHOTS, camAt, FOREGROUND, ShotDef, KICK_FRAMES, WATER_Y, FAR_Z, QX, INN, BOAT, LEITH, POND, POND_R, T_SPLASH, T_PULLED } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_default", "tree_fat", "hedge", "lantern"];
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
    // rays are normalised (below), so they stop at the subject and never reach the facades behind it
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4], [0, -0.85], [-0.6, -0.85], [0.6, -0.85], [0, -1], [-0.7, -1], [0.7, -1], [-1, -0.5], [1, -0.5], [-1, 0], [1, 0]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty).normalize(), len: len - 0.6, core: sx === 0 && sy === 0 });
  }
  return out;
};


// ---------------- moving pieces ----------------
const hullMat = (col: string) => lam("hull049" + col, () => ({ color: col }));
const inside = () => lam("hullin049", () => ({ color: "#5a4030" }));
const sailM = () => lam("sail049", () => ({ color: "#efe6d2", side: THREE.DoubleSide }));
/** a boat (4.4 m long at s = 1) as its own group, origin at the keel centre: an extruded hull wall (pointed bow toward
 *  +z, square stern) with a plank floor and two thwarts; a sailing ship gets a mast with two square sails */
const boat = (col: string, s = 1, sail = false) => {
  const g = new THREE.Group(), b = new Batch();
  const outline = (k: number) => { const sh = new THREE.Shape(); sh.moveTo(-0.8 * k, -2.2 * k); sh.lineTo(0.8 * k, -2.2 * k); sh.quadraticCurveTo(0.95 * k, 0.6 * k, 0, 2.2 * k); sh.quadraticCurveTo(-0.95 * k, 0.6 * k, -0.8 * k, -2.2 * k); return sh; };
  const wall = outline(1); wall.holes.push(new THREE.Path(outline(0.88).getPoints(24).reverse()));
  const hull = new THREE.ExtrudeGeometry(wall, { depth: 0.75, bevelEnabled: false, curveSegments: 16 });
  hull.rotateX(-Math.PI / 2); b.add(hull, hullMat(col));
  const rim = new THREE.ExtrudeGeometry(wall, { depth: 0.08, bevelEnabled: false, curveSegments: 16 });
  rim.rotateX(-Math.PI / 2); rim.translate(0, 0.72, 0); b.add(rim, hullMat("#3a2a22"));
  const floor = new THREE.ExtrudeGeometry(outline(0.9), { depth: 0.12, bevelEnabled: false, curveSegments: 16 });
  floor.rotateX(-Math.PI / 2); b.add(floor, inside());
  for (const z of [-0.9, 0.5]) b.add(boxGeo(V(-0.72, 0.42, z - 0.14), V(0.72, 0.5, z + 0.14)), inside());
  if (sail) {
    b.add(new THREE.CylinderGeometry(0.06, 0.07, 3.4, 8).translate(0, 1.7, 0.3), inside());
    for (const [y, w, h] of [[1.55, 1.3, 1.0], [2.75, 1.0, 0.8]]) {
      const q = new THREE.PlaneGeometry(w, h, 4, 1), p = q.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * Math.cos((p.getX(i) / w) * Math.PI));
      q.translate(0, y, 0.42); b.add(q, sailM());
    }
  }
  b.build(g);
  g.scale.setScalar(s);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
};
/** boats on the water: x, z, yaw, hull colour, size, sails */
type Boat = { x: number; z: number; yaw: number; col: string; s: number; sail?: boolean };
const BOATS: Boat[] = [
  { x: -52, z: 9, yaw: 0.3, col: "#b8463c", s: 1 },
  { x: -18, z: 22, yaw: -0.5, col: "#3f6fb5", s: 1 },
  { x: 30, z: 26, yaw: 1.7, col: "#e0b04a", s: 1.2 },
  { x: 70, z: 9, yaw: 1.57, col: "#4a3a2e", s: 3.2, sail: true },
  { x: -80, z: 60, yaw: -1.6, col: "#3a3430", s: 3.4, sail: true },
  { x: 100, z: 90, yaw: 1.4, col: "#5a3a2a", s: 3, sail: true },
];
/** the Ship Inn's hanging sign: an iron bracket and a painted board (a sailing ship, no words) */
const signTex = () => ctex("sign050", 256, 160, (g) => {
  g.fillStyle = "#e9dcc0"; g.fillRect(0, 0, 256, 160); g.strokeStyle = "#3a2a22"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 150);
  g.fillStyle = "#3a5a8a"; g.fillRect(14, 118, 228, 30);
  g.fillStyle = "#6a3a22"; g.beginPath(); g.moveTo(60, 104); g.lineTo(196, 104); g.lineTo(180, 128); g.lineTo(76, 128); g.fill();
  g.fillStyle = "#3a2a22"; g.fillRect(124, 30, 6, 76);
  g.fillStyle = "#f4efe2"; g.beginPath(); g.moveTo(132, 34); g.lineTo(184, 96); g.lineTo(132, 96); g.fill();
  g.beginPath(); g.moveTo(122, 40); g.lineTo(80, 96); g.lineTo(122, 96); g.fill();
});
const signGroup = () => {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.8), new THREE.MeshBasicMaterial({ map: signTex(), side: THREE.DoubleSide }));
  board.position.set(0, -0.55, 0); board.rotation.y = Math.PI / 2; g.add(board);
  const bar = new THREE.Mesh(boxGeo(V(-0.03, -0.12, -0.03), V(0.03, 0, 0.03)), lam("iron050w", () => ({ color: "#2e3036" })));
  g.add(bar);
  const arm = new THREE.Mesh(boxGeo(V(-0.04, -0.04, -0.04), V(0.04, 0.04, 1.3)), lam("iron050w", () => ({ color: "#2e3036" })));
  arm.position.set(0, 0.02, -1.25); g.add(arm);
  return g;
};
/** lantern flames of the night shots (HDR, they bloom): by the inn door and along the quay */
const FLAMES: [number, number, number][] = [[INN[0] + 2.4, 2.75, INN[2] + 4.35], [INN[0] - 2.6, 2.75, INN[2] + 4.35], [-46, 3.75, -1.4], [-20, 3.75, -1.4]];

/** per-shot sun tweaks (az / el in degrees) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 15: { az: 40, el: 14 } };
/** fog [near, far] per shot */
const fogAt = (id: number, light: string): [number, number] => (light === "golden" ? [20, 360] : [30, 420]);
/** the shots on the quay set (its water shows) */
const QUAY = new Set([1, 3, 4, 13, 14]);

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
  private river: THREE.Mesh; private waterMat: THREE.MeshLambertMaterial;
  private boats: { g: THREE.Group; bt: Boat }[] = []; private fishBoat: THREE.Group; private pond: THREE.Mesh;
  private sign: THREE.Group;
  private sets!: Sets;
  private flames: THREE.Mesh[] = []; private flameMat: THREE.MeshBasicMaterial;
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
    // ---- the river (its own plane, well above the bed) ----
    this.waterMat = twoTone(new THREE.MeshLambertMaterial({ map: waterTex() })) as THREE.MeshLambertMaterial;
    const w = new THREE.PlaneGeometry(2 * QX, FAR_Z, 1, 1); w.rotateX(-Math.PI / 2); w.translate(0, 0, FAR_Z / 2);
    const uv = w.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 2 * QX) / 16, (uv.getY(i) * FAR_Z) / 16);
    this.river = new THREE.Mesh(w, this.waterMat); this.river.receiveShadow = true; this.river.position.y = WATER_Y; R.add(this.river);
    // ---- boats, the fisherman's boat, the inn sign, the pond's water ----
    for (const bt of BOATS) { const g = boat(bt.col, bt.s, bt.sail); R.add(g); this.boats.push({ g, bt }); }
    this.fishBoat = boat("#6a7a5a", 1.15); this.fishBoat.position.set(BOAT[0], WATER_Y - 0.3, BOAT[2]); this.fishBoat.rotation.y = 1.35; R.add(this.fishBoat);
    this.sign = signGroup(); this.sign.position.set(INN[0] + 3.4, 3.9, INN[2] + 5.4); R.add(this.sign);
    const pw = new THREE.CircleGeometry(POND_R + 0.15, 48); pw.rotateX(-Math.PI / 2);
    const puv = pw.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < puv.count; i++) puv.setXY(i, puv.getX(i) * 0.8, puv.getY(i) * 0.8);
    this.pond = new THREE.Mesh(pw, this.waterMat); this.pond.receiveShadow = true; this.pond.position.set(POND[0], -0.28, POND[2]); R.add(this.pond);
    // ---- the lantern flames (HDR, they bloom) ----
    this.flameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.6, 1.5), fog: false });
    for (const [x, y, z] of FLAMES) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), this.flameMat); m.scale.set(1, 1.4, 1); m.position.set(x, y, z); m.layers.set(NOINK); this.flames.push(m); R.add(m); }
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
    [this.fog.near, this.fog.far] = fogAt(id, s.light);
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
      m.position.x = cam.position.x + Math.cos((i / 12) * Math.PI * 2 + 0.3) * (600 + (i % 3) * 60);
      m.position.z = cam.position.z + Math.sin((i / 12) * Math.PI * 2 + 0.3) * (600 + (i % 3) * 60);
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- the water, the boats, the sign, the lanterns, the pond, the flag ----
    const quay = QUAY.has(id);
    this.river.visible = quay;
    this.waterMat.color.set("#b4bcac");
    for (const { g, bt } of this.boats) {
      g.visible = quay;
      g.position.set(bt.x, WATER_Y - 0.3 * bt.s, bt.z);
      g.rotation.set(0, bt.yaw, 0.03 * Math.sin(t * 1.3 + bt.x));
    }
    const tug = id === 13 ? Math.exp(-3 * Math.max(0, t - (T_PULLED - 0.07))) * Math.max(0, Math.sign(t - (T_PULLED - 0.07))) : 0;
    this.fishBoat.visible = quay;
    this.fishBoat.rotation.set(0.02 * Math.sin(t * 1.1), 1.35, 0.03 * Math.sin(t * 1.4) - 0.1 * tug);
    this.sign.visible = quay;
    this.sign.rotation.x = 0.05 * Math.sin(t * 1.7);
    for (const m of this.flames) m.visible = quay && s.light === "golden";
    const flick = 1 + 0.06 * Math.sin(t * 23) + 0.04 * Math.sin(t * 37);
    this.flameMat.color.setRGB(3.4 * flick, 2.6 * flick, 1.5 * flick);
    this.pond.visible = id === 11;
    const fl = this.sets.flag, fp = fl.geometry.getAttribute("position") as THREE.BufferAttribute;
    fl.visible = id === 2 || id === 15;
    for (let i = 0; i < fp.count; i++) { const x = fp.getX(i), u = (x + 0.9) / 1.8; fp.setZ(i, 0.16 * u * Math.sin(x * 3.4 - t * 5)); }
    fp.needsUpdate = true;
    this.sets.board.visible = id === 8 || id === 9;
    void KICK_FRAMES; void T_SPLASH; void LEITH;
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
