#!/bin/bash
# usage: make_w8.sh NAME BED
set -e; cd /home/claude/reels; mkdir -p out8; n=$1; bed=$2
node render.mjs $n ar out8/$n.v.mp4 30 >/dev/null
python3 audio2.py "$(node events.js $n ar)" out8/$n.wav $bed
ffmpeg -v error -y -i out8/$n.v.mp4 -i out8/$n.wav -c:v copy -c:a aac -b:a 128k -shortest -movflags +faststart out8/$n.mp4
node render.mjs $n ar out8/c_$n 30 1.8 >/dev/null && mv out8/c_${n}_1.8.jpg out8/$n-cover.jpg
rm out8/$n.v.mp4 out8/$n.wav; echo done $n $bed
