// The whole place as one three.js scene: sky, the London street (town.ts), the banking hall, the forgers' room, the
// prison cell, the quay at Havana with its steamer by the sea, clouds, foreground props and the cast. update(id, f,
// camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { Batch, V, lam, Kit, Ray, kitClone, setSightLines, boxGeo } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, grassHD, cloudHD, stoneHD, planksHD, water, rep } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { buildTown, Town } from "./town";
import { stage } from "./cast";
import { FPS, D0, SHOTS, camAt, FOREGROUND, ShotDef, SEA_Y, SEA_X1, HALL, CTR_Z, CTR_H, ROOM, CELL } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_default", "tree_cone", "lantern", "cart"];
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


const shadowAll = (o: THREE.Object3D) => o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r1, r0, h, n);
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { g.translate(x, y, z); return g; };

/** the materials of the interiors and the quay */
const marble = () => lam("marble036", () => ({ map: stoneHD("marble036", ["#e6dccb", "#ddd2bf", "#e9e0d0", "#d6cab6"], "#b9ab94") }));
const hallWall = () => lam("hallWall036", () => ({ map: stoneHD("hallWall036", ["#d9c9a6", "#d2c19c", "#ddcfae", "#cbb994"], "#b09d78") }));
const mahogany = () => lam("mahog036", () => ({ color: "#6e3a26" }));
const brass = () => lam("brass036", () => ({ color: "#c49a48" }));
const wood = () => lam("planks036", () => ({ map: planksHD() }));
const paper = () => lam("paper036", () => ({ color: "#f2ead6" }));
const iron = () => lam("iron036", () => ({ color: "#3a3940" }));
const cellStone = () => lam("cellStone036", () => ({ map: stoneHD("cellStone036", ["#8f8a80", "#97918a", "#88837a", "#9a948b"], "#6e6a62") }));
const quayStone = () => lam("quayStone036", () => ({ map: stoneHD("quayStone036", ["#c9b48e", "#c1ab84", "#cdb994", "#baa47e"], "#97825e") }));

