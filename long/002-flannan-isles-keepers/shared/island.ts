// The Flannan Isles Mystery: Eilean Mor with its lighthouse, for every chapter. One builder:
//   eileanMor()  the island (a turf plateau 32-60 m above the sea on sheer cliffs, rising to a knoll at the
//                lighthouse), the lighthouse (white tower 23 m, gallery, lantern with the lamp), the flat-roofed
//                keepers' house attached to it, the compound wall with the gate, the flagstaff, the engine shed,
//                the east and west landings (a platform at the cliff foot, a zigzag stair up the cliff with iron
//                railings), the west landing's crane platform, the crevice with the box of ropes, the big stone
//                block and the life buoy, and the little railway from both landings up to the lighthouse.
// Local frame: y = 0 is the sea level, x east, z south, the lighthouse tower stands on the y axis. The returned
// `spots` and `heightAt()` are in this frame (add the group's position if you move it).
import * as THREE from "three";
import { Batch, V, lam, quad, boxGeo } from "../../../src/engine/build";
import { ctex, rep } from "../../../src/engine/paint";
import { NOINK } from "../../../src/engine/ink";
import { ropeBox, lifeBuoy } from "./props";

type P2 = [number, number];
type V3 = [number, number, number];
const M4 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const TAU = Math.PI * 2;
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------------- the shape of the island ----------------
/** island centre (the lighthouse knoll sits east of it) and half-axes in metres */
const CX = -40, CZ = 12, RX = 250, RZ = 115;
/** the lighthouse knoll: ground level of the compound */
export const TOP = 62;
/** angles (from +x toward +z, i.e. clockwise seen from above) of the two landings */
const TH_EAST = 0.12, TH_WEST = 2.2;
const near = (th: number, c: number, w: number) => { let d = Math.abs(((th - c + Math.PI) % TAU + TAU) % TAU - Math.PI); return Math.exp(-((d / w) ** 2)); };
/** boundary radius factor at angle th (wobbly ellipse; smooth around the landings) */
const wob = (th: number) => {
  const n = 0.07 * Math.sin(3 * th + 0.6) + 0.045 * Math.sin(7 * th + 2.1) + 0.025 * Math.sin(13 * th + 0.3);
  return 1 + n * (1 - near(th, TH_EAST, 0.12)) * (1 - near(th, TH_WEST, 0.12));
};
const boundary = (th: number): P2 => [CX + RX * wob(th) * Math.cos(th), CZ + RZ * wob(th) * Math.sin(th)];
/** cliff-top height at angle th */
const rim = (th: number) => 46 + 8 * Math.sin(2 * th + 1.1) + 4 * Math.sin(5 * th + 0.4);
/** ground height of the plateau at (x, z), or -Infinity over the sea */
export const heightAt = (x: number, z: number) => {
  const th = Math.atan2((z - CZ) / RZ, (x - CX) / RX), b = boundary(th), R = Math.hypot(b[0] - CX, b[1] - CZ), r = Math.hypot(x - CX, z - CZ) / R;
  if (r > 1) return -Infinity;
  const dl = Math.hypot(x, z);
  let h = rim(th) + (1 - r * r) * 6 + (TOP - rim(th)) * Math.exp(-((dl / 95) ** 2));
  h += 0.8 * Math.sin(x * 0.07) * Math.sin(z * 0.09);
  return h + (TOP - h) * smooth(42, 26, dl);
};

