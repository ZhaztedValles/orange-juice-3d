// The whole place as one three.js scene: sky, the Chatsworth estate (town.ts), the inside of the lily house, the
// boardroom, the Crystal Palace, clouds, foreground props and the cast. update(id, f,
// camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { Batch, V, lam, Kit, Ray, kitClone, setSightLines, boxGeo, prop } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, grassHD, cloudHD, stoneHD, planksHD, water, rep, rng } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { buildTown, Town, glassMat, ironWhite } from "./town";
import { stage } from "./cast";
import { FPS, D0, SHOTS, camAt, FOREGROUND, ShotDef, LILY, PC, PR, WY, RIM_Y, PADS, UL, UL_Y, UL_R, ROOM, CP_X, CP_Z, padK, padDip } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_default", "tree_cone", "tree_oak", "tree_fat", "tree-high-round", "plant_bushLarge", "hedge", "flower_redA", "flower_yellowA", "flower_purpleA", "lantern"];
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

/** the materials of the interiors */
const floorStone = () => lam("floor037", () => ({ map: stoneHD("floor037", ["#cfc2a8", "#c6b89c", "#d6caae", "#bfb094"], "#9f9078") }));
const tankStone = () => lam("tank037", () => ({ map: stoneHD("tank037", ["#bdb3a0", "#b4aa96", "#c5bba8", "#aca08b"], "#8d8270") }));
const wood = () => lam("planks037", () => ({ map: planksHD() }));
const paper = () => lam("paper037", () => ({ color: "#f2ead6" }));
const brass = () => lam("brass037", () => ({ color: "#c49a48" }));
/** the top of a giant leaf: bright green with a pale radiating vein pattern and a slit to the middle */
const padTex = () => ctex("padTop037", 256, 256, (g) => {
  g.fillStyle = "#6aa83e"; g.fillRect(0, 0, 256, 256);
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,200,0.18)"); gr.addColorStop(1, "rgba(30,60,20,0.15)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(210,235,150,0.55)"; g.lineWidth = 2;
  for (let k = 0; k < 22; k++) { const a = (k / 22) * Math.PI * 2; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 126 * Math.cos(a), 128 + 126 * Math.sin(a)); g.stroke(); }
  for (const rr of [44, 76, 104]) { g.beginPath(); g.arc(128, 128, rr, 0, 7); g.stroke(); }
});
const padTop = () => lam("padTop037", () => ({ map: padTex() }));
const padRim = () => lam("padRim037", () => ({ color: "#9a3a4a" }));
const underMat = () => lam("padUnder037", () => ({ color: "#8e3a4c" }));
const ribMat = () => lam("padRib037", () => ({ color: "#c76a6e" }));

/** three walls and a floor around (cx, cz): back wall at cz - d/2, side walls at cx +- w/2, open toward +z */
const room = (b: Batch, cx: number, cz: number, w: number, d: number, h: number, floor: THREE.Material, wall: THREE.Material) => {
  b.add(boxGeo(V(cx - w / 2, D0 - 0.3, cz - d / 2), V(cx + w / 2, D0 + 0.03, cz + d / 2), 2), floor);
  b.add(boxGeo(V(cx - w / 2, D0, cz - d / 2 - 0.4), V(cx + w / 2, D0 + h, cz - d / 2), 2), wall);
  for (const s of [-1, 1]) b.add(boxGeo(V(cx + s * w / 2 - (s > 0 ? 0 : 0.4), D0, cz - d / 2 - 0.4), V(cx + s * w / 2 + (s > 0 ? 0.4 : 0), D0 + h, cz + d / 2), 2), wall);
};
/** the inside of the lily house: stone floor, glass walls on white posts, the round warm tank with its water, potted
 * palms along the walls and the giant leaf turned over on its stand */
