// The whole place as one three.js scene: the sky, the sea of the Channel, the cliffs, the imagined island and air
// chimneys, the interiors (town.ts), the glowing oil lamps of the 1802 tunnel, the strip lights and the last wall of
// rock of 1990 (its hole opens), the drawer in the hall, a rowing boat and the sailing boat, clouds, foreground props
// and the cast. update(id, f, camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { Batch, V, lam, Kit, Ray, kitClone, setSightLines, boxGeo } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, cloudHD, water, rep, stoneHD } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx, q } from "../../src/engine/cards";
import { buildTown, Town } from "./town";
import { stage } from "./cast";
import {
  FPS, WY, SHOTS, camAt, FOREGROUND, ShotDef, imagined, CH5, SVC_Z, SR, SFLOOR, CABINET, holeR, drawerU, sailX,
  T_BROKE,
} from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_default", "tree_oak", "tree_fat", "hedge", "lantern", "plant_bushLarge"];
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

// ---------------- boats ----------------
const hullCol = () => lam("hull040", () => ({ color: "#5a3e2c" }));
const trim = () => lam("hullTrim040", () => ({ color: "#d8cfb8" }));
const sailTex = () => ctex("sail040", 256, 256, (g) => {
  g.fillStyle = "#efe6d0"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(120,100,70,0.18)"; for (let i = 1; i < 5; i++) g.fillRect(0, i * 51, 256, 4);
});
/** a small wooden boat (length L, toward +x), with a mast and a triangular sail when `sail` */
const boat = (b: Batch, L: number, sail: boolean) => {
  const W = L * 0.34;
  b.add(boxGeo(V(-L / 2, WY - 0.4, -W / 2), V(L / 2 - W / 2, WY + 0.7, W / 2), 1.5), hullCol());
  const bow = new THREE.CylinderGeometry(W / 2, W / 2, 1.1, 3, 1, false, -Math.PI / 2, Math.PI);
  bow.scale(1.5, 1, 1); bow.translate(L / 2 - W / 2, WY + 0.15, 0); b.add(bow, hullCol());
  b.add(boxGeo(V(-L / 2, WY + 0.7, -W / 2), V(L / 2 - W / 2, WY + 0.82, W / 2)), trim());
  if (!sail) return;
  b.add(boxGeo(V(0.1, WY + 0.8, -0.1), V(0.3, WY + 0.8 + L * 1.1, 0.1)), lam("mast040", () => ({ color: "#5a4632" })));
  const s = new THREE.BufferGeometry();
  const top = WY + 0.8 + L * 1.05, bot = WY + 1.6;
  s.setAttribute("position", new THREE.Float32BufferAttribute([0.35, bot, 0, 0.35, top, 0, -L * 0.42, bot, 0.25], 3));
  s.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 0], 2));
  s.computeVertexNormals();
  b.add(s, lam("sailMat040", () => ({ map: sailTex(), side: THREE.DoubleSide })));
};

