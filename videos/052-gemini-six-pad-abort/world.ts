// The whole film as one three.js scene: the sky (or the starry dark of orbit), the sets (town.ts), the sea behind the
// pad, the Titan rocket with the Gemini capsule on top (it rises in shot 14), the umbilical cable whose plug drops out of
// the rocket's base, the bunker's countdown clock and the capsule's clock (hands that sweep), the two capsules in orbit,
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
import { buildTown, Sets, BCLOCK, CCLOCK, SHORE_Z } from "./town";
import { stage } from "./cast";
import {
  FPS, SHOTS, camAt, FOREGROUND, ShotDef, STAND_Y, ROCKET_R, STAGE1, STAGE2, PLUG_ROCKET, PLUG_TOWER, ORBIT,
  ON_PAD, IN_BUNKER, IN_CAPSULE, IN_ORBIT, riseAt, plugOut, clockAt, T_SIXTY, T_FELL,
} from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_fat", "plant_bush"];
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
/** the dark of orbit: deep navy with scattered stars */
const starTex = () => ctex("stars052", 2048, 1024, (g, r) => {
  g.fillStyle = "#18224e"; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 1400; i++) { const s = r() < 0.08 ? 1.2 : 0.6; g.fillStyle = `rgba(255,255,240,${(0.5 + 0.5 * r()).toFixed(2)})`; g.beginPath(); g.arc(r() * 2048, r() * 1024, s, 0, 7); g.fill(); }
});
/** a clock dial: white face, 60 ticks, a dark rim; `lamp` draws the small lift-off lamp's ring under it */
const dialTex = (key: string) => ctex(key, 256, 256, (g) => {
  g.fillStyle = "#f4f0e2"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  g.strokeStyle = "#1a1a1e"; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 96 : 84;
    g.lineWidth = i % 5 ? 3 : 7; g.beginPath(); g.moveTo(128 + r0 * Math.sin(a), 128 - r0 * Math.cos(a)); g.lineTo(128 + 106 * Math.sin(a), 128 - 106 * Math.cos(a)); g.stroke();
  }
  g.fillStyle = "#c9373a"; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill();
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
const frustum = (r0: number, r1: number, y0: number, y1: number) => new THREE.CylinderGeometry(r1, r0, y1 - y0, 32, 1).translate(0, (y0 + y1) / 2, 0);
/** the Gemini spacecraft along +y from y = 0: the white adapter (optional), the black re-entry cone with its two
 *  windows, the nose */
const gemini = (b: Batch, y0: number, adapter: boolean) => {
  const wht = mat("gwhite", "#ece8de"), blk = mat("gblack", "#44444e"), win = mat("gwin", "#8fb4e0");
  let y = y0;
  if (adapter) { b.add(frustum(ROCKET_R, 1.15, y, y + 2.3), wht); y += 2.3; }
  b.add(frustum(1.15, 1.0, y, y + 0.5), wht); y += 0.5;
  b.add(frustum(1.0, 0.44, y, y + 2.6), blk);
  for (const s of [-1, 1]) {
    const g = new THREE.BoxGeometry(0.26, 0.42, 0.06); g.rotateX(-0.21); g.translate(s * 0.3, y + 1.25, 0.7);
    b.add(g, win);
  }
  y += 2.6;
  b.add(frustum(0.44, 0.4, y, y + 0.9), blk); y += 0.9;
  b.add(frustum(0.4, 0.22, y, y + 0.3), blk);
  return y + 0.3;
};
/** the Titan rocket on its stand, origin on the ground under its centre: two engine bells under the deck, the white
 *  first stage with dark bands, the grey interstage, the second stage, the Gemini on top */
const rocket = () => {
  const g = new THREE.Group(), b = new Batch(), wht = mat("rwhite", "#e8e4da"), blk = mat("rblack", "#26262c"), grey = mat("rgrey", "#8a8c90"), bell = mat("bell", "#4a4a52");
  for (const s of [-1, 1]) { const bg = frustum(0.62, 0.34, STAND_Y - 1.7, STAND_Y); bg.translate(s * 0.72, 0, 0); b.add(bg, bell); }
  b.add(frustum(ROCKET_R, ROCKET_R, STAND_Y, STAGE1 - 0.4), wht);
  for (const y of [STAND_Y + 2.2, STAND_Y + 9.5, STAGE1 - 2.5]) b.add(frustum(ROCKET_R + 0.02, ROCKET_R + 0.02, y, y + 0.35), blk);
  b.add(frustum(ROCKET_R + 0.03, ROCKET_R + 0.03, STAGE1 - 0.4, STAGE1 + 0.5), grey);
  b.add(frustum(ROCKET_R, ROCKET_R, STAGE1 + 0.5, STAGE2), wht);
  b.add(frustum(ROCKET_R + 0.02, ROCKET_R + 0.02, STAGE2 - 1.4, STAGE2 - 1.1), blk);
  gemini(b, STAGE2, true);
  b.build(g);
  shadows(g);
  return g;
};
/** a Gemini in orbit, lying along +x (nose toward +x), origin at the nose tip */
const orbiter = () => {
  const g = new THREE.Group(), inner = new THREE.Group(), b = new Batch();
  const top = gemini(b, 0, true);
  b.add(frustum(ROCKET_R, ROCKET_R, -1.2, 0), mat("gwhite", "#ece8de"));
  b.build(inner);
  inner.position.y = -top; // nose tip at the origin
  const tilt = new THREE.Group(); tilt.add(inner); tilt.rotation.z = -Math.PI / 2; g.add(tilt);
  shadows(g);
  return g;
};
/** a cable as a thin box stretched between two points */
class Rope {
  m: THREE.Mesh;
  constructor(root: THREE.Object3D, w = 0.12, col = "#2a2a30") { this.m = new THREE.Mesh(new THREE.BoxGeometry(w, w, 1).translate(0, 0, 0.5), mat("cable" + col, col)); this.m.castShadow = true; root.add(this.m); }
  set(a: THREE.Vector3, b: THREE.Vector3) { this.m.visible = true; this.m.position.copy(a); this.m.lookAt(b); this.m.scale.set(1, 1, Math.max(0.01, a.distanceTo(b))); }
}
/** a clock: a dial quad and a sweeping hand, facing +z of its group */
const clock = (key: string, r: number) => {
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ map: dialTex(key), fog: false }));
  face.position.z = 0.012; face.layers.set(NOINK); g.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.08, 8, 40), mat("clockrim", "#3a3a40")); g.add(rim);
  const hand = new THREE.Group(), hm = new THREE.Mesh(new THREE.BoxGeometry(r * 0.07, r * 0.8, r * 0.04).translate(0, r * 0.35, 0.03), new THREE.MeshBasicMaterial({ color: "#c9373a", fog: false }));
  hm.layers.set(NOINK); hand.add(hm); g.add(hand);
  return { g, hand };
};

