// The Flannan Isles Mystery: the inside of the lighthouse, for chapters 2, 4 and 5 (and ch1, ch6 flash cuts).
// One builder, lighthouseRooms(), returns three rooms side by side in one group (they never see each other; the
// camera stays inside one room per shot). Every room is open on its +z side (the fourth wall) for the camera.
//   kitchen   (x -4..4, z -3..3): range stove with a pipe, the table with three chairs, a dresser with plates, the
//             window, the wall clock, three oilskin pegs by the door, the slate and the logbook on a desk
//   bunks     (x 12..20, z -3..3): three box beds with rumpled blankets, a chest, a window
//   lampRoom  (centre x 34, z 0): the round lantern room: iron floor, a ring of glazing (glowing sky), the big
//             glass lens with its brass frame around the burner, the brass handrail
// Floor at y = 0, walls 2.8 m (the lamp room glazing 1.2..3.8 m). Text-free.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../../src/engine/build";
import { ctex, rep, planksHD } from "../../../src/engine/paint";
import { NOINK } from "../../../src/engine/ink";
import { wallClock, oilskinPeg, slate } from "./props";

type V3 = [number, number, number];
const M4 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const TAU = Math.PI * 2;

const plasterTex = () => ctex("fiPlaster", 512, 512, (g, r) => {
  g.fillStyle = "#e9e1cf"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,250,240" : "170,150,120"},0.1)`; g.beginPath(); g.ellipse(r() * 512, r() * 360, 20 + r() * 50, 10 + r() * 30, 0, 0, TAU); g.fill(); }
  g.fillStyle = "#5f7a68"; g.fillRect(0, 380, 512, 132);    // painted dado (lower ~0.75 m)
  g.fillStyle = "#4a6253"; g.fillRect(0, 374, 512, 10);
});
const blanketTex = () => ctex("fiBlanket", 256, 256, (g) => {
  g.fillStyle = "#8a3a3a"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(240,220,180,0.55)"; g.lineWidth = 6;
  for (let k = 32; k < 256; k += 64) { g.beginPath(); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 256); g.stroke(); }
});
const plateTex = () => ctex("fiPlates", 256, 128, (g) => {
  g.fillStyle = "#7a5434"; g.fillRect(0, 0, 256, 128);
  for (let row = 0; row < 2; row++) for (let k = 0; k < 5; k++) {
    g.fillStyle = "#f3efe6"; g.beginPath(); g.arc(26 + k * 51, 32 + row * 64, 21, 0, TAU); g.fill();
    g.strokeStyle = "#3f6aa8"; g.lineWidth = 4; g.beginPath(); g.arc(26 + k * 51, 32 + row * 64, 15, 0, TAU); g.stroke();
  }
});

export type Rooms = {
  group: THREE.Group;
  /** the clock's hands [hour, minute] (rotation.z, clockwise negative) and the three oilskin sets (hide the missing two) */
  clockHands: THREE.Group[]; oilskins: THREE.Group[];
  /** the three kitchen chairs (each a group standing on the floor; move or tip them per shot) and the lamp's flame glow */
  chairs: THREE.Group[]; lampGlow: THREE.Mesh;
  spots: {
    /** kitchen: centre of the table top, each chair, the stove, the door (in the -x wall), the desk with the slate, the clock */
    table: V3; chairs: V3[]; stove: V3; door: V3; desk: V3; clock: V3; pegs: V3;
    /** bunk room: the three beds (centre of the mattress) and the room centre */
    beds: V3[]; bunks: V3;
    /** lamp room: centre floor, the lens centre */
    lampRoom: V3; lens: V3;
  };
};

