#!/bin/bash
# usage: make_k.sh NAME BED   (kinetic-type reels, native full-frame 1080x1920, content inside the safe zone)
set -e; cd /home/claude/reels; mkdir -p outk; n=$1; bed=$2
node render_k.mjs $n outk/$n.v.mp4 >/dev/null
python3 audio2.py "$(cat outk/$n.v.mp4.ev.json)" outk/$n.wav $bed
ffmpeg -v error -y -i outk/$n.v.mp4 -i outk/$n.wav -c:v copy -c:a aac -b:a 128k -shortest -movflags +faststart outk/$n.mp4
node render_k.mjs $n outk/c_$n 2.6 >/dev/null && mv outk/c_${n}_2.6.jpg outk/$n-cover.jpg
rm -f outk/$n.v.mp4 outk/$n.wav outk/$n.v.mp4.ev.json outk/c_$n.ev.json; echo done $n
