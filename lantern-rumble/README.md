# Lantern Rumble

A 3D arena brawler: short fights, one stick to move, one to aim, and a super that charges as you land hits. The lantern folk of a floating night market settle their quarrels in the only sensible way.

It plays in the style of top-down hero brawlers, but the name, fighters, arenas, art, story and music are original. It uses nothing from any other game. There are no ads, no real money and no lucky boxes. You play against computer rivals; there is no online play.

It is a WebGL game (drawn with [three.js](https://threejs.org)) wrapped in a small Android app, in its own folder like the other games here.

## Install on Android

1. On your phone, download **[LanternRumble.apk](https://github.com/auftrag2020/Galaxian/raw/main/lantern-rumble/download/LanternRumble.apk)**.
2. Open the file and allow "Install unknown apps" if Android asks.
3. Tap **Install**, then open **Lantern Rumble**. The game plays sideways.

To play in a browser instead, open `web/index.html`.

## Modes

| Mode | Players | How to win |
| --- | --- | --- |
| Lantern Run | 3 against 3 | Carry the great lantern to your shrine three times. You can throw it to a friend. |
| Moving Feast | 3 against 3 | Stay beside the food cart as it rolls around. The crew with more friends there fills its bowl. |
| Last Light | 8 alone | One life. Break spice crates to get stronger and stay out of the dark, which closes in. |

Each mode has two arenas, which take turns.

## Fighters

| Fighter | Attack | Super |
| --- | --- | --- |
| Tansy, kite maker | A kite that comes back | Flies over walls and lands hard |
| Brask, bell founder | A wide, short ring | Stuns everyone close |
| Wick, firework keeper | One long rocket that bursts | A line of blasts that knocks down stalls |
| Nettle, tea brewer | Steam that hurts rivals and heals friends | Heals and speeds up the crew |
| Rolla, parade drummer | A drum that bounces off walls | Rides a giant drum |
| Inko, sign painter | Ink lobbed over walls | Five seconds of black rain |
| Tumble, mask dancer | A dash and a spin | Appears where the mask lands |
| Udo, noodle machine | A long noodle that pulls | Parks a cart that throws buns |

You start with Tansy and Brask. Coins from matches and tasks unlock the others, raise levels (up to 10) and buy suits. Any locked fighter can be tried out first.

## Controls

| Action | Touch | Keyboard and mouse | Controller |
| --- | --- | --- | --- |
| Move | Left side of the screen | WASD or arrows | Left stick |
| Attack | Tap the orange stick, or drag and let go | Left click, or F or J (hold to keep attacking) | Right trigger, right stick aims |
| Super | The yellow ring, same way | Right click or Space | Left trigger |
| Pause | Button or the phone's back button | Esc or P | Start |

Auto aim picks the rival for you, marks them with a white ring and aims at where they are going. It only picks rivals the attack can reach. To aim with the mouse yourself, turn **Auto aim** off in Settings.

## Build the APK yourself

Requires JDK 17+ and the Android SDK (set `ANDROID_HOME`).

```sh
./gradlew assembleRelease
# -> app/build/outputs/apk/release/app-release.apk
```

The release is signed with `app/lanternrumble-release.jks`, which is committed on purpose so anyone can build an APK that updates the same app. Use a private key before publishing to an app store.

## Layout

| File | What it holds |
| --- | --- |
| `web/data.js` | Fighters, modes, arenas, prices and tasks |
| `web/sim.js`, `web/bots.js` | The rules of a match and the computer fighters, with no drawing |
| `web/models.js`, `web/gfx.js` | The 3D models, arenas and effects |
| `web/ui.js`, `web/input.js`, `web/audio.js`, `web/save.js` | Menus, controls, sound and saving |
| `web/main.js` | Runs a match and connects everything |
| `tools/play.js` | Plays whole matches without drawing to check arenas and balance: `node tools/play.js 40` |
| `tools/three-entry.mjs` | The parts of three.js that the game uses |
