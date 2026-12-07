#!/bin/bash
# full-screen re-render (no blur frame): content layer scaled into the safe zone, background full-bleed
set -e; cd /home/claude/reels; mkdir -p outfs; n=$1; bed=$2
[ -f outfs/$n.mp4 ] && exit 0
SAFE=1 node render.mjs $n ar outfs/$n.v.mp4 30 >/dev/null
python3 audio2.py "$(node events.js $n ar)" outfs/$n.wav $bed
ffmpeg -v error -y -i outfs/$n.v.mp4 -i outfs/$n.wav -c:v copy -c:a aac -b:a 128k -shortest -movflags +faststart outfs/$n.tmp.mp4 && mv outfs/$n.tmp.mp4 outfs/$n.mp4
rm -f outfs/$n.v.mp4 outfs/$n.wav; echo done $n
