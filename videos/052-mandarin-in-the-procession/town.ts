// London, May 1851 (our cartoon version), the outdoor sets besides the palace of glass: the royal palace with its
// portico behind railings, a gravel road in front of it where the state coaches roll out, lawns and trees (ROAD); and
// the Thames (RIV): a stone quay with bollards, the river, the far bank with houses, and the Chinese junk moored at the
// quay: a high-sterned wooden hull with an ochre band, three masts with ribbed red-brown sails and a gangway to the
// quay. The inside of the hall and the palace of glass are built in world.ts.
import * as THREE from "three";
import { Batch, V, lam, prop, setSightLines, Kit, Ray, boxGeo, quad, house } from "../../src/engine/build";
import { rng, stoneHD, grassHD, ctex, planksHD } from "../../src/engine/paint";
import { D0, ROAD, PAL_Z, RIV, QUAY_Z, JUNK } from "./story";

export type Town = Record<string, never>;

const palStone = () => lam("palStone052", () => ({ map: stoneHD("palStone052", ["#ddd0b0", "#d5c6a4", "#e2d6b8", "#cdbd98"], "#ab9a76") }));
const doorMat = () => lam("palDoor052", () => ({ color: "#3a2a22" }));
const winMat = () => lam("palWin052", () => ({ color: "#2e3442" }));
const ironDark = () => lam("ironDark052", () => ({ color: "#2c2a30" }));
/** painted glazing: pale green-grey panes in white iron glazing bars (one tile = 1.2 x 1.2 m) */
export const glassTex = (key: string, pane: string, bar: string) => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = bar; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) {
    const j = (r() - 0.5) * 14;
    const c = new THREE.Color(pane); c.offsetHSL(0, 0, j / 255);
    g.fillStyle = "#" + c.getHexString(); g.fillRect(x * 128 + 7, y * 64 + 5, 114, 54);
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x * 128 + 14, y * 64 + 9, 30, 10);
  }
});
export const glassMat = () => lam("glass052", () => ({ map: glassTex("glassT052", "#9fbcb8", "#eeeee6") }));
export const ironWhite = () => lam("ironWhite052", () => ({ color: "#ecebe2" }));
/** both windings of a quad (seen from either side) */
export const quad2 = (b: Batch, m: THREE.Material, a: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, e: THREE.Vector3, u = 1, v = 1) => {
  b.add(quad(a, c, d, e, u, v), m); b.add(quad(e, d, c, a, u, v), m);
};
/** a junk sail: red-brown cloth with dark battens across it (one tile = the whole sail) */
const sailTex = () => ctex("sail052", 128, 256, (g) => {
  g.fillStyle = "#b8643e"; g.fillRect(0, 0, 128, 256);
  g.fillStyle = "rgba(255,230,200,0.10)"; g.fillRect(0, 0, 64, 256);
  g.fillStyle = "#3a2420";
  for (let y = 4; y < 256; y += 32) g.fillRect(0, y, 128, 6);
  g.fillRect(0, 0, 5, 256); g.fillRect(123, 0, 5, 256);
});

