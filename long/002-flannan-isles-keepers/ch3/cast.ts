// Chapter 3 cast: who stands where in every shot, plus the one-off effect cards (rain, spray, the officer's lantern,
// the lit windows of Christmas, the Hesperus's smoke). Shared presets come from ../shared/cast; the Archtor's officer
// is built here from a shared seaman outfit with his own face.
import { Pen, Expr, fxPuff } from "../../../src/engine/toon";
import { CamInfo, Stage, q, hh, lidAt, setStageLight } from "../../../src/engine/cards";
import { Char, put, DUCAT, MARSHALL, MCARTHUR, MOORE, HARVIE, MRS_DUCAT, ducatChild, islander, seaman } from "../shared/cast";
import {
  FPS, SHOTS, TOP, ROOMS, LX, at, SG, archPt, ARCH_BRIDGE, pierPt, hesPt, hesSea, hesLeave, heave, camAt, WORRY, V3,
} from "./story";

/** the Archtor's officer of the watch: a seaman's outfit with a peaked cap and a dark beard, his own face */
const OFFICER: Char = { i: 370, okey: "archOfficer", o: { ...seaman(0).o, hat: "cap", cap: "#1b2238", beard: "#2e2420" }, scale: 1, expr: "stern" };

// ---------------- effect drawings ----------------
const glowDisc = (p: Pen) => { for (let k = 0; k < 6; k++) p.ell(128, 128, 120 - k * 18, 120 - k * 18, `rgba(255,214,150,${0.06 + k * 0.05})`, 0); };
/** rain: thin slanted streaks, four variants cycled every two frames */
const rainDraw = (v: number) => (p: Pen) => {
  for (let k = 0; k < 46; k++) {
    const x = hh(k, v + 1) * 300 + 10, y = hh(k, v + 7) * 520 - 20, l = 30 + 40 * hh(k, v + 3);
    p.line([[x, y], [x - 0.25 * l, y + l]], "rgba(225,232,240,0.42)", 1.7, false);
  }
};

// ---------------- helpers ----------------
type Out = Stage;
const fxAt = (out: Out, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
/** spray bursting against the rocks: a puff growing and fading every `per` seconds */
const spray = (out: Out, t: number, x: number, y: number, z: number, per: number, ph: number, size = 3) => {
  const u = (((t + ph) % per) + per) % per / 1.4;
  if (u >= 1) return;
  const uq = q(u, 30), sz = size * (0.4 + 0.8 * Math.sqrt(u));
  fxAt(out, `puff${uq}`, 300, 300, (p) => fxPuff(p, uq), x, y + 0.6 * size * u, z, sz, sz, 0, true);
};
/** a smoke puff of age u (0..1) */
const puffAt = (out: Out, u: number, x: number, y: number, z: number, size: number) => {
  if (u < 0 || u >= 1) return;
  const uq = q(u, 30), sz = size * (0.5 + 0.9 * Math.sqrt(u));
  fxAt(out, `puff${uq}`, 300, 300, (p) => fxPuff(p, uq), x, y, z, sz, sz, 0, true);
};
/** rain between the camera and its look point: a few streak cards, the variant cycling (no card moves, none pops) */
const rain = (out: Out, id: number, f: number, cam: CamInfo) => {
  const c = camAt(id, f), v = Math.floor(f / 2) % 4;
  const dx = c.look[0] - cam.pos.x, dy = c.look[1] - cam.pos.y, dz = c.look[2] - cam.pos.z, d = Math.hypot(dx, dy, dz) || 1;
  for (let k = 0; k < 5; k++) {
    const s = Math.min(26, d * 0.85) * (0.4 + 0.12 * k), w = s * 1.1;
    const off = (k - 2) * 0.35 * w;
    fxAt(out, `rain${(v + k) % 4}`, 320, 512, rainDraw((v + k) % 4), cam.pos.x + (dx / d) * s + cam.right.x * off, cam.pos.y + (dy / d) * s, cam.pos.z + (dz / d) * s + cam.right.z * off, w, w * 1.6);
  }
};
const R = (x: number, z: number): V3 => at(ROOMS, x, 0, z);

// ---------------- per shot ----------------
/** 2: the morning: Ducat at the house door, Marshall strolling toward the tower, McArthur by the wall */
const morning = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, 8.0, TOP, 6.0, { fo: { expr: "smile_closed", facing: -1 } });
  const tt = (f - 100) / FPS, x = 5.6 - 0.7 * tt;
  put(cam, out, t, MARSHALL, x, TOP, 9.2, { walk: { dx: -1, dz: 0, phase: (tt * 0.9) % 1 }, so: { expr: "smile" }, fo: { expr: "smile" } });
  put(cam, out, t, MCARTHUR, 9.0, TOP, 8.9, { fo: { expr: "neutral", facing: -1, look: -1 } });
};

