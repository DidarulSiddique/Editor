#!/bin/bash
# sound design -> render -> loudness (-14 LUFS, -1.5 dBTP) + limited-range colour -> QA sheet + crop-box check
set -e
cd "$(dirname "$0")"
python3 sfx.py
BR=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | tail -n 1)
npx remotion render src/index.ts Hundred out/hundred-raw.mp4 --concurrency=4 --crf=16 --browser-executable="$BR" --log=error
python3 master.py out/hundred-raw.mp4 work/master.wav
ffmpeg -v error -y -i out/hundred-raw.mp4 -i work/master.wav -map 0:v:0 -map 1:a:0 -vf "scale=in_range=full:out_range=limited,format=yuv420p" \
  -c:v libx264 -preset slow -crf 18 -c:a aac -b:a 192k -shortest -movflags +faststart out/killed-100.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/killed-100.mp4
ffmpeg -hide_banner -i out/killed-100.mp4 -vf "blackdetect=d=0.6:pix_th=0.04,freezedetect=n=0.001:d=1.5" -f null - 2>&1 | grep -E "black_start|freeze_start" || echo "QA: no long black or frozen stretches"
ffmpeg -v error -y -i out/killed-100.mp4 -vf "fps=1,drawbox=x=100:y=0:w=880:h=1920:color=red@0.9:t=6,drawbox=x=0:y=240:w=1080:h=1440:color=cyan@0.9:t=6,scale=180:-1,tile=14x4" -frames:v 1 out/qa_sheet.jpg