/** the royal palace: a long stone front at frontZ facing +z with rows of windows, a columned portico and a balustrade */
const palace = (b: Batch, cx: number, frontZ: number, w: number, h: number, n: number) => {
  const S = palStone(), d = 14, hw = w / 2;
  b.add(boxGeo(V(cx - hw, D0, frontZ - d), V(cx + hw, D0 + h, frontZ), 2), S);
  b.add(boxGeo(V(cx - hw - 0.3, D0 + h, frontZ - d - 0.3), V(cx + hw + 0.3, D0 + h + 0.7, frontZ + 0.3), 2), S);
  b.add(boxGeo(V(cx - hw - 0.2, D0 + h + 0.7, frontZ - d), V(cx + hw + 0.2, D0 + h + 1.6, frontZ - 0.3), 2), S);
  const pw = (n - 1) * 2.0 + 2.4;
  for (let x = cx - hw + 2; x < cx + hw - 1; x += 3.2) {
    if (Math.abs(x - cx) < pw / 2 + 0.8) continue;
    for (const y of [D0 + 1.8, D0 + 0.42 * h, D0 + 0.72 * h]) b.add(boxGeo(V(x - 0.6, y, frontZ - 0.08), V(x + 0.6, y + 2.2, frontZ + 0.08)), winMat());
  }
  const zf = frontZ + 3.0;
  b.add(boxGeo(V(cx - pw / 2 - 0.8, D0, frontZ), V(cx + pw / 2 + 0.8, D0 + 0.35, zf + 0.8), 1), S);
  b.add(boxGeo(V(cx - pw / 2 - 0.4, D0 + 0.35, frontZ), V(cx + pw / 2 + 0.4, D0 + 0.7, zf), 1), S);
  const ch = h * 0.72;
  for (let k = 0; k < n; k++) {
    const x = cx - (n - 1) + k * 2.0, g = new THREE.CylinderGeometry(0.42, 0.48, ch - 0.7, 18);
    g.translate(x, D0 + 0.7 + (ch - 0.7) / 2, frontZ + 2.3); b.add(g, S);
    b.add(boxGeo(V(x - 0.6, D0 + ch - 0.05, frontZ + 1.7), V(x + 0.6, D0 + ch + 0.3, frontZ + 2.9), 1), S);
  }
  b.add(boxGeo(V(cx - pw / 2, D0 + ch + 0.3, frontZ), V(cx + pw / 2, D0 + ch + 1.5, zf), 1), S);
  const py = D0 + ch + 1.5, pz = frontZ + 2.9;
  quad2(b, S, V(cx - pw / 2, py, pz), V(cx + pw / 2, py, pz), V(cx + 0.01, py + 2.0, pz), V(cx - 0.01, py + 2.0, pz));
  quad2(b, S, V(cx - pw / 2, py, pz), V(cx - 0.01, py + 2.0, pz), V(cx - 0.01, py + 2.0, frontZ), V(cx - pw / 2, py, frontZ));
  quad2(b, S, V(cx + 0.01, py + 2.0, pz), V(cx + pw / 2, py, pz), V(cx + pw / 2, py, frontZ), V(cx + 0.01, py + 2.0, frontZ));
  b.add(boxGeo(V(cx - 1.1, D0 + 0.7, frontZ - 0.1), V(cx + 1.1, D0 + 4.4, frontZ + 0.1)), doorMat());
};

