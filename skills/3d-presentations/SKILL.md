---
name: 3d-presentations
description: Makes animated 3D presentations, as a PowerPoint file (.pptx) whose 3D moves play by themselves and as a page for the browser, in the style the person names - particles, liquid metal, glass, pop-up book, toy bricks, heavy blocks, lines of light, little world, silk, foil balloons, clay, halftone print, ASCII or ink. Use it whenever someone wants a 3D, animated, cinematic, "insane" or wow presentation, wants slides that turn into each other, wants a PowerPoint or notes turned into a 3D version, or names one of these styles for a talk or pitch, even if they only say "make my slides 3D" or "do this deck in clay". Not for ordinary PowerPoint, Google Slides or PDF decks without 3D.
---

# 3D presentations

Turns the person's content into a deck where every slide has something in real 3D and pressing next turns one slide into the next. There are fourteen styles; the same `deck.js` plays in any of them. The result is a PowerPoint file, a web page, or both, plus one file that works with no internet.

You write one file, `deck.js`. The kit does the 3D, the moves, the charts, the notes and the controls. Paths below are inside this skill's folder: run the tools by their full path, and work in a folder of your own, because this one may be read-only.

## 1. Get the content

Use what the person gave you: a file, notes, a link, the conversation. From a PowerPoint, take the words, the speaker notes, the chart numbers and the pictures (python-pptx or the pptx skill reads them all).

Their facts, numbers, names and order stay as they are. Add nothing they did not give you: no invented figures, no slogans, no "Thank you" slide. If something looks like a placeholder or a mistake, keep it and tell them. If there is only a topic and no content, ask what the talk must say, or draft it and say plainly that you did.

## 2. Settle the style and the video quality

| They might say | `style` | What it is |
|---|---|---|
| particles | `particles` | thousands of balls swarm into each shape |
| liquid metal, chrome | `liquid` | polished metal that melts and sets again |
| glass | `glass` | thick clear letters that shatter and re-form |
| pop-up book, paper | `paper` | cut card folds up as the page turns |
| toy bricks, voxels | `bricks` | bricks snap together, burst and rebuild |
| heavy blocks, physics | `blocks` | solid letters drop, a wrecking ball clears them |
| lines of light, neon | `light` | glowing strokes draw each slide in the dark |
| little world, islands | `world` | a small plane flies from island to island |
| silk, cloth | `fabric` | a sheet drops, the next thing rises through it |
| foil balloons | `balloons` | shapes fill with air and rush off |
| clay, claymation | `clay` | stop-motion clay, squashed and remade |
| halftone, riso print | `print` | 3D printed live in three inks |
| ASCII, terminal | `ascii` | the scene typed out in characters |
| ink, smoke, fluid | `ink` | colour unwinds in water and gathers again |

- **They named one:** use it. Don't ask again.
- **They want to see the choice:** send `assets/styles.jpg`, which shows all fourteen.
- **They named none:** write the first two or three slides, pick the three or four styles that fit (references/styles.md says what suits what), and run
  `node tools/taste.mjs deck.js glass,clay,light --slides 1,2,3 --out taste.jpg`. Send that picture with your recommendation, and carry on in the recommended style unless they are there to choose: changing it later is one word in `deck.js`.
- **They describe a look that isn't here:** make it. references/new-style.md, with a short worked example.

Company colours work in every style: `look: { brand: ['#first', '#second', '#dark'] }`. So does their logo: `hero: { logo: 'logo.svg' }`.

**Then ask which video quality they want**, whenever they will get a PowerPoint file. In PowerPoint every 3D move is a video, and how sharp it is gets fixed when it is filmed, which is the slow part. So ask before you build, once, in one go with any question about the style, and as choices to pick from if this session has a tool for that:

