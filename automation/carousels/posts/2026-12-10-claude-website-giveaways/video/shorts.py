"""Render the shorts in shorts.json one after another (one render at a time). Usage (from automation/carousels):
  .venv/Scripts/python posts/2026-12-10-claude-website-giveaways/video/shorts.py [id ...]"""
import json, sys, subprocess, pathlib, time
V = pathlib.Path(__file__).parent
OUT = pathlib.Path('C:/Users/merce/OneDrive/Scrolly Media/exports/carousels/2026-12-10-claude-website-giveaways/shorts'); OUT.mkdir(exist_ok=True)
for s in json.loads((V / 'shorts.json').read_text(encoding='utf8'))['shorts']:
    if sys.argv[1:] and s['id'] not in sys.argv[1:]: continue
    t = time.time()
    subprocess.run([sys.executable, str(V / 'build.py'), str(OUT / f"{s['id']}.mp4"), str(s['from']), str(s['to']), str(V / 'work' / f"hook-{s['id']}.png")], check=True)
    print(s['id'], f'{time.time() - t:.0f}s', flush=True)
