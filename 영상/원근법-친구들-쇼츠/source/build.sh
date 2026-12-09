#!/usr/bin/env bash
# Rebuild from the Lemo-Opuscar library root (needs Node, Python venv with edge-tts, ffmpeg).
set -e
LIB=$PWD; F=films/perspective-friends
LIB=$LIB .venv/bin/python $F/tts2.py $F/lines.json $F/voices
node core/render/events.mjs $F --size 1080x1920
LIB=$LIB .venv/bin/python $F/mix.py
node core/render/readcheck.mjs $F --size 1080x1920 --cjk-cps 8
node core/render/video.mjs $F --fps 24 --workers 4 --size 1080x1920 --out $F/out/video.mp4
# loudness master to -14 LUFS (ffmpeg <7: manual; measure with ebur128, then):
# ffmpeg -i $F/out/video.mp4 -i $F/out/mix.wav -map 0:v -map 1:a -af "volume=<gain>dB,alimiter=limit=0.89:level=disabled,atrim=0:30,asetpts=N/SR/TB" -c:v copy -c:a aac -b:a 192k -ar 48000 -t 30 $F/out/final.mp4
