"""Phone-size PowerPoint (9:16) from deck/slides/*.png, one full-bleed picture per slide, site link in the notes.
Usage (from automation/carousels): .venv/Scripts/python posts/2026-12-10-claude-website-giveaways/deck/build-pptx.py <out.pptx>
"""
import json, sys, pathlib
from pptx import Presentation
from pptx.util import Emu

D = pathlib.Path(__file__).parent
out = pathlib.Path(sys.argv[1])
notes = json.loads((D / 'slides' / 'notes.json').read_text(encoding='utf8')) if (D / 'slides' / 'notes.json').exists() else []
prs = Presentation()
W, H = Emu(6858000), Emu(12192000)  # 7.5 x 13.333 in = 1080 x 1920 at 144 dpi
prs.slide_width, prs.slide_height = W, H
blank = prs.slide_layouts[6]
for i, png in enumerate(sorted((D / 'slides').glob('*.png'))):
    s = prs.slides.add_slide(blank)
    s.shapes.add_picture(str(png), 0, 0, W, H)
    if i < len(notes) and notes[i]:
        s.notes_slide.notes_text_frame.text = notes[i]
prs.save(out)
print(out, len(prs.slides), 'slides')
