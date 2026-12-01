// The whole place as one three.js scene: the sky, the river, the houseboat and the far sets (town.ts), the flying
// machine (built here from boxes: two pairs of fabric wings one behind the other, a long frame, two propellers between
// the wings, a cross-shaped tail, the pilot's little car underneath; its rear wings fold), its 1914 rebuild on floats,
// the copy hanging in the hall, the steamship of the golden end, clouds, foreground props and the cast.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { Batch, V, lam, Kit, Ray, kitClone, setSightLines, boxGeo } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, cloudHD, water, rep } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { buildTown, ship, Town } from "./town";
import { stage } from "./cast";
import { FPS, WY, SHOTS, camAt, FOREGROUND, ShotDef, aeroAt, hopY, shipX, LAKEX, HALL_Z, DOCKX, DOCK_Z } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_default", "tree_oak", "tree_fat", "tree_detailed", "tree-high-round", "lantern", "grass_large"];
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

const shadowAll = (o: THREE.Object3D) => o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });

// ---------------- the flying machine ----------------
const wingTex = () => ctex("wing041", 256, 128, (g) => {
  g.fillStyle = "#efe6cc"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "rgba(120,92,60,0.55)"; for (let x = 6; x < 256; x += 21) g.fillRect(x, 0, 4, 128);
  g.fillStyle = "rgba(120,92,60,0.7)"; g.fillRect(0, 0, 256, 7); g.fillRect(0, 121, 256, 7);
});
const wingM = () => lam("wingMat041", () => ({ map: wingTex(), side: THREE.DoubleSide }));
const tubeM = () => lam("tube041", () => ({ color: "#4a4448" }));
const carM = () => lam("car041", () => ({ color: "#9a6a3e" }));
const brassM = () => lam("brass041", () => ({ color: "#b8913e" }));
const floatM = () => lam("float041", () => ({ color: "#d8d0bc" }));
type Machine = { g: THREE.Group; rear: THREE.Group[]; front: THREE.Group[]; props: THREE.Group[] };
const meshOf = (geo: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; o.receiveShadow = true; return o; };
/** one wing half: a thin fabric panel from the root (z = 0) out to z = side * 7.2, pivoting at its root */
const wingHalf = (side: number) => {
  const p = new THREE.Group();
  const geo = boxGeo(V(-1.25, -0.03, side > 0 ? 0.35 : -7.3), V(1.25, 0.03, side > 0 ? 7.3 : -0.35));
  p.add(meshOf(geo, wingM()));
  // the front spar
  p.add(meshOf(boxGeo(V(1.12, -0.06, side > 0 ? 0.35 : -7.3), V(1.3, 0.08, side > 0 ? 7.3 : -0.35)), tubeM()));
  return p;
};
const machine = (floats: boolean): Machine => {
  const g = new THREE.Group(), rear: THREE.Group[] = [], front: THREE.Group[] = [], props: THREE.Group[] = [];
  // the frame: a long tube, the nose cone, king posts over each wing pair, the engine and the car underneath
  g.add(meshOf(boxGeo(V(-8.6, -0.12, -0.12), V(7.4, 0.12, 0.12)), tubeM()));
  const nose = new THREE.ConeGeometry(0.28, 1.1, 10); nose.rotateZ(-Math.PI / 2); nose.translate(7.9, 0, 0); g.add(meshOf(nose, brassM()));
  for (const x of [3.6, -4.4]) g.add(meshOf(boxGeo(V(x - 0.06, 0, -0.06), V(x + 0.06, 1.3, 0.06)), tubeM()));
  g.add(meshOf(boxGeo(V(-1.2, -0.75, -0.35), V(1.4, -0.12, 0.35)), tubeM()));
  g.add(meshOf(boxGeo(V(-0.2, -0.6, -0.3), V(0.7, -0.15, 0.3)), brassM()));
  g.add(meshOf(boxGeo(V(-0.5, -1.55, -0.5), V(1.4, -0.95, 0.5)), carM()));
  // the tail: a cross of two vanes at the back
  g.add(meshOf(boxGeo(V(-10.2, -0.03, -1.3), V(-8.4, 0.03, 1.3)), wingM()));
  g.add(meshOf(boxGeo(V(-10.2, -1.0, -0.03), V(-8.4, 1.0, 0.03)), wingM()));
  // the wings (front and rear pairs), pivoting at their roots for the fold
  for (const [x, list] of [[3.6, front], [-4.4, rear]] as const) for (const side of [-1, 1]) {
    const w = wingHalf(side); w.position.set(x, 0.3, 0); w.userData.side = side; g.add(w); list.push(w);
  }
  // two propellers between the wing pairs, on outriggers either side
  for (const side of [-1, 1]) {
    g.add(meshOf(boxGeo(V(-0.6, -0.06, side > 0 ? 0 : -1.9), V(-0.45, 0.06, side > 0 ? 1.9 : 0)), tubeM()));
    const p = new THREE.Group(); p.position.set(-0.75, 0, side * 1.9);
    p.add(meshOf(boxGeo(V(-0.06, -1.25, -0.16), V(0.06, 1.25, 0.16)), carM()));
    p.add(meshOf(boxGeo(V(-0.1, -0.12, -0.12), V(0.1, 0.12, 0.12)), brassM()));
    g.add(p); props.push(p);
  }
  if (floats) for (const side of [-1, 1]) {
    const f = new THREE.CylinderGeometry(0.42, 0.42, 6.5, 14); f.rotateZ(Math.PI / 2); f.translate(0.6, -2.1, side * 1.7);
    g.add(meshOf(f, floatM()));
    for (const x of [-1.6, 2.6]) g.add(meshOf(boxGeo(V(x - 0.06, -1.8, side * 1.7 - 0.06), V(x + 0.06, -0.1, side * 1.7 + 0.06)), tubeM()));
  }
  return { g, rear, front, props };
};
const pose = (m: Machine, fold: number, prop: number, wreck: boolean) => {
  for (const w of m.rear) { const s = w.userData.side as number; w.rotation.set(-s * (0.08 + fold * 1.25), 0, -0.5 * fold); }
  for (const w of m.front) { const s = w.userData.side as number; w.rotation.set(-s * (0.08 + fold * 0.55 + (wreck ? 0.2 : 0)), 0, 0.25 * fold); }
  for (const p of m.props) p.rotation.x = prop;
};

