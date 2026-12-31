# The deck file

One plain JavaScript file, `deck.js`, that sets `var DECK = { ... }`. Pictures sit next to it, extra fonts in a `fonts/` folder next to it. `tools/build.mjs` turns it into the page folder and the offline file, and stops with a plain message when something cannot work.

Contents: [The deck](#the-deck) · [A slide](#a-slide) · [Layouts](#layouts) · [What stands in 3D](#what-stands-in-3d-hero) · [Steps](#steps) · [Colours](#colours) · [Fonts and other scripts](#fonts-and-other-scripts) · [Fine control](#fine-control) · [Controls while presenting](#controls-while-presenting)

## The deck

```js
var DECK = {
  title: 'The night library',        // window title and the offline file's name
  style: 'clay',                     // a style or one of its other names, see styles.md
  about: 'One sentence about the talk.',   // optional, helps people find the page later
  author: 'Amna Khan',               // optional, goes into the PowerPoint file's details
  lang: 'en',                        // optional
  look: { brand: ['#0057a8', '#ff8c00', '#0b1f3a'] },   // optional, see Colours
  font: { display: 'Bebas Neue', text: 'Inter' },       // optional, see Fonts
  pace: 1,                           // optional: 1.3 plays the moves faster, .8 slower
  slides: [ /* ... */ ]
};
```

## A slide

Every field is optional, but a slide without a `hero` has nothing in 3D on it, so give each one a hero.

| Field | What it is |
|---|---|
| `layout` | where words and the 3D thing go, see below. Default `left`, or `words` when there is no hero |
| `hero` | the thing in 3D |
| `head` | the slide's heading, one line or two |
| `big` | a huge number or word above the heading: `'7'`, `'6 pm'`, `'42%'` |
| `sub` | one or two sentences under the heading |
| `list` | bullets: `['First', 'Second']`, or `[['Bold start', 'the rest'], ...]` |
| `numbered` | the same with numbers |
| `text` | a paragraph, or several in an array |
| `quote`, `by` | a quotation and who said it |
| `columns` | `[{ head, text }, { head, list: [...] }]`, two to four |
| `table` | rows of cells, the first row is the header. Columns of numbers line up on the right |
| `foot` | a line at the bottom of a title slide: `['Team name', ['Talk by', 'Amna'], ['Date', '4 March']]`. A plain string is large, a pair is label and value. One line alone needs no brackets: `foot: 'Amna, 4 March'` |
| `source` | where the numbers come from, small, bottom left |
| `notes` | speaker notes, a string or an array of paragraphs. N shows them |
| `steps` | what appears press by press, see below |
| `id` | a short name for the slide's address (`#money`), otherwise its number |

Words may contain `<b> <i> <br> <sup> <sub>`, links (`<a href="...">`) and `<span style="...">`, for example to keep a word in one piece (`white-space:nowrap`) or to make a label larger (`font-size:1.2em`). Everything else is shown as typed.

## Layouts

| Layout | Words | 3D thing | Use it for |
|---|---|---|---|
| `title` | centred under it | big, top | opening, chapter, closing |
| `left` | left | right | the normal slide |
| `right` | right | left | the same, for a change |
| `top` | heading on top | wide, below | charts, diagrams, timelines |
| `bottom` | centred under it | wide, above | a row of things, one big thing |
| `banner` | columns, a list or a table, full width | 3D words as the heading | the slides that need more words |
| `full` | small, bottom left | everything | a picture or a big moment |
| `words` | full width | small, right | a quote; use rarely |

## What stands in 3D: `hero`

Give exactly one of these.

| Hero | Example |
|---|---|
| words | `{ text: 'THE NIGHT LIBRARY' }`: one to four words. Lines break by themselves where the letters come out biggest; force one with `\n`, or keep one line with `oneline: true` |
| a drawing | `{ icon: 'rocket' }`: 100 are ready, and you can draw your own. See drawings.md. A clock can show a time: `{ icon: 'clock', time: '18:00' }` |
| a logo | `{ logo: 'logo.svg' }`: an SVG, PNG or JPEG in flat colours becomes a solid thing in its own colours. See drawings.md |
| things side by side | `{ row: ['key', 'bulb', 'cup'], labels: ['A key', 'A light', 'Tea'] }`. An item can be any hero: `{ picture: 'amna.jpg' }`, `{ text: 'A' }`. `gap: .1` sets the space between them, as a share of the width |
| bars | `{ bars: [['2024', 27], ['2025', 31]], unit: ' t' }`. The highest is picked out; choose another with `peak: 0`. Also `pre: 'Rs '`, `max: 100`, and `show: v => v === 67 ? 'about 67%' : v + '%'` to word the values yourself |
| a line | `{ line: [['Jan', 21], ['Feb', 24]], unit: ' min' }`, also `min`, `max` |
| shares of a whole | `{ ring: [['Town', 50], ['Hospital', 30], ['Friends', 20]], mid: '4,050' }`. Shows percentages, or the values if there is a `unit` or `pre`. Two to six shares; looks best in `left` or `right` |
| so many out of so many | `{ dots: [7, 10], icon: 'person', cols: 5 }`; without `icon`, plain dots |
| rising steps | `{ stairs: ['Pilot', 'City', 'Country'] }` |
| from many to few | `{ funnel: [['Visits', 900], ['Trials', 210], ['Orders', 40]] }` |
| dates | `{ timeline: [['March', 'First Friday'], ['June', 'Exam weeks']] }`, `above: true` puts every label on top |
| boxes and arrows | see below |
| a photo or screenshot | `{ picture: 'river.jpg' }`: a framed screen in the scene, in its own shape. About 2000 pixels wide is enough |
| several things together | `{ group: [{ icon: 'phone', box: [0, 0, .4, 1] }, { bars: [...], box: [.5, .2, .5, .8] }] }`. `box` is x, y, width, height from 0 to 1, from the top left. Also `z` (nearer or further), `step`, `name` |

Boxes and arrows:

```js
hero: { flow: [
    { id: 'door', at: [0, 0], label: 'Card at the door', shape: 'disc', c: 'accent' },   // at: [column, row]
    { id: 'hall', at: [1, 0], label: 'Reading hall' },                                   // shape: box (default), disc, stack
    { id: 'books', at: [2, 0], label: 'Stacks', shape: 'stack', step: 1 } ],             // step: appears on that press
  links: [['door', 'hall'], ['hall', 'books', 'both', 1, 'loans']] }                     // from, to, 'both' ways, step, label
```

Ten boxes at most, two rows in `top`, three in `full`. Halves are fine in `at`: `[1.5, 1]`.

An extra label can go above a thing in a row or a stair: `pin: { top0: 'Old', top1: 'New' }` on the slide, counted from 0. Inside a group, put the thing's `name` and a dot in front: `pin: { 'phones.top1': 'New' }`. Bars and lines already have their values there.

Colour roles, for `c` and as the third value of a bar, share or date: `main`, `accent`, `soft`, `dark`, `light`, or a colour like `'#d9322b'`. Give words one colour (`c: 'accent'`) or one per letter (`c: ['main', 'accent']`). Fruit, trees, animals, coins and the like keep their natural colours; `look: { natural: false }` puts them in the deck's colours too.

## Steps

One press, one new thing. Without `steps` everything is there at once.

- `steps: 'list'`, `'columns'` or `'table'`: line by line.
- `steps: true`: the hero comes piece by piece (each bar, share, date, stair, row item, or the `step` of each box).
- `steps: 'both'`: a list and the hero together, line 1 with piece 1.
- `steps: 3`: exactly three extra presses, with the pieces choosing their own `step`.

## Colours

Leave `look` out and the style brings its own colours, which were chosen for it.

- `look: { brand: ['#first', '#second', '#dark'] }`: the person's own two or three colours. The kit works out three grounds and readable words from them, for any style. This is the right way to follow a company's colours.
- `look: { grounds: [{ bg, ink, main, accent, soft, dark, light, word }, ...] }`: set by hand. `ink` is the words, `word` the big numbers, the rest colour the 3D things. Slides take the grounds in turn; `ground: 0` on a slide picks one.

Halftone print and ink work on pale grounds, lines of light on a very dark one. `brand` takes care of that.

## Fonts and other scripts

Each style has its own typefaces and they are part of its look. Change them when the person has brand fonts:

```js
font: { display: 'Bebas Neue', weight: 400, text: 'Inter', textWeight: 400, strong: 700 }
```

Fetch them once, into a `fonts/` folder next to the deck: `node tools/fonts.mjs "Bebas Neue" 400 fonts` and `node tools/fonts.mjs Inter 400,700 fonts`. Any Google Font works. The display face also shapes the 3D letters, so pick a bold one: thin strokes break up in bricks, clay and ASCII. For a PowerPoint file `weight: 700` is the safest: a program that ignores the fonts inside the file then still shows the headings bold.

Any script can stand in 3D, joined letters included. Add a face that has it, after the style's own: `font: { more: [['Noto Nastaliq Urdu', 700]] }`, fetched with `node tools/fonts.mjs "Noto Nastaliq Urdu" 700 fonts arabic`. Lines in Arabic script or Hebrew run from right to left by themselves.

## Fine control

- `stage: [x0, y0, x1, y1]`: a box of your own for the hero. The slide is 100 wide and 56.25 high. The layouts' own boxes: `title` `[8, 5, 92, 31.5]`, `left` `[46, 5, 97, 50.5]`, `right` `[3, 5, 54, 50.5]`, `top` `[6, 18, 94, 50.5]`, `bottom` `[6, 4, 94, 37]`, `full` `[4, 4, 96, 51]`, `words` `[58, 6, 96, 50]`, `banner` `[6, 4.5, 94, 16.5]`. Labels under the things need room below the box: in `bottom`, with labels of two or three lines, end it earlier, such as `stage: [6, 3, 94, 33]`.
- `lean: [side, above]`: where the camera looks from, in radians, such as `[-.4, .15]`. `[0, 0]` is straight on, good for dense diagrams.
- `time: 5`: how many seconds the move into this slide takes. `pace: 1.3` on the deck plays every move 30% faster, `pace: .8` slower.
- `place: 0` to `5` (little world only): meadow, desert, mountains, town, autumn woods, snow.
- `hero.alt: 'A shelf of ring binders'`: what a drawing of your own shows, for people who cannot see the slide. The PowerPoint file reads it out; the ready drawings and charts describe themselves.
- `hero.deep: .3`: how thick letters are. `hero.max: 2`: the largest letter size.
- `extra: ['my-style.js']` on the deck: more scripts, such as a style of your own. See new-style.md.

## Controls while presenting

Right arrow, space, page down or a click goes on. Left arrow, page up or a click on the left edge goes back, so ordinary clickers work. Home and End jump. N shows the notes, S turns sound on, F fills the screen, B turns it black and back. On a phone, swipe. Pressing on during a move hurries it along. Someone who has asked their computer for less motion gets still slides, and a computer without 3D gets flat drawings of the same slides.
