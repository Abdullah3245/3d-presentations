# Drawings: the hundred that are ready, your own, and logos

## Ready to use: `{ icon: 'name' }`

- People and signs: person team eye thumb heart star check cross plus question bang percent up down right crown medal trophy flag target
- Work and school: book openbook page pages pencil note calendar clock hourglass case cap mail chat megaphone bell search link key lock shield bulb puzzle growth
- Tech and science: phone laptop camera chip data server robot wifi battery bolt gear gears atom flask dna pill globe
- Making and money: factory hammer wrench box scales coin coins cart gift
- Places and travel: house office city pin truck train bus car plane ship rocket tractor
- Nature and food: leaf tree plant wheat mango apple egg hen cow drop sun moon cloud snow fire mountain cup bottle
- Also: play

A clock can show the time in the story: `{ icon: 'clock', time: '18:00' }`.

Look for the thing the slide is about, not a symbol for the idea: a talk about a bakery wants bread and an oven, so draw them, rather than settling for a gear.

## A logo or a flat picture: `{ logo: 'logo.svg' }`

The kit splits an SVG, PNG or JPEG into its colours (up to six) and makes each one a solid layer, in the logo's own colours. A plain white background drops out by itself. It works anywhere an icon does, also in a `row` or a `group`. Use it for the person's own logo, with these limits:

- Flat colours only. A photo or a soft gradient belongs in `{ picture: ... }`.
- Fine lines and tiny lettering break up in bricks, ASCII and particles. Give the logo room, or use its symbol alone.
- Halftone print and ASCII have fixed inks, so there the logo loses its own colours.
- If the logo's colour is close to the ground, choose another ground on that slide: `ground: 1`.

## Drawing your own

`icon` also takes a list of parts. (One of the hundred ready drawings can't be a part of your own; put the two side by side in a `group`.) You draw on a sheet 100 wide and 100 high with y pointing down, like an SVG, and the kit makes every part solid, in whatever way the style builds things.

```js
// [colour, forward, thickness, outline]
var LIGHTHOUSE = [
  ['l', 0, 34, 'p36,92 40,34 60,34 64,92'],                            // the tower
  ['m', 1, 35, 'p38.6,54 39.4,42 60.6,42 61.4,54|p36.9,80 37.8,66 62.2,66 63.1,80'],   // two stripes
  ['d', 0, 42, 'r33,28,34,7,2'],                                       // the gallery
  ['a', 0, 26, 'r41,14,18,14,2'],                                      // the lamp
  ['m', 0, 38, 'p35,15 50,2 65,15'],                                   // the roof
  ['s', -8, 8, 'p61,18 98,6 98,36 61,24|p39,18 2,6 2,36 39,24'],       // two beams, behind
  ['d', 0, 62, 'r20,90,60,8,3']                                        // the rock
];
// then on a slide:  hero: { icon: LIGHTHOUSE }
```

- **Colour**: `m` main, `a` accent, `s` soft, `d` dark, `l` light, or a colour such as `'#c96f3a'` for something that has its own (bread is brown in every deck).
- **Forward**: how far the middle of the part sits in front of the sheet. Negative is behind.
- **Thickness**: how deep the part is. 30 is a solid object, 5 a detail lying on a surface. A detail shows when its front (forward + half its thickness) is further out than the front of what it lies on.
- **Outline**: one or more shapes joined with `|`. A `-` in front cuts a hole.

| Shape | Written as |
|---|---|
| circle | `c x,y,radius` |
| ellipse | `e x,y,rx,ry,degrees` |
| rectangle | `r x,y,width,height,corner` |
| polygon | `p x,y x,y x,y ...` |
| thick line with round ends | `l width x,y x,y ...` |
| a letter or sign | `t A,size,x,y` |
| anything | SVG path data: `M50 3C62 24 84 44 84 64A34 33 0 0 1 16 64Z` |

What makes a drawing work in 3D:

- Big, plain, closed shapes that read as a silhouette from the back of a room. Five to eight parts are plenty.
- Overlap parts generously instead of letting edges meet, and give neighbours different thicknesses, so they never fight for the same surface.
- Lines at least 4 thick and gaps at least 4 wide, or bricks and ASCII swallow them.
- Let the drawing fill the sheet; it is scaled to its real size, so empty margins do no harm but tiny drawings lose detail.

Then look at it: `node tools/taste.mjs deck.js bricks,glass,light --slides 3`. Bricks show whether it is bold enough, glass and light whether the parts are in the right order.
