#!/bin/bash
# composite the starter (Marlon behind the friend) -> render -> loudness/colour-range fix -> QA sheet
set -e
cd "$(dirname "$0")"
python3 work/composite.py 18 263 work/comp
ffmpeg -v error -y -framerate 30 -i work/comp/c%04d.png -c:v libx264 -crf 12 -pix_fmt yuv420p public/starter_comp.mp4
BR=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | tail -n 1)
npx remotion render src/index.ts MogEdit out/mog-edit-raw.mp4 --concurrency=4 --crf=16 --browser-executable="$BR" --log=error
ffmpeg -v error -y -i out/mog-edit-raw.mp4 -af "loudnorm=I=-14:TP=-1.5:LRA=7" -ar 48000 -vf "scale=in_range=full:out_range=limited,format=yuv420p" \
  -c:v libx264 -preset slow -crf 17 -c:a aac -b:a 192k -movflags +faststart out/mog-edit.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/mog-edit.mp4
ffmpeg -v error -y -i out/mog-edit.mp4 -vf "fps=3,crop=1080:1080:0:420,scale=200:-1,tile=9x6" -frames:v 1 out/qa_sheet.jpg
