// The whole place as one three.js scene: sky, the sets (town.ts), the moving sea, Blanchard's balloon (the boat-shaped
// car with its two silk oars, the ropes up to the wooden hoop, the netted hydrogen sphere), clouds and the cast with its
// drawn props (cast.ts). update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
import * as THREE from "three";
import { V, Kit, Ray, kitClone, setSightLines, lam, boxGeo } from "../../src/engine/build";
import { twoTone } from "../../src/engine/shade";
import { loadKenney } from "../../src/engine/kit";
import { ctex, cloudHD, planksHD, water as waterTex } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { buildTown } from "./town";
import { stage } from "./cast";
import { FPS, SHOTS, camAt, FOREGROUND, ShotDef, balloonAt, sagAt, tiltAt, oarsOn, SEA, FR_X, CAR_L, CAR_W, CAR_H, HOOP, SPH_Y, SPH_R } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_default", "tree_fat", "tree-high-round", "tree_detailed", "plant_bush", "hedge"];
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

/** the hydrogen sphere's paint: varnished silk gores in muted ochre and cream, the cord net drawn over it as dark
 *  diamonds; u runs round the sphere, v from the bottom (0) to the top (1) */
const envTex = () => ctex("sphere052", 1024, 1024, (g) => {
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#d9b36a" : "#c9584a"; g.fillRect((i * 1024) / 16, 0, 1024 / 16 + 1, 1024); }
  g.strokeStyle = "rgba(52,38,30,.85)"; g.lineWidth = 4;
  for (let i = -16; i < 32; i++) {
    g.beginPath(); g.moveTo(i * 64, 1024); g.lineTo(i * 64 + 640, 0); g.stroke();
    g.beginPath(); g.moveTo(i * 64, 1024); g.lineTo(i * 64 - 640, 0); g.stroke();
  }
  g.fillStyle = "#6a4a32"; g.fillRect(0, 0, 1024, 60); // the valve cap at the top
});

/** every lens position of the film looking at its subject: centre, sides and top of frame (houses there are left out) */
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a - 8; f < s.b + 8; f += 2) {
    if (![3, 4, 5, 14, 15, 16, 17, 18].includes(s.id)) continue; // high or sea lenses clear every tree by themselves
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

/** close shots of the car: the sun from behind the lens' right shoulder, so the car's near side is lit */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 1: { az: 130 }, 3: { az: 130 }, 4: { az: 130 }, 7: { az: 130 }, 9: { az: 130 }, 12: { az: 130 }, 13: { az: 130 }, 15: { az: 130 }, 16: { az: 120 }, 17: { az: 120 }, 18: { az: 120 } };

