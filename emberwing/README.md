# Emberwing

A 2D action-adventure for Android in the style of Hollow Knight: Silksong, with an original story, characters, art and music. You play Cinder, a small ember-moth with a match for a weapon, looking for a lost brother in a kingdom whose Great Lamp has gone out.

It is an HTML5 canvas game wrapped in a small Android app. It lives in its own folder, separate from Nebula Swarm, Iron Circle and Lucky Lodge.

## Install on Android

1. On your phone, download **[Emberwing.apk](https://github.com/auftrag2020/Galaxian/raw/main/emberwing/download/Emberwing.apk)**.
2. Open the file and allow "Install unknown apps" if Android asks.
3. Tap **Install**, then open **Emberwing**. The game plays sideways.

To play in a browser instead, open `web/index.html`.

## Difficulty

Tap the coloured badge at the top right to change it at any time, even during a boss fight.

| Difficulty | Hearts | Damage taken | Enemy health | Enemy speed | Other |
| --- | --- | --- | --- | --- | --- |
| Extra Hard | 5 | x2 | 135% | 118% | Flame fills slower |
| Normal | 5 | x1 | 100% | 100% | |
| Lowkey Easy | 6 | x1 | 85% | 92% | You drop only half your glims |
| Easy | 8 | x1 | 62% | 82% | You keep your glims when you fall |
| Highkey Easy | 10 | x1 | 40% | 68% | Hearts grow back, spikes do no damage |

## Controls

| Action | Touch | Keyboard |
| --- | --- | --- |
| Move and aim | Drag on the left side | Arrow keys or WASD |
| Jump (hold to go higher) | ↑ button | Space |
| Attack (aim up, or down in the air to bounce) | Blade button | X |
| Dash | » button, once you find it | C |
| Throw a spark (25 flame) | Flame button | V |
| Heal 2 hearts (45 flame) | Heart button | F |
| Talk, rest, shop | Speech button | E |
| Map, pause | Top right | M, Esc |

Game controllers work too.

## The world

Six areas, 24 rooms, 13 kinds of enemies and 5 bosses:

| Area | What is there | Boss | You gain |
| --- | --- | --- | --- |
| Wickhaven | Home: Grandmother Sconce and Tallow's shop | | |
| Ashfall Grove | Spikes and thorny hoppers | Bramblejaw | Cinder Dash |
| Gloamwater Gardens | Bounce caps and burning water | Venna | Mantis Grip (climb walls) |
| The Brasshive | Steam, saws, presses and moving lifts | The Foreman | Ember Wings (double jump) |
| Palewind Reach | Ice, wind and falling icicles | Flint | Blazing Dash |
| The Great Lamp | Beams of light and dark veils | The Hungering Light | One of two endings |

Along the way there are 5 lost glowlings, 6 sigils that change how you play, extra hearts, and a weapon to upgrade.

The story is told in 8 painted cutscene sequences (intro, one after each of the first four bosses, the Queen's secret and two endings) and in conversations. Tap to move on, or **Skip** to jump ahead.

## Build the APK yourself

Requires JDK 17+ and the Android SDK (set `ANDROID_HOME` or `sdk.dir` in `local.properties`).

```sh
cd emberwing
./gradlew assembleRelease
# -> app/build/outputs/apk/release/app-release.apk
```

Every push that touches this folder also builds the APK on GitHub Actions (the **Build Emberwing APK** workflow).

The release is signed with `app/emberwing-release.jks`, which is committed on purpose so anyone can build an installable APK that updates the same app. Swap in a private key before publishing to an app store.

## Layout

- `web/` holds the game. `world.js` has the rooms, `hero-physics.js` the movement, `actors.js` the creatures and bosses, `story.js` the text and cutscenes, `art.js` the drawing, `audio.js` the music, `ui.js` the menus and touch buttons, `main.js` the game loop.
- `app/` holds the Android WebView wrapper.
- `tools/check-rooms.js` searches each room with the real movement code and reports doors or items that can't be reached. Run `node tools/check-rooms.js g4` after changing a room.
- `download/` holds the ready-to-install APK.
- The fonts are Grenze Gotisch and Alegreya Sans, both under the SIL Open Font License (see `web/fonts/`).
