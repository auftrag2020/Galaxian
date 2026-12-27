'use strict';
// ---- Everything with a name or a price ----
const CARS = { // top speed and acceleration in metres and seconds; size is half width, half length, height
  pip:     { name: 'Dinky Pip', kind: 'car', max: 34, acc: 8.5, grip: 7.5, mass: 0.8, hp: 90, size: [0.85, 1.85, 1.5], price: 3500 },
  merle:   { name: 'Halden Merle', kind: 'car', max: 40, acc: 9.5, grip: 7, mass: 1.1, hp: 120, size: [0.95, 2.35, 1.42], price: 7500 },
  cab:     { name: 'Copper Cab', kind: 'car', max: 41, acc: 10, grip: 7, mass: 1.15, hp: 130, size: [0.95, 2.35, 1.42], colors: ['#d9792b'] },
  brawn:   { name: 'Brannock Brawn', kind: 'car', max: 50, acc: 14, grip: 5.6, mass: 1.3, hp: 140, size: [1, 2.45, 1.3], price: 24000 },
  kestrel: { name: 'Vireo Kestrel', kind: 'car', max: 55, acc: 15.5, grip: 8.2, mass: 1, hp: 120, size: [0.98, 2.2, 1.2], price: 48000 },
  zenith:  { name: 'Vireo Zenith', kind: 'car', max: 64, acc: 19, grip: 9.4, mass: 1, hp: 125, size: [1.02, 2.28, 1.1], price: 120000 },
  ox:      { name: 'Brannock Ox', kind: 'car', max: 39, acc: 9.5, grip: 6.6, mass: 1.7, hp: 190, size: [1.05, 2.65, 1.75], price: 14000, tall: 1 },
  mule:    { name: 'Halden Mule', kind: 'car', max: 34, acc: 7.2, grip: 6, mass: 1.9, hp: 190, size: [1.05, 2.6, 2.2], price: 9500, tall: 1 },
  cruiser: { name: 'Patrol Car', kind: 'car', max: 50, acc: 13.5, grip: 7.8, mass: 1.25, hp: 150, size: [0.97, 2.4, 1.42], colors: ['#f1f4f6'], siren: 1 },
  riot:    { name: 'Riot Van', kind: 'car', max: 43, acc: 11, grip: 6.8, mass: 2.6, hp: 340, size: [1.15, 2.85, 2.35], colors: ['#27333d'], siren: 1, tall: 1 },
  vault:   { name: 'Payroll Truck', kind: 'car', max: 36, acc: 8, grip: 6.4, mass: 3, hp: 420, size: [1.2, 3.1, 2.5], colors: ['#5d6a5a'], tall: 1 },
  tank:    { name: 'Army Tank', kind: 'car', max: 19, acc: 7.5, grip: 9, mass: 9, hp: 700, size: [1.6, 3.3, 2.5], colors: ['#4d5a3c'], tall: 1 },
  scoot:   { name: 'Bibi Scooter', kind: 'bike', max: 29, acc: 9, grip: 8.5, mass: 0.35, hp: 60, size: [0.36, 0.95, 1.1], price: 1200 },
  wasp:    { name: 'Tanager Wasp', kind: 'bike', max: 58, acc: 18, grip: 8.4, mass: 0.45, hp: 70, size: [0.38, 1.1, 1.05], price: 18000 },
  skimmer: { name: 'Skimmer', kind: 'boat', max: 34, acc: 9, grip: 1.6, mass: 1.6, hp: 170, size: [1.25, 3.4, 1.4], price: 30000 },
  heli:    { name: 'Dragonfly', kind: 'heli', max: 46, acc: 11, grip: 1, mass: 2, hp: 190, size: [1.2, 3.2, 2.7], price: 220000 },
};
const PAINTS = ['#b8322a', '#1f4e8c', '#e8e6df', '#2a2d31', '#7d868c', '#c99a2e', '#2f6b4f', '#7a3b63', '#5aa3b5', '#d86f3a', '#4a3a32', '#a9b84a'];
const TRAFFIC = ['pip', 'pip', 'merle', 'merle', 'merle', 'cab', 'cab', 'ox', 'mule', 'brawn', 'kestrel', 'scoot'];

