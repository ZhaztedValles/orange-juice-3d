// Chapter 3 world: one three.js scene with every place of the chapter: Eilean Mor and its sea (shared island.ts),
// the lighthouse rooms (shared rooms.ts), the Lewis shore with the Breasclete pier and the port of Leith (places.ts),
// the Archtor and the Hesperus (shared ships.ts). update(id, f, camera) poses everything for shot `id` at frame f (a
// pure function of id + f). Sky, light rig, card binding and the sea shader follow the worked example chapter, with a
// cold grey winter look, a dark rainy night look (15 December, no moon), a gale look and Christmas night.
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
import { buildLewis, buildLeith, bag, bench } from "./places";
import { stage } from "./cast";
import { FPS, SHOTS, ShotDef, SetName, ROOMS, SG, CLOCK_H, ARCH_LEITH, camAt, archAt, hesAt, hesPierAt } from "./story";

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

// ---------------- looks: the cold northern day, the night of the first light, indoors ----------------
const WINTER_L: LightPreset = { ...LIGHTS.day, el: 22, lit: [1.38, 1.36, 1.3], lift: [0.06, 0.07, 0.12], fog: "#c3cbd6", fogNear: 300, fogFar: 3600, hor: "#c3cbd6" };
const WINTER_K: WorldLook = {
  ...LOOK.day,
  sky: { c: ["#c9d0d9", "#b9c4d1", "#a3b3c6", "#8fa2bb", "#7a90ae"], e: [0, 3, 9, 18, 40] },
  water: { near: "#3d7f8f", mid: "#356f8c", far: "#4d6a86", crest: "#b9d6dc", trough: "#21485f", glint: "#e9f2f4", shade: [0.5, 0.56, 0.72] },
  cloud: { lit: "#eef0f2", mid: "#d2d7df", shade: "#aab3c2" }, sat: 0.98,
};
/** 15 December, near midnight: no moon, low cloud and rain; a dark blue-grey look that still reads the faces */
const NIGHT_L: LightPreset = {
  ...LIGHTS.day, az: 40, el: 30,
  lit: [0.52, 0.58, 0.82], shade: [0.18, 0.2, 0.34], lift: [0.07, 0.08, 0.16], lambert: 0.35, sideK: 0.84, term: 0.2,
  charTint: [0.84, 0.86, 1.0], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.85, 0.88, 1.0],
  blob: [0.55, 0.55, 0.7], top: "#141a33", hor: "#3a4660", fog: "#2c3550", fogNear: 150, fogFar: 2400, sunDisc: "#f4f2ff",
};
const NIGHT_K: WorldLook = {
  sky: { c: ["#3a4562", "#2e3854", "#232c46", "#1a2138", "#12182b"], e: [0, 4, 10, 20, 45] },
  water: { near: "#1b2c4a", mid: "#1f3352", far: "#2f3d5c", crest: "#6e7f9e", trough: "#0e1830", glint: "#a9b6d0", shade: [0.5, 0.56, 0.75] },
  cloud: { lit: "#5a6688", mid: "#444f70", shade: "#2f3857" }, bounce: [0, 0, 0.02], sat: 0.95,
};
/** the gale at Breasclete: dark grey day, low visibility */
const STORM_L: LightPreset = { ...WINTER_L, el: 30, lit: [0.98, 1.0, 1.04], shade: [0.66, 0.68, 0.74], lift: [0.08, 0.09, 0.12], fog: "#8e98a6", fogNear: 60, fogFar: 1400, hor: "#8e98a6" };
const STORM_K: WorldLook = {
  ...WINTER_K,
  sky: { c: ["#8a929d", "#7b8490", "#6c7582", "#5e6775", "#525b6a"], e: [0, 3, 9, 18, 40] },
  water: { near: "#3a5f6a", mid: "#34566a", far: "#4a5d70", crest: "#d4e0e2", trough: "#1d3540", glint: "#e0e8ea", shade: [0.5, 0.56, 0.68] },
  cloud: { lit: "#b7bdc6", mid: "#9aa2ae", shade: "#7c8592" }, sat: 0.9,
};
const INDOOR_L: LightPreset = { ...LIGHTS.day, fogNear: 400, fogFar: 900 };
const lookOf = (s: ShotDef): { L: LightPreset; K: WorldLook } => {
  if (s.night) return { L: NIGHT_L, K: NIGHT_K };
  if (s.storm) return { L: STORM_L, K: STORM_K };
  if (s.set === "rooms") return { L: INDOOR_L, K: LOOK.day };
  return { L: WINTER_L, K: WINTER_K };
};
/** per-shot sun override (degrees from the shot's mean view direction) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 6: { az: 150, el: 14 }, 14: { az: 120, el: 20 }, 15: { az: 120, el: 24 }, 20: { az: 120, el: 24 } };

type GroupName = "sea" | "island" | "rooms" | "lewis" | "leith";
const SHOW: Record<SetName, GroupName[]> = { island: ["sea", "island"], rooms: ["rooms"], lewis: ["sea", "island", "lewis"], leith: ["sea", "island", "leith"] };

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
  private cloudMaps: Record<"winter" | "night" | "storm", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private G = {} as Record<GroupName, THREE.Group>;
  private isl: Island; private rooms: Rooms;
  private ship: THREE.Group; private steamer: THREE.Group;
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
    this.cloudMaps = { winter: [0, 1, 2, 3].map((k) => cloudHD(k, WINTER_K.cloud)), night: [0, 1, 2, 3].map((k) => cloudHD(k, NIGHT_K.cloud)), storm: [0, 1, 2, 3].map((k) => cloudHD(k, STORM_K.cloud)) };
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.winter[i % 4], color: new THREE.Color(1.05, 1.05, 1.05), transparent: true, depthWrite: false, fog: false }));
      m.layers.set(NOINK); m.frustumCulled = false;
      this.clouds.push(m); R.add(m);
    }
    for (const n of ["sea", "island", "rooms", "lewis", "leith"] as GroupName[]) { const g = new THREE.Group(); g.visible = false; this.G[n] = g; R.add(g); }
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
    waterM.customProgramCacheKey = () => "fi3sea";
    const sg = new THREE.PlaneGeometry(9000, 9000); sg.rotateX(-Math.PI / 2); sg.translate(1200, 0, 0);
    const sea = new THREE.Mesh(sg, waterM); sea.receiveShadow = true; this.G.sea.add(sea);
    // ---- places ----
    this.isl = eileanMor(); this.G.island.add(this.isl.group);
    this.rooms = lighthouseRooms(); this.rooms.group.position.set(...ROOMS); this.G.rooms.add(this.rooms.group);
    this.G.lewis.add(buildLewis());
    this.G.leith.add(buildLeith());
    // Moore's bench and bag by his cottage door at Breasclete
    const bn = bench(); bn.position.set(...SG(2.6, 0, -1.75)); bn.rotation.y = Math.PI / 2; this.G.lewis.add(bn);
    const bg = bag(); bg.position.set(...SG(2.55, 0.535, -1.6)); bg.rotation.y = 0.15; this.G.lewis.add(bg);
    // the two steamers: added to the root (they sail in the island, Lewis and Leith sets)
    this.ship = hesperus(); R.add(this.ship);
    this.steamer = archtor(); R.add(this.steamer);
    for (const m of this.steamer.userData.lights as THREE.Mesh[]) (m.material as THREE.MeshBasicMaterial).fog = false;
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
    cam.fov = c.fov; cam.near = 0.2; cam.far = s.set === "lewis" ? 9000 : 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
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
    if (s.set === "lewis" && !s.night && !s.storm) { this.fog.near = 900; this.fog.far = 7500; } // the far rock stays readable on the horizon
    scene.fog = this.fog; scene.background = null;
    const outdoors = s.set !== "rooms";
    this.sunDisc.visible = this.sunHalo.visible = false; // no moon on these nights, no sun through the overcast
    if (this.sunDisc.visible) {
      const md = V(-0.55, 0.32, -0.77).normalize();
      this.sunDisc.position.copy(cam.position).addScaledVector(md, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.2)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(10)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(0.35);
    }
    const cm = this.cloudMaps[s.night ? "night" : s.storm ? "storm" : "winter"];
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
    this.poseIsland(id, f);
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
      if (a.mat.emissiveMap) a.mat.emissive.set(id === 12 ? "#ffe2bc" : "#ffffff"); // the mate under the deck lantern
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
      const glow = p.key.startsWith("glow") ? 2.4 : 1;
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

  private poseIsland(id: number, f: number) {
    const I = this.isl;
    // the light is dark by day and dark on the night of the fifteenth: it never shines in this chapter
    I.lamp.visible = false; I.beams.visible = false; I.flag.visible = false;
    // the house door stands open on the morning of the fifteenth (shot 2), shut otherwise
    I.door.rotation.y = id === 2 ? -1.3 : 0;
    void f;
  }

  private poseShips(id: number, f: number, t: number, s: ShotDef) {
    // the Archtor: at sea in the night (7-13), at the quay in Leith (14, before the cut)
    const st = this.steamer;
    st.visible = (id >= 7 && id <= 13) || (id === 14 && f < 1518);
    if (id === 14) { st.position.set(...ARCH_LEITH); st.rotation.set(0, 0, 0); }
    else if (st.visible) {
      const p = archAt(f), onDeck = id === 9 || id === 11 || id === 12;
      st.position.set(p[0], 0, p[2]);
      st.rotation.set((onDeck ? 0.004 : 0.012) * Math.sin(t * 0.7), 0, (onDeck ? 0.003 : 0.02) * Math.sin(t * 0.6));
    }
    for (const m of st.userData.lights as THREE.Mesh[]) m.visible = !!s.night;
    // the Hesperus: at the Breasclete pier (16-18, 21), at sea west of Lewis (22-24)
    const h = this.ship;
    const atPier = id >= 16 && id <= 18 || id === 21, atSea = id >= 22 && id <= 24;
    h.visible = atPier || atSea;
    if (atPier) {
      const p = hesPierAt(f), k = s.storm ? 1 : 0.25;
      h.position.set(p[0], 0.25 * k * Math.sin(t * 1.3), p[2]);
      h.rotation.set(0.05 * k * Math.sin(t * 1.1), Math.PI, 0.02 * k * Math.sin(t * 0.8 + 1));
    }
    if (atSea) {
      const p = hesAt(f);
      h.position.set(p[0], 0, p[2]);
      h.rotation.set(0.004 * Math.sin(t * 0.8), Math.PI, 0.003 * Math.sin(t * 0.9));
    }
  }

  private poseRooms(id: number, f: number) {
    const Rm = this.rooms;
    Rm.lampGlow.visible = false;
    // the clock: nine o'clock at the readings (shot 3) and ticking on; early afternoon in the lamp room, later at the slate
    const h = id <= 4 ? CLOCK_H + (f - 183) / 1800 / 60 * 60 / 60 : id === 5 ? 13.2 : 15.4;
    const [hr, mn] = Rm.clockHands;
    hr.rotation.z = -((h / 12) * Math.PI * 2); mn.rotation.z = -((h % 1) * Math.PI * 2);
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
