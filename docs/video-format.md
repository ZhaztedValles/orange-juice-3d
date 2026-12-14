# Video format

Every video is a folder `videos/<id>/`, where `<id>` matches `^\d{3}-[a-z0-9-]{3,50}$` (e.g. `000-bridge`). The number
is unique across folders. `npm run gen` scans the folders and writes the registry `src/videos.generated.ts`
(`npm run gen -- --check` exits 1 when it is stale; CI runs that). `src/Root.tsx` registers one composition per
entry with the id `oj-<id>`, 1080x1920 at 30 fps.

## Folder contract

`python tools/video_check.py videos/<id> [...]` is the gate: it prints `ok <id>` or one `<id>: <problem>` line per problem
and exits 1. A folder that does not pass is not merged or rendered. The writer may only add or change files inside
`videos/<NNN>-<slug>/`. Everything below is checked.

### Files

The folder name matches `^\d{3}-[a-z0-9-]{3,50}$`. These seven files are required:

| File | Contents |
|---|---|
| `SCRIPT.md` | The facts and the narration between `<!-- narration -->` and `<!-- /narration -->` (`tools/script_md.py`). Numbers are written as words (no digits). |
| `meta.yml` | See "meta.yml" below. |
| `Video.tsx` | `export const FRAMES = <integer literal>;` (duration at 30 fps; `audio/spec.py` reads it with the regex `export const FRAMES\s*=\s*(\d+)\s*;`, so no expressions) and `export default` a `React.FC` with no props. |
| `voice.wav` | Narration from `tools/voice.py` (mono, 24 kHz or 48 kHz). |
| `words.json` | `Word[]` (`{ w, s, e }`, seconds) from `tools/voice.py`; the registry imports it. |
| `audio.json` | Score sections and SFX events for `audio/build_mix.py` (see "`audio.json`" below). |
| `shots.json` | Shot frame ranges for `scripts/short_qa.py` (see "`shots.json`" below). |

Any other file is the video's own code or data: `.ts`, `.tsx`, `.json` modules (story timeline, world, cast, town...).
Only these extensions are allowed: `.ts .tsx .json .md .yml .wav`. Subdirectories (and symbolic links) are not allowed.

### Rules

- `meta.yml`:
  - `title`: a string of 1-100 characters;
  - `description`: a string of 1-4500 characters;
  - `tags`: a list of strings, 500 characters or fewer in total (may be empty);
  - `sources`: a list of at least 2 distinct `http(s)` URLs (same host, path and query = one source; http and https are the same; templates are exempt);
  - `template`: `true` or `false`, optional. `true` means never queued or posted; templates are exempt from the 55 s
    minimum and from `sources`.
- `FRAMES` is 1650-2100 (55-70 s at 30 fps). A template may be shorter than 55 s, never longer than 70 s. It must be
  declared exactly once, as `export const FRAMES = <int>;` in `Video.tsx`: the checker and `audio/spec.py` read it
  textually (the first match), so any other `const` / `let` / `var FRAMES`, even in a comment or with a type
  annotation, is a problem.
- `words.json`: a list of `{w, s, e}` (text and seconds) with `s < e`, `s` non-decreasing, and the last `e` no later
  than `FRAMES / 30`. The words, taken in order, equal the words of the narration after lower-casing and removing every
  character that is not a letter, digit, apostrophe or hyphen (apostrophes and hyphens at the edges of a word are
  trimmed too); words made only of punctuation are dropped on both sides. `tools/voice.py` produces this.
- `voice.wav`: 24000 Hz or 48000 Hz, and no longer than `FRAMES / 30` seconds.
- `shots.json`: `{"shots": [{"id": 1, "a": 0, "b": 130}, ...], "xfade": [[1131, 1137], ...], "planned": [[497, 497], ...]}`
  (`id`, `a`, `b` are integers; `xfade` / `planned` are optional lists of `[from, to]` frame pairs, plus an optional
  `"flash": [from, to]`; the format `scripts/short_qa.py` reads). Sorted by `a`, the shots start at 0, each `b` equals the
  next `a`, the last `b` equals `FRAMES`; ids are unique; every shot is at least 30 frames long.
