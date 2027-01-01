'use strict';
// Everything that can be tuned: guardians, the Rime, heroes, maps, waves and the workshop.
// A guardian learns two shared lessons, then follows one of two crafts for three more.
// Damage kinds: sharp, blast, heat, sound, light, arc.

const TOWERS = {
  jug: { name: 'Jugsling', cost: 180, kind: 'shot', blurb: 'Spits hard clay pellets. Cheap and steady.',
    st: { range: 3.7, rate: 1.15, dmg: 8, pierce: 1, shots: 1, speed: 15, type: 'sharp' },
    base: [
      ['Second Handle', 120, 'Spits 35% faster', s => { s.rate *= 1.35; }],
      ['Fired Pellets', 180, 'Hits harder and goes through one more', s => { s.dmg += 5; s.pierce += 1; }] ],
    crafts: [
      { name: 'Spouts', up: [
        ['Three Spouts', 350, 'Three pellets at a time', s => { s.shots = 3; }],
        ['Overflow', 850, 'Five pellets, spat faster', s => { s.shots = 5; s.rate *= 1.25; s.dmg += 3; }],
        ['Bottomless Jug', 4200, 'Eight heavy pellets, without a pause', s => { s.shots = 8; s.dmg += 16; s.rate *= 1.5; }] ] },
      { name: 'Long Neck', up: [
        ['Long Neck', 320, 'Much longer reach and a heavier pellet', s => { s.range += 1.6; s.dmg += 14; s.speed = 21; }],
        ['Iron Slip', 950, 'Breaks ice shells and goes through five', s => { s.dmg += 34; s.crack = true; s.pierce += 3; }],
        ['The Old Ewer', 4800, 'Enormous shots that stun what they hit', s => { s.dmg += 170; s.pierce += 4; s.stun = 0.25; s.range += 0.8; }] ] } ] },
  bellows: { name: 'Bellows', cost: 250, kind: 'cone', blurb: 'Puffs hot air that burns and pushes the Rime back.',
    st: { range: 2.8, rate: 1.7, dmg: 8, arc: 0.62, cap: 10, push: 0.14, type: 'heat' },
    base: [
      ['Wide Nozzle', 160, 'A wider puff that catches more', s => { s.arc += 0.25; s.cap += 6; }],
      ['Hot Coals', 240, 'Hotter air, a little further', s => { s.dmg += 5; s.range += 0.3; }] ],
    crafts: [
      { name: 'Furnace', up: [
        ['Furnace Throat', 500, 'Sets the Rime alight', s => { s.burn = 10; }],
        ['White Heat', 1300, 'Fierce fire that wet Rime cannot shrug off', s => { s.dmg += 14; s.burn = 30; s.dry = true; }],
        ['Open Hearth', 5200, 'A roaring blast with a terrible burn', s => { s.dmg += 45; s.burn = 120; s.range += 0.8; s.cap += 20; }] ] },
      { name: 'Gale', up: [
        ['Deep Lungs', 450, 'Pushes much harder', s => { s.push = 0.38; s.dmg += 3; }],
        ['Cross Draught', 1200, 'Pushes harder still and slows', s => { s.push = 0.6; s.slow = 0.65; s.dmg += 8; }],
        ['Mountain Wind', 4600, 'Blows all around at once', s => { s.arc = 9; s.push = 0.9; s.dmg += 30; s.range += 1; s.cap += 30; }] ] } ] },
  wheel: { name: 'Shardwheel', cost: 320, kind: 'wheel', blurb: 'Spins broken pots around itself. Cuts everything close by.',
    st: { range: 1.95, rate: 4, dmg: 3, type: 'sharp' },
    base: [
      ['Heavy Wheel', 200, 'Cuts deeper', s => { s.dmg += 2; }],
      ['Long Shards', 280, 'Reaches further', s => { s.range += 0.4; }] ],
    crafts: [
      { name: 'Carousel', up: [
        ['Outer Ring', 520, 'A second ring, further out', s => { s.range += 0.6; s.dmg += 1; }],
        ['Twin Wheels', 1400, 'Cuts far deeper', s => { s.dmg += 7; }],
        ['Grand Carousel', 5400, 'A huge storm of shards', s => { s.range += 0.9; s.dmg += 24; }] ] },
      { name: 'Razor Glaze', up: [
        ['Razor Glaze', 480, 'Cuts straight through ice shells', s => { s.crack = true; s.dmg += 1; }],
        ['Scoring', 1300, 'Cut Rime takes 20% more harm from everyone', s => { s.brittle = 0.2; s.dmg += 4; }],
        ['Kiln-Black Edge', 5000, 'Cruel edges; cut Rime takes 40% more harm', s => { s.brittle = 0.4; s.dmg += 32; }] ] } ] },
  fire: { name: 'Firepot', cost: 420, kind: 'lob', blurb: 'Lobs burning pots that burst over a crowd.',
    st: { range: 4.6, rate: 0.55, dmg: 18, splash: 1.1, shots: 1, type: 'blast' },
    base: [
      ['Wider Lip', 240, 'A bigger burst', s => { s.splash += 0.3; }],
      ['Quick Hands', 340, 'Lobs 30% faster', s => { s.rate *= 1.3; }] ],
    crafts: [
      { name: 'Basketful', up: [
        ['Three in a Basket', 700, 'Lobs three pots', s => { s.shots = 3; }],
        ['Rolling Fire', 1800, 'Much stronger pots', s => { s.dmg += 24; }],
        ['Skyful of Pots', 6200, 'Six great pots at once', s => { s.shots = 6; s.dmg += 48; s.splash += 0.3; }] ] },
      { name: 'Tar Glaze', up: [
        ['Sticky Tar', 600, 'Leaves burning tar that slows', s => { s.patch = 3; s.patchDps = 9; s.patchSlow = 0.6; }],
        ['Long Burn', 1600, 'The tar burns hotter and twice as long', s => { s.patch = 6; s.patchDps = 26; }],
        ['Lake of Fire', 5800, 'Floods the road with fire', s => { s.patch = 8; s.patchDps = 95; s.splash += 0.8; s.patchSlow = 0.5; }] ] } ] },
  chime: { name: 'Chime Frame', cost: 360, kind: 'ring', blurb: 'Rings a note that shakes all the Rime around it.',
    st: { range: 2.8, rate: 0.8, dmg: 8, type: 'sound' },
    base: [
      ['Bronze Clapper', 200, 'A louder note', s => { s.dmg += 5; }],
      ['Tall Frame', 260, 'Carries further', s => { s.range += 0.5; }] ],
    crafts: [
      { name: 'Deep Toll', up: [
        ['Deep Toll', 600, 'Every third note stuns', s => { s.every = 3; s.stun = 0.55; s.dmg += 4; }],
        ['Great Bell', 1700, 'Stuns longer and hits harder', s => { s.stun = 0.95; s.dmg += 18; }],
        ['The Hour of Stone', 6000, 'Every second note stops the road', s => { s.every = 2; s.stun = 1.2; s.dmg += 62; }] ] },
      { name: 'Choir', up: [
        ['Working Song', 550, 'Guardians in reach work 12% faster', s => { s.sing = 0.12; }],
        ['Full Choir', 1500, '22% faster, and heard further', s => { s.sing = 0.22; s.range += 0.5; s.dmg += 6; }],
        ['Anthem', 5500, '38% faster, and they hit 15% harder', s => { s.sing = 0.38; s.singDmg = 0.15; s.range += 0.4; s.dmg += 20; }] ] } ] },
  lantern: { name: 'Lantern', cost: 380, kind: 'beam', blurb: 'Shows veiled Rime to everyone. Its beam grows hotter the longer it holds.',
    st: { range: 4.2, dps: 15, ramp: 3, beams: 1, light: true, type: 'light' },
    base: [
      ['Trimmed Wick', 180, 'Lights a wider circle', s => { s.range += 0.7; }],
      ['Double Flame', 320, 'A hotter beam', s => { s.dps += 13; }] ],
    crafts: [
      { name: 'Burning Glass', up: [
        ['Ground Lens', 700, 'The beam can grow five times hotter', s => { s.ramp = 5; s.dps += 4; }],
        ['Burning Glass', 2000, 'A searing beam', s => { s.dps += 48; }],
        ['Second Sun', 7000, 'Made for giants', s => { s.dps += 200; s.ramp = 8; }] ] },
      { name: 'Lighthouse', up: [
        ['Turning Light', 650, 'Two beams', s => { s.beams = 2; }],
        ['Harbour Light', 1700, 'Four beams and a longer reach', s => { s.beams = 4; s.dps += 14; s.range += 0.9; }],
        ["Pilgrims' Light", 6000, 'Eight strong beams', s => { s.beams = 8; s.dps += 70; }] ] } ] },
  stall: { name: 'Tea Stall', cost: 550, kind: 'stall', max: 5, blurb: 'Earns coins after every wave.',
    st: { range: 2.4, income: 75 },
    base: [
      ['Second Pot', 350, '+45 coins a wave', s => { s.income += 45; }],
      ['Striped Awning', 600, '+75 coins a wave', s => { s.income += 75; }] ],
    crafts: [
      { name: 'Trade', up: [
        ['Regulars', 1000, '+130 coins a wave', s => { s.income += 130; }],
        ['Night Market', 2400, '+340 coins a wave', s => { s.income += 340; }],
        ['Caravan Stop', 7000, '+1000 coins a wave', s => { s.income += 1000; }] ] },
      { name: 'Warm Room', up: [
        ['Warm Room', 600, 'Works as a hearth for guardians nearby', s => { s.warm = 0.2; }],
        ['Hot Soup', 1500, 'A warmer hearth; the kiln regains 1 heat a wave', s => { s.warm = 0.3; s.heal = 1; }],
        ['Inn of the Long Road', 5000, 'A great hearth; 3 heat a wave', s => { s.warm = 0.5; s.heal = 3; s.range = 3.4; }] ] } ] },
  door: { name: 'Doorstop', cost: 300, kind: 'block', road: true, blurb: 'Stands on the road and holds the Rime back with its fists. Rebuilds itself when broken.',
    st: { range: 1.25, rate: 0.9, dmg: 16, hp: 70, hold: 5, rebuild: 9, type: 'blast' },
    base: [
      ['Thick Clay', 180, 'Takes twice the knocks', s => { s.hp += 60; }],
      ['Heavy Hands', 260, 'Hits harder', s => { s.dmg += 10; }] ],
    crafts: [
      { name: 'Rampart', up: [
        ['Buttress', 550, 'Far tougher; holds nine', s => { s.hp += 200; s.hold += 4; }],
        ['Gatehouse', 1600, 'Holds fifteen and rebuilds sooner', s => { s.hp += 700; s.hold += 6; s.rebuild = 6; }],
        ["The Mountain's Foot", 6000, 'Holds thirty, and even slows a boss', s => { s.hp += 4200; s.hold = 30; s.boss = 0.45; s.dmg += 40; }] ] },
      { name: 'Fists', up: [
        ['Hobnails', 600, 'Stronger, quicker blows', s => { s.dmg += 26; s.rate *= 1.3; }],
        ['Quarry Fists', 1700, 'Blows that shake the road', s => { s.dmg += 75; s.range += 0.5; s.hp += 120; }],
        ['Landslide', 6200, 'Crushing blows that stun', s => { s.dmg += 340; s.stun = 0.4; s.hp += 500; }] ] } ] },
  vane: { name: 'Stormvane', cost: 460, kind: 'arc', blurb: 'Calls lightning that jumps along the line. Wet Rime hates it.',
    st: { range: 4, rate: 0.75, dmg: 19, chain: 3, type: 'arc' },
    base: [
      ['Copper Tail', 260, 'Jumps to two more', s => { s.chain += 2; }],
      ['Tall Mast', 300, 'Reaches further', s => { s.range += 0.8; }] ],
    crafts: [
      { name: 'Forked Sky', up: [
        ['Forked Sky', 700, 'Jumps to four more', s => { s.chain += 4; s.dmg += 3; }],
        ['Sheet Lightning', 1900, 'Stronger and faster', s => { s.dmg += 25; s.rate *= 1.3; }],
        ['Hundred Fingers', 6500, 'Lights up the whole road', s => { s.chain += 14; s.dmg += 55; s.rate *= 1.2; }] ] },
      { name: 'Thunderhead', up: [
        ['Stored Charge', 750, 'Slower, far stronger bolts', s => { s.dmg += 62; s.rate *= 0.8; }],
        ['Thunderhead', 2000, 'Huge bolts that stun', s => { s.dmg += 180; s.stun = 0.4; }],
        ["The Sky's Hammer", 7000, 'One strike, one crater', s => { s.dmg += 900; s.splash = 1.6; }] ] } ] },
  rook: { name: 'Rookery', cost: 520, kind: 'rook', blurb: 'Clay rooks that fly out and swoop on the Rime from far away.',
    st: { range: 6.5, dmg: 15, birds: 2, type: 'sharp' },
    base: [
      ['Third Nest', 300, 'One more rook', s => { s.birds += 1; }],
      ['Flint Beaks', 360, 'Sharper beaks', s => { s.dmg += 14; }] ],
    crafts: [
      { name: 'Full Roost', up: [
        ['Full Roost', 750, 'Two more rooks', s => { s.birds += 2; }],
        ['Black Cloud', 2000, 'Four more, all stronger', s => { s.birds += 4; s.dmg += 16; }],
        ['Every Rook in the Valley', 6800, 'Sixteen fierce rooks', s => { s.birds = 16; s.dmg += 62; }] ] },
      { name: 'Magpies', up: [
        ['Shiny Things', 700, 'Each finishing peck brings back 2 coins', s => { s.steal = 2; s.dmg += 8; }],
        ['Weak Spots', 1900, 'Finds the cracks in any shell', s => { s.crack = true; s.dmg += 62; }],
        ['Thieves of Winter', 6400, 'Terrible beaks; 5 coins a finish', s => { s.dmg += 300; s.steal = 5; }] ] } ] },
};
const TOWER_IDS = Object.keys(TOWERS);

