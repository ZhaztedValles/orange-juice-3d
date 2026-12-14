// The whole film as one three.js scene: the sky, the sets (town.ts), the open sea and the Thames (two water planes; the
// river one sinks for the low tide), the two tea clippers Ariel (dark green hull, gold band) and Taeping (black hull,
// white band) with three masts of square sails that can be set or furled, two steam tugs and their tow lines, the
// pilot's rowing boat, the two-leaf dock gates, the lighthouse lamp, the extra heap of tea chests of the glut, clouds,
// foreground props, the cast.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { V, Kit, Ray, kitClone, setSightLines, boxGeo, Batch, lam, tri } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, cloudHD, planks } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { twoTone } from "../../src/engine/shade";
import { water as waterTex } from "../../src/engine/paint";
import { buildTown, chests } from "./town";
import { stage } from "./cast";
import {
  FPS, SHOTS, camAt, FOREGROUND, ShotDef, WATER_Y, SINK, DECK_L, DOCK, D, QY, CH_W, GATE_Z, BED_Y, LIGHT, QUAY_A, PILOT_BOAT, AT_SEA,
  ShipPose, arielAt, taepingAt, gatesOpen, tideDrop, seaSpeed, bobAt, PH_ARIEL, PH_TAEPING,
} from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_cone", "tree_oak", "tree_fat", "plant_bush", "lantern"];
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
const mat = (key: string, col: string, side = false) => lam(key + "052", () => ({ color: col, ...(side ? { side: THREE.DoubleSide } : {}) }));
const shadows = (g: THREE.Object3D) => g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
/** a hull outline at scale q (k: length scale, 4.4 m long at k = 1; w: half-beam scale; stern: width of the transom) */
const outline = (q: number, k: number, w: number, stern: number) => {
  const sh = new THREE.Shape();
  sh.moveTo(-stern * q * w, -2.2 * k); sh.lineTo(stern * q * w, -2.2 * k);
  sh.quadraticCurveTo(0.95 * q * w, 0.6 * k, 0, 2.2 * k); sh.quadraticCurveTo(-0.95 * q * w, 0.6 * k, -stern * q * w, -2.2 * k);
  return sh;
};
/** a hull as a batch, origin at the keel centre, bow toward +z: an extruded wall of height h, a rim, a floor */
const hull = (b: Batch, col: string, rimCol: string, k: number, w: number, stern: number, h: number) => {
  const wall = outline(1, k, w, stern); wall.holes.push(new THREE.Path(outline(0.88, k, w, stern).getPoints(24).reverse()));
  const hw = new THREE.ExtrudeGeometry(wall, { depth: h, bevelEnabled: false, curveSegments: 16 }); hw.rotateX(-Math.PI / 2); b.add(hw, mat("hull" + col, col));
  const rim = new THREE.ExtrudeGeometry(wall, { depth: 0.16, bevelEnabled: false, curveSegments: 16 }); rim.rotateX(-Math.PI / 2); rim.translate(0, h - 0.14, 0); b.add(rim, mat("rim" + rimCol, rimCol));
  const fl = new THREE.ExtrudeGeometry(outline(0.9, k, w, stern), { depth: 0.12 * k, bevelEnabled: false, curveSegments: 16 }); fl.rotateX(-Math.PI / 2); b.add(fl, mat("inside", "#6a4a34"));
};
/** a thin spar or rope as a box between two points */
const spar = (b: Batch, a: THREE.Vector3, c: THREE.Vector3, w: number, m: THREE.Material) => {
  const L = a.distanceTo(c), g = new THREE.BoxGeometry(w, w, L);
  const o = new THREE.Object3D(); o.position.copy(a).add(c).multiplyScalar(0.5); o.lookAt(c); o.updateMatrix();
  g.applyMatrix4(o.matrix); b.add(g, m);
};
/** a clipper: a 35 m hull, deck at DECK_L, three masts with four square sails each (set or furled, own groups), two
 *  jibs on the bowsprit, stays and shrouds, a house flag on the mainmast; bow toward +z */
