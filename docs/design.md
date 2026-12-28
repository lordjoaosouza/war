# Design

<img src="images/relief.webp" alt="Asia seen from above, with the snow of the Himalayas, the deserts of Arabia, the islands of Indonesia and the trenches of the Pacific" width="100%">

The screen is the map. Four rules decide the rest:

1. **The map is behind everything.** It fills the whole screen, on the board and on the phone. The interface floats on top of it.
2. **Glass has no color.** It only darkens the map enough for white text.
3. **Color always belongs to someone.** Red, yellow, green, blue, pink and black are armies, never decoration. Only the army in focus paints a large area.
4. **The whiter it is, the closer to your finger.** White is what you press now, where you type and what was just said.

To see it all working, with the real pieces:

```bash
npm run guide
```

<img src="images/guide.webp" alt="The guide page: surfaces, buttons, the six armies, cards, type, progress and the logo" width="100%">

## Colors

They are in `src/presentation/web/shared/styles/theme.css`.

| Name | Value | Use |
| --- | --- | --- |
| `--sea` | `#061826` | What shows before the map loads |
| `--glass` | `rgb(8 30 50 / 0.5)`, over a blur | Where people read |
| `--veil` | white at 13% | An ordinary button on the glass |
| `--veil-strong` | white at 27% | What is chosen |
| `--light` | `#ffffff` | Text on the glass and the action of the moment |
| `--light-soft` | white at 78% | Supporting text |
| `--paper` | `#f7fafc` | What was just said, and the field where people type |
| `--night` | `#0a2236` | Writing on white |
| `--alert` | `#ffb3a1` | Losses, refusals and what has no way back |

The armies are in `src/presentation/web/shared/theme/army-palette.ts`, each with the ink that can be read on top of it.

| Army | Paint | Ink | Contrast |
| --- | --- | --- | --- |
| Red | `#C9281C` | White | 5.5 to 1 |
| Yellow | `#FFCB2E` | Dark | 11.9 to 1 |
| Green | `#2FA35A` | Dark | 5.6 to 1 |
| Blue | `#1C4FCB` | White | 6.9 to 1 |
| Pink | `#C25BB0` | Dark | 4.6 to 1 |
| Black | `#2A2B31` | White | 14.1 to 1 |

People with color blindness can tell them apart too. The closest pair is blue and pink for those who do not see red, with a difference of 9.6 (ΔE 2000). Whoever changes a color should measure again.

## Surfaces

There are three, in `surfaces.css`.

- **Glass** is where people read. It blurs the map and keeps a bright edge on top, as if the light came from there.
- **Plate** is the glass painted with the color of an army: whose turn it is, who attacks, who won.
- **Paper** is white: a refusal, the secret objective once revealed, the name field.

There are three radii: `--corner-surface` for the surfaces, `--corner-control` for what is pressed or read inside them, and `--corner-piece` for the dice. Whatever is a single line, such as a notice, is round at both ends. When a piece touches the edge of another, its radius is the outer one minus the gap between them, so both curves share the same center.

## Spacing

Four measures decide the distances. The first two are larger on the board, which is read from afar. The last two are for the phone, where everything is close together.

| Name | Phone | Board | Between |
| --- | --- | --- | --- |
| `--gutter` | 0.7 rem | 1.6 rem | A surface and the edge of the screen, or the next surface |
| `--inset` | 1.1 rem | 2 rem | The edge of a surface and what is inside |
| `--group` | 1 rem | | Two groups inside a surface |
| `--gap` | 0.5 rem | | Two pieces of the same group |

Everything inside a surface starts and ends on the same line: titles, plates, buttons and small print. Only two things go from edge to edge, because they belong to the surface itself: the bar at its foot and the row of whoever is playing. What does not fit gets narrower letters or goes on below, but it never crosses that line.

## Type

A single family, Archivo, at its normal width. The weight tells the role.

| Role | Weight |
| --- | --- |
| Display | 740 |
| Title | 680 |
| Strong | 600 |
| Support | 520 |
| Text | 450 |

There are seven sizes, from `--size-1` (0.98 rem) to `--size-7` (2.7 rem). On the board, which is read from afar, the smallest is the third. Only the big announcements leave the scale, because they fill the space they have.

