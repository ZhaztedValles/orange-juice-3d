# The Flannan Isles Mystery: shared cast, island, rooms, ships and props

Every chapter draws the same people, the same island and the same lighthouse from this folder, so faces, uniforms and
places match across the six chapters. Import from a chapter folder (`long/002-flannan-isles-keepers/ch<N>/`) as
`../shared/cast`, `../shared/island`, `../shared/rooms`, `../shared/ships` and `../shared/props`; these files import
the engine as `../../../src/engine/<module>`. Do not copy or edit them per chapter: if you need a new person, build it
in your chapter from the engine `Outfit` fields (spread a preset: `{ ...MOORE.o, ... }` with a new `okey`, same `i`
only if it is the same person).

Story time is December 1900 (ch1 opens on 26 December; ch2 goes back to the building, 1895-1899; ch6 jumps to 1912
and 1971). Cold northern winter light: grey-blue sea, low sun or overcast, short days. Night scenes (ch3: the Archtor
passing the dark island around midnight on 15 December) use the lamp switched off.

## cast.ts

A preset is a `Char = { i, okey, o, scale, expr }`: `i` fixes the head shape and the blink timing (same `i` = same
face), `okey` keys the drawing cache, `o` is the engine `Outfit`, `expr` the default expression.

| Export | Who / looks like | Chapters |
|---|---|---|
| `DUCAT` | James Ducat, Principal Keeper: navy uniform, brass buttons, navy peaked cap, full brown beard, stout | 2, 3, 5, 6 |
| `DUCAT_OIL` | Ducat in yellow oilskins (going down to the west landing) | 5, 6 |
| `MARSHALL` | Thomas Marshall, Assistant Keeper: navy uniform and cap, slim, brown moustache, smiling | 2, 3, 5, 6 |
| `MARSHALL_OIL` | Marshall in yellow oilskins | 5, 6 |
| `MCARTHUR` | Donald McArthur, Occasional Keeper: NOT in uniform: brown tweed jacket, dark waistcoat, bare ginger head, ginger moustache | 2, 3, 5, 6 |
| `MCARTHUR_SHIRT` | McArthur in his shirt sleeves (white shirt, dark waistcoat): how Muirhead believed he went out | 5, 6 |
| `MOORE` | Joseph Moore, the fourth keeper (the one who lands on 26 December): navy uniform and cap, clean-shaven, dark hair | 1, 2, 3, 4 |
| `MOORE_OIL` | Moore in oilskins (in the landing boat, searching the island in the wet) | 1, 4 |
| `HARVIE` | Captain Jim Harvie of the Hesperus: dark reefer jacket, gold buttons, peaked cap, white beard, stout | 1, 3, 4 |
| `MUIRHEAD` | Superintendent Robert Muirhead: black frock coat, grey trousers, top hat, grey moustache, stout | 5, 6 |
| `MACKENZIE` | Roderick MacKenzie, the gamekeeper on Lewis who watched the island: green tweed, tweed cap, dark beard | 2, 3 |
| `STEVENSON` | David Alan Stevenson, the engineer: grey suit, top hat, dark moustache (prop `"book"` = his plans) | 2 |
| `LAWSON` | George Lawson, the builder: brown work coat, flat cap, big moustache, stout | 2 |
| `GIBSON` | Wilfrid Wilson Gibson, the poet (1912): tweed suit, bare dark head (prop `"book"`) | 6 |
| `CLERK` | a clerk of the Northern Lighthouse Board in Edinburgh (reads the telegram): black coat, grey hair | 4 |
| `MRS_DUCAT` | Mary Ducat: dark plum dress, cream bodice, brown hair | 3, 6 |
| `ducatChild(v)` | v 0 Louisa (teen girl), 1 Robert (teen boy, cap), 2 Annabella (girl), 3 Arthur (small boy) | 3, 6 |
| `islander(v)` | v 0-3 Lewis islanders: 0, 2 women in dark dresses; 1, 3 men in tweed with caps | 3 |
| `seaman(v)` | v 0-3: navy jerseys, sea boots; caps (v 1 bare head, v 3 red knitted cap); the Hesperus crew AND the Archtor crew | 1, 3, 4 |
| `seamanOil(v)` | the same seamen in yellow oilskins (rowing the landing boat) | 1, 4 |
| `worker(v)` | v 0-3 builders of 1895-1899: shirt sleeves, waistcoats, flat caps, moustaches | 2 |
| `ALL` | every preset by name (lineups) | |
| `who(c)`, `put(cam, out, t, c, x, y, z, opts)` | staging helpers (below) | |
| `NAVY`, `BRASS`, `OIL`, `OIL_DARK`, `TWEED`, `SHIRT` | palette | |