- `audio.json` passes `audio.spec.validate` (see below). Missing `voice.wav` / `words.json` are reported once, as missing files.
- Sizes: `voice.wav` at most 12 MB, every other file at most 400 KB, the whole folder at most 15 MB.

### Import sandbox

The folder's code is rendered on GitHub from a public repo, so it may only import:

- `react`, `three`, `remotion`, `@remotion/three`, `@react-three/fiber`, `@react-three/postprocessing`, `postprocessing`;
- `three/examples/jsm/<path>` (no `..`);
- `../../src/engine/<module>` where `<module>` is a file in `src/engine/` (no extension; see "Engine modules");
- `./<file>`: a `.ts` / `.tsx` / `.json` file of the same folder (with or without extension), and `./words.json`.

Every `from "..."`, `export ... from "..."` and `import "..."` specifier in every `.ts` / `.tsx` file is checked (single
or double quotes; a specifier that cannot be parsed, such as a template literal or an unterminated string, is a problem;
so is a comment right after `from` / `import` / `export`). The scan is textual: any `from '...'` or `import '...'` text,
even inside a comment or a string, is checked as an import, so do not write such phrases in comments.
`three/examples/jsm/<path>` may only contain letters, digits and `_ . / -`.
These tokens are forbidden anywhere in that code, comments and string literals included: `fetch`, `XMLHttpRequest`,
`eval`, `Function`, `require`, `process` (`process.x`, `process?.x`, `process[...]`, `= process`), `import(` (also `import /*c*/ (`), `child_process`, `globalThis`, `WebSocket`,
`EventSource`, `sendBeacon`, `importScripts`, and the `fs` module (`"fs"`, `"node:fs"`, `"fs/promises"`, ...). `fetch`,
`eval`, `Function`, `require`, `globalThis`, `WebSocket` and `EventSource` are matched as whole words (`prefetch` or
`functional` are fine). Do not write them even in a comment.

### Other rules

- Output 1080x1920, 30 fps. Every pixel-sized parameter is specified at 1080x1920 and scales with `pxScale` = min(width, height) / 1080 (the output height / 1920 for any 9:16 size).
- Film grain stays off.
- Kenney CC0 models are loaded with `loadKenney(names)` / `staticFile("kenney/<name>.glb")`; they are fetched into
  `public/kenney/` by `scripts/fetch-kenney.mjs` and never committed.
