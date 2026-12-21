# Lucky Lodge: Idle Hotel

An original idle hotel tycoon game. Guests arrive, check in at reception, ride the elevator to their room and pay when they leave. Housekeepers clean each room before the next guest can use it. Upgrade rooms, hire staff, build new floors, open amenities, reach 5 stars, then sell up and open a bigger hotel in a new city.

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
| Celebrity limo | Tap the black limo when it stops outside for a cash tip and sometimes a gem |
| Close a panel | ✕, tap outside it, or the phone's Back button |

The Staff tab shows arrivals, check-ins, cleanings and room turnover per minute, and marks the slowest one, so you know what to upgrade next. If every room is busy or dirty, new guests walk away.

Rooms double their price at levels 10, 25, 50, 100 and 150. Each floor up has a pricier room type (Cozy, Classic, Deluxe, Premium, Executive and so on).

### Amenities

| Amenity | Effect per level |
| --- | --- |
| Café | +5% guest spending |
| Parking Lot | +6% guest arrivals |
| Restaurant | +8% guest spending |
| Spa | +12% guest spending |
| Rooftop Pool | +18% guest spending |

### Stars

| Stars | Needs |
| --- | --- |
| ★★ | Own 4 rooms |
| ★★★ | Own 10 rooms and open 1 amenity |
| ★★★★ | Build every floor and open 3 amenities |
| ★★★★★ | Own every room, average room level 40, open all 5 amenities |

Each star brings 15% more guests and lets you charge 10% more.

### Hotel chain

At 5 stars you can open the next hotel (Hotels tab). You start it from scratch, but prices there are much higher, it has more floors, and every hotel you finish adds +25% income forever. Gems, golden bells and night managers come with you.

| Hotel | City | Floors |
| --- | --- | --- |
| Pine Hollow Motel | Pine Hollow | 5 |
| Harborview Inn | Gull Bay | 6 |
| Maple Grand | Redwood Falls | 7 |
| Skyline Tower | Neon City | 9 |
| Coral Palace | Sunreef Isle | 10 |
| Aurora Summit Resort | Frostpeak | 12 |

### Gems

Gems come from goals, the free gift (every 4 hours) and celebrity limos. Spend them in the Shop on a cash crate (30 minutes of income), golden bells (x1.5 income forever, up to 5) or night managers (+2 hours of offline earnings each, up to 3).

### Away from the game

Your staff keep the hotel running while you're away, at half speed, for up to 2 hours (more with night managers). You collect it when you come back, or pay 5 gems to double it.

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