type Clipper = { g: THREE.Group; sails: THREE.Group[]; jibs: THREE.Mesh[] };
const clipper = (hullCol: string, band: string, flag: string): Clipper => {
  const g = new THREE.Group(), b = new Batch(), k = 8, w = 6, st = 0.5, h = DECK_L + 0.5;
  hull(b, hullCol, band, k, w, st, h);
  // the gold / white band along the side, a little below the rim (a slightly larger ring of the outline)
  const ring = outline(1.012, k, w, st); ring.holes.push(new THREE.Path(outline(0.99, k, w, st).getPoints(24).reverse()));
  const bg = new THREE.ExtrudeGeometry(ring, { depth: 0.3, bevelEnabled: false, curveSegments: 16 }); bg.rotateX(-Math.PI / 2); bg.translate(0, h - 1.0, 0); b.add(bg, mat("band" + band, band));
  const dk = new THREE.ExtrudeGeometry(outline(0.9, k, w, st), { depth: 0.2, bevelEnabled: false, curveSegments: 16 }); dk.rotateX(-Math.PI / 2); dk.translate(0, DECK_L - 0.2, 0);
  b.add(dk, lam("deck052", () => ({ map: planks() })));
  // deckhouse and the wheel at the stern
  b.add(boxGeo(V(-1.6, DECK_L, -3.6), V(1.6, DECK_L + 1.8, 2.6)), mat("dhouse", "#e8e0cc"));
  b.add(boxGeo(V(-1.8, DECK_L + 1.8, -3.8), V(1.8, DECK_L + 2.0, 2.8)), mat("dtop", "#6a4a34"));
  b.add(new THREE.TorusGeometry(0.38, 0.05, 6, 18).translate(0, DECK_L + 0.95, -15.6), mat("wheel", "#6a4a34"));
  const wood = mat("mast", "#4e3826"), rope = mat("rope", "#3a3028"), sailM = mat("sail", "#f2ead8", true);
  // bowsprit
  const tipB = V(0, DECK_L + 3.4, 2.2 * k + 9);
  spar(b, V(0, DECK_L + 0.6, 2.2 * k - 2), tipB, 0.4, wood);
  const masts: [number, number][] = [[9.5, 26], [0, 29], [-9, 23]];
  const sails: THREE.Group[] = [];
  for (const [z, mh] of masts) {
    const top = V(0, DECK_L + mh, z);
    b.add(new THREE.CylinderGeometry(0.2, 0.36, mh, 8).translate(0, DECK_L + mh / 2, z), wood);
    // stays forward and back, two shrouds each side
    spar(b, top, z > 5 ? tipB : V(0, DECK_L + 1, z + 9.4), 0.07, rope);
    spar(b, V(0, DECK_L + mh * 0.92, z), V(0, DECK_L + 1, z - 9), 0.07, rope);
    for (const s of [-1, 1]) for (const dz of [-0.8, 0.8]) spar(b, V(0, DECK_L + mh * 0.62, z), V(s * 4.3, DECK_L + 0.4, z + dz - 1.2), 0.06, rope);
    // four yards and their sails, the sail hanging below each yard (own group: scale y furls it)
    const sc = mh / 29;
    for (const [y0, y1, sw] of [[0.24, 0.47, 14], [0.47, 0.66, 12], [0.66, 0.81, 10], [0.81, 0.93, 7.6]] as const) {
      const yy = DECK_L + mh * y1, hh = mh * (y1 - y0) - 0.3, ww = sw * sc;
      b.add(new THREE.CylinderGeometry(0.11, 0.11, ww + 1, 6).rotateZ(Math.PI / 2).translate(0, yy, z + 0.35), wood);
      const sg = new THREE.Group(); sg.position.set(0, yy, z + 0.5);
      const pg = new THREE.PlaneGeometry(ww, hh, 6, 3), p = pg.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) / ww, v = (p.getY(i) + hh / 2) / hh; // u -0.5..0.5, v 0 (foot) .. 1 (head)
        p.setX(i, p.getX(i) * (1 + 0.06 * (1 - v))); p.setZ(i, 0.11 * ww * Math.cos(u * Math.PI) * Math.sin(Math.PI * (0.15 + 0.85 * (1 - v))));
      }
      pg.translate(0, -hh / 2, 0); pg.computeVertexNormals();
      const sm = new THREE.Mesh(pg, sailM); sg.add(sm);
      g.add(sg); sails.push(sg);
    }
  }
  // the house flag on the main truck
  b.add(tri(V(0, DECK_L + 29.4, 0), V(0, DECK_L + 30.6, 0), V(0, DECK_L + 30.0, -2.6)), mat("flag" + flag, flag, true));
  b.build(g);
  const jibs: THREE.Mesh[] = [];
  for (const [y, dz] of [[17, 0], [21, 2.4]] as const) {
    const m = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([V(0, DECK_L + 1.6, 2.2 * k + 1 + dz), V(0, DECK_L + y, 9.6), V(0, DECK_L + 3.2, 2.2 * k + 7 + dz)]), sailM);
    m.geometry.computeVertexNormals(); g.add(m); jibs.push(m);
  }
  shadows(g);
  return { g, sails, jibs };
};
/** a little steam tug: a black hull, a white deckhouse, a red funnel; bow toward +z */
const tug = () => {
  const g = new THREE.Group(), b = new Batch();
  hull(b, "#26262c", "#c9483c", 2.6, 1.6, 0.75, 1.6);
  b.add(boxGeo(V(-1.1, 0.3, -2.2), V(1.1, 2.6, 1.4)), mat("house", "#e8e2d4"));
  b.add(new THREE.CylinderGeometry(0.45, 0.5, 2.6, 12).translate(0, 3.8, -0.2), mat("funnel", "#c9483c"));
  b.add(new THREE.CylinderGeometry(0.47, 0.47, 0.5, 12).translate(0, 5.2, -0.2), mat("ftop", "#1e1e22"));
  b.build(g);
  shadows(g);
  return g;
};
/** the pilot's rowing boat with four oars out; bow toward +z */
const pilotBoat = () => {
  const g = new THREE.Group(), b = new Batch();
  hull(b, "#e8e2d4", "#2f4f8a", 1.5, 1.3, 0.7, 1.0);
  for (const z of [-1.2, 0, 1.2]) b.add(boxGeo(V(-0.9, 0.6, z - 0.12), V(0.9, 0.68, z + 0.12)), mat("thwart", "#8a6a48"));
  for (const s of [-1, 1]) for (const z of [-0.6, 0.8]) {
    b.add(new THREE.BoxGeometry(3.2, 0.07, 0.1).translate(s * 1.6, 0, 0).rotateZ(s * 0.22).translate(s * 0.9, 0.95, z), mat("oar", "#c8a878"));
  }
  b.build(g);
  shadows(g);
  return g;
};
/** one leaf of the dock gates: a timber wall from the river bed to above the quay, a handrail on top; along +x from
 *  the hinge (side -1) or -x (side +1) */