| Choice | Option | Good for | Cost |
|---|---|---|---|
| Standard (1280 × 720) | `--quality standard` | a laptop, a small room, sending by email | the quickest, and the smallest file |
| Full HD (1920 × 1080) | `--quality hd` | a projector, a TV, a big screen, a recording | about twice the time and file size |
| 4K (3840 × 2160) | `--quality 4k` | a very large 4K screen that people sit close to | three to four times the time and file size of Full HD, so hours without a graphics card |

- Say where each one fits, not only the numbers, and put the one you recommend first: Full HD if they will stand in front of a projector or a TV, Standard if they will show it on a laptop, send it round or are in a hurry.
- They have already said it ("for the big screen", "in Full HD", "keep the file small"): use that and don't ask.
- Nobody answers: go on with Standard, and say in the hand-over that Full HD is one more run away.
- Only the PowerPoint file needs the choice. The browser version is drawn live, as sharp as the screen it is on.

## 3. Plan the slides

Ask of every slide: what is the one thing in the room while this is being said? That is what stands in 3D.

| The slide says | Give it |
|---|---|
| a title, a chapter, the last line | 3D words, one to four of them |
| one number | `big` with the number, and the thing it counts as a drawing or `dots` |
| how amounts compare, a trend, shares | `bars`, `line`, `ring` |
| how something works, who talks to whom | `flow`: boxes and arrows |
| a plan, a history | `timeline`, `stairs` |
| many become few | `funnel` |
| three or four things | `row` with labels |
| a list | the list, next to a drawing of what it is about |
| a table, or columns that must stay | `banner` layout: 3D heading, table or columns under it |
| a screenshot, a place, a person | `picture` |

What makes these decks good:

- **Few words.** A slide holds a heading and a sentence, or up to five short lines. The rest goes in `notes`, so nothing is lost.
- **The thing itself, not a symbol.** A talk about bread shows bread. A hundred drawings are ready; when the right one is missing, draw it (references/drawings.md). That does more for a deck than any setting.
- **Steps where the speaker explains.** One press, one new thing, for diagrams, charts and lists that are told part by part.
- **Change of shape.** Avoid three slides in a row with the same layout and the same kind of thing; the moves look best between unlike shapes.
- **No slide without 3D.** Words alone look unfinished here.

## 4. Write `deck.js`

```js
var DECK = {
  title: 'The night library',
  style: 'clay',
  slides: [
    { layout: 'title', hero: { text: 'THE NIGHT LIBRARY' }, sub: 'A plan to keep the doors open until two',
      foot: ['Riverside Library', ['Talk by', 'Amna']], notes: 'Wait until the letters settle.' },
    { layout: 'left', big: '6 pm', head: 'is when we lock the doors', hero: { icon: 'clock', time: '18:00' } },
    { layout: 'right', head: 'Who we miss', list: ['Shift workers', 'Students', 'Parents'], steps: 'list', hero: { icon: 'moon' } },
    { layout: 'top', head: 'Visits on the test nights', hero: { bars: [['Night 1', 38], ['Night 2', 61], ['Night 3', 97]] }, steps: true }
  ]
};
```

references/deck.md has every field, layout, chart, diagram, colour and font option: read it before writing a real deck. `examples/night-library/deck.js` uses almost all of it in fifteen slides and is a good file to copy from.

## 5. Build it and look at it

```
node tools/build.mjs deck.js out                 # makes out/page/ and out/<Title>.html
node tools/look.mjs out/page/index.html --moves  # pictures of every stop and every move, and a list of problems
```

Fix what the tools report. Then open the pictures in `out/look/` and judge them yourself, because the tools can't see whether a slide is good. The sheets (`slides-1.jpg`) show the run of the deck; `slide-03.jpg` and so on are the same slides at full size, for small print and labels:

- Does every 3D thing read at once, and is it the right thing?
- Are all words easy to read on their background, from the back of a room?
- Do numbers, names and labels match what the person gave you?
- Does anything touch, hide or crowd something else?
- Are there two neighbours that look the same?

