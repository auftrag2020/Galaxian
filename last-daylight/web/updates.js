'use strict';
// ---- The update log ----
// Newest first. Every update adds an entry here and the same one in ../CHANGELOG.md, and the version matches
// versionName in ../app/build.gradle.
const UPDATES = [
  { v: '3.3', date: '27 December 2026', name: 'The neon trailer', list: [
    'The trailer was filmed again from start to finish in neon colours. It is still very bright, but nothing washes out to white anymore.',
    'The names of the bosses glow from yellow to pink, and every cut to a new fight flashes in a different colour.',
    'The 4K, 120 fps download is the new film too. Careful: it has a lot of bright flashes.',
  ] },
  { v: '3.2', date: '26 December 2026', name: 'A better waypoint', list: [
    'The bounty board is gone. If you had finished a hunt but not collected the coins yet, you get them when you load your save.',
    'The yellow waypoint works properly now. It stays until you reach the place, it no longer slides away from it, and it turns into an arrow when you have to turn around.',
    'The waypoint is on the map too.',
    'When daylight is back in a land, the waypoint leads you to the nearest chest or cage, and then home.',
  ] },
  { v: '3.1', date: '26 December 2026', name: 'The angel', list: [
    'The moth page in Chapter 3: if you fall off a platform, an angel catches you and brings you back. It costs no heart.',
    'If you fall twice from the same place, the angel carries you to the next platform.',
    'The word BOUNCE always throws you up high now, without holding the jump button, and Wren tells you how it works.',
    'In hardcore mode the pages of the book are safe now, because they are only imagination. The last one with the Narrator is not.',
    'The New game page now says which run is recommended.',
  ] },
  { v: '3.0', date: '26 December 2026', name: 'Better graphics', list: [
    'Everything is drawn in a new way: things that shine really glow, the sun sends out rays, corners get soft shadows, and edges are smoother.',
    'Thick grass that moves in the wind and bends when you walk through it, and ground that is no longer one flat colour.',
    'Clouds, water with waves and foam, ice with cracks and lava that flows. Pollen, snow or sparks float in the air.',
    'Graphics in the pause menu now has three levels: Beautiful, High and Fast. If your phone is too slow for one, the game picks the next one by itself.',
  ] },
  { v: '2.9', date: '26 December 2026', name: 'Hardcore mode and other games', list: [
    'Hardcore mode: choose it when you start a new game. You have one life, and the difficulty is locked on Extra Hard. If you fall once, the whole run is deleted.',
    'Dreams, the fair and the garden next door are safe in hardcore mode. The Long Night is not.',
    'Shops and other lists stay where they are when you tap something.',
    'Other games: a new page on the title screen where you can download our other four games.',
    'Every ad in the Coin Shop ends with a button to download that game.',
    'The achievement for wave 1000 is gone.',
  ] },
  { v: '2.8', date: '26 December 2026', name: 'No more brightness slider', list: [
    'The brightness slider is gone again, and the game always has its normal brightness.',
  ] },
  { v: '2.7', date: '26 December 2026', name: 'Helpers and brightness', list: [
    'More bosses call other enemies into the fight once they get angry: Old Mossback, Sahrak, Vulkar, the wide awake Mossback and the Gap. A light shows where the helpers come up.',
    'The Gold Commander and the Hive Queen call their helpers properly now. Before, enemies elsewhere in the land could stop them from doing it.',
    'There is a brightness setting in the pause menu. 50% is how the game looked before, and 100% is super bright.',
  ] },
  { v: '2.6', date: '26 December 2026', name: 'The bright trailer', list: [
    'The trailer is super bright now: every shot was filmed again with much more light and stronger colours.',
    'You can download the trailer in 4K at 120 fps. Open the trailer and tap Download in the top left corner. The file opens in your browser and needs the internet.',
  ] },
  { v: '2.5', date: '25 December 2026', name: 'The trailer', list: [
    'A trailer! Tap Trailer on the title screen to watch it: 33 seconds of boss fights with its own phonk song.',
    'It is filmed in real 4K at 120 fps, with better light and effects than the game itself. Phones that cannot play that get it in 1080p at 60 fps, and you can switch in the corner.',
  ] },
  { v: '2.4', date: '25 December 2026', name: 'Achievements', list: [
    'Achievements! There are 13, for bosses, chapters, the side story, sun pieces, gear, gold medals, the Long Night and one secret code.',
    'The main menu has a new Achievements page. It shows what you have unlocked, what is still missing and how to get it.',
    'They are shared by all of your save files, and what you had already done counts. Only wave 1000 has to be beaten again, because old saves do not know the difficulty.',
    'The new secret code 4PIECE makes you a Code Master.',
  ] },
  { v: '2.3', date: '25 December 2026', name: 'Back to the sun', list: [
    'The sun in the top left corner is now a back button. It brings you back one step from anywhere: shops, menus, story scenes, minigames, ads and lands.',
    'A tutorial explains every button and lets you try them out. New games start with it.',
    'You can play the tutorial again from the pause menu when you are in Lanternhold.',
    'Your level is now the small number next to the sun.',
    'Once Chapter 4 is over, nobody can put out the lamps in town anymore. Finished games still offered it.',
    'The last fight of Chapter 5 is fairer: the Gap shows a warning before every attack, and a symbol over your head lights up when it is time to roll through a ring.',
  ] },
  { v: '2.2', date: '25 December 2026', name: 'The Charm Belt', list: [
    'The Charm Belt: buy it from Pim and wear more than one charm at once. Every level makes room for one more, up to 5 charms at level 4.',
    'All charms work together, and the two flying helpers, the Wingman Drone and the Spitpod, can follow you at the same time.',
    'The ads are much sharper: all four are filmed again in 1920 x 888 instead of 960 x 444.',
  ] },
  { v: '2.1', date: '25 December 2026', name: 'Secret codes', list: [
    'Secret codes! Open the pause menu, tap "Secret codes" and type one in. There are 15 of them.',
    'Some give you coins, potions or levels, three give you secret gear that grows with you, and four are just for fun and can be turned on and off.',
  ] },
  { v: '2.0', date: '24 December 2026', name: 'Fair prices', list: [
    'You can have five save files now. "New game" uses an empty one instead of erasing your save, and "Save files" on the title screen lets you switch between them or delete one. Your old save is file 1.',
    'Upgrades are much cheaper. The first five together now cost about as much as the item itself, before it was almost four times as much. All ten cost about three times the item, before it was up to 60 times.',
    'Upgrades are stronger: 18% more damage each instead of 13%, and 16% more defence instead of 12%. The shops show what the next upgrade gives you.',
    'If you already upgraded your gear, you get the difference back in coins the next time you are in Lanternhold.',
    'The first four lands, the first three bosses and the fair pay more coins, so you can buy the gear of a land while you are in it.',
    'When you fall, you never drop more than 30 enemies are worth. Before, you could lose a big part of all your coins.',
    'The great lamp makes sense now. Once you put it out in Chapter 4 it stays out, even if you leave the last fight, and you go straight up the tower. When it nearly dies in the town attacks, Wren saves the last spark.',
    'The Dream Machine, near the weapon shop: lie down and fight any boss you have beaten again, even the two big last fights of Chapter 4 and 5. Losing a dream costs nothing. It replaces fighting them again in their lands.',
    'Buttons that are recharging get a dark circle that is wiped away until they are ready. It works for the dodge, the special attack and potions, and for your moves in the last fights.',
    'New ads in the Coin Shop: four proper trailers with real gameplay from Nebula Swarm, Lucky Lodge, Iron Circle and Emberwing.',
  ] },
  { v: '1.9', date: '24 December 2026', name: 'The Garden Next Door', list: [
    'A side story: The Garden Next Door. After Chapter 3, a strange hedge with a door grows near the fair. Behind it is a world of plants and zombies. While the sun is out of order in Chapter 4 and 5, the hedge waits until it is fixed.',
    'A new kind of game: grow plants on a lawn with five lanes and keep the zombies out of the house. You stand on the lawn too and fight with your own weapon.',
    'There are nine plants and friends to put on the lawn, six kinds of zombies, four levels with a boss, and an Endless Lawn that pays coins for every wave.',
    'New gear: the Good Rake, the Flowerpot and Gardening Coat set, the Dustbin Lid shield, and a Bag of Seeds that puts a small Spitpod on your shoulder.',
    'New splash texts for everybody who has been through the garden door.',
  ] },
  { v: '1.8', date: '24 December 2026', name: 'Splash!', list: [
    'The main menu has splash texts: a yellow line next to the title that is different every time. Tap it for another one.',
    'New ones appear as you finish chapters, and some only show up on special days.',
  ] },
  { v: '1.7', date: '24 December 2026', name: 'Coins everywhere', list: [
    'Minigames at the fair pay more the further you are in the story. A gold run still starts small, at 150 coins, but pays 2,000 once the sun is whole, 18,000 in Chapter 4 and 40,000 after the end of Chapter 5. Before, it stopped growing at about 1,100.',
    'Enemies drop more coins in every land after the first. In the last land they drop more than six times as much as before.',
    'In the Long Night, enemies drop more with every wave, on top of the coins for beating it.',
    'Bosses, night rifts, bounties, chests, villagers and the pages of the big book pay more in later chapters too.',
  ] },
  { v: '1.6', date: '24 December 2026', name: 'Packs that grow', list: [
    'The pack in the Coin Shop now starts at 10,000 coins instead of 1,000,000.',
    'It grows with every step of the story: 40,000 coins once the sun is whole, 100,000 at the end of Chapter 2, and 250,000 after the end of Chapter 5.',
    'The Coin Shop shows how big the next pack will be.',
  ] },
  { v: '1.5', date: '24 December 2026', name: 'Better pay', list: [
    'The Long Night pays much more in high waves. Wave 100 went from 1,112 to 11,012 coins, and wave 1000 from 29,012 to 2,009,012.',
    'Beating wave 1100 now gives a bonus of 10,000,000 coins instead of 1,000,000.',
    'The Coin Shop no longer gives coins away. Watch a short ad for Nebula Swarm, Lucky Lodge, Iron Circle or Emberwing to get 1,000,000 coins.',
    'New: this update log. You can open it from the title screen and the pause menu.',
  ] },
];
