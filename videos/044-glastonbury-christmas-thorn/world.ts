// The whole place as one three.js scene: the sky, the levels, the hill, the town and the Tor (town.ts), the thorn on
// the crown (grown from the same parts as the static thorns, so it can sprout roots, boughs, thorns and blossom, and be
// felled), Joseph's boat with its square sail, the old axe head in the snow, clouds, foreground props and the cast.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { V, lam, Kit, Ray, kitClone, setSightLines, boxGeo } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, cloudHD } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { buildTown, thornParts, segMatrix, thornMatrix, bloomMatrix, CYL, CONE, BALL, bark, bloom, thornMat, Parts } from "./town";
import { stage } from "./cast";
import { FPS, SHOTS, camAt, FOREGROUND, ShotDef, TREE, treeState, sinkU, boatZ, LAND_X, WATER_Y, AXE_AT, KICK_FRAMES } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_cone", "hedge", "plant_bushDetailed"];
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


// ---------------- the thorn on the crown, the boat, the axe head ----------------
const meshOf = (geo: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; o.receiveShadow = true; o.matrixAutoUpdate = false; return o; };
/** the thorn on Wearyall Hill: one mesh per part, re-posed every frame from treeState */
class LiveTree {
  g = new THREE.Group(); private P: Parts = thornParts(7);
  private segs: THREE.Mesh[] = []; private thorns: THREE.Mesh[] = []; private blooms: THREE.Mesh[] = []; private roots: THREE.Mesh[] = [];
  private stump: THREE.Mesh;
  constructor(root: THREE.Object3D) {
    for (const s of this.P.segs) { const m = meshOf(CYL, bark()); this.segs.push(m); this.g.add(m); }
    for (let i = 0; i < this.P.thorns.length; i++) { const m = meshOf(CONE, thornMat()); this.thorns.push(m); this.g.add(m); }
    for (let i = 0; i < this.P.blooms.length; i++) { const m = meshOf(BALL, bloom()); m.castShadow = false; this.blooms.push(m); this.g.add(m); }
    for (let i = 0; i < 6; i++) { const m = meshOf(CYL, bark()); this.roots.push(m); root.add(m); }
    this.stump = meshOf(CYL, bark()); this.stump.matrix.compose(V(TREE[0], TREE[1] - 0.1, TREE[2]), new THREE.Quaternion(), V(0.2, 0.55, 0.2)); this.stump.matrixWorldNeedsUpdate = true;
    root.add(this.g, this.stump);
  }
  update(id: number, t: number, show: boolean) {
    const S = treeState(id, t);
    this.g.visible = show;
    const lift = id === 5 ? 0.45 * (1 - sinkU(t)) : 0;
    this.g.position.set(TREE[0], TREE[1] - 0.08 + lift + S.felled * 0.55, TREE[2]);
    this.g.rotation.set(-S.felled * 1.5, 0.4, 0);
    this.g.scale.setScalar(S.size);
    this.stump.visible = show && S.felled > 0;
    const b1 = Math.min(1, S.branches * 2), b2 = Math.max(0, S.branches * 2 - 1);
    this.P.segs.forEach((s, i) => {
      const k = s.lv === 0 ? 1 : s.lv === 1 ? b1 : b2, m = this.segs[i];
      m.visible = k > 0.01;
      if (m.visible) m.matrix.copy(segMatrix(s, k, s.lv === 0 ? 0.3 + 0.7 * S.branches : 1));
    });
    this.P.thorns.forEach((th, i) => { const m = this.thorns[i]; m.visible = S.thorns > 0.01; if (m.visible) m.matrix.copy(thornMatrix(th, S.thorns)); });
    this.P.blooms.forEach((bl, i) => {
      const k = Math.min(1, Math.max(0, (S.blossom - bl.d) / (1 - bl.d))), m = this.blooms[i];
      m.visible = k > 0.01; if (m.visible) m.matrix.copy(bloomMatrix(bl, k));
    });
    const rootsOn = show && (id === 6 || id === 7) && S.roots > 0.01;
    this.roots.forEach((m, i) => {
      m.visible = rootsOn;
      if (!rootsOn) return;
      const a = (i / 6) * Math.PI * 2 + 0.3, L = (0.6 + 0.25 * (i % 3)) * S.roots;
      const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(Math.cos(a), -0.12, Math.sin(a)).normalize());
      m.matrix.compose(V(TREE[0], TREE[1] + 0.02, TREE[2]), q, V(0.035, Math.max(1e-3, L), 0.035));
    });
    for (const m of [...this.segs, ...this.thorns, ...this.blooms, ...this.roots]) m.matrixWorldNeedsUpdate = true;
    this.stump.matrixWorldNeedsUpdate = true;
  }
}
/** sail cloth: undyed linen with a darker hem and a faint cross seam (unlit so a side sun does not grey it) */
const sailTex = () => ctex("sail044", 128, 128, (g) => {
  g.fillStyle = "#e4d6b6"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#b8a47e"; g.fillRect(0, 0, 128, 8); g.fillRect(0, 120, 128, 8); g.fillRect(0, 0, 8, 128); g.fillRect(120, 0, 8, 128);
  g.fillStyle = "rgba(120,96,64,.35)"; g.fillRect(60, 0, 8, 128);
});
/** Joseph's boat: a plank hull with a pointed bow toward -z, a mast and a square sail */
const boat = () => {
  const g = new THREE.Group(), wood = lam("boatWood044", () => ({ color: "#8a6440" })), dark = lam("boatDark044", () => ({ color: "#4e3626" }));
  const o = (geo: THREE.BufferGeometry, m: THREE.Material) => { const x = new THREE.Mesh(geo, m); x.castShadow = true; x.receiveShadow = true; g.add(x); };
  o(boxGeo(V(-1.0, 0, -2.6), V(1.0, 0.9, 3.0), 2), wood);
  const bow = new THREE.BufferGeometry();
  bow.setAttribute("position", new THREE.Float32BufferAttribute([-1, 0, -2.6, 1, 0, -2.6, 0, 0.2, -4.3, -1, 0.9, -2.6, 1, 0.9, -2.6, 0, 1.05, -4.3], 3));
  bow.setIndex([0, 2, 1, 3, 4, 5, 0, 3, 5, 0, 5, 2, 1, 2, 5, 1, 5, 4]); bow.computeVertexNormals(); o(bow, wood);
  o(boxGeo(V(-1.06, 0.82, -2.6), V(1.06, 0.96, 3.06)), dark);
  o(new THREE.CylinderGeometry(0.07, 0.09, 5.2, 8).translate(0, 3.2, -0.6), dark);
  o(boxGeo(V(-1.6, 5.1, -0.66), V(1.6, 5.2, -0.56)), dark);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.6), new THREE.MeshBasicMaterial({ map: sailTex(), side: THREE.DoubleSide }));
  sail.position.set(0, 3.8, -0.5); g.add(sail);
  return g;
};
/** the old axe, rusted, left stuck in a low stump with snow on its top */
const axeHead = () => {
  const g = new THREE.Group(), rust = lam("rust044", () => ({ color: "#6e4c3a" })), wood = lam("oldWood044", () => ({ color: "#5a4636" }));
  const add = (geo: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; o.receiveShadow = true; g.add(o); };
  add(new THREE.CylinderGeometry(0.38, 0.46, 0.55, 12).translate(0, -0.12, 0), lam("stumpBark044", () => ({ color: "#5e4636" })));
  add(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 12).translate(0, 0.18, 0), lam("snowCap044", () => ({ color: "#e8eef4" })));
  // the head: a wedge sunk into the stump top, edge down
  const head = new THREE.Group();
  const w = new THREE.BufferGeometry();
  w.setAttribute("position", new THREE.Float32BufferAttribute([-0.05, 0.16, -0.06, -0.05, 0.16, 0.06, 0.05, 0.16, -0.06, 0.05, 0.16, 0.06, -0.16, -0.1, 0, 0.16, -0.1, 0], 3));
  w.setIndex([0, 2, 1, 1, 2, 3, 0, 4, 2, 2, 4, 5, 1, 3, 4, 3, 5, 4, 0, 1, 4, 2, 5, 3]); w.computeVertexNormals();
  const hm = new THREE.Mesh(w, rust); hm.castShadow = true; head.add(hm);
  head.position.set(0.05, 0.2, 0); g.add(head);
  // the handle rising from the head at a slant
  add(new THREE.CylinderGeometry(0.035, 0.04, 0.9, 8).translate(0, 0.45, 0).rotateZ(-0.75).translate(0.05, 0.32, 0), wood);
  g.rotation.set(0, 0.5, 0);
  return g;
};

