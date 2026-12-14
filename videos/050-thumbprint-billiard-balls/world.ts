// The whole place as one three.js scene: sky, Denmark Hill (town.ts), the billiard room, the fingerprint office, the
// courtroom, Collins's camera on its tripod, clouds, foreground props and the cast. update(id, f, camera) poses
// everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { Batch, V, lam, Kit, Ray, kitClone, setSightLines, boxGeo } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, grassHD, cloudHD, stoneHD, planksHD } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { buildTown, Town } from "./town";
import { stage } from "./cast";
import { FPS, D0, SHOTS, camAt, FOREGROUND, ShotDef, ROOM, OFFICE, COURT, TABLE, TW, TD, DESK, JURY_X, DOCK, CAMERA_AT } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_default", "tree_cone", "lantern"];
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
const wood = () => lam("planks050", () => ({ map: planksHD() }));
const mahogany = () => lam("mahog050", () => ({ color: "#6e3a26" }));
const oak = () => lam("oak050", () => ({ color: "#9a6a3e" }));
const baize = () => lam("baize050", () => ({ color: "#2f7a4a" }));
const brass = () => lam("brass050", () => ({ color: "#c49a48" }));
const paper = () => lam("paper050", () => ({ color: "#f2ead6" }));
const panel = () => lam("panel050", () => ({ color: "#8a5a36" }));
const courtWall = () => lam("courtWall050", () => ({ map: stoneHD("courtWall050", ["#d9c9a6", "#d2c19c", "#ddcfae", "#cbb994"], "#b09d78") }));

/** three walls and a floor around (cx, cz): back wall at cz - d/2, side walls at cx +- w/2, open toward +z */
const room = (b: Batch, cx: number, cz: number, w: number, d: number, h: number, floor: THREE.Material, wall: THREE.Material) => {
  b.add(boxGeo(V(cx - w / 2, D0 - 0.3, cz - d / 2), V(cx + w / 2, D0 + 0.03, cz + d / 2), 2), floor);
  b.add(boxGeo(V(cx - w / 2, D0, cz - d / 2 - 0.4), V(cx + w / 2, D0 + h, cz - d / 2), 2), wall);
  for (const s of [-1, 1]) b.add(boxGeo(V(cx + s * w / 2 - (s > 0 ? 0 : 0.4), D0, cz - d / 2 - 0.4), V(cx + s * w / 2 + (s > 0 ? 0.4 : 0), D0 + h, cz + d / 2), 2), wall);
};
/** a four-legged table: top centre (x, z), half sizes, top height */
const table = (b: Batch, x: number, z: number, hw: number, hd: number, ty: number, top: THREE.Material, legs: THREE.Material) => {
  b.add(boxGeo(V(x - hw, ty - 0.08, z - hd), V(x + hw, ty, z + hd), 1), top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(x + sx * (hw - 0.1) - 0.06, D0, z + sz * (hd - 0.1) - 0.06), V(x + sx * (hw - 0.1) + 0.06, ty - 0.08, z + sz * (hd - 0.1) + 0.06)), legs);
};
/** the billiard room: planks, deep red walls with a dado, the table with its green cloth, cushions and pockets, a cue
 *  rack, a window in the back wall and the three balls on the cloth */
