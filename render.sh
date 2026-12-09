#!/bin/sh
# Render the Astral Age pilot: silent Remotion render, then mux the
# narration (no music bed, narration only), then build the judge's sheet
# of 8 stills with the kit's exact commands. Run from the repo root.
set -e
npm run render
ffmpeg -v error -y -i out/astral-age-silent.mp4 -i public/narration.mp3 \
  -c:v copy -c:a aac -af apad -shortest video.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 video.mp4)
for i in 0 1 2 3 4 5 6 7; do
  T=$(awk -v i=$i -v d="$D" 'BEGIN { printf "%.3f", (i + 0.5) * d / 8 }')
  ffmpeg -v error -y -ss "$T" -i video.mp4 -frames:v 1 \
    -vf "scale=248:441:force_original_aspect_ratio=decrease,pad=248:441:(ow-iw)/2:(oh-ih)/2:black" still-$i.png
done
ffmpeg -v error -y -i still-%d.png -vf "tile=4x2:padding=4:color=black" -frames:v 1 -q:v 3 keyframes.jpg
rm -f still-*.png
echo "video: $(pwd)/video.mp4  duration: ${D}s"
echo "sheet: $(pwd)/keyframes.jpg"
