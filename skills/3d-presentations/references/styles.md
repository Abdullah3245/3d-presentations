# The fourteen styles

Write the name in `style:`. The other names work too, so a person can say "in chrome" or "claymation".

| Style | Also | At rest | Pressing next | Good for | Go easy on |
|---|---|---|---|---|---|
| `particles` | | Thousands of small balls pack into solid shapes | They swarm, burst or whirl off and become the next slide | Data, science, systems with many parts, slides that grow out of each other | Thin or tiny shapes |
| `liquid` | liquid metal, chrome, metal | Polished chrome and coloured metal | It melts, runs together in the air and sets again | Brands, launches, music, fashion, cars | Dense diagrams |
| `glass` | | Thick clear letters bend a bold print behind them | It shatters, the splinters hang, then close up as the next thing | Design, science, medicine, modern topics | Long 3D titles |
| `paper` | pop-up book, papercraft, pop-up | Cut card standing up from an open book | The page turns and the next slide folds up | Stories, history, teaching, step-by-step plans | A cold corporate tone |
| `bricks` | toy bricks, voxel | Everything built from toy bricks on a studded plate | It bursts, the bricks bounce and build the next one | How things are built, engineering, teamwork, schools | Fine detail and small letters |
| `blocks` | heavy blocks, physics | Solid, matt, heavy letters | A wrecking ball clears the stage and new blocks drop and land | Strong claims, big numbers, pitches, sport | Quiet topics |
| `light` | lines of light, neon | Glowing strokes in a dark room, mirrored in the floor | Strokes streak through the dark and draw the next slide | Technology, energy, networks, routes, evening events | Bright rooms and weak projectors |
| `world` | little world, island, low poly | Every slide is an island with its own weather and time of day | A small plane flies you to the next island | Journeys, road maps, travel, farming, cities | Many words; the scenery is busy |
| `fabric` | silk, cloth | Rich stitched things in front of a silk curtain | A sheet drops over the slide and the next thing pushes up through it | Unveiling something, fashion, food, hotels | A fast pace |
| `balloons` | foil balloons | Shiny foil balloons on ribbons | They rush up and away, new ones fill with air | Celebrations, good news, parties, schools | Sad or serious news |
| `clay` | claymation | Hand-pressed clay with thumb marks, moving like stop motion | Each shape is squashed, rolled and pressed into the next | Friendly explainers, food, health, children | Precise technical drawings |
| `print` | halftone print, halftone, riso | Solid 3D printed live in three inks | You dive into the dots and pull out on the next slide | Culture, food, events, a retro look | Photos, which keep their own colours |
| `ascii` | terminal | The 3D scene typed out in characters | The page is retyped from the top | Software, hackathons, dry humour | Small things and thin shapes |
| `ink` | ink in water, smoke, fluid | Shapes of still ink on pale paper | Colour unwinds into slow threads and gathers again | Calm talks, art, water, health, writing | A fast pace; it is the slowest move |

## Choosing for someone

Start from what the talk should feel like, then what the content is made of.

- One feeling: serious and clean → glass, ink. Loud → blocks, balloons, print. Warm → paper, clay. Expensive → liquid, fabric. Technical → particles, light, ascii. An adventure → world, bricks.
- Lots of charts and diagrams: blocks, clay, paper, particles, light and balloons carry them best.
- A dark room: light, particles, fabric. A bright room: print, blocks, clay, paper.
- A formal audience (a board, a bank, a ministry): glass, ink, fabric, or particles in the company's own colours.

When the person has not named a style, pick the three or four that fit, make `tools/taste.mjs` show their own first slides in each, and say which one you would take and why.

## One style per deck

A deck moves from slide to slide by turning one thing into the next, so it stays in one style. If the person wants two, build two decks, or suggest the change of colour that every style already makes from slide to slide.

## How long a move takes

Three to four and a half seconds between slides, about one for a step, and the words appear in the last third. That suits a talk where the speaker keeps speaking through the move. For a quick pitch, set `pace: 1.4` on the deck. Pressing next during a move hurries it.

## Weight

Glass and ink ask the most of a graphics card, then particles, world, liquid and silk. All of them lower their own sharpness when the computer is slow. For an old laptop or an unknown venue, paper, print, ascii, blocks and clay are the safest.
