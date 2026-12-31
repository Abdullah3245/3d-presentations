# Adding a style

When the person wants a look the fourteen don't have (chocolate, origami, stained glass, marbles, jelly), write a style file. The words, layouts, charts, diagrams, steps, notes, controls, labels and the flat version all come from the kit; a style only decides how things look and how they move.

Start from `examples/new-style/jelly.js`, a complete style in one short, commented file, with the deck that uses it next to it. The styles in `kit/styles/` are the richer models:

| To make | Read |
|---|---|
| Solid objects that fall, tip and crash | `blocks.js` (uses `CRASH`, a small physics simulation) |
| Soft, puffed-up shapes | `balloons.js` (`SHAPE.puff`), which also makes clay |
| See-through things, splinters | `glass.js` (`SHAPE.shatter`) |
| Thousands of small pieces | `particles.js`, `bricks.js` |
| Things that melt into each other | `liquid.js` (3D distance fields) |
| Lines instead of surfaces | `light.js` (`SHAPE.walk`) |
| A filter over the finished picture | `print.js`, which also makes ASCII |
| A place to travel through | `world.js` |
| A sheet of cloth, a page that turns | `fabric.js`, `paper.js` |

A deck uses it like this: `style: 'jelly', extra: ['jelly.js']`, with the file next to `deck.js`. Copy the two together when the person wants to keep it.

## The shape of a style

```js
STYLE('jelly', {
  name: 'Jelly',                    // shown to people
  line: 'One sentence on how it looks and moves.',
  font: { display, weight, text, textWeight, strong, tight },   // tight: letter spacing of headings
  look: { deep: .6,                 // how thick letters are, as a part of their height
          thick: 1.5,               // how fat the arrows in diagrams are
          grounds: [{ bg, ink, main, accent, soft, dark, light, word }, ...] },   // slides take them in turn
  time: { open: 2.6, big: 2.8, small: 1.1 },                    // seconds
  plan: { out: [0, .18], in: [.58, .98], first: [.5, 1], fx: 'snap' },
  make(K) { ...; return { cam, draw, warp, ready, resize, leave, land, dispose }; }
});
```

- `plan`: when the words go and come, as parts of the move. `first` is for the opening. `fx` is how: `rise blur fold snap fall float sweep type clay slide pour`; `fxOut` if they leave another way.
- Optional: `halo: true` puts a glow of the ground colour behind the words, for busy backgrounds. `plate: true` puts labels that sit on things on small plates. `paper: 'light'` or `'dark'` when the style only works on pale or dark grounds. `inks: true` when it prints in fixed colours. `fill(ground)` returns extra colours the style needs when the person brings their own.

## What `make(K)` gets and gives back

`K` holds `stage` (the renderer and its helpers), `slides`, `states` (every stop: `{ s: slide, step }`), `cam`, `lens`, `viewOf`, `between`, `toScreen`, `picture(src)`, `time()`.

- `slide.built.parts` is what to show: `{ shape, x, y, z, d, w, h, c, step, kind }`. `shape` is an outline, `d` the depth, `c` a colour role (`slide.ground[c] || c` is the colour), `kind` one of letter, bar, base, node, arrow, share, dot, line, stem, frame, piece.
- One unit is a tenth of the slide's width. The hero's middle is at 0, 0, 0; with `CAST` the floor is at y = 0 instead, and `warp` tells the labels so.
- `draw(f)` renders one picture and returns the camera. `f` has `a` and `b` (the stops it moves between; `a` is null in the opening), `p` (0 to 1), `sec`, `dur`, `t`, `dt`, `big` (to another slide), `open`, `moving`, `dir` (1 on, -1 back), `rest` (seconds since it landed).
- `leave(move)` runs as a move starts, `land(k)` when it is over, `ready()` once before the show. Build everything there, with a short pause between slides so the page stays alive.
- Make the picture depend only on `f`, not on what was drawn before. Then going back, hurrying and the checking tool all work. If you must simulate live, set `live: true` and implement `reset()`.

Helpers: `CAST(K)` turns parts into actors that move as one thing (a letter, a bar, a whole drawing): `make(slide, mesh)`, `home(actor)`, `lift(slide)`, `seat(cast)` for bulging shapes. `SHAPE.slab(shape, depth, { bevel, seg })`, `SHAPE.puff`, `SHAPE.shatter`, `SHAPE.walk`, `SHAPE.dist` give geometry; call `.geo()` on the result. `KIT.ease`, `mix`, `sm`, `seg`, `hash` for timing. `stage.room(...)` makes reflections, `stage.full(shader)` a full-screen pass, `stage.finish(texture, { tone, bloom, knee, vig, grain, flash, zoom, split })` the last pass. three.js is `THREE`.

## Mistakes that cost time

- Set `visible` to true or false, never to null or a number.
- The light adds up: a bright room, a strong sun and a glow together wash every colour out. If the pink looks like chalk, lower `environmentIntensity` first.
- Leave no empty moment: let the new things come before the last old one has gone.
- Never raise a number that can be negative to a power in a shader; one bad pixel turns the whole glow black.
- Add colours for at least two grounds, and check `ink` on `bg` and `word` on `bg` by eye.

## Look before you show it

```
node tools/build.mjs deck.js out && node tools/look.mjs out/page/index.html --moves
```

Open both sheets. At rest: does it read as that material at once? In the moves: is there always something on the screen, and does the middle picture look like something nobody has seen in a slide show? Then play it once with `--run` to catch errors that only appear in motion.
