// The whole place as one three.js scene: the sky, the quay and the harbour (town.ts), the harbour water (its level and
// tint belong to this World, so each canvas of a crossfade sets its own), the open sea, the boats (afloat, then tilted
// on the mud), the bell and its rope on their pivot, the glowing windows, lamp heads and lighthouse lamp of the
// evening shots, clouds, foreground props and the cast.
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
import { buildTown, LAMPS, WINDOWS } from "./town";
import { stage } from "./cast";
import { FPS, SHOTS, camAt, FOREGROUND, ShotDef, KICK_FRAMES, BOATS, Boat, BELL, PIVOT_Y, LIGHT, MUD_Z1, MUD_Y, waterY, boatPose, bellThere, bellSwing, ropeSwing } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_cone"];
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
const hullMat = (col: string) => lam("hull046" + col, () => ({ color: col }));
const inside = () => lam("hullin046", () => ({ color: "#5a4030" }));
/** a rowing boat (4.4 m long, 1.6 m wide, 0.75 m deep) as its own group, origin at the keel centre: an extruded hull
 * wall (pointed bow toward +z, square stern) with a plank floor and two thwarts; optionally a short mast */
const boat = (bt: Boat) => {
  const g = new THREE.Group(), b = new Batch();
  const outline = (s: number) => { const sh = new THREE.Shape(); sh.moveTo(-0.8 * s, -2.2 * s); sh.lineTo(0.8 * s, -2.2 * s); sh.quadraticCurveTo(0.95 * s, 0.6 * s, 0, 2.2 * s); sh.quadraticCurveTo(-0.95 * s, 0.6 * s, -0.8 * s, -2.2 * s); return sh; };
  const wall = outline(1); wall.holes.push(new THREE.Path(outline(0.88).getPoints(24).reverse()));
  const hull = new THREE.ExtrudeGeometry(wall, { depth: 0.75, bevelEnabled: false, curveSegments: 16 });
  hull.rotateX(-Math.PI / 2); b.add(hull, hullMat(bt.col));
  const rim = new THREE.ExtrudeGeometry(wall, { depth: 0.08, bevelEnabled: false, curveSegments: 16 });
  rim.rotateX(-Math.PI / 2); rim.translate(0, 0.72, 0); b.add(rim, hullMat("#3a2a22"));
  const floor = new THREE.ExtrudeGeometry(outline(0.9), { depth: 0.12, bevelEnabled: false, curveSegments: 16 });
  floor.rotateX(-Math.PI / 2); b.add(floor, inside());
  for (const z of [-0.9, 0.5]) b.add(boxGeo(V(-0.72, 0.42, z - 0.14), V(0.72, 0.5, z + 0.14)), inside());
  if (bt.mast) b.add(new THREE.CylinderGeometry(0.06, 0.07, 3.2, 8).translate(0, 1.6, 0.9), inside());
  b.build(g);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
};
/** the bell (a lathe of brass) and its rope, hung from a pivot group at the beam */
const bellGroup = () => {
  const g = new THREE.Group(), pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector2(0.18 + 0.3 * u ** 1.6 + (u > 0.9 ? 0.08 * (u - 0.9) / 0.1 : 0), -0.95 * u)); }
  pts.unshift(new THREE.Vector2(0, 0));
  const brass = twoTone(new THREE.MeshLambertMaterial({ color: "#d0a23c" }));
  const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), brass); bell.castShadow = true; bell.name = "bell";
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.05, 6, 24).rotateX(Math.PI / 2).translate(0, -0.95, 0), brass); lip.name = "bell";
  const yoke = new THREE.Mesh(boxGeo(V(-0.22, -0.05, -0.12), V(0.22, 0.02, 0.12)), lam("dwood046", () => ({ color: "#4a3426" })));
  const rope = new THREE.Mesh(boxGeo(V(-0.03, -(PIVOT_Y - 0.9), -0.03), V(0.03, -0.1, 0.03)), lam("rope046", () => ({ color: "#c8b080" })));
  rope.castShadow = true;
  g.add(bell, lip, yoke, rope);
  return g;
};

/** per-shot sun tweaks (az / el in degrees) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = {};
/** fog [near, far] per shot */
const fogAt = (id: number): [number, number] => (id === 2 || id === 6 ? [60, 620] : [40, 520]);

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
  private harbour: THREE.Mesh; private sea: THREE.Mesh; private waterMat: THREE.MeshLambertMaterial;
  private boats: { g: THREE.Group; bt: Boat }[] = []; private pivot: THREE.Group;
  private lampHeads: THREE.Mesh[] = []; private lampMat: THREE.MeshBasicMaterial; private winMat: THREE.MeshBasicMaterial;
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
    // ---- the water: the harbour plane (its level moves with the tide) and the open sea beyond the mud ----
    this.waterMat = twoTone(new THREE.MeshLambertMaterial({ map: waterTex() })) as THREE.MeshLambertMaterial;
    const wplane = (x0: number, x1: number, z0: number, z1: number) => {
      const w = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, 1); w.rotateX(-Math.PI / 2); w.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
      const uv = w.getAttribute("uv") as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0)) / 16, (uv.getY(i) * (z1 - z0)) / 16);
      const m = new THREE.Mesh(w, this.waterMat); m.receiveShadow = true; return m;
    };
    this.harbour = wplane(-400, 400, 0, 900); R.add(this.harbour);
    this.sea = wplane(-400, 400, MUD_Z1, 900); this.sea.position.y = MUD_Y + 0.25; R.add(this.sea);
    // ---- the boats, the bell on its pivot, the glowing lamp heads and windows ----
    for (const bt of BOATS) { const g = boat(bt); R.add(g); this.boats.push({ g, bt }); }
    this.pivot = bellGroup(); this.pivot.position.set(BELL[0], PIVOT_Y, BELL[2]); R.add(this.pivot);
    this.lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.95, 0.8), fog: false });
    for (const [x, , z] of LAMPS) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), this.lampMat); m.position.set(x, 4.15, z); m.layers.set(NOINK); this.lampHeads.push(m); R.add(m); }
    { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.2, 12), this.lampMat); m.position.set(LIGHT[0], LIGHT[1] + 8.8, LIGHT[2]); m.layers.set(NOINK); this.lampHeads.push(m); R.add(m); }
    this.winMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.8, 0.5), fog: true });
    for (const [x0, x1, y0, y1, z] of WINDOWS) {
      const q = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), this.winMat); q.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + 0.01); q.layers.set(NOINK); R.add(q);
    }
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
    // ---- the tide, the boats, the bell and rope, the lamps and windows ----
    const wy = waterY(id, t);
    this.harbour.position.y = wy; this.harbour.visible = wy > MUD_Y + 0.02;
    const gold = s.light === "golden";
    this.waterMat.color.set(gold ? "#c89a9a" : "#ffffff");
    for (const { g, bt } of this.boats) {
      const [y, roll] = boatPose(wy, bt.lean);
      g.position.set(bt.x, y, bt.z); g.rotation.set(0, bt.yaw, 0); g.rotateZ(roll);
    }
    const there = bellThere(id);
    this.pivot.rotation.set(0, 0, there ? bellSwing(id, t) : ropeSwing(id, t));
    for (const o of this.pivot.children) if (o.name === "bell") o.visible = there;
    for (const m of this.lampHeads) m.visible = gold;
    this.lampMat.color.setRGB(gold ? 3.2 : 1, gold ? 2.9 : 1, gold ? 2.2 : 1);
    this.winMat.color.setRGB(gold ? 2.6 : 0.35, gold ? 1.8 : 0.3, gold ? 0.9 : 0.28);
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