// inside: what climbs out when it cracks. bite: heat lost if it reaches the kiln. mass: how hard it is to push.
const RIME = {
  nib: { name: 'Nib', hp: 8, sp: 1.35, pay: 3, bite: 1, mass: 1, size: 0.3, note: 'A frost mite. There is never just one.' },
  skit: { name: 'Skitter', hp: 9, sp: 2.6, pay: 3, bite: 1, mass: 0.8, size: 0.3, note: 'All legs. Very fast.' },
  crust: { name: 'Crust', hp: 22, sp: 1.3, pay: 4, bite: 2, mass: 1.5, size: 0.38, inside: ['nib'], note: 'A snowball with a Nib inside.' },
  tusk: { name: 'Tuskling', hp: 52, sp: 1.25, pay: 6, bite: 4, mass: 2.5, size: 0.45, inside: ['nib', 'nib'], note: 'Packed snow and bad manners. Two Nibs inside.' },
  slush: { name: 'Slush', hp: 75, sp: 1.05, pay: 7, bite: 4, mass: 2.5, size: 0.45, wet: true, note: 'Wet. Heat barely hurts it; lightning hurts it more.' },
  glaze: { name: 'Glazeback', hp: 95, sp: 0.95, pay: 9, bite: 6, mass: 4, size: 0.52, shell: true, inside: ['tusk'], note: 'An ice shell turns sharp things aside. A Tuskling hides inside.' },
  veil: { name: 'Veil', hp: 42, sp: 1.55, pay: 8, bite: 4, mass: 1, size: 0.4, veiled: true, fly: true, note: 'A snow moth nobody can see outside lantern light. Flies past Doorstops.' },
  drift: { name: 'Snowdrift', hp: 170, sp: 0.95, pay: 10, bite: 9, mass: 5, size: 0.6, inside: ['crust', 'crust', 'crust', 'crust'], note: 'Falls apart into four Crusts.' },
  howl: { name: 'Howler', hp: 170, sp: 1.5, pay: 12, bite: 8, mass: 3, size: 0.5, haste: 1.35, note: 'Its howl makes the Rime around it run.' },
  mend: { name: 'Icewright', hp: 210, sp: 1.05, pay: 14, bite: 8, mass: 3, size: 0.5, mend: 0.06, note: 'Freezes cracks shut. Repairs the Rime near it.' },
  hulk: { name: 'Hulk', hp: 820, sp: 0.75, pay: 30, bite: 25, mass: 12, size: 0.85, inside: ['glaze', 'glaze', 'drift'], note: 'A walking ice wall, full of trouble.' },
  moraine: { name: 'Moraine', boss: true, hp: 6500, sp: 0.5, pay: 250, bite: 200, mass: 80, size: 1.5, note: 'A piece of glacier that got up. Drops Snowdrifts as it breaks.' },
  whiteout: { name: 'Whiteout', boss: true, fly: true, hp: 15000, sp: 0.58, pay: 400, bite: 300, mass: 60, size: 1.5, note: 'The mother of moths. Her wings hide everything around her.' },
  winter: { name: 'The Long Winter', boss: true, hp: 42000, sp: 0.5, pay: 800, bite: 999, mass: 120, size: 1.7, note: 'It freezes guardians where they stand, except beside a hearth.' },
};

