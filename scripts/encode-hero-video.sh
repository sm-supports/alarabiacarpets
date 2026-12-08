#!/bin/bash
# Encodes Home's hero loop (public/video/, see docs/media-credits.md).
# Needs ffmpeg (brew install ffmpeg) and the repo's node_modules (sharp, for the WebP posters).
# Run it from the repo root:
#
#   bash scripts/encode-hero-video.sh <source.mp4> <scratch-out-dir> <hash8> <cut>
#   START=0 END=7.86 bash scripts/encode-hero-video.sh <portrait.mp4> <out> <hash8> tall
#
# <hash8> is the first 8 hex characters of `shasum -a 256 <source.mp4>`. Each cut comes from its
# own source clip, so name one cut per run. /video/* is served immutable, so a file must never
# be encoded again under a name that is already live: for a new clip or a changed cut, give the
# files new names, update src/lib/hero-media.ts, and delete the old files. START and END (env,
# seconds) default to the part of Pexels 7407016 the wide cut uses; set them for another clip.
#
# The cuts:
#   wide  From md (768px) up, behind the hero's text, from Pexels 7407016 (landscape): the
#         1.9:1 frame at 1280 wide, lightly blurred, under a cream veil. Targets: webm <= 0.9 MB,
#         mp4 <= 1.4 MB. Its poster must stay above about 0.06 bits per pixel at 2560x1376:
#         below that, Chrome treats it as a placeholder and the later video frame becomes the
#         page's LCP.
#   tall  Below md, behind the hero's text, from Pexels 6801512 (9:16 portrait, the owner's
#         choice of 2026-12-08): 720x1280, sharp, under a top-down cream veil. Targets:
#         webm <= 0.6 MB, mp4 <= 0.8 MB. The whole clip loops (START=0 END=7.86).
#   band  Retired 2026-12-08 (a full-width 960-wide band of 7407016 above the text on phones).
#
# The loop is source [START, END] with the last XF seconds dissolved into the first XF, so the
# loop's last frame flows into its first.
set -euo pipefail
SRC="$1"; OUT="$2"; H="$3"; CUTS="${4:?name the cut: wide or tall}"
WM=30; WW=42; TM=25; TW=36   # CRF: wide mp4, wide webm, tall mp4, tall webm
START="${START:-0.0}"; END="${END:-18.5}"; XF=1.0
T=$(echo "$END - $START" | bc); OFF=$(echo "$T - 2*$XF" | bc)
mkdir -p "$OUT"
loop() { # $1 = per-size filter, $2 = near-lossless intermediate
  ffmpeg -v error -y -i "$SRC" -an -filter_complex "
    [0:v]trim=start=$START:end=$END,setpts=PTS-STARTPTS,fps=25,$1,split[a][b];
    [a]trim=start=$XF,setpts=PTS-STARTPTS[A];
    [b]trim=end=$XF,setpts=PTS-STARTPTS[B];
    [A][B]xfade=transition=fade:duration=$XF:offset=$OFF,format=yuv420p[v]" \
    -map "[v]" -c:v libx264 -crf 10 -preset fast "$2"
}
x264() { ffmpeg -v error -y -i "$1" -an -c:v libx264 -profile:v main -preset veryslow -crf "$2" \
  -pix_fmt yuv420p -g 50 -movflags +faststart "$3"; }
vp9() { ffmpeg -v error -y -i "$1" -an -c:v libvpx-vp9 -b:v 0 -crf "$2" -row-mt 1 -deadline good \
  -cpu-used 1 -g 50 -pix_fmt yuv420p "$3"; }
# Posters: the loop's first frame. This ffmpeg build has no WebP encoder, so sharp makes them.
poster() { # $1 = cut, $2 = WebP quality
  ffmpeg -v error -y -i "$OUT/int-$1.mp4" -frames:v 1 "$OUT/poster-$1.png"
  node -e 'require("sharp")(process.argv[1]).webp({ quality: +process.argv[3], effort: 6 }).toFile(process.argv[2])' \
    "$OUT/poster-$1.png" "$OUT/hero-$H-$1.webp" "$2"
}

for cut in $CUTS; do
  case "$cut" in
    wide)
      loop "scale=1280:-2,gblur=sigma=1.1" "$OUT/int-wide.mp4"
      x264 "$OUT/int-wide.mp4" "$WM" "$OUT/hero-$H-wide.mp4"
      vp9 "$OUT/int-wide.mp4" "$WW" "$OUT/hero-$H-wide.webm"
      poster wide 85 ;;
    tall)
      loop "scale=720:-2" "$OUT/int-tall.mp4"
      x264 "$OUT/int-tall.mp4" "$TM" "$OUT/hero-$H-tall.mp4"
      vp9 "$OUT/int-tall.mp4" "$TW" "$OUT/hero-$H-tall.webm"
      poster tall 88 ;;
    *) echo "unknown cut: $cut" >&2; exit 1 ;;
  esac
done
ls -l "$OUT"/hero-"$H"-*
