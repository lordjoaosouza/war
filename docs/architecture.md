# Architecture

One Node process serves the screens, holds the room and applies the rules. The screens only draw what it tells them. Everything is TypeScript, and Node runs the `.ts` files directly: only the screens go through a build.

The code has no comments. What a name cannot say is in this document.

## Layers

| Layer | What it knows | What it may import |
| --- | --- | --- |
| `src/domain` | The rules of War, as data and pure functions | Nothing |
| `src/application` | The room and its stages, the messages, the pace of the scenes, the computer player | `domain` |
| `src/infrastructure` | HTTP, WebSocket, files, network, Tailscale, clock and randomness | `application`, `domain` |
| `src/presentation` | The texts in both languages, the terminal, the screens and the preview of the links | `application`, `domain` |
| `src/main` | How the pieces fit together | Everything |

Dependencies only point inwards. A layer is only entered by its subpath, such as `#domain/board/territories.ts`, and relative imports stay inside a layer, so every crossing is visible.

`tests/architecture.test.ts` guards this. It fails if a dependency points outwards, if `domain` or `application` import a package or a platform module, if two modules depend on each other in a circle, or if someone writes a comment.

What the inner layers need from the world is an interface of theirs, and the adapter comes from outside:

| Interface | In the game | In the tests |
| --- | --- | --- |
| `Clock`, `Scheduler` | The system's | Time moved by hand |
| `RandomSource` | `node:crypto` | Seeded or loaded dice |
| `Identities` | `node:crypto` | Sequential |
| `RoomRepository` | A file | Memory |
| `ClientConnection` | A WebSocket | A device that keeps what it receives |
| `Tunnel` | Tailscale Funnel | A fake |
| `InviteLocator` | The address on the network, the one of the Funnel or a fixed one | A fake |
| `PublishingReporter` | The terminal | A list |

Instead of a growing `switch`, each family has a registry with one entry per kind: orders, objectives, messages, scenes, durations and texts. The types demand every entry, so the compiler points out what is missing when a new kind appears.

## The path of an order

1. The phone sends `{ type: 'order', number, order }`.
2. `RoomGateway` hands the text to `parseClientMessage`, which only lets known shapes through.
3. `Room` gives the command to the current stage. `MatchStage` finds the seat and checks that the board has finished the previous scene.
4. `executeOrder`, in the domain, checks the rules, changes the match and returns the events, such as `battleFought` or `continentConquered`. A broken rule throws a `RuleViolationError` with a code, which each screen says in its own language.
5. `Audience` sends the new state and the events to every screen, each with only what it may see.
6. The board plays one scene for each event. The phones wait the same time and only then reveal the result.

## The room

`Room` is the door. Behind it, `StageDirector` holds one stage at a time: `LobbyStage`, `MatchStage` or `CeremonyStage`. A stage says which commands it accepts, what everyone sees and what is saved. `Seating` knows which device sits where.

- Whoever joins first is the host. During the ceremony the next lobby is already open, so its first arrival hosts the next match.
- Each device keeps a random token, which takes it back to its seat. When a seat is reclaimed on another device, the old and the new tokens are both valid, and everyone at the table is told.
- If the person whose turn it is loses the connection, the table waits 75 seconds, or 12 if they missed their last turn too. Then `playPassiveTurn` trades if it must, reinforces the most threatened territory and never attacks. With nobody connected, the match just waits.
- Whoever leaves for good keeps armies that only defend.
- People come before computers. Whoever joins a full room takes the seat of the last computer, and a computer gives up its name or its color to whoever asks for it. Only a person can host.
- When only computers are left in a match, whoever leaves takes the room back to the lobby, with the same computers and the same level.
- The state goes to a file, readable only by its owner, a quarter of a second after each change. It is good for 12 hours.

Some choices in the rules are easy to miss:

- Occupation is automatic when only one die was rolled, or when the conquest already accomplishes the objective.
- If a match ends while someone chooses how many armies move in, the maximum moves in, so no territory is left empty.
- When an objective asks for one more continent, the closest one counts.

