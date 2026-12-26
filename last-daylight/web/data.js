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
  blaster: { name: 'Blaster',      mult: 0.36, time: 0.17, hits: 1, range: 20,  arc: 1.5,  stag: 0.25, skill: 'Overcharge', cd: 8, skillText: 'One huge beam that goes through everything.' },
  disc:   { name: 'Star Disc',    mult: 0.95, time: 0.62, hits: 1, range: 13,  arc: 1.5,  stag: 0.9, skill: 'Halo',        cd: 9, skillText: 'Five discs circle you and cut what comes close.' },
};
const RANGED = { bow: 1, staff: 1, blaster: 1, disc: 1 };
const ELEMENTS = {
  fire:  { name: 'Fire',  color: '#ff8a3c', text: 'Burns enemies for a few seconds.' },
  frost: { name: 'Frost', color: '#8fe4ff', text: 'Slows enemies down.' },
  storm: { name: 'Storm', color: '#c6a5ff', text: 'Lightning jumps to two more enemies.' },
  glitch: { name: 'Glitch', color: '#5cf2e0', text: 'One hit in four lands twice and freezes the enemy.' },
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

  pulse:       { slot: 'weapon', name: 'Pulse Blaster',   cls: 'blaster', dmg: 172, price: 2600, need: 5, col: ['#e8eefc', '#2b4fa8', '#6fe8ff'], text: "Nova's spare. Hold to keep firing." },
  stardisc:    { slot: 'weapon', name: 'Homeward Disc',   cls: 'disc',   dmg: 176, price: 2800, need: 5, el: 'sun', col: ['#ffe27a', '#4a4458', '#ffcf4a'], text: 'It always comes back.' },
  pixelsword:  { slot: 'weapon', name: 'Eight-Bit Edge',  cls: 'sword',  dmg: 205, price: 5200, need: 6, el: 'glitch', col: ['#2ee6d6', '#14102a', '#ff7ad9'], text: 'You can count its corners.' },
  gavel:       { slot: 'weapon', name: "Commander's Gavel", cls: 'hammer', dmg: 200, price: 5400, need: 6, el: 'storm', col: ['#ffe14a', '#7a231c', '#ff3b3b'], text: 'Order, order.' },
  stingers:    { slot: 'weapon', name: 'Hive Stingers',   cls: 'dagger', dmg: 275, price: 8200, need: 7, el: 'glitch', col: ['#ff7ad9', '#3a1f5c', '#d050ff'], text: "The queen won't miss them. She has more." },
  novacannon:  { slot: 'weapon', name: 'Nova Cannon',     cls: 'blaster', dmg: 282, price: 8800, need: 7, el: 'fire', col: ['#ffa030', '#3a3f58', '#ffe14a'], text: 'Rook put a sticker on it: do not lick.' },
  quasar:      { slot: 'weapon', name: 'Quasar Bow',      cls: 'bow',    dmg: 292, price: 8800, need: 7, el: 'storm', col: ['#c6a5ff', '#2b2f6a', '#6fe8ff'], text: 'Strung with a comet tail.' },
  bothworlds:  { slot: 'weapon', name: 'Edge of Both Worlds', cls: 'sword', dmg: 305, price: 11500, need: 7, el: 'sun', col: ['#dffcff', '#2b4fa8', '#ffe27a'], text: 'Half sunlight, half starlight.' },

  match:       { slot: 'weapon', name: "Cinder's Match", cls: 'spear',  dmg: 335, price: 9000, need: 99, prize: 'Finish the first page of the big book', c3: 1, el: 'fire', col: ['#ffa030', '#d8a860', '#8a2f24'], text: 'Very big, for a match. It never burns down.' },
  inkbrush:    { slot: 'weapon', name: 'Ink Brush',       cls: 'staff',  dmg: 345, price: 14500, need: 8, el: 'storm', col: ['#2b1f3a', '#8a5f3c', '#7a5cff'], text: 'Write something. It happens.' },
  papercut:    { slot: 'weapon', name: 'Paper Cuts',      cls: 'dagger', dmg: 326, price: 14000, need: 8, el: 'frost', col: ['#fff8e8', '#5c2347', '#ffcf4a'], text: 'Everybody knows how much these hurt.' },
  roundel:     { slot: 'weapon', name: 'Hotel Dinner Plate', cls: 'disc', dmg: 350, price: 14500, need: 8, el: 'glitch', col: ['#f4f0ff', '#c4483c', '#ffe27a'], text: 'Please return it to the kitchen.' },
  pencil:      { slot: 'weapon', name: 'The Eleventh Pencil', cls: 'sword', dmg: 352, price: 12000, need: 99, prize: 'Finish the blank page of the big book', c3: 1, el: 'sun', col: ['#ffd23c', '#ff9ad0', '#2b1f3a'], text: 'It has bite marks.' },
  lastword:    { slot: 'weapon', name: 'The Last Word',   cls: 'hammer', dmg: 385, price: 16000, need: 99, prize: 'Beat the Narrator', c3: 1, el: 'sun', col: ['#ffd98a', '#5c2347', '#ff8a6a'], text: 'You always wanted to have it.' },

  parasol:     { slot: 'weapon', name: "Isolde's Parasol", cls: 'spear', dmg: 398, price: 21000, need: 9, el: 'frost', col: ['#c4483c', '#6b4a2f', '#ffe9a8'], text: 'Heat builds up half as fast while you carry it.' },
  duskbow:     { slot: 'weapon', name: 'Evening Bow',     cls: 'bow',    dmg: 410, price: 23000, need: 9, el: 'storm', col: ['#5a4aa8', '#2a2350', '#ffb08a'], text: 'It shoots a little piece of evening.' },
  manylights:  { slot: 'weapon', name: 'Many Lights',     cls: 'staff',  dmg: 455, price: 30000, need: 10, el: 'fire', col: ['#5c4a78', '#ffcf4a', '#ff9a4a'], text: 'Everybody in town put one candle on it.' },
  pipsticks:   { slot: 'weapon', name: "Pip's Pokers",    cls: 'dagger', dmg: 440, price: 28000, need: 10, el: 'fire', col: ['#8a7a72', '#c4483c', '#ffb43c'], text: 'For poking monsters. Pip says sorry.' },
  daybringer:  { slot: 'weapon', name: 'Daybringer',      cls: 'sword',  dmg: 560, price: 36000, need: 99, prize: 'Reach the end of Chapter 5', c5: 1, el: 'sun', col: ['#ffe27a', '#ffffff', '#ffb08a'], text: 'The Sunbreaker, mended. It hums a little song.' },
  sunbreaker:  { slot: 'weapon', name: 'The Sunbreaker',  cls: 'sword',  dmg: 470, price: 26000, need: 99, prize: 'Reach the end of Chapter 4', c4: 1, el: 'sun', col: ['#ffb43c', '#2a1f4c', '#ff5a3c'], text: 'You know what it does.' },

  goodrake:    { slot: 'weapon', name: 'The Good Rake',   cls: 'hammer', dmg: 480, price: 24000, need: 99, prize: 'Finish the garden side story', gar: 1, el: 'fire', col: ['#c8d0e0', '#a87850', '#ff9a4a'], text: 'Clementine keeps it by the stove, so it is always warm. Do not step on it.' },

  // From secret codes (codes.js). They stay a little better than the best thing in the shops, however far you are.
  ultraswing:  { slot: 'weapon', name: 'The Ultraswing',  cls: 'sword',  get dmg() { return shopBest('weapon', 'dmg') * 1.12; }, get price() { return shopBest('weapon', 'price'); }, need: 99, prize: 'A secret', code: 1, el: 'storm', col: ['#ff5ad0', '#2a1f4c', '#5cf2ff'], text: 'It grows with you.' },
  duck:        { slot: 'weapon', name: 'The Rubber Duck', cls: 'hammer', get dmg() { return shopBest('weapon', 'dmg') * 1.05; }, get price() { return shopBest('weapon', 'price'); }, need: 99, prize: 'A secret', code: 1, col: ['#ffd83a', '#e8a42c', '#ff8a2a'], text: 'It grows with you.' },
  santahat:    { slot: 'helm', name: 'The Santa Hat', get def() { return Math.round(shopBest('helm', 'def') * 1.1); }, get price() { return shopBest('helm', 'price'); }, need: 99, prize: 'A secret', code: 1, text: 'Ho ho hold the lamp. It grows with you.' },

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

  pilothelm:   { slot: 'helm', set: 'pilot',  name: 'Pilot Helmet',     def: 58,  price: 1900, need: 5, text: 'Smells faintly of rocket fuel.' },
  pilotsuit:   { slot: 'body', set: 'pilot',  name: 'Pilot Suit',       def: 100, price: 2900, need: 5, text: 'Rated for hard vacuum and soft mud.' },
  hivehelm:    { slot: 'helm', set: 'hive',   name: 'Hive Mask',        def: 72,  price: 3600, need: 6, text: 'The horns still twitch.' },
  hiveplate:   { slot: 'body', set: 'hive',   name: 'Hive Carapace',    def: 124, price: 5400, need: 6, text: 'Grown, not made.' },
  starhelm:    { slot: 'helm', set: 'star',   name: 'Starforged Helm',  def: 88,  price: 5600, need: 7, text: 'A small sky, just for you.' },
  starplate:   { slot: 'body', set: 'star',   name: 'Starforged Plate', def: 150, price: 8400, need: 7, text: 'Osric and Nova made it together. They argued the whole time.' },

  tankhelm:    { slot: 'helm', set: 'tank',   name: 'Turret Helm',      def: 98,  price: 8000,  need: 99, prize: 'Finish the tank page of the big book', c3: 1, text: 'Turns all the way round. Try not to.' },
  tankplate:   { slot: 'body', set: 'tank',   name: 'Tank Plate',       def: 168, price: 12000, need: 99, prize: 'Finish the tank page of the big book', c3: 1, text: 'It has its own headlights.' },

  pothelm:     { slot: 'helm', set: 'garden', name: 'Flowerpot',        def: 118, price: 16000, need: 99, prize: 'Finish the second lawn of the garden side story', gar: 1, text: 'The flower is real. Water it on Sundays.' },
  potplate:    { slot: 'body', set: 'garden', name: 'Gardening Coat',   def: 200, price: 23000, need: 99, prize: 'Finish the second lawn of the garden side story', gar: 1, text: 'Eleven pockets, and there is soil in all of them.' },

  duskhelm:    { slot: 'helm', set: 'dusk',   name: 'Evening Hood',     def: 112, price: 15000, need: 9, text: 'It is always a little cooler in there.' },
  duskplate:   { slot: 'body', set: 'dusk',   name: 'Evening Mail',     def: 190, price: 22000, need: 9, text: 'The colour of the sky, back when it had other colours.' },

  buckler:     { slot: 'shield', name: 'Oak Buckler',   def: 4,  guard: 12, price: 100,  need: 0, col: ['#8a5f38', '#b9b4a4'], text: 'Blocks one hit every 12 seconds.' },
  kiteshield:  { slot: 'shield', name: 'Kite Shield',   def: 10, guard: 10, price: 380,  need: 1, col: ['#2f5a8a', '#dfe6ee'], text: 'Blocks one hit every 10 seconds.' },
  mirror:      { slot: 'shield', name: 'Mirror Shield', def: 18, guard: 8,  price: 860,  need: 2, reflect: 1, col: ['#a8ecff', '#f3fbff'], text: 'Blocks one hit every 8 seconds. Blocked shots fly back.' },
  aegis:       { slot: 'shield', name: 'Sun Aegis',     def: 28, guard: 6,  price: 1900, need: 4, reflect: 1, col: ['#ffcf4a', '#8a3a2a'], text: 'Blocks one hit every 6 seconds. Blocked shots fly back.' },

  forcefield:  { slot: 'shield', name: 'Force Field',   def: 38, guard: 5,  price: 2700, need: 5, reflect: 1, col: ['#2b4fa8', '#6fe8ff'], text: 'Blocks one hit every 5 seconds. Blocked shots fly back.' },

  homehelm:    { slot: 'helm', set: 'home',   name: 'Welcome Home Hat', def: 128, price: 20000, need: 10, text: 'There is a candle on it, so that people can find you.' },
  homeplate:   { slot: 'body', set: 'home',   name: 'Welcome Home Coat', def: 215, price: 30000, need: 10, text: 'Everybody in Lanternhold sewed on one patch.' },
  moonshield:  { slot: 'shield', name: 'Moon Shield',   def: 52, guard: 4, price: 17000, need: 9, reflect: 1, col: ['#5a4aa8', '#e8e4ff'], text: 'Blocks one hit every 4 seconds. Blocked shots fly back.' },

  dustbin:     { slot: 'shield', name: 'Dustbin Lid',   def: 46, guard: 4.5, price: 14000, need: 99, prize: 'Finish the first lawn of the garden side story', gar: 1, reflect: 1, col: ['#9aa8b8', '#5a6474'], text: 'Blocks one hit every 4.5 seconds. Blocked shots fly back, with a loud clang.' },

  token:       { slot: 'charm', name: 'Fair Token',    price: 160, need: 0, icon: '#ff9a6a', text: '50% more coins from the games at the fair.' },
  locket:      { slot: 'charm', name: 'Heart Locket',  price: 140, need: 0, icon: '#ff6d7a', text: '40 more health.' },
  luckycoin:   { slot: 'charm', name: 'Lucky Coin',    price: 200, need: 0, icon: '#ffd75e', text: 'Enemies drop 50% more coins.' },
  feather:     { slot: 'charm', name: 'Swift Feather', price: 380, need: 1, icon: '#8fe39a', text: 'Run 12% faster, and dodge again sooner.' },
  powerring:   { slot: 'charm', name: 'Ember Ring',    price: 640, need: 2, icon: '#ff8a3c', text: 'Your hits do 15% more damage.' },
  wolffang:    { slot: 'charm', name: 'Wolf Fang',     price: 900, need: 3, icon: '#e6f6ff', text: 'Heal a little with every enemy you beat.' },
  hourglass:   { slot: 'charm', name: 'Hourglass',     price: 1200, need: 3, icon: '#c6a5ff', text: 'Your special attack recharges 35% faster.' },
  magnet:      { slot: 'charm', name: 'Coin Magnet',   price: 1500, need: 5, icon: '#ff3b3b', text: 'Coins fly to you from far away, and you find 40% more.' },
  wingman:     { slot: 'charm', name: 'Wingman Drone', price: 3200, need: 5, icon: '#3aa0ff', text: 'A little ship flies beside you and shoots.' },
  phoenix:     { slot: 'charm', name: 'Phoenix Core',  price: 5200, need: 7, icon: '#ffa030', text: 'Get back up once per visit to a land, with half your health.' },
  roomkey:     { slot: 'charm', name: 'Room Key', price: 0, need: 99, prize: 'Finish the hotel page of the big book', c3: 1, icon: '#ffcf4a', text: 'Potions heal you completely, and you get 40 more health.' },
  seedbag:     { slot: 'charm', name: 'Bag of Seeds', price: 0, need: 99, prize: 'Finish the third lawn of the garden side story', gar: 1, icon: '#a85ac8', text: 'A small Spitpod rides on your shoulder and spits at enemies.' },
  tinysun:     { slot: 'charm', name: 'A Very Small Sun', price: 0, need: 99, prize: 'Reach the end of Chapter 5', c5: 1, icon: '#ffe27a', text: '80 more health, your health slowly comes back, and you hit 10% harder.' },
  musicbox:    { slot: 'charm', name: "Wren's Music Box", price: 0, need: 99, prize: 'Play the lullaby in Chapter 4', c4: 1, icon: '#ffb08a', text: '60 more health, and your health slowly comes back. The last note is missing.' },
  medal:       { slot: 'charm', name: "Champion's Medal", price: 0, need: 99, prize: 'Win gold in all 4 fair games', icon: '#ffcf4a', text: '10% more damage, 30 more health and 25% more coins.' },
};
for (const id in ITEMS) ITEMS[id].id = id;
const shopBest = (slot, key) => Object.values(ITEMS).reduce((m, i) => i.slot === slot && !i.code && i.need <= progress() ? Math.max(m, i[key]) : m, 0);
const SETS = {
  travel: { name: "Traveller's set", text: 'No set bonus' },
  scout:  { name: 'Scout set',  text: 'Set bonus: run 8% faster' },
  iron:   { name: 'Iron set',   text: 'Set bonus: enemies cannot knock you back' },
  dune:   { name: 'Dune set',   text: 'Set bonus: dodge recharges faster' },
  frost:  { name: 'Frostguard set', text: 'Set bonus: enemies that hit you are slowed' },
  forge:  { name: 'Forge set',  text: 'Set bonus: 12% more damage, and lava does not burn you' },
  dawn:   { name: 'Dawn set',   text: 'Set bonus: health slowly comes back' },
  pilot:  { name: 'Pilot set',  text: 'Set bonus: your special attack recharges 25% faster' },
  hive:   { name: 'Hive set',   text: 'Set bonus: enemies that hit you get hurt too' },
  star:   { name: 'Starforged set', text: 'Set bonus: 15% more damage, and dodging leaves a burst of light' },
  garden: { name: 'Gardening set', text: 'Set bonus: health slowly comes back, and you hit 10% harder' },
  tank:  { name: 'Tank set',   text: 'Set bonus: all hits hurt you 20% less' },
  home:  { name: 'Welcome Home set', text: 'Set bonus: 100 more health, and your special attack recharges 25% faster' },
  dusk:  { name: 'Evening set', text: 'Set bonus: your special attack recharges 25% faster, and heat builds up half as fast' },
};
const maxUp = () => S.ended2 ? 10 : 5; // the last five open after Chapter 2
// Charms: `S.charms` has the ones you wear, and the Charm Belt makes room for more. BELT is the price of each level.
const BELT = [800, 3000, 12000, 40000];
const charmRoom = () => 1 + S.belt, wears = id => S.charms.includes(id);
// Puts a charm on. If there is no room, it takes the place of the one worn longest.
const wearCharm = id => { if (wears(id)) return; if (S.charms.length >= charmRoom()) S.charms.shift(); S.charms.push(id); };
// What one ad pays in the Coin Shop: by progress(), from no sun pieces to Chapter 5, and last of all once the story is finished.
const PACKS = [10000, 15000, 20000, 30000, 40000, 60000, 80000, 100000, 130000, 160000, 200000, 250000];
// What a gold run at the fair pays, by the same steps.
const FAIR = [250, 500, 900, 1500, 2500, 4000, 6000, 8000, 12000, 18000, 25000, 40000];
const packStep = () => S.ended5 ? PACKS.length - 1 : progress();
// The first five upgrades together cost about as much as the item itself, and all ten about three times as much.
const upCost = (it, n = S.own[it.id] || 0) => Math.round((10 + Math.max(it.price, 60) * 0.12) * (1 + n * 0.35) / 5) * 5;
const oldUpCost = (it, n) => Math.round((40 + Math.max(it.price, 60) * 0.32) * (1 + n * 0.55) * (n > 4 ? Math.pow(1.7, n - 4) : 1) / 5) * 5; // until version 1.9: only for the refund in loadSave
const upRefund = () => Object.keys(S.own).reduce((sum, id) => { const it = ITEMS[id]; if (it && it.slot !== 'charm') for (let n = 0; n < (S.own[id] || 0); n++) sum += Math.max(0, oldUpCost(it, n) - upCost(it, n)); return sum; }, 0);
const itemDmg = (it, up = S.own[it.id] || 0) => it.dmg * (1 + up * 0.18);
const itemDef = (it, up = S.own[it.id] || 0) => Math.round(it.def * (1 + up * 0.16) + up);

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
  drone:     { name: 'Drone',        rig: 'voxel', hp: 0.65, dmg: 0.8, spd: 5.8, atk: 'pounce', range: 7,  col: ['#1d8f88', '#2ee6d6', '#ffffff'], size: 1, xp: 8, art: 'drone' },
  striker:   { name: 'Striker',      rig: 'voxel', hp: 0.9, dmg: 1,   spd: 7,   atk: 'pounce', range: 8,  col: ['#7a2fa0', '#d050ff', '#ff7ad9'], size: 1.05, xp: 11, art: 'striker' },
  warden:    { name: 'Warden',       rig: 'voxel', hp: 1.3, dmg: 1.1, spd: 4.6, atk: 'claw',   range: 3,  col: ['#9a2424', '#ff3b3b', '#ffa030'], size: 1.15, xp: 14, art: 'warden' },
  weaver:    { name: 'Weaver',       rig: 'voxel', hp: 0.9, dmg: 0.9, spd: 5,   atk: 'fan',    range: 14, col: ['#2f8a3a', '#6cff6c', '#c8ff9a'], size: 1.05, xp: 13, art: 'weaver' },
  bomber:    { name: 'Bomber',       rig: 'voxel', hp: 1.2, dmg: 1.1, spd: 3.4, atk: 'bombs',  range: 15, col: ['#a85a1a', '#ffa030', '#ffe14a'], size: 1.2, xp: 15, art: 'bomber' },
  lancer:    { name: 'Lancer',       rig: 'voxel', hp: 0.9, dmg: 1.2, spd: 3.8, atk: 'beam',   range: 18, col: ['#1f5f9a', '#3aa0ff', '#ffffff'], size: 1.05, xp: 14, art: 'lancer' },
  commander: { name: 'Commander',    rig: 'voxel', hp: 3.2, dmg: 1.3, spd: 4.4, atk: 'fan',    range: 15, col: ['#a88a1f', '#ffe14a', '#ff3b3b'], size: 1.9, xp: 34, art: 'commander' },
  guardian:  { name: 'Guardian',     rig: 'voxel', hp: 2.5, dmg: 1.5, spd: 2.8, atk: 'slam',   range: 4.2, col: ['#5a6480', '#8a94b0', '#ff7ad9'], size: 1.7, xp: 24, art: 'guardian' },
  copyknight:{ name: 'Copied Knight', rig: 'human', hp: 2,  dmg: 1.3, spd: 4.2, atk: 'claw',   range: 3.2, col: ['#17132c', '#3a8f94', '#ff7ad9'], size: 1.2, hold: 'sword', armour: 1, bulk: 1.15, xp: 20 },
  scarecrow: { name: 'Scarecrow',     rig: 'human', hp: 1.4, dmg: 1.1, spd: 4.4, atk: 'claw',   range: 3,  col: ['#c89a4a', '#7a4a2a', '#ff7a2c'], size: 1.15, hold: 'sword', xp: 15 },
  noonhog:   { name: 'Noon Hog',      rig: 'beast', hp: 1.3, dmg: 1.2, spd: 4,   atk: 'charge', range: 11, col: ['#d8743a', '#8a3a24', '#fff0b0'], size: 1.1, tusk: 1, xp: 14 },
  sunspot:   { name: 'Sunspot',       rig: 'blob',  hp: 0.8, dmg: 1.4, spd: 4.8, atk: 'burst',  range: 2.6, col: ['#ff9a2c', '#ffd75e', '#ffffff'], size: 0.95, xp: 10 },
  nobody:    { name: 'Nobody',        rig: 'human', hp: 1.2, dmg: 1.1, spd: 4.6, atk: 'claw',   range: 3,  col: ['#1c1838', '#0e0c20', '#cfd8ff'], size: 1.15, hold: 'sword', xp: 15 },
  noone:     { name: 'No One',        rig: 'human', hp: 0.9, dmg: 1,   spd: 3.4, atk: 'shoot',  range: 15, col: ['#241d48', '#12102a', '#8fc4ff'], size: 1.05, hold: 'bow', xp: 14 },
  nothing:   { name: 'Nothing',       rig: 'blob',  hp: 0.8, dmg: 1.3, spd: 4.8, atk: 'burst',  range: 2.6, col: ['#1a1636', '#0c0a1c', '#ffffff'], size: 1.1, xp: 11 },
  nowhere:   { name: 'Nowhere',       rig: 'beast', hp: 1.4, dmg: 1.2, spd: 4,   atk: 'charge', range: 11, col: ['#201a40', '#100d22', '#b98aff'], size: 1.25, tusk: 1, xp: 16 },
  glare:     { name: 'Glare',         rig: 'human', hp: 0.9, dmg: 1.1, spd: 3.2, atk: 'mage',   range: 16, col: ['#fff0c0', '#e8a84a', '#ff8a3c'], size: 1.05, hold: 'staff', robe: 1, xp: 16 },
  stargazer:  { name: 'Star Eater',     rig: 'human',  hp: 1,   dmg: 1.2, spd: 3.2, atk: 'mage',   range: 17, col: ['#2a2350', '#8a6ad8', '#ffe27a'], size: 1.05, hold: 'staff', robe: 1, xp: 17 },
};
const TIER = [ // enemy strength in each land
  { hp: 38, dmg: 13, coin: 10 }, { hp: 38, dmg: 13, coin: 10 }, { hp: 85, dmg: 23, coin: 20 },
  { hp: 150, dmg: 35, coin: 34 }, { hp: 270, dmg: 50, coin: 54 }, { hp: 420, dmg: 66, coin: 75 },
  { hp: 1050, dmg: 112, coin: 150 }, { hp: 1750, dmg: 146, coin: 260 }, { hp: 3000, dmg: 185, coin: 420 }, { hp: 7200, dmg: 235, coin: 700 }, { hp: 9800, dmg: 285, coin: 1100 },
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
  glitch: { name: 'The Glitchwood', sub: 'Two worlds landed on the same spot', tier: 6, R: 98, seed: 83, song: 'glitch', edge: 'hill', amp: 8, pixel: 1,
    ground: ['#3f8a62', '#58b070', '#7a62c8', '#3a4a80'], top: ['#120a30', '#3f9fe4'], hor: ['#a83a9a', '#bff4e6'], fog: ['#3a2468', '#c4ecdf'], sun: ['#c88aff', '#fff4d8'], power: [1.4, 3], tear: 0.6,
    foes: ['drone', 'striker', 'weaver', 'warden'], boss: 'gold', people: ['Marrow the woodcutter', 'Two goats and Edda'] },
  hive: { name: 'Starfall Hollow', sub: 'Something big came down here', tier: 7, R: 98, seed: 97, song: 'hive', edge: 'peak', amp: 10,
    ground: ['#6a4a7a', '#8a5f94', '#c88a9a', '#40305c'], top: ['#1a0a2c', '#6a9ae0'], hor: ['#c03a7a', '#ffd6c0'], fog: ['#4a1f50', '#ecc8cc'], sun: ['#ff8ac8', '#fff0dc'], power: [1.4, 2.8], tear: 0.6,
    foes: ['striker', 'bomber', 'lancer', 'guardian'], boss: 'hivequeen', people: ['Bellamy the sailor', 'Old Quince'] },
  mother: { name: 'The Dead Channel', sub: 'The place between the worlds', tier: 8, R: 92, seed: 108, song: 'null', edge: 'void', amp: 3, pixel: 1,
    ground: ['#262a5c', '#30367a', '#4fd0d8', '#1a1a40'], top: ['#04040f', '#2a2f7a'], hor: ['#1f6a7a', '#5cc8d8'], fog: ['#101438', '#4a6ab0'], sun: ['#8ab8ff', '#dff8ff'], power: [1.8, 2.8], tear: 1,
    foes: ['commander', 'lancer', 'copyknight', 'bomber', 'weaver'], boss: 'null', people: ['A very lost postman', 'Juno from Vesta-9'] },
  // Chapter 4 turns the colours around: this land starts far too bright and gets its evening back.
  noon: { name: 'The Long Noon', sub: 'Goldmeadow, nine days after the last sunset', tier: 9, R: 98, seed: 21, song: 'noon', edge: 'hill', amp: 9,
    ground: ['#a88a4a', '#c8a05c', '#9a7a58', '#85806f'], top: ['#2a2358', '#e8c890'], hor: ['#e0705a', '#fff0c0'], fog: ['#8a5068', '#ffe6ac'], sun: ['#ffa070', '#fff6dc'], power: [1.7, 3.7],
    foes: ['scarecrow', 'sunspot', 'noonhog', 'glare'], boss: 'sleepless', people: ['Hob the miller, again', 'A sunburnt ghost'] },
  far: { name: 'The Far End of Night', sub: 'Where the pieces of the sun fell', tier: 10, R: 94, seed: 150, song: 'far', edge: 'void', amp: 5,
    ground: ['#2c2a5a', '#6a5a9a', '#8a6aa8', '#4a4474'], top: ['#07061a', '#5a7ad8'], hor: ['#2a2260', '#ffc4a0'], fog: ['#161440', '#c8a8d8'], sun: ['#8a9aff', '#ffe6c0'], power: [1.5, 2.9],
    foes: ['nobody', 'nothing', 'noone', 'nowhere'], boss: 'gap', people: ['Somebody who got lost on Tuesday', 'A lamplighter from another town'] },
  lastpage: { name: 'The Last Page', sub: 'There is nothing after this one', tier: 8, R: 34, seed: 131, song: 'narr', edge: 'void', amp: 0,
    ground: ['#d8c8a4', '#e8dcc0', '#f4ecd8', '#8a7a94'], top: ['#1a1030', '#4aa3e8'], hor: ['#7a3a4a', '#ffe2a8'], fog: ['#3a2440', '#e8dcc8'], sun: ['#ffd0a0', '#fff0cc'], power: [1.5, 2.4], boss: 'narrator' },
  arena: { name: 'The Long Night', sub: 'How many waves can you hold?', tier: 1, R: 34, seed: 71, song: 'boss', edge: 'void', amp: 0,
    ground: ['#6a6288', '#7d739c', '#a294b8', '#3a3358'], top: ['#0a0a24', '#0a0a24'], hor: ['#7a3f6c', '#7a3f6c'], fog: ['#2c2050', '#2c2050'], sun: ['#c8a8ff', '#c8a8ff'], power: [2.2, 2.2] },
};
for (const id in REGIONS) REGIONS[id].id = id;
const LANDS = ['meadow', 'desert', 'frost', 'forge', 'citadel'];
const LANDS2 = ['glitch', 'hive', 'mother'], LANDS4 = ['noon'], LANDS5 = ['far'], ALL_LANDS = [...LANDS, ...LANDS2, ...LANDS4, ...LANDS5];
const landOpen = id => LANDS5.includes(id) ? S.c5 > 1 : LANDS4.includes(id) ? S.c4 > 0 : LANDS2.includes(id) ? S.c2 >= { glitch: 1, hive: 2, mother: 4 }[id] : LANDS.indexOf(id) === 0 || (S.reg[LANDS[LANDS.indexOf(id) - 1]] || {}).boss;