/** per-shot sun tweaks (az / el in degrees) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 15: { az: 150, el: 30 }, 5: { el: 62 }, 9: { el: 62 }, 11: { el: 62 }, 12: { el: 62 }, 16: { el: 62 }, 4: { el: 64 }, 10: { el: 64 } };
/** fog [near, far] per shot */
const fogAt = (id: number): [number, number] => (IN_ORBIT.has(id) ? [4000, 5000] : id === 6 || id === 1 || id === 14 ? [80, 700] : [45, 520]);

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private stars: THREE.Mesh;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private clouds: THREE.Mesh[] = [];
  private sea: THREE.Mesh;
  private rocket: THREE.Group; private g6: THREE.Group; private g7: THREE.Group;
  private cable: Rope; private plug: THREE.Mesh;
  private bclock: { g: THREE.Group; hand: THREE.Group }; private cclock: { g: THREE.Group; hand: THREE.Group }; private lamp: THREE.Mesh;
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
    this.stars = new THREE.Mesh(new THREE.SphereGeometry(1300, 48, 24), new THREE.MeshBasicMaterial({ map: starTex(), side: THREE.BackSide, depthWrite: false, fog: false }));
    this.stars.renderOrder = -1; this.stars.frustumCulled = false; this.stars.layers.set(NOINK); R.add(this.stars);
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
    // ---- the sea behind the pad ----
    const wm = twoTone(new THREE.MeshLambertMaterial({ map: waterTex(), color: "#a8c4cc" })) as THREE.MeshLambertMaterial;
    const w = new THREE.PlaneGeometry(1200, 500, 1, 1); w.rotateX(-Math.PI / 2); w.translate(0, 0, SHORE_Z - 10 - 250);
    const uv = w.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 1200) / 16, (uv.getY(i) * 500) / 16);
    this.sea = new THREE.Mesh(w, wm); this.sea.receiveShadow = true; this.sea.position.y = -0.6; R.add(this.sea);
    // ---- the rocket, the cable and its plug, the clocks, the two capsules in orbit ----
    this.rocket = rocket(); R.add(this.rocket);
    this.cable = new Rope(R);
    this.plug = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.7), mat("plug", "#3a3a42")); this.plug.castShadow = true; R.add(this.plug);
    this.bclock = clock("bclock052", 0.85); this.bclock.g.position.set(...BCLOCK); this.bclock.g.rotation.y = 0; R.add(this.bclock.g);
    this.cclock = clock("cclock052", 0.11); this.cclock.g.position.set(...CCLOCK); this.cclock.g.rotation.y = 0.16; R.add(this.cclock.g);
    const box = new THREE.Mesh(boxGeo(V(-0.16, -0.2, -0.12), V(0.16, 0.15, 0)), mat("clockbox", "#3a3e46")); this.cclock.g.add(box);
    this.lamp = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), new THREE.MeshBasicMaterial({ color: "#3a4a3a", fog: false }));
    this.lamp.position.set(0, -0.155, 0.012); this.lamp.layers.set(NOINK); this.cclock.g.add(this.lamp);
    this.g6 = orbiter(); this.g6.position.set(ORBIT[0] - 0.17, ORBIT[1], ORBIT[2]); this.g6.rotation.set(0, 0.12, 0.04); R.add(this.g6);
    this.g7 = orbiter(); this.g7.position.set(ORBIT[0] + 0.17, ORBIT[1], ORBIT[2]); this.g7.rotation.set(0, Math.PI + 0.12, -0.05); R.add(this.g7);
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
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden" || id === 1 || id === 6 || id === 14) Rr = Math.max(Rr, 48);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky (or the stars of orbit), fog, sun disc + halo, clouds ----
    const orbit = IN_ORBIT.has(id);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position); this.sky.visible = !orbit;
    this.stars.position.copy(cam.position); this.stars.visible = orbit;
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
      m.visible = !orbit;
      m.position.x = cam.position.x + Math.cos((i / 12) * Math.PI * 2 + 0.3) * (600 + (i % 3) * 60);
      m.position.z = cam.position.z + Math.sin((i / 12) * Math.PI * 2 + 0.3) * (600 + (i % 3) * 60);
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat2.map = this.cloudMaps[s.light][i % 4];
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- the pad: the rocket (rising in 14), the sea, the cable and its plug ----
    const onPad = ON_PAD.has(id);
    this.sea.visible = onPad;
    this.rocket.visible = onPad;
    this.rocket.position.set(0, riseAt(id, t), 0);
    this.rocket.rotation.set(0, 0, id === 14 ? 0.004 * Math.sin(t * 7) : 0);
    const po = plugOut(id, t), plugIn = V(...PLUG_ROCKET).add(V(0.25, 0, 0));
    const hang = V(PLUG_TOWER[0] - 0.4, PLUG_TOWER[1] - 3.6, PLUG_TOWER[2] + 0.2);
    const sw = po >= 1 ? 0.35 * Math.sin((t - T_FELL) * 3.2) * Math.exp(-(t - T_FELL) * 0.6) : 0;
    const end = plugIn.clone().lerp(hang, po).add(V(sw, 0, sw * 0.5));
    if (po > 0 && po < 1) end.y -= 1.2 * Math.sin(po * Math.PI) * 0.4;
    this.cable.m.visible = onPad && id !== 14;
    if (this.cable.m.visible) this.cable.set(V(...PLUG_TOWER), end);
    this.plug.visible = onPad && id !== 14;
    this.plug.position.copy(end); this.plug.lookAt(V(...PLUG_TOWER));
    // ---- the clocks ----
    this.bclock.g.visible = IN_BUNKER.has(id);
    this.bclock.hand.rotation.z = -((t - (T_SIXTY - 0.1)) / 60) * Math.PI * 2;
    this.cclock.g.visible = id === 9;
    this.cclock.hand.rotation.z = -(clockAt(t) / 10) * Math.PI * 2;
    (this.lamp.material as THREE.MeshBasicMaterial).color.set(clockAt(t) > 0 ? "#7cff8a" : "#3a4a3a");
    // ---- orbit ----
    this.g6.visible = this.g7.visible = orbit;
    this.sets.earth.visible = orbit;
    void IN_CAPSULE; void STAGE1; void STAGE2;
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