// the shots lit from behind the lens, so faces read inside and on the water
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 13: { az: 150, el: 40 }, 4: { az: 140, el: 40 }, 1: { az: 140, el: 40 } };
/** fog [near, far] per shot: thick in the tunnels (the lamps fade into the dark), clear on the sea */
const fogAt = (id: number, f: number): [number, number] => {
  if (id === 4 || (id === 1 && f < 165) || (id === 9 && f >= 1126)) return [8, 70];
  if (id === 13) return [6, 40];
  if (id === 2 || id === 3 || id === 7) return [30, 200];
  return [40, 620];
};
/** the tunnels are dark: the fog fades to a warm black there */
const tunnelFog = (id: number, f: number) => id === 4 || id === 13 || (id === 1 && f < 165) || (id === 9 && f >= 1126);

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
  private drawer: THREE.Mesh;
  private wall: THREE.Mesh; private wallR = -1;
  private sailer: THREE.Group;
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

    // ---- the sea (a 60 x 60 cell plane around the Channel; the interiors are far outside it) ----
    const b = new Batch();
    const gg = new THREE.PlaneGeometry(1600, 1600, 60, 60);
    gg.rotateX(-Math.PI / 2); gg.translate(0, WY, 0);
    const uv = gg.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 80, uv.getY(i) * 80);
    b.add(gg, lam("sea040", () => ({ map: rep(water(), 1, 1), color: "#86a6b4" })));
    b.build(R);
    // the rowing boat at the foot of the chimney of shot 5
    const rb = new Batch(); boat(rb, 5, false);
    const row = new THREE.Group(); rb.build(row); row.position.set(CH5 - 3.2, 0, 4.6); row.rotation.y = 0.5; shadowAll(row);
    this.town = buildTown(R, kit, sightLines());
    this.town.imagined.add(row);
    // the sailing boat of shot 11
    this.sailer = new THREE.Group();
    const sb = new Batch(); boat(sb, 7, true); sb.build(this.sailer); shadowAll(this.sailer);
    this.sailer.rotation.y = Math.PI; R.add(this.sailer);
    // ---- the oil lamps (HDR: they bloom) and the strip lights of 1990 ----
    const lb = new Batch(), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.1, 0.9) });
    for (const p of this.town.lamps) {
      const g = new THREE.CylinderGeometry(0.12, 0.15, 0.42, 10); g.translate(p.x, p.y, p.z); lb.add(g, glow);
    }
    const strip = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.6, 2.3) });
    for (let x = -58; x < 58; x += 4) lb.add(boxGeo(V(x, SFLOOR + 2 * SR - 0.75, SVC_Z - 0.12), V(x + 2.4, SFLOOR + 2 * SR - 0.68, SVC_Z + 0.12)), strip);
    const lamps = new THREE.Group(); lb.build(lamps, false);
    lamps.traverse((m) => { m.layers.set(NOINK); }); R.add(lamps);
    // ---- the drawer of the cabinet in the hall ----
    this.drawer = new THREE.Mesh(boxGeo(V(-0.65, -0.2, -0.36), V(0.65, 0.2, 0.36)), lam("drawer040", () => ({ color: "#7a5236" })));
    this.drawer.castShadow = true; this.drawer.receiveShadow = true; R.add(this.drawer);
    // ---- the last wall of rock in the 1990 tunnel (its hole is rebuilt as it opens) ----
    this.wall = new THREE.Mesh(new THREE.BufferGeometry(), lam("rock040", () => ({ map: stoneHD("rock040", ["#9a8f7e", "#8f8472", "#a59a88", "#857a69"], "#6a604f"), side: THREE.DoubleSide })));
    this.wall.receiveShadow = true; this.wall.rotation.y = Math.PI / 2; this.wall.position.set(0, SFLOOR + SR - 0.6, SVC_Z);
    R.add(this.wall);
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

  /** the rock wall: a disc of radius SR with a hole of radius r (quantised so the geometry is rebuilt rarely) */
  private setHole(r: number) {
    const rq = q(r, 40);
    if (rq === this.wallR) return;
    this.wallR = rq;
    this.wall.geometry.dispose();
    const g = new THREE.RingGeometry(rq, SR + 0.4, 48, 4);
    const uv = g.getAttribute("uv") as THREE.BufferAttribute, p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.5, p.getY(i) / 1.5);
    this.wall.geometry = g;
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
    if (tunnelFog(id, f)) untone("#2a2018", this.fog.color); else untone(L.fog, this.fog.color);
    [this.fog.near, this.fog.far] = fogAt(id, f);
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
    // ---- the imagined works or the real sea ----
    this.town.imagined.visible = imagined(id);
    this.town.real.visible = !imagined(id);
    // ---- the drawer: open while the plans are shown, slides shut after they go in ----
    const u = id === 7 ? drawerU(t) : 0, shut = id === 7 ? Math.min(1, Math.max(0, (t - 31.75) / 0.35)) : 0;
    this.drawer.position.set(CABINET[0], 0.78, CABINET[1] + 0.25 + 0.5 * (u > 0 ? 1 - shut : 0));
    // ---- the rock wall of 1990 and the sailing boat ----
    this.setHole(id === 13 ? holeR(t) : 0.12);
    this.wall.visible = id === 13;
    void T_BROKE;
    this.sailer.visible = id === 11;
    this.sailer.position.set(sailX(t), 0, 9);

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