const BOSSES = {
  mossback: { name: 'Old Mossback',      sub: 'The hill that woke up angry', hp: 2300, dmg: 28, xp: 160, coins: 400, calls: ['gloomling', 2, ['Old Mossback', 'Little ones! Come out of the grass!']] },
  worm:     { name: 'Sahrak',            sub: 'The hunger under the sand',   hp: 5600, dmg: 42, xp: 330, coins: 900, calls: ['skitter', 3, ['Wren', 'The sand is moving! It is not alone down there!']] },
  queen:    { name: 'Vintra',            sub: 'The Winter Queen',            hp: 8600, dmg: 50, xp: 620, coins: 1500 },
  titan:    { name: 'Vulkar',            sub: 'The Forge Titan',             hp: 19000, dmg: 80, xp: 1000, coins: 2200, calls: ['emberbat', 2, ['Vulkar', 'Sparks of my forge, fly!']] },
  king:     { name: 'King Vesper',       sub: 'The one who broke the sun',   hp: 30000, dmg: 100, xp: 1600, coins: 4000 },
  gold:      { name: 'The Gold Commander', sub: "Somebody else's bad guy",     hp: 82000, dmg: 185, xp: 2600, coins: 8000, spd: 5, r: 1.8, moves: [['fanfire', 'charge', 'escorts', 'fanfire'], ['bombline', 'gridfire']] },
  hivequeen: { name: 'The Hive Queen',    sub: 'A copy that thinks it is real', hp: 150000, dmg: 245, xp: 4200, coins: 14000, spd: 4, r: 2.1, moves: [['stars', 'stomp', 'laser', 'bombline'], ['brood', 'gridfire'], ['stars']] },
  null:      { name: 'Null',              sub: 'Player Two',                   hp: 290000, dmg: 305, xp: 6500, coins: 25000, spd: 5.4, r: 1.5, moves: [['pixelrain', 'gridfire', 'blinkcut', 'stars'], ['combo', 'dashcut', 'nova', 'blinkcut', 'crossing']] },
  gap: { name: 'The Gap', sub: 'It wears the shape of whoever is missing', hp: 900000, dmg: 600, xp: 12000, coins: 90000, spd: 5, r: 1.1, rig: 'king', tint: '#2c2470', moves: [['combo', 'emptiness', 'dashcut'], ['stars', 'emptiness'], ['crossing', 'nova']], calls: ['nobody', 1, ['The Gap', 'You have friends. Nobody comes to help me.'], 28] },
  sleepless: { name: 'Mossback, Wide Awake', sub: 'He only ever wanted to sleep', hp: 700000, dmg: 500, xp: 9000, coins: 60000, spd: 3.4, r: 1.9, rig: 'mossback', tint: '#ffb878', moves: [['stomp', 'boulders', 'swipe', 'noonflash'], ['charge', 'sunrays'], ['noonflash', 'boulders']], calls: ['noonhog', 2, ['Mossback, Wide Awake', 'If I cannot sleep, NOBODY sleeps!']] },
  narrator:  { name: 'The Narrator',      sub: 'The one who tells it',         hp: 620000, dmg: 420, xp: 8000, coins: 40000, spd: 4.4, r: 1.7, moves: [['wordrain', 'sentence', 'fullstop', 'dots'], ['crossout', 'lavafloor', 'castof'], ['nova']] },
};
const xpNeed = l => Math.round(45 * Math.pow(l, 1.42));
const MAX_LVL = 45;