## The computer

`src/application/computer` plays a seat. `ComputerPlayer` receives what a phone receives, which is the public view and the secrets of its own seat, and answers with one order. It has no other way to look at the match, so it cannot cheat.

For each move, it imagines the position that would come next and gives it a value. `appraisal.ts` adds up:

- **Strength**: territories and armies. An army is worth more on the way to the objective, and less when it has no enemy around.
- **Continents**: the bonus of each whole one.
- **Objective**: the less there is in the way, the stronger it pulls.
- **Exposure**: what a neighbor could take, times the odds of taking it.

The odds are not guessed. `battle-forecast.ts` computes how a battle fought to the end may go, exactly for up to 45 armies on each side and in proportion beyond that.

A level is a set of five numbers in `temperament.ts`: how strongly the objective pulls, how much the exposure matters, how much the conquests that could come next count, how large its whims are, and how many battles it fights in a turn. From the seventh round on, every level gets bolder, so that equals do not face each other forever.

The levels were chosen by playing, 60 matches for each table of three. Among equals, each one would win 33%.

| At the table | Victories of the first |
| --- | --- |
| Hard against two medium | 53% |
| Hard against two easy | 85% |
| Medium against two easy | 77% |

On the server, `ComputerTurns` waits for the scenes to end and for a short pause, and then plays. It stops while nobody is connected. The bots of `npm run simulate` are the same player behind a real WebSocket, which exercises the whole path of an order.

## Time

`src/application/pacing` has one table with the duration of every scene. The server uses it to know when the next order may come, the board to play the scenes, and the phones to know when to reveal.

- An attack holds the next orders until its scene ends. Placing, moving and ending the turn do not: the player goes on and the board catches up.
- What happens only among computers plays 1.5 times faster, so a person's turn comes sooner. The room sends the pace with the events, and every screen follows it.
- An order that arrives up to 450 ms early waits instead of being refused, because clocks and networks are never exact.
- The board speeds up to 3 times to catch up. If it is more than 9 seconds late, it cuts straight to the present.
- Every state carries the time of the server, so the countdowns agree on every screen.

## Secrets and safety

- The board and the visitors receive `self: null`. Cards and objectives travel only in the `self` of their owner, and everyone else gets the number of cards. The objectives are revealed by the ceremony.
- The dice are rolled on the server, with `node:crypto`. The physics on the board only shows the result.
- Without `--tailscale`, the server listens on the whole network, and whoever is on the same Wi-Fi can open the game. With it, the server listens only on `127.0.0.1`, and the Funnel is the only way in from outside.
- The WebSocket only accepts pages from the same address, messages of up to 4 KB, 80 connections, and bursts of 40 messages with 15 more per second. An unknown shape closes the connection.
- Text files are compressed in memory when the server starts, because the bandwidth of the Funnel is limited.
- When the page connects, the server tells it which build it serves. A page left open across an update reloads once.

## Opening the game

`src/main/play.ts` builds the screens if they are out of date and opens the game. `src/main/server.ts` only opens it, and is what the Docker image runs. The way in is a door, chosen in `src/main/doors.ts`, and the `Invite` tells the board and the phones which address to show.

- **Same Wi-Fi**: `NetworkInviteLocator` looks for the address of this computer. It is the one of the network card that leads to the internet, and the cards of containers, virtual machines and VPNs do not count. From inside a container or a virtual machine, the right address cannot be seen. The game then learns it from the first visit, because every connection says which address was typed.
- **Public link**: `GamePublisher` knows nothing about Tailscale. It asks a `Tunnel` for obstacles, opens it, waits for the address and reopens it if it drops, up to 6 times. `FunnelTunnel` runs the `tailscale` command, reads its answers and picks a free port among 443, 8443 and 10000. It never resets the configuration, because other services may be published there.
- **Public link in Docker**: `SelfContainedTunnel` starts a Tailscale of its own, which needs no administrator, shows the link to log in and hands over to `FunnelTunnel`.

### The preview of a link

