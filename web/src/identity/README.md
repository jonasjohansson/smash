# /identity/: the wordmark and the logo

A page for the SMASH identity, in black and white: each section is its name and its marks, with
no copy and no number (2026-10-01), in Neue Montreal (the site's own): a section's title small.
At the top, a bar fixed the full width (2026-10-14): every section's name, the one on screen lit, a click taking the
page there and opening it if it is folded (`sectionNav` in `identity.js`).

The marks are drawn on a grid of 4 (2026-09-30, Jonas: every version of the mark on one grid, tightened): a bar 32
and a slot 20 (8 : 5), a pitch 52, the block 552 × 472 (the trace measured 550 × 471, a 51.78 pitch and stems of
31.78; `js/mark.js` and the site draw it on the grid too), the crossbars a pitch apart round the middle (236), the
closed ends' centres a pitch in; the S M 240 × 136, the modular mark's bands 32. `grid.js` previews it on the marks
themselves: the Grid button (bottom left) or G shows each still's grid in its own drawing (a slot after every bar on
across the artboard, the bands, the mark's box, where a lockup's type starts, a pitch after the mark, and every circle
its curves come from, with its centre), the motion's over the stage, and the modular mark's own grid and circles.
The exports never carry it. The Pixel button beside it, or P (Shift P back), draws every mark's curves in pixels
instead of round (Jonas, 2026-09-30): pixels of 4, the grid itself, where every point of the mark falls on the grid,
the closed ends step in once and the bends take three steps; or pixels of 10, half a slot: square ends and one pixel
off each bend. Each curve is sampled at its pixels' centres (`pixelate` in `directions/original/geometry.js`, which
also draws the favicons, on whole pixels). The stills, the motion and its MP4, and the marks in Typography and Colour
(all but the modular one) follow it; the grid then shows the circles the pixels were sampled from.

- `index.html` and `identity.js`: the page. Chapters come from `directions/<slug>.js` (the
  slugs are listed in `directions.js`), and the tools come from the `EXTRAS` list in
  `identity.js`. `?d=<slug>` shows one alone, `?t=0.5` seeks every motion to t = 0.5 and pauses
  it (for screenshots), and `?feedback` adds a rating and comment for each section.
- `directions/original.js`: the mark, the S M symbol, the S alone (as in the S M, on its side, and drawn out by a
  pitch to a square, 136 × 136, its slots still a bar in from either side), the favicons, the lockups and the motion.
  Every still takes `{ pixel }`, and `frame()` too.
- `modular.js`: the modular mark. The symbol is the S M or the S alone, and it can be turned. Its grid view also shows the circles its curves are
  drawn from (each bend's, each round end's), dashed, with their centres, in the construction's pink.
