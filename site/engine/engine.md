# Rabblings Engine: what it can and cannot do

A summary for AI tools and other developers. Engine and modding only, no story or lore.

Source: https://github.com/lxcom83/rabblings-engine
Modding reference and a guide for AI helpers: `docs/index.html` on this site.

## What it is

A first-person 3D engine that runs in the browser. Our own code. It ships no maps, art, music
or text taken from any other game. Players add files they already own, and those files are read
in the page only: never uploaded, never saved.

## Working now

| Feature | Notes |
| --- | --- |
| Rabblings Ascension: Kilnworks demo | Plays with no files to add |
| Doom, Heretic and Hexen maps | `.wad` and `.pk3`; classic Doom, Hexen and UDMF map layouts |
| Doom maps played Ascension style | Monsters become Kilnworks creatures, weapons and ammo become mana, the exit becomes a rift |
| Rooms, doors, lifts, keys, exits, teleporters, secret rooms, damaging floors | From the map file |
| World of Xeen and Swords of Xeen | Walk their worlds in 3D from the player's own game files; Clouds and Darkside load together |
| Thunderscape | Early test: walks the maps with their scenes, questions and map links |
| Map builder | Draw walls, doors and floors, place monsters, signs and doorways, link maps, test-play; saves in the browser and exports a zip |
| Game format | Plain YAML: one `game.yaml`, one `maps/<id>.yaml` per map, optional `events/<id>.yaml` |
| Game controllers | Bluetooth or wired, with a key and button setup screen |

## Not working yet

- Thunderscape fights and the party.
- Hexen scripted events and moving walls: read from the file, not run.
- Moving floors, ceilings, crushers and stairs: read from the file, not run.
- An asset extractor for supported games.
- Multiplayer. There is none, and none is planned for now.

## Writing a game for it

Games are plain YAML, zipped and loaded with "Load .zip" in the map builder. The hard rules, a
working two-map template and a checklist are on the "Making games" page, which also has a
section written for AI helpers. Use only the engine's own creature names: gnawling, kilnborn,
cinderling, warden, weaveleech, tallyman, kilnking, bloatmaw, flenser, hollowed and
wretchmonger. Other names are not drawn.

## Platforms and licence

Any modern desktop or phone browser with WebGL. Licensed under PolyForm Noncommercial 1.0.0.
