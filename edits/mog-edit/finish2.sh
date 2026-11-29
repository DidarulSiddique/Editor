#!/bin/bash
# Viktor edit: render -> loudness/colour-range fix -> QA sheet
set -e
cd "$(dirname "$0")"
BR=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | tail -n 1)
npx remotion render src/index.ts Viktor out/viktor-raw.mp4 --concurrency=4 --crf=16 --browser-executable="$BR" --log=error
ffmpeg -v error -y -i out/viktor-raw.mp4 -af "loudnorm=I=-14:TP=-1.5:LRA=7" -ar 48000 -vf "scale=in_range=full:out_range=limited,format=yuv420p" \
  -c:v libx264 -preset slow -crf 17 -c:a aac -b:a 192k -movflags +faststart out/viktor.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/viktor.mp4
ffmpeg -v error -y -i out/viktor.mp4 -vf "fps=4,crop=1080:1080:0:420,scale=180:-1,tile=12x8" -frames:v 1 out/viktor_qa.jpg
