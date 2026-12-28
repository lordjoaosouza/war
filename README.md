<img src="docs/images/cover.webp" alt="The War logo, whose A is a fighter jet, over a map where Brazil attacks Algeria. A phone beside it shows the same attack" width="100%">

# War

The board game War, by Grow, in the browser, for 3 to 6 players: friends, the computer or both. The board goes on a big screen or on a live stream and is only for watching. Everyone commands their own armies from a phone, on the same 3D map.

The name, the rules and the division of the territories are War's. The drawing of the map, the logo, the music, the sounds and all the art were made for this project. The game speaks English and Portuguese.

## Play

With [Docker](https://docs.docker.com/get-started/get-docker/), one command is all it takes. There is nothing else to install or download:

```bash
docker run --rm -p 4200:4200 lordjoaosouza/war
```

1. On the computer, open the board by the computer's IP, as in `http://192.168.0.10:4200/board`. To see the IP, run `hostname -I` on Linux (it is the first one), `ipconfig getifaddr en0` on a Mac or `ipconfig` on Windows.
2. On the phones, on the same Wi-Fi, point the camera at the QR code on the board.
3. Whoever joins first starts the match.

Keep the terminal open. `Ctrl+C` ends the game. Some things you can add before the name of the image:

| Add | What it does |
| --- | --- |
| `-v war:/data` | Saves the match. Run the command again within 12 hours and it goes on from where it stopped |
| `-e WAR_LOCALE=pt` | Shows the terminal in Portuguese. The screens follow the language of each browser |
| `-e PORT=4300 -p 4300:4300` | Uses another port, in place of `-p 4200:4200` |
| `--network host` | On Linux, in place of `-p 4200:4200`: the game finds the IP by itself |

`docker pull lordjoaosouza/war` brings the newest version.

### With people far away

[Tailscale](https://tailscale.com) gives the game a public link that opens on any phone, on any network. It comes inside the image, and only you need an account:

```bash
docker run --rm -it -p 4200:4200 -v war:/data lordjoaosouza/war --tailscale
```

The first time, the terminal shows a link for you to log in. `-v war:/data` remembers the login for the next times.

### With Node.js

Without Docker, or to change the game, you need this repository and [Node.js](https://nodejs.org) 22.18 or newer. The first time:

```bash
npm install
```

Every time you play:

```bash
npm run play
```

The command builds the screens, finds the IP of the computer and shows the addresses. The QR code is on `http://localhost:4200/board` from the start, for the phones on the same Wi-Fi. The match is always saved.

For people far away, with Tailscale installed on the computer:

```bash
npm run play -- --tailscale
```

## The board

<img src="docs/images/board.webp" alt="The board in the middle of a match: 42 territories painted in six colors, stacks of armies and a scoreboard with André's turn" width="100%">

This screen is only for watching: it has no commands. A territory takes the color of its owner and keeps its own mountains, rivers and deserts. The scoreboard tells whose turn it is, what they are doing, and how many territories, armies and cards everyone has.

<img src="docs/images/attack.webp" alt="A whole attack: the camera flies to the Atlantic, the dice roll, André wins both pairs and Algeria changes color" width="100%">

In an attack, the camera flies to the border, both territories rise and the dice really roll on the tray. Each pair is compared, highest against highest, and the lost armies jump off the map.

<table>
  <tr>
    <td width="50%"><img src="docs/images/lobby.webp" alt="The lobby, with the QR code, three friends and two computers" width="100%"></td>
    <td width="50%"><img src="docs/images/card-trade.webp" alt="André trades the cards of Congo, India and Omsk for ten armies" width="100%"></td>
  </tr>
  <tr>
    <td><strong>Lobby</strong><br>The QR code to join and who has arrived</td>
    <td><strong>Card trade</strong><br>The three cards and the armies they are worth</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/continent.webp" alt="The announcement that Edu conquers Oceania and earns two more armies every round" width="100%"></td>
    <td width="50%"><img src="docs/images/ceremony.webp" alt="The ceremony, with André as the winner, his objective, the final standings and the awards" width="100%"></td>
  </tr>
  <tr>
    <td><strong>Continent</strong><br>Who conquered a whole one, and the bonus it gives</td>
    <td><strong>Ceremony</strong><br>The champion, everyone's objective and the awards</td>
  </tr>
</table>

The board is also where the sound comes from. War drums and brass play in the lobby, as the match begins and in the ceremony. During the match there is no music, only what happens on the table: the dice on the tray, each army that lands or falls, the drums of a new turn, a conquest, a defense that holds. The phones stay silent. On Android they vibrate when it is your turn and when a battle touches you.

## The phone

<table>
  <tr>
    <td width="33%"><img src="docs/images/phone-join.webp" alt="A form with the name and the six colors" width="100%"></td>
    <td width="33%"><img src="docs/images/phone-reinforcement.webp" alt="The map with Brazil chosen and four armies to place" width="100%"></td>
    <td width="33%"><img src="docs/images/phone-attack.webp" alt="An arrow from Brazil to Algeria and the choice of one to three dice" width="100%"></td>
  </tr>
  <tr>
    <td><strong>Join</strong><br>A name, a color, and you are in</td>
    <td><strong>Reinforce</strong><br>Tap a territory and say how many go in</td>
    <td><strong>Attack</strong><br>From where, to where and with how many dice</td>
  </tr>
  <tr>
    <td width="33%"><img src="docs/images/phone-conquest.webp" alt="The dice at rest and the question of how many armies move into Algeria" width="100%"></td>
    <td width="33%"><img src="docs/images/phone-cards.webp" alt="Four cards in hand, three of them ready to trade for ten armies" width="100%"></td>
    <td width="33%"><img src="docs/images/phone-objective.webp" alt="The Atlantic Crossing objective, with the progress in each continent" width="100%"></td>
  </tr>
  <tr>
    <td><strong>Conquer</strong><br>The dice stop, and you choose how many move in</td>
    <td><strong>Cards</strong><br>Three that match become armies</td>
    <td><strong>Objective</strong><br>Only you see it, with how much is left</td>
  </tr>
</table>

It works standing or lying down. One finger drags the map, two fingers zoom and a tap chooses. What can be tapped stays lit and the rest goes dark. The result of the dice only shows up here once they stop on the board, so nobody spoils the surprise.

A phone that cannot open 3D plays just the same: instead of the map, it lists the territories.

## Against the computer

<table>
  <tr>
    <td width="33%"><img src="docs/images/phone-computer.webp" alt="The host's phone: André, two computers, the button to start the match and the choice between easy, medium and hard" width="100%"></td>
    <td>
      <p>Alone, or short of friends? The host adds computers with a tap, up to 6 players in all, and chooses how well they play. The level holds for every computer in the room.</p>
      <ul>
        <li><strong>Easy</strong> attacks little and neglects its borders.</li>
        <li><strong>Medium</strong> guards its borders and picks its battles. It wins 77% of the matches against two easy ones.</li>
        <li><strong>Hard</strong> weighs the odds and chases its objective. It wins 53% of the matches against two medium ones, and 85% against two easy ones.</li>
      </ul>
      <p>The computer follows the same rules, rolls the same dice and never sees anyone's cards or objective. Battles between computers play faster, so your turn comes sooner. If the room is full, a friend who arrives takes the seat of a computer.</p>
    </td>
  </tr>
</table>

## A turn

| Step | What to do |
| --- | --- |
| Reinforce | Place half as many armies as you have territories, at least 3, plus the bonus of each whole continent and the card trades |
| Attack | Leave a territory of yours that has 2 armies or more for an enemy neighbor, with 1 to 3 dice. Ties go to the defense |
| Fortify | Move armies to neighboring territories of yours. Each army moves only once |
| Card | Earn one, if you conquered at least one territory |

The first to accomplish their own secret objective wins. The full rules, their sources and what differs from the tabletop game are in [docs/rules.md](docs/rules.md).

## The room

- **The host** is the first person to join. They start the match, with 3 players or more, and decide about the computers. If they lose the connection before that, they lose the post after 20 seconds.
- **At the end**, the ceremony lasts 1 minute. The first person to join the next match, from the phone, hosts the new room. The computers stay, at the same level.
- **Lost the connection?** You go back to your own seat automatically. On another device, open the link and tap "Come back as".
- **Was it their turn?** The table waits 75 seconds and moves on.
- **Only computers left?** When the last person leaves, the room opens again for another match. Whoever was eliminated can also stop watching and do the same.
- **Nobody connected?** The match waits, computers included. After three hours it ends.

A screen that crashes, or that was left open while the game was updated, reloads by itself and goes on from the same point.

## Streaming

Open `http://localhost:4200/board` in full screen (the `F` key) and capture the window. In OBS, a "Browser" source with that address at 1920 × 1080 also works.

- **Sound**: browsers only allow audio after a click, so the board opens with a "Turn the sound on" button. From then on, move the mouse to see the button, or use the `M` key. In OBS, tick "Control audio via OBS".
- **Visible window**: browsers stop drawing a window that is minimized or covered. The match goes on and the board comes back up to date, but the captured image freezes meanwhile. The "Browser" source in OBS does not have this problem.
- **Delay**: whoever watches the stream sees everything a few seconds later. The phones follow the board here, not the one on the stream.

## Language

Each screen opens in the language of its browser and has a button to change it. The preview of a shared link is always in English. Adding `?lang=en` or `?lang=pt` to the address also works, which helps in OBS. The terminal follows the language of the system.

## Same Wi-Fi

| What happens | What to do |
| --- | --- |
| The phone does not open the address | With Node.js or `--network host`, the firewall may be closed. On Ubuntu, `sudo ufw allow 4200/tcp` opens it. On Windows, let the game through when the system asks |
| It still does not open | Check that both are on the same network. Guest networks usually keep the devices apart |
| The phone's screen turns off during the match | Browsers only keep the screen on for `https` addresses. Raise the time in the phone's settings, or play with `--tailscale` |

## Public link

`--tailscale` opens a [Funnel](https://tailscale.com/kb/1223/funnel) and closes it when the game ends. On your computer, it leaves the other services you publish alone: if port 443 is taken, it uses 8443 or 10000. In Docker, the game shows up in your Tailscale network as a machine called `war`.

| Message | What to do |
| --- | --- |
| "The Funnel is not enabled in your Tailscale account yet" | Open the link it shows, enable the Funnel and go back to the terminal |
| "Tailscale only lets the administrator open the Funnel" | Run `sudo tailscale set --operator=$USER` once |
| The link does not open on the phone | The first time, the address can take up to 10 minutes to work on the internet |

Shared in a chat, the link shows a picture of the game and what it opens: the room, or the board if it ends in `/board`. The preview always uses the address that was shared, so there is nothing to set up.

Anyone with the address can join the room. If someone you don't know shows up, close it with `Ctrl+C` and open it again with `--new` when you want to play.

## Commands

| Command | What it does |
| --- | --- |
| `npm run play` | Opens the game for the same Wi-Fi. `npm run play --local` does the same |
| `npm run play -- --tailscale` | Opens the game with a public link. Up to npm 11, `npm run play --tailscale` works too |
| `npm run play -- --new` | Discards the saved match and opens an empty room |
| `npm run simulate -- 4 hard` | Four bots play by themselves, to see the board working. The level can also be `easy` or `medium` |
| `npm test` | Checks the rules, the room, the server and whole matches between computers |
| `npm run typecheck` | Checks the types |
| `npm run guide` | Opens the colors and the pieces of the interface in the browser |
| `npm run world` | Redraws the map: coastline, territories, relief and sea floor |
| `npm run logo` | Redraws the logo and the icons |
| `npm run image` | Builds the Docker image on this computer |
| `npm run image:publish` | Builds the image for Intel and ARM and sends it to Docker Hub |

The options, such as `--new`, also go at the end of the Docker command.

The bots join as phones do, and need the game open in another terminal window.

| Variable | What it changes |
| --- | --- |
| `PORT` | The port of the game, which is 4200 |
| `WAR_LOCALE` | The language of the terminal: `en` or `pt` |
| `WAR_PUBLIC_URL` | The address on the QR code and in the preview of the link, when the game should not look for it: one of your own, or the IP, as in `http://192.168.0.10:4200` |
| `WAR_HOST` | Who reaches the server: `0.0.0.0` is the whole network, and `127.0.0.1` is only this computer |
| `WAR_DATA_FILE` | Where the match is saved, which is `data/room.json` |

With Docker, each variable goes after an `-e`.

## Inside

| Folder | What is in it |
| --- | --- |
| `src/domain` | The rules of War: map, cards, objectives and turns. It depends on nothing |
| `src/application` | The room, the messages, the pace of the scenes and the computer player |
| `src/infrastructure` | HTTP, WebSocket, files, network and Tailscale |
| `src/presentation` | The texts in both languages, the terminal, the screens and the preview of the links |
| `src/main` | Puts the pieces together and starts the game |
| `tools` | Draws the map and the logo |
| `tests` | Rules, room, server, screens and architecture |

The server rolls, validates and stores everything. The board only receives what is public: nobody's cards or objective go through it ahead of time.

To change the screens with live reload, leave `npm run server` open and run `npx vite` in another window.

- [Architecture](docs/architecture.md): the layers, the path of an order and where to change each thing
- [Design](docs/design.md): the colors, the pieces and the reason for each choice
- [Rules](docs/rules.md): everything the server applies
