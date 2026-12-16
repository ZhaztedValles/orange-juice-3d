// The static set of "The Last Minutes Before the First Football Match Under Electric Lights": Bramall Lane in 1878.
// The striped pitch with its touchline rail and two goals, the grass round it, the earth terrace along the north side
// with crush barriers, the wooden pavilion stand on the south side (benches, back wall, a sloping roof on posts), the
// brick walls all round (the west one with the pay gate, its stone pillars and the gateman's booth), the cobbled
// streets, terraced houses and tall works chimneys of Sheffield outside. Ground pieces abut, never overlap.
// The four lamp towers and the two steam engines with their dynamos are their own groups (world.ts lights the lamps,
// turns the flywheels and hides the towers and engines in the daylight years).
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, ctex, cobbleHD } from "../../src/engine/paint";
import {
  PX, PZ, TOWERS, LAMP_Y, ENGINES, DYNAMOS, TER_Z0, TER_Z1, NORTH_Z, terY, PAV_Z0, PAV_Z1, PAV_H, PAV_X, pavY, WALL_X, WALL_H,
  GATE_Z0, GATE_Z1, BOOTH, V3,
} from "./story";

const wood = () => lam("wood052", () => ({ color: "#8a6a42" }));
const darkWood = () => lam("dwood052", () => ({ color: "#4e3826" }));
const white = () => lam("white052", () => ({ color: "#e4ddcc" }));
const green = () => lam("green052", () => ({ color: "#3f6a4a" }));
const iron = () => lam("iron052", () => ({ color: "#2e3036" }));
const brass = () => lam("brass052", () => ({ color: "#b8913e" }));
const stoneP = () => lam("pillar052", () => ({ color: "#a89a80" }));
const roofM = () => lam("proof052", () => ({ color: "#5c6070" }));
const brickTex = () => ctex("brick052", 256, 256, (g, r) => {
  g.fillStyle = "#6e4a3e"; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row++) for (let i = 0; i < 5; i++) {
    g.fillStyle = ["#8a5444", "#7e4c3e", "#93604c", "#84503f"][Math.floor(r() * 4)];
    g.fillRect(i * 56 + (row % 2) * 28 - 28 + 2, row * 16 + 2, 52, 12);
  }
});
const brick = () => lam("brick052", () => ({ map: brickTex() }));
const cob = () => lam("cob052", () => ({ map: cobbleHD() }));
const grassTex = () => ctex("grass052", 256, 256, (g, r) => {
  g.fillStyle = "#6f8a52"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) { g.fillStyle = ["rgba(96,124,70,.55)", "rgba(132,156,96,.5)", "rgba(84,110,62,.45)"][i % 3]; g.fillRect(r() * 256, r() * 256, 3 + r() * 6, 2 + r() * 4); }
});
const grass = () => lam("grass052", () => ({ map: grassTex() }));
/** the terrace: trodden grass with bare earth steps across it */
const terTex = () => ctex("ter052", 256, 256, (g, r) => {
  g.fillStyle = "#7a8a56"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 300; i++) { g.fillStyle = ["rgba(150,128,92,.5)", "rgba(100,118,70,.5)"][i % 2]; g.fillRect(r() * 256, r() * 256, 4 + r() * 8, 2 + r() * 3); }
  g.fillStyle = "rgba(140,112,80,.75)";
  for (const y of [0, 64, 128, 192]) g.fillRect(0, y, 256, 14);
});
const terrace = () => lam("ter052", () => ({ map: terTex() }));
/** the pitch: one painted sheet over x -50..50, z -32..32: mowing stripes across, white touch and goal lines, a centre spot */
const pitchTex = () => ctex("pitch052", 1024, 656, (g, r) => {
  const W = 1024, H = 656, sx = W / 100, sz = H / 64;
  for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? "#6c8a4e" : "#76965a"; g.fillRect((i * W) / 20, 0, W / 20 + 1, H); }
  for (let i = 0; i < 900; i++) { g.fillStyle = ["rgba(96,124,70,.4)", "rgba(132,156,96,.35)"][i % 2]; g.fillRect(r() * W, r() * H, 3 + r() * 5, 2 + r() * 3); }
  g.strokeStyle = "rgba(236,232,220,.9)"; g.lineWidth = 5;
  g.strokeRect((50 - PX) * sx, (32 - PZ) * sz, 2 * PX * sx, 2 * PZ * sz);
  g.beginPath(); g.moveTo(W / 2, (32 - PZ) * sz); g.lineTo(W / 2, (32 + PZ) * sz); g.stroke();
  g.fillStyle = "rgba(236,232,220,.9)"; g.beginPath(); g.arc(W / 2, H / 2, 6, 0, 7); g.fill();
});
const pitch = () => lam("pitch052", () => ({ map: pitchTex() }));