Chat apps read the Open Graph tags of a page to show its picture, and they need whole addresses. The game has no address of its own, so the tags are written at each visit:

- `requestOrigin`, in `src/infrastructure/http`, finds out which address was opened. The Funnel, like most proxies, tells it in `X-Forwarded-Host` and `X-Forwarded-Proto`. On the same Wi-Fi, the `Host` header is enough. `WAR_PUBLIC_URL`, when set, comes first.
- `linkPreview`, in `src/presentation/sharing`, writes the tags, always in English. It stays out of `src/presentation/web`, because the Docker image does not take that folder.

## The Docker image

- The first stage builds the screens. The last one only receives files and runs nothing, so any computer can build the image for ARM too.
- `.dockerignore` lists what may go in, not what has to stay out. A saved match, which holds the tokens of the seats, never ends up in an image.
- The server does not run as root. `/data` holds the saved match and the login to Tailscale.
- `/war/licenses` has the licenses of what goes along: the packages on the screens, the font and the Tailscale client.
- The overview on Docker Hub is a copy of [docker-hub.md](docker-hub.md), pasted there by hand.

## The screens

They use Preact with signals, and Vite builds them. `/board` is the board and `/play` is the player. The bare address opens the player on a phone and a choice between both on a computer. Each screen is loaded on demand.

The texts are in `src/presentation/i18n`. A locale is an object that implements `WebMessages` and `CliMessages`, so a missing text does not compile. Texts kept in signals are functions of the messages, and changing the language changes the whole screen at once, the names on the map included.

### The board

`Director` receives the states and turns each event into a scene, one file per scene in `board/direction/scenes`. The scenes only talk to the `Stage`: the world, the dice, the sounds, the camera and the announcer. The panels are Preact components that read `BoardView`.

### The phone

`PlayerSession` joins small parts, each with one job: what is on the table, what was chosen, what was placed and not sent yet, whether orders are locked, and which scene is playing. Taps on the map and on the buttons reach the same controls.

- When there is a single possible target, it is chosen at once. Tapping an enemy attacks it from the strongest neighbor.
- The choice of dice lasts while the same attack is repeated.
- After a conquest, the attack usually goes on from the new territory.
- The 3D map is built once, while the person waits in the lobby.
- Without WebGL, the map gives place to a list of territories.

### The world

`presentation/web/world` is the same on the board and on the phone. `WorldScene` is its facade, and the phone asks for smaller images.

- **Ground**: one mesh with the relief, painted in the shader. The index of each territory is an image read without interpolation. The borders are smooth because the 16 nearest texels vote, with the weights of a B-spline.
- **Overlaps**: a single table, `DRAW_ORDER`, says what is drawn over what. Arrows ignore depth.
- **Around the world**: territories more than 60 units apart, such as Alaska and Vladivostok, connect through the edges of the map.
- **Stacks**: a stack is a single mesh, with 12 tokens at most.
- **Territories**: up to 4 changes are animated. More than that appear at once.
- **Frames**: at rest, the board draws about 30 frames per second and the phone stops drawing. Only the phone lowers its sharpness when frames take too long.
- **Covered windows**: browsers stop animation frames for them, so a timer moves the match forward every 200 ms and nothing piles up.
- **Lost graphics context**: the board reloads. The phone rebuilds the map as soon as it is visible.

### The dice

Each throw is rehearsed with Cannon, up to 24 times, until every die lies flat. The recording is then played with each die turned so that the value from the server ends up on top. The phone shows portraits of the same dice, photographed once with the map's own renderer, to avoid a second graphics context.

### The sound

There are no audio files. `Synthesizer` makes every sound while the board is open, and `GameSounds` says how each event sounds.

The music is written as text, in `board/audio/music/scores`. In a melody, `D4:1.5` is a note and its length in beats. In a rhythm, each character is a sixteenth: `X`, `x` and `o` are strokes from strong to soft, `~` is a roll and `.` is silence. A bar that does not add up is refused, and the tests read every score.