const makeRoom = () => {
  const g = new THREE.Group(), b = new Batch(), [cx, cz] = ROOM, [tx, ty, tz] = TABLE;
  room(b, cx, cz, 10, 8, 4.4, wood(), lam("roomWall050", () => ({ color: "#8e4a42" })));
  b.add(boxGeo(V(cx - 5, D0, cz - 4.02), V(cx + 5, D0 + 1.1, cz - 3.95)), panel());
  b.add(boxGeo(V(cx - 2.4, D0 + 1.6, cz - 4.04), V(cx - 1.0, D0 + 3.5, cz - 3.96)), lam("roomWin050", () => ({ color: "#2a3048" })));
  b.add(boxGeo(V(cx - 2.5, D0 + 1.5, cz - 4.0), V(cx - 0.9, D0 + 1.6, cz - 3.82)), lam("trimIn050", () => ({ color: "#f4f0e6" })));
  // the table: a heavy body, six legs, the cloth, the cushions and six pockets
  b.add(boxGeo(V(tx - TW - 0.12, ty - 0.32, tz - TD - 0.12), V(tx + TW + 0.12, ty - 0.06, tz + TD + 0.12), 1), mahogany());
  for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(tx + sx * (TW - 0.1) - 0.09, D0, tz + sz * (TD - 0.08) - 0.09), V(tx + sx * (TW - 0.1) + 0.09, ty - 0.32, tz + sz * (TD - 0.08) + 0.09)), mahogany());
  b.add(boxGeo(V(tx - TW, ty - 0.06, tz - TD), V(tx + TW, ty, tz + TD), 1), baize());
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(tx - TW - 0.12, ty - 0.06, tz + s * TD - (s > 0 ? 0 : 0.12)), V(tx + TW + 0.12, ty + 0.06, tz + s * TD + (s > 0 ? 0.12 : 0))), mahogany());
    b.add(boxGeo(V(tx + s * TW - (s > 0 ? 0 : 0.12), ty - 0.06, tz - TD), V(tx + s * TW + (s > 0 ? 0.12 : 0), ty + 0.06, tz + TD)), mahogany());
  }
  for (const px of [-TW, 0, TW]) for (const s of [-1, 1]) b.add(at(cyl(0.07, 0.07, 0.02, 14), tx + px, ty + 0.002, tz + s * (TD - 0.05)), lam("pocket050", () => ({ color: "#1a1418" })));
  // the cue rack on the back wall with three cues
  b.add(boxGeo(V(cx + 1.6, D0 + 0.6, cz - 3.95), V(cx + 3.0, D0 + 0.7, cz - 3.8)), mahogany());
  for (let k = 0; k < 3; k++) b.add(at(cyl(0.025, 0.015, 1.5, 8), cx + 1.9 + k * 0.4, D0 + 1.45, cz - 3.86), oak());
  // a lamp hood over the table
  b.add(boxGeo(V(tx - 0.9, D0 + 2.3, tz - 0.25), V(tx + 0.9, D0 + 2.45, tz + 0.25)), lam("hood050", () => ({ color: "#3a5a4a" })));
  for (const s of [-1, 1]) b.add(boxGeo(V(tx + s * 0.7 - 0.015, D0 + 2.45, tz - 0.015), V(tx + s * 0.7 + 0.015, D0 + 4.4, tz + 0.015)), brass());
  // the three balls (two white, one red)
  const ball = (x: number, z: number, col: string, k: string) => { const s = new THREE.SphereGeometry(0.052, 18, 12); s.translate(tx + x, ty + 0.052, tz + z); b.add(s, lam("ball050" + k, () => ({ color: col }))); };
  ball(-0.35, 0.05, "#f6f1e2", "w"); ball(-0.12, -0.18, "#f6f1e2", "w"); ball(0.28, 0.12, "#c8302a", "r");
  b.build(g); shadowAll(g);
  return g;
};
/** the fingerprint office: planks, pale green walls, a wall of oak card cabinets (rows of small drawers with brass
 *  pulls), the desk with card trays and an ink slab, a second desk, a window */
const makeOffice = () => {
  const g = new THREE.Group(), b = new Batch(), [cx, cz] = OFFICE, [dx, dy, dz] = DESK;
  room(b, cx, cz, 10, 8, 4.4, wood(), lam("offWall050", () => ({ color: "#a9b894" })));
  b.add(boxGeo(V(cx + 1.8, D0 + 1.8, cz - 4.04), V(cx + 3.4, D0 + 3.6, cz - 3.96)), lam("offWin050", () => ({ color: "#4a5a74" })));
  // the cabinets: two banks along the back wall, five drawers high, eight across
  for (const x0 of [cx - 4.6, cx - 1.6]) {
    b.add(boxGeo(V(x0, D0, cz - 3.95), V(x0 + 2.6, D0 + 2.2, cz - 3.35), 1), oak());
    for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) {
      const x = x0 + 0.12 + i * 0.4, y = D0 + 0.12 + j * 0.3;
      b.add(boxGeo(V(x, y, cz - 3.35), V(x + 0.34, y + 0.25, cz - 3.31)), lam("drawer050", () => ({ color: "#b98a52" })));
      b.add(boxGeo(V(x + 0.13, y + 0.1, cz - 3.31), V(x + 0.21, y + 0.14, cz - 3.28)), brass());
    }
  }
  // the desk, card trays, the ink slab and a stack of cards
  table(b, dx, dz, 1.1, 0.5, dy, lam("deskTop050", () => ({ color: "#5e3a24" })), mahogany());
  for (const x of [-0.75, -0.35]) b.add(boxGeo(V(dx + x - 0.15, dy, dz - 0.3), V(dx + x + 0.15, dy + 0.1, dz)), oak());
  b.add(boxGeo(V(dx + 0.3, dy, dz - 0.05), V(dx + 0.7, dy + 0.03, dz + 0.25)), lam("slab050", () => ({ color: "#2a2a30" })));
  for (const [x, z, a] of [[-0.1, 0.25, 0.2], [0.85, -0.25, -0.15], [-0.6, 0.3, 0.05]] as const) { const q = boxGeo(V(-0.12, 0, -0.08), V(0.12, 0.01, 0.08)); q.rotateY(a); q.translate(dx + x, dy, dz + z); b.add(q, paper()); }
  // a second desk to the side
  table(b, cx + 3.2, cz - 1.8, 0.7, 0.45, dy, lam("deskTop050", () => ({ color: "#5e3a24" })), mahogany());
  b.build(g); shadowAll(g);
  return g;
};
/** the courtroom: panelled stone walls, the jury box (two raised benches behind a panel) on the west side, the dock
 *  (a railed box) in the middle, counsel's table, the judge's bench at the back */
