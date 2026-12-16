#!/usr/bin/env bash
# Encode the redesign's generated stills into WebP (large + -sm) for public/media/redesign/img.
# Usage: scripts/redesign-media/stills.sh <dir-with-source-pngs>
# Needs: ffmpeg, cwebp (brew install ffmpeg webp)
set -euo pipefail

SRC=${1:?usage: stills.sh <source-dir>}
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
OUT="$ROOT/public/media/redesign/img"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"

# name | source file | target aspect (w:h) | large width | small width
STILLS=(
  "chef-hands|v3-chef-hands.png|16:9|1536|800"
  "kitchen|v5-kitchen.png|16:9|1536|800"
  "nutritionist|v4-nutritionist.png|4:5|1024|720"
  "packaging|i5-packaging.png|1:1|1024|720"
  "delivery|v7-delivery.png|2:3|1024|640"
  "desk-lunch|v8-desk.png|2:3|1024|640"
  "gym-lunch|i4-gym.png|2:3|1024|640"
  "family-dinner|i4-family.png|2:3|1024|640"
  "protein-shake|v15-shake.png|1:1|1024|720"
)

for row in "${STILLS[@]}"; do
  IFS='|' read -r name file aspect large small <<<"$row"
  aw=${aspect%:*}; ah=${aspect#*:}
  # Centre-crop to the target aspect (never upscale), then write a lossless PNG master.
  crop="crop='min(iw,ih*${aw}/${ah})':'min(ih,iw*${ah}/${aw})'"
  ffmpeg -y -loglevel error -i "$SRC/$file" -vf "$crop" "$TMP/$name.master.png"
  for variant in "large:$large:" "small:$small:-sm"; do
    IFS=':' read -r _ width suffix <<<"$variant"
    ffmpeg -y -loglevel error -i "$TMP/$name.master.png" -vf "scale='min($width,iw)':-2:flags=lanczos" "$TMP/$name$suffix.png"
    q=78; [ -n "$suffix" ] && q=74
    cwebp -quiet -q "$q" -m 6 -sharp_yuv -metadata none "$TMP/$name$suffix.png" -o "$OUT/$name$suffix.webp"
  done
  printf '%-15s %s  %s\n' "$name" "$(du -k "$OUT/$name.webp" | cut -f1)KB" "$(du -k "$OUT/$name-sm.webp" | cut -f1)KB"
done