export const lighthouseRooms = (): Rooms => {
  const group = new THREE.Group(), b = new Batch();
  const wallM = lam("fiPlasterM", () => ({ map: rep(plasterTex(), 1, 1) }));
  const floorM = lam("fiFloorM", () => ({ map: rep(planksHD(), 1, 1) }));
  const wood = lam("fiFurn", () => ({ color: "#8a5a36" })), dark = lam("fiFurnD", () => ({ color: "#5a3c24" }));
  const iron = lam("fiStove", () => ({ color: "#2b2c33" })), brass = lam("fiBrass", () => ({ color: "#d9b04a" }));
  const paneM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.86, 0.9, 1.0) });
  const room = (x0: number, x1: number, z0: number, z1: number) => {
    b.add(boxGeo(V(x0, -0.2, z0), V(x1, 0, z1 + 1.5), 3), floorM);
    b.add(boxGeo(V(x0, 0, z0 - 0.2), V(x1, 2.8, z0)), wallM);               // back wall (-z)
    b.add(boxGeo(V(x0 - 0.2, 0, z0 - 0.2), V(x0, 2.8, z1)), wallM);           // left wall
    b.add(boxGeo(V(x1, 0, z0 - 0.2), V(x1 + 0.2, 2.8, z1)), wallM);           // right wall
    b.add(boxGeo(V(x0 - 0.2, 2.8, z0 - 0.2), V(x1 + 0.2, 3.0, z1)), lam("fiCeil", () => ({ color: "#f2ede2" })));
  };
  const win = (x: number, z: number) => {
    b.add(boxGeo(V(x - 0.62, 1.0, z), V(x + 0.62, 2.3, z + 0.06)), lam("fiSash", () => ({ color: "#f4f0e6" })));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.18), paneM); p.position.set(x, 1.65, z + 0.07); p.layers.set(NOINK); group.add(p);
    b.add(boxGeo(V(x - 0.03, 1.05, z + 0.07), V(x + 0.03, 2.25, z + 0.1)), lam("fiSash", () => ({ color: "#f4f0e6" })));
    b.add(boxGeo(V(x - 0.6, 1.62, z + 0.07), V(x + 0.6, 1.68, z + 0.1)), lam("fiSash", () => ({ color: "#f4f0e6" })));
  };

  // ---- kitchen ----
  room(-4, 4, -3, 3); win(1.2, -3);
  b.add(boxGeo(V(-3.6, 0, -2.95), V(-2.2, 0.9, -2.25)), iron);                     // range
  b.add(boxGeo(V(-3.65, 0.9, -3.0), V(-2.15, 0.96, -2.2)), lam("fiRangeTop", () => ({ color: "#45464e" })));
  b.add(new THREE.CylinderGeometry(0.09, 0.09, 1.9, 10), iron, M4(-2.9, 1.9, -2.85));
  b.add(new THREE.CylinderGeometry(0.16, 0.14, 0.22, 12), lam("fiKettle", () => ({ color: "#6a6e78" })), M4(-3.2, 1.07, -2.6));
  b.add(boxGeo(V(-0.8, 0.74, -0.55), V(0.8, 0.8, 0.55)), wood);                     // table
  for (const [x, z] of [[-0.7, -0.45], [0.7, -0.45], [-0.7, 0.45], [0.7, 0.45]] as const) b.add(boxGeo(V(x - 0.04, 0, z - 0.04), V(x + 0.04, 0.74, z + 0.04)), wood);
  b.add(boxGeo(V(-0.3, 0.8, -0.2), V(0.3, 0.81, 0.2)), lam("fiCloth", () => ({ color: "#f1ece0" })));
  b.add(boxGeo(V(2.4, 0, -2.95), V(3.8, 1.0, -2.5)), dark);                         // dresser base
  b.add(boxGeo(V(2.4, 1.0, -2.95), V(3.8, 2.2, -2.85)), lam("fiPlatesM", () => ({ map: plateTex() })));
  b.add(boxGeo(V(2.35, 2.2, -2.95), V(3.85, 2.28, -2.6)), dark);
  b.add(boxGeo(V(3.0, 0, 1.4), V(3.9, 0.78, 2.4)), dark);                           // desk by the right wall
  const lg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.46), lam("fiLog", () => ({ color: "#3f2a20" }))); lg.position.set(3.45, 0.81, 2.1); lg.castShadow = true; group.add(lg);
  const sl = slate(); sl.position.set(3.45, 0.795, 1.65); sl.rotation.x = -Math.PI / 2; group.add(sl);
  const clock = wallClock(); clock.position.set(-0.6, 2.15, -2.95); group.add(clock);
  b.add(boxGeo(V(-4.0, 0, 0.9), V(-3.98, 2.2, 2.1)), lam("fiDoorIn", () => ({ color: "#3f5a46" })));  // door (left wall)
  const oilskins: THREE.Group[] = [];
  for (let k = 0; k < 3; k++) { const o = oilskinPeg(); o.position.set(-3.98, 1.85, -1.6 + k * 0.6); o.rotation.y = Math.PI / 2; group.add(o); oilskins.push(o); }
  const chairs: THREE.Group[] = [];
  for (const [x, z, yaw] of [[-1.15, 0, Math.PI / 2], [1.15, 0, -Math.PI / 2], [0, 0.95, Math.PI]] as const) {
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = yaw;
    const add = (g: THREE.BufferGeometry, px: number, py: number, pz: number) => { const m = new THREE.Mesh(g, wood); m.position.set(px, py, pz); m.castShadow = true; c.add(m); };
    add(new THREE.BoxGeometry(0.44, 0.05, 0.42), 0, 0.46, 0);
    for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]] as const) add(new THREE.BoxGeometry(0.04, 0.46, 0.04), lx, 0.23, lz);
    add(new THREE.BoxGeometry(0.44, 0.5, 0.04), 0, 0.73, 0.2);
    group.add(c); chairs.push(c);
  }

  // ---- bunk room ----
  room(12, 20, -3, 3); win(16, -3);
  const blanket = lam("fiBlanketM", () => ({ map: blanketTex() }));
  const beds: V3[] = [];
  for (const [k, x] of [12.9, 15.6, 18.3].entries()) {
    b.add(boxGeo(V(x - 0.55, 0, -2.95), V(x + 0.55, 0.5, -0.9)), dark);
    b.add(boxGeo(V(x - 0.6, 0, -3.0), V(x + 0.6, 1.1, -2.85)), dark);                  // headboard
    b.add(boxGeo(V(x - 0.5, 0.5, -2.85), V(x + 0.5, 0.62, -0.95)), lam("fiMattress", () => ({ color: "#eee6d4" })));
    // rumpled blanket: two tilted slabs, thrown back
    const g1 = new THREE.BoxGeometry(1.05, 0.08, 1.1); g1.rotateZ(0.06 * (k - 1)); b.add(g1, blanket, M4(x, 0.68, -1.55));
    const g2 = new THREE.BoxGeometry(1.0, 0.16, 0.5); g2.rotateX(0.5); b.add(g2, blanket, M4(x + 0.05, 0.75, -2.2));
    b.add(boxGeo(V(x - 0.3, 0.62, -2.82), V(x + 0.3, 0.76, -2.5)), lam("fiPillow", () => ({ color: "#f6f2ea" })));
    beds.push([x, 0.62, -1.9]);
  }
  b.add(boxGeo(V(18.6, 0, 1.6), V(19.8, 0.6, 2.4)), wood);                           // chest

  // ---- lamp room ----
  const LX = 34;
  b.add(new THREE.CylinderGeometry(2.6, 2.6, 0.2, 32), iron, M4(LX, -0.1, 0));
  b.add(new THREE.CylinderGeometry(2.6, 2.6, 1.2, 32, 1, true, Math.PI * 0.25, Math.PI * 1.5), lam("fiLantWall", () => ({ color: "#3a3d46", side: THREE.DoubleSide })), M4(LX, 0.6, 0));
  const glaze = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 2.6, 32, 1, true, Math.PI * 0.25, Math.PI * 1.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.78, 0.84, 0.98), side: THREE.DoubleSide }));
  glaze.position.set(LX, 2.5, 0); glaze.layers.set(NOINK); group.add(glaze);
  for (let k = 0; k < 12; k++) { const a = Math.PI * 0.25 + (k / 12) * Math.PI * 1.5; b.add(new THREE.BoxGeometry(0.07, 2.6, 0.07), iron, M4(LX + Math.sin(a) * 2.57, 2.5, Math.cos(a) * 2.57)); }
  // the lens: a stack of glass rings in a brass frame on a pedestal
  b.add(new THREE.CylinderGeometry(0.5, 0.7, 1.0, 16), iron, M4(LX, 0.5, 0));
  const lensM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.74, 0.86), transparent: true, opacity: 0.8, depthWrite: false });
  for (let k = 0; k < 9; k++) {
    const y = 1.2 + k * 0.2, rr = 0.95 - Math.abs(k - 4) * 0.06;
    const t = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.07, 8, 32), lensM); t.rotation.x = Math.PI / 2; t.position.set(LX, y, 0); t.layers.set(NOINK); group.add(t);
  }
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; b.add(new THREE.BoxGeometry(0.05, 2.0, 0.05), brass, M4(LX + Math.cos(a) * 1.02, 2.0, Math.sin(a) * 1.02)); }
  const ringT = new THREE.TorusGeometry(1.02, 0.04, 6, 32); ringT.rotateX(Math.PI / 2); b.add(ringT, brass, M4(LX, 3.0, 0));
  const ringB = new THREE.TorusGeometry(1.02, 0.04, 6, 32); ringB.rotateX(Math.PI / 2); b.add(ringB, brass, M4(LX, 1.0, 0));
  const rail = new THREE.TorusGeometry(2.2, 0.03, 6, 40); rail.rotateX(Math.PI / 2); b.add(rail, brass, M4(LX, 1.0, 0));
  b.add(new THREE.CylinderGeometry(0.12, 0.16, 0.5, 12), brass, M4(LX, 1.75, 0));        // burner
  const lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.1, 0.6) }));
  lampGlow.position.set(LX, 2.1, 0); lampGlow.scale.set(1, 1.6, 1); lampGlow.layers.set(NOINK); lampGlow.visible = false; group.add(lampGlow);

  b.build(group);
  return {
    group, clockHands: clock.userData.hands as THREE.Group[], oilskins, chairs, lampGlow,
    spots: {
      table: [0, 0.8, 0], chairs: [[-1.15, 0, 0], [1.15, 0, 0], [0, 0, 0.95]], stove: [-2.9, 0, -2.6], door: [-3.6, 0, 1.5], desk: [3.45, 0.8, 1.9],
      clock: [-0.6, 2.15, -2.9], pegs: [-3.9, 1.85, -1.0], beds, bunks: [16, 0, 0], lampRoom: [LX, 0, 0], lens: [LX, 2.0, 0],
    },
  };
};