const GUNS = { // rate in seconds between shots; auto-aim range in metres
  fist:    { name: 'Fists', melee: 1, dmg: 13, rate: 0.42, range: 1.7, icon: 'M7 11V6a2 2 0 0 1 4 0 2 2 0 0 1 4 0 2 2 0 0 1 3 1v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6v-2a1 1 0 0 1 2 0z' },
  bat:     { name: 'Ash Bat', what: 'a wooden bat', text: 'Hits much harder than your fists. Needs no ammo.', melee: 1, dmg: 30, rate: 0.55, range: 2.2, price: 150, icon: 'M3 19l2 2 4-4L21 6c1-2-1-4-3-3L7 15z' },
  pistol:  { name: 'Finch 9', what: 'a pistol', text: 'A good first gun. Works at most distances and the ammo is cheap.', dmg: 20, rate: 0.28, range: 55, mag: 14, spread: 0.012, price: 600, ammo: 50, pack: 42, icon: 'M2 7h18v5h-8l-1 3H8l-1 5H3l1-8H2z' },
  smg:     { name: 'Cricket', what: 'a machine pistol', text: 'Shoots very fast. Best close to your enemies.', dmg: 12, rate: 0.085, range: 48, mag: 32, spread: 0.035, price: 3200, ammo: 120, pack: 96, need: 5, icon: 'M2 8h16V6h2v2h2v3h-8v9h-3v-9H9l-2 5H3l1-5H2z' },
  shotgun: { name: 'Bramble', what: 'a shotgun', text: 'Knocks almost anyone over with one shot up close. Weak from far away.', dmg: 11, pellets: 8, rate: 0.8, range: 26, mag: 6, spread: 0.075, price: 2600, ammo: 90, pack: 24, need: 5, icon: 'M1 9h21v2H13v2H9l-6 4-1-3z' },
  rifle:   { name: 'Longstep', what: 'a rifle', text: 'Fast, strong and accurate, even from far away.', dmg: 27, rate: 0.13, range: 85, mag: 30, spread: 0.014, price: 8500, ammo: 200, pack: 90, need: 10, icon: 'M1 9h4l1-2h7l1 2h9v2h-8l-1 2h-2l1 6H9l-1-6H5l-3 3H1z' },
  rocket:  { name: 'Big Clem', what: 'a rocket launcher', text: 'Blows up cars and groups. One rocket at a time, so stand well back.', dmg: 160, rate: 1.4, range: 120, mag: 1, spread: 0.005, boom: 1, price: 22000, ammo: 900, pack: 3, need: 12, icon: 'M1 9h17l4-2v8l-4-2h-5l-1 6H9l-1-6H1z' },
};
const ARMS = Object.keys(GUNS);

