// The whole place as one three.js scene: the sky, the suburb, the forest and the far office (town.ts), the cars (built
// here from boxes: a body, an open cabin of pillars and a roof so the driver shows, four wheels, a light bar on the
// police cars), the search drone with its four rotors, the grainy picture on the office board, clouds, foreground props
// and the cast.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { V, lam, Kit, Ray, kitClone, setSightLines, boxGeo } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, cloudHD } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { buildTown, boardTex } from "./town";
import { stage } from "./cast";
import { FPS, RY, FX, BAR_Z, SHOTS, camAt, FOREGROUND, ShotDef, carX, droneAt, BOARD, KICK_FRAMES } from "./story";

// ---------------- assets ----------------
const KENNEY = ["lantern", "grass_large"];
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


// ---------------- the cars and the drone ----------------
const meshOf = (geo: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; o.receiveShadow = true; return o; };
const tyreM = () => lam("tyre042", () => ({ color: "#2a2a30" }));
const hubM = () => lam("hub042", () => ({ color: "#c8c2b4" }));
const darkM = () => lam("carDark042", () => ({ color: "#3a3a44" }));
/** a small car along +x: body, open cabin (pillars + roof), wheels; police: white with a blue band and a light bar */
const car = (col: string, police: boolean) => {
  const g = new THREE.Group();
  const body = lam("carBody" + col, () => ({ color: col }));
  g.add(meshOf(boxGeo(V(-2.1, 0.35, -0.85), V(2.1, 1.0, 0.85)), body));
  g.add(meshOf(boxGeo(V(1.2, 0.95, -0.82), V(2.15, 1.08, 0.82)), body));
  if (police) g.add(meshOf(boxGeo(V(-2.12, 0.6, -0.87), V(2.12, 0.78, 0.87)), lam("policeBand042", () => ({ color: "#2f4fa8" }))));
  for (const [x, z] of [[-1.15, -0.78], [-1.15, 0.78], [0.95, -0.78], [0.95, 0.78], [-0.1, -0.78], [-0.1, 0.78]] as const)
    g.add(meshOf(boxGeo(V(x - 0.06, 1.0, z - 0.05), V(x + 0.06, 1.62, z + 0.05)), darkM()));
  g.add(meshOf(boxGeo(V(-1.25, 1.6, -0.84), V(1.0, 1.7, 0.84)), body));
  if (police) {
    g.add(meshOf(boxGeo(V(-0.35, 1.7, -0.55), V(0.05, 1.86, 0)), lam("lightBlue042", () => ({ color: "#3f6fd8", emissive: new THREE.Color(0.25, 0.45, 1.6) }))));
    g.add(meshOf(boxGeo(V(-0.35, 1.7, 0), V(0.05, 1.86, 0.55)), lam("lightRed042", () => ({ color: "#d83f3f", emissive: new THREE.Color(1.6, 0.3, 0.3) }))));
  }
  for (const x of [-1.35, 1.35]) for (const z of [-0.86, 0.86]) {
    const w = new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16); w.rotateX(Math.PI / 2); w.translate(x, 0.36, z);
    g.add(meshOf(w, tyreM()));
    const h = new THREE.CylinderGeometry(0.15, 0.15, 0.24, 10); h.rotateX(Math.PI / 2); h.translate(x, 0.36, z);
    g.add(meshOf(h, hubM()));
  }
  // headlights
  for (const z of [-0.55, 0.55]) g.add(meshOf(boxGeo(V(2.1, 0.7, z - 0.16), V(2.16, 0.86, z + 0.16)), lam("headlamp042", () => ({ color: "#fff4d0", emissive: new THREE.Color(1.2, 1.1, 0.8) }))));
  return g;
};
/** the search drone: a dark body, four arms, four pale rotor discs, a heat camera underneath */
const drone = () => {
  const g = new THREE.Group();
  g.add(meshOf(boxGeo(V(-0.35, -0.12, -0.35), V(0.35, 0.12, 0.35)), darkM()));
  for (const a of [0.785, 2.356, 3.927, 5.498]) {
    const arm = boxGeo(V(0, -0.04, -0.05), V(0.75, 0.04, 0.05)); arm.rotateY(a); g.add(meshOf(arm, darkM()));
    const d = new THREE.CylinderGeometry(0.42, 0.42, 0.02, 20); d.translate(0.75 * Math.cos(a), 0.1, -0.75 * Math.sin(a));
    g.add(meshOf(d, lam("rotor042", () => ({ color: "#c8d0d8" }))));
  }
  g.add(meshOf(new THREE.SphereGeometry(0.14, 12, 8).translate(0, -0.2, 0), lam("droneCam042", () => ({ color: "#1a1a20" }))));
  g.add(meshOf(new THREE.SphereGeometry(0.05, 8, 6).translate(0.3, 0.05, 0.3), lam("droneLed042", () => ({ color: "#ff5040", emissive: new THREE.Color(2.0, 0.4, 0.3) }))));
  g.scale.setScalar(2.2);
  return g;
};
/** police cars parked along the suburb road (shots 5, 6, 10) and at the barrier */
const PARKED: [number, number, number][] = [[-3, -1.7, 0.08], [6.5, -1.6, -0.05], [-12, 1.7, 3.2], [FX + 1.6, BAR_Z + 5.5, 1.5708]];

// the shots lit from behind the lens, so faces read inside
/** the golden shots: the low sun a little higher and from beside the lens, so the forest's shadows do not swallow the suburb and the faces stay warm */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 2: { az: 125, el: 16 }, 3: { az: 125, el: 16 }, 8: { az: 125, el: 16 }, 12: { az: 125, el: 16 } };
/** fog [near, far] per shot */
const fogAt = (id: number): [number, number] => (id === 11 ? [60, 520] : [40, 620]);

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
  private driverCar: THREE.Group; private drones: THREE.Group[] = []; private police: THREE.Group[] = [];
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

    buildTown(R, kit, sightLines());
    // ---- the cars, the drones, the picture on the board ----
    this.driverCar = car("#d8a23a", false); R.add(this.driverCar);
    for (const [x, z, yaw] of PARKED) { const c = car("#efece4", true); c.position.set(x, RY, z); c.rotation.y = yaw; R.add(c); this.police.push(c); }
    for (let i = 0; i < 2; i++) { const d = drone(); this.drones.push(d); R.add(d); }
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.85), new THREE.MeshBasicMaterial({ map: boardTex(), toneMapped: false }));
    pic.position.set(BOARD[0], 2.05, BOARD[2] - 0.02); pic.layers.set(NOINK); R.add(pic);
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
    // ---- the driver's car and the drones ----
    this.driverCar.visible = id === 3;
    for (const c of this.police) c.visible = [1, 5, 6, 7, 10, 11].includes(id); // the police only come on Monday
    this.driverCar.position.set(carX(t), RY, -1.4);
    void KICK_FRAMES;
    const dIds = [1, 7, 11];
    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i], on = dIds.includes(id) && (i === 0 || id !== 1);
      d.visible = on;
      if (!on) continue;
      const p = id === 1 ? [FX + 10.5 + Math.sin(t * 0.9), 5.4 + 0.3 * Math.sin(t * 1.7), -46] : droneAt(t + i * 4.5);
      d.position.set(p[0] + i * 9, p[1] + i * 2, p[2] - i * 7);
      d.rotation.set(0.06 * Math.sin(t * 1.4 + i), t * 0.2 + i, 0.05 * Math.cos(t * 1.1 + i));
    }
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
