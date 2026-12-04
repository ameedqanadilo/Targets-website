#!/bin/bash
# usage: make_w9.sh NAME BED
set -e; cd /home/claude/reels; mkdir -p out9; n=$1; bed=$2
node render.mjs $n ar out9/$n.v.mp4 30 >/dev/null
python3 audio2.py "$(node events.js $n ar)" out9/$n.wav $bed
ffmpeg -v error -y -i out9/$n.v.mp4 -i out9/$n.wav -c:v copy -c:a aac -b:a 128k -shortest -movflags +faststart out9/$n.mp4
node render.mjs $n ar out9/c_$n 30 1.8 >/dev/null && mv out9/c_${n}_1.8.jpg out9/$n-cover.jpg
rm out9/$n.v.mp4 out9/$n.wav; echo done $n $bed
