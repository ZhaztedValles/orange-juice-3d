// The static sets of "The Legend of the Christmas Thorn" (our cartoon version): snowy flat levels, Wearyall Hill (a
// round snowy mound whose surface dips under the flat ground at a slant, so the two never z-fight), the flooded levels to
// the south (a water plane below the snow bank), the little town to the north with its church tower, bare winter trees
// and dark evergreens, the Tor far away with its tower. Also the thorn itself: `thornParts` lays out a hawthorn (trunk,
// spreading branches, twigs, thorns, blossom clusters) once per seed; `addThorn` bakes it into the static batch (the
// grafts, the churchyard tree, bare trees), and world.ts animates the one on the hill from the same parts.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, house } from "../../src/engine/build";
import { rng, ctex, stoneHD } from "../../src/engine/paint";
import { HILL_H, HILL_R, SHORE, WATER_Y, CHURCH, CYT, GRAFTS, TOR, TOR_H, TOR_R, V3 } from "./story";

/** fresh snow: near-white with faint blue-grey drifts */
const snowTex = () => ctex("snow044", 256, 256, (g, r) => {
  g.fillStyle = "#b9c1cd"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? "rgba(160,174,202,.18)" : "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 4 + r() * 10, r() * 3, 0, 7); g.fill(); }
});
export const snow = () => lam("snow044", () => ({ map: snowTex() }));
/** the winter water of the flooded levels: grey-blue with pale ripple strokes */
const waterTex = () => ctex("water044", 256, 256, (g, r) => {
  g.fillStyle = "#4f6f94"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) { g.strokeStyle = r() < 0.6 ? "rgba(190,210,230,.35)" : "rgba(40,60,90,.3)"; g.lineWidth = 2 + r() * 2; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 12, y - 4, x + 26 + r() * 20, y); g.stroke(); }
});
export const water = () => lam("water044", () => ({ map: waterTex() }));
export const bark = () => lam("bark044", () => ({ color: "#5e4636" }));
export const barkDark = () => lam("barkDark044", () => ({ color: "#4a3a32" }));
export const bloom = () => lam("blossom044", () => ({ color: "#f3eee4" }));
export const thornMat = () => lam("thorn044", () => ({ color: "#33241e" }));
const churchStone = () => lam("church044", () => ({ map: stoneHD("ch044", ["#b8ab92", "#a89a80", "#c4b8a0"]) }));
const slate = () => lam("slate044", () => ({ color: "#6f7686" }));

// ---------------- the thorn ----------------
export type Seg = { a: V3; b: V3; r0: number; r1: number; lv: number };
export type Parts = { segs: Seg[]; thorns: { p: V3; d: V3 }[]; blooms: { p: V3; r: number; d: number }[] };
const add3 = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const norm = (a: V3): V3 => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
/** a hawthorn of about 3.6 m at size 1, base at the origin: a short leaning trunk (lv 0, the staff), 5 spreading boughs
 * (lv 1), 2-3 twigs on each (lv 2); thorns along boughs and twigs; blossom clusters on the twigs */
