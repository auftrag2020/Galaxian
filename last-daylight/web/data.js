'use strict';
// Everything you can own, every land and every creature. Change numbers here to rebalance the game.

// Weapon classes: how each kind of weapon swings. `hits` is the combo length, `time` one swing in seconds.
const CLASSES = {
  sword:  { name: 'Sword',        mult: 1,    time: 0.40, hits: 3, range: 2.7, arc: 1.15, stag: 1,   skill: 'Whirlwind',   cd: 6, skillText: 'Spin and cut everything around you.' },
  hammer: { name: 'Hammer',       mult: 1.95, time: 0.78, hits: 2, range: 3.2, arc: 1.3,  stag: 3,   skill: 'Quake',       cd: 8, skillText: 'Smash the ground. Hits a wide circle and stuns.' },
  dagger: { name: 'Daggers',      mult: 0.62, time: 0.24, hits: 4, range: 2.3, arc: 1.0,  stag: 0.5, skill: 'Shadow Rush', cd: 5, skillText: 'Dash straight through enemies. Nothing can hit you.' },
  spear:  { name: 'Spear',        mult: 1.12, time: 0.44, hits: 3, range: 4.1, arc: 0.6,  stag: 1,   skill: 'Skewer',      cd: 6, skillText: 'A long lunge that pierces a whole line.' },
  bow:    { name: 'Bow',          mult: 0.95, time: 0.50, hits: 1, range: 22,  arc: 1.5,  stag: 0.6, skill: 'Volley',      cd: 6, skillText: 'Fire a fan of seven arrows.' },
  staff:  { name: 'Staff',        mult: 1.05, time: 0.58, hits: 1, range: 18,  arc: 1.6,  stag: 1,   skill: 'Falling Star', cd: 8, skillText: 'Call a star down on your target.' },
};
const ELEMENTS = {
  fire:  { name: 'Fire',  color: '#ff8a3c', text: 'Burns enemies for a few seconds.' },
  frost: { name: 'Frost', color: '#8fe4ff', text: 'Slows enemies down.' },
  storm: { name: 'Storm', color: '#c6a5ff', text: 'Lightning jumps to two more enemies.' },
  sun:   { name: 'Sun',   color: '#ffd75e', text: 'The last hit of a combo throws a wave of light.' },
};
// `need` is how many sun shards you must have won back before the shop sells it.
const ITEMS = {
  farmblade:   { slot: 'weapon', name: "Farmer's Blade",  cls: 'sword',  dmg: 10, price: 0,    need: 0, col: ['#b9b4a4', '#6b4a2f', '#8a7a55'], text: 'It has only ever cut hay.' },
  stonemaul:   { slot: 'weapon', name: 'Stone Maul',      cls: 'hammer', dmg: 13, price: 130,  need: 0, col: ['#8d8f98', '#5d4630', '#c9a254'], text: 'Slow, heavy, and hard to argue with.' },
  twinfangs:   { slot: 'weapon', name: 'Twin Fangs',      cls: 'dagger', dmg: 14, price: 150,  need: 0, col: ['#e4ecea', '#2f5a55', '#d4b25a'], text: 'Two quick blades for quick hands.' },
  huntbow:     { slot: 'weapon', name: "Hunter's Bow",    cls: 'bow',    dmg: 14, price: 170,  need: 0, col: ['#9a6a3c', '#6b4a2f', '#e8dfc0'], text: 'Keep your distance.' },
  steelsword:  { slot: 'weapon', name: 'Watch Sword',     cls: 'sword',  dmg: 17, price: 210,  need: 0, col: ['#dfe6ee', '#2f4a78', '#d9b65a'], text: 'Carried by the old town watch.' },
  boarspear:   { slot: 'weapon', name: 'Dune Pike',       cls: 'spear',  dmg: 26, price: 430,  need: 1, col: ['#f0dca8', '#8a4b2a', '#d9843c'], text: 'Reaches them before they reach you.' },
  oakstaff:    { slot: 'weapon', name: 'Comet Staff',     cls: 'staff',  dmg: 27, price: 480,  need: 1, col: ['#6d4a33', '#6d4a33', '#ff9ad0'], text: 'Its bolts follow their target.' },
  emberfangs:  { slot: 'weapon', name: 'Ember Fangs',     cls: 'dagger', dmg: 28, price: 520,  need: 1, el: 'fire', col: ['#ff9a4a', '#4a2a24', '#ffcf6a'], text: 'Still warm from the forge.' },
  frostbrand:  { slot: 'weapon', name: 'Frostbrand',      cls: 'sword',  dmg: 40, price: 900,  need: 2, el: 'frost', col: ['#a8ecff', '#35507e', '#e6f6ff'], text: 'A blade of ice that never melts.' },
  stormlance:  { slot: 'weapon', name: 'Storm Lance',     cls: 'spear',  dmg: 42, price: 980,  need: 2, el: 'storm', col: ['#d2b8ff', '#3a2f63', '#f3e27a'], text: 'It hums before it strikes.' },
  quakehammer: { slot: 'weapon', name: 'Mountainbreaker', cls: 'hammer', dmg: 58, price: 1500, need: 3, el: 'fire', col: ['#5a4c52', '#3a2a28', '#ff7a35'], text: "Made from a titan's own anvil." },
  cometbow:    { slot: 'weapon', name: 'Skylark Bow',     cls: 'bow',    dmg: 60, price: 1600, need: 3, el: 'storm', col: ['#e8eefc', '#6a78c8', '#b8a0ff'], text: 'Its arrows sing on the way.' },
  daybreaker:  { slot: 'weapon', name: 'Daybreaker',      cls: 'sword',  dmg: 88, price: 2400, need: 4, el: 'sun', col: ['#ffe27a', '#8a3a2a', '#fff6cf'], text: 'Forged from four pieces of the sun.' },

  travelhood:  { slot: 'helm', set: 'travel', name: "Traveller's Hood", def: 2,  price: 0,    need: 0, text: 'Keeps the rain off.' },
  travelcoat:  { slot: 'body', set: 'travel', name: "Traveller's Coat", def: 4,  price: 0,    need: 0, text: 'Patched at both elbows.' },
  scouthood:   { slot: 'helm', set: 'scout',  name: 'Scout Mask',       def: 6,  price: 90,   need: 0, text: 'Light leather and a green scarf.' },
  scoutvest:   { slot: 'body', set: 'scout',  name: 'Scout Leathers',   def: 11, price: 160,  need: 0, text: 'Made for running.' },
  ironhelm:    { slot: 'helm', set: 'iron',   name: 'Iron Helm',        def: 11, price: 180,  need: 0, text: 'Heavy, honest iron.' },
  ironplate:   { slot: 'body', set: 'iron',   name: 'Iron Plate',       def: 20, price: 300,  need: 0, text: 'Dents, but does not break.' },
  sunhelm:     { slot: 'helm', set: 'dune',   name: 'Dune Turban',      def: 16, price: 330,  need: 1, text: 'Wrapped the way the caravans do it.' },
  sunmail:     { slot: 'body', set: 'dune',   name: 'Dune Mail',        def: 29, price: 520,  need: 1, text: 'Bronze scales over cool linen.' },
  frosthelm:   { slot: 'helm', set: 'frost',  name: 'Frostguard Helm',  def: 25, price: 620,  need: 2, text: 'Horns of blue ice.' },
  frostplate:  { slot: 'body', set: 'frost',  name: 'Frostguard Plate', def: 44, price: 980,  need: 2, text: 'Fur inside, ice outside.' },
  forgehelm:   { slot: 'helm', set: 'forge',  name: 'Forge Mask',       def: 36, price: 1050, need: 3, text: 'You can see the fire behind its eyes.' },
  forgeplate:  { slot: 'body', set: 'forge',  name: 'Forge Plate',      def: 64, price: 1650, need: 3, text: 'Black steel with embers in the seams.' },
  dawnhelm:    { slot: 'helm', set: 'dawn',   name: 'Dawn Crown',       def: 46, price: 1500, need: 4, text: 'It is morning wherever you stand.' },
  dawnplate:   { slot: 'body', set: 'dawn',   name: 'Dawn Plate',       def: 82, price: 2300, need: 4, text: 'The armour of the first lamplighter.' },

  buckler:     { slot: 'shield', name: 'Oak Buckler',   def: 4,  guard: 12, price: 100,  need: 0, col: ['#8a5f38', '#b9b4a4'], text: 'Blocks one hit every 12 seconds.' },
  kiteshield:  { slot: 'shield', name: 'Kite Shield',   def: 10, guard: 10, price: 380,  need: 1, col: ['#2f5a8a', '#dfe6ee'], text: 'Blocks one hit every 10 seconds.' },
  mirror:      { slot: 'shield', name: 'Mirror Shield', def: 18, guard: 8,  price: 860,  need: 2, reflect: 1, col: ['#a8ecff', '#f3fbff'], text: 'Blocks one hit every 8 seconds. Blocked shots fly back.' },
  aegis:       { slot: 'shield', name: 'Sun Aegis',     def: 28, guard: 6,  price: 1900, need: 4, reflect: 1, col: ['#ffcf4a', '#8a3a2a'], text: 'Blocks one hit every 6 seconds. Blocked shots fly back.' },

  locket:      { slot: 'charm', name: 'Heart Locket',  price: 140, need: 0, icon: '#ff6d7a', text: '40 more health.' },
  luckycoin:   { slot: 'charm', name: 'Lucky Coin',    price: 200, need: 0, icon: '#ffd75e', text: 'Enemies drop 50% more coins.' },
  feather:     { slot: 'charm', name: 'Swift Feather', price: 380, need: 1, icon: '#8fe39a', text: 'Run 12% faster, and dodge again sooner.' },
  powerring:   { slot: 'charm', name: 'Ember Ring',    price: 640, need: 2, icon: '#ff8a3c', text: 'Your hits do 15% more damage.' },
  wolffang:    { slot: 'charm', name: 'Wolf Fang',     price: 900, need: 3, icon: '#e6f6ff', text: 'Heal a little with every enemy you beat.' },
  hourglass:   { slot: 'charm', name: 'Hourglass',     price: 1200, need: 3, icon: '#c6a5ff', text: 'Your special attack recharges 35% faster.' },
};
for (const id in ITEMS) ITEMS[id].id = id;
const SETS = {
  travel: { name: "Traveller's set", text: 'No set bonus' },
  scout:  { name: 'Scout set',  text: 'Set bonus: run 8% faster' },
  iron:   { name: 'Iron set',   text: 'Set bonus: enemies cannot knock you back' },
  dune:   { name: 'Dune set',   text: 'Set bonus: dodge recharges faster' },
  frost:  { name: 'Frostguard set', text: 'Set bonus: enemies that hit you are slowed' },
  forge:  { name: 'Forge set',  text: 'Set bonus: 12% more damage, and lava does not burn you' },
  dawn:   { name: 'Dawn set',   text: 'Set bonus: health slowly comes back' },
};
const MAX_UP = 5;
const upCost = it => Math.round((40 + Math.max(it.price, 60) * 0.32) * (1 + (S.own[it.id] || 0) * 0.55) / 5) * 5;
const itemDmg = (it, up = S.own[it.id] || 0) => it.dmg * (1 + up * 0.13);
const itemDef = (it, up = S.own[it.id] || 0) => Math.round(it.def * (1 + up * 0.12) + up);