- Engine modules never import from a video folder. When an engine module needs a value that differs per video, it
  takes it as a parameter (default: the bridge template's value).

## Long videos

The nightly Shorts writer never creates or edits anything under `long/` (Accept rejects it); this section is for the
long-video pipeline only. `python tools/long_check.py long/<NNN-slug> [--stage start|chapter:<N>|full]` enforces it
(stage `start`: story, scripts, voices and shared, chapters may lack code; `chapter:<N>`: chapter N's code must be
complete too; `full`, the default: every chapter complete). It prints `ok <id>` or the problems, exit 0 / 1.

A long video is a folder `long/<NNN-slug>/` (same `NNN-slug` pattern as `videos/`):

```
story.yml  SCRIPT.md  meta.yml  shared/ (*.ts, README.md)  ch1/ ... chK/
```

Nothing else is allowed (no other files or folders, no symbolic links, no subfolders in `shared/` or `ch<N>/`; the file
extensions and size limits of a Short apply, plus 120 MB for the whole folder).

- **`story.yml`**: `title`, `kind` (one of `rise`, `mystery`, `disaster`, `true-crime`, `what-if`, `heist-or-con`,
  `how-it-works`), `chapters: [{n, title, seconds}]` with `n` = 1..K in order, 5 <= K <= 8, and
  `thumbnail: {chapter, frame, lines}` (`lines`: 1-2 strings of at most 14 characters; `frame` must lie inside that
  chapter once it is coded). `posted: true|false` is optional (set once the video is public).
- **`SCRIPT.md`**: the facts, each with its source numbers in brackets, and a `## Sources` section with the numbered list
  `N. <url>` (numbers 1, 2, 3, ... without gaps, one `http(s)` URL per line; nothing else in that section).
- **`meta.yml`**: `title` (<= 100), `description` (no timestamps such as `0:00` or `12:30`: assembly adds the chapter
  list), `tags` (3-12), `sources` (>= 2 distinct URLs), `living_people` (list of names, `[]` when none; required).
  The video's ledger entry (`L<NNN>-<slug>` in `stories/ledger.yml`) lists the same people as plain names in its
  own `living_people` (it may be left out only when there are none); `long_check` compares them.
- **`shared/`**: `*.ts` / `*.tsx` modules every chapter may use, plus `README.md`. They import only engine modules
  (`../../../src/engine/<module>`), the packages a Short may use, and `./<file>` of `shared/` itself. They may not
  import a chapter or anything else.
- **`ch<N>/`**: `SCRIPT.md` (narration between the markers, as in a Short), `chapter.json` `{"n": <int>, "title": "<string>"}`
  (exactly the story.yml values), `voice.wav` (24 or 48 kHz) + `words.json` (voice 75-112 s, words matching the
  narration), and once coded `Video.tsx` (`export const FRAMES = <int>;`, declared once), its own modules,
  `audio.json`, `shots.json`. Imports: `../../../src/engine/<module>`, `./<file>`, `../shared/<file>` and the allowed
  packages; every other path (`../ch2/x`, `../../videos/...`, `../shared/../x`) is rejected. The forbidden-token scan of
  Shorts (`fetch`, `eval`, `process.`, `require`, ...) applies to chapters and `shared/` alike.
  `FRAMES = ceil((last word end + 1.5) * 30)` give or take 15, and 80-110 s (2400-3300 frames).
- Total length: the sum of the chapter voice lengths plus 1.5 s per chapter is 8:00-12:00.
- Narration comments: `<!-- ... -->` inside the narration markers is never spoken (`tools/script_md.py` removes it
  before the digit, word and voice checks).

**Living people.** `living_people` entries are a name, or `{name: <string>, aliases: [<string>, ...]}`. Narration and names
are compared after NFKC, removing invisible format characters, folding `’` / `‘` to `'`, dropping accents and lower-casing, as whole words. For the name and
each alias the checker matches the full phrase, the last word (after dropping a trailing Jr / Sr / II / III / IV / V; the
one word of a single-word name) and every word, or part of a hyphenated / apostrophe word, of 4 or more letters
(`Alexandria Ocasio-Cortez` matches Alexandria, Ocasio, Cortez and Ocasio-Cortez). Each narration line (one physical
line of the `SCRIPT.md` narration block, so keep a sentence on one line) that contains one must end with a source mark
`<!-- src a,b -->`: at least 2 different numbers, each an entry of the `## Sources` list whose host is on
`tools/sources_allowlist.yml` and which are 2 different pages. Allowlist entries match the registrable domain and any
subdomain (`wikipedia.org` matches `en.wikipedia.org`); entries starting with `.` (`.gov`, `.gov.uk`, `.gov.ph`) are
suffix matches on the host. A multi-line or unterminated comment in a narration line is a problem, and so is any
narration line with an invisible Unicode format character (zero-width space, BOM, ...) or a letter that is not Latin script (Cyrillic or Greek look-alikes), in every long video; an invisible character in a title, thumbnail line, description or `chapter.json` title is a problem too. A listed
person named in a chapter title (`story.yml`, `chapter.json`), a thumbnail line or the `meta.yml` title / description
(URLs ignored) needs at least one correctly marked narration line naming them. Source URLs (`SCRIPT.md`, `meta.yml`)
may not contain whitespace, control characters, a backslash or userinfo (`user@host`), and the host must be plain ASCII letters, digits, dots and hyphens (no percent-encoded or fullwidth look-alikes); `video_check` applies the same rule.

**Engine and rendering.** `npm run gen` registers every chapter as the composition `ojl-<NNN-slug>-ch<N>`, 1920x1080 at
30 fps, wrapped in `WithLongOverlay`: phrase subtitles (1-2 lines, Poppins, bottom of frame; never one word) from
`words.json`, and a "CHAPTER n / title" card from `chapter.json` for the first 3 s. Keep faces and the action out of the
bottom 20 % of the frame, where the subtitles sit.

- The chapter renders its own `ThreeCanvas width={1920} height={1080}`. three.js `fov` is vertical, so a Short's
  framing needs about 0.56x its fov in 16:9 for the same long-side view, then per-key re-framing.
- Engine pixel sizes (ink, lens blur, grain, card rim) scale by `pxScale(width, height) = min(width, height) / 1080`,
  so they are specified at the 1080-px short side and equal the Shorts' pixel values at 1920x1080. A bloom MIP chain is
  sized for a fixed 1080-px short side.
- `python tools/render_plan.py --long-chapter long/<NNN-slug>/ch<N>` plans the render; `render-long.yml` renders it,
  uploads a passing chapter to the `long-parts` release, records passed / held in `state/render-long/<NNN-slug>.json`
  and dispatches `assemble-long.yml` once every chapter has passed (its 2-hourly sweep re-dispatches renders that never
  happened). `long/000-sample/ch1` is the bridge Short re-framed as the sample chapter (a render sample, not a
  long video: it has no `story.yml` and is not checked by `long_check`). `long/001-napoleon-rise` is the worked example.

## `audio.json`

`python audio/build_mix.py videos/<id> out/<id>` turns `voice.wav` + `words.json` + `audio.json` into the soundtrack:
`mix.wav` (48 kHz stereo 24-bit, exactly `round(FRAMES / 30 * 48000)` samples), `stem_voice.wav`, `stem_music.wav`,
`stem_sfx.wav` (32-bit float, master gain applied, before the limiter) and `mix_report.json`
`{lufs, true_peak_db, samples}`. It runs `audio/spec.py`'s `validate` first and exits 1 listing the problems.

```json
{
  "music": [ {"from": 0.0, "to": 4.2, "mood": "hook"}, {"from": 4.2, "to": 30.0, "mood": "playful"},
             {"from": 30.0, "to": 34.6, "mood": "tension"}, {"from": 34.6, "to": 37.5, "mood": "none"},
             {"from": 37.5, "to": 67.5, "mood": "warm"} ],
  "key": "Bb", "bpm": 120,
  "sfx": [ {"t": 34.62, "kind": "bolt_snap", "gain_db": 0, "pan": 0.0},
           {"t": 36.4, "kind": "splash_big", "gain_db": -2, "pan": -0.2},
           {"t": 0.0, "kind": "breeze", "dur": 8.0, "gain_db": -10} ]
}
```

Rules (`DUR = FRAMES / 30`):
- Every number is a finite JSON number (no `NaN` / `Infinity`).
- `music` sections cover 0..DUR with no gaps or overlaps (edges match within half a frame, 1/60 s). `mood` is one of `hook`, `playful`, `march`, `warm`,
  `tension`, `mystery`, `sad`, `none` (silence).
- `key`: `C C# Db D D# Eb E F F# Gb G G# Ab A A# Bb B` (major; the minor moods use its relative minor).
  `bpm`: 60..180.
- `sfx` events: `t` in [0, DUR); `kind` from the list below; `dur` (> 0, `t + dur` <= DUR + 1/60) is required for the kinds marked
  (dur) and not allowed for the others; `gain_db` in [-30, 6] (default 0); `pan` in [-1, 1] (default 0). No other fields: the rng
  (seeded with the event's index) and `dur` are the only arguments passed.
- SFX kinds (`audio.spec.SFX_KINDS`: the public functions defined in `audio/sfx_gen.py` that take an `r` parameter
  and whose parameters other than `r` / `dur` all have defaults): `applause` (dur), `bird_chirps` (dur), `bolt_snap`, `bolt_strain` (dur), `boot`, `breeze` (dur),
  `chain_groan` (dur), `chain_whip`, `clink` (dur), `column_stomp`, `creak` (dur), `crickets` (dur),
  `flag_flutter` (dur), `hammer_hit`, `oof`, `push_thump`, `rattle` (dur), `splash_big`, `stroll_step`,
  `swing_squeak`, `timber_tear` (dur), `water_bed` (dur), `whoa` (dur), `whoosh` (dur), `wood_crack`.
  A sound running past the end of the video is cut off.

Moods (`audio/score.py`, all notes generated from a seed = the video number, on `instruments.py` voices):
`hook` glock motif + snare pickup (2 bars), `playful` pluck bass on 1 and 3 + glock tune on I-V-vi-IV, `march`
oompah tuba / horns + snare + fife tune, `warm` pad + vibes arpeggio, `tension` minor pad + timpani on every beat
with a crescendo, `mystery` tremolo vibes + low pad (sparse), `sad` slow music box + pad, `none` silence. Each section
starts on its own downbeat and fades out over 0.25 s past its end (the crossfade); the score goes through a small
room (rt60 0.6 s).

Mix: first `tame_voice_peaks` removes the voice's transient peaks (Kokoro emits half-cycle spikes at sentence
onsets): wherever its 4x-oversampled peak passes a ceiling, the gain dips with a 1 ms look-ahead and returns to 1 over
15 ms; the ceiling is set so that after the master gain the voice alone peaks at -2.8 dBTP. Nothing else touches the
voice. Then, with the tamed voice's integrated loudness `Lv`, music is ducked -3 dB while words are spoken (0.08 s before to
0.12 s after each word) and then set to `Lv - 10.4` LUFS integrated (measured after the duck, as the bridge's final stems were), SFX are summed and set to `Lv - 13.7`; these are
the bridge's stem balance (voice -15.4, music -25.8, sfx -29.1 LUFS; `MUSIC_BELOW_VOICE_DB`, `SFX_BELOW_VOICE_DB` in
`audio/build_mix.py`). The voice gets no EQ or compression. One master gain brings the sum to -14.0 LUFS integrated, then a true-peak
limiter (ceiling -2.0 dBTP) keeps it 1 dB under -1 dBTP, headroom for AAC overshoot in the encoded mp4.