A long name gets narrower letters before it gets smaller. All the digits have the same width, so a count does not shake when it changes. No label is written in capital letters.

## Pieces

- **Token**: an army, as a disc of its color. It fades when the person is offline or off the map. There are no icons for people: the color is the identity.
- **Button**: a veil on the glass. The main action of the moment is white, and there is only one per screen. What has no way back is the color of `--alert`.
- **Choice**: segments side by side on a veil, to pick one among a few, such as the dice or the level of the computer. The chosen one is lit.
- **Counter**: a number between a minus and a plus, with the name of the territory under it. The button that has nothing left to do goes dark.
- **Bar**: the foot of a surface, split into equal parts by thin lines, for what is always at hand and is not the action of the moment. It has no buttons of its own shape inside it, so it takes the corners of the surface. When the phone lies down, it goes to the foot of the map. No action is an underlined link.
- **Card**: a piece of the real map in the color of its owner, with the symbol in the corner.
- **Progress**: one segment for each step, in the turn and in the objective. Nobody has to compare lengths to know how much is left.
- **Dice**: always in the color of who rolls them. They are the same model on the board and on the phone.

## The map

There is no satellite photo. The coastline and the countries come from Natural Earth, in the public domain, and the rest is computed by `npm run world`:

1. The tables in `tools/world/geography` say where 184 mountain ranges, 51 plateaus, 57 rivers, 27 lakes, 45 undersea ridges and 13 trenches are.
2. The rain runs down and digs the valleys, until only crests and slopes are left.
3. Temperature and moisture decide between snow, tundra, forest, savanna and desert.
4. In the sea, the depth goes from the pale beach to the dark trench.

<img src="images/territories.webp" alt="The same Asia with armies: Davi holds from Omsk to Vietnam in yellow, and China rises as a block cut out of the land" width="100%">

The heights are exaggerated to be read from afar, and the ground is flatter around each army, so the stack has where to sit. A conquered territory takes the color on top, and the relief and the light stay underneath. Whoever attacks and whoever defends rise from the sea as blocks cut out of the land.

On the phone the scene is the same, with smaller images.

## The logo

Three letters in white, and the A is a fighter jet seen from above, with its nose higher than the rest. The W and the R are cut at the same slope, which leaves the jet a corridor of the same width on each side. `npm run logo` redraws everything from the measurements in `tools/logo`.

- Use it in white on the map or on glass, and in `--night` on paper.
- Do not paint it with the color of an army, tilt it or outline it.
- At icon size, use only the jet, which is in `src/presentation/web/public`.

### In a shared link

<img src="../src/presentation/web/public/link-preview.jpg" alt="The logo over the map, with an arrow from Brazil to Algeria and the armies of six colors" width="60%">

Chat apps show this picture small, and some cut it into a square. So the logo and the attack stay in the middle, and there are no words: the app writes the title and the text beside it.

## Notices

- Each screen has a place reserved for them. None covers a button, the scoreboard or another notice.
- The big announcement is something else. It takes the center of the board for a few seconds, when the news is the scene itself: a continent conquered, an army eliminated, the turn that changes.
- On the phone, a refusal shows up over the player's name, inside the open sheet or right below the field that has to change. It stays longer when the text is longer.
- The text says what happened and what to do: "André is already in the room. Use another name."

## Motion

- The duration of the scenes is in `src/application/pacing`, and the board and the phones follow the same one.
- In the interface, only what changed moves. What arrives comes fast and settles slowly. On the map, only the sea and the clouds move by themselves, and very slowly.
- People who asked their device for less motion get the interface without animations. People who asked for less transparency get a nearly solid glass.

## Writing

Plain words, short sentences and a verb on the button: "Start the match", "Go to the attack", "Trade for 10 armies". The button says what happens next, never what is already true: "Turn the sound on" becomes "Turn the sound off". The same thing has the same name in the whole game, on the board and on the phone.

Every text exists in English and in Portuguese, in `src/presentation/i18n/locales`. In examples and tests, the players are André, Beto, Caio, Davi, Edu and Fábio. The computers are Ares, Zeus, Thor, Odin, Atlas and Hades.
