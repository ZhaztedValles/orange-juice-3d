// The whole place as one three.js scene: a grey rainy sky, the harbor water, Bedloe's Island with its pedestal and the
// speakers' platform (town.ts), the copper statue with the French flag over her face, the cord to the flag, the
// steamboats and warships, the city wharf far behind, clouds, foreground props and the cast. update(id, f, camera)
// poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { Batch, V, lam, Kit, Ray, kitClone, setSightLines, boxGeo } from "../../src/engine/build";
import { loadKenney } from "../../src/engine/kit";
import { ctex, cloudHD, water, rep } from "../../src/engine/paint";
import { LIGHTS, LOOK, LightPreset } from "../../src/engine/lights";
import { TONE, CHAR, untone } from "../../src/engine/shade";
import { NOINK } from "../../src/engine/ink";
import { Pool, Actor, Fx } from "../../src/engine/cards";
import { buildTown, Town } from "./town";
import { stage } from "./cast";
import { BOATS, Boat, PASS_Z, passX } from "./boats";
import { FPS, D0, WY, SB, HEAD_Y, TORCH, BART, DECK, SHOTS, camAt, FOREGROUND, ShotDef, unveilU, rainK, fogAt } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_default", "tree_oak", "tree_fat", "hedge", "lantern", "banner-red"];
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
/** a cylinder between two points */
const rod = (a: THREE.Vector3, c: THREE.Vector3, r0: number, r1 = r0, n = 16) => {
  const d = c.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), n);
  g.translate(0, d.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  return at(g, a.x, a.y, a.z);
};

// ---------------- the statue ----------------
/** new copper, warm and brown (she turned green only decades later) */
const copper = () => lam("copper038", () => ({ color: "#b87650" }));
const copperDark = () => lam("copperDark038", () => ({ color: "#8a5236" }));
/** her calm face, painted in copper tones: brows, lidded eyes, a straight nose, closed lips */
const faceTex = () => ctex("face038", 256, 320, (g) => {
  g.save(); g.beginPath(); g.ellipse(128, 168, 120, 150, 0, 0, Math.PI * 2); g.clip();
  g.fillStyle = "#b87650"; g.fillRect(0, 0, 256, 320);
  const gr = g.createRadialGradient(128, 150, 30, 128, 160, 170); gr.addColorStop(0, "rgba(255,230,200,0.18)"); gr.addColorStop(1, "rgba(60,25,10,0.22)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
  g.strokeStyle = "#4a2616"; g.lineCap = "round"; g.lineWidth = 9;
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(128 + s * 22, 118); g.quadraticCurveTo(128 + s * 52, 104, 128 + s * 82, 120); g.stroke();
    g.beginPath(); g.moveTo(128 + s * 30, 148); g.quadraticCurveTo(128 + s * 54, 140, 128 + s * 76, 150); g.stroke();
    g.fillStyle = "#6a3520"; g.beginPath(); g.ellipse(128 + s * 53, 152, 16, 6, 0, 0, Math.PI); g.fill();
  }
  g.lineWidth = 7; g.beginPath(); g.moveTo(124, 140); g.lineTo(116, 205); g.quadraticCurveTo(128, 214, 142, 205); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(100, 246); g.quadraticCurveTo(128, 256, 156, 246); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(112, 262); g.quadraticCurveTo(128, 268, 144, 262); g.stroke();
  g.restore();
});
/** the statue, base at SB, facing +z: robe, folds, torso, the tablet on her left arm, the raised right arm with the
 * torch, the head with its face and the seven-rayed crown */