/** a height-field patch over x0..x1, z0..z1 (n segments per axis), y = fy(x, z), world-scale UVs (tile metres) */
const field = (x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, fy: (x: number, z: number) => number, tile = 6) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, fy(x, z)); uv.setXY(i, x / tile, z / tile); }
  g.computeVertexNormals();
  return g;
};

// ---------------- the ground inside the walls ----------------
const EX = 76; // the east wall mirrors the west one
const ground = (b: Batch) => {
  const pl = new THREE.PlaneGeometry(100, 64); pl.rotateX(-Math.PI / 2); b.add(pl, pitch());
  const g = grass();
  for (const [x0, x1, z0, z1] of [[-EX, EX, -NORTH_Z, -32], [-EX, -50, -32, 32], [50, EX, -32, 32], [-EX, EX, 32, TER_Z0], [-EX, -62, TER_Z0, NORTH_Z], [62, EX, TER_Z0, NORTH_Z]] as const)
    b.add(boxGeo(V(x0, -1, z0), V(x1, 0, z1), 4), g);
  // the terrace bank (its sides closed by plank boards) and its crush barriers
  b.add(field(-62, 62, TER_Z0, TER_Z1, 40, 8, (_x, z) => terY(z), 4), terrace());
  b.add(boxGeo(V(-62, terY(TER_Z1) - 0.01, TER_Z1), V(62, terY(TER_Z1), NORTH_Z), 4), terrace());
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape(); sh.moveTo(TER_Z0, 0); sh.lineTo(NORTH_Z, 0); sh.lineTo(NORTH_Z, terY(TER_Z1)); sh.lineTo(TER_Z1, terY(TER_Z1)); sh.lineTo(TER_Z0, 0);
    const e = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }); e.rotateY(-Math.PI / 2); e.translate(s * 62 + (s > 0 ? 0.2 : 0), 0, 0);
    b.add(e, darkWood());
  }
  for (const z of [40, 44.5]) {
    const y = terY(z);
    b.add(boxGeo(V(-60, y + 0.95, z - 0.06), V(60, y + 1.08, z + 0.06)), iron());
    for (let x = -60; x <= 60; x += 6) b.add(boxGeo(V(x - 0.06, y - 0.2, z - 0.06), V(x + 0.06, y + 1.0, z + 0.06)), iron());
  }
  // the rail round the pitch: white posts and one rail, gaps behind the goals for the engines' crews
  const rail = (ax: number, az: number, bx: number, bz: number) => {
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 3));
    for (let i = 0; i <= n; i++) { const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n; b.add(boxGeo(V(x - 0.06, 0, z - 0.06), V(x + 0.06, 1.0, z + 0.06)), white()); }
    b.add(boxGeo(V(Math.min(ax, bx) - 0.04, 0.86, Math.min(az, bz) - 0.04), V(Math.max(ax, bx) + 0.04, 0.96, Math.max(az, bz) + 0.04)), white());
  };
  rail(-51, -33, 51, -33); rail(-51, 33, 51, 33);
  for (const s of [-1, 1]) { rail(s * 51, -33, s * 51, -8); rail(s * 51, 8, s * 51, 33); }
  // the goals: two posts and a crossbar at each end
  for (const s of [-1, 1]) {
    for (const z of [-3.66, 3.66]) b.add(boxGeo(V(s * PX - 0.06, 0, z - 0.06), V(s * PX + 0.06, 2.44, z + 0.06)), white());
    b.add(boxGeo(V(s * PX - 0.06, 2.38, -3.72), V(s * PX + 0.06, 2.5, 3.72)), white());
  }
  void PZ;
};

