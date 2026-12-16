# Redesign media pipeline

Produces the media the redesigned site uses. Everything here is **dummy media**: AI-generated
stills, Ken Burns loops and HTML-animated UI clips. Replace it with the real shoot later, keeping
the same file names. The components only depend on the paths.

| Output | Made by |
| --- | --- |
| `public/media/redesign/img/<name>.webp` + `<name>-sm.webp` | `stills.sh` |
| `public/media/dishes/cut/<recipeId>.webp` + `lib/redesign/dish-cutouts.json` | `cutouts.mjs` |
| `public/media/redesign/video/<name>.mp4` + `public/media/redesign/poster/<name>.webp` | `videos.sh` → `render-scene.mjs` + `scenes/*.html` |

Requirements (macOS): `brew install ffmpeg webp`, Google Chrome, Xcode command line tools (`swiftc`,
used by the Vision lifter), Node 20+. `sharp` comes with Next.js in `node_modules`. For the videos,
also `playwright-core` (it is not a site dependency). Install it anywhere and point to it:

```sh
npm i --prefix /tmp/pw playwright-core
export PLAYWRIGHT_CORE=/tmp/pw/node_modules/playwright-core/index.mjs
```

## 1. Stills

```sh
scripts/redesign-media/stills.sh <dir-with-generated-pngs>
```

Expects the generated PNGs listed in `stills.sh` (`v3-chef-hands.png`, ... `v15-shake.png`). Each is
centre-cropped to its target aspect (16:9, 4:5, 1:1, 2:3) and written as WebP. The large size is the
source width (max 1600, never upscaled). The small size is 640–800w.

## 2. Dish cut-outs (new dishes)

```sh
npm run dev        # the default recipe source is the dev server's API proxy
node scripts/redesign-media/cutouts.mjs                       # all published dishes
node scripts/redesign-media/cutouts.mjs --only <recipeId>,<recipeId>   # just new ones (merges the manifest)
node scripts/redesign-media/cutouts.mjs --recipes recipes.json         # or a saved /menu/list response
```

What it does, for each published recipe with calories > 0 (bottled water, sodas and pickles are skipped):

1. Downloads `media[0]` into the work dir (`$TMPDIR/nutrichef-redesign-media`, or `--work <dir>`).
2. Runs Apple Vision foreground lifting (`lift.swift`, compiled automatically on the first run).
3. Trims to the opaque pixels, resizes to a maximum of 900 px, and writes a transparent WebP (q80, alpha q90).
4. Writes `lib/redesign/dish-cutouts.json` as `{ "<recipeId>": { "w": .., "h": .. } }` for successes only.

Cached lifts are reused. Pass `--force` to lift again.

**Quality gate.** Cut-outs whose subject is smaller than 360 px come from tiny source photos, so they
are skipped automatically. Bad lifts are listed in `cutout-exclude.json` (`id → reason`) and stay out
of the manifest: plates cut off by the photo frame, or slate and wooden boards with ragged edges. After
a run, look at every new cut-out on a stone background. `cutouts-report.json` in the work dir gives
`cover` (share of the photo) and `fill` (opaque share of the box) to help spot outliers. Add bad ones
to the exclude list and run again. A recipe missing from the manifest falls back to its API photo on
the site.

## 3. Videos

```sh
scripts/redesign-media/videos.sh <source-dir> [name-filter]
```

`<source-dir>` holds the generated stills (same names as above), plus:
- `dish-salmon.jpg`: the API photo of Classic Salmon Risotto with Lemon & Herbs
- `dish-shawarma.jpg`: the API photo of Shawarma Power Bowl
- `ambassador.jpg`: a copy of `public/hero/farhana-bodi.jpg`

Each job loads a scene in headless Chrome and calls `window.renderAt(t)` for every frame. The frames
are deterministic (no real-time animation), so each frame is captured cleanly. They are encoded to
a near-lossless master. That master is then re-encoded to H.264 (yuv420p, BT.709, `+faststart`, no
audio). The CRF is raised until the file fits its budget: loops ≤ 1.5 MB, reels ≤ 3 MB, chef-plating
≤ 4 MB. The poster is a WebP of a representative frame.

- `scenes/kenburns.html`: a seamless-loop Ken Burns move on any image, with an optional lower third
  (`?img=&from=s,x,y&to=s,x,y&dur=&fade=&lt=&lts=`). The last `fade` seconds dissolve into the start,
  so the loop has no jump. `fade=0` gives a one-way move (chef-plating, used for scroll scrubbing,
  is all-intra with `-g 1` at 24 fps).
- `scenes/week-macros.html`: nutritionist still + macro card counting up (real API values for
  Classic Salmon Risotto: 542 kcal, 50 P / 48 C / 17 F).
- `scenes/week-swap.html`: phone UI, Wednesday lunch swap (real dish names, kcal and protein; uses
  the cut-outs in `public/media/dishes/cut`).
- `scenes/week-pause.html`: plan calendar, pause Friday, and the day is added to the end of the plan
  (illustrative dates).
- `scenes/how-goal.html`: phone UI goal picker (programme names from the site; no kcal numbers).

Names and crops: `made-fresh` 16:9; `week-{macros,swap,pause,delivery}-{16x10,9x16}`;
`how-{goal,cook,deliver}` 4:5; `chef-plating` 16:9 and `chef-plating-9x16`;
`reel-{desk,gym,family,kitchen,shake,ambassador,shawarma,salmon}` 9:16.

Rules: no named chef (hands only), staff by role only. The ambassador reel uses the approved
existing photo.