/** three walls and a floor around (cx, cz): back wall at cz - d/2, side walls at cx +- w/2, open toward +z */
const room = (b: Batch, cx: number, cz: number, w: number, d: number, h: number, floor: THREE.Material, wall: THREE.Material) => {
  b.add(boxGeo(V(cx - w / 2, D0 - 0.3, cz - d / 2), V(cx + w / 2, D0 + 0.03, cz + d / 2), 2), floor);
  b.add(boxGeo(V(cx - w / 2, D0, cz - d / 2 - 0.4), V(cx + w / 2, D0 + h, cz - d / 2), 2), wall);
  for (const s of [-1, 1]) b.add(boxGeo(V(cx + s * w / 2 - (s > 0 ? 0 : 0.4), D0, cz - d / 2 - 0.4), V(cx + s * w / 2 + (s > 0 ? 0.4 : 0), D0 + h, cz + d / 2), 2), wall);
};
/** the banking hall: marble floor, tall walls with pilasters and dark windows, the long mahogany counter with a brass rail */
const makeHall = () => {
  const g = new THREE.Group(), b = new Batch(), [cx, cz] = HALL, W = hallWall();
  room(b, cx, cz, 22, 16, 9, marble(), W);
  const bz = cz - 8;
  for (let x = cx - 9; x <= cx + 9; x += 4.5) {
    b.add(boxGeo(V(x - 0.45, D0, bz), V(x + 0.45, D0 + 9, bz + 0.5), 1), W);
    if (x < cx + 8) b.add(boxGeo(V(x + 1.2, D0 + 3.4, bz), V(x + 3.3, D0 + 7.4, bz + 0.08)), lam("hallWin036", () => ({ color: "#5a6f8f" })));
  }
  // the counter: a long box with a top and a low brass rail with uprights
  const z1 = cz + CTR_Z, z0 = z1 - 0.8;
  b.add(boxGeo(V(cx - 7, D0, z0), V(cx + 7, D0 + CTR_H - 0.06, z1), 1), mahogany());
  b.add(boxGeo(V(cx - 7.1, D0 + CTR_H - 0.06, z0 - 0.05), V(cx + 7.1, D0 + CTR_H, z1 + 0.08), 1), lam("ctrTop036", () => ({ color: "#4e2a1c" })));
  b.add(boxGeo(V(cx - 7, D0 + 0.12, z1), V(cx + 7, D0 + 0.2, z1 + 0.03)), brass()); // brass kick strip
  // ledgers on the counter
  for (const x of [cx - 4.6, cx + 2.6, cx + 5.4]) b.add(boxGeo(V(x - 0.3, D0 + CTR_H, z0 + 0.05), V(x + 0.3, D0 + CTR_H + 0.08, z0 + 0.3)), lam("ledger036", () => ({ color: "#2f4a3a" })));
  b.build(g); shadowAll(g);
  return g;
};
/** the forgers' rented room: planks, green walls, a table with papers, an ink pot, a candle and a lamp */
const makeRoom = () => {
  const g = new THREE.Group(), b = new Batch(), [cx, cz] = ROOM;
  room(b, cx, cz, 9, 8, 4.2, wood(), lam("roomWall036", () => ({ color: "#7d8f6a" })));
  b.add(boxGeo(V(cx - 2.2, D0 + 2.0, cz - 4.05), V(cx - 0.6, D0 + 3.4, cz - 3.98)), lam("roomWin036", () => ({ color: "#3e4a5c" })));
  const ty = D0 + 0.85, tz = cz - 1.4;
  b.add(boxGeo(V(cx - 1.3, ty - 0.07, tz - 0.55), V(cx + 1.3, ty, tz + 0.55), 1), lam("table036", () => ({ color: "#8a5a36" })));
  for (const x of [-1.15, 1.15]) for (const z of [-0.45, 0.45]) b.add(boxGeo(V(cx + x - 0.05, D0, tz + z - 0.05), V(cx + x + 0.05, ty - 0.07, tz + z + 0.05)), lam("table036", () => ({ color: "#8a5a36" })));
  for (const [x, z, a] of [[-0.6, 0.05, 0.2], [0.15, -0.1, -0.1], [0.75, 0.15, 0.3], [-0.1, 0.25, 0.05]] as const) {
    const q = boxGeo(V(-0.22, 0, -0.14), V(0.22, 0.012, 0.14)); q.rotateY(a); q.translate(cx + x, ty, tz + z); b.add(q, paper());
  }
  b.add(at(cyl(0.07, 0.06, 0.1, 16), cx + 0.35, ty + 0.05, tz + 0.3), lam("ink036", () => ({ color: "#1e2230" })));
  b.add(at(cyl(0.06, 0.06, 0.04, 16), cx - 1.0, ty + 0.02, tz - 0.3), brass());
  b.add(at(cyl(0.025, 0.025, 0.24, 10), cx - 1.0, ty + 0.16, tz - 0.3), lam("candle036", () => ({ color: "#f3ead2" })));
  b.build(g); shadowAll(g);
  return g;
};
/** the prison cell: stone walls and a row of iron bars in front */
const makeCell = () => {
  const g = new THREE.Group(), b = new Batch(), [cx, cz] = CELL, I = iron();
  room(b, cx, cz, 9, 6, 4.5, cellStone(), cellStone());
  b.add(boxGeo(V(cx - 0.5, D0 + 3.0, cz - 3.05), V(cx + 0.5, D0 + 3.7, cz - 2.98)), lam("cellWin036", () => ({ color: "#2a2d36" })));
  const zb = cz + 2.2;
  for (let x = cx - 4.3; x <= cx + 4.31; x += 0.42) b.add(boxGeo(V(x - 0.04, D0, zb - 0.04), V(x + 0.04, D0 + 4.3, zb + 0.04)), I);
  for (const y of [D0 + 0.4, D0 + 3.9]) b.add(boxGeo(V(cx - 4.5, y, zb - 0.06), V(cx + 4.5, y + 0.1, zb + 0.06)), I);
  b.build(g); shadowAll(g);
  return g;
};
/** the quay at Havana: a stone quay ending at the sea at SEA_X1, bollards, crates and a paddle steamer alongside */
const makeQuay = () => {
  const g = new THREE.Group(), b = new Batch(), Q = quayStone();
  b.add(boxGeo(V(SEA_X1, SEA_Y - 0.5, -40), V(SEA_X1 + 30, D0 + 0.04, 40), 2), Q);
  for (const z of [-12, -2, 8, 18]) b.add(at(cyl(0.25, 0.3, 0.6, 12), SEA_X1 + 0.8, D0 + 0.3, z), iron());
  for (const [x, z] of [[SEA_X1 + 9, -4], [SEA_X1 + 9.9, -4.3], [SEA_X1 + 9.4, -3.4]] as const) b.add(boxGeo(V(x - 0.45, D0, z - 0.45), V(x + 0.45, D0 + 0.9, z + 0.45), 1), wood());
  const hull = lam("steamHull036", () => ({ color: "#2f2b33" })), cab = lam("steamCab036", () => ({ color: "#ece6d6" }));
  const fun = lam("steamFun036", () => ({ color: "#b8463a" })), funTop = lam("steamFunTop036", () => ({ color: "#26232a" }));
  const sx = SEA_X1 - 5.5;
  b.add(boxGeo(V(sx - 3, SEA_Y - 1.0, -14), V(sx + 3, SEA_Y + 2.4, 14), 2), hull);
  b.add(boxGeo(V(sx - 2.2, SEA_Y + 2.4, -6), V(sx + 2.2, SEA_Y + 4.4, 4), 1), cab);
  b.add(at(cyl(0.7, 0.7, 6, 16), sx, SEA_Y + 7.2, 0), fun);
  b.add(at(cyl(0.74, 0.74, 0.6, 16), sx, SEA_Y + 10.0, 0), funTop);
  for (const s of [-1, 1]) b.add(boxGeo(V(sx + s * 3.0 - 0.45, SEA_Y + 0.4, -2.5), V(sx + s * 3.0 + 0.45, SEA_Y + 3.4, 4.5), 1), hull); // paddle boxes
  for (const z of [-9, 10]) b.add(at(cyl(0.14, 0.18, 12, 8), sx, SEA_Y + 8.0, z), lam("mast036", () => ({ color: "#6b4a2e" })));
  b.build(g); shadowAll(g);
  return g;
};