// ---------------- the pavilion stand ----------------
const pavilion = (b: Batch) => {
  const rows = 5;
  for (let i = 0; i < rows; i++) {
    const z0 = PAV_Z0 - ((PAV_Z0 - PAV_Z1) * i) / rows, z1 = PAV_Z0 - ((PAV_Z0 - PAV_Z1) * (i + 1)) / rows, y = pavY(z1);
    b.add(boxGeo(V(-PAV_X, 0, z1), V(PAV_X, y, z0), 1.5), wood());
    b.add(boxGeo(V(-PAV_X, y, z1 + 0.25), V(PAV_X, y + 0.45, z1 + 0.7)), darkWood()); // the bench on the step
  }
  b.add(boxGeo(V(-PAV_X - 0.3, 0, PAV_Z1 - 0.4), V(PAV_X + 0.3, 7.2, PAV_Z1)), white());
  for (const s of [-1, 1]) b.add(boxGeo(V(s * PAV_X - (s > 0 ? 0 : 0.3), 0, PAV_Z1), V(s * PAV_X + (s > 0 ? 0.3 : 0), 7.0, PAV_Z0 + 0.4)), white());
  for (let x = -PAV_X; x <= PAV_X + 0.01; x += PAV_X / 4) b.add(boxGeo(V(x - 0.12, 0, PAV_Z0 + 0.2), V(x + 0.12, 6.4, PAV_Z0 + 0.44)), green());
  const roof = new THREE.BoxGeometry(2 * PAV_X + 1.6, 0.25, PAV_Z0 - PAV_Z1 + 2.2); roof.rotateX(-0.12); roof.translate(0, 6.85, (PAV_Z0 + PAV_Z1) / 2 + 0.4);
  b.add(roof, roofM());
  b.add(boxGeo(V(-PAV_X - 0.8, 6.15, PAV_Z0 + 0.3), V(PAV_X + 0.8, 6.55, PAV_Z0 + 0.55)), green()); // the fascia board
  void PAV_H;
};

