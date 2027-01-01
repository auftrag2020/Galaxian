# Kilnwatch

A 3D tower defense game on a painted clay board. Every night the Rime, a crowd of ice creatures, comes down the mountain to put out the village's great kiln. You line the road with clay guardians and crack the Rime before it gets there.

It plays in the style of path-based tower defense games, but the name, guardians, creatures, heroes, maps, art, text and music are original. It uses nothing from any other game. There are no ads, no real money and no online play.

It is a WebGL game (drawn with [three.js](https://threejs.org)) wrapped in a small Android app, in its own folder like the other games here.

## Install on Android

1. On your phone, download **[Kilnwatch.apk](https://github.com/auftrag2020/Galaxian/raw/main/kilnwatch/download/Kilnwatch.apk)**.
2. Open the file and allow "Install unknown apps" if Android asks.
3. Tap **Install**, then open **Kilnwatch**. The game plays sideways.

To play in a browser instead, open `web/index.html`.

## How to play

Drag a guardian from the shelf onto the board, then press **Start**. You earn coins for every creature that cracks and after every wave. Tap a guardian to teach it, change what it aims at, or sell it. Many creatures crack open into smaller ones, so leave something near the kiln to finish them.

- **Hearths** are the dashed circles. Guardians inside work 20% faster and cannot be frozen.
- **Heroes** can walk. Tap yours, then tap the board. They gain levels during a game and learn two skills.
- **Calling a wave early** pays a few extra coins.
- Your game is kept after every wave, so you can close it and carry on later.

| Keys | |
| --- | --- |
| 1 to 0 | Pick a guardian |
| Space | Start the next wave |
| F | Speed (1, 2 or 3 times) |
| U, I | Upgrade (first or second choice) |
| X | Sell |
| Q, E | Hero skills |
| H | Move the hero |
| Esc | Cancel or pause |

## Guardians

Each learns two lessons, then follows one of two crafts for three more steps.

| Guardian | What it does | Crafts |
| --- | --- | --- |
| Jugsling | Spits clay pellets | Spouts, Long Neck |
| Bellows | Burns and pushes back | Furnace, Gale |
| Shardwheel | Cuts everything close by | Carousel, Razor Glaze |
| Firepot | Lobs pots that burst | Basketful, Tar Glaze |
| Chime Frame | Shakes all Rime around it | Deep Toll (stuns), Choir (speeds up others) |
| Lantern | Shows veiled Rime; its beam grows hotter | Burning Glass, Lighthouse |
| Tea Stall | Earns coins after every wave | Trade, Warm Room (a hearth) |
| Doorstop | Stands on the road and blocks it | Rampart, Fists |
| Stormvane | Lightning that jumps along the line | Forked Sky, Thunderhead |
| Rookery | Rooks that hunt far away | Full Roost, Magpies |

## Maps, difficulties and bosses

Six maps open one by one as you win. Mild has 30 waves, Brisk 40, Bitter 50 and Deep Winter 60 with a kiln that goes out at the first leak. After a win you can keep going without end. Bosses come on waves 20, 30 and 40, and again later.

Embers, earned on every watch, unlock three more heroes and small permanent improvements in the workshop.

## Working on it

`web/data.js` holds every number, `web/sim.js` the rules, and the rest is drawing, sound and menus. `node tools/play.js [games] [map] [difficulty] [guardian]` lets a simple computer player play whole games without drawing, and reports how far it gets.

The APK is built by `./gradlew assembleRelease` or by the GitHub workflow. It is signed with `app/kilnwatch-release.jks`, which is committed on purpose so anyone can build an APK that updates the same app. Use a private key before publishing to an app store.
