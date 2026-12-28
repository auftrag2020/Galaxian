'use strict';
// Fighters, arenas and modes. Distances are in tiles, times in seconds.
const FIGHTERS = [
  { id: 'tansy', name: 'Tansy', job: 'Kite maker', cost: 0, hp: 3900, speed: 4.5, reload: 1.35, need: 3600,
    atk: { kind: 'kite', name: 'Swallowtail', range: 6.6, speed: 13, dmg: 640, text: 'Throws a kite that flies out and comes back. It hits on both trips.' },
    sup: { kind: 'leap', name: 'Updraft', range: 7, r: 2.4, dmg: 900, text: 'Rides a gust over any wall and lands hard, throwing rivals back.' },
    stats: [3, 3, 4, 3], colors: ['#ff8a2b', '#ffe08a', '#2a7f86'], alts: [['Plum breeze', '#8f5bd6', '#f6c6ff', '#e8484f'], ['Rice paper', '#f3ead2', '#d9553c', '#33415e']] },
  { id: 'brask', name: 'Brask', job: 'Bell founder', cost: 0, hp: 5400, speed: 4.1, reload: 1.7, need: 5200,
    atk: { kind: 'wave', name: 'Ring out', range: 3.3, angle: 0.72, dmg: 940, text: 'Swings a bell. The sound hits everyone in a short, wide arc.' },
    sup: { kind: 'toll', name: 'Midnight toll', range: 0, r: 3.9, dmg: 480, stun: 1.1, text: 'One huge ring stuns every rival close to him.' },
    stats: [5, 4, 1, 2], colors: ['#c98b3c', '#ffd27a', '#5a2f2a'], alts: [['Old jade', '#4fae8b', '#d3ffe0', '#30364f'], ['Iron night', '#69728f', '#cfe0ff', '#c4413a']] },
  { id: 'wick', name: 'Wick', job: 'Firework keeper', cost: 150, hp: 3600, speed: 4.4, reload: 1.45, need: 4200,
    atk: { kind: 'rocket', name: 'Skyrocket', range: 9.4, speed: 15.5, dmg: 1380, spark: 320, text: 'Fires one long rocket that bursts into sparks where it ends.' },
    sup: { kind: 'finale', name: 'Grand finale', range: 10.5, r: 1.25, dmg: 850, text: 'A line of blasts marches across the arena and knocks down stalls.' },
    stats: [2, 5, 5, 3], colors: ['#e53f3c', '#ffd25e', '#38305e'], alts: [['Blue fuse', '#3b7be0', '#c6f0ff', '#f0f0ff'], ['Powder green', '#6fae3e', '#f3ffb0', '#5b3a2a']] },
  { id: 'nettle', name: 'Nettle', job: 'Tea brewer', cost: 200, hp: 4000, speed: 4.4, reload: 1.5, need: 4200,
    atk: { kind: 'steam', name: 'Hot steam', range: 5.4, speed: 10, dmg: 225, heal: 175, text: 'Puffs a jet of steam that hurts rivals and heals friends.' },
    sup: { kind: 'boil', name: 'Boil over', range: 0, r: 4.8, dmg: 620, heal: 1800, text: 'Heals the crew nearby and makes them faster. Rivals get scalded.' },
    stats: [3, 3, 3, 3], colors: ['#58b368', '#f2ffc2', '#7a4a2b'], alts: [['Hibiscus', '#e0527f', '#ffd9e2', '#4b6b3b'], ['Milk oolong', '#c9a37a', '#fff0d2', '#3f6d7a']] },
  { id: 'rolla', name: 'Rolla', job: 'Parade drummer', cost: 350, hp: 4300, speed: 4.4, reload: 1.4, need: 4300,
    atk: { kind: 'drum', name: 'Drumroll', range: 10.5, speed: 12.5, dmg: 1000, text: 'Rolls a drum that bounces off walls and hits harder after each bounce.' },
    sup: { kind: 'roll', name: 'Runaway drum', range: 11, dmg: 1050, text: 'Rides a giant drum straight ahead, over water and through stalls.' },
    stats: [3, 4, 4, 3], colors: ['#ff6fa3', '#fff0b8', '#3a4fb0'], alts: [['Tangerine', '#ff9a3c', '#fff3cf', '#7a2f6b'], ['Sea parade', '#36b7c4', '#e4fff4', '#e85c41']] },
  { id: 'inko', name: 'Inko', job: 'Sign painter', cost: 500, hp: 3300, speed: 4.35, reload: 1.5, need: 3900,
    atk: { kind: 'pot', name: 'Ink pot', range: 7.2, speed: 0.72, r: 1.5, dmg: 820, dps: 280, text: 'Lobs ink over walls. The puddle slows and stings.' },
    sup: { kind: 'rain', name: 'Black rain', range: 8, r: 2.9, dps: 520, text: 'A cloud of ink pours down on one spot for five seconds.' },
    stats: [2, 4, 4, 2], colors: ['#5661d8', '#bfe4ff', '#211c3f'], alts: [['Red seal', '#c8353a', '#ffe1d0', '#2b1c20'], ['Moss script', '#3f8f7a', '#dfffd0', '#1c2f33']] },
  { id: 'tumble', name: 'Tumble', job: 'Mask dancer', cost: 700, hp: 3800, speed: 5.0, reload: 1.15, need: 4400,
    atk: { kind: 'dash', name: 'Fan step', range: 2.5, r: 1.55, dmg: 900, text: 'Dashes forward and slashes all around with two fans.' },
    sup: { kind: 'swap', name: 'Mask swap', range: 8, r: 2, dmg: 1250, text: 'Throws a mask, appears where it lands and slashes. Refills all three attacks.' },
    stats: [3, 4, 1, 5], colors: ['#f4f1ea', '#ffc9d6', '#c4303f'], alts: [['Midnight cat', '#3a3658', '#ffd76a', '#8fe3d0'], ['Gold leaf', '#f0b93a', '#fff5c9', '#23614f']] },
  { id: 'udo', name: 'Udo', job: 'Noodle machine', cost: 900, hp: 5000, speed: 4.25, reload: 1.45, need: 4400,
    atk: { kind: 'whip', name: 'Long noodle', range: 6.2, dmg: 880, pull: 1.2, text: 'Whips a noodle through everyone in a line and drags them closer.' },
    sup: { kind: 'cart', name: 'Bun cart', range: 3, hp: 3000, dmg: 430, text: 'Parks a cart that throws hot buns at the nearest rival.' },
    stats: [4, 3, 3, 2], colors: ['#8fa3b5', '#fff0a8', '#d8472f'], alts: [['Copper pot', '#cf7f4a', '#fff2c4', '#2f6b5a'], ['Night shift', '#3d4a6b', '#a8f5ff', '#f2b134']] },
];
const FBY = Object.fromEntries(FIGHTERS.map(f => [f.id, f]));