const makeCourt = () => {
  const g = new THREE.Group(), b = new Batch(), [cx, cz] = COURT, P = panel();
  room(b, cx, cz, 14, 10, 6, wood(), courtWall());
  b.add(boxGeo(V(cx - 7, D0, cz - 5.02), V(cx + 7, D0 + 1.4, cz - 4.95)), P);
  // the judge's bench at the back with its canopy
  b.add(boxGeo(V(cx - 2.2, D0, cz - 4.95), V(cx + 2.2, D0 + 1.9, cz - 3.9), 1), mahogany());
  b.add(boxGeo(V(cx - 1.4, D0 + 2.2, cz - 5.0), V(cx + 1.4, D0 + 4.6, cz - 4.9)), lam("crimson050", () => ({ color: "#8a2a2e" })));
  // the jury box: a front panel and two raised rows along x = JURY_X, facing +x
  const jx = JURY_X;
  b.add(boxGeo(V(jx - 1.9, D0, cz - 3.2), V(jx - 0.3, D0 + 0.35, cz + 3.0), 1), P);
  b.add(boxGeo(V(jx - 1.9, D0 + 0.35, cz - 3.2), V(jx - 1.0, D0 + 0.7, cz + 3.0), 1), P);
  b.add(boxGeo(V(jx - 0.32, D0, cz - 3.2), V(jx - 0.18, D0 + 1.0, cz + 3.0), 1), mahogany());
  for (const z of [cz - 3.2, cz + 2.9]) b.add(boxGeo(V(jx - 1.9, D0, z), V(jx - 0.18, D0 + 1.0, z + 0.1), 1), mahogany());
  // the dock: a railed box
  const [kx, , kz] = DOCK;
  b.add(boxGeo(V(kx - 0.9, D0, kz - 0.7), V(kx + 0.9, D0 + 0.3, kz + 0.7), 1), P);
  b.add(boxGeo(V(kx - 0.95, D0 + 0.3, kz + 0.62), V(kx + 0.95, D0 + 1.05, kz + 0.72), 1), mahogany());
  for (const s of [-1, 1]) b.add(boxGeo(V(kx + s * 0.9 - 0.05, D0 + 0.3, kz - 0.7), V(kx + s * 0.9 + 0.05, D0 + 1.05, kz + 0.72), 1), mahogany());
  b.add(boxGeo(V(kx - 0.95, D0 + 1.05, kz + 0.6), V(kx + 0.95, D0 + 1.12, kz + 0.74)), brass());
  // counsel's table with papers
  table(b, cx - 0.4, cz + 2.0, 0.9, 0.4, D0 + 0.78, lam("deskTop050", () => ({ color: "#5e3a24" })), mahogany());
  for (const [x, z] of [[-0.6, 0.0], [-0.2, 0.12]] as const) b.add(boxGeo(V(cx - 0.4 + x - 0.14, D0 + 0.78, cz + 2.0 + z - 0.1), V(cx - 0.4 + x + 0.14, D0 + 0.79, cz + 2.0 + z + 0.1)), paper());
  b.build(g); shadowAll(g);
  return g;
};
/** Collins's camera: a box camera with bellows on a wooden tripod, lens toward -z */
const makeCamera = () => {
  const g = new THREE.Group(), b = new Batch(), [x, , z] = CAMERA_AT, y = D0 + 1.15;
  b.add(boxGeo(V(x - 0.16, y, z - 0.05), V(x + 0.16, y + 0.3, z + 0.28), 1), lam("camBody050", () => ({ color: "#5a3a24" })));
  b.add(boxGeo(V(x - 0.12, y + 0.03, z - 0.25), V(x + 0.12, y + 0.27, z - 0.05)), lam("bellows050", () => ({ color: "#2a2228" })));
  b.add(at(cyl(0.06, 0.06, 0.08, 14).rotateX(Math.PI / 2), x, y + 0.15, z - 0.29), brass());
  for (const [lx, lz] of [[-0.35, 0.3], [0.35, 0.3], [0, -0.35]] as const) {
    const top = V(x, y, z + 0.1), foot = V(x + lx, D0, z + 0.1 + lz), d = top.clone().sub(foot), len = d.length();
    const leg = cyl(0.02, 0.02, len, 6);
    leg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
    leg.translate((top.x + foot.x) / 2, (top.y + foot.y) / 2, (top.z + foot.z) / 2);
    b.add(leg, oak());
  }
  b.build(g); shadowAll(g);
  return g;
};

/** the interiors are lit from behind the lens and above (the sets are open-topped) */
const IN: { az: number; el: number } = { az: 150, el: 50 };
/** the golden street shots: the low sun from behind the lens, so the villa front and the sill catch it */
const GO: { az: number; el: number } = { az: 155, el: 16 };
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 1: GO, 2: GO, 4: GO, 15: GO, 16: GO, 3: { az: 150, el: 40 }, 5: IN, 7: IN, 9: IN, 10: IN, 11: IN, 12: IN, 13: IN };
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
  private camProp!: THREE.Group;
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
    // ---- the interiors (far apart, always there) and Collins's camera (shot 6 only) ----
    R.add(makeRoom(), makeOffice(), makeCourt());
    this.camProp = makeCamera(); R.add(this.camProp);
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
    this.camProp.visible = id === 6;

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
