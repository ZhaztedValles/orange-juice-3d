// The whole film as one three.js scene: the sky, the sets (town.ts), the sea, the steamer, the telescope tube on its
// stand with the plate holder, the metronome with its swinging arm, the stack of used plates and the one going in, the
// sun / moon / corona of the eclipse, clouds (far round the horizon, and near cards that drift over the sun), foreground
// props, the cast. update(id, f, camera) poses everything for shot `id` at frame f (pure function).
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
import { buildTown } from "./town";
import { stage } from "./cast";
import {
  FPS, SHOTS, camAt, FOREGROUND, ShotDef, WATER_Y, STEAMER, TEL, PLATES, METRO, TABLE_H, SKY, ON_ISLAND, AT_SEA,
  cover, metroArm, plateIn, usedPlates, steamRoll, cloudDrift,
} from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_fat", "plant_bush", "lantern"];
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
/** the sun with the moon's bite out of it (k = how far the moon covers it, quantised by the caller) */
const biteTex = (k: number) => ctex("bite052_" + k, 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  if (k <= 0) return;
  const d = 2.0 * 60 * (1 - k);
  g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000";
  g.beginPath(); g.arc(64 - 0.8 * d, 64 + 0.6 * d, 61, 0, Math.PI * 2); g.fill();
  g.globalCompositeOperation = "source-over";
});
/** the corona: soft streamers round a hole the size of the moon (the disc is a quarter of the texture) */
const coronaTex = () => ctex("corona052", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const dx = x - 127.5, dy = y - 127.5, u = Math.hypot(dx, dy) / 128, a0 = Math.atan2(dy, dx);
    const streak = 0.6 + 0.4 * Math.cos(a0 * 2 + 0.4) * Math.cos(a0 * 5) ** 2;
    const a = u < 0.25 ? 0 : Math.exp(-(u - 0.25) / (0.1 + 0.12 * streak)) * (1 - Math.min(1, Math.max(0, (u - 0.85) / 0.15)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a * 1.2));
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
/** a hull as a batch, origin at the keel centre, pointed bow toward +z */
const hull = (b: Batch, col: string, rimCol: string, k = 1, stern = 0.8, wk = 1, hk = 1) => {
  const w = k * wk;
  const outline = (q: number) => { const sh = new THREE.Shape(); sh.moveTo(-stern * q * w, -2.2 * k); sh.lineTo(stern * q * w, -2.2 * k); sh.quadraticCurveTo(0.95 * q * w, 0.6 * k, 0, 2.2 * k); sh.quadraticCurveTo(-0.95 * q * w, 0.6 * k, -stern * q * w, -2.2 * k); return sh; };
  const wall = outline(1); wall.holes.push(new THREE.Path(outline(0.86).getPoints(24).reverse()));
  const hw = new THREE.ExtrudeGeometry(wall, { depth: 0.75 * k * hk, bevelEnabled: false, curveSegments: 16 }); hw.rotateX(-Math.PI / 2); b.add(hw, mat("hull" + col, col));
  const rim = new THREE.ExtrudeGeometry(wall, { depth: 0.1 * Math.min(k, 2.5), bevelEnabled: false, curveSegments: 16 }); rim.rotateX(-Math.PI / 2); rim.translate(0, 0.75 * k * hk - 0.1 * Math.min(k, 2.5) + 0.02, 0); b.add(rim, mat("rim" + rimCol, rimCol));
};
/** the steamer: a long black hull, a white deck house, two buff funnels with black tops, two masts, a rail */
const steamer = () => {
  const g = new THREE.Group(), b = new Batch();
  hull(b, "#2a2a30", "#e8e2d4", 6.5, 0.7, 0.55, 0.8);
  b.add(boxGeo(V(-3.0, 3.6, -11), V(3.0, 3.8, 11)), mat("deck", "#a88a62"));
  b.add(boxGeo(V(-1.8, 3.8, -5), V(1.8, 6.2, 3)), mat("house", "#ece6d6"));
  for (const z of [-3, 1]) {
    b.add(new THREE.CylinderGeometry(0.65, 0.7, 4.2, 14).translate(0, 8.3, z), mat("funnel", "#d8a648"));
    b.add(new THREE.CylinderGeometry(0.67, 0.67, 0.7, 14).translate(0, 10.6, z), mat("ftop", "#1e1e22"));
  }
  for (const z of [-9, 8]) b.add(new THREE.CylinderGeometry(0.14, 0.18, 12, 8).translate(0, 9.8, z), mat("mast", "#4a3424"));
  for (const s of [-1, 1]) b.add(boxGeo(V(s * 2.9 - 0.04, 3.8, -10), V(s * 2.9 + 0.04, 4.8, 10)), mat("rail", "#ece6d6"));
  b.build(g);
  shadows(g);
  return g;
};
/** the telescope tube: a long square tube on trunnions, a dark plate holder at its lower end; pivot at the origin,
 *  tube along +y */
const tube = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(boxGeo(V(-0.26, -1.0, -0.26), V(0.26, 3.6, 0.26)), mat("tube", "#3c4a5c"));
  for (const y of [-0.9, 1.1, 3.5]) b.add(boxGeo(V(-0.3, y - 0.07, -0.3), V(0.3, y + 0.07, 0.3)), mat("band", "#b8903a"));
  b.add(boxGeo(V(-0.34, -1.3, -0.34), V(0.34, -1.0, 0.34)), mat("holder", "#2a2422"));
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8).rotateZ(Math.PI / 2), mat("trun", "#2a2422"));
  b.build(g);
  shadows(g);
  return g;
};
/** the metronome: a wooden pyramid with a swinging brass arm (returned separately) */
const metronome = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.CylinderGeometry(0.06, 0.15, 0.34, 4).rotateY(Math.PI / 4).translate(0, 0.17, 0), mat("metro", "#6a3a2a"));
  b.build(g);
  const arm = new THREE.Group();
  arm.add(new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.3, 0.018).translate(0, 0.15, 0), mat("brass", "#d8b04a")));
  arm.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.03).translate(0, 0.21, 0), mat("brass", "#d8b04a")));
  arm.position.set(0, 0.04, 0.09); g.add(arm);
  shadows(g);
  return { g, arm };
};
const plateMat = () => mat("plate", "#9aa8b4");