// Waves 1 to 40 by hand: 'kind count gap @start'. Later waves come from waveFor().
const WAVES = `nib 10 .9|nib 17 .6|nib 8 .7,skit 6 .6 @5|nib 28 .4|crust 9 .9|skit 15 .5,crust 5 .9 @4|tusk 4 1.6,nib 14 .4 @3|crust 20 .6|skit 22 .35,tusk 5 1.4 @3|tusk 10 .9,crust 10 .6 @4
glaze 3 2.2,nib 22 .3 @2|veil 6 1.2,crust 12 .6 @2|slush 6 1.3,skit 24 .3 @4|glaze 6 1.5,tusk 7 .9 @4|drift 3 2.4,crust 14 .5 @3|howl 3 2.5,tusk 14 .7|veil 12 .8,glaze 5 1.6 @3|drift 6 1.7,skit 28 .3 @5|howl 4 2,glaze 8 1.1,slush 8 1 @5|moraine 1 1,crust 18 .7 @4
mend 2 4,glaze 10 1.1|veil 20 .5,howl 4 2 @2|skit 70 .16|drift 11 1.1,mend 3 3 @2|hulk 1 1,tusk 24 .45 @3|glaze 18 .7,howl 5 2|veil 22 .5,drift 9 1.1 @3|hulk 3 3.5,slush 14 .7 @2|mend 5 2,glaze 17 .7,skit 44 .2 @6|whiteout 1 1,veil 14 .9 @3,hulk 1 1 @8
hulk 4 2.6,howl 6 1.8 @1|drift 22 .7,slush 16 .6 @5|glaze 32 .45,mend 6 2|veil 38 .32,hulk 3 3 @4|hulk 7 2.1|tusk 70 .2,howl 10 1.2|drift 26 .5,glaze 20 .6 @4|hulk 9 1.7,mend 6 2 @2|veil 34 .35,hulk 6 2 @3,glaze 22 .5 @8|winter 1 1,hulk 4 4 @6,drift 12 1.2 @4`.replace(/\n/g, '|').split('|').map(w => w.split(',').map(g => { const a = g.trim().split(' '); return { k: a[0], n: +a[1], gap: +a[2], at: a[3] ? +a[3].slice(1) : 0 }; }));
function waveFor(w) {
  if (w <= 40) return WAVES[w - 1];
  const x = w - 40, n = (a, b) => Math.round(a + x * b), g = (k, c, gap, at = 0) => ({ k, n: Math.min(c, 120), gap, at }), out = [
    () => [g('hulk', n(8, 0.5), 1.5), g('howl', n(8, 0.4), 1.2, 1)], () => [g('drift', n(30, 1.5), 0.4), g('mend', n(6, 0.3), 1.6, 1)], () => [g('veil', n(40, 2), 0.28), g('hulk', n(5, 0.4), 2, 3)],
    () => [g('glaze', n(40, 2), 0.32), g('slush', n(30, 1.5), 0.4, 3)], () => [g('tusk', n(80, 3), 0.15), g('howl', n(12, 0.5), 1), g('hulk', n(6, 0.4), 1.8, 4)],
    () => [g('skit', n(110, 2), 0.1), g('hulk', n(8, 0.5), 1.5, 3)], () => [g('hulk', n(12, 0.6), 1.1), g('mend', n(8, 0.4), 1.4, 2)], () => [g('drift', n(30, 1.5), 0.4), g('veil', n(36, 2), 0.3, 4)], () => [g('glaze', n(30, 2), 0.4), g('hulk', n(9, 0.6), 1.4, 2), g('howl', n(8, 0.4), 1.4, 3)],
    () => x % 30 === 10 ? [g('moraine', 2, 8), g('hulk', n(6, 0.4), 2, 4), g('whiteout', 1, 1, 12)] : x % 30 === 20 ? [g('winter', 1, 1), g('whiteout', 1, 1, 8), g('moraine', 2, 8, 4), g('hulk', n(6, 0.3), 2, 6)] : [g('winter', 1 + Math.floor(x / 30), 10), g('hulk', n(8, 0.3), 1.6, 5)] ];
  return out[(x - 1) % 10]();
}

