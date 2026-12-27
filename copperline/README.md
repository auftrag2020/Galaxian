# Copperline

A 3D open-city crime game for Android. Remy Vance comes home after six years to find that Cornelius Hale is buying the city one street at a time, starting with the family garage. Steal cars, run deliveries, lose the police and take the city back.

The city, story, characters, car makes, shops and music are original. It uses no names, maps, art or sound from any other game. The action is cartoonish: people who lose a fight fall over in a puff, and there is no blood.

It is a WebGL game (drawn with [three.js](https://threejs.org)) wrapped in a small Android app, in its own folder like the other games here.

## Install on Android

1. On your phone, download **[Copperline.apk](https://github.com/auftrag2020/Galaxian/raw/main/copperline/download/Copperline.apk)**.
2. Open the file and allow "Install unknown apps" if Android asks.
3. Tap **Install**, then open **Copperline**. The game plays sideways.

To play in a browser instead, open `web/index.html`.

## What is in it

- **A city you can cross without loading:** nine districts, a river with bridges, a beach and pier, docks with a freighter, and hills with a dirt road to a radio mast. Day turns to night, and it rains.
- **14 missions** with fully voiced scenes: deliveries, car theft, a race, tailing, a shoot-out at the garage, a truck robbery, boats, a helicopter, a tower and a final chase.
- **Police with six stars:** one star gets you arrested, two gets you shot at, three brings road blocks, four brings armoured trucks and a helicopter, five brings more helicopters that shoot, and six brings the army: helicopters that drop bombs, and tanks. You can steal a tank if you get close enough. Break their line of sight and stay hidden, or drive into a paint shop unseen.
- **A map that names everything:** tap Guns, Food, Repair or any other place in the list and a blue line leads you to the nearest one.
- **Shops:** weapons and vests, clothes and hats, food, a car dealer, property, and garages for repairs, paint and tuning.
- **Play as other people:** swap places with anyone on the street or become one of the characters, with infinite money and no damage if you like. Missions are always played as Remy.
- **Things that earn money:** four races, taxi fares, courier rounds, a list of wanted cars for Dock 9, eight stunt jumps, 30 hidden copper gulls and businesses that pay every day.
- **Eleven vehicles you can buy,** plus police cars and others you can take: cars, vans, bikes, a boat and a helicopter.
- **Four radio stations,** all made by the game while it runs.

## Controls

| Action | Touch | Keyboard and mouse |
| --- | --- | --- |
| Walk or steer | Left stick | WASD |
| Look around | Drag on the right side | Mouse |
| Hit or shoot | Big button | Left mouse, right mouse aims |
| Run, jump | Run, Jump | Shift, Space |
| Get in or out | Car button | F |
| Shop, mission, use | Yellow button | E |
| Drive | Gas, Brake, Hand | W, S, Space |
| Helicopter | Up, Down and the stick | Space, Shift, WASD |
| Change weapon, reload | Tap the weapon, Load | Q or 1 to 7, R |
| Phone (map, settings, save) | Phone button, or the phone's back button | P or Esc, M for the map |

Game controllers work too. The game saves by itself, and at home. Graphics can be set to Fast, High or Beautiful under Settings.

## Build the APK yourself

Requires JDK 17+ and the Android SDK (set `ANDROID_HOME`).

```sh
./gradlew assembleRelease
# -> app/build/outputs/apk/release/app-release.apk
```

The release is signed with `app/copperline-release.jks`, which is committed on purpose so anyone can build an APK that updates the same app. Use a private key before publishing to an app store.

`web/lib/three.min.js` holds only the parts of three.js the game uses. The list is in `tools/three-entry.mjs`.

## Voices

All story lines are recorded in `web/voice/`. They were made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), a free speech model (Apache 2.0), so no real person's voice was copied. `tools/voices.py` records any new or changed line in `web/story.js` and explains what it needs.

## Layout

| File in `web/` | What it holds |
| --- | --- |
| `data.js` | Cars, weapons, shops, homes, races and the city plan |
| `gfx.js`, `fx.js` | Drawing, daylight, rain, glow and particles |
| `city.js`, `blocks.js` | Streets, buildings, hills, docks and collisions |
| `cars.js`, `traffic.js`, `police.js` | Vehicles, traffic and the police |
| `people.js`, `player.js`, `combat.js` | People, Remy, the camera and fighting |
| `game.js`, `story.js` | Saves, side jobs and the 14 missions |
| `voice/`, `voices.js` | Recorded lines and how long each one is |
| `roles.js` | Playing as other people |
| `map.js` | The big map, its symbols and what each place is for |
| `hud.js`, `menu.js`, `input.js`, `audio.js` | Screen, menus, controls and sound |