/** 3: Marshall chalks the readings onto the slate at the desk */
const slate = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MARSHALL, ...R(3.45, 1.25), { fo: { expr: "smile_closed", prop: "book", tilt: q(2 * Math.sin(t * 2), 4) } });
};

/** 4: Ducat copies the notes into the logbook at the table; Marshall at the desk behind */
const logbook = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, ...R(0.05, -0.55), { fo: { expr: "stern", prop: "book", tilt: q(1.5 * Math.sin(t * 1.7), 4) } });
  put(cam, out, t, MARSHALL, ...R(3.45, 1.25), { fo: { expr: "neutral", facing: -1, look: -1 } });
};

/** 5: the lamp room: McArthur polishing the lens; Ducat filling the oil fountain */
const lamp = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MCARTHUR, ...R(LX - 1.15, 1.0), { fo: { expr: "smile_closed", facing: 1, look: 1, wave: q(0.5 + 0.5 * Math.sin(t * 7), 8) } });
  put(cam, out, t, DUCAT, ...R(LX + 1.0, 1.15), { side: true, mirror: true, so: { mode: "push", pose: q(0.45 + 0.25 * Math.sin(t * 2.6), 8), expr: "stern" } });
};

/** 6: dusk: the three keepers at the gate, looking out to sea */
const lastSight = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, DUCAT, 0, TOP, 18.8, { fo: { expr: "neutral" } });
  put(cam, out, t, MARSHALL, -1.25, TOP, 19.1, { fo: { expr: "smile_closed", facing: 1 } });
  put(cam, out, t, MCARTHUR, 1.3, TOP, 19.0, { fo: { expr: "neutral", facing: -1 } });
};

/** 9: the Archtor's bridge: the lookout forward, the officer beside him, peering ahead */
const lookout = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, seaman(3), ...archPt(f, 8.6, ARCH_BRIDGE, 1.0), { blob: false, fo: { expr: "stern" } });
  put(cam, out, t, OFFICER, ...archPt(f, 7.2, ARCH_BRIDGE, -1.1), { blob: false, fo: { expr: f >= 1040 ? "nervous" : "stern", facing: 1, look: 1 } });
};

/** 12: the officer writes it in the ship's log by his lantern */
const shipsLog = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, OFFICER, ...archPt(f, 6.5, ARCH_BRIDGE, -1.5), { blob: false, fo: { expr: "stern", prop: "book", tilt: q(1.5 * Math.sin(t * 1.9), 4) } });
  const l = archPt(f, 6.9, ARCH_BRIDGE + 1.9, -0.6);
  fxAt(out, "glowLantern", 256, 256, glowDisc, l[0], l[1], l[2], 0.5, 0.5, 0, true);
};

/** 15: Moore at his door, packing the kit bag on the bench */
const packing = (t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, MOORE, ...SG(3.0, 0, 0.8), { side: true, so: { mode: "push", pose: q(0.4 + 0.3 * Math.sin(t * 3.1), 8), expr: "smile" } });
};

/** 16-17: Captain Harvie on the fore deck of the Hesperus at her pier, a seaman by the hatch */
const atPier = (id: number, t: number, cam: CamInfo, out: Out) => {
  const deck = 3.2 + heave(t, id === 17);
  put(cam, out, t, HARVIE, ...pierPt(9, deck, 1.2), { blob: false, fo: { expr: id === 17 ? "stern" : "neutral", facing: id === 17 ? 0 : -1 } });
  put(cam, out, t, seaman(1), ...pierPt(4.5, deck, -1.6), { blob: false, fo: { expr: id === 17 ? "nervous" : "smile" } });
};
/** 17: the sea breaking over the pier */
const pierSpray = (t: number, out: Out) => {
  for (let k = 0; k < 5; k++) { const p = SG(-35 + k * 4.5, 0, -25.6 + (k % 2) * 0.5); spray(out, t, p[0], 0.6, p[2], 2.2 + k * 0.3, k * 0.7, 4.5); }
  for (let k = 0; k < 4; k++) { const p = SG(-21 - k * 0.6, 0, -12 + k * 11); spray(out, t, p[0], 0.3, p[2], 2.6 + k * 0.4, k * 1.1, 3.2); }
};

/** 18: Moore waiting at his door; his profile; then at the shore in the rain */
const waiting = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f < 2028) put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { fo: { expr: "stern", look: -1 } });
  else if (f < 2058) put(cam, out, t, MOORE, ...SG(3.0, 0, 0.2), { side: true, mirror: true, so: { expr: "stern" } });
  else put(cam, out, t, MOORE, ...SG(-19.5, 0, 0), { fo: { expr: "nervous", look: -1 } });
};

