#!/bin/bash
# Encodes Home's hero loop (public/video/, see docs/media-credits.md).
# Needs ffmpeg (brew install ffmpeg) and the repo's node_modules (sharp, for the WebP posters).
# Run it from the repo root:
#
#   bash scripts/encode-hero-video.sh <source.mp4> <scratch-out-dir> <hash8> [cuts]
#
# <hash8> is the first 8 hex characters of `shasum -a 256 <source.mp4>`. [cuts] is "wide band"
# (the default), or one of them. /video/* is served immutable, so a file must never be encoded
# again under a name that is already live: for a new clip or a changed cut, give the files new
# names, update src/lib/hero-media.ts, and delete the old files. START and END were chosen for
# Pexels 7407016; pick them again for a new clip.
#
# The two cuts:
#   wide  From md (768px) up, behind the hero's text: the source's 1.9:1 frame at 1280 wide,
#         lightly blurred, under a cream veil. Targets: webm <= 0.9 MB, mp4 <= 1.4 MB. Its poster
#         must stay above about 0.06 bits per pixel at 2560x1376: below that, Chrome treats it
#         as a placeholder and the later video frame becomes the page's LCP.
#   band  Below md, a full-width band at the top of the hero, nothing over it: the whole 1.9:1
#         frame at 960 wide, sharp (no blur), so every part of the scene reads on a phone.
#         Targets: webm <= 0.6 MB, mp4 <= 0.8 MB.
#
# The loop is source [START, END] with the last XF seconds dissolved into the first XF, so the
# loop's last frame flows into its first.
set -euo pipefail
SRC="$1"; OUT="$2"; H="$3"; CUTS="${4:-wide band}"
WM=30; WW=42; BM=31; BW=46   # CRF: wide mp4, wide webm, band mp4, band webm
START=0.0; END=18.5; XF=1.0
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
    band)
      loop "scale=960:-2" "$OUT/int-band.mp4"
      x264 "$OUT/int-band.mp4" "$BM" "$OUT/hero-$H-band.mp4"
      vp9 "$OUT/int-band.mp4" "$BW" "$OUT/hero-$H-band.webm"
      poster band 70 ;;
    *) echo "unknown cut: $cut" >&2; exit 1 ;;
  esac
done
ls -l "$OUT"/hero-"$H"-*
