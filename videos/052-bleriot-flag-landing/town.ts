// The land of "The Last 37 Minutes Before the First Plane Landed in England": the white chalk cliffs of Dover with the
// grass meadow on top and Dover Castle inland; the sandy beach at Calais with Bleriot's lamp shed, his workbench of
// brass car lamps and the town behind; a London street of houses with the department store whose open ground floor
// shows the plane. The sea, the aeroplanes, the destroyer, the yacht and the cast live in world.ts / cast.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, house, setSightLines, Kit, Ray, boxGeo, quad } from "../../src/engine/build";
import { rng, ctex, grassHD, stoneHD, cobbleHD, facadeHD } from "../../src/engine/paint";
import { CL, CLIFF_Z, CASTLE, CAL_X, SAND_Y, SHED, BLE_SHED, LON, STORE, WRECK, FON } from "./story";

/** sand: warm pale grains with a few ripples */
const sandTex = () => ctex("sand052", 256, 256, (g, r) => {
  g.fillStyle = "#d6cdb6"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { g.fillStyle = ["#cbc1a8", "#e0d8c2", "#d0c6ae"][Math.floor(r() * 3) % 3]; g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 1 + r() * 2); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = "rgba(170,150,110,0.35)"; g.lineWidth = 2; g.beginPath(); const y = 20 + i * 40 + r() * 10; g.moveTo(0, y); g.bezierCurveTo(80, y - 8, 170, y + 8, 256, y); g.stroke(); }
});
/** chalk: white with faint horizontal flint bands and a few vertical cracks */
const chalkTex = () => ctex("chalk052", 256, 256, (g, r) => {
  g.fillStyle = "#ece8dc"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9; i++) { g.fillStyle = r() < 0.5 ? "#d9d3c4" : "#e3ddcf"; g.fillRect(0, 10 + i * 28 + r() * 6, 256, 2 + r() * 3); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "#cfc8b8"; g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 8 + r() * 30); }
});

/** horizontal ground at y over x0..x1, z0..z1, split into cells (big quads lose fog on single frames) */
const flat = (x0: number, x1: number, z0: number, z1: number, y: number, tile: number, nx = 30, nz = 30) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0)) / tile, (uv.getY(i) * (z1 - z0)) / tile);
  return g;
};
/** the beach slope from z0 (y0) down to z1 (y1) */
const slope = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, tile: number) => {
  const g = flat(x0, x1, z0, z1, 0, tile, 60, 4), p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setY(i, y0 + ((y1 - y0) * (z - z0)) / (z1 - z0)); }
  g.computeVertexNormals();
  return g;
};
/** a crenellated tower or keep: box w x d x h on (x, y, z) with merlons round the top */
const tower = (b: Batch, m: THREE.Material, x: number, y: number, z: number, w: number, d: number, h: number) => {
  b.add(boxGeo(V(x - w / 2, y, z - d / 2), V(x + w / 2, y + h, z + d / 2), 3), m);
  const n = Math.max(2, Math.round(w / 1.6)), nd = Math.max(2, Math.round(d / 1.6));
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const cx = x - w / 2 + (i + 0.5) * (w / n);
    b.add(boxGeo(V(cx - 0.4, y + h, z + s * d / 2 - 0.4), V(cx + 0.4, y + h + 1.0, z + s * d / 2 + 0.4), 3), m);
  }
  for (let i = 1; i < nd - 1; i++) for (const s of [-1, 1]) {
    const cz = z - d / 2 + (i + 0.5) * (d / nd);
    b.add(boxGeo(V(x + s * w / 2 - 0.4, y + h, cz - 0.4), V(x + s * w / 2 + 0.4, y + h + 1.0, cz + 0.4), 3), m);
  }
};

