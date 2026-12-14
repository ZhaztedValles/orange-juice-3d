// The Flannan Isles Mystery: the two steamers of the story (3D, ink-outlined, cast shadows).
//   hesperus()  the Northern Lighthouse Board tender: 50 m, black hull with a red boot-top, white deckhouse and
//               bridge, one buff funnel with a black top, two masts, a davit with the landing boat
//   archtor()   the cargo steamer from Philadelphia: 95 m, black hull, red boot-top, brown deckhouses, a tall black
//               funnel with a white band, two masts with derricks, port lights (lit at night: `userData.lights`)
// Both: bow toward +x, origin at the waterline amidships (sink nothing: the hull below the waterline is not drawn
// apart from the boot-top band, so lay your sea at y = 0). `userData.smoke` = the funnel top (group space) for your
// own smoke cards.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../../src/engine/build";
import { NOINK } from "../../../src/engine/ink";
import { rowboat } from "./props";

const M4 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

/** a steamer hull of length L, beam B, freeboard F: a pointed bow, rounded stern, as one extruded shape */
const hullGeo = (L: number, B: number, F: number, depth: number) => {
  const s = new THREE.Shape(), h = L / 2, w = B / 2;
  s.moveTo(-h, 0);
  s.bezierCurveTo(-h, w * 0.9, -h * 0.85, w, -h * 0.7, w);
  s.lineTo(h * 0.55, w);
  s.bezierCurveTo(h * 0.85, w, h * 0.97, w * 0.35, h, 0);
  s.bezierCurveTo(h * 0.97, -w * 0.35, h * 0.85, -w, h * 0.55, -w);
  s.lineTo(-h * 0.7, -w);
  s.bezierCurveTo(-h * 0.85, -w, -h, -w * 0.9, -h, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: F + depth, bevelEnabled: false, curveSegments: 10 });
  g.rotateX(-Math.PI / 2); g.translate(0, -depth, 0);   // shape x -> x, shape y -> -z, extrude -> +y
  return g;
};

