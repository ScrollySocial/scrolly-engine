# 500 Sales to a Dream Dining Room: preview tools (Day 1, 2027-01-01)
Cut lists: `../../carousels/reels/2027-01-01-dining-room-day1-*/plan.json`. Previews: OneDrive exports/reels/previews/2027-01-01-dining-room-day1.
Scripts take a work folder as the first argument and were written for Day 1 (clip names inside); adapt per day.
- `sound.py`: joins the chosen lines as sound only and transcribes them, before any video is made.
- `rmix.py`: long mixes with wide / medium / close crops. After the envelope reveal never wide: the Day 1 card is back on the wall.
- `clean.py` -> `hyperframes remove-background` (about 0.8 s a frame) -> `comp.py`: short Reels with the blurred, 58% navy wall.
  `comp.py` also removes the Day 29/30 cards that leak in at the top of her hair, and green spill.
- `words.html`: the big words (Covered By Your Grace, white + soft yellow #ffe27a, navy outline), screenshot with a transparent background.
Her picks: no box, no pink, no Instrument Serif, whole background darkened (the lighter of two), words huge above her head.
