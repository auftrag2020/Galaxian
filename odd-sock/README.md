# Odd Sock

A 2D platformer for Android. You are half of a pair of socks. On wash day you slipped behind the machine, and your other half was put away in the big drawer at the top of the house. Climb home through 30 levels.

It is an HTML5 canvas game wrapped in a small Android app, in its own folder, separate from the other games in this repository.

## Install on Android

1. On your phone, download **[OddSock.apk](https://github.com/auftrag2020/Galaxian/raw/main/odd-sock/download/OddSock.apk)**.
2. Open the file and allow "Install unknown apps" if Android asks.
3. Tap **Install**, then open **Odd Sock**. The game plays sideways.

To play in a browser instead, open `web/index.html`.

## Worlds

Every level adds something, and you keep each new move for the rest of the game. The fifth level of each world is a chase: the vacuum cleaner comes from the left and does not stop.

| World | New move | New in its levels |
| --- | --- | --- |
| 1 Behind the Washer | Run and jump | Mattress springs, clothes pegs, pins, foam that pops |
| 2 The Bathroom | **Grippy Dots**: slide down walls and jump off them | Rubber ducks that swim, moths, zips and keys |
| 3 The Kitchen | **Static Dash**: dash in any direction, zap moths | Static balls that recharge you, hobs that burn, conveyor belts |
| 4 The Washing Line | **Puff Up**: float while you hold jump | Warm air to ride, spinning shears |
| 5 The Attic | **Inside Out**: red and blue blocks take turns being solid | Walls that swap, swaps in mid-dash |
| 6 The Big Drawer | All of them at once | A lint double that copies you, one second behind |

## Controls

| Action | Touch | Keyboard |
| --- | --- | --- |
| Move, aim a dash | Drag on the left side | Arrow keys or WASD |
| Jump, float | Red button (hold) | Space or Z |
| Dash | Yellow button | X or Shift |
| Turn inside out | Blue button | C or E |
| Back to the last flag | | R |
| Pause | Top right | Esc |

Game controllers work too.

## Difficulty

Change it in Settings at any time, even in the middle of a level.

| Difficulty | What changes |
| --- | --- |
| Easy | You can take two hits before the third sends you back, and the vacuum is 20% slower |
| Normal | One hit sends you back to the last flag |
| Extra Hard | No flags, and the vacuum is 6% faster |

After 12 falls in a level, the pause menu lets you skip it.

## Collecting

Each level hides three golden spools (90 in all). Buttons buy new socks, a new spool is worth 10 buttons, and 60 spools unlock the Golden Thread sock. Progress is saved on the device.

## Code

- `web/sim.js`: all the rules, with no drawing or sound in it
- `web/levels.js`: the 30 levels, drawn with letters
- `web/art.js`, `web/audio.js`, `web/game.js`: drawing, music and sound, then input, menus and story
- `tools/check-levels.js`: plays every level with the real rules and reports whether every flag, spool and exit can be reached. Run it after changing a level: `node tools/check-levels.js`, or add level numbers to check only those. Run it again with `FAIR=1 HOLD=10` in front: that plays with weaker jumps and dashes and slower reactions, so a level that passes leaves room for mistakes.

Build the APK with `./gradlew assembleRelease`. The fonts, Bagel Fat One and Nunito Sans, are under the SIL Open Font License.
