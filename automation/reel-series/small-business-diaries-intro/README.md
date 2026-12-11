# Small Business Diaries: intro card

3.6 s, 1080×1920, 30 fps, silent. "SMALL BUSINESS" inks in, "Diaries" (Instrument Serif) letter by letter,
"Entry #N" handwritten on with a sky-blue underline, holds, then blurs out. Brand colours from vault
`brand/visual-system.md`; fonts from `reel-hf/lib/assets/fonts`.

The entry number is the `entry` variable in `index.html`. To render entry 7 (PowerShell, from this folder):

1. `entries/entry-7.json` containing `{"entry":7}`
2. Put FFmpeg on PATH from a folder **without spaces** (the CLI can't find it under "Scrolly Organic Engine";
   copy `automation/hyperframes-test/bin/*.exe` somewhere like `%TEMP%\ffbin` first).
3. `node $HOME\.claude\skills\hyperframes\scripts\plugin-cli.mjs render --quality delivery --variables-file entries/entry-7.json -o renders/small-business-diaries-entry-7.mp4`

Inline `--variables '{...}'` fails in PowerShell (it strips the quotes); use the file.
Renders stay out of git.