// ---------------- painted textures ----------------
const turfTex = () => ctex("fiTurf", 1024, 1024, (g, r) => {
  g.fillStyle = "#7fae4f"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,190,95,0.35)" : "rgba(98,140,62,0.35)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 120, 20 + r() * 60, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(178,150,110,0.35)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 10 + r() * 30, 6 + r() * 14, r() * 3, 0, TAU); g.fill(); }
  g.lineWidth = 2; g.lineCap = "round";
  for (let i = 0; i < 1500; i++) {
    const x = r() * 1024, y = r() * 1024, h = 6 + r() * 10;
    g.strokeStyle = r() < 0.4 ? "rgba(170,206,112,0.4)" : "rgba(82,124,48,0.45)";
    g.beginPath(); g.moveTo(x - 3, y - h); g.lineTo(x, y); g.lineTo(x + 3, y - h * 0.8); g.stroke();
  }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(150,145,135,0.8)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 4 + r() * 8, 3 + r() * 5, 0, 0, TAU); g.fill(); }
});
const cliffTex = () => ctex("fiCliff", 1024, 1024, (g, r) => {
  g.fillStyle = "#8d8a86"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 14 + r() * 22) { // strata: soft horizontal bands
    g.fillStyle = r() < 0.5 ? `rgba(70,66,70,${0.12 + r() * 0.12})` : `rgba(190,184,172,${0.1 + r() * 0.12})`;
    g.fillRect(0, y, 1024, 6 + r() * 14);
  }
  g.strokeStyle = "rgba(45,40,48,0.55)"; g.lineWidth = 3;
  for (let i = 0; i < 70; i++) { // cracks: mostly vertical joints
    let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 24; y += 20 + r() * 40; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(240,238,230,0.5)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + r() * 4, 0, TAU); g.fill(); } // bird lime
});
const wallTex = () => ctex("fiWhite", 512, 512, (g, r) => {
  g.fillStyle = "#f1ece0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,250" : "190,180,160"},0.12)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 8 + r() * 30, 0, 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(150,140,120,0.25)"; g.lineWidth = 2;
  for (let y = 32; y < 512; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
});
const concreteTex = () => ctex("fiConcrete", 256, 256, (g, r) => {
  g.fillStyle = "#b9b4a8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "220,214,200" : "120,116,108"},0.25)`; g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 8, 0, TAU); g.fill(); }
});

export type IslandSpots = {
  /** the tower foot centre and the compound ground level (TOP) */
  tower: V3; groundY: number;
  /** the gate in the compound wall (south side, between the piers) and just inside / outside it */
  gate: V3; gateIn: V3; gateOut: V3;
  /** the main door of the keepers' house (on its west face) and the spot in front of it */
  door: V3; doorOut: V3;
  /** foot of the flagstaff */
  flagstaff: V3;
  /** the lantern centre (lamp height) and the gallery floor */
  lamp: V3; gallery: V3;
  /** east landing: platform centre at the cliff foot, the top of the stair on the cliff edge, outward normal (x, z) */
  eastLanding: V3; eastTop: V3; eastOut: P2;
  /** west landing: platform, top of the stair, outward normal, the crane platform, the crevice with the box of ropes
   *  (about 34 m = 110 ft up), the big stone block, the life buoy, the cliff top above (turf torn here, 60 m) */
  westLanding: V3; westTop: V3; westOut: P2; crane: V3; crevice: V3; rock: V3; buoy: V3; westCliff: V3;
  /** a bend of the west branch (inland from the west landing) and the railway end inside the engine shed */
  junction: V3; railEnd: V3;
};
export type Island = {
  group: THREE.Group; spots: IslandSpots;
  /** the two leaves of the compound gate (pivot groups at the hinges: rotation.y opens them) and the house door */
  gate: [THREE.Group, THREE.Group]; door: THREE.Group;
  /** the flag (hidden by default: on 26 December there was none) */
  flag: THREE.Mesh;
  /** the lamp inside the lantern (unlit material; set .visible = false for a dark lighthouse) and the two light
   *  beams (additive, NOINK, hidden by default; rotate `beams.rotation.y` for the sweep) */
  lamp: THREE.Mesh; beams: THREE.Group;
  /** the west landing's movable pieces: the box of ropes in the crevice, the stone block, the life buoy */
  box: THREE.Group; rock: THREE.Mesh; buoy: THREE.Group;
};

