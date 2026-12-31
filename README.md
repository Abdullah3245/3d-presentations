# 3D presentations

A skill that lets Claude turn your content into an animated 3D presentation. Every slide has something in real 3D, and pressing next turns one slide into the next. You get a PowerPoint file, and a version that plays live in the browser.

![Fourteen styles, one after another](media/styles.webp)

## Add it to Claude

**In the Claude app** (web or desktop)

1. Download [3d-presentations.zip](https://github.com/Abdullah3245/3d-presentations/raw/main/3d-presentations.zip).
2. Open **Plugins** in the sidebar, choose **Add**, then **Upload plugin**, and pick the file. If your sidebar says **Customize** instead, go to Skills, press **+**, then **Create skill** and **Upload a skill**.
3. Code execution and file creation must be on, in Settings under Capabilities.

**In Claude Code**

```
/plugin marketplace add Abdullah3245/3d-presentations
/plugin install 3d-presentations@abdullah-3d
```

or copy `skills/3d-presentations` into `~/.claude/skills/`.

## Ask for a deck

> Make a 3D presentation about our night library, in the little world style. Here are my notes: …

> Turn this PowerPoint into a 3D version in glass.

> Same deck, but in clay.

> Now make me the PowerPoint in Full HD.

Say a style by name, or let Claude show you a few with your own slides.

| Style | What happens |
|---|---|
| Particles | thousands of balls swarm into each shape |
| Liquid metal | polished metal melts and sets again |
| Shattered glass | thick clear shapes break and re-form |
| Pop-up book | cut card folds up as the page turns |
| Toy bricks | bricks snap together, burst and rebuild |
| Heavy blocks | solid letters drop, a wrecking ball clears them |
| Lines of light | glowing strokes draw each slide in the dark |
| Little world | a small plane flies from island to island |
| Silk | a sheet drops and the next thing rises through it |
| Foil balloons | shapes fill with air and rush off |
| Clay | stop-motion clay, squashed and remade |
| Halftone print | 3D printed live in three inks |
| Typed in characters | the scene typed out in letters |
| Ink in water | colour unwinds in water and gathers again |

![All fourteen styles](media/styles.jpg)

Your own colours, logo, fonts, charts, diagrams, tables, photos and speaker notes all work in every style.

## The PowerPoint file

PowerPoint can't run live 3D like this, so every move is filmed and placed on its slide as a video that starts by itself. Each film opens on exactly the picture the slide before ended on, so it plays like one take. Claude asks how sharp those videos should be: Standard (1280 × 720) for a laptop or email, Full HD (1920 × 1080) for a projector or a TV, or 4K for a very large screen. Filming a fifteen-slide deck in Standard takes 10 to 25 minutes on a computer without a graphics card, Full HD about twice that, and 4K one to three hours. The headings, lists, tables and labels in front are ordinary PowerPoint text you can edit. Speaker notes and fonts are inside the file. The 3D words, charts and drawings are part of the film: ask Claude to change those.

Try it: download [The night library.pptx](https://github.com/Abdullah3245/3d-presentations/raw/main/examples/The%20night%20library.pptx) (six slides in Full HD, 8 MB), open it in PowerPoint and start the slide show.

The browser version is live 3D in one HTML file and works with no internet. To try one, open [The night library.html](examples/The%20night%20library.html), press the download button above the code, and open the file you get.

## Without Claude

You can also write a deck by hand. You need Node 18 or later and Chrome, plus ffmpeg for PowerPoint files.

```
cd skills/3d-presentations
node tools/build.mjs examples/night-library/deck.js out --style paper
node tools/pptx.mjs out/page/index.html --quality hd
```

[`references/deck.md`](skills/3d-presentations/references/deck.md) describes the deck file, and [`references/new-style.md`](skills/3d-presentations/references/new-style.md) shows how to add a style of your own.

## Licence

MIT, for everything written here. three.js and the fonts keep their own licences, listed in [`LICENSES.md`](skills/3d-presentations/LICENSES.md). This is an independent project; it is not made or endorsed by Anthropic or Microsoft.