/** 19: Christmas dusk: lamps in the cottage windows, a neighbour walking home */
const christmas = (f: number, t: number, cam: CamInfo, out: Out) => {
  for (const cz of [-13, 0, 13]) for (const s of [-1, 1]) {
    const p = SG(3.75, 0, cz + s * 2.0), fl = 1 + 0.04 * Math.sin(t * 5 + cz + s);
    fxAt(out, "glowWin", 256, 256, glowDisc, p[0], p[1] + 1.6, p[2], 1.7 * fl, 1.7 * fl, 0, true);
  }
  const tt = (f - 2087) / FPS, z = 24 - 0.9 * tt;
  put(cam, out, t, islander(1), ...SG(-3.5, 0, z), { walk: { dx: 0, dz: -1, phase: (tt * 0.9) % 1 }, so: { expr: "smile_closed" }, fo: { expr: "smile_closed" } });
};

/** 20: Mary Ducat and the four children at the shore, looking west for news */
const family = (f: number, t: number, cam: CamInfo, out: Out) => {
  if (f >= 2175) return; // the cut looks past them to the far rock
  put(cam, out, t, MRS_DUCAT, ...SG(-18.5, 0, 10.5), { fo: { expr: "nervous", look: -1 } });
  ([[-18.0, 11.6], [-18.3, 9.4], [-17.6, 12.4], [-17.8, 8.7]] as const).forEach(([x, z], k) => {
    const c = ducatChild(k), e: Expr = k === 3 ? "neutral" : "nervous";
    put(cam, out, t, c, ...SG(x, 0, z), { fo: { expr: e, facing: z > 10.5 ? 1 : -1 } });
  });
};

/** 21: 26 December: islanders wave the Hesperus off from the pier; smoke from her funnel */
const sailing = (f: number, t: number, cam: CamInfo, out: Out) => {
  put(cam, out, t, islander(1), ...SG(-27, 0.9, -28.4), { fo: { expr: "smile", facing: -1, wave: q(0.5 + 0.5 * Math.sin(t * 6), 6) } });
  put(cam, out, t, islander(0), ...SG(-25.5, 0.9, -28.0), { fo: { expr: "smile", facing: -1 } });
  put(cam, out, t, islander(2), ...SG(-24.2, 0.9, -28.5), { fo: { expr: "smile_closed", facing: -1, wave: q(0.5 + 0.5 * Math.sin(t * 5 + 1), 6) } });
  const h = hesLeave(f);
  for (let k = 0; k < 7; k++) {
    const age = ((f / FPS + k * 0.55) % 3.8) / 3.8;
    puffAt(out, age, h[0] + 2 + 6 * age, 12.8 + 7 * age, h[2] + 2 * age, 3.2);
  }
};

/** 22, 24: Captain Harvie and Joseph Moore on the fore deck at sea */
const onDeck = (id: number, f: number, t: number, cam: CamInfo, out: Out) => {
  const deck = 3.2 + heave(t);
  const worry = id === 24 && f >= WORRY;
  const hb = lidAt(t, HARVIE.i, id === 24 ? [(WORRY + 2) / FPS] : []);
  put(cam, out, t, HARVIE, ...hesPt(f, 9, deck, 1.2), { blob: false, fo: { expr: worry ? "nervous" : "stern", blink: hb, facing: id === 22 ? -1 : 0 } });
  put(cam, out, t, MOORE, ...hesPt(f, 9, deck, -1.2), { blob: false, fo: { expr: id === 24 ? "neutral" : f >= 2454 ? "smile_closed" : "neutral", facing: 1 } });
  // her smoke trailing aft
  const h = hesSea(f);
  for (let k = 0; k < 6; k++) { const age = ((f / FPS + k * 0.6) % 3.6) / 3.6; puffAt(out, age, h[0] + 2 + 9 * age, 12.8 + 5 * age, h[2] + 1.5 * age, 3.0); }
};

/** everything with a face in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  setStageLight(cam, s.light);
  if (id === 2) morning(f, t, cam, out);
  if (id === 3) slate(t, cam, out);
  if (id === 4) logbook(t, cam, out);
  if (id === 5) lamp(t, cam, out);
  if (id === 6) lastSight(t, cam, out);
  if (id === 9) lookout(f, t, cam, out);
  if (id === 12) shipsLog(f, t, cam, out);
  if (id === 15) packing(t, cam, out);
  if (id === 16 || id === 17) atPier(id, t, cam, out);
  if (id === 17) pierSpray(t, out);
  if (id === 18) waiting(f, t, cam, out);
  if (id === 19) christmas(f, t, cam, out);
  if (id === 20) family(f, t, cam, out);
  if (id === 21) sailing(f, t, cam, out);
  if (id === 22 || id === 24) onDeck(id, f, t, cam, out);
  if (id === 23) { const h = hesSea(f); for (let k = 0; k < 6; k++) { const age = ((f / FPS + k * 0.6) % 3.6) / 3.6; puffAt(out, age, h[0] + 2 + 9 * age, 12.8 + 5 * age, h[2] + 1.5 * age, 3.0); } }
  // rain on the Archtor's bridge and through the storm days
  if (id === 9 || (s.storm && !(id === 20 && f >= 2175))) rain(out, id, f, cam);
  return out;
};
