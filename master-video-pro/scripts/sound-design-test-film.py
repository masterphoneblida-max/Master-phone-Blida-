#!/usr/bin/env python3
"""A test film for scripts/sound-design.py, made with FFmpeg only (no footage of anyone).

  python3 scripts/sound-design-test-film.py out/sound-design-demo.cues.json out/sound-design-test.mp4

The picture changes on the cue frames (a box slides, flashes, lines of text), and a voice-like signal
(a buzzing harmonic tone in syllables, in phrases with pauses) stands in for speech, so the ducking can be
measured. It is a fixture: the sound design itself never synthesizes a sound.
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "public" / "fonts" / "InterDisplay-Black.otf"

cues_path, out = sys.argv[1], Path(sys.argv[2])
sheet = json.loads(Path(cues_path).read_text(encoding="utf-8"))
fps, frames = sheet["fps"], sheet["durationInFrames"]
dur = frames / fps
draw = []
font = str(FONT).replace(":", r"\:")
for c in sheet["cues"]:
    t = c["frame"] / fps
    label = (c.get("note") or c["type"]).replace(":", " ").replace("'", "")
    # a white flash on the frame and the moment's label from that frame on
    draw.append(f"drawbox=x=0:y=0:w=iw:h=ih:color=white@0.6:t=fill:enable='between(t,{t:.4f},{t + 1 / fps:.4f})'")
    draw.append(f"drawtext=fontfile='{font}':text='{label}':fontsize=64:fontcolor=white:"
                f"x=(w-tw)/2:y=300+{sheet['cues'].index(c) * 110}:enable='gte(t,{t:.4f})'")
draw.append("drawbox=x='mod(t*400,iw)':y=ih-300:w=160:h=160:color=orange:t=fill")
vf = ",".join(draw)
# speech-like: 140 Hz buzz with harmonics, 4 syllables a second, phrases of 2.2 s with 0.8 s pauses
voice = ("aevalsrc='0.25*(sin(2*PI*140*t)+0.6*sin(2*PI*280*t)+0.4*sin(2*PI*420*t)+0.2*sin(2*PI*700*t))"
         "*(0.55+0.45*sin(2*PI*4*t))*lt(mod(t,3),2.2)':s=48000:d=" + f"{dur:.3f}")
out.parent.mkdir(parents=True, exist_ok=True)
cmd = ["ffmpeg", "-v", "error", "-y", "-nostdin",
       "-f", "lavfi", "-i", f"color=c=0x101828:s=1080x1920:r={fps}:d={dur:.3f}",
       "-f", "lavfi", "-i", voice,
       "-filter_complex", f"[0:v]{vf}[v];[1:a]highpass=f=100,lowpass=f=3800,aformat=channel_layouts=stereo[a]",
       "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "veryfast",
       "-c:a", "aac", "-b:a", "192k", "-t", f"{dur:.3f}", str(out)]
subprocess.run(cmd, check=True)
print(f"{out} ({dur:.2f} s, {fps} fps, {len(sheet['cues'])} moments)")