`--only 3,4` looks at a few slides again, `--run` plays the whole deck once in real time and catches errors in motion (about four seconds a slide; do it before handing over). The tools need Node and Chrome or Chromium, and fetch Playwright by themselves if it is missing. The PowerPoint step also needs ffmpeg, and fetches a copy if there is none.

## 6. Make the PowerPoint file

Do this when they asked for PowerPoint, gave you a PowerPoint, or will present or edit in it. If you can't tell, make it: it is what most people present from.

```
node tools/pptx.mjs out/page/index.html --quality hd   # the quality they chose; this one makes out/<Title> Full HD.pptx
```

PowerPoint cannot run the live 3D, so this films every move and lays it on its slide as a video that starts by itself. Each film opens on exactly the picture the slide before ended on, so the show runs on as one take. Headings, lists, tables, labels and links lie in front as ordinary PowerPoint text, the speaker notes are in the notes, steps are clicks, and the fonts are inside the file.

- **It takes a while.** Without a graphics card, count on 10 to 25 minutes for fifteen slides in Standard, 20 to 50 in Full HD and one to three hours in 4K. Run it in the background and wait for it; it prints the time left. If it gets stopped, run it again and it goes on where it was. Finish the deck first, so that you film once.
- **A second quality is a second file.** `<Title>.pptx` is Standard, `<Title> Full HD.pptx` and `<Title> 4K.pptx` stand next to it, and each keeps its own films. If they like the deck and want it sharper, run this again with the other quality.
- **Changing it later is quick.** Films are kept in `out/film/` (Full HD in `out/film-1920x1080/`): only slides whose 3D changed are filmed again, and a change of words alone takes seconds. After changing `deck.js`, build again, then run this again.
- `--sound` puts each style's sounds into the films. `--size 2560x1440` films in any other 16:9 size.
- Films that come to more than 60 MB together (95 in Full HD, 250 in 4K) are packed tighter by themselves, so the file can still be sent. Only the movement is touched: once a slide stands still, a full picture lies over its film. `--max 40` sets another limit, `--max 0` leaves the films as they are.
- **Check it.** Turn it into pictures (LibreOffice, or the pptx skill) and compare them with `out/look/`. You can't see the films play there, so ask the person to run through it once in PowerPoint.

Tell them: the words can be edited in PowerPoint, but the 3D words, charts and drawings are part of the film, so those are changed here. Google Slides drops the films and shows the finished pictures.

## 7. Hand it over

- Send the .pptx if you made one. It is the file most people will open first.
- If this session can publish a page made of several files, publish everything in `out/page/` as one private page, `index.html` first, names unchanged. Later changes update the same page.
- Always give the offline file, `out/<Title>.html`, too. It plays in any browser with live 3D and no internet.
- A PDF of the finished slides is a good safety net for a strange computer: `node tools/look.mjs out/page/index.html --pdf backup.pdf`. Offer it, or make it if the talk is soon.

Say in a few lines: the style, the video quality of the PowerPoint file, how to move (arrow keys or a clicker, F for full screen, N for notes, S for sound), what you left out or were unsure of, and that they should run through it once on the computer they will present from, because you could not test its graphics card.

To change it later, edit `deck.js` and build again. Changing the style is one word.

## Limits

- In PowerPoint the 3D is filmed, not live. PowerPoint's own 3D models can't do these moves.
- It plays no video and has no live data. A screenshot of a demo works as a `picture`.
- It needs a browser from the last few years. Without 3D it falls back to flat drawings of the same slides, and it respects a computer set to less motion.
- Glass and ink are the heaviest styles; for an old laptop prefer paper, print, blocks or clay.

## In this folder

- `references/deck.md` the deck format. `references/styles.md` each style in detail. `references/drawings.md` the ready drawings, logos, drawing your own. `references/new-style.md` adding a style.
- `tools/` build, look, taste, fonts, pptx. `kit/` the engine, styles and fonts. `examples/` a full deck, and a style of your own. `assets/styles.jpg` all fourteen on one picture. `LICENSES.md`.
