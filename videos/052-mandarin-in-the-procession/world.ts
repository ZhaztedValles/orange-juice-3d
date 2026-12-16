// The whole place as one three.js scene: sky, the inside of the glass hall (throne dais, rail, crystal fountain,
// elms, choir steps), the palace of glass seen from Hyde Park, the royal palace and its road, the Thames with the
// Chinese junk at its quay (town.ts), clouds, foreground props and the cast. update(id, f, camera) poses everything
// for shot `id` at frame f (pure function).
import * as THREE from "three";
import { Batch, V, lam, Kit, Ray, kitClone, setSightLines, boxGeo, prop } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, grassHD, cloudHD, stoneHD, planksHD, rng } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { buildTown, Town, glassMat, ironWhite, quad2 } from "./town";
import { stage } from "./cast";
import { FPS, D0, SHOTS, camAt, FOREGROUND, ShotDef, HW, HD, WALL_H, DAIS, DAIS_W, DAIS_D, DAIS_Y, FOUNT, RAIL_Z, RAIL_W, CP_X, CP_Z, PROC_Z, railK } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_default", "tree_oak", "tree_fat", "plant_bushLarge", "hedge", "flower_redA", "flower_yellowA", "lantern", "banner-red", "banner-green"];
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

const shadowAll = (o: THREE.Object3D, cast = true) => o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = cast; m.receiveShadow = true; } });
const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r1, r0, h, n);
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { g.translate(x, y, z); return g; };

/** the materials of the hall */
const floorWood = () => lam("floor052", () => ({ map: planksHD() }));
const redCloth = () => lam("redCloth052", () => ({ color: "#a8323a" }));
const gold = () => lam("gold052", () => ({ color: "#c9a24a" }));
const darkWood = () => lam("darkWood052", () => ({ color: "#5a3826" }));
const fountA = () => lam("fountA052", () => ({ color: "#cfe4e6" }));
const fountB = () => lam("fountB052", () => ({ color: "#e8d2dc" }));
const waterMat = () => lam("fountWater052", () => ({ color: "#8fb8c8" }));
const blueCloth = () => lam("blueCloth052", () => ({ color: "#3e5a8e" }));

/** the hall: plank floor, a red carpet along the procession's way, glass walls on white iron, a flat glass roof and the
 * tall arched glass roof of the transept (walls and roofs cast no shadow: the sun comes through the glass), white
 * columns, the throne dais with its canopy, the crystal fountain, the choir steps and the elms that grow inside */