- `shapes.js` and `shapes/` (off the page since 2026-09-29, at Jonas's word; kept for `identity-export.py`): the kit, the mark's negative shapes that aren't letters made into chunky building blocks
  (`kit.js`), and what they build: a gallery of symbols from a seeded grammar (`grammar.js`), as blocks or cut from a
  block, patterns, and a bench to build one by hand (`editor.js`). Every piece exports as an outline SVG (`outline.js`).
- `lab.js`: the parametric mark (`/js/mark.js`), live, in 2D or 3D (`extrude.js`), with each
  letter's own measures.
- `mapping.js`: a mapping grid for warping the mark. Folded at the very bottom, under the colour, since 2026-09-30
  (Jonas: not so important any more): one line, its module loaded only when it is opened.
- `sculpture.js` (hidden since 2026-10-14, at Jonas's word: off the page, still at `?d=sculpture`): one object that reads SMASH from the front and
  the S from the side.
- `illusion.js` and `illusion/` (off the page since 2026-09-30, at Jonas's word: it didn't give anything; Field was the one he liked): the mark as op art (the logo is already stripes, so it goes the other way): fifteen
  optical illusions, each with the mark as its figure, live, in black and white: Field (its slots run on out of it,
  so the letters are only where the stripes stop), Phase (an illusory contour), Grain (orientation), Ouchi, Current
  (Riley), Rings, Echo (its outline sent out again), Swell (the liquified letter), Vega (Vasarely), Moiré,
  Scanimation (a barrier grid), Motion (only there while it moves), Depth (a random-dot stereogram), and Turing and
  Fingerprint (reaction–diffusion grown from it). The stripes, rings, checkers and grown patterns are at the mark's own
  weight (a stem, then a slot, a pitch apart), so the mark reads as a piece of the pattern; only moiré, scanimation,
  motion and the stereogram stay fine, as they need to. One WebGL context draws every tile in turn (`gl.js`); the mark
  comes in as its signed distance (`field.js`); the shaders are `techniques.js`. The bar swaps in the modular mark
  and inverts; a click shows a tile wide; each has its MP4.
- `type.js` (after the sequence, folded to a line since 2026-10-14, loaded when opened): the site's own type. Druk for titles, always in capitals (Jonas, 2026-10-01: "i think
  druk is great"; 2026-10-03: "go with druk"; licensed, 2026-12-06: "we have it all"), its Heavy from the trial's outlines (the finished,
  kerned drawing), what they lack from the licensed web build of Druk Heavy, Å Ä Ö from Anton ("Druk Fill" in `main.css`
  and `identity.css`); Anton beside it, Druk's stand-in where Druk can't go (Google Slides and Docs); Neue Montreal for
  labels, captions and small text; Season Mix for what tells a project, its lead and its story (Jonas, 2026-10-01,
  after the site had tried Neue Montreal there: "i think we prefer the season mix"). Type
  specimens, then compositions with the marks, as Jonas asked: a sheet per face (a word with its measures drawn across
  it, read from the font files; its characters; who made it and its licence) and the scale, as on the site at 1440 px
  (the project's title in the SMASH typeface, fitted as `main.js` fits it: `fitTitle` here; a heading in Druk; the lead,
  story and credits in Season Mix; small text and labels in Neue Montreal); five
  compositions, each
  with another version of the mark (400 for Sala with the S on its side, three words with the square S, Dome
  Conductor's lead with the modular mark, Jagad with the wordmark in pixels of 10, a spread for Vi kommer i fred with
  the S alone); and, folded, the type in use (a project's page, posters, business cards, a profile picture and a
  post, a slide, an end card). Only SMASH's own work, the projects the site lists (`smash: true`), in their own
  words. Each piece is sized in its own width (container units), so it scales as a picture. A colour switch (black
  and white, or an accent on the earth ground, as the Colour section), kept in this browser.
  `python3 web/scripts/identity-samples.py [treatment ...]` renders every piece as a JPEG and all of them as a PDF,
  black and white and yellow by default, in `samples/` (served at `/identity/samples/` and linked from the section;
  a direct link to a file skips the site's password).
- `typeface.js` (after the live mark): SMASH's own typeface (`typeface/SMASH-VF.ttf`, the site's `/typeface/`; its Glyphs
  file and its sources as UFOs, `SMASH-sources.zip`, made from it with `glyphs2ufo`), first for very special occasions
  (Jonas, 2026-10-01), since 2026-12-06 every project's title over its picture; a section of its own: a line to set in it
  with its five axes (weight, width, crossbar, roundness, height; "The mark's" puts them back) and its switches
  (alternates, joins), the sliders tied to the live mark's both ways; its letters and its stylistic set; its specimen;
  its axes each at its least, the mark's and its most; three project titles as the site sets them (Resonance, Sala
  Hjärtslag, Vi kommer i fred: one height across the page's width, each with its width and height); and three occasions: the wordmark beside SMASH typed in the face
  at its defaults (the face is the mark's letters), 400 for Sala at its widest, Jagad at its widest and tallest. It
  borrows the type section's pieces and styles.
- `colour.js` (at the very bottom, after the sequence): the one section in colour, on Jonas's idea of hyper colours,
  raised, on a grounded, earthed ground. Hyper: seven accents round the wheel (Acid, Yellow, Orange, Red, Pink,
  Violet, Sky), each with three darker steps (the hue kept, the lightness at 80, 62 and 44 % of the base in OKLCH).
  Earth: the brown ground, black and the type. Every swatch has its WCAG contrast (white and black type on it, it on
  the ground, worked out from the hex). Then the marks (original, modular, S M, and the S alone three ways, on one
  scale) in black and white; the
  dark steps as grounds under white; and each mark in every accent: on the ground (the original on its Dark 3 too),
  and in ground or type on the accent.
- `directions/settled.js` and `settled/geometry.js` (hidden since 2026-10-14, at Jonas's word: off the page, still at
  `?d=settled`; 2026-10-13; Jonas, of the slant: "not so timeless"; of the A
  and the a: "capital A for sure"): the original mark exactly, its capital A the one letter that gives. Back: its
  top-left corner square, or a quarter circle about its counter's top cap (r 42, half a slot and a stem), the one
  soft corner in the word. Heel: its left foot's outer corner square, or round by a stem (32). Dip: that foot
  settled 0 to 20 under the baseline, on the grid of 4, the right leg on the line, the notch square, a vertical step
  where they meet. At its start it is the original; a row shows the A three ways. In pixels the round back steps
  from its outer corner, so at 4 it stays on the grid (its square, 42, is not a whole number of 4s). Down: the letters in a column at
  their own widths, a slot apart, a slot and the dip under the A. The symbol and the favicons are the original's.
- `kit.js` (after the colour; Jonas, 2026-10-14, after CM.SUPPLY's mockups: "a communication kit"): what the studio
  hands out and sends, at its real size. Business cards, 85 × 55 mm, measured in their own millimetres: one front
  (the wordmark, 31 mm high, in the middle) and a back for each of the team (the S M, the name and email, the site),
  in black and white or an accent, as Typography's switch. Email signatures for each, a table with inline styles
  that copies as HTML; its S M is `kit/smash-sm.png`, linked from the live site (mail drops SVG).
  `python3 web/scripts/identity-kit.py [treatment ...]` prints the cards as vector PDFs, front and back, 91 × 61 mm
  (3 mm of bleed), into `identity/kit/`.
- `directions/slant.js` (the chapter after the typeface; 2026-10-11, after CM.SUPPLY's round 4): the original with its
  curves cut, every measure a control, its presets round by round. Folded to a line since 2026-12-06, the original mark
  being decided (Jonas): its chapter is drawn the first time it is opened (`FOLDED` in `directions.js`), whole alone at
  `?d=slant`.
- `slant-best.js` (its own section at the bottom of the page, folded with Slant since 2026-12-06; Jonas, 2026-10-14: "like a best-of"): Slant's best presets side by
  side, each its wordmark and Down, drawn by the chapter from its defaults (`drawWith`, so the chapter's own controls
  stay as they are), every one with its S level (`LEVEL`: whole, no blade; Jonas did not like the S split along a
  diagonal), each card only its name (the chapter opens a preset level with `?s=level`). One colour switch for them all, from the palette: Ink,
  Paper, Earth (the type on the brown ground) or a hyper colour on the ground, and Flip; kept in this browser.
- `directions/struck.js` (off the page since 2026-09-30, at Jonas's word; kept, with its export in `identity/01-struck/`): the mark with its slots leaning.
- `sequence/`: a page of its own (`/identity/sequence/`), and a section on this page: the logo, square, taken down
  one move at a time to the modular mark, the S M, the S, the ! (the S's stem over its corner square) and that square
  (the module); then, that square being the logo's block seen close, the logo writes itself back through it as its
  slots open, left to right. Eight bars at 120 a minute; every move lands its hit on a sixteenth, with its own easing
  and its own sound (`sound.js`: synthesised, one key, a room, a compressor and a limiter; the reveal plays a rising
  arpeggio, a note per slot column). `engine.js` is the sequence itself, `player.js` keeps it in time on a screen
  (the drawing, the sound, the MP4), `sequence.js` is its page and `section.js` its section here. On its page, space
  pauses, the arrows step, i inverts, s turns the sound on, p (or `?punchy`) plays the punchier version (`?calm` the
  slow one); `?at=0`–`6` holds a state, `?t=` seeks, `?paper` starts black on white. b (or `?pulse`) plays it on the
  pulse (`pulse.js`), after a reference of blocks tumbling and restacking: the same story in 23 hits on the beat, each
  one the mark itself changing (the camera only moves with a change), a whip into it (0.2 s, fastest at the end), a
  landing on it, a settle a touch past its mark and back (0.28 s), and a smear through the fast frames (8 to 32 moments across a fortieth of a second, added up, a
  blur joining the fastest); a beat with nothing to change holds still. `pulse.js` exports what `engine.js` does, so
  the player and the MP4 take either one; there `?at=` holds a beat (0–31). On this page, the section's Pulse button
  swaps between the two (and its Full screen link follows). Tests: `npm test` in `web/`.
- MP4s (`video.js`): the chapters' motions and the sequence each have a download button (MP4) that makes one loop of
  it right there: 1600 × 1200 for Dribbble, shift-click for 1920 × 1080, alt-click for 1080 × 1080, or `?size=WxH`;
  the sequence in the version and colours on screen, with its sound. Every frame is drawn at its time (not recorded
  off the screen), H.264 at a constant quality through WebCodecs, the sound rendered offline, folded so it loops
  without a seam and placed to the sample, mp4-muxer.
- `deck.html`: the same modules as 1920 × 1080 slides, for a PDF
  (`python3 web/scripts/identity-pdf.py`).

The module contract: a chapter exports `info`, plus `wordmark`, `symbol`, `lockup` and `favicon`
(SVG strings in `currentColor`, plain vector), and `motion(el)`, which returns a timeline whose
`seek(t)` depends on t alone; for its MP4, `frame(ctx, w, h, t)` draws the motion at t on any canvas, and
`duration` is its loop in seconds. A tool exports its HTML and `mount(section, { panel, settings })`,
which returns `{ ready, pause, resume, destroy, snapshot }`.

Licensed fonts are kept out of git (`web/.gitignore`).

## /identity-cm/: CM.SUPPLY's wordmark, with a capital A

A page of its own (`web/src/identity-cm/`, 2026-10-22): CM.SUPPLY's round 4 wordmark drawn as code, measured off
their tall PNG (it lays over it to within a pixel, Theirs over), with a capital A in their a's place and a bridge
for the S and the H (Jonas: "we want the bridge for the s and the H"; their S's slot runs through and their H is
two bars, both a switch away). `geometry.js` draws it from its measures (`CM`: the block 541, stems 139, slots 36,
every cut at one slope, the outer corners long; their a too, as a switch). A lower block is the tall one chopped
(Jonas: "the part of the S is removed top and bottom", "that chop goes across the S and M"): two strips out across
every letter, just above and below the S's middle, nothing scaled; their short wordmark (a screenshot of their
Figma, `identity/references/cm-supply-2026-10-08/logo-short-bridged-screenshot.png`) is the tall one chopped to
217 so, its S and H bridged, the H's bar theirs (level on top, a slot cut under it). `cm.js` is the page: its
controls and three presets (SMASH bridged, CM.SUPPLY's tall, CM.SUPPLY's short), then the wordmark drawn out,
tall, chopped to 420, 320 and 217, the S M and the S alone chopped with their lockups, and the bridges each way.
Theirs over lays their tall PNG on the tall one and their short one on the 217. Each mark downloads as an SVG;
the settings live in the address. Tests: `test/cm.test.js`.
