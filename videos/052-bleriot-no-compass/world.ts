// The whole film as one three.js scene: the sky, the sets (town.ts), the sea, the little monoplane (cream fabric wings,
// a covered front fuselage, an open wooden frame to the tail, the three-cylinder engine and the two-bladed propeller,
// two bicycle-style wheels; it can break: the wheels splay and one blade snaps), a second monoplane (the rival's, and
// the earlier wreck in the field), the destroyer Escopette (a long grey hull, two funnels, masts), clouds, the grey haze
// that swallows the coasts, foreground props, the cast.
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
import { buildTown } from "./town";
import { stage } from "./cast";
import { FPS, SHOTS, camAt, FOREGROUND, ShotDef, KICK_FRAMES, WATER_Y, Pose, planeAt, plane2At, shipAt, greyAt } from "./story";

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
const UP = new THREE.Vector3(0, 1, 0), SIDE = new THREE.Vector3(1, 0, 0);
/** a thin square-section bar from a to b */
const bar = (a: THREE.Vector3, b: THREE.Vector3, w: number) => {
  const L = a.distanceTo(b), g = new THREE.BoxGeometry(w, w, L), d = b.clone().sub(a).normalize();
  const m = new THREE.Matrix4().lookAt(a, b, Math.abs(d.dot(UP)) > 0.95 ? SIDE : UP);
  g.applyMatrix4(m); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
};
/** wing fabric: cream doped linen with darker ribs across the chord */
const wingTex = (key: string, base: string) => ctex(key, 128, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 128, 256);
  g.fillStyle = "rgba(120,96,62,.38)"; for (let y = 6; y < 256; y += 21) g.fillRect(0, y, 128, 3);
  g.fillStyle = "rgba(120,96,62,.3)"; g.fillRect(0, 0, 128, 6); g.fillRect(0, 122, 128, 4);
});
/** a Bleriot-type monoplane; origin at the fuselage centre line above the wheels; nose +x, span along z. Returns the
 *  group, the propeller (blades + spinning disc) and the two wheels */