type ShipOpts = { L: number; B: number; F: number; hull: string; boot: string; house: string; funnel: string; funnelTop: string; band?: string; funnelH: number; masts: [number, number]; mastH: number };
const steamer = (o: ShipOpts) => {
  const g = new THREE.Group(), b = new Batch();
  const hullM = lam("shHull" + o.hull, () => ({ color: o.hull })), bootM = lam("shBoot" + o.boot, () => ({ color: o.boot }));
  const deckM = lam("shDeck", () => ({ color: "#b98f5e" })), houseM = lam("shHouse" + o.house, () => ({ color: o.house }));
  const funM = lam("shFun" + o.funnel, () => ({ color: o.funnel })), topM = lam("shFunTop" + o.funnelTop, () => ({ color: o.funnelTop }));
  const mastM = lam("shMast", () => ({ color: "#8a6a44" })), rigM = lam("shRig", () => ({ color: "#2e2a30" })), white = lam("shWhite", () => ({ color: "#f1ece0" }));
  b.add(hullGeo(o.L, o.B, o.F, 0.2), hullM);
  b.add(hullGeo(o.L * 1.002, o.B * 1.02, 0.6, 0.6), bootM, M4(0, -0.05, 0));
  b.add(hullGeo(o.L * 0.98, o.B * 0.96, 0.02, 0), deckM, M4(0, o.F - 0.01, 0));
  // bulwark rail: a thin white sheer line
  b.add(hullGeo(o.L * 1.004, o.B * 1.01, 0.18, 0), white, M4(0, o.F - 0.2, 0));
  // deckhouse + bridge amidships
  const hw = o.B * 0.32;
  b.add(boxGeo(V(-o.L * 0.12, o.F, -hw), V(o.L * 0.1, o.F + 2.4, hw)), houseM);
  b.add(boxGeo(V(o.L * 0.02, o.F + 2.4, -hw * 1.2), V(o.L * 0.1, o.F + 4.6, hw * 1.2)), houseM);
  b.add(boxGeo(V(o.L * 0.015, o.F + 4.6, -hw * 1.3), V(o.L * 0.105, o.F + 4.8, hw * 1.3)), white);
  for (let k = 0; k < 6; k++) b.add(boxGeo(V(o.L * 0.104, o.F + 3.2, -hw + k * hw * 0.4), V(o.L * 0.106, o.F + 4.1, -hw + k * hw * 0.4 + hw * 0.25)), lam("shWin", () => ({ color: "#33405c" })));
  b.add(boxGeo(V(-o.L * 0.42, o.F, -hw * 0.8), V(-o.L * 0.3, o.F + 2.0, hw * 0.8)), houseM);   // after house
  // funnel (raked slightly aft)
  const fx = -o.L * 0.04, fr = o.B * 0.12;
  const fun = new THREE.CylinderGeometry(fr, fr, o.funnelH, 18); fun.rotateZ(0.08);
  b.add(fun, funM, M4(fx, o.F + 2.4 + o.funnelH / 2, 0));
  const ftop = new THREE.CylinderGeometry(fr * 1.02, fr * 1.02, o.funnelH * 0.18, 18); ftop.rotateZ(0.08);
  b.add(ftop, topM, M4(fx - 0.08 * o.funnelH * 0.45, o.F + 2.4 + o.funnelH * 0.91, 0));
  if (o.band) { const bd = new THREE.CylinderGeometry(fr * 1.02, fr * 1.02, o.funnelH * 0.1, 18); bd.rotateZ(0.08); b.add(bd, lam("shBand" + o.band, () => ({ color: o.band! })), M4(fx - 0.08 * o.funnelH * 0.25, o.F + 2.4 + o.funnelH * 0.7, 0)); }
  // masts, stays, ventilators
  for (const mx of o.masts) {
    b.add(new THREE.CylinderGeometry(0.12, 0.2, o.mastH, 8), mastM, M4(mx * o.L, o.F + o.mastH / 2, 0));
    for (const [dx, dz] of [[0.18, 0], [-0.16, 0.45], [-0.16, -0.45]] as const) {
      const a = V(mx * o.L, o.F + o.mastH * 0.96, 0), c = V(mx * o.L + dx * o.L, o.F + 0.3, dz * o.B), len = a.distanceTo(c);
      b.add(new THREE.CylinderGeometry(0.03, 0.03, len, 4), rigM, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1)));
    }
  }
  for (const [x, z] of [[o.L * 0.14, hw * 1.1], [o.L * 0.14, -hw * 1.1]] as const) {
    b.add(new THREE.CylinderGeometry(0.25, 0.25, 1.6, 10), white, M4(x, o.F + 0.8, z));
    b.add(new THREE.SphereGeometry(0.42, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), white, M4(x, o.F + 1.6, z));
  }
  b.build(g);
  g.userData.smoke = new THREE.Vector3(fx - 0.08 * o.funnelH, o.F + 2.4 + o.funnelH, 0);
  return g;
};

export const hesperus = () => {
  const g = steamer({ L: 50, B: 8.5, F: 3.2, hull: "#24242a", boot: "#a8342e", house: "#f1ece0", funnel: "#d9b46a", funnelTop: "#24242a", funnelH: 7, masts: [0.3, -0.3], mastH: 15 });
  const boat = rowboat(); boat.scale.setScalar(0.85); boat.position.set(-8, 3.2 + 2.2, 5.0); g.add(boat);   // in the davits, starboard
  const dav = lam("shDavit", () => ({ color: "#f1ece0" }));
  for (const x of [-10.2, -5.8]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 6), dav); d.position.set(x, 3.2 + 1.7, 4.6); d.castShadow = true; g.add(d); }
  g.userData.boat = boat;
  return g;
};

export const archtor = () => {
  const g = steamer({ L: 95, B: 13, F: 5.5, hull: "#1f1f25", boot: "#8f2f2a", house: "#8a6a4a", funnel: "#1f1f25", funnelTop: "#1f1f25", band: "#f1ece0", funnelH: 11, masts: [0.32, -0.3], mastH: 22 });
  const lights: THREE.Mesh[] = [], lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.05, 0.6) });
  for (let k = 0; k < 14; k++) for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.22, 10), lm); m.position.set(-38 + k * 5.6, 3.6, s * 6.6); m.rotation.y = s > 0 ? 0 : Math.PI; m.layers.set(NOINK); g.add(m); lights.push(m);
  }
  const mast = (x: number, col: string) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial({ color: col })); m.position.set(x, 5.5 + 22.3, 0); m.layers.set(NOINK); g.add(m); lights.push(m); };
  mast(0.32 * 95, "#fff3d0");
  g.userData.lights = lights;
  return g;
};