const makeHall = (kit: Kit) => {
  const g = new THREE.Group(), b = new Batch(), G = glassMat(), I = ironWhite();
  b.add(boxGeo(V(-HW, D0 - 0.3, -HD), V(HW, D0 + 0.02, HD), 2), floorWood());
  b.add(boxGeo(V(-HW + 1, D0 + 0.02, PROC_Z - 1.0), V(HW - 1, D0 + 0.035, PROC_Z + 1.0), 2), redCloth());
  // white iron columns: two rows along the transept edges and along the walls
  for (let z = -HD; z <= HD + 0.01; z += 7.2) for (const x of [-13, 13]) b.add(boxGeo(V(x - 0.22, D0, z - 0.22), V(x + 0.22, D0 + WALL_H, z + 0.22)), I);
  for (let x = -HW; x <= HW + 0.01; x += 7.5) for (const z of [-HD + 0.3, HD - 0.3]) b.add(boxGeo(V(x - 0.22, D0, z - 0.22), V(x + 0.22, D0 + WALL_H, z + 0.22)), I);
  // a white gallery girder along the walls and banners on the transept columns
  for (const z of [-HD + 0.6, HD - 0.6]) b.add(boxGeo(V(-HW, D0 + 7.6, z - 0.4), V(HW, D0 + 8.3, z + 0.4)), I);
  for (const x of [-HW + 0.6, HW - 0.6]) b.add(boxGeo(V(x - 0.4, D0 + 7.6, -HD), V(x + 0.4, D0 + 8.3, HD)), I);
  for (let z = -HD + 7.2; z < HD - 1; z += 14.4) for (const x of [-13, 13]) prop(b, kit, z % 2 ? "banner-red" : "banner-green", x + (x < 0 ? 0.5 : -0.5), D0 + 4.5, z, 4.0, x < 0 ? Math.PI / 2 : -Math.PI / 2);
  // the dais: a stepped platform in red cloth with gold edging, the throne and its canopy
  const [dx, dz] = DAIS;
  b.add(boxGeo(V(dx - DAIS_W - 0.6, D0, dz - DAIS_D - 0.6), V(dx + DAIS_W + 0.6, D0 + 0.3, dz + DAIS_D + 0.6), 1), redCloth());
  b.add(boxGeo(V(dx - DAIS_W, D0 + 0.3, dz - DAIS_D), V(dx + DAIS_W, DAIS_Y, dz + DAIS_D), 1), redCloth());
  b.add(boxGeo(V(dx - DAIS_W - 0.02, DAIS_Y - 0.08, dz + DAIS_D - 0.02), V(dx + DAIS_W + 0.02, DAIS_Y, dz + DAIS_D + 0.04)), gold());
  b.add(boxGeo(V(dx - 0.6, DAIS_Y, dz - 1.9), V(dx + 0.6, DAIS_Y + 0.55, dz - 1.2)), gold());
  b.add(boxGeo(V(dx - 0.6, DAIS_Y + 0.55, dz - 1.95), V(dx + 0.6, DAIS_Y + 2.0, dz - 1.75)), gold());
  b.add(boxGeo(V(dx - 0.45, DAIS_Y + 0.6, dz - 1.75), V(dx + 0.45, DAIS_Y + 1.8, dz - 1.7)), redCloth());
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(dx + sx * 2.2 - 0.09, DAIS_Y, dz + sz * 1.0 - 1.2 - 0.09), V(dx + sx * 2.2 + 0.09, DAIS_Y + 4.0, dz + sz * 1.0 - 1.2 + 0.09)), gold());
  b.add(boxGeo(V(dx - 2.5, DAIS_Y + 4.0, dz - 2.6), V(dx + 2.5, DAIS_Y + 4.5, dz + 0.2)), redCloth());
  b.add(boxGeo(V(dx - 2.55, DAIS_Y + 3.9, dz + 0.15), V(dx + 2.55, DAIS_Y + 4.05, dz + 0.25)), gold());
  // the crystal fountain: a wide basin and four tiers of glass bowls on a column, pale aqua and rose
  const [fx, fz] = FOUNT;
  b.add(at(cyl(2.5, 2.5, 0.6, 40), fx, D0 + 0.3, fz), fountA());
  const w = new THREE.CircleGeometry(2.3, 40); w.rotateX(-Math.PI / 2); w.translate(fx, D0 + 0.55, fz); b.add(w, waterMat());
  const tiers: [number, number, number][] = [[2.3, 1.5, 0], [4.0, 1.0, 1], [5.4, 0.62, 0], [6.5, 0.36, 1]];
  let y0 = D0 + 0.5;
  for (const [yr, r, k] of tiers) {
    const y = D0 + yr;
    b.add(at(cyl(0.22, 0.18, y - y0, 16), fx, (y + y0) / 2, fz), fountA());
    b.add(at(cyl(0.2, r, 0.4, 32), fx, y + 0.2, fz), k ? fountB() : fountA());
    y0 = y + 0.4;
  }
  b.add(at(new THREE.ConeGeometry(0.16, 1.2, 12), fx, y0 + 0.6, fz), fountB());
  // the choir steps behind the dais, at the left
  for (let k = 0; k < 3; k++) b.add(boxGeo(V(-9.6, D0, -13.5 - k), V(-5.0, D0 + 0.4 * (k + 1), -12.5 - k), 1), darkWood());
  // the side rails of the barrier around the dais (the front rail is its own group, knocked aside in shot 3)
  for (const sx of [-1, 1]) {
    for (let z = RAIL_Z; z >= dz - 2; z -= 1.6) b.add(boxGeo(V(sx * RAIL_W - 0.06, D0, z - 0.06), V(sx * RAIL_W + 0.06, D0 + 1.05, z + 0.06)), gold());
    b.add(boxGeo(V(sx * RAIL_W - 0.05, D0 + 0.95, dz - 2), V(sx * RAIL_W + 0.05, D0 + 1.05, RAIL_Z)), blueCloth());
  }
  // the elms of Hyde Park that grow inside the hall
  for (const [x, z, h] of [[-20, -14, 17], [20, -15, 17], [-22, 10, 16], [22, 12, 16], [-17, -20, 15], [18, 18, 15]] as const) prop(b, kit, "tree_oak", x, D0, z, h, x * 0.3);
  for (const [x, z] of [[-9, 6], [9, 6], [-9.5, -7], [9.5, -7]] as const) {
    b.add(at(cyl(0.5, 0.65, 0.8, 16), x, D0 + 0.4, z), lam("pot052", () => ({ color: "#b0603e" })));
    prop(b, kit, "plant_bushLarge", x, D0 + 0.8, z, 1.6, x);
  }
  b.build(g); shadowAll(g);
  // glass walls and roofs: no shadows
  const gb = new Batch(), gg = new THREE.Group();
  gb.add(boxGeo(V(-HW, D0, -HD - 0.1), V(HW, D0 + WALL_H, -HD), 1.2), G);
  gb.add(boxGeo(V(-HW, D0, HD), V(HW, D0 + WALL_H, HD + 0.1), 1.2), G);
  for (const s of [-1, 1]) gb.add(boxGeo(V(s * HW - (s > 0 ? 0 : 0.1), D0, -HD), V(s * HW + (s > 0 ? 0.1 : 0), D0 + WALL_H, HD), 1.2), G);
  for (const [x0, x1] of [[-HW, -13], [13, HW]] as const) gb.add(boxGeo(V(x0, D0 + WALL_H, -HD), V(x1, D0 + WALL_H + 0.1, HD), 1.2), G);
  const arch = new THREE.CylinderGeometry(13, 13, 2 * HD, 40, 1, true, -Math.PI / 2, Math.PI);
  arch.rotateX(-Math.PI / 2); arch.scale(1, 0.7, 1); arch.translate(0, D0 + WALL_H, 0);
  const ai = arch.clone(); ai.scale(-1, 1, 1);
  gb.add(arch, G); gb.add(ai, G);
  for (let z = -HD; z <= HD + 0.01; z += 7.2) { const rib = new THREE.TorusGeometry(13, 0.2, 6, 40, Math.PI); rib.scale(1, 0.7, 1); rib.translate(0, D0 + WALL_H, z); gb.add(rib, I); }
  gb.build(gg); shadowAll(gg, false);
  g.add(gg);
  return g;
};
/** the front rail of the barrier: posts and a blue rope rail, pivoting on its foot line (knocked aside in shot 3) */
const makeRail = () => {
  const g = new THREE.Group(), b = new Batch();
  for (let x = -RAIL_W; x <= RAIL_W + 0.01; x += 1.5) b.add(boxGeo(V(x - 0.06, 0, -0.06), V(x + 0.06, 1.05, 0.06)), gold());
  b.add(boxGeo(V(-RAIL_W, 0.95, -0.05), V(RAIL_W, 1.05, 0.05)), blueCloth());
  b.add(boxGeo(V(-RAIL_W, 0.45, -0.04), V(RAIL_W, 0.52, 0.04)), blueCloth());
  b.build(g); shadowAll(g);
  g.position.set(DAIS[0], D0, RAIL_Z);
  return g;
};
/** the palace of glass in Hyde Park: a long glass nave on white iron, a tall arched transept in the middle, three tiers */
const makePalace = (kit: Kit) => {
  const g = new THREE.Group(), b = new Batch(), G = glassMat(), I = ironWhite(), x0 = CP_X - 70, x1 = CP_X + 70, z1 = CP_Z, z0 = CP_Z - 30;
  b.add(boxGeo(V(CP_X - 120, D0 - 1.5, CP_Z - 60), V(CP_X + 120, D0 + 0.02, CP_Z + 4.2), 3), lam("park052", () => ({ map: grassHD() })));
  const tiers: [number, number, number][] = [[0, 8, 0], [4, 15, 0], [8, 21, 0]];
  for (const [inset, h] of tiers) {
    b.add(boxGeo(V(x0 + inset, D0, z0 + inset), V(x1 - inset, D0 + h, z1 - inset), 1.2), G);
    for (let x = x0 + inset; x <= x1 - inset + 0.01; x += 7) b.add(boxGeo(V(x - 0.18, D0, z1 - inset - 0.1), V(x + 0.18, D0 + h, z1 - inset + 0.18)), I);
    b.add(boxGeo(V(x0 + inset - 0.2, D0 + h - 0.3, z0 + inset - 0.2), V(x1 - inset + 0.2, D0 + h + 0.25, z1 - inset + 0.2)), I);
  }
  const tw = 22, th = 26;
  b.add(boxGeo(V(CP_X - tw / 2, D0, z0 - 4), V(CP_X + tw / 2, D0 + th, z1 + 4), 1.2), G);
  for (let x = CP_X - tw / 2; x <= CP_X + tw / 2 + 0.01; x += tw / 6) b.add(boxGeo(V(x - 0.2, D0, z1 + 3.9), V(x + 0.2, D0 + th, z1 + 4.2)), I);
  const arch = new THREE.CylinderGeometry(tw / 2, tw / 2, z1 - z0 + 8, 40, 1, false, -Math.PI / 2, Math.PI);
  arch.rotateX(-Math.PI / 2); arch.translate(CP_X, D0 + th, (z0 + z1) / 2);
  b.add(arch, G);
  const rib = new THREE.TorusGeometry(tw / 2 + 0.05, 0.25, 8, 40, Math.PI); rib.translate(CP_X, D0 + th, z1 + 4.05); b.add(rib, I);
  b.add(boxGeo(V(CP_X - 120, D0 - 1.5, z1 + 4.2), V(CP_X + 120, D0 + 0.02, z1 + 70), 3), lam("court052", () => ({ map: stoneHD("court052", ["#d3c4a4", "#cbbb98", "#d8caac", "#c4b490"], "#ad9c7a") })));
  const r = rng(521);
  for (let i = 0; i < 30; i++) {
    const side = i % 2 ? 1 : -1, x = CP_X + side * (78 + r() * 40), z = CP_Z - 40 + r() * 90;
    prop(b, kit, ["tree_oak", "tree_default", "tree_fat"][i % 3], x, D0, z, 12 + r() * 5, r() * 6);
  }
  for (let i = 0; i < 12; i++) prop(b, kit, "tree_oak", CP_X - 80 + i * 14 + r() * 4, D0, CP_Z - 48 - r() * 10, 13 + r() * 4, r() * 6);
  b.build(g); shadowAll(g);
  return g;
};
void quad2;

/** the interiors are lit from behind the lens so the tank, the table and the faces are in the light */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 1: { az: 150, el: 55 }, 3: { az: 150, el: 55 }, 4: { az: 150, el: 55 }, 5: { az: 150, el: 55 }, 7: { az: 150, el: 55 }, 8: { az: 150, el: 55 }, 9: { az: 150, el: 55 }, 10: { az: 150, el: 55 }, 11: { az: 150, el: 60 }, 13: { az: 150, el: 55 } };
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
  private rail!: THREE.Group;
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
    const rays = sightLines();
    setSightLines(rays);
    R.add(makeHall(kit), makePalace(kit));
    this.rail = makeRail(); R.add(this.rail);
    this.town = buildTown(R, kit, rays);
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
    const rk = railK(id, t);
    this.rail.rotation.set(-1.35 * rk, 0, 0.08 * rk); this.rail.position.set(DAIS[0] + 0.6 * rk, D0, RAIL_Z - 0.4 * rk);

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
