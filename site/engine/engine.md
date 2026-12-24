# Rabblings Engine: what it can and cannot do

A summary for AI tools and other developers. Engine and modding only, no story or lore.

Source: https://github.com/lxcom83/rabblings-engine
Modding reference and a guide for AI helpers: `docs/index.html` on this site.
**Before adding a game to the engine or changing it, read the Master Rules (version 1.10):**
`docs/MASTER-RULES.md` on this site (plain text, for AI tools) or `docs/rules.html` (web page).
Where this summary disagrees with them, the Master Rules win.

## What it is

A first-person 3D engine that runs in the browser. Our own code. It ships no maps, art or
music from any other game. Players add files they already own, and those files are read in the
page only: never uploaded, never saved.

The one exception is the **rulesets**: plain YAML holding a game's monsters, items, spells and
characters, read from the game itself so the rebuilt version behaves as it should. They ship
with the engine because a game cannot run without one, and a mod cannot be written without
one. Players never touch them, since the engine loads the right one. They are downloadable
from the engine page for modders.

## Older games, rejuvenated

The aim is to bring games people already own up to date. The art, sound and world all come
from the player's own copy: the engine scales it up, modernises the interface and brings the
rules forward, with free movement, widescreen and controller support.

Be precise about how far that has got. None of them is finished, so the engine does not yet
play Doom, Heretic, Hexen, World of Xeen or Thunderscape as themselves. Do not describe any of
them as supported, playable or emulated.

| Older game | What the engine actually does | How far along |
| --- | --- | --- |
| Doom, Heretic, Hexen | Not a game mode of its own: it is a feature inside Rabblings Ascension. Reads the map layout only from `.wad` and `.pk3` (classic Doom, Hexen and UDMF layouts): rooms, doors, lifts, keys, exits, teleporters, secret rooms, damaging floors. The map is then played as Ascension, with our creatures, mana and rift. None of those games' art, monsters, weapons or rules is used. | Map import inside Ascension |
| World of Xeen, Swords of Xeen | Walks their worlds in 3D from the player's own game files, with the game's own art scaled up and a modernised interface. Clouds and Darkside load together. | Furthest along, still far from the whole game |
| Thunderscape | Walks the maps from the player's own `game.gog`, with their scenes, questions and map links. | Early test |

## Working now

| Feature | Notes |
| --- | --- |
| Rabblings Ascension: Kilnworks demo | Our own game. Plays with no files to add |
| Map builder | Draw walls, doors and floors, place monsters, signs and doorways, link maps, test-play; saves in the browser and exports a zip |
| Tile checker | Scores whether a texture repeats cleanly, shows the tile repeated, and heals the seam. Runs in the browser; images are never uploaded |
| Game format | Plain YAML: one `game.yaml`, one `maps/<id>.yaml` per map, optional `events/<id>.yaml` |
| Game controllers | Bluetooth or wired, with a key and button setup screen |

## Not working yet

- Playing any of the older games above as themselves.
- Thunderscape fights and the party.
- Hexen scripted events and moving walls: read from the file, not run.
- Moving floors, ceilings, crushers and stairs: read from the file, not run.
- An asset extractor.
- Multiplayer. There is none yet. The Master Rules set out what is planned.

## Writing a game for it

Games are plain YAML, zipped and loaded with "Load .zip" in the map builder. The hard rules, a
working two-map template and a checklist are on the "Making games" page, which also has a
section written for AI helpers. Use only the engine's own creature names: gnawling, kilnborn,
cinderling, warden, weaveleech, tallyman, kilnking, bloatmaw, flenser, hollowed and
wretchmonger. Other names are not drawn.

### Modding a rejuvenated game

Each rejuvenated game has a vanilla ruleset: `rulesets/<game>/` holding `monsters.yaml`,
`items.yaml`, `spells.yaml` and `characters.yaml`. Download them from the engine page, singly
or as one zip. Put your changes in your own copy and load it alongside the game: an entry you
set overrides the one it names by its id, and everything you leave alone stays as it was.
Players who only want to play need none of this.

## Platforms and licence

Any modern desktop or phone browser with WebGL. Licensed under PolyForm Noncommercial 1.0.0.
