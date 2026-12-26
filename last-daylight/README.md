# Last Daylight

A 3D action-adventure for Android. King Vesper has broken the sun into four pieces, and you are the last lamplighter. Buy weapons and armour in Lanternhold, fight across five lands, win back the pieces and bring back the morning. Then, in Chapter 2, another game falls out of the sky. In Chapter 3, the story itself turns on you. Chapter 4 has a bad ending, and Chapter 5 is about what you do after one.

It is a WebGL game (drawn with [three.js](https://threejs.org)) wrapped in a small Android app. It lives in its own folder, separate from the other four games in this repository.

## Install on Android

1. On your phone, download **[LastDaylight.apk](https://github.com/auftrag2020/Galaxian/raw/main/last-daylight/download/LastDaylight.apk)**.
2. Open the file and allow "Install unknown apps" if Android asks.
3. Tap **Install**, then open **Last Daylight**. The game plays sideways.

To play in a browser instead, open `web/index.html`.

## Controls

| Action | Touch | Keyboard |
| --- | --- | --- |
| Move | Drag on the left side | WASD or arrow keys |
| Look around | Drag on the right side | Drag with the mouse, wheel to zoom |
| Attack (hold to keep going) | Big weapon button | J |
| Dodge | ↻ button | Shift or L |
| Jump | ↑ button | Space |
| Special attack | Star button | K or R |
| Potion | Potion button | Q |
| Talk, shop, open | Yellow button | E |
| Gear, pause | Top right | I, P |
| Go back one step | The sun, top left | Esc |

The sun works on every screen: it closes a shop or menu, skips a scene, stops a minigame or an ad, and asks before it leaves a land. The phone's back button does the same (`goBack` in `web/main.js`).

New games start with a tutorial that explains every button (`web/tutor.js`). You can play it again from the pause menu in Lanternhold.

Game controllers work too. Red shapes on the ground show where a hit is about to land: dodge or walk out of them. Jump over rings.

## The world

Every land starts in the dark. Closing its three night rifts brings back some of the light and opens the ring where the boss waits.

| Land | Boss |
| --- | --- |
| Goldmeadow | Old Mossback |
| Sunscar Desert | Sahrak |
| Frostpine | Vintra, the Winter Queen |
| The Cinderdeep | Vulkar, the Forge Titan |
| Eclipse Citadel | King Vesper (three phases, then the ending) |

### Chapter 2: Player Two

Chapter 2 starts once the sun is whole again. Saves that finished version 1.0 carry on straight into it: talk to Elder Isolde. The crack in the sky lets in glitched copies of the aliens from Nebula Swarm, drawn as blocks from that game's own sprites, and the pilot Nova crash-lands in town.

| Part | What happens |
| --- | --- |
| The first attack | Four waves attack Lanternhold. Keep the great lamp burning |
| The Glitchwood | The Gold Commander |
| Starfall Hollow | The Hive Queen |
| The second attack | Five waves, with Nova and Vesper at your side |
| The Dead Channel | Null (three phases, one of them inside the old arcade cabinet, then the ending) |

### Chapter 3: The One Who Tells It

*This part gives the surprise away.* Chapter 3 starts once Chapter 2 is finished: talk to Elder Isolde, then look at the big book behind the weapon shop. The narrator who has told the whole story does not want it to end, so it rewrites the game. Every page of the book is a different kind of game, and each one borrows from another game in this repository.

| Page | What it is |
| --- | --- |
| The Moth in the Dark | A side-scroller with Cinder from Emberwing. The words the narrator writes are solid, and some do what they say. Falling costs nothing, because an angel carries you back |
| The Iron Ring | A tank battle like Iron Circle, where the rules keep changing |
| The Hotel of Monsters | A hotel like Lucky Lodge. The guests are the bosses you have beaten |
| The Blank Page | Only text, and choices |
| The Last Page | The Narrator, who changes the game five times during the fight, then the ending |

Hearts on the pages depend on the difficulty, from 4 on Extra Hard to 10 on Highkey Easy. Finished pages can be read again for coins.

### Chapter 4: The Long Day

*This part gives the surprise away.* Chapter 4 starts once Chapter 3 is finished: talk to Elder Isolde. The sun was never whole. Wren sits in the gap between the pieces and holds them together, and while Wren holds on, the sun cannot set.

| Part | What it is |
| --- | --- |
| The Long Noon | Goldmeadow under a sun that never sets. Standing in the open burns you, so move from shade to shade. Boss: Mossback, Wide Awake |
| Wren's lullaby | A music game. Tap a ring when a note reaches it, and the town falls asleep |
| The lamps | Put out every lamp in Lanternhold |
| The top of the tower | You are the last boss, and your friends are the heroes. Every time you fall, they get a little weaker |

It ends badly, and it leaves a door open for Chapter 5.

### Chapter 5: Everybody

*This part gives the surprise away.* Chapter 5 starts after the bad ending: look into the great lamp in the middle of town.

| Part | What it is |
| --- | --- |
| Little Pip and the Monster | You are Little Pip, creeping up on the monster, which is you. Hold to creep, and let go when it looks |
| A Very Small Light | Roll the last spark through town. It picks up matches, then lanterns, then houses |
| The Far End of Night | A land where Nova, Vesper and Null fight beside you. Boss: The Gap |
| Taking turns | The last fight. Six friends take one turn each, and each one attacks differently |

After the good ending, Lanternhold has real days and evenings.

Each land also hides four chests and two caged villagers. People you free move to Lanternhold.

### Side story: The Garden Next Door

After Chapter 3, a hedge with a door in it grows near the fair. Clementine lives on the other side, and every evening zombies walk up the road to her house. The battles are played on a lawn of five lanes: collect light, spend it on plants, and tap an empty square to send the lamplighter there to fight.

| Lawn | What is new |
| --- | --- |
| The Front Lawn | Glowbud, Spitpod and Old Stump |
| Breakfast Time | Shiverfern and Grumpkin |
| The Night Shift | No light falls at night. Snapjaw and Cinder help |
| The Ice Cream Van | The boss. Plants come for free, and so do Nova and Vesper |
| The Endless Lawn | Coins for every wave |

The hedge is closed while the sun is out of order, from the start of Chapter 4's trouble to the end of Chapter 5. Everything is in `web/garden.js`; the plants, zombies, characters and names are this game's own.

## Lanternhold

- **Weapons:** 13 weapons in 6 classes (sword, hammer, daggers, spear, bow, staff), each class with its own special attack. Some burn, freeze, or throw lightning.
- **Armour:** 7 suits with helmets, and 4 shields. You see it on your hero before you buy. A matching helmet and suit give a set bonus.
- **Charms and potions:** 7 charms with different effects, and the Charm Belt. Its four levels cost 800, 3,000, 12,000 and 40,000 coins and let you wear 2, 3, 4 and 5 charms at once (`BELT` in `web/data.js`).
- **Upgrades:** weapons, armour and shields go up to +5, and up to +10 once Chapter 2 is finished. The first five cost about as much as the item, all ten about three times as much (`upCost` in `web/data.js`).
- **Bounty board:** hunts for extra coins.
- **The Long Night:** waves of enemies, once you have one piece of the sun. You choose the starting wave, from 1 to 1000, and the night ends after wave 1100. Every wave is stronger than the one before and pays more: about 550 coins for wave 20, 11,000 for wave 100 and 2,000,000 for wave 1000. Wave 1000 is meant to be practically impossible. The numbers are in `NIGHT` in `chapter3.js`.

- **Nova's Workshop** (Chapter 2): 8 more weapons with 2 new classes (blaster and star disc), 3 suits with helmets, the Force Field, 3 charms, and upgrades for the street lamps that defend the town.

- **Chapter 3:** 3 more weapons in Nova's Workshop, and 3 weapons, a suit with a helmet and a charm that you win from the big book.

- **Chapter 4:** 2 weapons, a suit with a helmet and a shield in Nova's Workshop, and a weapon and a charm from the story.

- **Chapter 5:** 2 weapons and a suit with a helmet in Nova's Workshop, and a weapon and a charm from the ending.

### The Dream Machine

It appears near the weapon shop after the first boss, and lets you fight every boss you have beaten again for 35% of its coins, including the last fights of Chapters 4 and 5. Losing costs nothing, and potions come back when you wake up (`web/dream.js`).

### The Coin Shop

It gives coins for watching a 15 second ad to the end: 10,000 at the start, growing with every step of the story up to 250,000 once Chapter 5 is finished (`PACKS` in `web/data.js`). The ads are video trailers for the other four games in this repository, cut from recorded gameplay, picked at random and built into the app (`web/ads.js` and `web/ads/`). There is no ad network, nothing is loaded from the internet, and no real money is involved anywhere in the game. It warns you first that the game could become lame. Find it in the north-east of town, or tap **+** next to your coins in any shop.

New gear goes on sale each time you win back a piece of the sun, and as Chapter 2 goes on.

### The fair

Four games on the south side of town pay coins from the start of the story. A gold run pays 250 coins at the start and 40,000 once the story is finished (`FAIR` in `web/data.js`), every new medal pays a bonus, and gold in all four wins the Champion's Medal.

| Game | How to play |
| --- | --- |
| Star Cabinet | Drag to steer the ship. It shoots by itself |
| Target Range | Tap the targets, not the farmers |
| Whack-a-Gloomling | Tap the gloomlings, not the people |
| Tusker Race | Swipe to change lanes, swipe up to jump |

## Difficulty

Tap the difficulty at the top right to change it at any time, even in a boss fight.

| Difficulty | Damage you take | Enemy health | Enemy speed | Coins lost when you fall |
| --- | --- | --- | --- | --- |
| Extra Hard | 170% | 135% | 115% | 20% |
| Normal | 100% | 100% | 100% | 10% |
| Lowkey Easy | 75% | 85% | 93% | 5% |
| Easy | 50% | 65% | 85% | none |
| Highkey Easy | 25% | 42% | 72% | none, and you heal all the time |

If the game is slow on your phone, it lowers the resolution and then the graphics level by itself. You can also set **Graphics** to Beautiful, High or Fast in the pause menu.

## Build the APK yourself

Requires JDK 17+ and the Android SDK (set `ANDROID_HOME` or `sdk.dir` in `local.properties`).

```sh
cd last-daylight
./gradlew assembleRelease
# -> app/build/outputs/apk/release/app-release.apk
```

Every push to main that touches this folder, and every pull request, also builds the APK on GitHub Actions (the **Build Last Daylight APK** workflow).

The release is signed with `app/lastdaylight-release.jks`, which is committed on purpose so anyone can build an installable APK that updates the same app. Swap in a private key before publishing to an app store.

## Trailer

**Trailer** on the title screen (`web/trailer.js`, films in `web/trailer/`). It is 33 seconds long and rendered from the game, frame by frame. [Download it in 4K at 120 fps](https://github.com/auftrag2020/Galaxian/raw/main/last-daylight/download/LastDaylight-Trailer-4K-120fps.mp4). `tools/trailer/` has the scripts: `shots.js` has the camera work and the fights, `look.js` the better light, `music.py` the song.

## Other games

**Other games** on the title screen and the end of every ad link to the newest APKs of the other four games on `main` (`ADS` in `web/ads.js`). Moving one of those files breaks its link.

## Hardcore mode

Chosen when a new game starts (`web/hard.js`, saved as `S.hard`). The difficulty is locked on Extra Hard. Falling in a land, a town attack, the Long Night or a dangerous story level (`Hard.DEADLY`) deletes the save file straight away. The Dream Machine, the fair, the garden next door, the pages of the book and the peaceful story levels are safe, but the fight with the Narrator is not. Achievements stay.

## Achievements

**Achievements** on the title screen (`web/achieve.js`). There are 12, shared by all save files, and old saves are checked when the game starts.

## Secret codes

Pause menu, **Secret codes** (`web/codes.js`). Gifts work once per save file, switches can be used again to turn them off.

| Code | What it does |
| --- | --- |
| `ULTRASWING` | The Ultraswing, a secret sword |
| `QUACK` | The Rubber Duck, a secret hammer |
| `HOHOHO` | The Santa Hat, a secret helmet |
| `GOLDRUSH` | As many coins as two ads |
| `NEBULASWARM`, `LUCKYLODGE`, `IRONCIRCLE`, `EMBERWING` | As many coins as half an ad, each |
| `POTIONPARTY` | 9 potions |
| `LEVELUP` | 3 levels |
| `OUTOFIDEAS` | 1 coin |
| `4PIECE` | The Code Master achievement |
| `BIGHEAD` | Switch: big heads |
| `TINYHERO` | Switch: a tiny hero |
| `MOONJUMP` | Switch: jump very high |
| `DISCO` | Switch: the colours go round and round |

## Save files

There are five, in the WebView's local storage. The first one uses the key from before version 2.0, so old saves turn up as file 1 (`web/util.js`).

## Update log

Every update from 1.5 on is written down in [CHANGELOG.md](CHANGELOG.md) and in the game (`web/updates.js`, shown under **Update log** on the title screen and in the pause menu). Add an entry to both, and raise `versionCode` and `versionName`, with every update.

## Splash texts

The yellow lines on the title screen are in `web/splash.js`. Add new ones to the first list, or to a later one if they give away part of the story.

## Layout

- `web/` holds the game. `data.js` has every item, land, enemy and number to rebalance; `models.js` the characters and their movement; `gfx.js` the graphics levels, grass, water, glow and colours; `world.js` the terrain, sky and plants; `actors.js` the hero, enemies and effects; `bosses.js` the boss attacks; `story.js` the scenes and dialogue; `chapter2.js` the attacks on the town, your allies and the scenes of Chapter 2; `minigames.js` the four fair games; `pages.js` the games inside the big book; `chapter3.js` the Narrator, the scenes of Chapter 3 and the Long Night; `chapter4.js` the heat, the lullaby, the fight where you are the boss and the scenes of Chapter 4; `chapter5.js` the three games, the last boss attack, the evenings and the scenes of Chapter 5; `garden.js` the lawn battles and scenes of the garden side story; `sprites.js` the Nebula Swarm sprites; `ui.js` the shops, menus and touch controls; `main.js` the camera, quests and game loop; `audio.js` the music and sounds.
- `web/lib/three.min.js` is three.js 0.188 (MIT licence), cut down to the parts the game uses. To rebuild it, run `npm i three@0.188 esbuild` in an empty folder, copy `tools/three-entry.mjs` there, then run `npx esbuild three-entry.mjs --bundle --minify --format=iife --global-name=THREE --target=es2019,chrome70 --outfile=three.min.js`.
- `app/` holds the Android WebView wrapper.
- `download/` holds the ready-to-install APK.
- The fonts are Germania One and Overlock, both under the SIL Open Font License (see `web/fonts/`).