Silhouettes: Ducat is the stout bearded one, Marshall the slim one with a moustache, McArthur the only keeper without a
cap (ginger head, brown jacket), Moore the clean-shaven young one. Yellow oilskins read at any distance.

## island.ts

`eileanMor()` returns `{ group, spots, gate, door, flag, lamp, beams, box, rock, buoy }` and the module exports
`heightAt(x, z)` (plateau ground height, `-Infinity` over the sea) and `TOP` (62, the compound ground).

Local frame: y = 0 is the sea level, x east, z south; the lighthouse tower stands on the y axis at (0, TOP, 0). The
island is about 500 x 230 m, its centre at (-40, 12); turf plateau 32-60 m above the sea on sheer grey cliffs, rising to
the knoll at 62 m. Lay your sea at y = 0 (the cliffs go down to y = -6, boulders at the foot).

| Piece | Where (`spots`, all `[x, y, z]` in the local frame) |
|---|---|
| tower (23 m, white, gallery at TOP + 23.3, black lantern and dome, top of the rod ~TOP + 30.6) | `tower` (foot), `gallery`, `lamp` (TOP + 25.6) |
| keepers' house: flat-roofed L-plan, 3.8 m high, east of the tower (x 2.4..16, z -6..11), windows, two chimneys | main door on its west face: `door`, `doorOut` (stand here to "enter") |
| compound wall (1.5 m, white) x -18..20, z -14..17; gate in the south wall between two piers | `gate`, `gateIn`, `gateOut` |
| flagstaff (10 m) inside the wall, south-west | `flagstaff` |
| engine shed for the railway winch, outside the east wall | `railEnd` |
| east landing: concrete platform at the cliff foot (top y 1.8), zigzag stair with iron railings up the cliff | `eastLanding`, `eastTop` (stair head on the turf), `eastOut` (outward unit normal [x, z]) |
| west landing (south-west coast): the same, plus a crane platform (y 12) with a black derrick, the stone block, the life buoy on a post | `westLanding`, `westTop`, `westOut`, `crane`, `rock`, `buoy` |
| the crevice with the box of ropes, about 34 m (110 ft) up the west landing cliff, on a ledge | `crevice` |
| the cliff top above the west landing (turf about 60 m up) | `westCliff` |
| the little railway (sleepers + two rails) from each stair head inland to the engine shed (the east branch runs in from the east, the west branch bends at `junction` and passes south of the compound wall) | `junction`, `railEnd` |

Movable objects (already added to the group): `gate` = the two gate leaves (pivot groups at the hinges, closed at
rotation.y = 0; open with `gate[0].rotation.y = -1.2; gate[1].rotation.y = 1.2`); `door` = the house door (pivot at its
hinge, closed at 0; open with `door.rotation.y = -1.3`); `flag` (hidden: there was no flag on 26 December; set
`visible = true` for happier days); `lamp` (the glowing lamp, unlit material: `visible = false` = the light is out);
`beams` (two additive light beams, NOINK, hidden: show them at night and sweep with `beams.rotation.y = t * k`);
`box` (the intact box of ropes in the crevice: hide it and add `ropeBox(true)` from props.ts for the smashed one),
`rock` (the stone block on the crane platform: move it to show it displaced), `buoy` (the life buoy: hide it = torn away).

## rooms.ts

`lighthouseRooms()` returns `{ group, clockHands, oilskins, chairs, lampGlow, spots }`: three rooms side by side, each
open on its +z side for the camera (the fourth wall), floor at y = 0, ceiling 2.8 m. Place the group far from the
island (e.g. at x = 5000) and show it only in interior shots.

| Room | Contents | spots |
|---|---|---|
| kitchen x -4..4, z -3..3 | range with a stove pipe and kettle (back left), table with a cloth (centre), 3 chairs, dresser with blue-rimmed plates (back right), window (back wall), wall clock above the table, door in the left (-x) wall, 3 oilskin pegs by the door, a desk (front right) with the logbook and the slate | `table`, `chairs`, `stove`, `door`, `desk`, `clock`, `pegs` |
| bunk room x 12..20 | three box beds with rumpled red check blankets thrown back (unmade), a window, a chest | `beds`, `bunks` |
| lamp room, centre x 34 | round, iron floor, glazing all round (glows sky blue, unlit), the glass lens rings in a brass frame on a pedestal, the burner, brass handrail | `lampRoom`, `lens` |