// the shots lit from behind the lens, so faces read inside
/** the golden shots: the low sun a little higher and from beside the lens, so the forest's shadows do not swallow the suburb and the faces stay warm */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 5: { az: 125, el: 16 }, 6: { az: 125, el: 16 }, 15: { az: 125, el: 16 } };
/** fog [near, far] per shot */
const fogAt = (id: number): [number, number] => (id === 2 || id === 11 ? [70, 620] : [40, 620]);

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
  private tree!: LiveTree; private boat: THREE.Group; private axe: THREE.Group;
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
    // ---- the thorn on the crown, the boat, the axe head ----
    this.tree = new LiveTree(R);
    this.boat = boat(); R.add(this.boat);
    this.axe = axeHead(); this.axe.position.set(AXE_AT[0], AXE_AT[1] - 0.02, AXE_AT[2]); R.add(this.axe);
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
    // ---- the thorn, the boat, the axe head ----
    this.tree.update(id, t, id >= 5 || id === 1);
    this.boat.visible = id === 2 || id === 3;
    this.boat.position.set(LAND_X, WATER_Y - 0.35 + 0.05 * Math.sin(t * 1.7), boatZ(t));
    this.boat.rotation.set(0.02 * Math.sin(t * 1.3), 0, 0.025 * Math.sin(t * 1.1));
    this.axe.visible = id === 15;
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