## Engine modules

`videos/000-bridge/` is the reference video. What it owns: `Video.tsx` (post chain, crossfades, flash), `story.ts`
(timeline, story physics, cameras, DOF, `D0`, `FPS`, `TOTAL`), `world.ts` (the scene: sky, river, bridge, swing, smoke,
clouds, Kenney list), `town.ts` (`buildTown`, `flagTex`, church, mill, park), `cast.ts` (who stands where per shot,
swing, officer, one-off effects, `SU_SWING`).

Engine exports a video may use, one per line:

### `src/engine/math.ts`
- `clamp01(x)`: clamp to 0..1.
- `smooth(x)`: smoothstep of x clamped to 0..1.
- `easeOut(u)`: quartic ease-out on 0..1.

### `src/engine/captions.ts`
- `Word`: `{ w: string; s: number; e: number }`, one spoken word with start / end in seconds.
- `wordAt(words, t)`: index of the word to show at t seconds, or -1 (shows until the next start; hides at e + 0.15 before a pause over 0.40 s; last word until e + 0.30).
- `cleanWord(w)`: the word as captioned (outer punctuation stripped except `'` and `-`, case kept).

Captions are not a video's job: `src/Root.tsx` wraps every video in `WithCaptions` (`src/engine/WithCaptions.tsx`, overlay in
`CaptionsOverlay.tsx`; Poppins Bold from `public/fonts/`), driven by `words` from the registry (null = no captions). Input props:
`{"captions": false}` turns them off (writer review stills); `{"__testWords": Word[]}` overrides the words and is test-only.

