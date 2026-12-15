// Chapter 3 world: one three.js scene with every place of the chapter: Eilean Mor and its sea (shared island.ts), the
// smaller Flannan Isles and the Lewis shore with the Breasclete cottages and pier (places.ts), the lighthouse rooms
// (shared rooms.ts), the Archtor and the Hesperus (shared ships.ts). update(id, f, camera) poses everything for shot
// `id` at frame f (a pure function of id + f). Sky, light rig, card binding and the sea shader follow the worked
// example chapter, with a cold grey winter look, a dark overcast night look and a storm look.
import * as THREE from "three";
import { V, Kit } from "../../../src/engine/build";
import { loadKenney } from "../../../src/engine/kit";
import { ctex, cloudHD, waterNear, waterFar } from "../../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../../../src/engine/lights";
import { TONE, CHAR, LFB, untone } from "../../../src/engine/shade";
import { NOINK } from "../../../src/engine/ink";
import { Pool, Actor, Fx } from "../../../src/engine/cards";
import { eileanMor, Island } from "../shared/island";
import { lighthouseRooms, Rooms } from "../shared/rooms";
import { hesperus, archtor } from "../shared/ships";
import { buildLewis, buildIslets, buildWindows, kitBag } from "./places";
import { stage } from "./cast";
import {
  FPS, SHOTS, ShotDef, SetName, ROOMS, SG, camAt, archAt, archDayAt, HARB, hesLeaveAt, hesSeaAt,
} from "./story";

export const loadKit = () => loadKenney([]);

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