// ---- Creatures ----
// rig: which body it uses. atk: how it fights. hp and dmg are multiplied by the land's tier.
const FOES = {
  gloomling:  { name: 'Gloomling',      rig: 'blob',   hp: 0.8, dmg: 0.8, spd: 3.6, atk: 'pounce', range: 5,  col: ['#4b3f78', '#7a62c4', '#ffe27a'], size: 0.8, xp: 8 },
  tusker:     { name: 'Tusker',         rig: 'beast',  hp: 1.3, dmg: 1.2, spd: 3.2, atk: 'charge', range: 10, col: ['#5d4a3c', '#3a2c34', '#ffd9a0'], size: 1, tusk: 1, xp: 13 },
  duskarcher: { name: 'Dusk Archer',    rig: 'human',  hp: 0.8, dmg: 0.9, spd: 3.4, atk: 'shoot',  range: 15, col: ['#4a3a5c', '#8a6a9a', '#b98aff'], size: 1, hold: 'bow', xp: 11 },
  skitter:    { name: 'Skitter',        rig: 'spider', hp: 0.7, dmg: 0.8, spd: 5.4, atk: 'claw',   range: 2.4, col: ['#8a4b2a', '#d98a4a', '#ffe27a'], size: 0.85, xp: 8 },
  raider:     { name: 'Dusk Raider',    rig: 'human',  hp: 1.2, dmg: 1.1, spd: 4,   atk: 'claw',   range: 2.8, col: ['#7a3a34', '#c9a068', '#ff7a5a'], size: 1.05, hold: 'sword', xp: 13 },
  sandwitch:  { name: 'Sand Seer',      rig: 'human',  hp: 0.9, dmg: 1.1, spd: 3,   atk: 'mage',   range: 15, col: ['#c98a3c', '#5a2f5c', '#ffcf6a'], size: 1, hold: 'staff', robe: 1, xp: 14 },
  wolf:       { name: 'Rime Wolf',      rig: 'beast',  hp: 0.9, dmg: 0.9, spd: 6.2, atk: 'pounce', range: 6,  col: ['#c8dcec', '#6f8fb4', '#7fe0ff'], size: 0.95, xp: 10 },
  icebrute:   { name: 'Ice Brute',      rig: 'human',  hp: 2.3, dmg: 1.5, spd: 2.6, atk: 'slam',   range: 4,  col: ['#8fb8d8', '#e6f2fb', '#7fe0ff'], size: 1.5, bulk: 1.5, xp: 22 },
  frostarcher:{ name: 'Frost Archer',   rig: 'human',  hp: 0.9, dmg: 1,   spd: 3.4, atk: 'shoot',  range: 17, col: ['#4a6a94', '#dcecf8', '#8fe4ff'], size: 1, hold: 'bow', xp: 13 },
  emberbat:   { name: 'Ember Bat',      rig: 'flyer',  hp: 0.7, dmg: 0.9, spd: 5.2, atk: 'shoot',  range: 11, col: ['#6a2a2a', '#ff8a3c', '#ffd75e'], size: 1, xp: 10 },
  lavablob:   { name: 'Cinderling',     rig: 'blob',   hp: 0.8, dmg: 1.5, spd: 4.4, atk: 'burst',  range: 2.6, col: ['#8a2f1e', '#ff7a2c', '#ffe27a'], size: 0.95, xp: 10 },
  ashknight:  { name: 'Ash Knight',     rig: 'human',  hp: 1.7, dmg: 1.3, spd: 3.6, atk: 'claw',   range: 3,  col: ['#3a3238', '#75686c', '#ff7a35'], size: 1.15, hold: 'sword', armour: 1, bulk: 1.15, xp: 18 },
  voidhound:  { name: 'Eclipse Hound',  rig: 'beast',  hp: 1,   dmg: 1,   spd: 6.6, atk: 'pounce', range: 6,  col: ['#241c3c', '#5a3f94', '#ffb43c'], size: 1.05, xp: 12 },
  voidknight: { name: 'Eclipse Guard',  rig: 'human',  hp: 1.9, dmg: 1.3, spd: 3.8, atk: 'claw',   range: 3.2, col: ['#1f1a38', '#54478c', '#ffb43c'], size: 1.2, hold: 'sword', armour: 1, bulk: 1.15, xp: 20 },
  stargazer:  { name: 'Star Eater',     rig: 'human',  hp: 1,   dmg: 1.2, spd: 3.2, atk: 'mage',   range: 17, col: ['#2a2350', '#8a6ad8', '#ffe27a'], size: 1.05, hold: 'staff', robe: 1, xp: 17 },
};
const TIER = [ // enemy strength in each land
  { hp: 38, dmg: 13, coin: 7 }, { hp: 38, dmg: 13, coin: 7 }, { hp: 85, dmg: 23, coin: 13 },
  { hp: 150, dmg: 35, coin: 22 }, { hp: 270, dmg: 50, coin: 34 }, { hp: 420, dmg: 66, coin: 46 },
];