const PLACES = [ // shops and other doors. side is the edge of the block the door is on
  { id: 'garage', type: 'garage', name: 'Vance Auto', b: [1, 7], side: 's', color: '#c4602c' },
  { id: 'spray2', type: 'garage', name: 'Fresh Coat', b: [7, 7], side: 'w', color: '#3f8f86' },
  { id: 'spray3', type: 'garage', name: 'Fresh Coat', b: [3, 2], side: 's', color: '#3f8f86' },
  { id: 'gun1', type: 'gun', name: 'The Tin Duck', b: [2, 5], side: 'w', color: '#7c8a3a' },
  { id: 'gun2', type: 'gun', name: 'The Tin Duck', b: [7, 5], side: 'e', color: '#7c8a3a' },
  { id: 'cloth1', type: 'cloth', name: 'Threadbare', b: [2, 4], side: 'n', color: '#9b4f7e' },
  { id: 'cloth2', type: 'cloth', name: 'Threadbare', b: [2, 9], side: 'n', color: '#9b4f7e' },
  { id: 'food1', type: 'food', name: "Nonna Bea's", b: [0, 8], side: 'e', color: '#c23b2e' },
  { id: 'food2', type: 'food', name: 'Griddle & Gull', b: [4, 9], side: 'n', color: '#e0a02e' },
  { id: 'food3', type: 'food', name: 'Griddle & Gull', b: [4, 1], side: 'w', color: '#e0a02e' },
  { id: 'food4', type: 'food', name: 'Griddle & Gull', b: [7, 4], side: 'n', color: '#e0a02e' },
  { id: 'cars', type: 'cars', name: 'Second Wind Motors', b: [3, 7], side: 'n', color: '#2f6fae' },
  { id: 'estate', type: 'estate', name: 'Keys & Company', b: [1, 4], side: 'e', color: '#4f7f58' },
  { id: 'home', type: 'home', name: 'The flat above the garage', b: [1, 7], side: 'w', color: '#e8b04a' },
];
const HOMES = [
  { id: 'loft', name: 'Harbour loft', b: [7, 8], side: 'n', price: 18000, text: 'A save point and a garage by the water.' },
  { id: 'suite', name: 'Strand suite', b: [1, 9], side: 'n', price: 45000, text: 'A save point with a sea view.' },
  { id: 'pent', name: 'Kingfisher penthouse', b: [3, 4], side: 'w', price: 160000, text: 'A save point downtown, with a helicopter pad on the roof.' },
];
const BUSINESSES = [
  { id: 'arcade', name: 'Boardwalk arcade', price: 12000, pay: 650 }, { id: 'laundry', name: 'Spin Cycle laundrette', price: 26000, pay: 1500 },
  { id: 'cabs', name: 'Copper Cab depot', price: 60000, pay: 3600 }, { id: 'brew', name: 'Old Harbour brewery', price: 130000, pay: 8200 },
];
const MEALS = [{ name: 'Fish bun', price: 8, hp: 25 }, { name: 'Dockside noodles', price: 18, hp: 60 }, { name: 'The Full Tide platter', price: 40, hp: 100 }];

const OUTFITS = { // colours: jacket, trousers, shoes, extra
  courier: { name: 'Courier jacket', price: 0, top: '#2f7f86', leg: '#2f3a4a', shoe: '#e6e0d2' },
  denim:   { name: 'Dock denim', price: 120, top: '#466a8f', leg: '#273244', shoe: '#5b3d29' },
  hoodie:  { name: 'Moss hoodie', price: 180, top: '#4d6b45', leg: '#3a3a3c', shoe: '#d8d8d8' },
  shirt:   { name: 'Strand shirt', price: 260, top: '#e58b6a', leg: '#d8c9a8', shoe: '#8a5b3a' },
  racer:   { name: 'Racing leathers', price: 900, top: '#23262b', leg: '#23262b', shoe: '#b8322a' },
  suit:    { name: 'Midnight suit', price: 2500, top: '#1d2433', leg: '#1d2433', shoe: '#14110f' },
  cream:   { name: 'Cream suit', price: 6000, top: '#e9dfc8', leg: '#e9dfc8', shoe: '#6b3f28' },
  gold:    { name: 'Gold jacket', price: 25000, top: '#d8a52f', leg: '#1a1a1c', shoe: '#d8a52f' },
};
const HATS = { none: { name: 'No hat', price: 0 }, cap: { name: 'Flat cap', price: 60, col: '#5a4a3a' }, beanie: { name: 'Dock beanie', price: 45, col: '#b8322a' }, brim: { name: 'Wide brim', price: 350, col: '#2a2522' } };
const HAIRS = { short: 'Short', bun: 'Bun', curls: 'Curls', long: 'Long', none: 'Shaved' };
const SKINS = ['#f1c9a5', '#d9a679', '#b97d50', '#8a5a38', '#5b3a26'], HAIRCOL = ['#1b1512', '#3b2618', '#7a4a24', '#b98a4a', '#8f8f92', '#a8402a', '#3f6f8f'];