// ---------------- looks: the cold northern day, the dark night, the storm, indoors ----------------
const WINTER_L: LightPreset = { ...LIGHTS.day, el: 22, lit: [1.38, 1.36, 1.3], lift: [0.06, 0.07, 0.12], fog: "#c3cbd6", fogNear: 300, fogFar: 3600, hor: "#c3cbd6" };
const WINTER_K: WorldLook = {
  ...LOOK.day,
  sky: { c: ["#c9d0d9", "#b9c4d1", "#a3b3c6", "#8fa2bb", "#7a90ae"], e: [0, 3, 9, 18, 40] },
  water: { near: "#3d7f8f", mid: "#356f8c", far: "#4d6a86", crest: "#b9d6dc", trough: "#21485f", glint: "#e9f2f4", shade: [0.5, 0.56, 0.72] },
  cloud: { lit: "#eef0f2", mid: "#d2d7df", shade: "#aab3c2" }, sat: 0.98,
};
const MOON_L: LightPreset = {
  ...LIGHTS.day, az: 40, el: 28,
  lit: [0.78, 0.9, 1.25], shade: [0.2, 0.22, 0.42], lift: [0.06, 0.07, 0.17], lambert: 0.35, sideK: 0.84, term: 0.2,
  charTint: [0.86, 0.86, 1.0], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.85, 0.88, 1.0],
  blob: [0.55, 0.55, 0.7], top: "#18224a", hor: "#4a5f96", fog: "#3b4c80", fogNear: 200, fogFar: 2600, sunDisc: "#f4f2ff",
};
const MOON_K: WorldLook = {
  sky: { c: ["#55689e", "#3e5089", "#2b3a72", "#1d2a5a", "#121b42"], e: [0, 4, 10, 20, 45] },
  water: { near: "#1d3566", mid: "#22406f", far: "#3e5384", crest: "#7d93c8", trough: "#0f1d40", glint: "#e6ecff", shade: [0.5, 0.56, 0.75] },
  cloud: { lit: "#8e9cc8", mid: "#5f6d9e", shade: "#3c4778" }, bounce: [0, 0, 0.02], sat: 1.0,
};
/** the gale: a low, dark grey sky, a slate sea, a flat light */
const STORM_L: LightPreset = { ...WINTER_L, el: 30, lit: [1.08, 1.1, 1.14], lift: [0.08, 0.09, 0.13], lambert: 0.45, fog: "#8f99a8", fogNear: 150, fogFar: 2400, hor: "#8f99a8" };
const STORM_K: WorldLook = {
  ...WINTER_K,
  sky: { c: ["#97a1af", "#88929f", "#79838f", "#6c7582", "#5e6774"], e: [0, 3, 9, 18, 40] },
  water: { near: "#3c5c66", mid: "#34525f", far: "#56687a", crest: "#d5e1e3", trough: "#1d3540", glint: "#dfe8ea", shade: [0.5, 0.54, 0.64] },
  cloud: { lit: "#c4c9d1", mid: "#9aa2ae", shade: "#77808e" }, sat: 0.9,
};
/** Christmas dusk on Lewis: the low winter sun, warm on the cottages */
const DUSK_L: LightPreset = { ...LIGHTS.golden, fog: "#d7c3b4", fogNear: 400, fogFar: 4200, hor: "#d7c3b4" };
const DUSK_K: WorldLook = { ...LOOK.golden, water: { ...WINTER_K.water, near: "#4a7c88", glint: "#ffe2bf" } };
const INDOOR_L: LightPreset = { ...LIGHTS.day, fogNear: 400, fogFar: 900 };
const INDOOR_G: LightPreset = { ...LIGHTS.golden, fogNear: 400, fogFar: 900 };
const lookOf = (s: ShotDef): { L: LightPreset; K: WorldLook } => {
  if (s.night) return { L: MOON_L, K: MOON_K };
  if (s.set === "rooms") return s.light === "golden" ? { L: INDOOR_G, K: LOOK.golden } : { L: INDOOR_L, K: LOOK.day };
  if (s.storm) return { L: STORM_L, K: STORM_K };
  if (s.light === "golden") return { L: DUSK_L, K: DUSK_K };
  return { L: WINTER_L, K: WINTER_K };
};
/** per-shot sun override (degrees from the shot's mean view direction) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 16: { az: 120, el: 24 }, 20: { az: 120, el: 26 } };

/** the long-lens views of the far rock and the open ocean: a longer view and thinner fog */
const FAR = new Set([1, 15, 17, 24, 25]);
type GroupName = "sea" | "island" | "islets" | "rooms" | "lewis";
const SHOW: Record<SetName, GroupName[]> = { island: ["sea", "island", "islets"], ocean: ["sea"], rooms: ["rooms"], lewis: ["sea", "island", "islets", "lewis"] };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private WU: Record<string, THREE.IUniform>;
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"winter" | "moon", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private G = {} as Record<GroupName, THREE.Group>;
  private isl: Island; private rooms: Rooms;
  private ship: THREE.Group; private steamer: THREE.Group; private windows: THREE.Group; private bag: THREE.Group;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(_kit: Kit) {
    const R = this.root;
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
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(2.2, 2.2, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { winter: [0, 1, 2, 3].map((k) => cloudHD(k, WINTER_K.cloud)), moon: [0, 1, 2, 3].map((k) => cloudHD(k, MOON_K.cloud)) };
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.winter[i % 4], color: new THREE.Color(1.05, 1.05, 1.05), transparent: true, depthWrite: false, fog: false }));
      m.layers.set(NOINK); m.frustumCulled = false;
      this.clouds.push(m); R.add(m);
    }
    for (const n of ["sea", "island", "islets", "rooms", "lewis"] as GroupName[]) { const g = new THREE.Group(); g.visible = false; this.G[n] = g; R.add(g); }
    // ---- the sea (the worked example's water shader) ----
    const wNear = waterNear(), wFar = waterFar();
    for (const t of [wNear, wFar]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.needsUpdate = true; }
    this.WU = {
      wNearC: { value: new THREE.Color() }, wMidC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() },
      wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
      wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wNearTex: { value: wNear }, wFarTex: { value: wFar }, wOff: { value: 0 },
    };
    const waterM = new THREE.MeshLambertMaterial({ color: 0xffffff });
    waterM.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.WU);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", WATER_DECL)
        .replace("#include <map_fragment>", WATER_COL)
        .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
    };
    waterM.customProgramCacheKey = () => "fi2sea";
    const sg = new THREE.PlaneGeometry(9000, 9000); sg.rotateX(-Math.PI / 2); sg.translate(1200, 0, 0);
    const sea = new THREE.Mesh(sg, waterM); sea.receiveShadow = true; this.G.sea.add(sea);
    // ---- places ----
    this.isl = eileanMor(); this.G.island.add(this.isl.group);
    this.rooms = lighthouseRooms(); this.rooms.group.position.set(...ROOMS); this.G.rooms.add(this.rooms.group);
    this.G.lewis.add(buildLewis());
    this.G.islets.add(buildIslets());
    // the lamplit windows of Christmas and Moore's kit bag by his door
    this.windows = buildWindows(); this.G.lewis.add(this.windows);
    this.bag = kitBag(); this.bag.position.set(...SG(2.1, 0, -0.9)); this.bag.rotation.y = 0.5; this.G.lewis.add(this.bag);
    // the Archtor (at sea, in the dark) and the Hesperus (in harbour at Breasclete, then at sea): both move between
    // groups, so they live at the root and are shown per shot
    this.ship = hesperus(); R.add(this.ship);
    this.steamer = archtor(); R.add(this.steamer);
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
    const t = f / FPS, s = SHOTS[id - 1], { L, K } = lookOf(s);
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = s.set === "lewis" || FAR.has(id) ? 9000 : 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, moon, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    if ((s.set === "lewis" || FAR.has(id)) && !s.storm && !s.night) { this.fog.near = 900; this.fog.far = 7500; } // the far rock stays readable
    scene.fog = this.fog; scene.background = null;
    const outdoors = s.set !== "rooms";
    this.sunDisc.visible = this.sunHalo.visible = false; // the night of 15 December was overcast: no moon
    if (this.sunDisc.visible) {
      const md = V(-0.55, 0.32, -0.77).normalize();
      this.sunDisc.position.copy(cam.position).addScaledVector(md, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.2)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(10)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(0.35);
    }
    const cm = this.cloudMaps[s.night ? "moon" : "winter"];
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.visible = outdoors;
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60, w = 150 + (i % 4) * 34;
      m.position.set(cam.position.x + Math.cos(a) * d, Math.max(110, cam.position.y + 70) + (i % 4) * 36, cam.position.z + Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = cm[i % 4];
    }
    // ---- water ----
    const W = this.WU, wc = K.water;
    untone(wc.near, W.wNearC.value); untone(wc.mid, W.wMidC.value); untone(wc.far, W.wFarC.value);
    untone(wc.crest, W.wCrest.value); untone(wc.trough, W.wTrough.value); untone(wc.glint, W.wGlint.value);
    W.wShade.value.set(...wc.shade); W.wOff.value = 0.4 * t;
    // ---- places ----
    const show = new Set(SHOW[s.set]);
    for (const [n, g] of Object.entries(this.G)) g.visible = show.has(n as GroupName);
    this.poseIsland(id, f, t);
    this.poseShips(id, f, t, s);
    this.poseRooms(id, f);
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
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
      if (a.mat.emissiveMap) a.mat.emissive.set("#ffffff");
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      const glow = p.key.startsWith("glow") ? 2.4 : p.key.startsWith("dk") ? 0.32 : 1;
      e2.mat.color.setScalar(glow); e2.soft.color.setScalar(glow);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e3 of fused) e3.bind();
    return focus;
  }

  private poseIsland(id: number, f: number, t: number) {
    const I = this.isl;
    // 15 December 1900: by day the lamp is unlit; at night it stays dark. Only shot 11 shows the light as it should be:
    // the lamp burning and the two beams sweeping (it crossfades into the dark lantern of shot 12)
    I.lamp.visible = id === 11;
    I.beams.visible = id === 11;
    I.beams.rotation.y = -t * 0.9; I.beams.scale.set(1, 0.45, 0.45);
    I.beams.children.forEach((b) => { ((b as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.12; });
    // the gate and the door: open on the ordinary morning (shot 2), shut otherwise
    const open = id === 2;
    I.gate[0].rotation.y = open ? -1.2 : 0; I.gate[1].rotation.y = open ? 1.2 : 0;
    I.door.rotation.y = open ? -1.3 : 0;
    this.windows.visible = id === 21;
    this.bag.visible = id === 16;
    void f;
  }

  private poseShips(id: number, f: number, t: number, s: ShotDef) {
    // the Archtor: at night (shots 7-14, her lights burning) and by day three days on (shot 15, before the cut)
    const arch = (id >= 7 && id <= 14) || (id === 15 && f < 1520);
    this.steamer.visible = arch;
    if (arch) {
      const p = id === 15 ? archDayAt(f) : archAt(f);
      this.steamer.position.set(p[0], 0.15 * Math.sin(t * 0.7), p[2]);
      this.steamer.rotation.set(0.012 * Math.sin(t * 0.6), 0, 0.02 * Math.sin(t * 0.7));
      for (const m of this.steamer.userData.lights as THREE.Mesh[]) m.visible = !!s.night;
    }
    // the Hesperus: in harbour at Breasclete (17-21), leaving (22), at sea (23-25); bow -x
    this.ship.visible = id >= 17 && id <= 25 && !(id === 17 && f >= 1809) && !(id === 20) && !(id === 21);
    if (this.ship.visible) {
      const p = id <= 21 ? HARB : id === 22 ? hesLeaveAt(f) : hesSeaAt(f);
      const k = s.storm ? 3 : 1; // she strains and rolls at her ropes in the gale
      this.ship.position.set(p[0], 0.12 * k * Math.sin(t * 0.9), p[2]);
      this.ship.rotation.set(0.012 * k * Math.sin(t * 0.8), Math.PI, 0.02 * k * Math.sin(t * 0.9 + 0.6));
    }
  }

  private poseRooms(id: number, f: number) {
    const Rm = this.rooms;
    Rm.lampGlow.visible = false;
    // the kitchen clock is still running: nine o'clock in the morning, about twenty to four in the afternoon
    const min = id <= 4 ? 9 * 60 + (f - 190) / FPS / 60 : 15 * 60 + 40 + (f - 639) / FPS / 60;
    const [hr, mn] = Rm.clockHands;
    hr.rotation.z = -(((min / 60) % 12) / 12) * Math.PI * 2; mn.rotation.z = -((min % 60) / 60) * Math.PI * 2;
  }
}

const WATER_DECL = `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
uniform sampler2D wNearTex, wFarTex;
uniform float wOff;`;
const WATER_COL = `
  vec3 wV = vWP - cameraPosition;
  float wd = length(wV);
  float wDep = asin(clamp(-wV.y / wd, 0.0, 1.0));
  float wf = 1.0 - smoothstep(0.0, 0.42, wDep);
  vec3 wc = mix(mix(wNearC, wMidC, smoothstep(0.0, 0.55, wf)), wFarC, smoothstep(0.55, 1.0, wf));
  vec2 wp = vWP.xz + vec2(wOff, 0.0);
  vec4 mk = mix(texture2D(wNearTex, wp / 8.0), texture2D(wFarTex, wp / 40.0 + 0.37), smoothstep(25.0, 90.0, wd));
  wc = mix(wc, wTrough, mk.g * 0.6);
  wc = mix(wc, wCrest, mk.r * 0.7);
  wc = mix(wc, wGlint, mk.b * (0.3 + 0.5 * wf));
  diffuseColor.rgb = wc;`;