// ---------------- the walls, the gate, the streets, the town ----------------
const walls = (b: Batch) => {
  const m = brick();
  b.add(boxGeo(V(WALL_X - 0.6, 0, -NORTH_Z - 0.6), V(WALL_X, WALL_H, GATE_Z0), 2), m);
  b.add(boxGeo(V(WALL_X - 0.6, 0, GATE_Z1), V(WALL_X, WALL_H, NORTH_Z + 0.6), 2), m);
  b.add(boxGeo(V(EX, 0, -NORTH_Z - 0.6), V(EX + 0.6, 3.3, NORTH_Z + 0.6), 2), m);
  b.add(boxGeo(V(WALL_X, 0, NORTH_Z), V(EX, 3.4, NORTH_Z + 0.6), 2), m);
  b.add(boxGeo(V(WALL_X, 0, -NORTH_Z - 0.6), V(EX, 3.3, -NORTH_Z), 2), m);
  // coping stones on the west wall (the one people climb)
  for (const [z0, z1] of [[-NORTH_Z - 0.6, GATE_Z0], [GATE_Z1, NORTH_Z + 0.6]] as const) b.add(boxGeo(V(WALL_X - 0.7, WALL_H, z0), V(WALL_X + 0.1, WALL_H + 0.16, z1)), stoneP());
  // the gate pillars with ball caps
  for (const z of [GATE_Z0 - 0.45, GATE_Z1 + 0.45]) {
    b.add(boxGeo(V(WALL_X - 0.8, 0, z - 0.45), V(WALL_X + 0.2, 3.4, z + 0.45)), stoneP());
    b.add(new THREE.SphereGeometry(0.34, 12, 8).translate(WALL_X - 0.3, 3.75, z), stoneP());
  }
  // the gateman's booth: a plank hut with a hatch toward the ground and a little pitched roof
  const [bx, , bz] = BOOTH;
  b.add(boxGeo(V(bx - 0.9, 0, bz - 0.9), V(bx + 0.9, 2.3, bz + 0.9), 1), wood());
  b.add(boxGeo(V(bx - 0.6, 1.0, bz + 0.9), V(bx + 0.6, 1.7, bz + 0.94)), darkWood());
  b.add(boxGeo(V(bx - 0.7, 0.95, bz + 0.9), V(bx + 0.7, 1.02, bz + 1.15)), white()); // the counter
  for (const s of [-1, 1]) { const r = new THREE.BoxGeometry(2.3, 0.12, 1.3); r.rotateX(s * 0.5); r.translate(bx, 2.6, bz + s * 0.52); b.add(r, roofM()); }
  // cobbled streets outside the walls
  const c = cob();
  b.add(boxGeo(V(-260, -1, -260), V(WALL_X - 0.6, 0, 260), 4), c);
  b.add(boxGeo(V(EX + 0.6, -1, -260), V(260, 0, 260), 4), c);
  b.add(boxGeo(V(WALL_X - 0.6, -1, NORTH_Z + 0.6), V(EX + 0.6, 0, 260), 4), c);
  b.add(boxGeo(V(WALL_X - 0.6, -1, -260), V(EX + 0.6, 0, -NORTH_Z - 0.6), 4), c);
  // under the walls themselves (the ground boxes stop at their inner faces)
  b.add(boxGeo(V(WALL_X - 0.6, -1, -NORTH_Z - 0.6), V(WALL_X, 0, NORTH_Z + 0.6)), c);
  b.add(boxGeo(V(EX, -1, -NORTH_Z - 0.6), V(EX + 0.6, 0, NORTH_Z + 0.6)), c);
  b.add(boxGeo(V(WALL_X, -1, NORTH_Z), V(EX, 0, NORTH_Z + 0.6)), c);
  b.add(boxGeo(V(WALL_X, -1, -NORTH_Z - 0.6), V(EX, 0, -NORTH_Z)), c);
};
const town = (b: Batch, kit: Kit, r: () => number, rays: Ray[]) => {
  setSightLines(rays);
  let k = 0;
  for (let z = -60; z <= 70; z += 9 + r() * 1.5) { house(b, -92, z, Math.PI / 2, 8.5, 8, [7, 8.4, 9.8][k % 3], k, 0); k++; }
  for (let z = -60; z <= 70; z += 9 + r() * 1.5) { house(b, 92, z, -Math.PI / 2, 8.5, 8, [8.4, 7, 9.8][k % 3], k, 0); k++; }
  for (let x = -80; x <= 80; x += 9.5 + r() * 1.5) { house(b, x, 66, Math.PI, 8.5, 8, [7, 9.8, 8.4][k % 3], k, 0); k++; }
  for (let x = -80; x <= 80; x += 9.5 + r() * 1.5) { house(b, x, -66, 0, 8.5, 8, [9.8, 8.4, 7][k % 3], k, 0); k++; }
  for (let x = -100; x <= 100; x += 12 + r() * 3) { house(b, x, 86 + r() * 4, Math.PI, 9, 8, [8.4, 9.8][k % 2], k, 0); house(b, x + 5, -88 - r() * 4, 0, 9, 8, [8.4, 9.8][k % 2], k + 1, 0); k += 2; }
  setSightLines([]);
  // the works chimneys of the steel town, far off
  for (const [x, z, h] of [[-130, 70, 34], [-60, 140, 40], [40, 125, 30], [150, 40, 36], [120, -110, 32], [-40, -140, 38], [-150, -60, 30]] as const) {
    b.add(new THREE.CylinderGeometry(1.4, 2.2, h, 12).translate(x, h / 2, z), brick());
    b.add(new THREE.CylinderGeometry(1.7, 1.7, 1.2, 12).translate(x, h + 0.2, z), iron());
  }
  for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, d = 110 + r() * 40; prop(b, kit, i % 2 ? "tree_oak" : "tree_fat", Math.cos(a) * d, 0, Math.sin(a) * d, 6 + r() * 4, r() * 6); }
};

// ---------------- the lamp towers ----------------
/** a wooden lattice tower about thirty feet high: four splayed legs, X braces on every face, a platform and a lamp
 *  housing on top facing `face` (radians, toward the pitch centre). The lamp glass is a separate mesh (returned) */