/** the junk: hull along x centred on (jx, jz), deck at D0 + 0.6, the water at D0 - 1.2 */
const junk = (b: Batch, jx: number, jz: number) => {
  const H = lam("hull052", () => ({ color: "#6e3a26" })), Bd = lam("band052", () => ({ color: "#d8a43a" }));
  const deck = lam("deck052", () => ({ map: planksHD() })), mast = lam("mast052", () => ({ color: "#5a3a26" }));
  const sail = lam("sail052", () => ({ map: sailTex() })), dy = D0 + 0.6;
  b.add(boxGeo(V(jx - 10, D0 - 2.6, jz - 3), V(jx + 7, dy - 0.05, jz + 3), 1), H);
  b.add(boxGeo(V(jx - 10, dy - 0.05, jz - 3), V(jx + 7, dy, jz + 3), 2), deck);
  b.add(boxGeo(V(jx - 10.05, dy - 0.75, jz - 3.05), V(jx + 7, dy - 0.35, jz + 3.05)), Bd);
  // the high stern and the raised bow
  b.add(boxGeo(V(jx + 7, D0 - 2.6, jz - 3.3), V(jx + 12, dy + 2.6, jz + 3.3), 1), H);
  b.add(boxGeo(V(jx + 7, dy + 1.5, jz - 3.35), V(jx + 12.05, dy + 1.9, jz + 3.35)), Bd);
  b.add(boxGeo(V(jx + 6.6, dy + 2.6, jz - 3.4), V(jx + 12.4, dy + 2.9, jz + 3.4)), mast);
  b.add(boxGeo(V(jx - 13, D0 - 1.4, jz - 2.4), V(jx - 10, dy + 1.2, jz + 2.4), 1), H);
  b.add(boxGeo(V(jx - 13.05, dy + 0.3, jz - 2.45), V(jx - 10, dy + 0.7, jz + 2.45)), Bd);
  // low bulwarks along the waist
  for (const s of [-1, 1]) b.add(boxGeo(V(jx - 10, dy, jz + s * 3 - (s > 0 ? 0.15 : 0)), V(jx + 7, dy + 0.7, jz + s * 3 + (s > 0 ? 0 : 0.15))), H);
  // masts and the ribbed sails (forward of each mast, in the plane of the hull)
  for (const [mx, mh, sw] of [[-7, 13, 5.5], [-1, 18, 8], [5, 11, 4.5]] as const) {
    const g = new THREE.CylinderGeometry(0.16, 0.24, mh, 12); g.translate(jx + mx, dy + mh / 2, jz); b.add(g, mast);
    const s0 = dy + 2.4, s1 = dy + mh - 0.6;
    // a ribbed lug sail: wide foot, narrower head that rises toward the bow
    const a0 = jx + mx - sw * 0.8, a1 = jx + mx + sw * 0.2, h0 = jx + mx - sw * 0.7, h1 = jx + mx + sw * 0.1;
    quad2(b, sail, V(a0, s0, jz - 0.06), V(a1, s0, jz - 0.06), V(h1, s1 - 0.8, jz - 0.06), V(h0, s1, jz - 0.06), 1, 1);
  }
  // the gangway from the quay to the deck
  const gw = new THREE.BoxGeometry(1.0, 0.1, Math.hypot(jz - 3 - QUAY_Z, 0.6) + 0.4);
  gw.rotateX(-Math.atan2(0.6, jz - 3 - QUAY_Z)); gw.translate(jx - 4, D0 + 0.3, (jz - 3 + QUAY_Z) / 2);
  b.add(gw, deck);
};

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): Town => {
  const b = new Batch(), r = rng(1052);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const lawn = lam("lawn052", () => ({ map: grassHD() }));
  const gravel = lam("gravel052", () => ({ map: stoneHD("gravel052", ["#cdbd9c", "#c6b592", "#d3c4a4", "#bfae8a"], "#ad9c7a") }));
  const quayStone = lam("quay052", () => ({ map: stoneHD("quay052", ["#b9ae9a", "#b0a48e", "#c2b8a4", "#a89c86"], "#8a7e6a") }));
  setSightLines([]);
  // ---- the palace road: forecourt gravel, the road, lawn beyond (slabs abut; the grass ground lies 1.5 m lower) ----
  const [rx, rz] = ROAD;
  b.add(boxGeo(V(rx - 110, D0 - 1.5, PAL_Z - 30), V(rx + 110, D0 + 0.02, rz + 4), 3), gravel);
  b.add(boxGeo(V(rx - 110, D0 - 1.5, rz + 4), V(rx + 110, D0 + 0.02, rz + 60), 3), lawn);
  palace(b, rx, PAL_Z, 90, 15, 8);
  // black railings with gold tips between the forecourt and the road
  for (let x = rx - 45; x <= rx + 45; x += 0.5) b.add(boxGeo(V(x - 0.03, D0, PAL_Z + 7.0), V(x + 0.03, D0 + 1.8, PAL_Z + 7.06)), ironDark());
  b.add(boxGeo(V(rx - 45, D0 + 1.6, PAL_Z + 6.98), V(rx + 45, D0 + 1.7, PAL_Z + 7.08)), ironDark());
  setSightLines(rays);
  for (let i = 0; i < 26; i++) prop(b, kit, pick(["tree_oak", "tree_default", "tree_fat"]), rx - 90 + r() * 180, D0, rz + 16 + r() * 30, 10 + r() * 5, r() * 6);
  setSightLines([]);
  // ---- the Thames: the quay (its top at D0), the river, the far bank with houses ----
  const [vx] = RIV;
  b.add(boxGeo(V(vx - 80, D0 - 3.5, QUAY_Z - 40), V(vx + 80, D0 + 0.02, QUAY_Z), 3), quayStone);
  const wg = new THREE.PlaneGeometry(220, 90, 20, 10); wg.rotateX(-Math.PI / 2); wg.translate(vx, D0 - 1.2, QUAY_Z + 45);
  const uv = wg.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 22, uv.getY(i) * 9);
  b.add(wg, lam("river052", () => ({ color: "#6f8f98" })));
  b.add(boxGeo(V(vx - 110, D0 - 3.5, QUAY_Z + 90), V(vx + 110, D0 - 0.4, QUAY_Z + 130), 3), quayStone);
  for (let k = 0; k < 12; k++) house(b, vx - 66 + k * 12, QUAY_Z + 97, Math.PI, 10, 7, 7 + (k % 3) * 1.4, k % 4, D0 - 0.4);
  for (let x = vx - 30; x <= vx + 30; x += 6) { const g = new THREE.CylinderGeometry(0.22, 0.26, 0.7, 12); g.translate(x, D0 + 0.35, QUAY_Z - 0.6); b.add(g, ironDark()); }
  junk(b, JUNK[0], JUNK[1]);
  b.build(root);
  setSightLines([]);
  return {};
};