export type Sets = { lamps: THREE.Group };

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Sets => {
  const b = new Batch(), r = rng(1052);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const grass = lam("grassHD", () => ({ map: grassHD() }));
  const chalk = lam("chalk052", () => ({ map: chalkTex() }));
  const sand = lam("sand052", () => ({ map: sandTex() }));
  const castleStone = lam("castle052", () => ({ map: stoneHD("castle052", ["#c4b9a4", "#b8ac96", "#cfc4ae", "#ada08a"], "#8a7e6c") }));
  const cobble = lam("cobbleHD", () => ({ map: cobbleHD() }));
  const wood = lam("bench052", () => ({ color: "#7a5434" }));
  const iron = lam("iron052", () => ({ color: "#3a3a40" }));
  const storeStone = lam("storeStone052", () => ({ color: "#d8cdb6" }));
  const storeIn = lam("storeIn052", () => ({ color: "#8a6a4e" }));
  const storeUp = lam("storeUp052", () => ({ map: facadeHD("storeUp052", 40, 13, { wall: "#d8cdb6", shutter: "#5a6a7a" }) }));

  setSightLines([]);
  // ---- Dover: the meadow on top of the cliffs, the chalk face down into the sea ----
  b.add(flat(-1000, 1000, -1000, CLIFF_Z, CL, 4, 80, 60), grass);
  for (let i = 0; i < 40; i++) { // the face in 50 m panels, gently in and out (each panel's edges meet its neighbours)
    const x0 = -1000 + i * 50, x1 = x0 + 50, j = (k: number) => 2.5 * Math.sin(k * 1.7) + 1.5 * Math.sin(k * 0.6);
    b.add(quad(V(x0, -4, CLIFF_Z + j(i)), V(x1, -4, CLIFF_Z + j(i + 1)), V(x1, CL, CLIFF_Z), V(x0, CL, CLIFF_Z), 50 / 12, (CL + 4) / 12), chalk);
  }
  // Dover Castle: a great square keep with corner turrets, a curtain wall with round-ish towers
  const [cx, cy, cz] = CASTLE;
  tower(b, castleStone, cx, cy, cz, 22, 22, 24);
  for (const [dx, dz] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) tower(b, castleStone, cx + dx, cy, cz + dz, 5, 5, 28);
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(cx - 38, cy, cz + s * 36 - 1.2), V(cx + 38, cy + 9, cz + s * 36 + 1.2), 3), castleStone);
    b.add(boxGeo(V(cx + s * 38 - 1.2, cy, cz - 36), V(cx + s * 38 + 1.2, cy + 9, cz + 36), 3), castleStone);
  }
  for (const [dx, dz] of [[-38, -36], [38, -36], [-38, 36], [38, 36], [0, 36], [-19, 36], [19, 36]]) tower(b, castleStone, cx + dx, cy, cz + dz, 6, 6, 13);
  // ---- Calais: sand, the slope into the sea, the lamp bench ----
  b.add(flat(1500, 2600, -900, 0, SAND_Y, 3, 100, 60), sand);
  b.add(slope(1500, 2600, 0, 24, SAND_Y, SAND_Y - 2.6, 3), sand);
  const [bx, by, bz] = BLE_SHED;
  b.add(boxGeo(V(bx + 0.7, by + 0.85, bz - 1.0), V(bx + 3.1, by + 0.95, bz + 0.1)), wood);
  for (const [dx, dz] of [[0.85, -0.9], [2.95, -0.9], [0.85, 0], [2.95, 0]]) b.add(boxGeo(V(bx + dx - 0.06, by, bz + dz - 0.06), V(bx + dx + 0.06, by + 0.85, bz + dz + 0.06)), wood);
  // ---- London: the cobbled street, the store's open ground floor and its upper storeys ----
  b.add(flat(LON[0] - 600, LON[0] + 600, LON[2] - 600, LON[2] + 600, 0, 3, 80, 80), cobble);
  const [sx, , sz] = STORE;
  b.add(boxGeo(V(sx - 21, 7, sz - 16), V(sx + 21, 20, sz + 0.4), 0), storeStone);
  b.add(quad(V(sx - 21, 7, sz + 0.42), V(sx + 21, 7, sz + 0.42), V(sx + 21, 20, sz + 0.42), V(sx - 21, 20, sz + 0.42)), storeUp);
  b.add(boxGeo(V(sx - 21.6, 19.6, sz - 16), V(sx + 21.6, 20.6, sz + 1.2), 0), storeStone);
  b.add(boxGeo(V(sx - 21, 0, sz - 16), V(sx + 21, 7, sz - 15), 0), storeIn); // the back wall of the hall
  for (const s of [-1, 1]) b.add(boxGeo(V(sx + s * 21 - 0.5, 0, sz - 16), V(sx + s * 21 + 0.5, 7, sz + 0.4), 0), storeStone);
  for (let i = 0; i <= 6; i++) { if (i === 3) continue; const x = sx - 18 + i * 6; b.add(boxGeo(V(x - 0.45, 0, sz - 0.4), V(x + 0.45, 7, sz + 0.5), 0), storeStone); }
  b.add(boxGeo(V(sx - 6, 0, sz - 8.5), V(sx + 6, 0.5, sz - 3.5), 0), storeIn); // the display plinth
  for (const x of [-12, -6, 0, 6, 12]) b.add(boxGeo(V(sx + x - 0.06, 3.2, sz - 1.3), V(sx + x + 0.06, 6.9, sz - 1.2)), iron); // lamp rods

  setSightLines(rays);
  // the London street: houses both sides (none in front of the store)
  for (let i = -8; i <= 8; i++) {
    const x = LON[0] + i * 9.5;
    if (Math.abs(x - sx) > 26) house(b, x, LON[2] - 16, 0, 9, 9, pick([8.4, 9.8]), Math.floor(r() * 6), 0);
    house(b, x + 4, LON[2] + 19, Math.PI, 9, 9, pick([8.4, 9.8]), Math.floor(r() * 6), 0);
  }
  // Calais: the lamp shed, the town behind the dunes, dune grass
  house(b, SHED[0], SHED[2], 0, 10, 8, 7, 2, SAND_Y);
  for (let i = -6; i <= 6; i++) house(b, CAL_X + i * 11, -230 - (i % 2) * 8, 0, 9, 9, pick([7, 8.4, 9.8]), Math.floor(r() * 6), SAND_Y);
  for (let i = 0; i < 60; i++) prop(b, kit, pick(["grass_large", "grass", "plant_bush"]), CAL_X - 200 + r() * 400, SAND_Y, -60 - r() * 140, 0.6 + r() * 0.8, r() * 6);
  for (let i = 0; i < 16; i++) prop(b, kit, pick(["tree_oak", "tree_fat"]), SHED[0] - 40 + r() * 80, SAND_Y, SHED[2] - 20 - r() * 40, 7 + r() * 4, r() * 6);
  // Dover: bushes along the cliff top, hedges and trees inland, a few round the meadow
  for (let i = 0; i < 70; i++) { const x = -600 + r() * 1200, z = CLIFF_Z - 3 - r() * 20, h = 1.0 + r() * 1.0, yw = r() * 6, k = pick(["plant_bush", "hedge"]); if (Math.abs(x - FON[0]) > 45) prop(b, kit, k, x, CL, z, h, yw); }
  for (let i = 0; i < 90; i++) {
    const x = -600 + r() * 1200, z = -140 - r() * 500;
    if (Math.abs(x - cx) < 50 && Math.abs(z - cz) < 50) continue;
    prop(b, kit, pick(["tree_oak", "tree_default", "tree_fat", "tree_cone"]), x, CL, z, 8 + r() * 6, r() * 6);
  }
  for (let i = 0; i < 30; i++) prop(b, kit, "hedge", WRECK[0] - 70 + i * 5, CL, WRECK[2] - 40, 1.4, 0);
  b.build(root);
  setSightLines([]);

  // the brass car lamps on the bench (their glass glows past the bloom threshold)
  const lamps = new THREE.Group();
  const brass = lam("brass052", () => ({ color: "#c89a3a" }));
  const glass = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.75, 1.3) });
  for (let k = 0; k < 4; k++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.36, 16).rotateX(Math.PI / 2), brass);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), glass); lens.position.z = 0.185;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.12), brass); foot.position.y = -0.22;
    g.add(body, lens, foot);
    g.position.set(bx + 1.05 + k * 0.6, by + 1.2, bz - 0.4 + (k % 2) * 0.2); g.rotation.y = -0.35 + k * 0.12;
    g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    lamps.add(g);
  }
  root.add(lamps);
  return { lamps };
};
