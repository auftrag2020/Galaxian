'use strict';
// ---- The update log ----
// Newest first. Every update adds an entry here and the same one in ../CHANGELOG.md, and the version matches
// versionName in ../app/build.gradle.
const UPDATES = [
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