export const thornParts = (seed: number): Parts => {
  const r = rng(seed), segs: Seg[] = [], thorns: Parts["thorns"] = [], blooms: Parts["blooms"] = [];
  const top: V3 = [0.08, 1.7, 0.04];
  segs.push({ a: [0, 0, 0], b: top, r0: 0.12, r1: 0.08, lv: 0 });
  const nB = 5;
  for (let i = 0; i < nB; i++) {
    const ang = (i / nB) * Math.PI * 2 + r() * 0.6, out = 0.75 + r() * 0.3;
    const d = norm([Math.cos(ang) * out, 0.75 + r() * 0.35, Math.sin(ang) * out]);
    const len = 1.2 + r() * 0.4, a = add3(top, [0, -0.1 * i, 0]), b = add3(a, d, len);
    segs.push({ a, b, r0: 0.07, r1: 0.04, lv: 1 });
    for (let k = 0; k < 3; k++) thorns.push({ p: add3(a, d, len * (0.3 + 0.25 * k)), d: norm([Math.cos(ang + 1.6 + k), 0.2, Math.sin(ang + 1.6 + k)]) });
    const nT = 2 + (r() < 0.5 ? 1 : 0);
    for (let k = 0; k < nT; k++) {
      const a2 = ang + (k - (nT - 1) / 2) * 0.9 + r() * 0.3;
      const d2 = norm([Math.cos(a2) * 0.8, 0.6 + r() * 0.5, Math.sin(a2) * 0.8]);
      const s = add3(a, d, len * (0.55 + 0.4 * (k / Math.max(1, nT - 1)))), l2 = 0.7 + r() * 0.4, e = add3(s, d2, l2);
      segs.push({ a: s, b: e, r0: 0.035, r1: 0.02, lv: 2 });
      thorns.push({ p: add3(s, d2, l2 * 0.5), d: norm([-d2[2], 0.3, d2[0]]) });
      for (let m = 0; m < 5; m++) {
        const u = 0.45 + m * 0.14, jit: V3 = [(r() - 0.5) * 0.32, (r() - 0.3) * 0.24, (r() - 0.5) * 0.32];
        blooms.push({ p: add3(add3(s, d2, l2 * u), jit), r: 0.13 + r() * 0.07, d: r() * 0.35 });
      }
    }
    blooms.push({ p: add3(b, [0, 0.12, 0]), r: 0.18, d: r() * 0.35 });
  }
  return { segs, thorns, blooms };
};
const UP = new THREE.Vector3(0, 1, 0);
/** the transform that turns a unit cylinder (base at 0, height 1, radius 1) into a segment */
export const segMatrix = (s: Seg, len = 1, rad = 1, base?: THREE.Matrix4) => {
  const a = V(...s.a), d = V(...s.b).sub(a), L = d.length();
  const qq = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  const m = new THREE.Matrix4().compose(a, qq, V(s.r0 * rad, Math.max(1e-3, L * len), s.r0 * rad));
  return base ? base.clone().multiply(m) : m;
};
export const CYL = (() => { const g = new THREE.CylinderGeometry(0.62, 1, 1, 8); g.translate(0, 0.5, 0); return g; })();
export const CONE = (() => { const g = new THREE.ConeGeometry(0.03, 0.16, 5); g.translate(0, 0.08, 0); return g; })();
export const BALL = new THREE.IcosahedronGeometry(1, 1);
export const thornMatrix = (t: { p: V3; d: V3 }, k = 1, base?: THREE.Matrix4) => {
  const m = new THREE.Matrix4().compose(V(...t.p), new THREE.Quaternion().setFromUnitVectors(UP, V(...t.d)), V(k, k, k));
  return base ? base.clone().multiply(m) : m;
};
export const bloomMatrix = (bl: { p: V3; r: number }, k = 1, base?: THREE.Matrix4) => {
  const m = new THREE.Matrix4().compose(V(...bl.p), new THREE.Quaternion(), V(bl.r * k, bl.r * k * 0.85, bl.r * k));
  return base ? base.clone().multiply(m) : m;
};
/** bake a thorn (or a bare winter tree) into the static batch */
export const addThorn = (b: Batch, x: number, y: number, z: number, size: number, seed: number, flowers: boolean, mat = bark()) => {
  const P = thornParts(seed), base = new THREE.Matrix4().compose(V(x, y - 0.05, z), new THREE.Quaternion().setFromAxisAngle(UP, seed * 0.7), V(size, size, size));
  for (const s of P.segs) b.add(CYL, mat, segMatrix(s, 1, s.lv === 0 ? 1.4 : 1, base));
  if (!flowers) return;
  for (const t of P.thorns) b.add(CONE, thornMat(), thornMatrix(t, 1, base));
  for (const bl of P.blooms) b.add(BALL, bloom(), bloomMatrix(bl, 1, base));
};

// ---------------- the ground ----------------
/** a round mound whose height profile H (1 - r^2/R^2) - 0.3 keeps falling past the rim, so it slips under the flat
 * ground at a slant (never coplanar) */