const makeStatue = () => {
  const g = new THREE.Group(), b = new Batch(), C = copper(), CD = copperDark();
  // her plinth on the pedestal
  b.add(boxGeo(V(-2.6, SB - 1.2, -2.6), V(2.6, SB, 2.6), 1), lam("plinth038", () => ({ color: "#a89c88" })));
  const prof: [number, number][] = [[2.55, 0], [2.65, 0.5], [2.45, 3.5], [2.15, 6.5], [1.95, 8.8], [2.05, 10.2], [2.3, 11.6], [2.2, 12.5], [1.3, 13.0], [0.72, 13.25], [0.7, 13.95], [0, 13.96]];
  const lathe = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r, h)), 40);
  lathe.scale(1, 1, 0.82); b.add(at(lathe, 0, SB, 0), C);
  // long robe folds: thin ridges down the front and sides
  for (let k = -3; k <= 3; k++) {
    const a = (k / 3) * 1.25, x = Math.sin(a), z = Math.cos(a) * 0.82;
    b.add(rod(V(x * 2.5, SB + 0.2, z * 2.5), V(x * 1.98, SB + 8.6, z * 1.98), 0.16, 0.08, 8), CD);
  }
  // the toe of her sandal peeking out, a sash across the chest
  b.add(at(new THREE.SphereGeometry(0.45, 12, 8), 0.8, SB + 0.25, 2.35), C);
  b.add(rod(V(-1.9, SB + 12.0, 1.2), V(1.6, SB + 9.6, 1.55), 0.22, 0.22, 10), CD);
  // left arm: shoulder down to the tablet held against her side
  b.add(rod(V(1.9, SB + 12.2, 0.1), V(2.35, SB + 9.6, 0.9), 0.5, 0.42), C);
  const tab = boxGeo(V(-0.45, -2.1, -0.35), V(0.45, 2.1, 0.35)); tab.rotateZ(0.12); tab.rotateX(-0.12); b.add(at(tab, 2.65, SB + 9.8, 0.7), C);
  // right arm raised: shoulder to hand, then the torch
  b.add(rod(V(-1.8, SB + 12.2, 0.0), V(TORCH[0], TORCH[1] - 1.2, TORCH[2]), 0.55, 0.45), C);
  b.add(rod(V(TORCH[0], TORCH[1] - 1.6, TORCH[2]), V(TORCH[0], TORCH[1] + 0.8, TORCH[2]), 0.3, 0.3, 12), C);
  b.add(at(cyl(0.35, 0.85, 0.8, 20), TORCH[0], TORCH[1] + 1.2, TORCH[2]), C);
  b.add(at(cyl(0.85, 0.85, 0.12, 20), TORCH[0], TORCH[1] + 1.66, TORCH[2]), CD);
  // the flame: dark gilded copper (unlit tonight)
  const fl = new THREE.ConeGeometry(0.62, 1.6, 14); b.add(at(fl, TORCH[0], TORCH[1] + 2.5, TORCH[2]), lam("flame038", () => ({ color: "#9a7a3a" })));
  // head, hair bun behind, the crown band and its seven rays
  const head = new THREE.SphereGeometry(1.25, 24, 18); head.scale(0.95, 1.12, 1.0); b.add(at(head, 0, HEAD_Y, 0), C);
  b.add(at(new THREE.SphereGeometry(0.7, 14, 10), 0, HEAD_Y - 0.2, -1.05), CD);
  const band = new THREE.TorusGeometry(1.2, 0.2, 8, 28); band.rotateX(Math.PI / 2); band.scale(1, 1, 1.02); b.add(at(band, 0, HEAD_Y + 0.75, 0), CD);
  for (let k = 0; k < 7; k++) {
    const a = -1.25 + (k / 6) * 2.5, dir = V(Math.sin(a), 0.55, Math.cos(a) * 0.75).normalize();
    const base = V(Math.sin(a) * 1.15, HEAD_Y + 0.85, Math.cos(a) * 1.0);
    const ray = new THREE.ConeGeometry(0.2, 1.9, 6); ray.translate(0, 0.95, 0);
    ray.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir)); b.add(at(ray, base.x, base.y, base.z), C);
  }
  b.build(g); shadowAll(g);
  // the face: a painted card on the front of the head
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.2), lam("faceMat038", () => ({ map: faceTex(), alphaTest: 0.5 })));
  face.position.set(0, HEAD_Y - 0.15, 1.16); face.receiveShadow = true; g.add(face);
  return g;
};

/** the French flag: blue, white and red, wet folds painted in */
const flagTex = () => ctex("flag038", 256, 256, (g) => {
  const c = ["#2f4b93", "#f2efe6", "#c63a3e"];
  for (let i = 0; i < 3; i++) { g.fillStyle = c[i]; g.fillRect(i * 86, 0, 86, 256); }
  for (let k = 0; k < 9; k++) { g.fillStyle = `rgba(0,0,0,${0.08 + 0.06 * (k % 2)})`; g.fillRect(k * 29 + 8, 0, 9, 256); }
});
/** the flag over her face: a curved sheet wrapping the front of the head, from above the band to below the chin */
const makeFlag = () => {
  const w = 3.3, h = 3.6, geo = new THREE.PlaneGeometry(w, h, 12, 10), p = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), u = x / (w / 2);
    p.setZ(i, -0.9 * u * u + 0.06 * Math.sin(y * 3.1 + x * 2.0) + (y < -0.6 ? 0.25 * (-0.6 - y) : 0));
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, lam("flagMat038", () => ({ map: flagTex(), side: THREE.DoubleSide })));
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