const tower = (face: number): { g: THREE.Group; glass: THREE.Mesh } => {
  const g = new THREE.Group(), b = new Batch(), wd = wood(), H = LAMP_Y - 1.0;
  const base = 1.6, top = 0.7;
  const leg = (sx: number, sz: number) => {
    const a = V(sx * base, 0, sz * base), c = V(sx * top, H, sz * top), d = c.clone().sub(a), len = d.length();
    const m = new THREE.BoxGeometry(0.2, len, 0.2); m.translate(0, len / 2, 0);
    m.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); m.translate(a.x, a.y, a.z);
    b.add(m, wd);
  };
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) leg(sx, sz);
  const at = (s: number, y: number) => s * (base + (top - base) * (y / H));
  const strut = (p: THREE.Vector3, q: THREE.Vector3, w = 0.1) => {
    const d = q.clone().sub(p), len = d.length(), m = new THREE.BoxGeometry(w, len, w); m.translate(0, len / 2, 0);
    m.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); m.translate(p.x, p.y, p.z); b.add(m, wd);
  };
  for (const [y0, y1] of [[0.3, 4.4], [4.4, H - 0.2]]) for (const s of [-1, 1]) {
    strut(V(at(-1, y0), y0, at(s, y0)), V(at(1, y1), y1, at(s, y1))); strut(V(at(1, y0), y0, at(s, y0)), V(at(-1, y1), y1, at(s, y1)));
    strut(V(at(s, y0), y0, at(-1, y0)), V(at(s, y1), y1, at(1, y1))); strut(V(at(s, y0), y0, at(1, y0)), V(at(s, y1), y1, at(-1, y1)));
  }
  b.add(boxGeo(V(-1.0, H, -1.0), V(1.0, H + 0.14, 1.0)), darkWood());
  for (const s of [-1, 1]) { b.add(boxGeo(V(-1.0, H + 0.14, s * 1.0 - 0.04), V(1.0, H + 0.8, s * 1.0 + 0.04)), darkWood()); b.add(boxGeo(V(s * 1.0 - 0.04, H + 0.14, -1.0), V(s * 1.0 + 0.04, H + 0.8, 1.0)), darkWood()); }
  // the lamp: an iron box on the platform with a reflector hood, a chimney cap, the glass toward the pitch (+z local)
  b.add(boxGeo(V(-0.42, H + 0.14, -0.45), V(0.42, H + 1.5, 0.35)), iron());
  b.add(boxGeo(V(-0.55, H + 1.5, -0.55), V(0.55, H + 1.62, 0.6)), iron());
  b.add(new THREE.CylinderGeometry(0.12, 0.16, 0.5, 8).translate(0, H + 1.87, -0.1), iron());
  b.add(boxGeo(V(-0.5, H + 0.25, 0.35), V(0.5, H + 0.32, 0.5)), brass());
  b.build(g);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.95), new THREE.MeshBasicMaterial({ color: "#3a3a48" }));
  glass.position.set(0, H + 0.85, 0.37); g.add(glass);
  g.rotation.y = face;
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh && o !== glass) { o.castShadow = true; o.receiveShadow = true; } });
  return { g, glass };
};

// ---------------- the steam engines and the dynamos ----------------
/** a portable steam engine on four iron wheels (boiler along x, chimney at the +x end, flywheel on the +z side), and a
 *  dynamo box joined to the flywheel by a belt. Origin at the boiler centre on the ground; the flywheel is returned */