const mound = (b: Batch, cx: number, cz: number, H: number, R: number, mat: THREE.Material) => {
  const nr = 36, na = 72, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) {
    const rr = (i / nr) * R * 1.06, a = (j / na) * Math.PI * 2, x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
    pos.push(x, H * (1 - (rr * rr) / (R * R)) - 0.3, z); uv.push(x / 6, z / 6);
  }
  for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) {
    const p = i * (na + 1) + j, q2 = p + na + 1;
    idx.push(p, p + 1, q2, p + 1, q2 + 1, q2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  // the normals face up (the index order winds counter-clockwise seen from above)
  b.add(g, mat);
};
const ground = (b: Batch) => {
  // the flat snowy levels north of the shore (a box whose south face is the snow bank above the water)
  b.add(boxGeo(V(-700, -1.2, -700), V(700, 0, SHORE), 6), snow());
  mound(b, 0, 0, HILL_H, HILL_R, snow());
  mound(b, TOR[0], TOR[2], TOR_H, TOR_R, snow());
};

/** the church: a nave with a slate roof and a tall square tower with corner pinnacles */
const church = (b: Batch) => {
  const [x, , z] = CHURCH, st = churchStone();
  b.add(boxGeo(V(x - 3.5, 0, z - 3.5), V(x + 3.5, 26, z + 3.5), 3), st);
  b.add(boxGeo(V(x - 3.9, 26, z - 3.9), V(x + 3.9, 27, z + 3.9), 3), st);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(boxGeo(V(x + dx * 3.3 - 0.5, 27, z + dz * 3.3 - 0.5), V(x + dx * 3.3 + 0.5, 30, z + dz * 3.3 + 0.5), 2), st);
  for (const dy of [9, 16, 22]) b.add(boxGeo(V(x - 0.7, dy, z + 3.5), V(x + 0.7, dy + 2.6, z + 3.62)), lam("louvre044", () => ({ color: "#2e2a30" })));
  // the nave east of the tower
  const nx0 = x + 3.5, nx1 = x + 30, nz0 = z - 5.5, nz1 = z + 5.5;
  b.add(boxGeo(V(nx0, 0, nz0), V(nx1, 10, nz1), 3), st);
  const roof = new THREE.BufferGeometry();
  const P = [nx0, 10, nz0 - 0.5, nx1 + 0.5, 10, nz0 - 0.5, nx1 + 0.5, 15, z, nx0, 15, z, nx0, 10, nz1 + 0.5, nx0, 15, z, nx1 + 0.5, 15, z, nx1 + 0.5, 10, nz1 + 0.5];
  roof.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); roof.setIndex([0, 2, 1, 0, 3, 2, 4, 6, 5, 4, 7, 6]); roof.computeVertexNormals();
  b.add(roof, slate());
  for (const xx of [nx1]) { const gab = new THREE.BufferGeometry(); gab.setAttribute("position", new THREE.Float32BufferAttribute([xx, 10, nz0, xx, 10, nz1, xx, 15, z], 3)); gab.computeVertexNormals(); b.add(gab, st); }
  for (let k = 0; k < 5; k++) b.add(boxGeo(V(nx0 + 3 + k * 5, 3, nz1 - 0.02), V(nx0 + 4.4 + k * 5, 7.5, nz1 + 0.06)), lam("churchWin044", () => ({ color: "#3a4256" })));
  // the churchyard wall
  b.add(boxGeo(V(x - 26, 0, z + 26), V(x + 34, 1.0, z + 26.6), 2), st);
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): void => {
  const b = new Batch(), r = rng(4404);
  setSightLines([]);
  ground(b);
  church(b);
  // the Tor's tower
  const ty = TOR_H - 0.3;
  b.add(boxGeo(V(TOR[0] - 4, ty - 1, TOR[2] - 4), V(TOR[0] + 4, ty + 22, TOR[2] + 4), 3), churchStone());
  setSightLines(rays);
  // the town north of the hill: rows of houses facing south
  let k = 0;
  for (const z of [-76, -100, -124]) for (let x = -64; x <= 110; x += 13 + r() * 3) {
    if (Math.abs(x - CHURCH[0]) < 40 && z > -110) continue;
    house(b, x + r() * 2, z, 0, 9, 8, [7, 8.4, 9.8][k % 3], k, 0);
    k++;
  }
  // the grafted thorns in the gardens and the churchyard thorn
  GRAFTS.forEach(([x, z], i) => addThorn(b, x, 0, z, 1.5 + 0.25 * (i % 3), 300 + i, true));
  addThorn(b, CYT[0], 0, CYT[2], 1.4, 77, true);
  // bare winter trees on the levels and the lower slopes (never on the crown, the paths or in the town)
  for (let i = 0; i < 90; i++) {
    const x = -180 + r() * 380, z = -60 + r() * (SHORE - 4 + 60);
    const d = Math.hypot(x, z);
    if (d < HILL_R * 0.72 || (d < HILL_R + 4 && z > 0 && x > -16 && x < 18)) continue;
    if (Math.abs(x - CYT[0]) < 18 && z < -50) continue;
    addThorn(b, x, Math.max(0, HILL_H * (1 - (d * d) / (HILL_R * HILL_R)) - 0.3), z, 1.8 + r() * 1.2, 900 + i, false, i % 3 ? bark() : barkDark());
  }
  // dark evergreens in clumps
  for (let i = 0; i < 40; i++) {
    const x = -260 + r() * 520, z = -200 + r() * 240;
    const d = Math.hypot(x, z);
    if (d < HILL_R + 6 || (z < -60 && z > -135 && x > -75 && x < 125)) continue;
    prop(b, kit, "tree_cone", x, 0, z, 7 + r() * 6, r() * 6);
  }
  b.build(root);
  // the water of the flooded levels, south of the bank
  const w = new THREE.PlaneGeometry(1400, 700, 1, 1); w.rotateX(-Math.PI / 2); w.translate(0, WATER_Y, SHORE + 350);
  const uv = w.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1400 / 9, uv.getY(i) * 700 / 9);
  const wm = new THREE.Mesh(w, water()); wm.receiveShadow = true; root.add(wm);
  setSightLines([]);
};