// ---- Lands ----
// Colours come in pairs: [while the land is dark, once its light is back].
const REGIONS = {
  town: { name: 'Lanternhold', sub: 'The last lit town', tier: 0, R: 46, seed: 5, song: 'town', edge: 'hill', amp: 3,
    ground: ['#6fa35a', '#8fbf66', '#c8a878', '#7d7a80'], top: ['#1c2350', '#4aa3e8'], hor: ['#d9825f', '#ffe2a8'], fog: ['#6d5a80', '#cfe6ee'], sun: ['#ffb27a', '#fff0cc'], power: [1.7, 3.1] },
  meadow: { name: 'Goldmeadow', sub: 'Where the harvest stopped growing', tier: 1, R: 98, seed: 21, song: 'meadow', edge: 'hill', amp: 9,
    ground: ['#79a24a', '#c9b052', '#b98f5c', '#85806f'], top: ['#22285c', '#4f9fe0'], hor: ['#b85f6c', '#ffdf9a'], fog: ['#5b4c78', '#e6dcb4'], sun: ['#e08a7a', '#ffe9b8'], power: [1.2, 3.2],
    foes: ['gloomling', 'gloomling', 'tusker', 'duskarcher'], boss: 'mossback', people: ['Hob the miller', 'Tansy'] },
  desert: { name: 'Sunscar Desert', sub: 'Still hot from a sun that is gone', tier: 2, R: 98, seed: 34, song: 'desert', edge: 'mesa', amp: 8,
    ground: ['#dba35c', '#e8bd78', '#c07a48', '#b0603e'], top: ['#2a1f52', '#3f8fd4'], hor: ['#a8485a', '#ffd08a'], fog: ['#6e4066', '#f2cf9c'], sun: ['#e07a62', '#fff0c8'], power: [1.3, 3.5],
    foes: ['skitter', 'skitter', 'raider', 'sandwitch'], boss: 'worm', people: ['Jubal the trader', 'Old Sefa'] },
  frost: { name: 'Frostpine', sub: 'A night that has lasted all year', tier: 3, R: 98, seed: 47, song: 'frost', edge: 'peak', amp: 11,
    ground: ['#dfeaf4', '#f4f9fd', '#a9bccf', '#7488a0'], top: ['#0c1638', '#5fb0ea'], hor: ['#3f5f9c', '#f6e6d8'], fog: ['#2c3f6c', '#dcebf6'], sun: ['#8fa8e8', '#fff2dc'], power: [1, 1.75], sky: 0.62,
    foes: ['wolf', 'wolf', 'icebrute', 'frostarcher'], boss: 'queen', people: ['Brindle the hunter', 'Little Pip'] },
  forge: { name: 'The Cinderdeep', sub: "The king's old foundry", tier: 4, R: 98, seed: 58, song: 'forge', edge: 'lava', amp: 8,
    ground: ['#4a3f44', '#665458', '#7d6a62', '#2f282e'], top: ['#1c1020', '#7a86a8'], hor: ['#c8401e', '#ffc07a'], fog: ['#4a1e20', '#d8a888'], sun: ['#ff7a48', '#ffe4bc'], power: [1.4, 2.8],
    foes: ['emberbat', 'lavablob', 'ashknight', 'ashknight'], boss: 'titan', people: ['Garnet the smith', 'Ash and Alder'] },
  citadel: { name: 'Eclipse Citadel', sub: 'The castle that floats under the broken sun', tier: 5, R: 92, seed: 63, song: 'citadel', edge: 'void', amp: 3,
    ground: ['#5b5478', '#73698f', '#a294b8', '#3a3358'], top: ['#07061a', '#4aa3e8'], hor: ['#5c2f7c', '#ffdf9a'], fog: ['#241a48', '#e8dcc8'], sun: ['#a88af0', '#fff0c8'], power: [1.4, 3.2],
    foes: ['voidhound', 'voidknight', 'stargazer', 'voidknight'], boss: 'king', people: ['Captain Merrow', 'The last lamplighter'] },
  arena: { name: 'The Long Night', sub: 'How many waves can you hold?', tier: 1, R: 34, seed: 71, song: 'boss', edge: 'void', amp: 0,
    ground: ['#6a6288', '#7d739c', '#a294b8', '#3a3358'], top: ['#0a0a24', '#0a0a24'], hor: ['#7a3f6c', '#7a3f6c'], fog: ['#2c2050', '#2c2050'], sun: ['#c8a8ff', '#c8a8ff'], power: [2.2, 2.2] },
};
for (const id in REGIONS) REGIONS[id].id = id;
const LANDS = ['meadow', 'desert', 'frost', 'forge', 'citadel'];
const landOpen = id => LANDS.indexOf(id) === 0 || (S.reg[LANDS[LANDS.indexOf(id) - 1]] || {}).boss;

const BOSSES = {
  mossback: { name: 'Old Mossback',      sub: 'The hill that woke up angry', hp: 2300, dmg: 28, xp: 160, coins: 260 },
  worm:     { name: 'Sahrak',            sub: 'The hunger under the sand',   hp: 5600, dmg: 42, xp: 330, coins: 480 },
  queen:    { name: 'Vintra',            sub: 'The Winter Queen',            hp: 8600, dmg: 50, xp: 620, coins: 800 },
  titan:    { name: 'Vulkar',            sub: 'The Forge Titan',             hp: 19000, dmg: 80, xp: 1000, coins: 1250 },
  king:     { name: 'King Vesper',       sub: 'The one who broke the sun',   hp: 30000, dmg: 100, xp: 1600, coins: 2000 },
};
const xpNeed = l => Math.round(45 * Math.pow(l, 1.42));
const MAX_LVL = 30;