const gateLeaf = (side: number) => {
  const g = new THREE.Group(), b = new Batch(), L = 8.3, s = -side;
  const x0 = Math.min(0, s * L), x1 = Math.max(0, s * L);
  b.add(boxGeo(V(x0, BED_Y, -0.3), V(x1, QY + 0.2, 0.3), 1.5), lam("gate052", () => ({ map: planks(), color: "#9a8060" })));
  for (const y of [QY - 1.4, QY - 3.2]) b.add(boxGeo(V(x0, y, 0.3), V(x1, y + 0.3, 0.42)), mat("gbeam", "#3e2c20"));
  for (let i = 0; i <= 4; i++) { const x = s * (0.3 + i * (L - 0.6) / 4); b.add(boxGeo(V(x - 0.05, QY + 0.2, -0.05), V(x + 0.05, QY + 1.2, 0.05)), mat("grail", "#2e3036")); }
  b.add(boxGeo(V(x0, QY + 1.15, -0.06), V(x1, QY + 1.25, 0.06)), mat("grail", "#2e3036"));
  b.build(g);
  shadows(g);
  return g;
};
/** a rope as a thin box stretched between two points */
class Rope {
  m: THREE.Mesh;
  constructor(root: THREE.Object3D, w = 0.08) { this.m = new THREE.Mesh(new THREE.BoxGeometry(w, w, 1).translate(0, 0, 0.5), mat("tow", "#6a5a44")); this.m.castShadow = true; root.add(this.m); }
  set(a: THREE.Vector3, b: THREE.Vector3) { this.m.visible = true; this.m.position.copy(a); this.m.lookAt(b); this.m.scale.set(1, 1, a.distanceTo(b)); }
}