// ---------------- the landings ----------------
type Landing = { base: V3; top: V3; out: P2; tan: P2; wallAt: (along: number) => P2 };
const landingFrame = (th: number): Landing => {
  const e = 0.004, a = boundary(th - e), b = boundary(th + e), p = boundary(th);
  let tan: P2 = [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(...tan); tan = [tan[0] / l, tan[1] / l];
  let out: P2 = [tan[1], -tan[0]];
  if (out[0] * (p[0] - CX) + out[1] * (p[1] - CZ) < 0) out = [-out[0], -out[1]];
  return { base: [p[0] + out[0] * 3, 1.2, p[1] + out[1] * 3], top: [p[0] - out[0] * 3, rim(th), p[1] - out[1] * 3], out, tan, wallAt: (s) => [p[0] + tan[0] * s, p[1] + tan[1] * s] };
};

export const eileanMor = (): Island => {
  const group = new THREE.Group(), b = new Batch(), soft = new Batch();
  const turfM = lam("fiTurfM", () => ({ map: rep(turfTex(), 1, 1) }));
  const cliffM = lam("fiCliffM", () => ({ map: rep(cliffTex(), 1, 1) }));
  const whiteM = lam("fiWhiteM", () => ({ map: rep(wallTex(), 1, 1) }));
  const concM = lam("fiConcM", () => ({ map: rep(concreteTex(), 1, 1) }));
  const iron = lam("fiIron", () => ({ color: "#2f333c" })), black = lam("fiBlack", () => ({ color: "#26262c" }));
  const wood = lam("fiWood", () => ({ color: "#7a5434" })), glassM = lam("fiPane", () => ({ color: "#5d6f96" })), trim = lam("fiTrim", () => ({ color: "#c9c2b2" }));
  const rail = lam("fiRail", () => ({ color: "#4a4440" }));

  // ---- plateau: polar grid around the island centre, UV in world metres / 24 ----
  const NA = 240, NR = 16;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const pt = (i: number, j: number): V3 => {
    const th = (i / NA) * TAU, rr = j === 0 ? 0 : Math.pow(j / NR, 0.75), bnd = boundary(th);
    const x = CX + (bnd[0] - CX) * rr * (j === NR ? 1 : 0.999), z = CZ + (bnd[1] - CZ) * rr * (j === NR ? 1 : 0.999);
    const h = j === NR ? rim(th) : heightAt(x, z);
    return [x, h, z];
  };
  for (let i = 0; i <= NA; i++) for (let j = 0; j <= NR; j++) { const [x, y, z] = pt(i % NA, j); pos.push(x, y, z); uv.push(x / 24, z / 24); }
  for (let i = 0; i < NA; i++) for (let j = 0; j < NR; j++) {
    const a = i * (NR + 1) + j, c = (i + 1) * (NR + 1) + j;
    idx.push(a, a + 1, c + 1, a, c + 1, c);
  }
  const top = new THREE.BufferGeometry();
  top.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); top.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); top.setIndex(idx);
  top.computeVertexNormals();
  // make it face up whatever the winding: flip if the first normal points down
  if ((top.attributes.normal as THREE.BufferAttribute).getY(NR) < 0) { const ix = top.index!; for (let k = 0; k < ix.count; k += 3) { const t = ix.getX(k + 1); ix.setX(k + 1, ix.getX(k + 2)); ix.setX(k + 2, t); } top.computeVertexNormals(); }
  soft.add(top, turfM);

  // ---- cliffs: rim -> a jittered middle row -> the base below the sea, straight at the landings ----
  const wallRow = (th: number, k: number): V3 => {
    const bnd = boundary(th), flat = Math.max(near(th, TH_EAST, 0.03), near(th, TH_WEST, 0.03));
    const dx = bnd[0] - CX, dz = bnd[1] - CZ, L = Math.hypot(dx, dz);
    const jit = (1 - flat) * (k === 1 ? 2.2 * Math.sin(th * 37) + 1.4 * Math.sin(th * 91) : 0);
    const push = k === 0 ? 0 : k === 1 ? (1 - flat) * 1.5 + jit : 5 * (1 - flat) + 0.3;
    const y = k === 0 ? rim(th) : k === 1 ? rim(th) * 0.45 : -6;
    return [bnd[0] + (dx / L) * push, y, bnd[1] + (dz / L) * push];
  };
  for (let i = 0; i < NA; i++) {
    const t0 = (i / NA) * TAU, t1 = ((i + 1) / NA) * TAU;
    for (let k = 0; k < 2; k++) {
      const a = wallRow(t0, k), c = wallRow(t1, k), d = wallRow(t1, k + 1), e = wallRow(t0, k + 1);
      const u0 = (i / NA) * 90, u1 = ((i + 1) / NA) * 90;
      // seen from outside: lower-left e, lower-right d, upper-right c, upper-left a (the angle runs clockwise from above)
      b.add(quad(V(...d), V(...e), V(...a), V(...c), u0, a[1] / 18, u1, e[1] / 18), cliffM);
    }
  }
  // boulders at the cliff foot
  const rr = (() => { let s = 11; return () => { s = (s * 16807) % 2147483647; return (s % 100000) / 100000; }; })();
  for (let k = 0; k < 70; k++) {
    const th = rr() * TAU; if (Math.max(near(th, TH_EAST, 0.06), near(th, TH_WEST, 0.06)) > 0.3) continue;
    const bnd = boundary(th), dx = bnd[0] - CX, dz = bnd[1] - CZ, L = Math.hypot(dx, dz), s = 2 + rr() * 5, o = 4 + rr() * 6;
    b.add(new THREE.DodecahedronGeometry(s, 0), cliffM, M4(bnd[0] + (dx / L) * o, -0.5 + rr() * 1.5, bnd[1] + (dz / L) * o));
  }

  // ---- landings: platform at the foot, zigzag stair on the cliff face, railings, a top step onto the turf ----
  const mkLanding = (th: number) => {
    const L = landingFrame(th), H = rim(th), [ox, oz] = L.out, [tx, tz] = L.tan;
    const at = (s: number, off: number, y: number): THREE.Vector3 => { const w = L.wallAt(s); return V(w[0] + ox * off, y, w[1] + oz * off); };
    const yaw = Math.atan2(-tz, tx);
    const slab = (s: number, off: number, y: number, len: number, dep: number, h: number, m: THREE.Material) => {
      const g = new THREE.BoxGeometry(len, h, dep); g.rotateY(yaw); const c = at(s, off, y); b.add(g, m, M4(c.x, c.y, c.z));
    };
    slab(0, 3.5, 0.6, 14, 6.5, 2.4, concM);                      // landing platform (top at 1.8)
    const FL = 8, nF = Math.ceil((H - 1.8) / 5.2), rise = (H - 1.8) / nF;
    for (let f = 0; f < nF; f++) {
      const dir = f % 2 ? -1 : 1, s0 = dir > 0 ? -FL / 2 : FL / 2, y0 = 1.8 + f * rise, off = 1.25;
      // steps of the flight
      const nS = 14;
      for (let k = 0; k < nS; k++) {
        const s = s0 + dir * (k + 0.5) * (FL / nS), y = y0 + (k + 1) * (rise / nS);
        slab(s, off, y - 0.12, FL / nS + 0.02, 1.4, 0.24, concM);
      }
      slab(s0 + dir * FL + dir * 0.7, off, y0 + rise - 0.12, 1.4, 1.4, 0.24, concM); // turn landing
      // iron railing on the sea side: posts + a sloping top rail
      for (let k = 0; k <= 4; k++) {
        const s = s0 + dir * k * (FL / 4), y = y0 + k * (rise / 4), p = at(s, off + 0.68, y);
        b.add(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 6), iron, M4(p.x, p.y + 0.5, p.z));
      }
      const a0 = at(s0, off + 0.68, y0 + 1.0), a1 = at(s0 + dir * FL, off + 0.68, y0 + rise + 1.0), len = a0.distanceTo(a1);
      const rg = new THREE.CylinderGeometry(0.03, 0.03, len, 6); rg.rotateZ(Math.PI / 2);
      const rq = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), a1.clone().sub(a0).normalize());
      b.add(rg, iron, new THREE.Matrix4().compose(a0.clone().add(a1).multiplyScalar(0.5), rq, V(1, 1, 1)));
    }
    return { L, H, at, slab, yaw, endS: nF % 2 ? FL / 2 + 0.7 : -FL / 2 - 0.7 };
  };
  const east = mkLanding(TH_EAST), west = mkLanding(TH_WEST);

  // west landing extras: the crane platform (a concrete ledge with a derrick), the crevice with the box of ropes
  // (about 34 m up), the stone block, the life buoy
  const W = west, craneY = 12;
  W.slab(-7.5, 2.2, craneY - 0.5, 5, 3.4, 1.0, concM);
  const cb = W.at(-8, 2.6, craneY);
  b.add(new THREE.CylinderGeometry(0.16, 0.2, 6.5, 8), black, M4(cb.x, cb.y + 3.25, cb.z));
  const jibEnd = W.at(-8, 7.5, craneY + 5.2), jibA = V(cb.x, cb.y + 1.2, cb.z), jl = jibA.distanceTo(jibEnd);
  const jg = new THREE.CylinderGeometry(0.1, 0.12, jl, 8);
  b.add(jg, black, new THREE.Matrix4().compose(jibA.clone().add(jibEnd).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), jibEnd.clone().sub(jibA).normalize()), V(1, 1, 1)));
  const crevY = 34, cv = W.at(5.5, 0.05, crevY);
  b.add(boxGeo(V(-1.1, -0.2, -0.05), V(1.1, 1.6, 0.05)), lam("fiCrevice", () => ({ color: "#2b2730" })), new THREE.Matrix4().compose(cv, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, W.yaw, 0)), V(1, 1, 1)));
  W.slab(5.5, 0.9, crevY - 0.25, 3.0, 1.8, 0.5, cliffM);       // the ledge the box sits on
  const box = ropeBox(false); const bp = W.at(5.5, 0.75, crevY); box.position.copy(bp); box.rotation.y = W.yaw; group.add(box);
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), cliffM); rock.scale.set(1.3, 0.9, 1.1);
  const rp = W.at(-6, 2.6, craneY + 0.6); rock.position.copy(rp); rock.castShadow = rock.receiveShadow = true; group.add(rock);
  const buoy = lifeBuoy(); const up = W.at(-5.2, 3.7, craneY + 0.9); buoy.position.copy(up); buoy.rotation.y = W.yaw; group.add(buoy);
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), wood, M4(up.x, craneY + 0.8, up.z));

  // ---- the railway: from each stair top inland to the junction, then up to the engine shed by the compound ----
  const railEnd: V3 = [22, TOP, 4];
  const junction: V3 = [-60, heightAt(-60, 30), 30];
  const lay = (pts: P2[]) => {
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, z0] = pts[k], [x1, z1] = pts[k + 1], len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 1.2));
      const dx = (x1 - x0) / len, dz = (z1 - z0) / len, yaw = Math.atan2(-dz, dx);
      for (let s = 0; s < n; s++) {
        const x = x0 + dx * (s + 0.5) * (len / n), z = z0 + dz * (s + 0.5) * (len / n), y = heightAt(x, z);
        if (!isFinite(y)) continue;
        const sl = new THREE.BoxGeometry(0.22, 0.1, 1.5); sl.rotateY(yaw); b.add(sl, wood, M4(x, y + 0.05, z));
        for (const side of [-0.5, 0.5]) {
          const rl = new THREE.BoxGeometry(len / n + 0.02, 0.09, 0.07); rl.rotateY(yaw);
          b.add(rl, rail, M4(x - dz * side, y + 0.14, z + dx * side));
        }
      }
    }
  };
  const inland = (Lx: ReturnType<typeof mkLanding>, k: number): P2 => { const p = Lx.at(Lx.endS, 0, 0); return [p.x - Lx.L.out[0] * k, p.z - Lx.L.out[1] * k]; };
  const eTop = inland(east, 3), wTop = inland(west, 3);
  lay([eTop, [eTop[0] - 40, eTop[1] - 4], [railEnd[0] + 8, railEnd[2]], [railEnd[0], railEnd[2]]]);
  lay([wTop, [wTop[0] + 12, wTop[1] - 12], [junction[0], junction[2]], [-24, 24], [24, 24], [24, 9]]);

  // ---- the compound: tower, house, wall with gate, flagstaff, engine shed ----
  const T = TOP;
  b.add(new THREE.CylinderGeometry(2.6, 3.2, 23, 28, 1, true), whiteM, M4(0, T + 11.5, 0));
  b.add(new THREE.CylinderGeometry(3.4, 3.4, 0.5, 28), trim, M4(0, T + 0.25, 0));       // plinth
  b.add(new THREE.CylinderGeometry(3.7, 3.0, 0.6, 28), trim, M4(0, T + 23.0, 0));       // gallery floor (corbel)
  for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU; b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 5), black, M4(Math.cos(a) * 3.55, T + 23.8, Math.sin(a) * 3.55)); }
  const ring = new THREE.TorusGeometry(3.55, 0.05, 6, 40); ring.rotateX(Math.PI / 2); b.add(ring, black, M4(0, T + 24.3, 0));
  b.add(new THREE.CylinderGeometry(2.3, 2.3, 0.9, 24), black, M4(0, T + 23.75, 0));     // lantern base
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; b.add(new THREE.BoxGeometry(0.08, 3.0, 0.08), black, M4(Math.cos(a) * 2.25, T + 25.7, Math.sin(a) * 2.25)); } // astragals
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 3.0, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#a9c4dd", transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }));
  glass.position.set(0, T + 25.7, 0); glass.layers.set(NOINK); group.add(glass);
  b.add(new THREE.ConeGeometry(2.5, 1.7, 24), black, M4(0, T + 28.05, 0));            // dome
  b.add(new THREE.SphereGeometry(0.35, 12, 8), black, M4(0, T + 29.1, 0));            // ventilator ball
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 5), black, M4(0, T + 29.9, 0));     // lightning rod
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.7, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.12, 0.7) }));
  lamp.position.set(0, T + 25.6, 0); lamp.layers.set(NOINK); group.add(lamp);
  const beams = new THREE.Group(); beams.position.set(0, T + 25.6, 0); beams.visible = false;
  const beamM = new THREE.MeshBasicMaterial({ color: "#fff2c8", transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const s of [0, Math.PI]) { const cg = new THREE.ConeGeometry(14, 260, 24, 1, true); cg.rotateZ(Math.PI / 2); cg.translate(130, 0, 0); const c = new THREE.Mesh(cg, beamM); c.rotation.y = s; c.layers.set(NOINK); beams.add(c); }
  group.add(beams);
  // door into the tower foot (south-east, from the house)
  b.add(boxGeo(V(-0.6, T, 2.9), V(0.6, T + 2.2, 3.15)), lam("fiDoorT", () => ({ color: "#3f5a46" })));

  // keepers' house: L-plan, flat roof with a parapet, attached to the tower on the east
  const HH = 3.8;
  const wing = (x0: number, z0: number, x1: number, z1: number) => {
    b.add(boxGeo(V(x0, T, z0), V(x1, T + HH, z1), 4), whiteM);
    b.add(boxGeo(V(x0 - 0.15, T + HH, z0 - 0.15), V(x1 + 0.15, T + HH + 0.45, z1 + 0.15)), trim);
    b.add(boxGeo(V(x0 - 0.1, T, z0 - 0.1), V(x1 + 0.1, T + 0.4, z1 + 0.1)), trim);
  };
  wing(2.4, -6, 16, 0.6); wing(9.5, 0.6, 16, 11);
  const win = (x: number, z: number, face: "n" | "s" | "e" | "w") => {
    const [w, d] = face === "n" || face === "s" ? [1.2, 0.12] : [0.12, 1.2], o = face === "s" ? 0.06 : face === "n" ? -0.06 : 0, ox = face === "e" ? 0.06 : face === "w" ? -0.06 : 0;
    b.add(boxGeo(V(x - w / 2 - 0.12 + ox, T + 1.05, z - d / 2 - 0.12 + o), V(x + w / 2 + 0.12 + ox, T + 2.75, z + d / 2 + 0.12 + o)), trim);
    b.add(boxGeo(V(x - w / 2 + ox * 2, T + 1.15, z - d / 2 + o * 2), V(x + w / 2 + ox * 2, T + 2.65, z + d / 2 + o * 2)), glassM);
  };
  for (const x of [4.5, 7.5, 12.5]) { win(x, -6, "n"); win(x, 0.6, "s"); }
  for (const z of [3.5, 8.5]) { win(16, z, "e"); win(9.5, z, "w"); }
  win(13, 11, "s");
  for (const [x, z] of [[6, -3], [14, 7]] as const) b.add(boxGeo(V(x - 0.5, T + HH, z - 0.4), V(x + 0.5, T + HH + 1.6, z + 0.4)), whiteM); // chimneys
  // the main door on the west face of the south wing, a leaf on a hinge pivot
  const door = new THREE.Group(); door.position.set(9.45, T, 5.4);
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 1.1), lam("fiDoor", () => ({ color: "#3f5a46" }))); leaf.position.set(0, 1.15, 0.55); leaf.castShadow = true; door.add(leaf);
  group.add(door);
  b.add(boxGeo(V(9.35, T, 5.3), V(9.55, T + 2.45, 5.4)), trim); b.add(boxGeo(V(9.35, T, 6.5), V(9.55, T + 2.45, 6.6)), trim); b.add(boxGeo(V(9.35, T + 2.35, 5.3), V(9.55, T + 2.55, 6.6)), trim);
  b.add(boxGeo(V(9.4, T + 0.02, 5.42), V(9.48, T + 2.3, 6.48)), lam("fiDoorway", () => ({ color: "#2e2a32" })));
  // compound wall (1.5 m) with gate piers on the south side
  const WX0 = -18, WX1 = 20, WZ0 = -14, WZ1 = 17, GH = 1.6;
  const wseg = (x0: number, z0: number, x1: number, z1: number) => b.add(boxGeo(V(Math.min(x0, x1) - 0.25, T, Math.min(z0, z1) - 0.25), V(Math.max(x0, x1) + 0.25, T + 1.5, Math.max(z0, z1) + 0.25), 2), whiteM);
  wseg(WX0, WZ0, WX1, WZ0); wseg(WX0, WZ0, WX0, WZ1); wseg(WX1, WZ0, WX1, WZ1); wseg(WX0, WZ1, -GH, WZ1); wseg(GH, WZ1, WX1, WZ1);
  for (const x of [-GH - 0.35, GH + 0.35]) b.add(boxGeo(V(x - 0.4, T, WZ1 - 0.4), V(x + 0.4, T + 2.1, WZ1 + 0.4)), trim);
  const gate: [THREE.Group, THREE.Group] = [new THREE.Group(), new THREE.Group()];
  [-1, 1].forEach((s, k) => {
    const g = gate[k]; g.position.set(s * GH, T, WZ1);
    for (let j = 0; j <= 6; j++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.4, 0.05), iron); bar.position.set(-s * (0.08 + j * 0.25), 0.8, 0); g.add(bar); }
    for (const y of [0.25, 1.4]) { const r2 = new THREE.Mesh(new THREE.BoxGeometry(GH - 0.05, 0.07, 0.07), iron); r2.position.set(-s * GH / 2, y, 0); g.add(r2); }
    g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; });
    group.add(g);
  });
  // flagstaff (inside the compound, south-west) with its flag (hidden)
  b.add(new THREE.CylinderGeometry(0.07, 0.11, 10, 8), trim, M4(-11, T + 5, 11));
  b.add(new THREE.SphereGeometry(0.16, 8, 6), lam("fiGold", () => ({ color: "#d9b04a" })), M4(-11, T + 10.1, 11));
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), lam("fiFlag", () => ({ color: "#2f4f9a", side: THREE.DoubleSide })));
  flag.position.set(-11 + 1.15, T + 9.2, 11); flag.visible = false; flag.castShadow = true; group.add(flag);
  // engine shed for the railway winch, outside the wall to the east
  b.add(boxGeo(V(21, T, 0), V(27, T + 3.2, 8), 3), whiteM);
  b.add(boxGeo(V(20.8, T + 3.2, -0.2), V(27.2, T + 3.5, 8.2)), lam("fiShedRoof", () => ({ color: "#5a5e68" })));
  b.add(new THREE.CylinderGeometry(0.25, 0.3, 2.4, 10), black, M4(25.5, T + 4.6, 6));

  b.build(group); soft.build(group, false);

  const ePt = east.at(0, 3.5, 1.8), wPt = west.at(0, 3.5, 1.8), eT = east.at(east.endS, -1.5, east.H), wT = west.at(west.endS, -1.5, west.H);
  const wc = west.at(-14, -3, west.H);
  const spots: IslandSpots = {
    tower: [0, T, 0], groundY: T, gate: [0, T, WZ1], gateIn: [0, T, WZ1 - 2], gateOut: [0, T, WZ1 + 2.5],
    door: [9.45, T, 5.95], doorOut: [8.2, T, 5.95], flagstaff: [-11, T, 11], lamp: [0, T + 25.6, 0], gallery: [0, T + 23.3, 0],
    eastLanding: [ePt.x, 1.8, ePt.z], eastTop: [eT.x, heightAt(eT.x, eT.z), eT.z], eastOut: east.L.out,
    westLanding: [wPt.x, 1.8, wPt.z], westTop: [wT.x, heightAt(wT.x, wT.z), wT.z], westOut: west.L.out,
    crane: [cb.x, craneY, cb.z], crevice: [bp.x, crevY, bp.z], rock: [rp.x, craneY, rp.z], buoy: [up.x, craneY, up.z],
    westCliff: [wc.x, heightAt(wc.x, wc.z), wc.z], junction, railEnd,
  };
  return { group, spots, gate, door, flag, lamp, beams, box, rock, buoy };
};
