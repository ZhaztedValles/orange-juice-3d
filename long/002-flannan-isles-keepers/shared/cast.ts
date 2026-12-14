// The Flannan Isles Mystery: the shared cast. Every chapter draws its people from these presets so faces, clothes and
// caps stay identical across the six chapters. A preset is a Char: the engine outfit, a fixed identity number `i`
// (it picks the head shape and the blink timing, so the same `i` = the same face everywhere), a drawing-cache key, a
// card scale and a default expression. Stage them with put() (or the engine's person() / blob() with who(c)).
// The island, the lighthouse and its rooms are in island.ts and rooms.ts, the ships in ships.ts, small props in props.ts.
import { INK, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../../src/engine/toon";
import { CamInfo, Stage, Who, person, blob, lidAt, viewOf } from "../../../src/engine/cards";

export type Char = { i: number; okey: string; o: Outfit; scale: number; expr: Expr };
const C = (i: number, okey: string, o: Outfit, expr: Expr = "neutral", scale = 1): Char => ({ i, okey, o, expr, scale });

// ---------------- palette ----------------
export const NAVY = "#24304f";          // lighthouse service uniform (jacket, trousers, peaked cap)
export const BRASS = "#e2b84a";         // uniform buttons
export const OIL = "#e3b23c";           // oilskins (waterproof coat and trousers)
export const OIL_DARK = "#c4922c";
export const TWEED = "#7a6448";         // McArthur's brown wool jacket
export const SHIRT = "#efe9dc";
const DARK = "#2a1f1c", BROWN = "#6a4228", GINGER = "#b5653f", GREY = "#b9b4ac", WHITE_HAIR = "#ebe7df";

// ---------------- the three keepers on the rock (December 1900) ----------------
/** James Ducat, Principal Keeper: navy uniform with brass buttons, navy peaked cap, full brown beard, stout */
export const DUCAT = C(300, "ducat", { jacket: NAVY, pants: NAVY, boots: INK, hat: "cap", cap: NAVY, lapels: NAVY, collar: NAVY, buttons: BRASS,
  beard: "#5a4030", moustache: "#5a4030", locks: "#5a4030", lockLen: 0.2, skin: SKINS[1], build: "stout", brow: 1.2 }, "neutral");
/** Ducat in his oilskins (going out to the west landing): yellow waterproofs over the uniform, same cap */
export const DUCAT_OIL = C(300, "ducatOil", { ...DUCAT.o, jacket: OIL, pants: OIL_DARK, lapels: OIL, collar: OIL_DARK, buttons: "#8a6a20" }, "neutral");
/** Thomas Marshall, Assistant Keeper: navy uniform and cap, slim, brown hair, a neat brown moustache */
export const MARSHALL = C(301, "marshall", { jacket: NAVY, pants: NAVY, boots: INK, hat: "cap", cap: NAVY, lapels: NAVY, collar: NAVY, buttons: BRASS,
  moustache: BROWN, locks: BROWN, lockLen: 0.25, skin: SKINS[0] }, "smile");
/** Marshall in his oilskins */
export const MARSHALL_OIL = C(301, "marshallOil", { ...MARSHALL.o, jacket: OIL, pants: OIL_DARK, lapels: OIL, collar: OIL_DARK, buttons: "#8a6a20" }, "smile");
/** Donald McArthur, the Occasional Keeper (not in uniform): brown tweed jacket, dark waistcoat, no cap, ginger hair and moustache */
export const MCARTHUR = C(302, "mcarthur", { jacket: TWEED, pants: "#3b3f52", boots: "#3a2a20", hat: "hair", hair: GINGER, locks: GINGER, lockLen: 0.3,
  lapels: "#3a3030", moustache: GINGER, skin: SKINS[2], brow: 1.3 }, "stern");
/** McArthur in his shirt sleeves (how Muirhead believed he went out): white shirt, dark waistcoat */
export const MCARTHUR_SHIRT = C(302, "mcarthurShirt", { ...MCARTHUR.o, jacket: SHIRT, lapels: "#3a3030", buttons: "#d8d2c4" }, "nervous");
/** Joseph Moore, the fourth keeper (ashore in December, the first to land on the 26th): navy uniform and cap, clean-shaven, dark hair, young */
export const MOORE = C(303, "moore", { jacket: NAVY, pants: NAVY, boots: INK, hat: "cap", cap: NAVY, lapels: NAVY, collar: NAVY, buttons: BRASS,
  locks: DARK, lockLen: 0.2, skin: SKINS[0] }, "neutral");
/** Moore in oilskins (rowing ashore in spray, searching the island) */
export const MOORE_OIL = C(303, "mooreOil", { ...MOORE.o, jacket: OIL, pants: OIL_DARK, lapels: OIL, collar: OIL_DARK, buttons: "#8a6a20" }, "neutral");

// ---------------- the officials ----------------
/** Captain Jim Harvie of the Hesperus: dark double-breasted reefer jacket, gold buttons, peaked cap, white beard, stout */
export const HARVIE = C(304, "harvie", { jacket: "#1b2238", pants: "#1b2238", boots: INK, hat: "cap", cap: "#1b2238", lapels: "#1b2238", buttons: "#e8c45a",
  beard: WHITE_HAIR, moustache: WHITE_HAIR, locks: WHITE_HAIR, lockLen: 0.2, skin: SKINS[1], build: "stout" }, "stern");
/** Superintendent Robert Muirhead: black frock coat, grey trousers, top hat, grey hair and moustache, stout */
export const MUIRHEAD = C(305, "muirhead", { jacket: "#2b2a30", pants: "#6a6a70", boots: INK, hat: "tophat", lapels: "#3a3940", buttons: "#3a3940",
  moustache: GREY, locks: GREY, lockLen: 0.25, skin: SKINS[0], build: "stout", brow: 1.2 }, "stern");
/** Roderick MacKenzie, the gamekeeper on Lewis who watched the island: green-brown tweed, tweed cap, dark beard */
export const MACKENZIE = C(306, "mackenzie", { jacket: "#6f7a4a", pants: "#5a5040", boots: "#3a2a20", hat: "cap", cap: "#7a6a4a", lapels: "#5f6a3e",
  beard: DARK, moustache: DARK, locks: DARK, lockLen: 0.2, skin: SKINS[1] }, "neutral");
/** David Alan Stevenson, the engineer (1895-1899): grey suit, top hat, dark moustache; pose with prop "book" for his plans */
export const STEVENSON = C(307, "stevenson", { jacket: "#4a4c58", pants: "#4a4c58", boots: INK, hat: "tophat", lapels: "#e9e3d4", buttons: "#3a3940",
  moustache: DARK, locks: DARK, lockLen: 0.2, skin: SKINS[0] }, "smile");
/** George Lawson, the builder: brown work coat, flat cap, big moustache */
export const LAWSON = C(308, "lawson", { jacket: "#6b4a2e", pants: "#3b3f52", boots: "#3a2a20", hat: "cap", cap: "#5a4a3a", lapels: "#e3d6b8",
  moustache: BROWN, locks: BROWN, lockLen: 0.2, skin: SKINS[1], build: "stout" }, "grin");
/** Wilfrid Wilson Gibson, the poet (1912): tweed suit, no hat, dark hair; pose with prop "book" */
export const GIBSON = C(309, "gibson", { jacket: "#7a6a58", pants: "#5a5048", boots: "#3a2a20", hat: "hair", hair: DARK, locks: DARK, lockLen: 0.35,
  lapels: SHIRT, skin: SKINS[0] }, "smile");
/** a clerk of the Northern Lighthouse Board in Edinburgh (reads the telegram): black coat, white collar, spectacles-free, balding grey */
export const CLERK = C(310, "clerk", { jacket: "#2b2a30", pants: "#2b2a30", boots: INK, hat: "hair", hair: GREY, locks: GREY, lockLen: 0.1,
  lapels: SHIRT, moustache: GREY, skin: SKINS[0] }, "nervous");

// ---------------- the families on Lewis ----------------
/** Mary Ducat, James's wife: dark plum dress, cream bodice, brown hair */
export const MRS_DUCAT = C(311, "mrsDucat", { jacket: "#e8dcc0", dress: "#4a3550", pants: "#4a3550", boots: "#3a2a20", hat: "hair", hair: BROWN, locks: BROWN, lockLen: 0.5, skin: SKINS[1] }, "nervous");
/** the four Ducat children (v = 0..3): 0 Louisa (teen girl), 1 Robert (teen boy), 2 Annabella (girl), 3 Arthur (small boy) */
export const ducatChild = (v: number): Char => {
  const k = v % 4, girl = k === 0 || k === 2, hair = [BROWN, "#5a4030", "#8a5a36", "#5a4030"][k];
  const o: Outfit = girl
    ? { jacket: ["#e8dcc0", "#f1e6cc"][k / 2], dress: ["#5a6e8a", "#a85a5a"][k / 2], pants: ["#5a6e8a", "#a85a5a"][k / 2], boots: "#3a2a20", hat: "hair", hair, locks: hair, lockLen: 0.6, skin: SKINS[1], build: k === 0 ? "teen" : "kid" }
    : { jacket: ["#3d4a5e", "#5a4a3a"][(k - 1) / 2], pants: "#3b3f52", boots: "#3a2a20", hat: k === 1 ? "cap" : "hair", cap: "#3d4a5e", hair, locks: hair, lockLen: 0.15, lapels: SHIRT, skin: SKINS[1], build: k === 1 ? "teen" : "kid" };
  return C(340 + k, `ducatKid${k}`, o, (["nervous", "neutral", "smile", "smile"] as Expr[])[k]);
};
/** Lewis islanders (v = 0..3): 0 and 2 women in shawled dresses, 1 and 3 men in tweed with caps */
export const islander = (v: number): Char => {
  const k = v % 4;
  const o: Outfit = k % 2 === 0
    ? { jacket: ["#7a4a4a", "#4a5a6e"][k / 2], dress: ["#3a3542", "#5a4a3a"][k / 2], pants: "#3a3542", boots: "#3a2a20", hat: "hair", hair: [GREY, DARK][k / 2], locks: [GREY, DARK][k / 2], lockLen: 0.4, skin: SKINS[k / 2] }
    : { jacket: ["#6a5a44", "#4a5240"][(k - 1) / 2], pants: "#3b3f52", boots: "#3a2a20", hat: "cap", cap: ["#5a4a3a", "#3a3a44"][(k - 1) / 2], lapels: "#d8cfb8", beard: k === 3 ? GREY : undefined, moustache: k === 1 ? BROWN : GREY, locks: BROWN, lockLen: 0.15, skin: SKINS[1] };
  return C(350 + k, `isl${k}`, o, (["nervous", "neutral", "smile", "stern"] as Expr[])[k]);
};

// ---------------- crews and workmen ----------------
/** seamen (v = 0..3): navy wool jerseys, dark trousers, sea boots; 0, 2 navy caps, 1 bare head, 3 knitted cap; beards vary.
 *  The same men crew the Hesperus (Buoymaster, seamen) and, in ch3, the steamer Archtor. */
export const seaman = (v: number): Char => {
  const k = v % 4;
  const o: Outfit = { jacket: ["#2a3550", "#3a3a44", "#2f3f5e", "#3a3550"][k], pants: "#2a2a34", boots: INK, hat: k === 1 ? "hair" : "cap", cap: k === 3 ? "#8a3a3a" : "#1f2638",
    hair: BROWN, locks: [DARK, BROWN, GINGER, GREY][k], lockLen: 0.2, beard: k === 0 ? DARK : k === 3 ? GREY : undefined, moustache: k === 2 ? GINGER : undefined, skin: SKINS[k % 3] };
  return C(320 + k, `sea${k}`, o, (["stern", "neutral", "smile", "neutral"] as Expr[])[k]);
};
/** seamen in oilskins (rowing the landing boat in spray) */
export const seamanOil = (v: number): Char => { const s = seaman(v); return C(s.i, `${s.okey}Oil`, { ...s.o, jacket: OIL, pants: OIL_DARK }, s.expr); };
/** builders of 1895-1899 (v = 0..3): shirt sleeves with waistcoats, flat caps, moustaches */
export const worker = (v: number): Char => {
  const k = v % 4;
  return C(330 + k, `wrk${k}`, { jacket: ["#e9e3d4", "#c9d4e0", "#e9e3d4", "#d8cfb8"][k], pants: ["#4a4a52", "#5a4a3a", "#3b3f52", "#4a4a52"][k], boots: "#3a2a20", hat: "cap",
    cap: ["#4a4a52", "#5a4a3a", "#3a3a44", "#6a5a44"][k], lapels: ["#4a3a30", "#3a3a44", "#5a4a3a", "#3a3030"][k], moustache: k % 2 ? BROWN : DARK, locks: [DARK, BROWN, GINGER, GREY][k], lockLen: 0.15,
    skin: SKINS[k % 3] }, (["neutral", "grin", "stern", "smile"] as Expr[])[k]);
};

/** every preset, for lineups and lookups by name */
export const ALL: Record<string, Char> = {
  DUCAT, DUCAT_OIL, MARSHALL, MARSHALL_OIL, MCARTHUR, MCARTHUR_SHIRT, MOORE, MOORE_OIL, HARVIE, MUIRHEAD, MACKENZIE, STEVENSON, LAWSON, GIBSON, CLERK, MRS_DUCAT,
  ...Object.fromEntries([0, 1, 2, 3].map((v) => [`ducatChild${v}`, ducatChild(v)])),
  ...Object.fromEntries([0, 1, 2, 3].map((v) => [`islander${v}`, islander(v)])),
  ...Object.fromEntries([0, 1, 2, 3].map((v) => [`seaman${v}`, seaman(v)])),
  ...Object.fromEntries([0, 1, 2, 3].map((v) => [`seamanOil${v}`, seamanOil(v)])),
  ...Object.fromEntries([0, 1, 2, 3].map((v) => [`worker${v}`, worker(v)])),
};

// ---------------- staging ----------------
export const who = (c: Char): Who => ({ i: c.i, o: c.o, okey: c.okey });
export type PutOpts = {
  /** front-view options (mode, expr, prop, facing, look, tilt, wave ...); defaults: stand, the preset's expression, blinks */
  fo?: FrontOpts;
  /** side-view options; defaults: stand, the preset's expression, blinks */
  so?: SideOpts;
  /** draw the profile (facing screen-right; mirror = facing left) instead of the front view */
  side?: boolean; mirror?: boolean;
  /** walking along (dx, dz) at march phase `phase`: picks front / side and mirroring from the camera, legs in step */
  walk?: { dx: number; dz: number; phase: number };
  /** contact blob under the feet (default true) */
  blob?: boolean;
};
/** stage one character at (x, y, z) for camera `cam` at time t (seconds, for blinks) */
export const put = (cam: CamInfo, out: Stage, t: number, c: Char, x: number, y: number, z: number, opt: PutOpts = {}) => {
  const lid = lidAt(t, c.i);
  let view = { side: !!opt.side, mirror: !!opt.mirror }, fo: FrontOpts = { mode: "stand", expr: c.expr, blink: lid, ...opt.fo }, so: SideOpts = { mode: "stand", expr: c.expr, blink: lid, ...opt.so };
  if (opt.walk) {
    const v = viewOf(cam, x, z, opt.walk.dx, opt.walk.dz), ph = Math.round(opt.walk.phase * 16) / 16;
    view = { side: v.side, mirror: v.mirror };
    fo = { ...fo, mode: "march", phase: ph }; so = { ...so, mode: "march", phase: ph, stride: Math.max(0.3, v.fs) };
  }
  out.places.push(person(cam, who(c), x, y, z, view, fo, so, c.scale));
  if (opt.blob !== false) blob(out, x, y, z, c.scale * (c.o.build === "kid" ? 0.8 : 1));
};