### `src/engine/kit.ts`
- `loadKenney(names)`: load Kenney models from `public/kenney/` once per name list, as a `Kit` (missing ones left out).
- `kenneyUrl(name)`: `staticFile("kenney/<name>.glb")`.

### `src/engine/build.ts`
- `Kit`: name -> Kenney scene root.
- `V(x, y, z)`: shorthand for `new THREE.Vector3`.
- `lam(key, make)`: cached two-tone Lambert material by key.
- `quad(a, b, c, d, u1?, v1?, u0?, v0?)`: one textured quad geometry.
- `tri(a, b, c)`: one triangle geometry.
- `boxGeo(min, max, tile?, bottom?)`: axis-aligned box geometry with world-scale UVs.
- `Batch`: collects geometry by material and merges it into one static mesh per material (`add`, `addObject`, `build`).
- `Strand`: box-section (or chain-link) tube rebuilt along a path every frame (chains, rails, ropes).
- `Ray`: a sight line `{ o, d, len, core }` that props and houses keep clear.
- `setSightLines(rays)`: set the sight lines `prop()` / `house()` test against (clear with `[]` after building).
- `prop(batch, kit, name, x, y, z, h, yaw?)`: place a Kenney model scaled to height h (trees / hedges / banners drawn as cartoon versions); skipped when it blocks a sight line.
- `kitClone(kit, name, h)`: a Kenney model (or cartoon plant) as its own object, for foreground framing.
- `roofMat(col)`: painted roof-tile material (slate for `#8f97a8`).
- `house(batch, x, z, yaw, w, d, h, style, y = 6.0)`: gabled house with painted facades and 3D trim; skipped when it blocks a sight line.

