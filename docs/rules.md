# Rules

These are the rules of traditional War, with the same division of territories, written in our own words and applied in full by the server. What the sources leave open and what differs from the tabletop game are at the end.

## Setup

- 3 to 6 players. Each one has an army, among six colors.
- Everyone rolls a die. The highest deals the territories, and a tie rolls again. The 42 territories are dealt around the table, with one army in each. The first turn belongs to the person after the one who received the last territory.
- Everyone receives a secret objective. The objective of eliminating a color only enters the draw if that color is at the table.
- Nobody attacks in the first round: everyone only places armies.

## A turn

Every turn has four steps, in this order: reinforce, attack, fortify and card.

### 1. Reinforce

- **Territories**: half of the total, rounded down, and never fewer than 3 armies.
- **Continents**: whoever owns a whole one at the start of the turn receives its bonus, which can only be placed inside that continent.

| Continent | Bonus | Territories |
| --- | --- | --- |
| Asia | 7 | 12: Middle East, Aral, Omsk, Dudinka, Siberia, Chita, Vladivostok, Mongolia, China, Japan, India and Vietnam |
| North America | 5 | 9: Alaska, Mackenzie, Greenland, Vancouver, Ottawa, Labrador, California, New York and Mexico |
| Europe | 5 | 7: Iceland, England, Sweden, Germany, France, Poland and Moscow |
| Africa | 3 | 6: Algeria, Egypt, Sudan, Congo, South Africa and Madagascar |
| South America | 2 | 4: Venezuela, Peru, Brazil and Argentina |
| Oceania | 2 | 4: Sumatra, Borneo, New Guinea and Australia |

- **Cards**: each one has a territory and a symbol, which is a triangle, a circle or a square. Three equal symbols or three different ones make a trade, and the joker completes any set. The value goes up with every trade made at the table, no matter by whom: 4, 6, 8, 10, 12, 15, 20, 25 and so on, 5 by 5.
- Every traded card that shows a territory of yours puts 2 more armies straight into it.
- With five cards in hand, you must trade before placing armies.

### 2. Attack

- Only from a territory of yours with 2 armies or more to an enemy neighbor. Neighbors are the territories that share a border and the ones joined by the dashed lines on the sea, including the one that goes around the map, between Alaska and Vladivostok.
- The attacker rolls 1 die per army, up to 3, and has to leave 1 army on guard. The defender rolls 1 die per army, up to 3.
- The highest is compared with the highest, the second with the second and the third with the third. In each pair, the lower one loses 1 army. **Ties go to the defense.**
- When the defense runs out, the territory is yours. From 1 army up to the number of dice you rolled moves in, always leaving 1 behind.
- You can attack as many times as you like, from wherever you like, including from the territory you have just conquered.

### 3. Fortify

- Armies move from one territory of yours to another that is its neighbor and also yours. At least 1 always stays in each.
- Each army moves only once per round: the ones that arrive in a territory do not go any further.

### 4. Card

- If you conquered at least one territory in the turn, you receive a card when it ends. Only one, no matter how many you conquered.

## Elimination

Whoever loses their last territory is off the map. Their cards go to whoever eliminated them, up to the limit of five in hand: the ones beyond that go back to the discard pile, drawn at random.

## Victory

You win by accomplishing your objective on your own turn, at the very moment you do it. There are 14:

- **Continents**: Asia and South America; Asia and Africa; North America and Africa; North America and Oceania; Europe, Oceania and one more of your choice; or Europe, South America and one more of your choice.
- **Territories**: any 24, or 18 with at least 2 armies in each.
- **Eliminating a color**: one for each of the six. If the color you draw is your own, or if someone else eliminates it first, the objective changes to 24 territories.

Whoever conquers the whole map also wins. If everyone else leaves the match, the one who stays wins.

## Only in the digital version

- Whoever leaves for good keeps their armies on the map, only defending.
- If it is the turn of someone who lost the connection, the table waits 75 seconds. The armies left to place go to that person's most threatened territory, and the turn passes without attacks. If they are still away, the wait in their next turns is 12 seconds.
- The defense always rolls as many dice as it can, by itself, so the match does not stop.
- When the deck runs out, the discard pile is shuffled again.
- The computer can take any number of seats, as long as a person hosts the room. It follows every rule on this page, with the same dice, and only knows what a person in its seat would know.

## Sources and choices

Grow's official manual does not seem to be available as a PDF, so the rules were checked against these sources, all in Portuguese:

- [Transcription of the manual on RulesPal](https://rulespal.com/war/rulebook)
- [War on Wikipedia](https://pt.wikipedia.org/wiki/War)
- [War, the game, on the Geografia Estratégica blog](http://geografiaestrategica.blogspot.com/p/war-o-jogo.html)
- [The rules, on the War Online blog](https://blogdowaronline.blogspot.com/2008/10/as-regras.html)

The borders and the symbol of each card come from open source versions of War, checked against each other: the 79 connections are the same in [thewar](https://github.com/joselitofilho/thewar) and [Projeto_WAR](https://github.com/henrique-cavalheiro/Projeto_WAR), and the 42 symbols are the same in thewar and [war_analyzer](https://github.com/Marcelomm103/war_analyzer).

Two points follow the online version, because the sources of the tabletop game do not go into detail: the value of the trades after the third one, and the change of the elimination objective to 24 territories.

## What differs from the tabletop game

- **Drawing**: the map was drawn from scratch, from outlines of countries in the public domain (Natural Earth). The division is War's, the art is not. The mountains, the deserts and the trenches are where they belong, but the relief is computed and exaggerated to be read from afar: it is no atlas.
- **Colors**: red, yellow, green, blue, pink and black. The tabletop game has white instead of pink.
- **Objectives**: the conditions are the same, and the titles are ours.

The territories, the connections and the bonuses are in `src/domain/board`, and the objectives in `src/domain/objectives`. Whoever changes a border has to run `npm run world`, which redraws the map and stops if the drawing does not match the list.
