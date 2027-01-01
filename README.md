# Nebula Swarm

> This repository also holds a second game, **Iron Circle: Tank Royale**, in the [`iron-circle`](iron-circle/) folder. [Download IronCircle.apk](https://github.com/auftrag2020/Galaxian/raw/main/iron-circle/download/IronCircle.apk). [Save code](iron-circle/saves/iron-circle-save-2026-12-21-code.txt) (copy it, then paste it in the game under Save Data). [Download the save file](https://raw.githubusercontent.com/auftrag2020/Galaxian/main/iron-circle/saves/iron-circle-save-2026-12-21.zip) (a .zip: unzip it, then in the game open Save Data, tap Choose save file and pick the .json).

> A third game, **Lucky Lodge: Idle Hotel** (an idle hotel tycoon), is in the [`lucky-lodge`](lucky-lodge/) folder. [Download LuckyLodge.apk](https://github.com/auftrag2020/Galaxian/raw/main/lucky-lodge/download/LuckyLodge.apk).

> A fourth game, **Emberwing** (a story adventure in the style of Silksong, in two parts, with cutscenes, bosses and a difficulty you can change at any time), is in the [`emberwing`](emberwing/) folder. [Download Emberwing.apk](https://github.com/auftrag2020/Galaxian/raw/main/emberwing/download/Emberwing.apk).

> A fifth game, **Last Daylight** (a 3D adventure where you buy weapons and armour, beat eleven bosses, play fair games for coins and save the world over five chapters), is in the [`last-daylight`](last-daylight/) folder. [Download LastDaylight.apk](https://github.com/auftrag2020/Galaxian/raw/main/last-daylight/download/LastDaylight.apk).

> A sixth game, **Copperline** (a 3D open-city crime game with 14 missions, cars, shops, side jobs and a police force with five stars), is in the [`copperline`](copperline/) folder. [Download Copperline.apk](https://github.com/auftrag2020/Galaxian/raw/main/copperline/download/Copperline.apk).

> A seventh game, **Odd Sock** (a 2D platformer where a lost sock climbs home through 30 levels, with a new trick in every world), is in the [`odd-sock`](odd-sock/) folder. [Download OddSock.apk](https://github.com/auftrag2020/Galaxian/raw/main/odd-sock/download/OddSock.apk).

> An eighth game, **Lantern Rumble** (a 3D arena brawler with eight fighters, three modes and a super for everyone), is in the [`lantern-rumble`](lantern-rumble/) folder. [Download LanternRumble.apk](https://github.com/auftrag2020/Galaxian/raw/main/lantern-rumble/download/LanternRumble.apk).

> A ninth game, **Kilnwatch** (a 3D tower defense game where clay guardians hold the road against ice creatures, with ten guardians, four heroes, six maps and three bosses), is in the [`kilnwatch`](kilnwatch/) folder. [Download Kilnwatch.apk](https://github.com/auftrag2020/Galaxian/raw/main/kilnwatch/download/Kilnwatch.apk).

An original arcade space shooter in the Galaxian style: a formation of alien bugs sways across the top of the screen, and they peel off to dive-bomb your ship. Commanders swoop down with escorts for big bonus points.

It is an HTML5 canvas game (no dependencies) wrapped in a small Android app, so it runs on Android phones and in any desktop browser.

## Install on Android

1. On your phone, tap this link to download the game: **[NebulaSwarm.apk](https://github.com/auftrag2020/Galaxian/raw/main/download/NebulaSwarm.apk)**
2. Open the downloaded file. Android will ask you to allow installs from your browser or file manager ("Install unknown apps"); allow it once.
3. Tap **Install**, then open **Nebula Swarm**.

## Play in a browser

Open `web/index.html` in any browser.

## Difficulty

Pick a difficulty on the start screen (tap it, or use ◀ ▶ / arrow keys). Your choice is remembered, and each difficulty keeps its own high score.

| Difficulty | Ships | Coins | How it plays |
| --- | --- | --- | --- |
| Easy | 5 | +50% | Tiers ramp up gently |
| Medium | 4 | +20% | Tiers ramp up at about three quarters of Hard |
| Hard | 3 | normal | The standard balance |
| Super Hard | 3 | -15% | Starts tougher and every tier jumps 30% harder; armored aliens get even more armor late on |

## How to play

After you get hit (or respawn) you blink and are safe for a moment, but that safe time gets shorter with every hit you take in a game: 1.5 seconds at first, none at all after 6 hits. A bullet that hits you disappears, so one shot can never hit you twice.

| Action | Phone | Keyboard |
| --- | --- | --- |
| Move | ◀ ▶ buttons | Arrow keys or A / D |
| Fire | FIRE button (hold to keep firing) | Space, Z or Up |
| Pause | II button | P or Esc |
| Open the guide (start screen) | GUIDE button | H or P |
| Text style: Pixel / Smooth (start screen) | Tap the TEXT button | T |
| Give up (from the pause menu) | Hold GIVE UP for 1.5 s | Hold G for 1.5 s |
| Mute | | M |

You can only have one shot on screen at a time, so aim carefully. Aliens are worth double while diving. A commander is worth 150 alone, 300 with its escorts, and 800 if you shoot both escorts first. You get a bonus ship at 7,000 points.

After each wave an upgrade shop opens. Spend the ◆ coins you earned from kills on rapid fire, a twin cannon, faster thrusters, a shield that blocks one hit, or an extra ship.

Every 5 waves the difficulty goes up a tier: Normal, Hard, Very Hard, Extreme, Insane, then Super Insane (26-30), then Mega Insane from wave 31 on. Normal to Very Hard are big jumps: aliens dive faster, turn harder, attack in bigger groups and shoot more and faster. Extreme, Insane and Super Insane only climb gently from there, so the game stays fair until the last difficulty: Mega Insane is the ultimate one. From Hard on aliens also shoot from the formation, from Insane on divers fire 3-shot fans, and some aliens are armored and take 2 hits (white pips above them show extra armor). Each new tier unlocks a new upgrade in the shop:

| Tier (waves) | New upgrade |
| --- | --- |
| Hard (6-10) | Piercer: shots pass through one alien |
| Very Hard (11-15) | Spread Shot: two extra angled shots |
| Extreme (16-20) | Damper: enemy shots 20% slower |
| Insane (21-25) | Wingman: an escort ship that fires with you |
| Super Insane (26-30) | Auto Shield: your shield refills every wave |
| Mega Insane (31+) | Scanner (600), Time Warp (900), Phoenix (1200) |

### Mega Insane

From wave 31 the game never stops getting harder: every single wave is tougher than the last. Dying respawns you instantly, and kills pay double coins. You can carry at most 3 ships (spares are refunded as coins when you enter wave 31), and Auto Shield and Phoenix only recharge every 3rd wave. Every death also costs you one random upgrade. In Mega Insane every alien takes at least 3 hits: drones, strikers and weavers 3, wardens, bombers and lancers 4, commanders 5, guardians 7 (decoys and splitter drones too). New threats switch on one at a time:

| Wave | Threat |
| --- | --- |
| 31 | Decoys: fake aliens swing in and fire fake bullets that look exactly like real ones (harmless, but you can't tell) |
| 33 | Homing shots: some enemy shots (orange) curve toward you |
| 35 | Splitters: commanders and wardens burst into 2 fast drones |
| 37 | Cloakers: divers fade nearly invisible mid-dive |
| 39 | Bullet rain: shots fall from the top of the screen |

Mega Insane upgrades: **Scanner** reveals decoys and their fake shots, **Time Warp** slows aliens and their shots by 25%, and **Phoenix** saves you once per wave with a nova that wipes out the attack. Each wave gets faster and more aggressive, and the last few aliens of a wave attack nonstop.

## Aliens

| Alien | Points (formation / diving) | Joins at | What it does |
| --- | --- | --- | --- |
| Drone | 30 / 60 | wave 1 | The basic diver |
| Striker | 40 / 80 | wave 1 | A quicker, tougher diver |
| Warden | 50 / 100 | wave 1 | Escorts commanders on their dives |
| Commander | 60 / 150-800 | wave 1 | Dives with 2 escorts for big points |
| Weaver | 40 / 90 | wave 3 | Zigzags side to side while it dives |
| Bomber | 50 / 120 | wave 6 | Drops big slow bombs straight down |
| Lancer | 50 / 100 | wave 9 | Snipes fast blue shots from the formation |
| Guardian | 80 / 200 | wave 12 | Heavy armor (+2 HP), slow ramming dive |

## Cheats

The guide has a **CHEATS** button that opens a keypad for cheat codes. Games started with a cheat show CHEAT in the corner and don't save a high score.

## Level editor

Tap **EDITOR** on the start screen (E on a keyboard). Pick an alien from the bar under the grid, then tap or drag on the 10x6 grid to place it; tapping a cell that already has that alien erases it, and the X tool erases anything. Set the level's speed (Normal up to Mega Insane), and use Clear, Mirror (copies the left half onto the right) or Classic (the standard formation). There are 6 level slots, saved automatically on the device. Tap **PLAY** to fly your level; clearing it or losing takes you back to the editor. Your own levels don't count toward the high score.

## Invade mode

Pick **INVADE** on the start screen to swap sides: you send the aliens and a bot flies the ship. Destroy all of the ship's lives before the 3:00 clock runs out. The difficulty buttons set how good the bot is (Easy 7 ships, Medium 7, Hard 8, Super Hard 9, and it dodges and aims better at each step).

You start with 8 energy, and it fills by 1 every 0.6 seconds (max 10), twice as fast in the last minute. Tap a card, then tap (or drag it) anywhere above the ship to drop it there. You hold 4 cards; a played card goes to the back of the deck and the NEXT card takes its place.

The ship gets a new upgrade every 20 seconds (a countdown shows the next one): thrusters, twin cannon, shield, rapid fire, spread shot, wingman + shield, piercing shots, then max power + shield.

| Card | Energy | What it does |
| --- | --- | --- |
| Drone | 1 | One drone dives at the ship |
| Swarm | 3 | 5 drones in a V |
| Strikers | 3 | 2 fast hunters that loop, then home in |
| Gunner | 4 | Hovers for 9 seconds and shoots nonstop (3 HP) |
| Tank | 5 | Slow, 7 HP, fires 3-shot fans |
| Raid | 6 | Commander with 2 escorts |
| Rain | 3 | A shower of shots around the drop point |
| Decoys | 2 | 4 harmless fakes the bot wastes shots on |
| EMP | 4 | Jams the ship's gun for 4 seconds |

## Launch cutscene

Starting a game or pressing PLAY on a story chapter plays a short launch cutscene: countdown in the hangar, launch and a warp jump. It flows straight into the real wave: the aliens fly in, the wave or chapter title slams in, the movie bars slide away and the controls fade in as the first aliens attack. Tap or press any key to skip to the wave.

## Story mode

Tap **STORY** on the start screen (or press S). Pilot Nova fights to save the mining colony Vesta-9 across six chapters, with Commander Hale on the radio, Rook the engineer fitting new weapons, and Kai, a survivor who joins as your wingman for the last fight.

Every chapter opens with an animated cutscene (scenes plus talking character portraits) and has a short scene after it, so the story carries straight on into the next chapter. Each chapter has hand-made waves, gets one difficulty step harder and adds the upgrade you were just given. Chapter 6 ends with a boss fight against the Hive Queen, followed by the ending cutscene and the credits. Tap to move on, SKIP to jump ahead, MENU to leave. Chapters unlock one by one and your progress is saved.

### Part II: The Hive Mother

Finishing chapter 6 unlocks **Part II** (switch with the tabs at the top of the story menu). Six more chapters carry the story on: the Queen's dying scream wakes something far bigger, and Nova learns why the swarm came in the first place. Each chapter is one step harder than the last, with six new difficulty levels (Ultra, Hyper, Omega, Apex, Beyond, Final), and gives you a new upgrade:

| Chapter | Difficulty | New upgrade |
| --- | --- | --- |
| 7 The Echo | Ultra | Homing missiles: seek the nearest alien |
| 8 The Truth | Hyper | Orbit shields: two orbs that destroy enemy shots |
| 9 Storm Front | Omega | Chain lightning: a kill zaps the next alien (up to 2 jumps) |
| 10 Kai Goes Down | Apex | Overdrive: faster guns, one more volley on screen (you lose your wingman) |
| 11 The Queen Sisters | Beyond | Phoenix core; boss fight against two queens at once |
| 12 Mother | Final | Kai returns with the whole colony; three-phase final boss |

The last level is special: the Hive Mother has three phases (a rotating bullet spiral, then a brood of strikers with two spiral arms, then a fury phase with three arms and giant lasers that flash a warning line before they fire), and the story ends with its own ending cutscene and credits.

At the top of the story menu you can pick an easy mode for every chapter:

| Easy mode | Aliens | Enemy shots | Extra ships | Hive Queen HP |
| --- | --- | --- | --- | --- |
| Normal | full difficulty | normal | 0 | 100% |
| Low Easy | 20% calmer | 10% slower | +1 | 85% |
| Medium Easy | 40% calmer | 20% slower | +2 | 70% |
| Highkey Easy | 60% calmer | 35% slower | +3 | 50% |

## Music

Background music: "Dash Destroyer (8-Bit)" by MDK. It starts on your first tap and loops. Switch it on or off with **MUSIC** on the start screen, the button in the pause menu, or the N key. The choice is remembered.

## Reset progress

Open the guide and tap **RESET** (or press R). Hold the red button for 2 seconds to delete all progress: high scores for every difficulty, story chapters and Invade wins. Your own editor levels and settings (music, text style, difficulty) stay.

## Build the APK yourself

Requires JDK 17+ and the Android SDK (set `ANDROID_HOME` or `sdk.dir` in `local.properties`).

```sh
./gradlew assembleRelease
# -> app/build/outputs/apk/release/app-release.apk
```

Every push also builds the APK on GitHub Actions (see the **Build APK** workflow artifacts).

The release is signed with `app/nebula-release.jks`, which is committed on purpose so anyone can build an installable APK that updates the same app. Swap in a private key before publishing to an app store.

## Layout

- `web/` holds the game (`index.html`, `game.js`). The Android app loads it from its assets.
- `app/` holds the Android WebView wrapper.
