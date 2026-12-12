# Rabblings Asset Viewer

A free, independent tool for looking at, playing and exporting the pictures and sounds inside your own copies of classic games, to help make mods for the [Rabblings Engine](https://github.com/lxcom83/rabblings-engine). It is kept separate from the engine on purpose.

**It contains no game content.** Everything it shows is read in the browser from game files on your own device. Nothing is uploaded.

## Supported games

- **World of Xeen and Swords of Xeen** (XEEN.CC, DARK.CC, SWRD.CC, INTRO.CC): monsters and their attack frames, objects, wall decorations, faces, walls and floors, interface pictures, palettes and sounds. Monsters are labelled with the monsters that use them.
- **Thunderscape** (the GOG `game.gog`, or `THUNDER.DAT` with the `SOUND` and `VOICE` folders): creatures by animation (walk, attack, death), objects, spell and missile pictures, walls, floors and ceilings, palettes, sound effects and spoken lines.
- More games are added one at a time, each as its own file in `games/`.

## Using it

Open `index.html` in a browser (or the hosted page), read and accept the notice, then choose your game folder. Pick anything to see it; pictures animate at the game's own anchor points. Save one picture, a whole family (a monster's standing and attack frames, a terrain's walls and floors, a creature's walk, attack and death) or everything shown (use Find to choose) as a **sprite set**: one PNG with every frame in cells ruled by a 1-pixel grid in a colour the game never uses, plus a `.json` rules file recording every cell, frame size, anchor and source file, so the set can be cut back into exactly what the game needs. Single frames save as PNG. Sounds play and save as WAV.

Known issue: some Thunderscape creature frames show holes (colour 0 inside a picture is treated as see-through); Thunderscape work is paused until Xeen is finished.

Exported files are marked `GAME_EXTRACTED`: they belong to the game's owners, so do not share them without permission. Share your own art and your mod files instead.

## Adding a game

A game is a file in `games/` that sets `window.Asset<Name> = {match(fileList), async open(fileList)}`. `open` returns `{title, archives, groups, items, palettes, frames(item, palette), sound(item), palette(item)}` (`sound` may be async). See `games/xeen.js`.

`lib/xeen.js`, `lib/xeen-sound.js` and `lib/thunder.js` are copies of the Rabblings Engine's own readers.

## Licence

PolyForm Noncommercial 1.0.0 (see ../LICENSE.md). Commercial use needs written permission from the author. The licence covers this tool's own code and art only, never any game's content.
