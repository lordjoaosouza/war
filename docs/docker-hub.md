![The War logo over a map where Brazil attacks Algeria, beside a phone with the same attack](https://raw.githubusercontent.com/lordjoaosouza/war/main/docs/images/cover.webp)

# War

The board game War, by Grow, in the browser. The board goes on the TV and is only for watching. Everyone commands their own armies from a phone. It takes 3 to 6 players: friends, the computer or both. In English and Portuguese.

## Open the game

```bash
docker run --rm -p 4200:4200 lordjoaosouza/war
```

1. On the computer, open `http://YOUR-IP:4200/board`. To see your IP, run `hostname -I` on Linux (it is the first one), `ipconfig getifaddr en0` on a Mac or `ipconfig` on Windows.
2. On the phones, on the same Wi-Fi, point the camera at the QR code on the board.
3. Choose a name and a color. Whoever joins first runs the room: they add computers, if friends are missing, and start the match.

On the board, the `F` key opens the full screen and the `M` key turns the sound on. In the terminal, `Ctrl+C` ends the game.

## How to play

Everyone receives a **secret objective**, which only their own phone shows. It may ask for whole continents, for a number of territories or for the end of one of the colors. You win the moment you accomplish yours, on your own turn.

In the first round, everyone only places armies. After that, a turn goes like this:

1. **Reinforce.** You receive one army for every two territories you own, and never fewer than 3. A whole continent gives a few more, to place inside it. Tap a territory of yours and say how many go in.
2. **Attack**, as many times as you like, or not at all. Tap a territory of yours with 2 armies or more, then an enemy neighbor, and choose how many dice to roll.
3. **Fortify.** Move armies between territories of yours that are neighbors.

If you conquered a territory in the turn, you end it with a new card.

### The dice

Each side rolls one die per army, up to 3, and the attacker always leaves one army at home. The dice meet in pairs, from the highest to the lowest. The lower die of each pair loses an army, and a tie goes to the defense. When the defense has no armies left, the territory is yours and you choose how many move in.

### The cards

Three cards with the same symbol, or with three different ones, become armies when you reinforce. The first trade of the match gives 4 armies, the second gives 6, and the value keeps going up, no matter who trades. With five cards in hand, you have to trade.

The [complete rules](https://github.com/lordjoaosouza/war/blob/main/docs/rules.md) are on GitHub.

## Friends far away

```bash
docker run --rm -it -p 4200:4200 -v war:/data lordjoaosouza/war --tailscale
```

[Tailscale](https://tailscale.com) gives the game a public link, which opens on any phone, on any network. It comes inside the image, and only you need an account. The first time, the terminal shows a link for you to log in.

## Options

They go before the name of the image:

| Option | What it does |
| --- | --- |
| `-v war:/data` | Saves the match. Open the game again within 12 hours and it goes on from where it stopped |
| `-e PORT=4300 -p 4300:4300` | Uses another port, in place of `-p 4200:4200` |
| `-e WAR_LOCALE=pt` | Shows the terminal in Portuguese. The screens follow the language of each browser |
| `--network host` | On Linux, in place of `-p 4200:4200`: the game finds the IP by itself |

To update the game, run `docker pull lordjoaosouza/war`.

The code, the other ways to run it and the rest of the documentation are on [GitHub](https://github.com/lordjoaosouza/war).