/** fog [near, far] per shot */
const fogAt = (id: number): [number, number] => (id === 1 ? [80, 700] : [45, 520]);

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite; private moon: THREE.Sprite; private corona: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private clouds: THREE.Mesh[] = [];
  private near: THREE.Mesh[] = [];
  private sea: THREE.Mesh; private waterMat: THREE.MeshLambertMaterial;
  private steamer: THREE.Group; private tube: THREE.Group; private metro: THREE.Group; private arm: THREE.Group;
  private stack: THREE.Mesh[] = []; private plate: THREE.Mesh;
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
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(0.012, 0.012, 0.02), fog: false, depthWrite: false }));
    this.corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: coronaTex(), color: new THREE.Color(3.2, 3.2, 3.6), fog: false, depthWrite: false,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.6; this.moon.renderOrder = -0.5; this.corona.renderOrder = -0.4; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo, this.moon, this.corona]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], transparent: true, depthWrite: false, fog: false }));
      const w = 200 + (i % 4) * 40;
      m.scale.set(w, w / 2, 1); m.position.y = 90 + (i % 4) * 30;
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    // near clouds: cards between the camera and the sun that drift across it
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[(i + 1) % 4], transparent: true, depthWrite: false, fog: false }));
      m.layers.set(NOINK); m.renderOrder = -0.3; m.frustumCulled = false; m.visible = false;
      this.near.push(m); R.add(m);
    }

    buildTown(R, kit, sightLines());
    // ---- the sea ----
    this.waterMat = twoTone(new THREE.MeshLambertMaterial({ map: waterTex() })) as THREE.MeshLambertMaterial;
    const w = new THREE.PlaneGeometry(2800, 1560, 1, 1); w.rotateX(-Math.PI / 2); w.translate(0, 0, 60 + 780);
    const uv = w.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 2800) / 16, (uv.getY(i) * 1560) / 16);
    this.sea = new THREE.Mesh(w, this.waterMat); this.sea.receiveShadow = true; this.sea.position.y = WATER_Y; R.add(this.sea);
    // ---- the steamer, the telescope tube, the metronome, the plates ----
    this.steamer = steamer(); R.add(this.steamer);
    this.tube = tube(); this.tube.position.set(TEL[0], 1.9, TEL[2]); R.add(this.tube);
    const M = metronome(); this.metro = M.g; this.arm = M.arm; this.metro.position.set(METRO[0] + 0.15, TABLE_H, METRO[2] + 0.05); R.add(this.metro);
    for (let k = 0; k < 16; k++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.022, 0.24), plateMat());
      p.position.set(PLATES[0] - 0.25 + (k % 2) * 0.03, TABLE_H + 0.011 + k * 0.024, PLATES[2] + 0.02 * ((k * 7) % 3 - 1)); p.rotation.y = 0.08 * ((k * 5) % 3 - 1);
      p.castShadow = true; this.stack.push(p); R.add(p);
    }
    // the dark wooden plate holder Eddington carries to the telescope (a box, so it reads as a holder, not a sheet)
    this.plate = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.28), mat("pholder", "#3a2c24")); this.plate.castShadow = true; R.add(this.plate);
    // fresh plates in their box, waiting
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.3).translate(0, 0.11, 0), mat("pbox", "#8a5a3a"));
    box.position.set(PLATES[0] + 0.25, TABLE_H, PLATES[2] - 0.05); box.castShadow = true; R.add(box);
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
    const { fx, fz } = this.meanView(id, s);
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private meanView(id: number, s: ShotDef) {
    let fx = 0, fz = 0, fy = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], y = c.look[1] - c.pos[1], z = c.look[2] - c.pos[2], n = Math.hypot(x, y, z) || 1;
      fx += x / n; fy += y / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1;
    return { fx: fx / n, fz: fz / n, pitch: Math.atan2(fy, n) };
  }
  /** the sun's direction in the sky for a shot (SKY: degrees right of / above the mean view) */
  private skySun(id: number, s: ShotDef) {
    const key = 100 + id;
    let v = this.sunCache.get(key);
    if (v) return v;
    const k = SKY[id] ?? { rt: 0, up: 20, size: 2 }, { fx, fz, pitch } = this.meanView(id, s);
    const yaw = Math.atan2(fx, fz) - THREE.MathUtils.degToRad(k.rt), el = pitch + THREE.MathUtils.degToRad(k.up);
    v = new THREE.Vector3(Math.sin(yaw) * Math.cos(el), Math.sin(el), Math.cos(yaw) * Math.cos(el)).normalize();
    this.sunCache.set(key, v);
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
    // ---- sky, fog ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    [this.fog.near, this.fog.far] = fogAt(id);
    scene.fog = this.fog; scene.background = null;
    // ---- the sun: golden backlight (13-15), or the eclipse sun placed by SKY (2, 7, 9, 11, 12) ----
    const eclipse = SKY[id] !== undefined && id !== 15, cv = cover(id, t);
    const showSun = s.light === "golden" || eclipse;
    const sd = eclipse || id === 15 ? this.skySun(id, s) : sunDir, size = SKY[id]?.size ?? 1.7;
    this.sunDisc.visible = this.sunHalo.visible = showSun && cv < 0.999;
    this.moon.visible = eclipse && cv > 0.97;
    (this.sunDisc.material as THREE.SpriteMaterial).map = eclipse ? biteTex(Math.round(Math.min(cv, 0.98) * 40) / 40) : discTex();
    this.corona.visible = eclipse && cv > 0.9;
    if (showSun) {
      const R0 = 900 * Math.tan(THREE.MathUtils.degToRad(size));
      this.sunDisc.position.copy(cam.position).addScaledVector(sd, 900);
      this.sunDisc.scale.setScalar(2 * R0);
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(eclipse ? "#fff2d8" : L.sunDisc).multiplyScalar(1.3 * (1 - cv) ** 2);
      // the moon (drawn as the bite in the sun until it covers it all)
      this.moon.position.copy(cam.position).addScaledVector(sd, 880);
      this.moon.scale.setScalar(2 * R0 * 880 / 900 * 1.02);
      this.corona.position.copy(cam.position).addScaledVector(sd, 870);
      this.corona.scale.setScalar(8 * R0 * 870 / 900);
      (this.corona.material as THREE.SpriteMaterial).opacity = Math.min(1, (cv - 0.9) / 0.1);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat2 = m.material as THREE.MeshBasicMaterial, a = (i / 12) * Math.PI * 2 + 0.3, d = 600 + (i % 3) * 60;
      m.position.x = cam.position.x + Math.cos(a) * d;
      m.position.z = cam.position.z + Math.sin(a) * d;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat2.map = this.cloudMaps[s.light][i % 4];
    }
    // near clouds drifting over the sun (rain-greyed in 6, thick in 7 and 9, thinning in 11)
    const drift = [6, 9, 11].includes(id), rtv = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    this.near.forEach((m, i) => {
      m.visible = drift;
      if (!drift) return;
      const sdir = id === 6 ? V(0, 0.45, 0).add(V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(-1)).normalize() : this.skySun(id, s);
      const x = (i - 1.5) * 60 + cloudDrift(id, t) * (i % 2 ? 7 : 9) - (id === 11 ? 0 : 20);
      m.position.copy(cam.position).addScaledVector(sdir, 700 - i * 30).addScaledVector(rtv, x).addScaledVector(V(0, 1, 0), (i % 2 ? -12 : 14));
      m.lookAt(cam.position);
      const w = 170 + (i % 3) * 40; m.scale.set(w, w * 0.5, 1);
      const mm = m.material as THREE.MeshBasicMaterial;
      mm.opacity = id === 11 ? 1 - 0.8 * Math.min(1, Math.max(0, (t - 45.0) / 1.2)) : id === 7 ? 0.75 : id === 9 ? 0.7 : 0.95;
    });
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- the sea, the steamer ----
    this.sea.visible = ON_ISLAND.has(id) || AT_SEA.has(id);
    this.waterMat.color.set("#b4c8c0");
    this.steamer.visible = AT_SEA.has(id);
    this.steamer.position.set(STEAMER[0], WATER_Y - 1.2 + 0.1 * Math.sin(t * 1.3), STEAMER[2] + 0.4 * t);
    this.steamer.rotation.set(0.01 * Math.sin(t * 1.7), 0, steamRoll(t));
    // ---- the telescope (points at the sky, toward -z), the metronome, the plates ----
    this.tube.rotation.set(-0.72, 0, 0);
    this.arm.rotation.set(0, 0, metroArm(t));
    const n = usedPlates(id, t);
    this.stack.forEach((p, k) => { p.visible = k < n; });
    const pi = plateIn(id, t);
    this.plate.visible = id === 8;
    if (id === 8) { // from Eddington's hands (front of the table) up into the holder at the tube's lower end
      const a = V(PLATES[0] - 0.7, 1.25, PLATES[2] + 0.35), b = V(TEL[0] + 0.05, 1.9 - 1.18 * Math.cos(0.72), TEL[2] + 1.18 * Math.sin(0.72) + 0.06);
      this.plate.position.copy(a).lerp(b, pi); this.plate.rotation.set(-0.72 * pi, 0, 0);
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const sp = V(0, 0, 0).copy(cam.position).addScaledVector(showSun ? sd : sunDir, 150);
    const st = stage(id, t, { pos: cam.position, right }, [sp.x, sp.y, sp.z]);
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