const DIFFS = [
  { id: 'mild', name: 'Mild', waves: 30, heat: 150, coins: 700, cost: 0.88, hp: 0.85, sp: 0.92, ember: 1, note: '30 waves. Cheap guardians and a slow Rime.' },
  { id: 'brisk', name: 'Brisk', waves: 40, heat: 100, coins: 650, cost: 1, hp: 1, sp: 1, ember: 1.6, note: '40 waves. The way it was meant.' },
  { id: 'bitter', name: 'Bitter', waves: 50, heat: 60, coins: 650, cost: 1.08, hp: 1.15, sp: 1.07, ember: 2.4, note: '50 waves. Everything costs more and moves faster.' },
  { id: 'deep', name: 'Deep Winter', waves: 60, heat: 1, coins: 650, cost: 1.15, hp: 1.25, sp: 1.12, ember: 3.6, note: '60 waves. One slip and the kiln goes out.' },
];

const HEROES = {
  odla: { name: 'Odla', job: 'Kilnmaster', price: 0, color: '#d9622b', blurb: 'Throws live coals and keeps everyone working.',
    st: { range: 3.6, rate: 1, dmg: 14, splash: 0.7, shots: 1, type: 'heat' }, kind: 'lob',
    skills: [{ name: 'Stoke', cd: 45, note: 'All guardians work 60% faster for 8 seconds' }, { name: 'Open the Kiln', cd: 80, note: 'Fire runs up the whole road' }] },
  bram: { name: 'Bram', job: 'Bellringer', price: 80, color: '#3f6ea8', blurb: 'Stands close to the road and swings a bell on a pole.',
    st: { range: 2, rate: 0.95, dmg: 20, type: 'sound' }, kind: 'ring',
    skills: [{ name: 'Great Toll', cd: 40, note: 'Stuns the whole road for 3 seconds' }, { name: 'Ground Strike', cd: 60, note: 'A crushing blow around Bram' }] },
  ysol: { name: 'Ysol', job: 'Glassblower', price: 160, color: '#2fa39a', blurb: 'Focuses light through glass. Sees veiled Rime.',
    st: { range: 4.4, dps: 22, ramp: 3, beams: 1, light: true, type: 'light' }, kind: 'beam',
    skills: [{ name: 'Flare', cd: 45, note: 'Lights the whole map for 10 seconds and hurts all Rime' }, { name: 'Glass Rain', cd: 75, note: 'Hot glass falls on the strongest Rime' }] },
  pim: { name: 'Pim', job: 'Runner', price: 240, color: '#e0a526', blurb: 'Quick on their feet. Finds coins nobody else does.',
    st: { range: 3.9, rate: 2.6, dmg: 7, pierce: 1, shots: 1, speed: 17, type: 'sharp', steal: 1 }, kind: 'shot',
    skills: [{ name: 'Pass the Hat', cd: 70, note: 'Coins at once, more at each level' }, { name: 'Decoy Parade', cd: 65, note: 'The Rime turns around for 4 seconds' }] },
};
const HERO_MAX = 12, heroNeed = lv => Math.round(260 * Math.pow(lv, 1.95));