const monoplane = (fabric: string, tag: string) => {
  const g = new THREE.Group(), b = new Batch();
  const cloth = lam("fab" + tag + "052", () => ({ map: wingTex("wing" + tag + "052", fabric) }));
  const body = mat("body" + tag, fabric), frame = mat("frame", "#5a3e28"), metal = mat("metal", "#3a3a40"), wire = mat("wire", "#4a4448");
  // the covered front fuselage, open at the top over the cockpit (a dark well)
  b.add(boxGeo(V(-0.7, -0.42, -0.38), V(2.4, 0.3, 0.38)), body);
  b.add(boxGeo(V(-0.55, 0.3, -0.3), V(0.35, 0.33, 0.3)), mat("well", "#2a2226"));
  b.add(boxGeo(V(0.35, 0.3, -0.38), V(2.4, 0.38, 0.38)), body);
  // the engine bearer and the Anzani's three cylinders fanned out above the nose
  b.add(boxGeo(V(2.4, -0.32, -0.3), V(2.75, 0.24, 0.3)), metal);
  for (const a of [0, -0.95, 0.95]) b.add(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 10).translate(0, 0.3, 0).rotateX(a).translate(2.62, 0.05, 0), metal);
  // the open frame to the tail: four longerons, struts and cross braces
  const tailTop = (z: number) => V(-5.0, 0.12, z * 0.06), tailBot = (z: number) => V(-5.0, -0.08, z * 0.06);
  for (const z of [-1, 1]) { b.add(bar(V(-0.7, 0.28, 0.36 * z), tailTop(z), 0.05), frame); b.add(bar(V(-0.7, -0.4, 0.36 * z), tailBot(z), 0.05), frame); }
  for (let i = 1; i < 6; i++) {
    const k = i / 6, x = -0.7 - 4.3 * k, yt = 0.28 + (0.12 - 0.28) * k, yb = -0.4 + (-0.08 + 0.4) * k, zz = 0.36 + (0.06 - 0.36) * k;
    for (const z of [-1, 1]) b.add(bar(V(x, yb, zz * z), V(x, yt, zz * z), 0.035), frame);
    b.add(bar(V(x, yt, -zz), V(x, yt, zz), 0.035), frame); b.add(bar(V(x, yb, -zz), V(x, yb, zz), 0.035), frame);
  }
  // the wings: a slight dihedral, ribs painted on
  for (const s of [-1, 1]) {
    const w = new THREE.BoxGeometry(1.9, 0.06, 3.55); w.translate(0, 0, s * 1.775); w.rotateX(s * 0.065); w.translate(1.45, 0.14, s * 0.36);
    b.add(w, cloth);
  }
  // the cabane over the cockpit and the bracing wires to the wings, above and below
  const top = V(1.35, 1.2, 0);
  for (const z of [-1, 1]) b.add(bar(V(1.35, 0.38, 0.3 * z), top, 0.05), frame);
  for (const z of [-1, 1]) for (const x of [0.9, 1.9]) {
    b.add(bar(top, V(x, 0.3, 2.6 * z), 0.018), wire);
    b.add(bar(V(1.55, -1.0, 0.62 * z), V(x, 0.2, 2.6 * z), 0.018), wire);
  }
  // the undercarriage: struts down to the axle, a cross bar; a tail skid
  for (const z of [-1, 1]) { b.add(bar(V(1.3, -0.42, 0.34 * z), V(1.55, -1.04, 0.62 * z), 0.06), frame); b.add(bar(V(2.1, -0.42, 0.34 * z), V(1.55, -1.04, 0.62 * z), 0.06), frame); }
  b.add(bar(V(1.55, -1.04, -0.66), V(1.55, -1.04, 0.66), 0.05), metal);
  b.add(bar(V(-4.7, -0.06, 0), V(-4.5, -1.38, 0), 0.05), frame);
  // the tail: tailplane with elevator tips, a small rudder
  b.add(boxGeo(V(-5.2, 0.0, -1.0), V(-4.4, 0.05, 1.0)), cloth);
  b.add(boxGeo(V(-5.45, -0.02, -1.25), V(-5.1, 0.04, -0.7)), body); b.add(boxGeo(V(-5.45, -0.02, 0.7), V(-5.1, 0.04, 1.25)), body);
  const rud = new THREE.Shape(); rud.moveTo(0, 0); rud.lineTo(-0.55, 0); rud.quadraticCurveTo(-0.75, 0.45, -0.45, 0.85); rud.lineTo(0, 0.7); rud.lineTo(0, 0);
  const rg = new THREE.ExtrudeGeometry(rud, { depth: 0.04, bevelEnabled: false }); rg.translate(-5.0, -0.3, -0.02); b.add(rg, body);
  b.build(g);
  // the propeller: a hub and two blades (blade B can snap), plus a soft disc while it turns
  const prop = new THREE.Group(), wood = mat("prop", "#9a6a3a");
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 10).rotateZ(Math.PI / 2), metal);
  const bladeA = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.16).translate(0, 0.5, 0), wood);
  const bladeB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.16).translate(0, -0.5, 0), wood);
  bladeA.rotation.x = 0.25; bladeB.rotation.x = 0.25;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#d8cdb4", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }));
  disc.layers.set(NOINK);
  const spinner = new THREE.Group(); spinner.add(hub, bladeA, bladeB);
  prop.add(spinner, disc); prop.position.set(2.86, 0.0, 0); g.add(prop);
  // the wheels
  const wheels: THREE.Group[] = [];
  for (const z of [-1, 1]) {
    const w = new THREE.Group(), wb = new Batch();
    wb.add(new THREE.TorusGeometry(0.33, 0.05, 8, 24), mat("tyre", "#2e3036"));
    wb.add(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 8).rotateX(Math.PI / 2), metal);
    for (let s = 0; s < 6; s++) wb.add(new THREE.BoxGeometry(0.015, 0.64, 0.015).rotateZ((s / 6) * Math.PI), wire);
    wb.build(w); w.position.set(1.55, -1.04, 0.72 * z); w.userData.z = z; g.add(w); wheels.push(w);
  }
  shadows(g);
  return { g, spinner, disc, bladeB, wheels };
};
type Plane = ReturnType<typeof monoplane>;
const posePlane = (pl: Plane, q: Pose | null, t: number) => {
  pl.g.visible = !!q;
  if (!q) return;
  pl.g.position.set(...q.p); pl.g.rotation.set(q.roll, q.yaw, q.pitch, "YZX");
  pl.spinner.rotation.x = q.spin ? t * 47 : 0.35; pl.disc.visible = q.spin;
  pl.bladeB.scale.set(1, q.broken > 0.5 ? 0.32 : 1, 1);
  for (const w of pl.wheels) {
    const z = w.userData.z as number;
    w.rotation.set(0.55 * q.broken * z, 0, 0);
    w.position.set(1.55, -1.04 + 0.12 * q.broken, (0.72 + 0.12 * q.broken) * z);
  }
};
/** the destroyer: a long low grey hull, a raised bow, a bridge, two funnels, two masts; bow toward +x, origin at the
 *  keel centre */