const makeLily = (kit: Kit) => {
  const g = new THREE.Group(), b = new Batch(), [cx, cz] = LILY, G = glassMat(), I = ironWhite();
  room(b, cx, cz, 24, 18, 7, floorStone(), G);
  for (let x = cx - 12; x <= cx + 12.01; x += 3) b.add(boxGeo(V(x - 0.12, D0, cz - 9.05), V(x + 0.12, D0 + 7, cz - 8.85)), I);
  for (let z = cz - 9; z <= cz + 9.01; z += 3) for (const s of [-1, 1]) b.add(boxGeo(V(cx + s * 11.85 - 0.12, D0, z - 0.12), V(cx + s * 11.85 + 0.12, D0 + 7, z + 0.12)), I);
  b.add(boxGeo(V(cx - 12, D0 + 6.8, cz - 9.1), V(cx + 12, D0 + 7.1, cz - 8.8)), I);
  // the tank: a stone ring wall, a flat rim ring on top and the water inside
  const [px, pz] = PC;
  const wall = new THREE.CylinderGeometry(PR + 0.35, PR + 0.35, RIM_Y - D0, 64, 1, true); wall.translate(px, D0 + (RIM_Y - D0) / 2, pz); b.add(wall, tankStone());
  const rim = new THREE.RingGeometry(PR, PR + 0.36, 64, 1); rim.rotateX(-Math.PI / 2); rim.translate(px, RIM_Y, pz); b.add(rim, tankStone());
  const inner = new THREE.CylinderGeometry(PR, PR, RIM_Y - WY, 64, 1, true); inner.scale(-1, 1, 1); inner.translate(px, WY + (RIM_Y - WY) / 2, pz); b.add(inner, tankStone());
  const wat = new THREE.CircleGeometry(PR, 64); wat.rotateX(-Math.PI / 2); wat.translate(px, WY, pz);
  b.add(wat, lam("tankWater037", () => ({ map: rep(water(), 2, 2) })));
  // potted palms and bushes along the walls
  for (const [x, z, k] of [[-9.5, -6.5, 0], [9.6, -6.8, 1], [-10, 3.5, 2], [-6.5, -7.6, 1], [6.0, -7.8, 2]] as const) {
    b.add(at(cyl(0.45, 0.6, 0.8, 16), cx + x, D0 + 0.4, cz + z), lam("pot037", () => ({ color: "#b0603e" })));
    prop(b, kit, ["tree_fat", "plant_bushLarge", "tree-high-round"][k], cx + x, D0 + 0.8, cz + z, [3.6, 1.6, 4.2][k], k);
  }
  // the turned-over leaf on its stand: crimson underside, thick ribs from the middle, thinner ribs across
  const [ux, uz] = UL, R0 = UL_R;
  b.add(boxGeo(V(ux - 0.05, D0, uz - 0.35), V(ux + 0.05, UL_Y, uz - 0.25)), wood());
  b.add(boxGeo(V(ux - 0.4, D0, uz - 0.6), V(ux + 0.4, D0 + 0.08, uz)), wood());
  const disc = new THREE.CylinderGeometry(R0, R0, 0.05, 64); disc.rotateX(Math.PI / 2); disc.translate(ux, UL_Y, uz - 0.2); b.add(disc, underMat());
  const NR = 18;
  for (let k = 0; k < NR; k++) {
    const a = (k / NR) * Math.PI * 2, rib = new THREE.BoxGeometry(R0 - 0.08, 0.055, 0.09);
    rib.translate((R0 - 0.08) / 2 + 0.06, 0, 0); rib.rotateZ(a); rib.translate(ux, UL_Y, uz - 0.13); b.add(rib, ribMat());
  }
  for (const rr of [0.32, 0.52, 0.72]) for (let k = 0; k < NR; k++) {
    const a = ((k + 0.5) / NR) * Math.PI * 2, len = 2 * rr * Math.sin(Math.PI / NR) - 0.05, cr = new THREE.BoxGeometry(0.03, len, 0.05);
    cr.translate(rr * Math.cos(Math.PI / NR), 0, 0); cr.rotateZ(a); cr.translate(ux, UL_Y, uz - 0.15); b.add(cr, ribMat());
  }
  const hub = new THREE.CylinderGeometry(0.09, 0.09, 0.12, 20); hub.rotateX(Math.PI / 2); hub.translate(ux, UL_Y, uz - 0.12); b.add(hub, ribMat());
  b.build(g); shadowAll(g);
  return g;
};
/** one giant leaf: a flat disc with the painted top and a low upturned crimson rim (unit radius, scaled per frame) */
const makePad = () => {
  const g = new THREE.Group();
  const top = new THREE.CylinderGeometry(1, 1, 0.03, 48); top.translate(0, 0.045, 0);
  const rim = new THREE.CylinderGeometry(1.06, 1.0, 0.16, 48, 1, true); rim.translate(0, 0.03, 0);
  const rimIn = rim.clone(); rimIn.scale(-0.999, 1, -0.999);
  const m1 = new THREE.Mesh(top, padTop()), m2 = new THREE.Mesh(rim, padRim()), m3 = new THREE.Mesh(rimIn, padRim());
  for (const m of [m1, m2, m3]) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
  return g;
};
/** the railway boardroom: planks, panelled walls, the long table with papers and an ink stand */
const makeRoom = () => {
  const g = new THREE.Group(), b = new Batch(), [cx, cz] = ROOM;
  room(b, cx, cz, 10, 8, 4.4, wood(), lam("roomWall037", () => ({ color: "#8a6a52" })));
  b.add(boxGeo(V(cx - 5, D0, cz - 3.98), V(cx + 5, D0 + 1.1, cz - 3.9)), lam("panel037", () => ({ color: "#6a4a36" })));
  b.add(boxGeo(V(cx + 0.8, D0 + 2.0, cz - 4.05), V(cx + 2.4, D0 + 3.5, cz - 3.98)), lam("roomWin037", () => ({ color: "#4e5e74" })));
  const ty = D0 + 0.85, tz = cz - 1.4, T = lam("table037", () => ({ color: "#6e4228" }));
  b.add(boxGeo(V(cx - 2.0, ty - 0.07, tz - 0.6), V(cx + 2.0, ty, tz + 0.6), 1), T);
  for (const x of [-1.85, 1.85]) for (const z of [-0.5, 0.5]) b.add(boxGeo(V(cx + x - 0.05, D0, tz + z - 0.05), V(cx + x + 0.05, ty - 0.07, tz + z + 0.05)), T);
  for (const [x, z, a] of [[-1.3, 0.1, 0.2], [1.2, -0.1, -0.1], [0.9, 0.25, 0.3], [-0.7, -0.3, 0.05]] as const) {
    const q = boxGeo(V(-0.22, 0, -0.14), V(0.22, 0.012, 0.14)); q.rotateY(a); q.translate(cx + x, ty, tz + z); b.add(q, paper());
  }
  b.add(at(cyl(0.07, 0.06, 0.1, 16), cx + 1.5, ty + 0.05, tz + 0.3), lam("ink037", () => ({ color: "#1e2230" })));
  b.add(at(cyl(0.06, 0.06, 0.04, 16), cx - 1.6, ty + 0.02, tz - 0.3), brass());
  b.build(g); shadowAll(g);
  return g;
};
/** the Crystal Palace in Hyde Park: a long glass nave on white iron, a tall arched transept in the middle, three tiers */
const makePalace = (kit: Kit) => {
  const g = new THREE.Group(), b = new Batch(), G = glassMat(), I = ironWhite(), x0 = CP_X - 70, x1 = CP_X + 70, z1 = CP_Z, z0 = CP_Z - 30;
  b.add(boxGeo(V(CP_X - 120, D0 - 1.5, CP_Z - 60), V(CP_X + 120, D0 + 0.02, CP_Z + 70), 3), lam("park037", () => ({ map: grassHD() })));
  // three tiers stepping back, each a glass box with white posts
  const tiers: [number, number, number][] = [[0, 8, 0], [4, 15, 0], [8, 21, 0]];
  for (const [inset, h] of tiers) {
    b.add(boxGeo(V(x0 + inset, D0, z0 + inset), V(x1 - inset, D0 + h, z1 - inset), 1.2), G);
    for (let x = x0 + inset; x <= x1 - inset + 0.01; x += 7) b.add(boxGeo(V(x - 0.18, D0, z1 - inset - 0.1), V(x + 0.18, D0 + h, z1 - inset + 0.18)), I);
    b.add(boxGeo(V(x0 + inset - 0.2, D0 + h - 0.3, z0 + inset - 0.2), V(x1 - inset + 0.2, D0 + h + 0.25, z1 - inset + 0.2)), I);
  }
  // the transept: a tall glass block with a half-round glass roof running front to back
  const tw = 22, th = 26;
  b.add(boxGeo(V(CP_X - tw / 2, D0, z0 - 4), V(CP_X + tw / 2, D0 + th, z1 + 4), 1.2), G);
  for (let x = CP_X - tw / 2; x <= CP_X + tw / 2 + 0.01; x += tw / 6) b.add(boxGeo(V(x - 0.2, D0, z1 + 3.9), V(x + 0.2, D0 + th, z1 + 4.2)), I);
  const arch = new THREE.CylinderGeometry(tw / 2, tw / 2, z1 - z0 + 8, 40, 1, false, -Math.PI / 2, Math.PI);
  arch.rotateX(-Math.PI / 2); arch.translate(CP_X, D0 + th, (z0 + z1) / 2);
  b.add(arch, G);
  const rib = new THREE.TorusGeometry(tw / 2 + 0.05, 0.25, 8, 40, Math.PI); rib.translate(CP_X, D0 + th, z1 + 4.05); b.add(rib, I);
  // a gravel forecourt in front of the doors; trees of the park around it
  b.add(boxGeo(V(CP_X - 60, D0 + 0.02, z1 + 4.2), V(CP_X + 60, D0 + 0.05, z1 + 70), 3), lam("court037", () => ({ map: stoneHD("court037", ["#d3c4a4", "#cbbb98", "#d8caac", "#c4b490"], "#ad9c7a") })));
  const r = rng(371);
  for (let i = 0; i < 30; i++) {
    const side = i % 2 ? 1 : -1, x = CP_X + side * (78 + r() * 40), z = CP_Z - 40 + r() * 90;
    prop(b, kit, ["tree_oak", "tree_default", "tree_fat"][i % 3], x, D0, z, 12 + r() * 5, r() * 6);
  }
  for (let i = 0; i < 12; i++) prop(b, kit, "tree_oak", CP_X - 80 + i * 14 + r() * 4, D0, CP_Z - 48 - r() * 10, 13 + r() * 4, r() * 6);
  b.build(g); shadowAll(g);
  return g;
};

