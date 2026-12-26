"""Rough cut -> tidy master: keeps the listed ranges, moves in closer, applies Mercedes's "brighter + warm" look
(her pick 2026-12-10) and levels the sound. A slightly closer crop on every other piece hides the joins.
Usage: ../carousels/.venv/Scripts/python.exe cut.py <plan.json>   (paths in the plan are relative to the plan)
"""
import json, os, subprocess, sys
plan = json.load(open(sys.argv[1], encoding="utf8")); os.chdir(os.path.dirname(os.path.abspath(sys.argv[1])))
FF = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "hyperframes-test", "bin", "ffmpeg.exe")
LOOK = "curves=master='0/0.04 0.3/0.4 0.6/0.72 1/1',colorbalance=rs=0.06:gs=0.01:bs=-0.05:rm=0.07:gm=-0.02:bm=-0.06:rh=0.03:bh=-0.03,vibrance=intensity=0.15,eq=contrast=1.05"
f, n = [], len(plan["keep"])
for i, (a, b) in enumerate(plan["keep"]):
    x, y, w, h = plan["crops"][i % len(plan["crops"])]
    f.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,crop={w}:{h}:{x}:{y},scale=1920:1080:flags=lanczos,setsar=1[v{i}]")
    f.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-0.03}:d=0.03[a{i}]")
f.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[v][a]")
f.append(f"[v]{LOOK},format=yuv420p[vo]")
f.append("[a]highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000[ao]")
subprocess.run([FF, "-v", "error", "-y", "-i", plan["source"], "-filter_complex", ";".join(f), "-map", "[vo]", "-map", "[ao]",
  "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-g", "30", "-r", "30", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
  "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", plan["out"]], check=True)
print("done", plan["out"], round(sum(b - a for a, b in plan["keep"]), 2), "s")
