'use strict';
// The aliens and the ship from Nebula Swarm, exactly as they were drawn there, turned into blocks.

const SPRITES = {
  drone: [[
    '...b....b...',
    '....b..b....',
    '...cccccc...',
    '..ccwccwcc..',
    '.cccccccccc.',
    '.c.cccccc.c.',
    '.c.c....c.c.',
    '....c..c....'
  ], [
    '...b....b...',
    '....b..b....',
    '...cccccc...',
    '..ccwccwcc..',
    '.cccccccccc.',
    'c..cccccc..c',
    'c..c....c..c',
    '...c....c...'
  ]],
  striker: [[
    '.....pp.....',
    '....pwwp....',
    '.p..pppp..p.',
    '.pp.pkkp.pp.',
    '.pppppppppp.',
    '..pppppppp..',
    '...p.pp.p...',
    '..p......p..'
  ], [
    '.....pp.....',
    '.p..pwwp..p.',
    '.pp.pppp.pp.',
    '.ppppkkpppp.',
    '..pppppppp..',
    '....pppp....',
    '...p.pp.p...',
    '...p....p...'
  ]],
  warden: [[
    '....rrrr....',
    '...rwrrwr...',
    '..rrrrrrrr..',
    'r.rroooorr.r',
    'rrrrrrrrrrrr',
    'r..rr..rr..r',
    '...r....r...',
    '..r......r..'
  ], [
    '....rrrr....',
    '...rwrrwr...',
    'r.rrrrrrrr.r',
    'rrrroooorrrr',
    'r.rrrrrrrr.r',
    '...rr..rr...',
    '..r......r..',
    '...r....r...'
  ]],
  commander: [[
    '.....rr.....',
    '....yyyy....',
    '...ywyywy...',
    '.yyyyyyyyyy.',
    'yyyrryyrryyy',
    'y.yyyyyyyy.y',
    'y..y.yy.y..y',
    '...y....y...'
  ], [
    '.....rr.....',
    '....yyyy....',
    '...ywyywy...',
    'yyyyyyyyyyyy',
    '.yyrryyrryy.',
    '..yyyyyyyy..',
    '.y.y.yy.y.y.',
    '.y........y.'
  ]],
  weaver: [[
    '..g......g..',
    '...g....g...',
    '..gggggggg..',
    '.ggwggggwgg.',
    'gggggggggggg',
    'g.g.g..g.g.g',
    '.g.g....g.g.',
    'g..........g'
  ], [
    '.g........g.',
    '..g......g..',
    '..gggggggg..',
    '.ggwggggwgg.',
    'gggggggggggg',
    '.g.g.gg.g.g.',
    'g.g......g.g',
    '.g........g.'
  ]],
  bomber: [[
    '....oooo....',
    '..oooooooo..',
    '.oowoooowoo.',
    'oooooooooooo',
    'oo.oyyyyo.oo',
    'o..oyyyyo..o',
    '....oyyo....',
    '.....yy.....'
  ], [
    '....oooo....',
    '..oooooooo..',
    '.oowoooowoo.',
    'oooooooooooo',
    '.o.oyyyyo.o.',
    '.o.oyyyyo.o.',
    '..o.oyyo.o..',
    '.....yy.....'
  ]],
  lancer: [[
    '.....ww.....',
    '.....bb.....',
    '....bbbb....',
    '.b.bwbbwb.b.',
    '.bbbbbbbbbb.',
    '..bb.bb.bb..',
    '..b..bb..b..',
    '.....bb.....'
  ], [
    '.....ww.....',
    '.....bb.....',
    '.b..bbbb..b.',
    '.bbbwbbwbbb.',
    '..bbbbbbbb..',
    '..b..bb..b..',
    '.b...bb...b.',
    '.....bb.....'
  ]],
  guardian: [[
    '..ssssssss..',
    '.sswsssswss.',
    'sssskkkkssss',
    'swssskksssws',
    'ssssssssssss',
    's.ss.ss.ss.s',
    's..s....s..s',
    '...s....s...'
  ], [
    '..ssssssss..',
    '.sswsssswss.',
    'sssskkkkssss',
    'swssskksssws',
    'ssssssssssss',
    '.s.ss..ss.s.',
    '.s.s....s.s.',
    '..s......s..'
  ]],
  boss: [[
    '....kk....kk....',
    '...kppk..kppk...',
    '..kpppkkkkpppk..',
    '.kppppppppppppk.',
    'kppwwppppppwwppk',
    'kppwrppppppwrppk',
    'kppppppppppppppk',
    '.kpp.yyyyyy.ppk.',
    '..kp.y.yy.y.pk..',
    '...k........k...'
  ], [
    '....kk....kk....',
    '...kppk..kppk...',
    '..kpppkkkkpppk..',
    '.kppppppppppppk.',
    'kppwwppppppwwppk',
    'kppwrppppppwrppk',
    'kppppppppppppppk',
    '.kpp.yyyyyy.ppk.',
    '..kp.yy..yy.pk..',
    '..k..........k..'
  ]],
  player: [
    '......w......',
    '......w......',
    '.....www.....',
    '.....wbw.....',
    '....wwbww....',
    '.r..wwwww..r.',
    '.r.wwwwwww.r.',
    '.rwwwrwrwwwr.',
    '.wwwwrwrwwww.',
    'www.wwwww.www',
    'w....w.w....w'
  ]
};
const SPRITE_COL = { w: '#ffffff', b: '#3aa0ff', c: '#2ee6d6', p: '#d050ff', r: '#ff3b3b', o: '#ffa030', y: '#ffe14a', g: '#6cff6c', s: '#8a94b0', k: '#ff7ad9' };
const EYE_CELLS = { w: 1 };
// One box for every run of equal pixels. `u` is the size of a pixel, `deep` how many pixels thick it is.
function voxels(rows, u, deep = 2.4) {
  const out = [], W = rows[0].length, H = rows.length;
  rows.forEach((row, j) => {
    for (let i = 0; i < W;) {
      const c = row[i]; let n = 1; while (row[i + n] === c) n++;
      if (c !== '.') { const eye = EYE_CELLS[c]; out.push(['box', [n * u, u, u * (eye ? deep + 0.5 : deep)], [(i + n / 2 - W / 2) * u, (H / 2 - j - 0.5) * u, 0], SPRITE_COL[c], ...(eye ? [{ glow: true }] : [])]); }
      i += n;
    }
  });
  return out;
}
