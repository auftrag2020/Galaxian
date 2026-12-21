# Iron Circle: Tank Royale

A top-down tank battle royale: drop into the arena with 23 other tanks, grab crates, upgrade your hull and weapons, and be the last tank standing before the storm closes in. It also has a garage, research, contracts, training levels, hard operations and a custom battle builder.

It is a single-page HTML5 canvas game wrapped in a small Android app, so it runs on Android phones and in any desktop browser. It lives in its own folder, separate from Nebula Swarm (the rest of this repository).

## Install on Android

1. On your phone, download **[IronCircle.apk](https://github.com/auftrag2020/Galaxian/raw/main/iron-circle/download/IronCircle.apk)**.
2. Open the downloaded file. Android will ask you to allow installs from your browser or file manager ("Install unknown apps"); allow it once.
3. Tap **Install**, then open **Iron Circle**. The game plays sideways (landscape).

## Play in a browser

Open `web/index.html` in any browser. On a phone or tablet the touch controls appear automatically.

## Touch controls

During a battle the arena fills the whole screen.

| Action | Touch | Keyboard / mouse |
| --- | --- | --- |
| Drive | Drag anywhere on the left side (a joystick appears under your thumb) | WASD or arrow keys |
| Aim and fire | Drag on the right side: the turret turns that way and fires while you hold. A quick tap fires one burst | Mouse to aim, click to fire |
| Boost | Hold **BOOST** | Shift |
| Super shot | **✦** button (shows the charge %) | Space |
| Abilities | The three round ability buttons (show their cooldown) | Q, E, F |
| Barricade / mine | **WALL** / **MINE** | C / V |
| Switch weapon | **⇄** (cycles through your slots) | 1 to 4 |
| Reload | **↻** (shows magazine / reserve ammo) | R |
| Pause | **II** at the top right, or the phone's Back button | Esc |

Hull and shield bars and the battle map sit in the top left corner. Back on the menus, the phone's Back button returns to the main menu, and from there closes the app.

**Easiest way to load the save:** open [the save code](saves/iron-circle-save-2026-12-21-code.txt), copy all of it, then in the game open **Save Data**, tap **PASTE** (or paste into the box) and tap **LOAD SAVE CODE**. **COPY MY SAVE CODE** gives you a code for your own progress.

A save file is kept in [`saves/`](saves/). To load it on your phone, download [iron-circle-save-2026-12-21.zip](https://raw.githubusercontent.com/auftrag2020/Galaxian/main/iron-circle/saves/iron-circle-save-2026-12-21.zip) and unzip it (tap it in your Files app, then Extract). Then in the game open **Save Data**, tap **Choose save file** and pick the .json file.

Save backups made in the **Save Data** page go to your phone's **Downloads** folder, and **Choose save file** opens the phone's file picker.

## Build the APK yourself

You need JDK 17 and the Android SDK (platform 35). From the `iron-circle` folder:

```
./gradlew assembleRelease
```

The APK is written to `app/build/outputs/apk/release/app-release.apk`. GitHub Actions also builds it on every push (see the **Actions** tab).

## Project layout

- `web/index.html`: the game itself.
- `web/mobile-pre.js`, `web/mobile.css`, `web/mobile.js`: the mobile layer (full-screen arena, twin-stick controls, Back button, saving files in the app). They only switch on for touch devices, so the desktop game is unchanged.
- `app/`: the Android wrapper, a full-screen WebView that loads `web/` from the APK's assets.