const shadowAll = (o: THREE.Object3D) => o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
void shadowAll;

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
  private balloon = new THREE.Group();
  private env!: THREE.Mesh;
  private car = new THREE.Group(); private rig = new THREE.Group(); private sphere = new THREE.Group(); private oars: THREE.Group[] = [];
  private sea!: THREE.Mesh; private waterMat!: THREE.MeshLambertMaterial;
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

    // ---- the garden, Paris and the river, the field (town.ts) ----
    buildTown(R, kit, sightLines());

    // ---- the sea: one plane from the Dover cliff foot to the French one, its painted waves drifting ----
    this.waterMat = twoTone(new THREE.MeshLambertMaterial({ map: waterTex(), color: "#b8c8cc" })) as THREE.MeshLambertMaterial;
    const w = new THREE.PlaneGeometry(FR_X + 100, 1800, 1, 1); w.rotateX(-Math.PI / 2); w.translate((FR_X) / 2, 0, 0);
    const uv = w.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (FR_X + 100)) / 18, (uv.getY(i) * 1800) / 18);
    this.sea = new THREE.Mesh(w, this.waterMat); this.sea.receiveShadow = true; this.sea.position.y = SEA; R.add(this.sea);

    // ---- the balloon (local origin = the car floor in the middle; the car's length along x) ----
    const MC = (k: string, c: string) => lam(k, () => ({ color: c }));
    const boards = lam("car052", () => ({ map: planksHD(), color: "#d9a466" }));
    const trim = MC("trim052", "#6e4a30"), rope = MC("rope052", "#8a7458"), silk = MC("silk052", "#d8cfb8"), hoopM = MC("hoop052", "#7a5434");
    const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = this.car) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
    // the car: a flat-bottomed boat, sides flared out a little, pointed bow and stern
    const L2 = CAR_L / 2, W2 = CAR_W / 2;
    const hull = new THREE.Shape();
    hull.moveTo(-L2 - 0.35, 0); hull.lineTo(-L2 + 0.2, W2); hull.lineTo(L2 - 0.2, W2); hull.lineTo(L2 + 0.35, 0); hull.lineTo(L2 - 0.2, -W2); hull.lineTo(-L2 + 0.2, -W2); hull.closePath();
    const base = new THREE.ExtrudeGeometry(hull, { depth: 0.14, bevelEnabled: false }); base.rotateX(Math.PI / 2); base.translate(0, 0, 0);
    mesh(base, boards);
    const pts = hull.getPoints();
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[i], p1 = pts[(i + 1) % pts.length], len = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      if (len < 0.01) continue;
      const side = new THREE.BoxGeometry(len, CAR_H, 0.07); side.translate(len / 2, CAR_H / 2, 0);
      const o = mesh(side, boards); o.position.set(p0.x, 0, p0.y); o.rotation.y = -Math.atan2(p1.y - p0.y, p1.x - p0.x);
      const top = new THREE.BoxGeometry(len, 0.07, 0.11); top.translate(len / 2, CAR_H, 0);
      const t2 = mesh(top, trim); t2.position.copy(o.position); t2.rotation.copy(o.rotation);
    }
    // the ropes from the car's four corners to the hoop, the hoop, the net lines from the hoop up to the sphere
    const line = (a: THREE.Vector3, b2: THREE.Vector3, r = 0.022, m: THREE.Material = rope) => {
      const len = a.distanceTo(b2), c = new THREE.CylinderGeometry(r, r, len, 5); c.translate(0, len / 2, 0);
      const o = mesh(c, m, this.rig); o.position.copy(a); o.lookAt(b2); o.rotateX(Math.PI / 2); return o;
    };
    const HR = 0.9;
    for (const [x, z] of [[-L2 + 0.2, W2], [L2 - 0.2, W2], [L2 - 0.2, -W2], [-L2 + 0.2, -W2]]) line(V(x, CAR_H, z), V(Math.sign(x) * HR * 0.7, HOOP, Math.sign(z) * HR * 0.7));
    const hoop = new THREE.TorusGeometry(HR, 0.06, 6, 32); hoop.rotateX(Math.PI / 2); hoop.translate(0, HOOP, 0); mesh(hoop, hoopM, this.rig);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, el = -0.35, r = SPH_R + 0.02;
      line(V(HR * Math.sin(a), HOOP, HR * Math.cos(a)), V(r * Math.cos(el) * Math.sin(a), SPH_Y + r * Math.sin(el), r * Math.cos(el) * Math.cos(a)), 0.018);
    }
    // the sphere (its own group so it can squash after the landing): a short neck under it
    const envM = lam("sphere052", () => ({ map: envTex() }));
    this.env = mesh(new THREE.SphereGeometry(SPH_R, 48, 32), envM, this.sphere);
    this.env.rotation.x = Math.PI; this.env.rotation.x = 0;
    mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.0, 12, 1, true), MC("neck052", "#b84e40"), this.sphere).position.y = -SPH_R - 0.2;
    this.sphere.position.y = SPH_Y;
    // the two silk oars ("wings") on swivels at the car's sides: a shaft and a round silk blade
    for (const s of [1, -1]) {
      const g = new THREE.Group();
      mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 6).rotateZ(Math.PI / 2).translate(0, 0, 0), trim, g);
      const blade = new THREE.CircleGeometry(0.55, 20); blade.scale(1, 0.75, 1); blade.translate(1.35, 0, 0);
      const bm = mesh(blade, silk, g); (bm.material as THREE.MeshLambertMaterial).side = THREE.DoubleSide;
      g.position.set(1.5, CAR_H + 0.05, s * (W2 - 0.1)); g.rotation.set(0, -s * 0.35, 0.35);
      this.oars.push(g); this.car.add(g);
    }
    this.balloon.add(this.car, this.rig, this.sphere);
    R.add(this.balloon);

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
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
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
    // ---- sky, fog, sun disc + halo, clouds (underwater: green gloom, no sky) ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.background = null;
    scene.fog = this.fog;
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
    // ---- the balloon ----
    const bp = balloonAt(id, t), sag = sagAt(id, t);
    this.balloon.position.set(...bp); this.balloon.rotation.set(0, 0, tiltAt(id, t));
    this.sphere.scale.set(1 + 0.5 * (1 - sag), sag, 1 + 0.5 * (1 - sag)); this.sphere.position.y = SPH_Y - SPH_R * (1 - sag);
    for (const o of this.oars) o.visible = oarsOn(id, t);
    // the sea's waves drift slowly
    const m = this.waterMat.map; if (m) m.offset.set(0.012 * t, 0.02 * t);
    this.sea.visible = s.scene !== "clearing";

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