`clockHands` = [hour, minute] pivots (rotation.z, clockwise negative): freeze them for the stopped clock.
`oilskins` = the three oilskin sets on their pegs: on 26 December only ONE set hangs there (hide two).
`chairs` = the three chairs (groups standing on the floor; the overturned chair of the 1912 poem is a myth: only ch6
shows it, clearly as the poem's version). `lampGlow` = the burner flame (hidden; show it when the lamp is lit).

## ships.ts

| Export | Looks like |
|---|---|
| `hesperus()` | the lighthouse tender, 50 m: black hull, red boot-top, white deckhouse and bridge, one buff funnel with a black top, two masts; the landing boat hangs in davits on the starboard side (`userData.boat`) |
| `archtor()` | the cargo steamer, 95 m: black hull, brown deckhouses, a tall black funnel with a white band, two masts; port lights and a masthead light (`userData.lights`, unlit, NOINK) |

Both: bow toward +x, origin at the waterline amidships, deck at y = 3.2 (Hesperus) / 5.5 (Archtor). `userData.smoke` = the
funnel top in group space for your own smoke cards. Rock them yourself (`rotation.x`/`rotation.z` a degree or two).

## props.ts

| Export | Looks like |
|---|---|
| `ropeBox(broken)` | the box of ropes, 1.4 x 0.8 x 0.8 m; `true` = smashed open, lid flung aside, coils and loose ropes spilling (about 3 m across) |
| `lifeBuoy()` | red-and-white ring buoy hanging from its top |
| `rowboat()` | the 6 m landing boat with four oars (children named `"oar"`: rotate them to row); bow +x, origin at the waterline |
| `wallClock()` | round wall clock (`userData.hands`) |
| `oilskinPeg()` | a set of yellow oilskins and a sou'wester on a peg |
| `slate()` | the keepers' writing slate with chalk scribbles |

## Usage (in a chapter's cast.ts / world.ts, called like L001's `stage()`)

```ts
import { MOORE, HARVIE, seamanOil, put } from "../shared/cast";
import { eileanMor, heightAt } from "../shared/island";
import { lighthouseRooms } from "../shared/rooms";
import { hesperus } from "../shared/ships";

// world.ts constructor
const isl = eileanMor(); root.add(isl.group);                       // island at the origin, sea at y = 0
const S = isl.spots; isl.lamp.visible = false;                       // 26 December: the light is out
const rooms = lighthouseRooms(); rooms.group.position.set(5000, 0, 0); root.add(rooms.group);
rooms.oilskins[1].visible = rooms.oilskins[2].visible = false;      // only one set left
const ship = hesperus(); ship.position.set(S.eastLanding[0] + 120, 0, S.eastLanding[2] + 40); root.add(ship);

// every frame (cast stage(): cam = { pos, right }, out = { places: [], fx: [] }, t = seconds)
put(cam, out, t, MOORE, S.gateOut[0], S.gateOut[1], S.gateOut[2], { fo: { expr: "nervous" } });
const [x, z] = [S.westTop[0] + 3, S.westTop[2] - 4];
put(cam, out, t, MOORE_OIL, x, heightAt(x, z), z, { walk: { dx: 1, dz: 0, phase: t % 1 } });
```

## Gotchas

- Heads: the engine has 7 head shapes, picked by `i`; presets fix `i` (Ducat 300, Marshall 301, McArthur 302, Moore
  303, Harvie 304, Muirhead 305...), so never restage a preset with another `i`.
- The plateau is not flat: always stand people at `heightAt(x, z)` (inside the compound it is exactly `TOP`). On the
  landing stairs use the stair's own height (the steps climb 5.2 m per 8 m flight; read the flight from the spots or
  keep people on the platforms: `eastLanding`, `westLanding`, `crane`).
- The island is big (500 m): its cliffs fill a frame from up to ~800 m away. For the "lonely rock" wides keep the camera
  500-1500 m out at 20-80 m height; fog far >= 3000 m or the island greys out.
- Clothes in the wind: cards do not flap; sell the wind with spray cards, rain streaks and the sea.
- The gate and the door are separate objects: on 26 December both are CLOSED (rotation 0).
- The lantern glass and lens are transparent NOINK meshes: they never get an ink outline; the lamp is unlit (slightly
  over 1, it blooms). Hide `lamp` for the dark light of 15 December night.
- The rooms are open on +z: keep interior cameras at z > 0 looking toward -z (or sideways inside the room), y 1.2-2.4.
- Ground planes: the plateau is one mesh; never lay another ground plane over it (it flickers).
- tsc only checks `shared/` through a chapter that imports it (via the generated registry): run `npm run gen` and
  `npx tsc --noEmit` after wiring your chapter.
- Forbidden tokens of the import sandbox apply here too (docs/video-format.md); the scan is textual.
