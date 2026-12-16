#!/usr/bin/env bash
# Render every dummy redesign video + poster into public/media/redesign/{video,poster}.
# Usage: scripts/redesign-media/videos.sh <source-dir> [name-filter]
#   <source-dir> holds the generated stills (v3-chef-hands.png ... v15-shake.png) plus
#   dish-salmon.jpg (Classic Salmon Risotto photo), dish-shawarma.jpg (Shawarma Power Bowl photo)
#   and ambassador.jpg (public/hero/farhana-bodi.jpg). See README.md.
#   [name-filter] optional substring: only render jobs whose output name contains it.
# Needs: ffmpeg, cwebp, Google Chrome, node + playwright-core (PLAYWRIGHT_CORE=<path to index.mjs>).
set -euo pipefail

SRC=$(cd "${1:?usage: videos.sh <source-dir> [filter]}" && pwd)
FILTER=${2:-}
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../.." && pwd)
VID="$ROOT/public/media/redesign/video"
POS="$ROOT/public/media/redesign/poster"
SC="$HERE/scenes"
mkdir -p "$VID" "$POS"

# job <name> <scene?query> <WxH> <seconds> <poster-t> <max-kb> [gop] [fps]
job() {
  local name=$1 scene=$2 size=$3 dur=$4 pt=$5 cap=$6 gop=${7:-60} fps=${8:-30}
  if [ -n "$FILTER" ] && [[ "$name" != *"$FILTER"* ]]; then return; fi
  node "$HERE/render-scene.mjs" "$SC/$scene" "$VID/$name.mp4" --size "$size" --dur "$dur" \
    --crf 24 --max-kb "$cap" --gop "$gop" --fps "$fps" --poster "$POS/$name.webp" --poster-t "$pt"
}
kb() { echo "kenburns.html?img=$SRC/$1&from=$2&to=$3&dur=$4${5:-}"; }
LOOP=1500   # muted UI loops
REEL=3000   # 9:16 reels

# Made fresh: slow push-in + slight pan on the salmon risotto photo (16:9)
job made-fresh "$(kb dish-salmon.jpg 1.02,.47,.52 1.16,.52,.48 6)" 1280x720 6 0 $LOOP

# Your week: each in 16:10 (desktop stage) and 9:16 (mobile)
for v in 16x10:1280x800 9x16:720x1280; do
  crop=${v%%:*}; size=${v#*:}
  job "week-macros-$crop" "week-macros.html?img=$SRC/v4-nutritionist.png&dur=7" "$size" 7 3.2 $LOOP
  job "week-swap-$crop" "week-swap.html?dur=7" "$size" 7 4.8 $LOOP
  job "week-pause-$crop" "week-pause.html?dur=7" "$size" 7 4.6 $LOOP
  job "week-delivery-$crop" "$(kb v7-delivery.png 1.0,.5,.46 1.14,.46,.44 7 '&lt=At%20your%20door%20before%2010%C2%A0AM&lts=Every%20morning')" "$size" 7 2.6 $LOOP
done

# How it works (4:5)
job how-goal "how-goal.html?dur=6" 864x1080 6 3.6 $LOOP
job how-cook "$(kb v5-kitchen.png 1.04,.34,.5 1.1,.62,.48 6)" 864x1080 6 0 $LOOP
job how-deliver "$(kb v7-delivery.png 1.0,.5,.45 1.14,.44,.42 6)" 864x1080 6 0 $LOOP

# Chef plating: hands-only push-in, all-intra (-g 1) at 24 fps so scroll scrubbing can seek any frame
job chef-plating "$(kb v3-chef-hands.png 1.0,.42,.5 1.32,.4,.48 10 '&fade=0')" 1280x720 10 0 4000 1 24
job chef-plating-9x16 "$(kb v3-chef-hands.png 1.0,.36,.5 1.25,.34,.48 10 '&fade=0')" 720x1280 10 0 4000 1 24

# Reels (9:16, gentle Ken Burns, seamless loop)
job reel-desk "$(kb v8-desk.png 1.0,.5,.62 1.12,.48,.56 9 '&fade=1')" 720x1280 9 0 $REEL
job reel-gym "$(kb i4-gym.png 1.14,.48,.62 1.02,.5,.5 9 '&fade=1')" 720x1280 9 0 $REEL
job reel-family "$(kb i4-family.png 1.0,.5,.45 1.14,.5,.6 9 '&fade=1')" 720x1280 9 0 $REEL
job reel-kitchen "$(kb v5-kitchen.png 1.02,.28,.5 1.06,.72,.5 9 '&fade=1')" 720x1280 9 0 $REEL
job reel-shake "$(kb v15-shake.png 1.0,.5,.5 1.14,.5,.38 9 '&fade=1')" 720x1280 9 0 $REEL
job reel-ambassador "$(kb ambassador.jpg 1.0,.42,.45 1.08,.54,.42 9 '&fade=1')" 720x1280 9 0 $REEL
job reel-shawarma "$(kb dish-shawarma.jpg 1.0,.3,.5 1.1,.5,.48 9 '&fade=1')" 720x1280 9 0 $REEL
job reel-salmon "$(kb dish-salmon.jpg 1.04,.28,.5 1.18,.42,.46 9 '&fade=1')" 720x1280 9 0 $REEL