/** per-shot sun tweaks (az / el in degrees) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = {};
/** fog [near, far] per shot */
const fogAt = (id: number): [number, number] => (id === 6 || id === 7 ? [70, 640] : id === 5 ? [120, 900] : [45, 520]);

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
  private sea: THREE.Mesh; private seaMat: THREE.MeshLambertMaterial; private seaMap: THREE.Texture;
  private river: THREE.Mesh; private riverMat: THREE.MeshLambertMaterial;
  private ariel: Clipper; private taeping: Clipper;
  private tugs: THREE.Group[] = []; private boat: THREE.Group;
  private gates: THREE.Group[] = [];
  private glut = new THREE.Group();
  private lamp: THREE.Mesh; private lampMat: THREE.MeshBasicMaterial;
  private ropes: Rope[] = [];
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
    // ---- the open sea (its texture scrolls past the hulls) and the river (still; sinks for the low tide) ----
    this.seaMap = waterTex().clone(); this.seaMap.needsUpdate = true;
    this.seaMat = twoTone(new THREE.MeshLambertMaterial({ map: this.seaMap })) as THREE.MeshLambertMaterial;
    const plane = (w: number, d: number) => {
      const g = new THREE.PlaneGeometry(w, d, 1, 1); g.rotateX(-Math.PI / 2);
      const uv = g.getAttribute("uv") as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / 16, (uv.getY(i) * d) / 16);
      return g;
    };
    this.sea = new THREE.Mesh(plane(3000, 3000), this.seaMat); this.sea.receiveShadow = true; this.sea.position.set(0, WATER_Y, 0); R.add(this.sea);
    this.riverMat = twoTone(new THREE.MeshLambertMaterial({ map: waterTex() })) as THREE.MeshLambertMaterial;
    this.river = new THREE.Mesh(plane(1040, 840), this.riverMat); this.river.receiveShadow = true; this.river.position.set(DOCK[0], WATER_Y, DOCK[2]); R.add(this.river);
    // ---- the ships, the tugs, the pilot boat, the gates, the glut, the lighthouse lamp, the tow ropes ----
    this.ariel = clipper("#2e4a3a", "#d8b04a", "#c9483c"); R.add(this.ariel.g);
    this.taeping = clipper("#24242a", "#ece6da", "#3f6fb5"); R.add(this.taeping.g);
    for (let i = 0; i < 2; i++) { const t = tug(); this.tugs.push(t); R.add(t); }
    this.boat = pilotBoat(); R.add(this.boat);
    for (const side of [-1, 1]) { const gl = gateLeaf(side); gl.position.set(...D(side * CH_W, 0, GATE_Z)); this.gates.push(gl); R.add(gl); }
    const gb = new Batch(), [qx, , qz] = QUAY_A;
    chests(gb, qx - 11, QY, qz - 1.6, 7, 3, 4, 21);
    chests(gb, qx + 3.2, QY, qz - 3.4, 8, 3, 5, 22);
    chests(gb, qx - 3.5, QY, qz - 5.2, 6, 2, 3, 23);
    gb.build(this.glut); shadows(this.glut); R.add(this.glut);
    this.lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.95, 0.8) });
    this.lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.4, 16), this.lampMat);
    this.lamp.position.set(LIGHT[0], 0.6 + 6 * 4.6 + 0.4 + 1.2, LIGHT[2]); R.add(this.lamp);
    for (let k = 0; k < 2; k++) this.ropes.push(new Rope(R));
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

  /** pose a clipper: hull height follows the water (and the tide in the dock), sails set or furled */
  private poseShip(c: Clipper, p: ShipPose, t: number, ph: number, drop: number) {
    c.g.visible = p.on;
    if (!p.on) return;
    const bob = bobAt(p.sails, t, ph);
    c.g.position.set(p.x, WATER_Y - SINK - drop + bob, p.z);
    c.g.rotation.set(p.sails > 0.5 ? 0.012 * Math.sin(t * 0.8 + ph) : 0, p.yaw, p.roll);
    for (const s of c.sails) s.scale.set(1, Math.max(0.06, p.sails), 1);
    for (const j of c.jibs) j.visible = p.sails > 0.5;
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
      m.position.x = cam.position.x + Math.cos((i / 12) * Math.PI * 2 + 0.3) * (600 + (i % 3) * 60);
      m.position.z = cam.position.z + Math.sin((i / 12) * Math.PI * 2 + 0.3) * (600 + (i % 3) * 60);
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat2.map = this.cloudMaps[s.light][i % 4];
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- water ----
    const atSea = AT_SEA.has(id), drop = tideDrop(id);
    this.sea.visible = atSea; this.river.visible = !atSea;
    this.seaMap.offset.set(0, -(seaSpeed(id) * t) / 16);
    this.seaMat.color.set(s.light === "golden" ? "#f4f0e4" : "#b4bcac");
    this.river.position.y = WATER_Y - drop;
    this.riverMat.color.set(s.light === "golden" ? "#e8e4d6" : "#a8ae9c");
    this.lamp.visible = atSea;
    if (s.light === "golden") this.lampMat.color.setRGB(3.2, 2.6, 1.4); else this.lampMat.color.setRGB(1, 0.95, 0.8);
    // ---- the ships ----
    const A = arielAt(id, t), T = taepingAt(id, t);
    this.poseShip(this.ariel, A, t, PH_ARIEL, atSea ? 0 : drop);
    this.poseShip(this.taeping, T, t, PH_TAEPING, atSea ? 0 : drop);
    // ---- the tugs and their tow lines (shot 9) ----
    for (const r of this.ropes) r.m.visible = false;
    this.tugs.forEach((g, i) => {
      const p = i === 0 ? T : A;
      g.visible = id === 9;
      if (id !== 9) return;
      g.position.set(p.x + 34, WATER_Y - 0.7 + 0.05 * Math.sin(t * 2 + i), p.z); g.rotation.set(0, Math.PI / 2, 0.02 * Math.sin(t * 1.5 + i));
      this.ropes[i].set(V(p.x + 34 - 5.4, WATER_Y + 0.7, p.z), V(p.x + 17.8, WATER_Y - SINK + DECK_L + 0.3, p.z));
    });
    // ---- the pilot's boat alongside the Ariel (shot 8) ----
    this.boat.visible = id === 8;
    this.boat.position.set(PILOT_BOAT[0], WATER_Y - 0.45 + 0.1 * Math.sin(t * 2.0), PILOT_BOAT[2]); this.boat.rotation.set(0.04 * Math.sin(t * 2.0), 0.05, 0.05 * Math.sin(t * 1.6));
    // ---- the dock gates and the glut ----
    const op = gatesOpen(id, t), th = Math.atan2(2.2, CH_W);
    this.gates[0].rotation.y = -th + (Math.PI / 2 + th) * op;
    this.gates[1].rotation.y = th - (Math.PI / 2 + th) * op;
    for (const g of this.gates) { g.visible = !atSea; g.position.y = 0; }
    this.glut.visible = id === 14;
    void BED_Y;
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
