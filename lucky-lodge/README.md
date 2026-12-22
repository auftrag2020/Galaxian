# Lucky Lodge: Idle Hotel

An original idle hotel tycoon game. Guests arrive, check in at reception, ride the elevator to their room and pay when they leave. Housekeepers clean each room before the next guest can use it. Upgrade rooms, hire staff, build new floors, open amenities, reach 5 stars, then open a bigger hotel in a new city. You keep every hotel and can switch between them.

It is a single-page HTML5 canvas game wrapped in a small Android app, so it runs on Android phones and in any desktop browser. It lives in its own folder, separate from Nebula Swarm and Iron Circle.

## Install on Android

1. On your phone, download **[LuckyLodge.apk](https://github.com/auftrag2020/Galaxian/raw/main/lucky-lodge/download/LuckyLodge.apk)**.
2. Open the downloaded file. Android will ask you to allow installs from your browser or file manager ("Install unknown apps"); allow it once.
3. Tap **Install**, then open **Lucky Lodge**. The game plays upright (portrait).

## Play in a browser

Open `web/index.html` in any browser.

## How to play

| Action | How |
| --- | --- |
| Scroll the building | Drag up and down (mouse wheel on a computer) |
| Upgrade a room | Tap the room. A green ▲ means you can afford the next level |
| Buy a new room | Tap a boarded-up room |
| Build a floor | Tap the green sign above the top floor |
| Reception, housekeeping, elevator, marketing | Tap the desk, the STAFF door, the elevator or the entrance (or use the **Staff** tab) |
| x2 income | Tap **⚡ x2** at the top: each tap adds 4 minutes, up to 60 |
| VIP visitors | Tap the VIP vehicle (van, yacht, carriage, helicopter, seaplane or snowcat) when it stops, for a cash tip and sometimes a gem |
| Close a panel | ✕, tap outside it, or the phone's Back button |

The Staff tab shows arrivals, check-ins, cleanings and room turnover per minute, and marks the slowest one, so you know what to upgrade next. If every room is busy or dirty, new guests walk away.

Rooms double their price at levels 10, 25, 50, 100 and 150. Each floor up has a pricier room type (Cozy, Classic, Deluxe, Premium, Executive and so on).

### Six different hotels

Every hotel has its own look (building, rooms, lobby, roof, scenery, guests and vehicles), its own room types and amenities, and its own twist:

| Hotel | City | Floors | Look | Twist |
| --- | --- | --- | --- | --- |
| Pine Hollow Motel | Pine Hollow | 5 | Log cabin in a pine forest, hikers | Tap the campfire by the elevator: +30% spending while it burns |
| Harborview Inn | Gull Bay | 6 | Seaside inn with a lighthouse, sailors, boats | Guests arrive in big groups each time the ferry docks |
| Maple Grand | Redwood Falls | 7 | Brick grand hotel in autumn, falling leaves, carriages | Guests ring for room service: tap the bell for a tip, or hire butlers |
| Skyline Tower | Neon City | 9 | Glass tower at night, taxis, neon | Short business stays; a VIP helicopter lands on the finished roof |
| Coral Palace | Sunreef Isle | 10 | Tropical palace, beach, palms, seaplane | Long, pricey stays; beach days raise spending, storms keep guests away |
| Aurora Summit Resort | Frostpeak | 12 | Snowy chalet, mountains, gondola, snowfall | Northern lights bring twice the guests; tap the lights for a gem |

Each hotel has five amenities of its own. In every hotel the second one brings more guests (+6% per level) and the others raise guest spending (+5%, +8%, +12% and +18% per level).

### Stars

| Stars | Needs |
| --- | --- |
| ★★ | Own 4 rooms |
| ★★★ | Own 10 rooms and open 1 amenity |
| ★★★★ | Build every floor and open 3 amenities |
| ★★★★★ | Own every room, average room level 40, open all 5 amenities |

Each star brings 15% more guests and lets you charge 10% more.

### Hotel chain

At 5 stars you can open the next hotel from the Hotels tab. Every hotel you own stays open: tap **Visit** to switch to it. Each hotel keeps its own cash, rooms, staff and goals, and collects what it earned while you were elsewhere when you visit it. Every hotel you own adds +25% income everywhere. Gems, golden bells and night managers are shared.

### Gems

Gems come from goals, the free gift (every 4 hours) VIP visitors and the northern lights. Spend them in the Shop on a cash crate (30 minutes of income), golden bells (x1.5 income forever, up to 5) or night managers (+2 hours of offline earnings each, up to 3).

### Away from the game

Your staff keep each hotel running while you're away (or visiting another hotel), at half speed, for up to 2 hours (more with night managers). The hotel you're in pays out when you come back (5 gems doubles it); the others pay out when you visit them.

## Saves

The game saves on the phone by itself. Under **More** you can copy a save code to back up your hotel, and paste a code to load it.

## Build the APK yourself

Requires JDK 17+ and the Android SDK (set `ANDROID_HOME` or `sdk.dir` in `local.properties`).

```sh
cd lucky-lodge
./gradlew assembleRelease
# -> app/build/outputs/apk/release/app-release.apk
```

Every push that touches this folder also builds the APK on GitHub Actions (the **Build Lucky Lodge APK** workflow).

The release is signed with `app/luckylodge-release.jks`, which is committed on purpose so anyone can build an installable APK that updates the same app. Swap in a private key before publishing to an app store.

## Layout

- `web/` holds the game (`index.html`, `style.css`, `game.js`). The Android app loads it from its assets.
- `app/` holds the Android WebView wrapper.
- `download/` holds the ready-to-install APK.