const engine = (flip: boolean): { g: THREE.Group; fly: THREE.Group } => {
  const g = new THREE.Group(), b = new Batch(), boil = lam("boil052", () => ({ color: "#3f5a48" })), k = flip ? -1 : 1;
  b.add(new THREE.CylinderGeometry(0.62, 0.62, 3.0, 16).rotateZ(Math.PI / 2).translate(0, 1.55, 0), boil);
  b.add(boxGeo(V(-1.9, 0.9, -0.66), V(-1.3, 2.3, 0.66)), boil); // the firebox
  b.add(new THREE.CylinderGeometry(0.17, 0.2, 2.8, 10).translate(1.25, 3.4, 0), iron()); // the chimney
  b.add(new THREE.CylinderGeometry(0.24, 0.24, 0.2, 10).translate(1.25, 4.85, 0), iron());
  b.add(new THREE.SphereGeometry(0.26, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(-0.3, 2.15, 0), brass()); // the dome
  for (const x of [-1.2, 1.0]) b.add(boxGeo(V(x - 0.08, 0.5, -0.75), V(x + 0.08, 1.0, 0.75)), iron());
  for (const [x, z, r] of [[-1.2, -0.8, 0.55], [-1.2, 0.8, 0.55], [1.0, -0.8, 0.42], [1.0, 0.8, 0.42]] as const) {
    b.add(new THREE.CylinderGeometry(r, r, 0.12, 16).rotateX(Math.PI / 2).translate(x, r, z), iron());
    b.add(new THREE.CylinderGeometry(r * 0.25, r * 0.25, 0.16, 8).rotateX(Math.PI / 2).translate(x, r, z), brass());
  }
  b.build(g);
  const fly = new THREE.Group(), fb = new Batch();
  fb.add(new THREE.TorusGeometry(0.62, 0.07, 8, 24), iron());
  for (let s = 0; s < 6; s++) fb.add(new THREE.BoxGeometry(0.05, 1.22, 0.05).rotateZ((s / 6) * Math.PI), iron());
  fb.build(fly);
  fly.position.set(-0.4, 1.6, 0.9); g.add(fly);
  // the dynamo (a green box with brass end rings) a few metres off on the -z side, and the belt
  const dz = -(ENGINES[0][2] - DYNAMOS[0][2]) * 1;
  const db = new Batch(), dy = new THREE.Group();
  db.add(boxGeo(V(-0.6, 0, -0.45), V(0.6, 0.9, 0.45)), green());
  for (const x of [-0.62, 0.62]) db.add(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 14).rotateZ(Math.PI / 2).translate(x, 0.6, 0), brass());
  db.add(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 10).rotateX(Math.PI / 2).translate(-0.4, 0.6, 0.5), iron());
  db.build(dy); dy.position.set(-0.4, 0, dz); g.add(dy);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 1), lam("belt052", () => ({ color: "#3a2a20" })));
  const a = V(-0.4, 2.2, 0.9), c = V(-0.4, 0.76, dz + 0.5);
  for (const [p, q] of [[a, c], [V(-0.4, 1.0, 0.9), V(-0.4, 0.44, dz + 0.5)]] as const) {
    const m = belt.clone(); m.position.copy(p).add(q).multiplyScalar(0.5); m.lookAt(q); m.scale.set(1, 1, p.distanceTo(q)); g.add(m);
  }
  g.rotation.y = flip ? Math.PI : 0;
  void k;
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { g, fly };
};

export type Sets = { towers: THREE.Group[]; glass: THREE.Mesh[]; engines: THREE.Group[]; fly: THREE.Group[] };
export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Sets => {
  const b = new Batch(), r = rng(5206);
  setSightLines([]);
  ground(b);
  pavilion(b);
  walls(b);
  town(b, kit, r, rays);
  b.build(root);
  setSightLines([]);
  const towers: THREE.Group[] = [], glass: THREE.Mesh[] = [];
  for (const p of TOWERS) {
    const t = tower(Math.atan2(-p[0], -p[2]));
    t.g.position.set(p[0], 0, p[2]); root.add(t.g); towers.push(t.g); glass.push(t.glass);
  }
  const engines: THREE.Group[] = [], fly: THREE.Group[] = [];
  ENGINES.forEach((p, i) => { const e = engine(i === 1); e.g.position.set(p[0], 0, p[2]); root.add(e.g); engines.push(e.g); fly.push(e.fly); });
  return { towers, glass, engines, fly };
};
export const lampPos = (i: number): V3 => {
  const [x, , z] = TOWERS[i], n = Math.hypot(x, z);
  return [x - (x / n) * 0.4, LAMP_Y - 0.15, z - (z / n) * 0.4];
};