/** the interiors are lit from behind the lens so the tank, the table and the faces are in the light */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 1: { az: 150, el: 50 }, 3: { az: 150, el: 52 }, 4: { az: 150, el: 55 }, 5: { az: 150, el: 50 }, 6: { az: 150, el: 50 }, 7: { az: 150, el: 50 }, 10: { az: 145, el: 55 }, 13: { az: 160, el: 30 } };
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
  private pads: THREE.Group[] = [];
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
    const b = new Batch();
    const grass = lam("grassHD", () => ({ map: grassHD() }));
    const gg = new THREE.PlaneGeometry(1800, 1800, 60, 60);
    gg.rotateX(-Math.PI / 2); gg.translate(0, D0 - 1.5, 0);
    const uv = gg.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 450, uv.getY(i) * 450);
    b.add(gg, grass);
    b.build(R);
    // ---- the interiors and the palace (far apart, always there); the giant leaves are posed per frame ----
    R.add(makeLily(kit), makeRoom(), makePalace(kit));
    for (let i = 0; i < PADS.length; i++) { const p = makePad(); this.pads.push(p); R.add(p); }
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
    const pk = padK(id, t);
    this.pads.forEach((p, i) => {
      const [dx, dz, r0] = PADS[i], rr = r0 * pk * (0.97 + 0.03 * Math.sin(i * 1.7));
      p.position.set(PC[0] + dx * (0.35 + 0.65 * pk), WY + 0.004 + (i === 0 ? padDip(id, t) : 0), PC[1] + dz * (0.35 + 0.65 * pk));
      p.scale.set(rr, 0.6 + 0.4 * pk, rr);
    });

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