// the shots lit from behind the lens, so faces read inside
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 2: { az: 140, el: 40 }, 13: { az: 140, el: 40 } };
const indoor = (id: number) => id === 2 || id === 13;
/** fog [near, far] per shot */
const fogAt = (id: number): [number, number] => (indoor(id) ? [30, 200] : [40, 620]);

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
  private aero: Machine; private aero14: Machine; private hung: Machine;
  private steamer: THREE.Group;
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

    // ---- the river (a 60 x 60 cell plane; the far sets are outside it) ----
    const b = new Batch();
    const gg = new THREE.PlaneGeometry(1600, 1600, 60, 60);
    gg.rotateX(-Math.PI / 2); gg.translate(0, WY, 0);
    const uv = gg.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 80, uv.getY(i) * 80);
    b.add(gg, lam("river041", () => ({ map: rep(water(), 1, 1), color: "#7f9aa4" })));
    b.build(R);
    this.town = buildTown(R, kit, sightLines());
    // ---- the machines: on the river, the 1914 rebuild on floats, the one hanging in the hall ----
    this.aero = machine(false); R.add(this.aero.g);
    this.aero14 = machine(true); R.add(this.aero14.g);
    this.aero14.g.position.set(LAKEX, WY + 2.5, 0); this.aero14.g.rotation.y = 0.35;
    this.hung = machine(false); R.add(this.hung.g);
    this.hung.g.scale.setScalar(0.62); this.hung.g.position.set(0, 5.8, HALL_Z + 2.5); this.hung.g.rotation.set(0, 0.55, 0.05);
    pose(this.hung, 0, 0.6, false);
    // ---- the steamship ----
    this.steamer = new THREE.Group();
    const sb = new Batch(); ship(sb); sb.build(this.steamer); shadowAll(this.steamer);
    R.add(this.steamer);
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
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.position.x = cam.position.x + Math.cos((i / 12) * Math.PI * 2 + 0.3) * (600 + (i % 3) * 60);
      m.position.z = cam.position.z + Math.sin((i / 12) * Math.PI * 2 + 0.3) * (600 + (i % 3) * 60);
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- the machines and the ship ----
    const a = aeroAt(id, t);
    this.aero.g.visible = !!a;
    if (a) {
      this.aero.g.position.set(a.x, a.y, 0); this.aero.g.rotation.set(a.wreck ? 0.12 : 0, 0, a.pitch);
      pose(this.aero, a.fold, a.prop, a.wreck);
    }
    this.aero14.g.visible = id === 12;
    this.aero14.g.position.y = WY + 2.5 + (id === 12 ? hopY(t) : 0);
    this.aero14.g.rotation.z = id === 12 ? 0.08 * (hopY(t) / 1.5) : 0;
    pose(this.aero14, 0, t * 13, false);
    this.hung.g.visible = id === 13;
    this.steamer.visible = id === 14;
    this.steamer.position.set(shipX(t), 0, DOCK_Z - 6);
    void DOCKX;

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