/** the interiors are lit from behind the lens so the counter, the table and the faces are in the light */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 3: { az: 150, el: 50 }, 5: { az: 145, el: 55 }, 7: { az: 150, el: 50 }, 8: { az: 150, el: 50 }, 13: { az: 150, el: 55 } };
type Mats = Record<string, THREE.Material>;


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
  private sea!: THREE.Mesh;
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


    // ---- ground (60 x 60 cells: one huge two-triangle quad lost its texture and fog on single frames in 006) ----
    // grass east of SEA_X1, the sea west of it: the two planes abut, never overlap
    const b = new Batch();
    const grass = lam("grassHD", () => ({ map: grassHD() }));
    const gg = new THREE.PlaneGeometry(1800, 1800, 60, 60);
    gg.rotateX(-Math.PI / 2); gg.translate(SEA_X1 + 900, D0 - 1.5, 0);
    const uv = gg.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 450, uv.getY(i) * 450);
    b.add(gg, grass);
    b.build(R);
    const sg = new THREE.PlaneGeometry(1800, 1800, 60, 60);
    sg.rotateX(-Math.PI / 2); sg.translate(SEA_X1 - 900, SEA_Y, 0);
    const suv = sg.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < suv.count; i++) suv.setXY(i, suv.getX(i) * 300, suv.getY(i) * 300);
    this.sea = new THREE.Mesh(sg, lam("sea036", () => ({ map: rep(water(), 1, 1) }))); this.sea.receiveShadow = true; R.add(this.sea);
    // ---- the interiors and the quay (far apart, always there) ----
    R.add(makeHall(), makeRoom(), makeCell(), makeQuay());
    this.town = buildTown(R, kit, sightLines());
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
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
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