### `src/engine/paint.ts`
- `rng(seed)`: deterministic random generator.
- `ctex(key, w, h, draw)`: cached canvas texture painted by `draw(ctx, rng)`.
- `rep(tex, x, y)`: set a texture to repeat x by y.
- `jit(r, hex, dv?, dh?, ds?)`: per-tile colour jitter.
- `grass()`, `cobble()`, `stone(key?, cols?)`, `planks()`, `beam()`, `water()`, `bed()`, `roof(col)`, `brick()`, `chainTex()`: base painted textures.
- `facade(key, wm, hm, style)`: plaster / brick facade with windows, doors, timber frame.
- `planksHD()`, `beamHD()`, `stoneHD(key?, cols?, mortar?)`, `cobbleHD()`, `roofHD(col, slate?)`, `grassHD()`, `facadeHD(key, wm, hm, style)`, `chainHD()`: high-detail versions for close shots.
- `waterMarks(key, nCrest, nGlint)`, `waterNear()`, `waterFar()`: wave-crest and glint overlays for water.
- `CLOUD_DAY`, `CLOUD_GOLD`: cloud palettes.
- `cloudHD(seed, pal?)`: painted cloud card texture.

### `src/engine/shade.ts`
- `TONE`: two-tone world shading uniforms (shared, kept in sync with the light preset).
- `CHAR`: character-card uniforms (kept in sync with the light preset).
- `LFB`: patched `lights_fragment_begin` shader chunk (sun visibility written once).
- `twoTone(material, liftK?)`: turn a Lambert / Phong material into the two-tone toon look.
- `untone(color, out?)`: linear colour that the Neutral tone map turns into the given on-screen colour.

### `src/engine/lights.ts`
- `LightPreset`, `LIGHTS`: sun position and colour, two-tone and card shading, sky / fog, shadow bias presets for `day` and `golden`.
- `WorldLook`, `LOOK`: sky stops, water, bounce, saturation and cloud colours for `day` and `golden`.

### `src/engine/cardshade.ts`
- `GRAD_K`, `GRAD_KB`, `TINT_K`: card side-gradient and tint strengths.
- `CARD_K`: card shader uniforms (`uPx` = pxScale(width, height), set per draw).
- `cardShade(material)`: lit flat character card material (tint, bright floor, gradient toward the sun).
- `blobMaterial(map)`: multiply material for contact blobs.