const destroyer = () => {
  const g = new THREE.Group(), inner = new THREE.Group(), b = new Batch(), k = 8, grey = mat("dgrey", "#5a6068"), dark = mat("ddark", "#2e3238");
  const outline = (q: number) => { const sh = new THREE.Shape(); sh.moveTo(-0.7 * q * k * 0.45, -2.2 * k); sh.lineTo(0.7 * q * k * 0.45, -2.2 * k); sh.quadraticCurveTo(0.95 * q * k * 0.45, 0.6 * k, 0, 2.2 * k); sh.quadraticCurveTo(-0.95 * q * k * 0.45, 0.6 * k, -0.7 * q * k * 0.45, -2.2 * k); return sh; };
  const hullG = new THREE.ExtrudeGeometry(outline(1), { depth: 4.2, bevelEnabled: false, curveSegments: 16 }); hullG.rotateX(-Math.PI / 2); b.add(hullG, dark);
  const deck = new THREE.ExtrudeGeometry(outline(0.97), { depth: 0.1, bevelEnabled: false, curveSegments: 16 }); deck.rotateX(-Math.PI / 2); deck.translate(0, 4.2, 0); b.add(deck, mat("ddeck", "#8a7a64"));
  // the bridge near the bow, the two funnels, the masts, deck houses, a gun on the bow
  b.add(boxGeo(V(-1.6, 4.3, 7.5), V(1.6, 6.8, 10.0)), grey);
  b.add(boxGeo(V(-2.0, 6.8, 7.2), V(2.0, 7.0, 10.3)), dark);
  for (const z of [1.5, -3.5]) {
    b.add(new THREE.CylinderGeometry(0.75, 0.85, 5.2, 14).translate(0, 4.3 + 2.6, z), grey);
    b.add(new THREE.CylinderGeometry(0.78, 0.78, 0.5, 14).translate(0, 4.3 + 5.2, z), dark);
  }
  b.add(new THREE.CylinderGeometry(0.1, 0.13, 11, 8).translate(0, 4.3 + 5.5, 11.5), dark);
  b.add(new THREE.CylinderGeometry(0.1, 0.13, 9, 8).translate(0, 4.3 + 4.5, -13.5), dark);
  b.add(boxGeo(V(-1.2, 4.3, -12.5), V(1.2, 5.6, -9.5)), grey);
  b.add(new THREE.CylinderGeometry(0.4, 0.5, 0.6, 10).translate(0, 4.6, 13), grey);
  b.add(bar(V(0, 4.95, 13), V(0, 5.1, 15.2), 0.16), dark);
  // a railing along both sides
  for (const s of [-1, 1]) b.add(bar(V(s * 2.6, 4.75, -15), V(s * 2.6, 4.75, 8), 0.05), dark);
  b.build(inner);
  inner.rotation.y = Math.PI / 2; g.add(inner);
  shadows(g);
  return g;
};

/** per-shot sun tweaks (az / el in degrees) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = {};
/** fog [near, far] per shot before the grey closes in */
const fogAt = (id: number): [number, number] => (id === 9 ? [80, 1000] : [1, 6, 8, 11, 12].includes(id) ? [60, 800] : [45, 600]);
const GREY_FOG = "#c0c3c4";
const greyC = new THREE.Color(), tmpC = new THREE.Color();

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
  private sea: THREE.Mesh; private waterMat: THREE.MeshLambertMaterial;
  private plane: Plane; private plane2: Plane; private ship: THREE.Group;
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
    // ---- the sea: one plane over the whole Channel (the land stands above it) ----
    this.waterMat = twoTone(new THREE.MeshLambertMaterial({ map: waterTex() })) as THREE.MeshLambertMaterial;
    const w = new THREE.PlaneGeometry(4000, 3000, 1, 1); w.rotateX(-Math.PI / 2); w.translate(0, 0, 300);
    const uv = w.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 4000) / 16, (uv.getY(i) * 3000) / 16);
    this.sea = new THREE.Mesh(w, this.waterMat); this.sea.receiveShadow = true; this.sea.position.y = WATER_Y; R.add(this.sea);
    // ---- the two planes and the destroyer ----
    this.plane = monoplane("#e2d4ae", "a"); R.add(this.plane.g);
    this.plane2 = monoplane("#c9bc9a", "b"); R.add(this.plane2.g);
    this.ship = destroyer(); R.add(this.ship);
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
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L), grey = greyAt(id, t);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * (1 - 0.45 * grey);
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat * (1 - 0.25 * grey);
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog (pulled toward the grey haze), sun disc + halo, clouds ----
    const su = this.skyMat.uniforms;
    untone(GREY_FOG, greyC);
    K.sky.c.forEach((h, i) => { untone(h, su["c" + i].value); (su["c" + i].value as THREE.Color).lerp(greyC, grey); });
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.color.lerp(greyC, grey);
    const [n0, f0] = fogAt(id);
    this.fog.near = n0 + (4 - n0) * grey; this.fog.far = f0 + (95 - f0) * grey;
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
      mat2.opacity = 1 - grey;
      m.visible = grey < 0.98;
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- the sea ----
    this.waterMat.color.set("#b4bcac").lerp(tmpC.set("#a8acac"), grey);
    // ---- the planes and the destroyer ----
    posePlane(this.plane, planeAt(id, t), t);
    posePlane(this.plane2, plane2At(id, t), t);
    const sp = shipAt(id, t);
    this.ship.visible = !!sp;
    if (sp) { this.ship.position.set(sp[0], sp[1] - 1.4 + 0.08 * Math.sin(t * 1.4), sp[2]); this.ship.rotation.set(0.012 * Math.sin(t * 1.1), 0, 0.01 * Math.sin(t * 0.9)); }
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