const MODES = {
  run: { name: 'Lantern Run', size: 3, time: 150, goal: 3, text: 'Grab the great lantern and carry it to your shrine. First crew to three wins.', hint: 'Carry the lantern to your shrine' },
  feast: { name: 'Moving Feast', size: 3, time: 150, goal: 100, text: 'Stay beside the rolling food cart. The crew with more friends there fills its bowl.', hint: 'Stay beside the food cart' },
  last: { name: 'Last Light', size: 1, time: 150, goal: 1, text: 'Eight fighters, one life. Break spice crates and stay out of the dark.', hint: 'Be the last one shining' },
};

// Each row is the left half and the middle column. The right half is the same map turned half a circle.
// # wall, x stall (some supers break it), w water, g reeds, 1 crew start, L shrine, b spice crate, s solo start
const MAPS = [
  { id: 'canal', name: 'Canal Row', mode: 'run', theme: 0, rows: ['....gggg....xx...', '....ggg.....x....', '..#.........ggg..', '..#...xx....ggg.w', '......x...#.....w', '.1........##....w', '....gg...........', '....gg....xx.....', '..#.....w......g.', '.L1.....w..#.....', '..#.....w......g.', '....gg....xx.....', '....gg...........', '.1........##....w', '......x...#.....w', '..#...xx....ggg.w', '..#.........ggg..', '....ggg.....x....', '....gggg....xx...'] },
  { id: 'bridge', name: 'Drum Bridge', mode: 'run', theme: 1, rows: ['gg....x.....#....', 'gg....x.....#....', '......x..gg......', '..1......gg...x..', '....##........x..', '....#...wwwww....', '........wwwww...#', '..xx..........gg#', '.......g......gg.', '.L1....g...##....', '.......g......gg.', '..xx.............', '........w...#....', '....#...w...#....', '....##..w.......x', '..1.......gg..xx.', '......x...gg.....', 'gg....x.....w....', 'gg....x.....w....'] },
  { id: 'loop', name: 'Noodle Loop', mode: 'feast', theme: 2, path: [[16, 5], [22, 5], [22, 13], [10, 13], [10, 5]], loop: true, rows: ['....gg......xx...', '....gg......x....', '..x..............', '.1x.......##..gg.', '..............gg.', '.................', '....xx......#....', '..#.x.......#..w.', '..#....gg......ww', '.1.....gg......ww', '..#....gg......ww', '..#.x.......#..w.', '....xx......#....', '.................', '..............gg.', '.1x.......##..gg.', '..x..............', '....gg......x....', '....gg......xx...'] },
  { id: 'steps', name: 'Lotus Steps', mode: 'feast', theme: 0, path: [[16, 9], [16, 14], [24, 14], [16, 14], [16, 4], [8, 4], [16, 4]], loop: true, rows: ['..x......gg......', '..x......gg......', '......x.......x..', '.1....x..........', '.................', '....gg...........', '..#.gg..##...x...', '..#.....#....x...', '........w..gg....', '.1......w..gg....', '........w........', '..##........#....', '......gg....#....', '......gg.xx......', '..x..............', '.1x.........gg...', '......#.....gg...', '...x..#..x.......', '...xx....xx......'] },
  { id: 'basin', name: 'Blackout Basin', mode: 'last', theme: 1, rows: ['gggg.....x......s', 'gggg.....x...gg..', '.s...........gg..', '....##..b........', '....#........x...', '........gg...x..b', '..x.....gg.......', '..x.b........##..', '......ww.........', '......ww..xx.....', 'gg........x...gg.', 'gg...#........gg.', '.....#..b........', 's....#.......x..b', '.....#..b........', 'gg...#........gg.', 'gg........x...gg.', '......ww..xx.....', '......ww.........', '..x.b........##..', '..x.....gg.......', '........gg...x..b', '....#........x...', '....##..b........', '.s...........gg..', 'gggg.....x...gg..', 'gggg.....x.......'] },
  { id: 'maze', name: 'Paper Maze', mode: 'last', theme: 2, rows: ['....x....gg.....s', '....x....gg....x.', '.s.....#.......x.', '.......#..b......', 'xx..gg........##.', '....gg..xx.......', '........x....gg..', '..b...w......gg..', '......w...#......', '..##..w...#..b...', '..............x..', 'gg.....gg.....x..', 'gg.....gg........', 's...#......w....b', '....#..b...w.....', '..........xx.....', '..gg...........g.', '..gg..##.....b...', '.......#..gg.....', 'x.........gg..#..', 'x..b..........#..', '......xx..w......', '..gg..x...w..x...', '..gg.........x...', '.s......b........', '....#.......gg...', '....#.......gg...'] },
];
const MBY = Object.fromEntries(MAPS.map(m => [m.id, m]));
function readMap(def) {
  const H = def.rows.length, half = def.rows[0].length, W = half * 2 - 1, t = [], starts = [[], []], solo = [], shrines = [null, null], boxes = [];
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    const own = x < half - 1 || (x === half - 1 && z <= (H - 1) / 2), c = own ? def.rows[z][x] : def.rows[H - 1 - z][W - 1 - x], side = own ? 0 : 1; let k = c;
    if (c === '1') { starts[side].push([x, z]); k = '.'; } else if (c === 'L') { shrines[side] = [x, z]; k = '.'; } else if (c === 's') { solo.push([x, z]); k = '.'; } else if (c === 'b') boxes.push([x, z]);
    t.push(k);
  }
  return { W, H, t, starts, solo, shrines, boxes, path: def.path, theme: def.theme };
}
const LEVEL_COST = [40, 70, 110, 160, 220, 300, 400, 520, 660], MAX_LEVEL = 10, OUTFIT_COST = [200, 400];
const TASKS = [
  { id: 'win', text: 'Win {n} matches', n: 2, pay: 90 }, { id: 'ko', text: 'Knock out {n} rivals', n: 10, pay: 80 }, { id: 'dmg', text: 'Deal {n} damage', n: 40000, pay: 80 },
  { id: 'sup', text: 'Use your super {n} times', n: 8, pay: 60 }, { id: 'score', text: 'Bring home {n} lanterns', n: 3, pay: 90 }, { id: 'box', text: 'Break {n} spice crates', n: 6, pay: 70 },
  { id: 'play', text: 'Play {n} matches', n: 4, pay: 70 }, { id: 'others', text: 'Play {n} matches as someone new', n: 2, pay: 80 },
];
const RIVAL_NAMES = ['Soot', 'Pepper Jo', 'Mr. Mothwing', 'Dovetail', 'Biscuit', 'Lamplight', 'Oolong', 'Tin Whistle', 'Gutter', 'Radish', 'Moonpie', 'Captain Peel', 'Sesame', 'Low Tide', 'Thimble', 'Vinegar', 'Fogbell', 'Plumstone', 'Crumbs', 'Snuffer'];
if (typeof module !== 'undefined') module.exports = { FIGHTERS, FBY, MODES, MAPS, MBY, readMap, RIVAL_NAMES };