- `Orchestra` turns a score into notes for the brass, the strings and the drums.
- `Performance` books the notes less than 2 seconds ahead. If the computer sleeps, the missed ones stay silent and the music comes back on the beat.
- `Soundtrack` changes from one piece to the next on the beat. `assembly` plays in the lobby, `advance` as the match begins, `order` is the strike that ends the deal, and `triumph` plays in the ceremony. After half a minute the last one goes on behind the conversation.

Browsers only allow sound after a click or a key. `SoundSwitch` joins that rule and the choice of the person, so there is a single button and it always tells what the next press does.

### Browser quirks

- Safari ignores a blur that comes from a CSS variable, so the value is written out in `surfaces.css`.
- An element with transparency hides the map from the glass inside it, so the glass moves as a whole and never fades through its parent.
- A glance at another window for less than 4 seconds does not interrupt the scene.
- Images are downloaded in up to 3 attempts and read 128 rows at a time, so a weak phone does not run out of memory.

## The generators

`npm run world` draws the map in about a minute, using 0.9 GB of memory. Nothing is downloaded: the outlines come from the `world-atlas` package (Natural Earth), and the relief is computed from the tables in `tools/world/geography`.

1. **Projection**: Europe is enlarged and the oceans shortened, so an army fits in every territory. Iceland, Japan, New Guinea, Great Britain and Madagascar get a magnifier of their own.
2. **Territories**: most countries belong whole to a territory. The large ones, such as Russia, Canada and the United States, are split by the nearest seed, with noise in the border. Straits are opened between territories joined only by sea, or not joined at all.
3. **Check**: two neighbors have to share at least 5 units of border, and the others cannot touch. If the drawing does not match the list of borders, the command stops.
4. **Relief**: rain runs to the lowest neighbor and digs more where more water passes. The ground is flattened within 6 units of each army, so the stack has where to sit.
5. **Painting**: light is stored apart from color, so a territory can take the color of its owner without losing the relief.

The same input gives the same bytes. Colors are accumulated in 32-bit floats, so changing the order of the sums changes the files. A width can be passed to test faster, but it overwrites the images with a lower resolution.

`npm run logo` draws the logo and the icons from the measurements in `tools/logo`.

## Tests

```bash
npm test
```

- **Domain**: each rule, on small matches with loaded dice.
- **Application**: the room, with time moved by hand, and whole matches between computers of every level. After every order they check that no card was lost or repeated, that every territory has an owner and an army, and that the turn belongs to someone still in the match. Another test makes sure that each level still beats the one below.
- **Infrastructure and main**: the real server, with real sockets and files, and a stand-in for the `tailscale` command.
- **Presentation**: the texts in both languages, the preview of the links, the phone session, the music and the sound button, without a browser.
- **Architecture**: the rules in this document.

## Where to change things

| To | Change |
| --- | --- |
| Add a language | A folder in `src/presentation/i18n/locales` and its entries in `locale.ts`, `web-messages-for.ts` and `cli-messages-for.ts` |
| Add an objective | `src/domain/objectives`. A new kind also needs an evaluator, in `src/domain/match/objectives`, and its texts |
| Add an order | `src/domain/match/orders`, and its shape in `parse-client-message.ts` |
| Add an event | `src/domain/match/match-event.ts`, its scene on the board and, if it takes time, its duration |
| Change a border | `src/domain/board/connections.ts`, and then `npm run world` |
| Change the pace | `src/application/pacing/scene-timing.ts` and, among computers, `scene-pace.ts` |
| Change the music | `src/presentation/web/board/audio/music/scores`, one file per piece, and `soundtrack.ts` for a new one |
| Change how the computer plays | `src/application/computer/temperament.ts` for the levels, `appraisal.ts` for what it values |
| Change what a shared link shows | `src/presentation/sharing/link-preview.ts` and the picture, `link-preview.jpg`, in `src/presentation/web/public` |
| Use another tunnel | A class that implements `Tunnel`, chosen in `src/main/doors.ts` |
| Add an option to the command | `src/main/command-options.ts`, what it changes in `settings.ts` and its line in the `usage` of each language |