// The board is 26 by 13. Roads are drawn through these points; the kiln stands at the end.
const MAPS = [
  { id: 'row', name: "Potters' Row", stars: 1, need: 0, theme: 0, paths: [[[-14, -4], [-8, -4.2], [-5.5, -1.5], [-8.5, 1.5], [-7, 4.5], [-1.5, 4.4], [-0.5, 0.5], [1.5, -3.8], [6, -4.4], [7.6, -1], [5.5, 2.2], [7.6, 4.6], [10.8, 3.6], [11, 0.6]]], hearths: [[-3.1, 1.6], [3.6, 0.2]], ponds: [[-11, 1, 1.3]], houses: [[-11.3, -1.9, 0.3], [-2.2, -4.7, 0], [2.4, 4.9, 2.4]] },
  { id: 'reed', name: 'Reed Terraces', stars: 1, need: 1, theme: 1, paths: [[[-14, 4.6], [-6, 4.9], [4, 4.5], [9.6, 4.2], [9.8, 1], [5, 0.3], [-5, 1], [-10, -0.6], [-9, -4], [-3, -4.4], [4, -3.4], [10.4, -3.8]]], hearths: [[0, -1.7], [-2, 2.8]], ponds: [[6.6, 2.4, 0.9], [-11.6, 2, 1.1], [3.4, -1.6, 0.9]], houses: [[11.7, -0.8, 1.2], [-6, -2, 0.5]] },
  { id: 'fords', name: 'Two Fords', stars: 2, need: 2, theme: 2, paths: [[[-14, -4.5], [-8, -4.6], [-4, -2.6], [-0.8, 0], [2, -3.6], [6, -4.4], [7.4, -0.8], [4.6, 2.4], [7.2, 4.8], [10.8, 3.4], [11, 0.4]], [[-14, 4.6], [-8, 4.5], [-4, 2.6], [-0.8, 0], [2, -3.6], [6, -4.4], [7.4, -0.8], [4.6, 2.4], [7.2, 4.8], [10.8, 3.4], [11, 0.4]]], hearths: [[-5, 0], [3.6, -0.8]], ponds: [[-9.5, 0, 1.6], [1, 4.3, 1.3]], houses: [[-1.2, -4.9, 0.2], [10.6, -4, 2]] },
  { id: 'hollow', name: 'Bell Hollow', stars: 2, need: 3, theme: 3, paths: [[[-14, 0], [-10.8, -3.8], [-3, -5], [6, -4.9], [10.9, -1], [9, 3.8], [1, 5], [-6, 4.2], [-8.2, 0.6], [-5, -2.2], [2, -2.3], [6, 0], [3.4, 2.1], [-1, 1.5]]], hearths: [[7.9, -2.4], [-4.3, 0.6]], ponds: [[11.6, 5, 1]], houses: [[-11.6, 4.2, 0.6], [11.6, -5, 2.5]] },
  { id: 'flues', name: 'Crossed Flues', stars: 3, need: 4, theme: 4, paths: [[[-14, -3.4], [-7.5, -4.3], [-3.4, 0], [0.5, 4.3], [4.2, 2.8], [6.2, -2.6], [10, -3.9], [11.2, -0.4]], [[-14, 3.9], [-7.8, 3.8], [-3.4, 0], [0.6, -4.3], [4.4, -3], [5.6, 1.8], [8.4, 4.3], [11, 3], [11.2, -0.4]]], hearths: [[1.4, 0]], ponds: [[-9.4, -0.2, 1.5]], houses: [[-3.2, -4.7, 0.1], [-4, 4.9, 2.9], [8.5, 0.4, 1]] },
  { id: 'tongue', name: "The Glacier's Tongue", stars: 3, need: 5, theme: 5, paths: [[[-14, -1], [-8.4, -1.8], [-4.4, 2.4], [0.8, 2.9], [4, -1.8], [8, -2.8], [11, 0]]], hearths: [[-1.6, 0], [6, 1.2]], ponds: [[-9.5, 3.8, 1.5], [0.4, -4.6, 1.2]], houses: [[-5, -4.4, 0.4], [9.6, 4, 2]] },
];

const PERKS = {
  purse: { name: 'Deep Pockets', max: 3, cost: [20, 45, 90], note: '+60 starting coins', },
  walls: { name: 'Banked Coals', max: 3, cost: [15, 35, 70], note: '+10 kiln heat (not in Deep Winter)' },
  hands: { name: 'Practised Hands', max: 3, cost: [40, 90, 160], note: 'Guardians work 3% faster' },
  tips: { name: 'Tip Jar', max: 3, cost: [25, 55, 110], note: '+12% coins after a wave' },
  trade: { name: 'Fair Trade', max: 2, cost: [30, 70], note: 'Sell guardians for 7% more' },
  warm: { name: 'Warm Stones', max: 2, cost: [35, 80], note: 'Hearths reach 12% further' },
  master: { name: 'Old Friends', max: 2, cost: [40, 100], note: 'Your hero starts one level higher' },
};
if (typeof module !== 'undefined') module.exports = { TOWERS, TOWER_IDS, RIME, waveFor, DIFFS, HEROES, HERO_MAX, heroNeed, MAPS, PERKS };