### `src/engine/cards.ts`
- `Req`, `Pool`: canvas pool, one canvas per distinct drawing key per frame (`req`, then `flush`).
- `SU`: metres per character design unit (1000 units = 2.16 m).
- `Actor`: lit character card mesh (yaw billboard, receives shadows, NOINK layer).
- `Fx`: unlit effect card (cut-out, soft, or multiply ground blob).
- `Place`, `FxPlace`, `Stage`: what a cast module returns per frame (characters and effect cards with positions).
- `CamInfo`: camera position, right vector, optional sun direction.
- `setStageLight(cam, light)`: call before staging a frame: picks up the scene's sun and the `day` / `golden` preset.
- `hh(i, s?)`: deterministic hash in 0..1 per index.
- `q(v, n?)`: quantise a value (keeps drawing keys shareable).
- `light2D(cam, mirror)`: canvas angle the sun comes from on a card, in 45-degree steps.
- `viewOf(cam, x, z, dx, dz)`: front / side view, mirroring and foreshortening for someone walking along (dx, dz).
- `lidAt(t, i, swaps?, fps = 30)`: eyelid 0..1 for character i at time t (random blinks plus a blink on every swap).
- `Who`: `{ i, o: Outfit, okey }`, a character identity.
- `person(cam, who, x, y, z, view, frontOpts, sideOpts, scale?)`: one character drawing sized by distance, lit from the sun.
- `hexOf(rgb, k)`: multiply colour as sRGB hex, faded by k.
- `blob(stage, x, y, z, scale?, k?)`: contact shadow under a standing card (plus a soft sun-away tail by day).

### `src/engine/toon.ts`
- `INK`, `SKIN`, `SKINS`: outline and skin colours.
- `Build`, `Outfit`: body build and outfit description.
- `mul(c, m)`, `shade(c, k)`, `mix(a, b, t)`: colour helpers on hex strings.
- `RIFLEMAN`, `OFFICER`, `KID`, `PARENT`: ready outfits.
- `soldier(v?, extra?)`, `townsfolk(v?)`: outfit variants.
- `Pen`: canvas drawing helper with ink outlines (`poly`, `ell`, ...).
- `Blob`, `blobPts(cx, cy, blob, n?)`, `headBlob(seed, a?, facing?)`: bean head shapes.
- `thickAngle(light)`: direction of the thickest outline for a light angle.
- `Expr`: facial expressions.
- `Arms`, `Prop`: arm polylines and hand props.
- `FrontOpts`, `bodyFront(pen, outfit, opts)`: front-view character drawing.
- `SideOpts`, `bodySide(pen, outfit, opts)`: side-view character drawing.
- `swingKid(pen, outfit, kick, expr, light?, blink?)`: child on a swing.
- `fxNote`, `fxBurst`, `fxSplash`, `fxPuff`, `fxStars`, `fxCreak`, `fxRing`: animated effect drawings (t in 0..1 where timed).
- `fxSign`: text-free "no marching in step" sign.
- `fxCloud(pen, seed)`: soft cartoon cloud.
- `fxShadow(pen, col)`, `fxContact(pen, col)`, `fxBlob(pen, col)`: ground shadow / contact blob drawings.
- `fxPlank`, `fxDrum`: floating debris drawings.

### `src/engine/ink.ts`
- `NOINK`: layer for objects the world ink pass skips (cards, effects, blobs).
- `InkOptions`, `InkPass`: world ink-line post pass (depth + normal edges), runs before the lens blur.
- `noInkFallback(root)`: moves camera-facing billboards onto `NOINK` (safe every frame).

### `src/engine/lensblur.ts`
- `LensBlur`: thin-lens depth-of-field pass pair (`pre`, `main`; set `focus` and `cInf` per frame).
- `LensBlurEffect`: one stage of it.
- `GrainEffect`: film grain (off: never enable it in a video).

### `src/engine/grade.ts`
- `GradeParams`, `GradeEffect`: display-referred colour grade (curves, tint, vignette), after tone mapping.
- `GRADE_DAY`, `GRADE_GOLDEN`, `GRADE_DAY2`, `GRADE_GOLDEN2`, `GRADES`: presets (`GRADES` holds the current ones).
- `GRADE_STRENGTH`: per-light preset strength.
- `gradeFor(effect, light)`: apply the preset of a light.
- `tintRGB(cb, cr)`, `KX`, `monoTangents(ky)`: grade curve / tint helpers.