// ---------------- boats ----------------
const hullDark = () => lam("hull038", () => ({ color: "#3b3430" }));
const hullGrey = () => lam("hullGrey038", () => ({ color: "#6f747a" }));
const cabinWhite = () => lam("cabin038", () => ({ color: "#ece6d6" }));
const funnelRed = () => lam("funnel038", () => ({ color: "#a8463a" }));
const funnelBlack = () => lam("funnelBlk038", () => ({ color: "#2a2826" }));
/** one boat into the batch: hull with a pointed bow, a cabin, a funnel (two on a warship) and a mast */
const boat = (b: Batch, o: Boat) => {
  const L = o.len, W = o.war ? 6.5 : 4.2, m = new THREE.Matrix4().makeRotationY(o.yaw).setPosition(o.x, 0, o.z);
  const add = (g: THREE.BufferGeometry, mat: THREE.Material) => { g.applyMatrix4(m); b.add(g, mat); };
  add(boxGeo(V(-L / 2, WY - 0.6, -W / 2), V(L / 2 - W / 2, WY + 1.3, W / 2), 2), o.war ? hullGrey() : hullDark());
  const bow = new THREE.CylinderGeometry(W / 2, W / 2, 1.9, 3, 1, false, -Math.PI / 2, Math.PI);
  bow.scale(1.6, 1, 1); bow.translate(L / 2 - W / 2, WY + 0.35, 0); add(bow, o.war ? hullGrey() : hullDark());
  add(boxGeo(V(-L / 2, WY + 1.3, -W / 2), V(L / 2 - W / 2, WY + 1.5, W / 2)), cabinWhite());
  add(boxGeo(V(-L * 0.32, WY + 1.5, -W * 0.36), V(L * 0.12, WY + 3.6, W * 0.36), 1.5), o.war ? hullGrey() : cabinWhite());
  const nf = o.war ? 2 : 1;
  for (let k = 0; k < nf; k++) add(at(cyl(0.55, 0.55, 3.4, 14), -L * 0.12 + k * L * 0.18, WY + 5.0, 0), o.war ? funnelBlack() : funnelRed());
  add(rod(V(L * 0.3, WY + 1.5, 0), V(L * 0.3, WY + (o.war ? 12 : 8), 0), 0.12, 0.08, 6), lam("mast038", () => ({ color: "#5a4632" })));
};
// the shots lit from behind the lens, so faces under the overcast read
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 16: { az: 120, el: 30 }, 17: { az: 20, el: 9 } };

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
  private flag: THREE.Mesh;
  private cord: THREE.Mesh;
  private passer: THREE.Group;
  private grey = new THREE.Color();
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
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(0.92, 0.94, 0.98), transparent: true, depthWrite: false, fog: false }));
      const w = 200 + (i % 4) * 40;
      m.position.set(Math.cos(a) * d, 90 + (i % 4) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- the harbor water (60 x 60 cells: one huge two-triangle quad lost its texture and fog on single frames in 006) ----
    const b = new Batch();
    const gg = new THREE.PlaneGeometry(2400, 2400, 60, 60);
    gg.rotateX(-Math.PI / 2); gg.translate(0, WY, 0);
    const uv = gg.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 120, uv.getY(i) * 120);
    b.add(gg, lam("harbor038", () => ({ map: rep(water(), 1, 1), color: "#8fa0aa" })));
    for (const o of BOATS) boat(b, o);
    b.build(R);
    // ---- the statue, the flag, the cord, the passing boat ----
    R.add(makeStatue());
    this.flag = makeFlag(); R.add(this.flag);
    this.cord = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 1).translate(0, 0, 0.5), lam("cord038", () => ({ color: "#e8dcc0" })));
    this.cord.castShadow = true; R.add(this.cord);
    this.passer = new THREE.Group();
    const pb = new Batch(); boat(pb, { x: 0, z: 0, yaw: 0, len: 17, war: false }); pb.build(this.passer); shadowAll(this.passer);
    R.add(this.passer);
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
    // ---- sky, fog (greyed by the rain), sun disc + halo, clouds ----
    const su = this.skyMat.uniforms, wet = rainK(id);
    untone("#b4bcc4", this.grey);
    K.sky.c.forEach((h, i) => { untone(h, su["c" + i].value); su["c" + i].value.lerp(this.grey, 0.85 * wet); });
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.color.lerp(this.grey, 0.8 * wet);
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
      mat.map = this.cloudMaps[s.light][i % 4]; mat.color.setScalar(1 - 0.3 * wet);
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- the flag slides down off her face and comes to rest in a heap at her feet; the cord follows its hem ----
    const u = unveilU(id, t), fall = u * u;
    this.flag.position.set(0, HEAD_Y - 0.05 - fall * (HEAD_Y - SB - 1.2), 1.18 + 1.6 * Math.sin(Math.PI * Math.min(1, u * 1.4) / 2));
    this.flag.scale.set(1 + 0.15 * u, 1 - 0.62 * u, 1 + 0.3 * u);
    this.flag.rotation.set(-0.25 * u, 0, 0.06 * Math.sin(u * 9));
    const hem = V(0.4, this.flag.position.y - 1.75 * this.flag.scale.y, this.flag.position.z + 0.45);
    const rx = cam.matrixWorld.elements[0], rz = cam.matrixWorld.elements[2], rn = Math.hypot(rx, rz) || 1;
    const hand = V(BART[0] + (0.36 * rx) / rn, DECK + 1.72 - 0.3 * Math.min(1, u * 3), BART[1] + (0.36 * rz) / rn + 0.05);
    this.cord.position.copy(hand); this.cord.lookAt(hem); this.cord.scale.set(1, 1, hand.distanceTo(hem));
    this.cord.visible = this.flag.visible = id !== 17;
    // the passing steamboat of the last shot
    this.passer.visible = id === 17;
    this.passer.position.set(passX(t), 0, PASS_Z);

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
