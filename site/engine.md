# Rabblings Engine: technical summary

Engine and modding capabilities only. Source: github.com/lxcom83/rabblings-engine (public).

## What it is

A first-person 3D engine that runs in the browser, built on Three.js (r128). Our own code. It ships no maps, art, music or text from any other game. Players load files they own, and those files stay on their device.

## Status

| Feature | Status |
| --- | --- |
| Read Doom, Heretic and Hexen maps (`.wad`, `.pk3`, UDMF text maps) | Working |
| Walk loaded maps in a browser test page (the Map Lab) | Working |
| Rooms, doors, lifts, keys, exits, teleporters, secret rooms, damaging floors | Working |
| Monsters and pickups mapped to engine roles and items | Working, names are placeholders |
| Use Rabblings materials for walls and floors, or the file's own art | Working |
| Hexen scripted events and moving walls | Read, not yet run |
| Moving floors, ceilings, crushers and stairs | Read, not yet run |
| World of Xeen (player's own files) | Planned, being designed |
| Terrain (smoothed outdoor ground, water, cliffs) | Planned |
| Doorways between maps | Planned |
| Game setup files (YAML) that describe each game | Planned, not built |
| Level editor | Planned |
| Asset extractor for supported games | Planned |

## Map kinds

The engine builds every world from three kinds of map, joined by doorways:

1. Rooms with floor and ceiling heights (Doom style). Used by Doom maps.
2. Tile grid with smoothed terrain. Planned for outdoor areas.
3. Tile grid rooms. Planned for indoor areas.

## Inputs

- Doom, Heretic and Hexen maps: `.wad` files, or `.pk3` packs containing maps.
- Map formats read: classic Doom, Hexen and UDMF (text) layouts.
- Supported game files are read in the browser. Nothing is uploaded.

## Modding

- Available now: the importer reads the map files above. Players can load their own maps in the Map Lab.
- Planned: YAML game files that describe a game's setup (its rules, monsters, items and maps). Not built yet, so no game can be added by YAML today.
- Planned: a map editor for the three map kinds.

## Not supported today

- No multiplayer.
- No map editing in the browser yet.
- No YAML game setup yet, so no game is listed as supported.
- Hexen scripts and moving parts of Doom maps do not run yet.

## Platforms

Any modern desktop or phone browser with WebGL. Tested in Chromium with the Map Lab.

## Licence

PolyForm Noncommercial 1.0.0, the same as Rabblings. All engine code is our own.