const PARTS = [
  { id: 'engine', name: 'Engine', price: [1500, 4000, 9000], text: 'More speed and pull' },
  { id: 'tyres', name: 'Tyres', price: [900, 2400, 5200], text: 'More grip in corners' },
  { id: 'armour', name: 'Armour plates', price: [1800, 4500, 11000], text: 'Takes more damage' },
  { id: 'boost', name: 'Nitro', price: [3500], text: 'Press Boost while you drive' },
];

const RACES = [ // corners of the street grid, by road number
  { id: 'r1', name: 'Old Town Loop', at: [1, 6], pts: [[1, 6], [1, 4], [3, 4], [3, 7], [5, 7], [5, 9], [1, 9], [1, 6]], prize: 800, car: 'merle', skill: 0.72 },
  { id: 'r2', name: 'Two Bridges', at: [5, 3], pts: [[5, 3], [9, 3], [9, 5], [8, 5], [8, 7], [5, 7], [5, 3]], prize: 2000, car: 'brawn', skill: 0.8 },
  { id: 'r3', name: 'Downtown Sprint', at: [2, 2], pts: [[2, 2], [5, 2], [5, 5], [3, 5], [3, 8], [6, 8], [6, 10], [0, 10]], prize: 4500, car: 'kestrel', skill: 0.88 },
  { id: 'r4', name: 'The Copper Mile', at: [0, 9], pts: [[0, 9], [10, 9], [10, 1], [0, 1], [0, 9]], prize: 12000, car: 'zenith', skill: 0.93 },
];
const WANTED_CARS = ['pip', 'mule', 'brawn', 'ox', 'cab', 'kestrel', 'wasp', 'cruiser', 'zenith'];

const DISTRICTS = { D: 'Kingfisher Row', M: 'Midtown', H: 'Copper Hill', P: 'Gull Park', O: 'Old Town', I: 'The Ironworks', K: 'The Docks', S: 'The Strand', R: 'The Marl', C: 'Kingfisher Row', Q: 'Midtown', T: 'Kingfisher Row' };
const CITYMAP = [
  'HHHMMORIII',
  'HHPMMORIII',
  'HHPMDORIIK',
  'HMMDDDRIIK',
  'MMMDTDRMIK',
  'MCMDDDRMIK',
  'MMDPPDRMIK',
  'OOMMPMRMMK',
  'OOMQMMRMMK',
  'SSSSSSRSSS'];
const BRIDGES = [1, 3, 5, 7, 9];

const SIGNS = ['VANCE AUTO', 'FRESH COAT  |  PAINT AND REPAIR', 'THE TIN DUCK  |  GUNS', 'THREADBARE  |  CLOTHES', "NONNA BEA'S", 'GRIDDLE & GULL  |  FOOD', 'SECOND WIND MOTORS  |  CARS', 'KEYS & COMPANY  |  HOMES', 'POLICE', 'HOSPITAL', 'HALE HOLDINGS', 'SPIN CYCLE', 'ARCADE', 'HOTEL MARLIN', 'THE ANCHOVY', 'RECORDS', 'BOOKS', 'PHARMACY', 'FLOWERS', 'BAKERY', 'TIDE FM 98.1', 'OPEN LATE', 'HARDWARE', 'CINEMA', 'HOTEL CORAL', 'KARAOKE', 'TOMORROW, SOONER.  HALE HOLDINGS', 'DRINK FIZZWICK', 'VIREO  |  FEEL THE WIND', 'VISIT COPPERLINE', 'PAWN', 'BARBER'];
const SIGNCOL = ['#c4602c', '#1f8f84', '#56622a', '#8d3f70', '#b3271c', '#d1901a', '#1f5f9e', '#3f7048', '#123a78', '#b3202a', '#1a1c22', '#2a86a8', '#5a2a9a', '#c2406a', '#1f6f7a', '#2a2a30', '#6a4a2a', '#2f8f4a', '#a83a7a', '#b8762a', '#0f6a8f', '#c22a3a', '#8a5a1a', '#8f1f2a', '#e0705a', '#7a2a9a', '#15181f', '#d8482a', '#101418', '#0f7f8f', '#8a7a1a', '#1f3f6f'];
