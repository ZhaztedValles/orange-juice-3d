// The whole place as one three.js scene: sky, the frozen Frisian canal (ice, the two snowy banks), Leeuwarden and
// Franeker (town.ts), the start and finish poles, the hot-drink stall of the analogy, the thin ice of shot 14, snow
// mounds, clouds, foreground props and the cast. update(id, f, camera) poses everything for shot `id` at frame f.
import * as THREE from "three";
import { Batch, V, lam, Kit, Ray, kitClone, setSightLines, boxGeo } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, cloudHD } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { buildTown, Town } from "./town";
import { stage } from "./cast";
import { FPS, D0, SHOTS, camAt, FOREGROUND, ShotDef, CW, BANK_H, TOP, STALL, THIN_X, LIE, SHIV } from "./story";
/** north-bank stretches kept free of snow mounds (people sit, stand or lie there) */
const CLEAR: [number, number][] = [[-12, 14], [LIE[0] - 9, LIE[0] + 9], [SHIV[0] - 6, SHIV[0] + 6], [915, 948]];

// ---------------- assets ----------------
const KENNEY = ["tree_cone", "tree", "lantern", "windmill", "stall-red", "stall-bench"];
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
/** canal ice: pale blue-grey with long skate scratches, a few cracks and streaks of blown snow */
const iceTex = () => ctex("ice039", 256, 256, (g, r) => {
  g.fillStyle = "#93a8ba"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,172,192,.22)" : "rgba(214,226,236,.45)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 20 + r() * 50, 5 + r() * 14, (r() - 0.5) * 0.3, 0, 7); g.fill(); }
  for (let i = 0; i < 7; i++) { g.fillStyle = "rgba(236,240,246,.55)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 40 + r() * 60, 3 + r() * 6, (r() - 0.5) * 0.12, 0, 7); g.fill(); }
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
/** fresh snow: near-white with faint blue-grey drifts */
const snowTex = () => ctex("snow039", 256, 256, (g, r) => {
  g.fillStyle = "#b5becb"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? "rgba(165,178,204,.18)" : "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 4 + r() * 10, r() * 3, 0, 7); g.fill(); }
});
/** the race flags (unlit: a side sun would grey them) */
const flagTex = (col: string) => ctex("flag039" + col, 64, 64, (g) => { g.fillStyle = col; g.fillRect(0, 0, 64, 64); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(0, 0, 64, 10); });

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


/** a race flag on a pole: the start and finish line */
const makePole = (col: string) => {
  const g = new THREE.Group(), b = new Batch();
  b.add(at(cyl(0.07, 0.06, 4.4, 8), 0, 2.2, 0), MC("pole039", "#efe9dc"));
  b.build(g); shadowAll(g);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.85), new THREE.MeshBasicMaterial({ map: flagTex(col), side: THREE.DoubleSide }));
  fl.position.set(-0.72, 3.9, 0); g.add(fl);
  return g;
};
/** the thin ice of shot 14: dark open-water holes in the ice (drawn just above it with a polygon offset, never stacked planes) */
const makeHoles = () => {
  const g = new THREE.Group();
  const m = new THREE.MeshLambertMaterial({ color: "#3e5a72", polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  for (const [x, z, rx, rz] of [[-2, 2.2, 2.6, 1.4], [3.5, -1.8, 1.8, 1.1], [-6, -3.0, 1.5, 0.9], [7.5, 3.4, 2.2, 1.2], [-10, 1.0, 1.2, 0.8]]) {
    const c = new THREE.Mesh(new THREE.CircleGeometry(1, 28), m);
    c.rotation.x = -Math.PI / 2; c.scale.set(rx, rz, 1); c.position.set(x, 0.004, z); c.receiveShadow = true; g.add(c);
  }
  return g;
};
/** snow mounds heaped along the banks' edges (shoveled off the ice) */
const makeMounds = (root: THREE.Object3D) => {
  const b = new Batch(), sm = lam("mound039", () => ({ color: "#c0c8d4" })), dome = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  let s = 7;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let x = -200; x < 1900; x += 4 + r() * 6) for (const side of [-1, 1]) {
    if (r() < 0.45) continue;
    if (side > 0 && CLEAR.some(([a, c]) => x > a && x < c)) continue;
    if (Math.abs(x - THIN_X) < 14) continue;
    const z = side * (CW + 0.9 + r() * 1.2);
    b.add(dome, sm, new THREE.Matrix4().compose(V(x, TOP - 0.05, z), new THREE.Quaternion(), V(1.2 + r() * 1.6, 0.35 + r() * 0.35, 0.8 + r() * 0.6)));
  }
  b.build(root);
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
  private poles: THREE.Group[] = []; private holes!: THREE.Group; private stall!: THREE.Object3D[];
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

    // ---- ground: the canal ice, the two snowy banks (top + face toward the ice). Planes abut, never overlap. ----
    const X0 = -900, X1 = 2700, W = X1 - X0, FAR = 600;
    const plane = (w: number, d: number, nx: number, nz: number, cx: number, y: number, cz: number, tile: number, mat: THREE.Material, face = 0) => {
      const g = new THREE.PlaneGeometry(w, d, nx, nz);
      if (face > 0) g.rotateY(Math.PI); else if (face === 0) g.rotateX(-Math.PI / 2);
      g.translate(cx, y, cz);
      const uv = g.getAttribute("uv") as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / tile, (uv.getY(i) * d) / tile);
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); R.add(m);
      return m;
    };
    const ice = lam("ice039", () => ({ map: iceTex() })), snow = lam("snow039", () => ({ map: snowTex() }));
    for (const t of [ice.map, snow.map]) if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    plane(W, 2 * CW, 240, 4, X0 + W / 2, D0, 0, 9, ice);
    plane(W, FAR, 120, 20, X0 + W / 2, TOP, CW + FAR / 2, 6, snow);
    plane(W, FAR, 120, 20, X0 + W / 2, TOP, -CW - FAR / 2, 6, snow);
    plane(W, BANK_H, 240, 1, X0 + W / 2, D0 + BANK_H / 2, CW, 6, snow, 1);   // the north bank's face (toward -z)
    plane(W, BANK_H, 240, 1, X0 + W / 2, D0 + BANK_H / 2, -CW, 6, snow, -1); // the south bank's face (toward +z)
    makeMounds(R);
    // ---- the start / finish poles, the hot-drink stall, the thin ice ----
    for (const z of [-4.8, 4.8]) { const p = makePole("#d6453a"); p.position.set(0, D0, z); this.poles.push(p); R.add(p); }
    this.stall = [];
    { const st = kitClone(kit, "stall-red", 3.4), be = kitClone(kit, "stall-bench", 0.9);
      if (st) { st.position.set(STALL[0], D0, STALL[1] - 1.2); R.add(st); this.stall.push(st); }
      if (be) { be.position.set(STALL[0] + 2.4, D0, STALL[1] + 1.0); be.rotation.y = 0.3; R.add(be); this.stall.push(be); } }
    this.holes = makeHoles(); this.holes.position.set(THIN_X, D0, 0); R.add(this.holes);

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
    // ---- per-shot set pieces ----
    this.poles.forEach((p) => { p.visible = id === 2 || id === 4 || id === 13 || id === 15; });
    for (const o of this.stall) o.visible = id === 8;
    this.holes.visible = id === 14;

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
