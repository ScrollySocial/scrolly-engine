# 500 Sales to a Dream Dining Room: preview tools (Day 1, 2027-01-01)
Cut lists: `../../carousels/reels/2027-01-01-dining-room-day1-*/plan.json`. Previews: OneDrive exports/reels/previews/2027-01-01-dining-room-day1.
Scripts take a work folder as the first argument and were written for Day 1 (clip names inside); adapt per day.
- `sound.py`: joins the chosen lines as sound only and transcribes them, before any video is made.
- `rmix.py`: long mixes with wide / medium / close crops. After the envelope reveal never wide: the Day 1 card is back on the wall.
- `clean.py` -> `hyperframes remove-background` (about 0.8 s a frame) -> `comp.py`: short Reels with the blurred, 58% navy wall.
  `comp.py` also removes the Day 29/30 cards that leak in at the top of her hair, and green spill.
- `words.html`: the big words (Covered By Your Grace, white + soft yellow #ffe27a, navy outline), screenshot with a transparent background.
Her picks: no box, no pink, no Instrument Serif, whole background darkened (the lighter of two), words huge above her head.

## Full quality (finals, 2027-01-01)
Word timings (`cap_<k>.json`, faster-whisper small.en) -> `caps.py` (2-5 word captions at natural pauses, misheard words fixed, key phrases yellow) -> `hq.py` (1080x1920 graded pieces from the 4K takes, three at a time, about 10 min) -> `long.py` (long mixes, two at a time) and `comp_hq.py` (shorts).
- Colour: a gentler version of her "brighter + warm" filter; the full one turns the green wall neon.
- Captions sit at y 1500: clear of her face in all three crops.
- Transcription can time a word before its cut; `caps.py` moves those captions to the new shot. Check one frame per caption.
- Cover: `cover.html` (change "Day 1" per day). Post captions: `day1-captions.json`.
