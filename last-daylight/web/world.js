'use strict';
// Builds a land: terrain, plants and rocks, the sky with its broken sun, and the things you can find there.

const PROPS = {
  boxtree: [['box', [0.5, 2, 0.5], [0, 1, 0], '#6b4a8a'], ['box', [2.4, 1.2, 2.4], [0, 2.6, 0], '#3fc88a'], ['box', [1.6, 1, 1.6], [0, 3.7, 0], '#58e0a0'], ['box', [0.8, 0.8, 0.8], [0, 4.6, 0], '#8af4c0'], ['box', [0.6, 0.6, 0.6], [1.3, 3.4, 0.5], '#ff7ad9']],
  pylon: [['box', [0.9, 0.3, 0.9], [0, 0.15, 0], '#2f2f60'], ['box', [0.4, 3, 0.4], [0, 1.7, 0], '#3f3f80'], ['box', [0.46, 0.18, 0.46], [0, 1.1, 0], '#5cf2e0', { glow: true }], ['box', [0.46, 0.18, 0.46], [0, 2, 0], '#ff7ad9', { glow: true }], ['box', [0.7, 0.7, 0.7], [0, 3.5, 0], '#5cf2e0', { glow: true }]],
  blocks: [['box', [1, 1, 1], [0, 0.5, 0], '#7a62c8'], ['box', [0.8, 0.8, 0.8], [0.9, 0.4, 0.3], '#5cb0d8'], ['box', [0.6, 0.6, 0.6], [0.1, 1.9, 0.1], '#ff7ad9'], ['box', [0.4, 0.4, 0.4], [-0.6, 2.7, 0.2], '#5cf2e0', { glow: true }]],
  egg: [['ball', [0.9, 1], [0, 0.8, 0], '#b04a8a', { s: [1, 1.35, 1] }], ['ball', [0.5, 1], [0.95, 0.4, 0.3], '#8a3a7a', { s: [1, 1.3, 1] }], ['ball', [0.45, 1], [0, 1, 0.55], '#ff8ad8', { s: [1, 1.4, 0.8], glow: true }]],
  ribs: [['cone', [0.5, 4.4, 5], [0, 2, 0], '#54386a', { r: [0, 0, 0.35] }], ['cone', [0.4, 3.4, 5], [0.9, 1.5, 0.5], '#6a4a80', { r: [0, 0, -0.3] }], ['cone', [0.12, 1.2, 4], [-0.5, 2.4, 0.4], '#ff8ad8', { glow: true, r: [0, 0, 0.35] }]],
  hull: [['box', [2.4, 1.4, 1.6], [0, 0.5, 0], '#c8ccd4', { r: [0.2, 0.3, 0.25] }], ['box', [1.6, 0.2, 1.2], [1.4, 0.3, 0.4], '#8a94b0', { r: [0.1, 0, -0.4] }], ['box', [0.3, 0.3, 1.64], [0.3, 0.9, 0], '#ff3b3b', { r: [0.2, 0.3, 0.25] }]],
  oak: [['cyl', [0.22, 0.38, 2.2, 6], [0, 1, 0], '#6b4a35'], ['ball', [1.5, 1], [0, 3.2, 0], '#6f9a3c'], ['ball', [1.1, 1], [0.9, 2.7, 0.4], '#86ad48'], ['ball', [1.05, 1], [-0.8, 2.8, -0.4], '#5f8a38'], ['ball', [0.9, 1], [0.1, 4.2, 0.1], '#9cbf55']],
  goldtree: [['cyl', [0.18, 0.32, 2.6, 6], [0, 1.2, 0], '#7a5038'], ['ball', [1.25, 1], [0, 3.5, 0], '#e0a83a', { s: [1, 1.35, 1] }], ['ball', [0.85, 1], [0.5, 2.7, 0.3], '#d08a34']],
  rock: [['ball', [0.9, 0], [0, 0.35, 0], '#8a8578', { s: [1.2, 0.8, 1] }], ['ball', [0.5, 0], [0.8, 0.15, 0.3], '#777264']],
  hay: [['cyl', [0.75, 0.75, 1.2, 10], [0, 0.7, 0], '#e2bd5a', { r: [0, 0, Math.PI / 2] }], ['cyl', [0.77, 0.77, 0.1, 10], [0.3, 0.7, 0], '#b98f3c', { r: [0, 0, Math.PI / 2] }], ['cyl', [0.77, 0.77, 0.1, 10], [-0.3, 0.7, 0], '#b98f3c', { r: [0, 0, Math.PI / 2] }]],
  fence: [['box', [0.14, 1.1, 0.14], [-1, 0.5, 0], '#7a5a40'], ['box', [0.14, 1.1, 0.14], [1, 0.5, 0], '#7a5a40'], ['box', [2.2, 0.12, 0.08], [0, 0.75, 0], '#8f6c4c'], ['box', [2.2, 0.12, 0.08], [0, 0.4, 0], '#8f6c4c']],
  cactus: [['cyl', [0.32, 0.38, 2.8, 7], [0, 1.4, 0], '#5f9a5a'], ['ball', [0.32, 1], [0, 2.8, 0], '#5f9a5a'], ['cyl', [0.2, 0.2, 0.8, 6], [0.55, 1.4, 0], '#6fae62', { r: [0, 0, 1.2] }], ['cyl', [0.2, 0.2, 0.9, 6], [0.9, 1.9, 0], '#6fae62'], ['cyl', [0.18, 0.18, 0.7, 6], [-0.5, 1.9, 0], '#6fae62', { r: [0, 0, -1.2] }], ['cyl', [0.18, 0.18, 0.6, 6], [-0.8, 2.2, 0], '#6fae62'], ['oct', [0.18], [0, 3.15, 0], '#ff7a9a']],
  mesa: [['cyl', [2.2, 2.9, 2.2, 8], [0, 1, 0], '#b8643e'], ['cyl', [1.9, 2.2, 1.2, 8], [0, 2.7, 0], '#d98a54'], ['cyl', [1.7, 1.9, 1.4, 8], [0.1, 4, 0], '#c07046'], ['cyl', [1.9, 1.7, 0.5, 8], [0.1, 4.9, 0], '#e0a066']],
  palm: [['cyl', [0.14, 0.2, 1.8, 6], [0.05, 0.9, 0], '#9a6a44', { r: [0, 0, -0.08] }], ['cyl', [0.12, 0.15, 1.8, 6], [0.28, 2.55, 0], '#a87850', { r: [0, 0, -0.18] }], ...[0, 1, 2, 3, 4, 5].map(i => ['cone', [0.32, 2, 4], [0.45 + Math.cos(i * TAU / 6) * 0.85, 3.3, Math.sin(i * TAU / 6) * 0.85], i % 2 ? '#5fa050' : '#7ab85a', { r: [Math.sin(i * TAU / 6) * 1.9, 0, -Math.cos(i * TAU / 6) * 1.9], s: [1, 1, 1] }])],
  bones: [0, 1, 2].map(i => ['tor', [1.3 - i * 0.15, 0.13, 8, Math.PI], [0, 0, i * 1.1 - 1], '#efe2c4']),
  pine: [['cyl', [0.2, 0.3, 1.3, 6], [0, 0.6, 0], '#5a4038'], ['cone', [1.6, 2.1, 7], [0, 2, 0], '#3f6a60'], ['cone', [1.3, 1.8, 7], [0, 3.1, 0], '#4a7a6c'], ['cone', [0.95, 1.6, 7], [0, 4.2, 0], '#5a8a7a'], ['cone', [1.02, 0.9, 7], [0, 4.65, 0], '#f4f9fd'], ['cone', [1.35, 0.6, 7], [0, 3.72, 0], '#e6eff7']],
  icerock: [['oct', [0.8], [0, 0.8, 0], '#a8d8f0', { s: [0.7, 1.8, 0.7] }], ['oct', [0.55], [0.6, 0.45, 0.2], '#c8ecfa', { s: [0.7, 1.5, 0.7], r: [0, 0, -0.35] }], ['oct', [0.5], [-0.5, 0.4, -0.2], '#8fc4e4', { s: [0.7, 1.4, 0.7], r: [0, 0, 0.4] }]],
  snowrock: [['ball', [1, 0], [0, 0.4, 0], '#7488a0', { s: [1.2, 0.8, 1] }], ['ball', [0.85, 0], [0, 0.78, 0], '#f7fbff', { s: [1.15, 0.5, 1] }]],
  spire: [['cone', [0.9, 4.2, 5], [0, 2, 0], '#3a3036'], ['cone', [0.6, 2.6, 5], [0.9, 1.2, 0.2], '#4a3f44'], ['cone', [0.5, 1.9, 5], [-0.7, 0.9, -0.3], '#2f282e'], ['cone', [0.16, 0.9, 4], [0.35, 1.7, 0.7], '#ff7a35', { glow: true, r: [-0.2, 0, 0] }]],
  deadtree: [['cyl', [0.12, 0.3, 2.6, 5], [0, 1.2, 0], '#2f262a'], ['cyl', [0.05, 0.1, 1.5, 4], [0.45, 2.4, 0], '#2f262a', { r: [0, 0, -0.8] }], ['cyl', [0.05, 0.1, 1.3, 4], [-0.4, 2.7, 0.1], '#2f262a', { r: [0, 0, 0.6] }], ['oct', [0.09], [0.95, 2.95, 0], '#ff8a3c', { glow: true }], ['oct', [0.08], [-0.75, 3.25, 0.1], '#ffcf4a', { glow: true }]],
  chimney: [['cyl', [0.55, 0.85, 3.6, 8], [0, 1.7, 0], '#5c4a48'], ['cyl', [0.7, 0.7, 0.35, 8], [0, 3.5, 0], '#7d6a62'], ['cyl', [0.42, 0.42, 0.1, 8], [0, 3.66, 0], '#ff7a35', { glow: true }], ['box', [0.5, 0.5, 0.1], [0, 0.7, 0.75], '#ff9a4a', { glow: true }]],
  obelisk: [['box', [0.9, 0.4, 0.9], [0, 0.2, 0], '#8478a4'], ['cyl', [0.26, 0.4, 3.2, 4], [0, 1.9, 0], '#6a5f8e'], ['cone', [0.3, 0.6, 4], [0, 3.8, 0], '#ffc24a', { glow: true }]],
  column: [['box', [1.1, 0.35, 1.1], [0, 0.17, 0], '#9d92bc'], ['cyl', [0.36, 0.42, 2.6, 8], [0, 1.6, 0], '#8478a4'], ['box', [0.95, 0.3, 0.95], [0, 3, 0], '#9d92bc']],
  shardrock: [['oct', [0.7], [0, 1.6, 0], '#7a6ab8', { s: [0.6, 1.6, 0.6] }], ['oct', [0.35], [0.7, 0.9, 0], '#a88af0', { s: [0.6, 1.5, 0.6] }], ['ball', [0.6, 0], [0, 0.15, 0], '#4a4170', { s: [1.4, 0.5, 1.2] }]],
  house: [['box', [5, 2.8, 4.2], [0, 1.4, 0], '#e2cda4'], ['box', [5.2, 0.4, 4.4], [0, 0.2, 0], '#8d8778'], ['cyl', [0.1, 3.6, 2.4, 4], [0, 4, 0], '#b8553f', { r: [0, Math.PI / 4, 0], s: [1.08, 1, 0.92] }], ['box', [0.2, 2.8, 0.2], [2.5, 1.4, 2.1], '#6b4a35'], ['box', [0.2, 2.8, 0.2], [-2.5, 1.4, 2.1], '#6b4a35'], ['box', [5, 0.2, 0.2], [0, 2.7, 2.1], '#6b4a35'], ['box', [1, 1.9, 0.14], [0, 1.1, 2.12], '#6b4a35'], ['box', [0.8, 0.8, 0.12], [1.6, 1.6, 2.12], '#ffd98a', { glow: true }], ['box', [0.8, 0.8, 0.12], [-1.6, 1.6, 2.12], '#ffd98a', { glow: true }], ['box', [0.7, 1.6, 0.7], [1.5, 4.4, -0.6], '#8d8778']],
  house2: [['box', [4, 4, 4], [0, 2, 0], '#d4b88c'], ['box', [4.4, 0.25, 4.4], [0, 2.3, 0], '#6b4a35'], ['box', [4.2, 0.4, 4.2], [0, 0.2, 0], '#8d8778'], ['cone', [3.5, 2.8, 4], [0, 5.4, 0], '#3f6a94', { r: [0, Math.PI / 4, 0] }], ['box', [1, 1.8, 0.14], [0.8, 1.1, 2.02], '#6b4a35'], ['box', [0.7, 0.8, 0.12], [-0.9, 1.4, 2.02], '#ffd98a', { glow: true }], ['box', [0.7, 0.8, 0.12], [-0.9, 3.2, 2.02], '#ffd98a', { glow: true }], ['box', [0.7, 0.8, 0.12], [0.9, 3.2, 2.02], '#ffd98a', { glow: true }]],
  lamp: [['cyl', [0.16, 0.24, 0.3, 6], [0, 0.15, 0], '#4a4458'], ['cyl', [0.06, 0.08, 2.5, 6], [0, 1.4, 0], '#4a4458'], ['box', [0.42, 0.06, 0.42], [0, 2.62, 0], '#4a4458'], ['box', [0.28, 0.4, 0.28], [0, 2.85, 0], '#ffe27a', { glow: true }], ['cone', [0.34, 0.3, 4], [0, 3.2, 0], '#4a4458', { r: [0, Math.PI / 4, 0] }]],
};
const stall = (a, b, wares) => [['box', [4.6, 0.95, 1.1], [0, 0.48, 0], '#8a5f3c'], ['box', [4.8, 0.12, 1.3], [0, 1, 0], '#a87850'], ['box', [0.16, 3, 0.16], [2.2, 1.5, -1.6], '#6b4a35'], ['box', [0.16, 3, 0.16], [-2.2, 1.5, -1.6], '#6b4a35'], ['box', [0.16, 2.7, 0.16], [2.2, 1.35, 0.6], '#6b4a35'], ['box', [0.16, 2.7, 0.16], [-2.2, 1.35, 0.6], '#6b4a35'],
  ...[-2, -1.2, -0.4, 0.4, 1.2, 2].map((x, i) => ['box', [0.8, 0.1, 2.9], [x, 2.95, -0.5], i % 2 ? a : b, { r: [0.14, 0, 0] }]), ...[-2, -1.2, -0.4, 0.4, 1.2, 2].map((x, i) => ['box', [0.8, 0.4, 0.08], [x, 2.58, 0.93], i % 2 ? a : b]), ...wares];

const DECOR = {
  town: { solid: [['oak', 26, 0.9, 0.8, 1.3], ['goldtree', 10, 0.7, 0.8, 1.2], ['rock', 8, 0.9, 0.5, 1]], grass: ['#7fb060', '#a8c86a', 900] },
  meadow: { solid: [['oak', 70, 0.7, 0.8, 1.5], ['goldtree', 60, 0.6, 0.8, 1.5], ['rock', 32, 1, 0.6, 1.5], ['hay', 22, 1, 0.9, 1.3], ['fence', 26, 0.5, 1, 1]], grass: ['#c9b44e', '#e6cf6c', 2600], mark: 'windmill' },
  desert: { solid: [['cactus', 60, 0.6, 0.7, 1.4], ['mesa', 26, 2.6, 0.7, 1.7], ['palm', 34, 0.4, 0.9, 1.5], ['bones', 12, 1.3, 0.8, 1.6]], grass: ['#c9a04e', '#a88a44', 500], mark: 'temple' },
  frost: { solid: [['pine', 130, 0.7, 0.8, 1.7], ['icerock', 30, 0.8, 0.7, 1.8], ['snowrock', 34, 1, 0.6, 1.6]], grass: ['#b8cfe0', '#8fb0c8', 700], mark: 'palace' },
  forge: { solid: [['spire', 70, 1, 0.7, 1.7], ['deadtree', 40, 0.4, 0.9, 1.5], ['chimney', 18, 0.9, 0.8, 1.4]], grass: ['#5a4448', '#ff8a3c', 500], mark: 'furnace' },
  citadel: { solid: [['obelisk', 30, 0.6, 0.8, 1.3], ['column', 34, 0.6, 0.8, 1.5], ['shardrock', 46, 0.8, 0.7, 1.7]], grass: ['#8a7ac0', '#b8a0e8', 900], mark: 'castle' },
  noon: { solid: [['deadtree', 90, 0.4, 0.9, 1.7], ['goldtree', 14, 0.6, 0.8, 1.2], ['rock', 32, 1, 0.6, 1.5], ['hay', 22, 1, 0.9, 1.3], ['fence', 26, 0.5, 1, 1]], grass: ['#c8a05c', '#a8804a', 1500], mark: 'windmill' },
  glitch: { solid: [['boxtree', 80, 0.9, 0.8, 1.5], ['oak', 44, 0.7, 0.8, 1.4], ['blocks', 34, 1.1, 0.7, 1.5], ['pylon', 26, 0.6, 0.8, 1.3]], grass: ['#4fb078', '#7ae0a0', 1800], mark: 'screen' },
  hive: { solid: [['ribs', 70, 0.9, 0.8, 1.8], ['egg', 54, 1.1, 0.7, 1.4], ['hull', 22, 1.5, 0.9, 1.6], ['rock', 24, 1, 0.7, 1.6]], grass: ['#a85a9a', '#d88ab8', 900], mark: 'crash' },
  far: { solid: [['shardrock', 70, 0.8, 0.7, 1.9], ['deadtree', 30, 0.4, 0.9, 1.7], ['column', 14, 0.6, 0.8, 1.4], ['house', 6, 3.4, 0.7, 0.9], ['obelisk', 12, 0.6, 0.8, 1.3]], grass: ['#5a6ac8', '#a8b8ff', 1100], mark: 'hole' },
  mother: { solid: [['pylon', 40, 0.6, 0.9, 1.6], ['blocks', 34, 1.1, 0.7, 1.6], ['oak', 12, 0.7, 0.8, 1.2], ['pine', 12, 0.7, 0.8, 1.3], ['cactus', 10, 0.6, 0.8, 1.2], ['house', 5, 3.4, 0.8, 1]], grass: ['#3f5fb0', '#5cf2e0', 500], mark: 'hole' },
  lastpage: { solid: [], grass: ['#c8b890', '#b8a880', 0] },
  arena: { solid: [['shardrock', 16, 0.8, 0.8, 1.6]], grass: ['#8a7ac0', '#b8a0e8', 200] },
};
const MARKS = {
  screen: { at: [0, -106], r: 12, parts: [['box', [30, 24, 4], [0, 18, 0], '#2a2a58'], ['box', [26, 17, 0.6], [0, 19.5, 2.1], '#120f2a'], ...[[-8, 24], [-6, 24], [-7, 22], [-9, 20], [-5, 20], [6, 24], [8, 24], [7, 22], [5, 20], [9, 20], [0, 15], [-2, 15], [2, 15]].map(([x, y], i) => ['box', [1.7, 1.7, 0.4], [x, y, 2.5], i < 5 ? '#5cf2e0' : i < 10 ? '#ff7ad9' : '#ffe14a', { glow: true }]), ['box', [3, 14, 3], [-10, 4, 0], '#3f3f80'], ['box', [3, 14, 3], [10, 4, 0], '#3f3f80'], ['box', [31, 1, 4.4], [0, 30.4, 0], '#ff7ad9', { glow: true }]] },
  crash: { at: [0, -112], r: 18, parts: [['ball', [20, 1], [0, 10, 0], '#5a3a70', { s: [1.4, 0.9, 1] }], ['ball', [12, 1], [-22, 8, 4], '#6a4a80'], ['ball', [10, 1], [22, 7, 5], '#54386a'], ...[0, 1, 2, 3, 4, 5, 6].map(i => ['ball', [2.2, 1], [-18 + i * 6, 9 + Math.sin(i * 2) * 4, 16 - Math.abs(i - 3) * 1.6], '#ff8ad8', { glow: true }]), ...[-1, 1].map(s => ['cone', [3, 22, 5], [s * 17, 30, 0], '#40305c', { r: [0, 0, -s * 0.4] }])] },
  hole: { at: [0, -104], r: 9, parts: [['tor', [22, 1.6, 26], [0, 26, 0], '#5cf2e0', { glow: true }], ['tor', [25, 0.8, 26], [0, 26, -1], '#ff7ad9', { glow: true }], ['cyl', [21, 21, 0.5, 26], [0, 26, -1], '#05040f', { r: [Math.PI / 2, 0, 0] }], ...[...Array(16).keys()].map(i => ['box', [2, 2, 2], [Math.sin(i * 2.4) * (12 + i % 5 * 4), 26 + Math.cos(i * 2.4) * (12 + i % 5 * 4), 3], i % 2 ? '#30367a' : '#4a50a0'])] },
  windmill: { at: [-22, 66], r: 3.4, parts: [['cyl', [1.9, 2.9, 8, 8], [0, 4, 0], '#e2cda4'], ['cone', [2.5, 2.4, 8], [0, 9.1, 0], '#b8553f'], ['box', [1.2, 2.2, 0.4], [0, 1.1, 2.7], '#6b4a35'], ['box', [0.8, 0.9, 0.3], [0, 5, 2.3], '#ffd98a', { glow: true }]], spin: { y: 7.4, z: 2.9, s: 0.5, parts: [['cyl', [0.3, 0.3, 0.7, 6], [0, 0, -0.2], '#6b4a35', { r: [Math.PI / 2, 0, 0] }], ...[0, 1, 2, 3].flatMap(i => { const a = i * Math.PI / 2; return [['box', [0.2, 5.4, 0.12], [Math.sin(a) * 2.7, Math.cos(a) * 2.7, 0], '#6b4a35', { r: [0, 0, -a] }], ['box', [1.1, 4, 0.05], [Math.sin(a) * 3.2 + Math.cos(a) * 0.5, Math.cos(a) * 3.2 - Math.sin(a) * 0.5, 0], '#f2e6cc', { r: [0, 0, -a] }]]; })] } },
  temple: { at: [0, -108], r: 16, parts: [0, 1, 2, 3, 4].map(i => ['box', [34 - i * 6.4, 4, 26 - i * 5], [0, 2 + i * 4, 0], i % 2 ? '#d98a54' : '#e8b878']).concat([['box', [5, 6, 4], [0, 3, 12], '#7a3a2c'], ['tor', [2.6, 0.5, 16], [0, 24.5, 0], '#ffcf4a', { glow: true }], ['box', [2, 14, 2], [14, 7, 14], '#c07a48'], ['box', [2, 14, 2], [-14, 7, 14], '#c07a48'], ['cone', [1.5, 2.4, 4], [14, 15.2, 14], '#ffcf4a'], ['cone', [1.5, 2.4, 4], [-14, 15.2, 14], '#ffcf4a']]) },
  palace: { at: [0, -110], r: 14, parts: [[0, 34, 4], [-9, 24, 3], [9, 26, 3], [-16, 16, 2.4], [17, 18, 2.4]].flatMap(([x, h, w]) => [['cyl', [w * 0.75, w, h, 6], [x, h / 2, 0], '#9cc4e4'], ['cone', [w * 1.1, h * 0.45, 6], [x, h * 1.2, 0], '#dff2fc'], ['box', [w * 0.5, w, 0.3], [x, h * 0.7, w * 0.8], '#7fe0ff', { glow: true }]]).concat([['box', [38, 9, 4], [0, 4.5, 0], '#7fa8cc'], ['box', [6, 7, 4.6], [0, 3.5, 0], '#3f5f8c']]) },
  furnace: { at: [0, -118], r: 22, parts: [['cone', [40, 44, 9], [0, 14, 0], '#33282c'], ['cyl', [9, 13, 8, 9], [0, 30, 0], '#4a3a3c'], ['cyl', [8, 8, 0.6, 9], [0, 34, 0], '#ff7a35', { glow: true }], ['box', [2, 24, 0.8], [1, 21, 16.5], '#ff7a35', { glow: true, r: [-0.72, 0, 0.08] }], ['box', [1.6, 18, 0.8], [-7, 15, 19.5], '#ff9a4a', { glow: true, r: [-0.72, 0, -0.18] }], ['cyl', [2.4, 3.4, 30, 8], [-24, 15, 10], '#5c4a48'], ['cyl', [2, 2, 0.6, 8], [-24, 30.2, 10], '#ff7a35', { glow: true }], ['cyl', [2.4, 3.4, 24, 8], [25, 12, 12], '#5c4a48'], ['cyl', [2, 2, 0.6, 8], [25, 24.2, 12], '#ff7a35', { glow: true }]] },
  castle: { at: [0, -100], r: 9, parts: [[0, 40, 4.5], [-10, 26, 3.4], [10, 28, 3.4], [-19, 18, 2.8], [19, 19, 2.8]].flatMap(([x, h, w]) => [['cyl', [w, w * 1.15, h, 8], [x, h / 2, 0], '#4a4170'], ['cyl', [w * 1.3, w, 2, 8], [x, h, 0], '#6a5f8e'], ['cone', [w * 1.3, h * 0.35, 8], [x, h * 1.2 + 0.6, 0], '#2a2350'], ['box', [w * 0.35, w * 0.9, 0.3], [x, h * 0.75, w * 1.02], '#ffc24a', { glow: true }]]).concat([['box', [42, 12, 4], [0, 6, 0], '#54497e'], ['box', [7, 9, 5], [0, 4.5, 0], '#1a1433'], ['tor', [3.6, 0.35, 12, Math.PI], [0, 8.4, 2.5], '#ffc24a', { glow: true }]]) },
};

const swayT = { value: 0 };
const grassMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
grassMat.onBeforeCompile = sh => {
  sh.uniforms.uT = swayT;
  sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float sw = sin(uT * 1.8 + instanceMatrix[3][0] * 0.35 + instanceMatrix[3][2] * 0.22) * 0.18 * position.y;\n transformed.x += sw; transformed.z += sw * 0.6;\n#endif\n vColor.rgb *= mix(0.7, 1.2, clamp(position.y * 1.6, 0., 1.));');
};

// The sun hangs in every sky. It is broken into four pieces that light up as you win them back.
let sunCanvas = null, sunTex = null;
function drawSun(shards) {
  if (!sunCanvas) { sunCanvas = document.createElement('canvas'); sunCanvas.width = sunCanvas.height = 512; sunTex = new THREE.CanvasTexture(sunCanvas); sunTex.colorSpace = THREE.SRGBColorSpace; }
  const c = sunCanvas.getContext('2d'); c.clearRect(0, 0, 512, 512); c.save(); c.translate(256, 256);
  const whole = shards > 4, big = shards > 5; // 6 is the sun of Chapter 4: swollen, and cracked where the pieces never fitted
  if (shards > 0) { const g = c.createRadialGradient(0, 0, 60, 0, 0, 256); g.addColorStop(0, `rgba(255,214,110,${0.15 + Math.min(shards, 5) * 0.13})`); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(-256, -256, 512, 512); }
  if (big) { c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(0, 0, 186, 0, TAU); c.fill(); c.strokeStyle = '#ff9a3c'; c.lineWidth = 7; for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + 0.1); c.beginPath(); c.moveTo(20, 4); c.lineTo(66, -12); c.lineTo(108, 14); c.lineTo(150, -6); c.lineTo(186, 5); c.stroke(); c.restore(); } c.fillStyle = '#ff9a3c'; c.beginPath(); c.arc(0, 0, 25, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); }
  else if (whole) { c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(0, 0, 118, 0, TAU); c.fill(); }
  else for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 2 + 0.12, on = i < shards; c.save(); c.rotate(a + Math.PI / 4); c.translate(on ? 7 : 17 + i * 3, on ? 0 : (i % 2 ? 6 : -5)); c.rotate(on ? 0 : (i % 2 ? 0.09 : -0.07));
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 112, -Math.PI / 4, -Math.PI / 12); c.lineTo(96, 4); c.arc(0, 0, 112, Math.PI / 14, Math.PI / 4); c.lineTo(52, 38); c.lineTo(40, 24); c.closePath();
    c.fillStyle = on ? '#ffe9a0' : '#3b2d52'; c.fill(); c.lineWidth = 3; c.strokeStyle = on ? '#fffbe6' : '#8a5f78'; c.stroke(); c.restore();
  }
  c.restore(); sunTex.needsUpdate = true;
}

class World {
  constructor(id) {
    const g = REGIONS[id]; this.id = id; this.g = g; this.R = g.R; this.t = 0; this.scene = new THREE.Scene();
    this.cols = []; this.glows = []; this.spin = []; this.own = []; // own: geometries and materials to free later
    this.mirror = { desert: -1, forge: -1, hive: -1 }[id] || 1; const m = this.mirror;
    this.isLand = ALL_LANDS.includes(id);
    if (this.isLand) {
      this.spawn = [0, 78]; this.arena = { x: 0, z: -66, r: 23 };
      this.riftAt = [[-46 * m, 34], [50 * m, 6], [-38 * m, -26]];
      this.chestAt = [[66 * m, 48], [-78 * m, -8], [18 * m, -22], [70 * m, -40]];
      this.cageAt = [[-66 * m, 62], [38 * m, -38]];
    } else if (id === 'lastpage') { this.spawn = [0, 13]; this.riftAt = []; this.chestAt = []; this.cageAt = []; this.arena = { x: 0, z: 0, r: 22 };
    } else { this.spawn = id === 'town' ? [0, 13] : [0, 0]; this.riftAt = []; this.chestAt = []; this.cageAt = []; this.arena = null; }
    this.flat = [[...this.spawn, 11], ...this.riftAt.map(p => [...p, 13]), ...this.chestAt.map(p => [...p, 4]), ...this.cageAt.map(p => [...p, 7])];
    if (this.arena) this.flat.push([this.arena.x, this.arena.z, this.arena.r + 3]);
    if (id === 'town') this.flat = [[0, 0, 40]]; if (id === 'arena' || id === 'lastpage') this.flat = [[0, 0, 40]];
    const P = this.riftAt; this.paths = this.isLand ? [[this.spawn, P[0]], [this.spawn, P[1]], [P[0], P[2]], [P[1], P[2]], [P[2], [0, -46]], [P[1], [0, -46]]] : id === 'town' ? [[[0, 40], [0, -30]], [[-14, 31], [14, 31]], [[-15, -6], [15, -6]], [[-15, 9], [15, 9]]] : [];
    this.level = g.edge === 'lava' ? -2.4 : id === 'meadow' || id === 'frost' ? -2.9 : -99;
    this.buildTerrain(); this.buildSky(); this.buildWater(); this.buildDecor(); Gfx.grass(this); Gfx.float(this); Gfx.dress(this);
  }
  pathDist(x, z) {
    let d = 1e9; for (const [a, b] of this.paths) { const vx = b[0] - a[0], vz = b[1] - a[1], k = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz), 0, 1); d = Math.min(d, dist2(x, z, a[0] + vx * k, a[1] + vz * k)); }
    return d + (noise2(x * 0.15, z * 0.15, 9) - 0.5) * 3;
  }
  rawHeight(x, z) {
    const g = this.g, s = g.seed, d = Math.hypot(x, z), R = this.R; let h = (fbm(x * 0.028 + 50, z * 0.028 + 50, s) - 0.47) * g.amp * 2.1;
    if (this.paths.length) h = lerp(Math.max(h * 0.35, this.level + 1.3), h, step01(1.5, 9, this.pathDist(x, z)));
    for (const [fx, fz, fr] of this.flat) { const k = step01(fr + 11, fr, dist2(x, z, fx, fz)); if (k > 0) h = lerp(h, 0.4, k); }
    const n = noise2(x * 0.06, z * 0.06, s + 3), o = Math.max(0, d - R + 4 + (n - 0.5) * 7);
    if (g.edge === 'hill') h += o * 0.42 + Math.max(0, o - 12) * 0.35 * n; else if (g.edge === 'mesa') h += step01(2, 9, o) * (8 + n * 9) + step01(14, 20, o) * 10 * n; else if (g.edge === 'peak') h += o * (0.55 + n * 1.2);
    else if (g.edge === 'lava') h = lerp(h, -7, step01(3, 13, o)); else if (g.edge === 'void') h -= Math.pow(Math.max(0, o - 4), 1.7) * 0.9;
    return h;
  }
  buildTerrain() {
    const N = 120, g = this.g, half = this.R + 40, cs = half * 2 / N, H = new Float32Array((N + 1) * (N + 1)); this.N = N; this.half = half; this.cs = cs; this.H = H;
    const pos = new Float32Array((N + 1) * (N + 1) * 3), col = new Float32Array(pos.length), tint = new Uint8Array((N + 1) * (N + 1) * 4), lush = LUSH[this.id] || 0, c = new THREE.Color(), cA = new THREE.Color(g.ground[0]), cB = new THREE.Color(g.ground[1]), cP = new THREE.Color(g.ground[2]), cR = new THREE.Color(g.ground[3]);
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = this.rawHeight(-half + i * cs, -half + j * cs);
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const k = j * (N + 1) + i, x = -half + i * cs, z = -half + j * cs, h = H[k];
      const sl = Math.abs(H[Math.min(k + 1, H.length - 1)] - h) + Math.abs((H[k + N + 1] === undefined ? h : H[k + N + 1]) - h);
      c.copy(cA).lerp(cB, clamp(noise2(x * 0.07, z * 0.07, g.seed + 21) * 1.5 - 0.25, 0, 1));
      if (g.edge !== 'mesa') c.lerp(cR, step01(1.7, 3.4, sl)); else c.lerp(cR, step01(1.6, 3, sl) * (0.6 + 0.4 * Math.sin(h * 1.7)));
      if (g.edge === 'peak' && h > 6) c.lerp(cB, 0.5);
      c.lerp(cP, 0.85 * step01(3.4, 1.6, this.pathDist(x, z)));
      if (this.arena) c.lerp(cP, 0.75 * step01(this.arena.r + 2, this.arena.r - 1, dist2(x, z, this.arena.x, this.arena.z)));
      if (this.id === 'arena') c.lerp(cP, Math.floor(Math.hypot(x, z) / 5) % 2 ? 0.55 : 0.1);
      if (this.id === 'town') c.lerp(cP, 0.8 * step01(8.5, 7, Math.hypot(x, z)));
      if (this.level > -50 && h < this.level + 1) c.lerp(_c.set(g.edge === 'lava' ? '#ff8a3c' : '#d8c48a'), g.edge === 'lava' ? step01(this.level + 1, this.level, h) * 0.8 : 0.5);
      if (g.pixel && (Math.floor(i / 2) + Math.floor(j / 2)) % 2) c.offsetHSL(0.012, 0, 0.035);
      c.offsetHSL(0, 0, (hash2(i, j, 5) - 0.5) * 0.035);
      { const pd = this.pathDist(x, z), off = this.id === 'town' && (Math.hypot(x, z) < 10 || (z > 25 && Math.abs(x) < 21)) || (this.arena && dist2(x, z, this.arena.x, this.arena.z) < this.arena.r + 1) || h < this.level + 0.5; tint[k * 4] = Math.sqrt(clamp(c.r, 0, 1)) * 255; tint[k * 4 + 1] = Math.sqrt(clamp(c.g, 0, 1)) * 255; tint[k * 4 + 2] = Math.sqrt(clamp(c.b, 0, 1)) * 255; tint[k * 4 + 3] = off ? 0 : 255 * lush * step01(2.2, 4.4, pd) * step01(3.4, 1.8, sl); }
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
    }
    const idx = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, d = a + N + 1, e = d + 1; if (g.edge === 'void' && Math.hypot(pos[a * 3], pos[a * 3 + 2]) > this.R + 17) continue; idx.push(a, d, b, b, d, e); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; this.scene.add(mesh); this.own.push(geo, mat); Gfx.ground(mat); Gfx.maps(this, H, tint);
    if (g.edge === 'void') { const u = mk([['cone', [this.R + 14, 60, 11], [0, -38, 0], '#3a3358', { r: [Math.PI, 0, 0] }]]); u.castShadow = false; this.scene.add(u); }
  }
  buildWater() { if (this.level < -50) return; const wg = new THREE.CircleGeometry(this.half * 1.6, 40), wm = Gfx.water(this), w = this.water = new THREE.Mesh(wg, wm); w.rotation.x = -Math.PI / 2; w.position.y = this.level; this.scene.add(w); this.own.push(wg, wm); }
  height(x, z) {
    const N = this.N, fx = clamp((x + this.half) / this.cs, 0, N - 0.001), fz = clamp((z + this.half) / this.cs, 0, N - 0.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, H = this.H, k = j * (N + 1) + i;
    const b = H[k + 1], c = H[k + N + 1], h = u + v < 1 ? H[k] + u * (b - H[k]) + v * (c - H[k]) : H[k + N + 2] + (1 - u) * (c - H[k + N + 2]) + (1 - v) * (b - H[k + N + 2]);
    return this.g.edge === 'lava' ? Math.max(h, this.level - 0.3) : Math.max(h, this.level - (this.id === 'frost' ? 0.02 : 0.55));
  }
  buildSky() {
    const g = this.g, sc = this.scene; sc.fog = new THREE.Fog('#000', 40, this.g.edge === 'void' ? 190 : 150);
    this.sunDir = new THREE.Vector3(this.id === 'town' ? 0.3 : 0.25, 0.5, -0.8).normalize();
    const lightDir = new THREE.Vector3(-0.55, 0.85, 0.35).normalize(); this.lightDir = lightDir;
    const geo = new THREE.SphereGeometry(480, 24, 16), mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, fogc: { value: new THREE.Color() }, sun: { value: this.sunDir }, glow: { value: 0 }, stars: { value: 0 }, tear: { value: 0 }, t: { value: 0 }, cloud: { value: 1 } },
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 top,hor,fogc,sun; uniform float glow,stars,tear,t,cloud;
        ${NOISE}
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9,78.2,37.7))) * 43758.5); }
        void main(){ vec3 n = normalize(d); float y = n.y; vec3 c = mix(hor, top, smoothstep(0.05, 0.6, y)); c = mix(fogc, c, smoothstep(-0.02, 0.16, y));
          float s = max(0., dot(n, sun)); c += vec3(1.,.72,.38) * (pow(s, 24.) * .5 + pow(s, 5.) * .16) * glow;
          vec3 g = floor(n * 90.); float st = step(.9965, h(g)) * smoothstep(.1, .4, y) * stars; c += st * vec3(.9,.92,1.);
          if (cloud > 0. && y > .015) { vec2 q = n.xz / (y + .16) * 1.5 + vec2(t * .012, t * .005); float f = ns(q) * .5 + ns(q * 2.1 + 5.) * .27 + ns(q * 4.3 + 9.) * .15 + ns(q * 8.7) * .08, m = smoothstep(.47, .72, f) * smoothstep(.015, .16, y); vec3 lit = mix(mix(hor, top, .35) * 1.18 + .04, vec3(1.02, 1., .97), glow * glow * .8); c = mix(c, mix(lit, lit * vec3(.72, .74, .84), smoothstep(.55, .95, f)) + vec3(1., .7, .4) * pow(s, 8.) * .25 * glow, m * mix(.5, .85, glow)); }
          if (tear > 0.) { vec3 q = floor(n * vec3(26., 40., 26.)); float a = h(q + floor(t * 5.)), b = h(q * .37 + 3.); float w = smoothstep(1. - tear * .75, 1., dot(n, normalize(vec3(-.45, .42, -.79))) * .5 + .5 + (b - .5) * .12); float on = step(.35, b) * w; c = mix(c, vec3(.03, .02, .1), w * .85); c = mix(c, a > .8 ? vec3(.36, .95, .88) : a > .62 ? vec3(1., .48, .85) : vec3(.12, .1, .3), on * .8); }
          gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>
        }`.replace('gl_FragColor = vec4(c, 1.); #include', 'gl_FragColor = vec4(c, 1.);\n#include') });
    this.sky = new THREE.Mesh(geo, mat); this.sky.renderOrder = -10; this.sky.frustumCulled = false; sc.add(this.sky); this.own.push(geo, mat);
    if (!sunTex) drawSun(shardCount());
    const sg = new THREE.PlaneGeometry(150, 150), sm = new THREE.MeshBasicMaterial({ map: sunTex, transparent: true, fog: false, depthWrite: false, toneMapped: false });
    this.sunMesh = new THREE.Mesh(sg, sm); this.sunMesh.renderOrder = -9; sc.add(this.sunMesh); this.own.push(sg, sm);
    this.hemi = new THREE.HemisphereLight('#fff', '#888', 1); sc.add(this.hemi);
    const L = this.dir = new THREE.DirectionalLight('#fff', 2); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); const c = L.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 5; c.far = 120; L.shadow.bias = -0.0008; L.shadow.normalBias = 0.05; sc.add(L, L.target);
    this.lamp = new THREE.PointLight('#ffc46a', 0, 15, 1.4); sc.add(this.lamp);
    this.light = this.lightTo = 0; this.applyLight(0);
  }
  applyLight(k) { // 0 is the dark land, 1 is full daylight
    const g = this.g, mix = (p, out) => out.set(p[0]).lerp(_c.set(p[1]), k), u = this.sky.material.uniforms; this.light = k;
    mix(g.top, u.top.value); mix(g.hor, u.hor.value); mix(g.fog, u.fogc.value); this.scene.fog.color.copy(u.fogc.value); u.glow.value = 0.25 + k * 0.75; u.stars.value = 1 - k;
    this.scene.fog.near = lerp(26, 60, k);
    mix(g.sun, this.dir.color); const p = lerp(g.power[0], g.power[1], k); this.dir.intensity = p * (Opt.gfx > 0 ? 1.12 : 0.95);
    this.hemi.color.copy(u.top.value).lerp(_c.set('#ffffff'), 0.6); this.hemi.groundColor.copy(u.hor.value).lerp(_c.set(g.ground[0]), 0.4); this.hemi.intensity = lerp(2.9, 2.3, k) * (g.sky || 1) * (Opt.gfx > 0 ? 0.86 : 1); this.lamp.intensity = (1 - k) * 13; for (const s of this.glows) s.material.opacity = s.op * (1 - k * 0.8);
  }
  glow(x, y, z, color, size, op) { const s = glowSprite(color, size, op); s.op = op; s.position.set(x, y, z); this.scene.add(s); this.glows.push(s); }
  addSolid(x, z, r) { this.cols.push([x, z, r]); }
  place(parts, x, z, ry = 0, s = 1, y = null, mat) { const o = mk(parts, mat); o.position.set(x, y === null ? this.height(x, z) : y, z); o.rotation.y = ry; o.scale.setScalar(s); this.scene.add(o); return o; }
  clear(x, z, pad) { // true when nothing important is here
    if (this.pathDist(x, z) < 2.6 + pad) return false;
    if (this.id === 'town' && ((z > 25 && Math.abs(x) < 21) || dist2(x, z, 28, 23) < 8 || dist2(x, z, 32, 6) < 6 || dist2(x, z, -13.5, -17) < 5 || dist2(x, z, 14, -17) < 5)) return false; // the fair, the crashed ship, the arch, the big book and the coin shop
    for (const [fx, fz, fr] of this.flat) if (dist2(x, z, fx, fz) < (this.id === 'town' ? 30 : this.id === 'arena' ? 27 : fr * 0.92) + pad) return false;
    return this.level < -50 || this.height(x, z) > this.level + 0.5;
  }
  buildDecor() {
    const R = seeded(this.g.seed * 91), D = DECOR[this.id], o = new THREE.Object3D(), out = this.g.edge === 'hill' || this.g.edge === 'peak' ? 24 : this.g.edge === 'mesa' ? 0 : 1;
    const inst = (parts, list, cast) => {
      const src = mk(parts); const put = (geo, mat, sh) => { const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { o.position.set(q[0], q[1], q[2]); o.rotation.set(0, q[3], 0); o.scale.set(q[4], q[4] * (q[5] || 1), q[4]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = sh; im.receiveShadow = sh; im.computeBoundingSphere(); this.scene.add(im); this.own.push(im); };
      if (src.geometry) put(src.geometry, MAT, cast); src.children.forEach(ch => put(ch.geometry, GLOW, false));
    };
    for (const [name, n, r, a, b] of D.solid) {
      const list = []; for (let tries = 0; list.length < n && tries < n * 14; tries++) {
        const d = Math.sqrt(R()) * (this.R + out), an = R() * TAU, x = Math.sin(an) * d, z = Math.cos(an) * d, s = lerp(a, b, R()), h = this.height(x, z); if (!this.clear(x, z, r * s) || h > 14) continue;
        if (this.cols.some(c => dist2(x, z, c[0], c[1]) < c[2] + r * s + 0.6)) continue;
        list.push([x, h - 0.12, z, R() * TAU, s, 0.85 + R() * 0.3]); this.addSolid(x, z, r * s);
      }
      if (list.length) inst(PROPS[name], list, true);
    }
    const [ga, gb, gn] = D.grass, count = Opt.high ? gn : Math.round(gn * 0.35), gl = [], blades = [0, 1, 2, 3].map(i => ['cone', [0.07, 0.6 + (i % 2) * 0.25, 3], [Math.sin(i * 1.7) * 0.18, 0.3, Math.cos(i * 1.7) * 0.18], i % 2 ? ga : gb, { r: [Math.cos(i * 1.7) * 0.25, 0, -Math.sin(i * 1.7) * 0.25] }]);
    for (let t = 0; gl.length < count && t < count * 4; t++) { const d = Math.sqrt(R()) * (this.R + 4), an = R() * TAU, x = Math.sin(an) * d, z = Math.cos(an) * d; if (this.pathDist(x, z) < 3 || (this.arena && dist2(x, z, this.arena.x, this.arena.z) < 21) || (this.id === 'town' && Math.hypot(x, z) < 9)) continue; const h = this.height(x, z); if (h < this.level + 0.4 || h > 9) continue; gl.push([x, h - 0.05, z, R() * TAU, 0.6 + R() * 0.8]); }
    if (gl.length) { const src = mk(blades), im = new THREE.InstancedMesh(src.geometry, grassMat, gl.length); gl.forEach((q, i) => { o.position.set(q[0], q[1], q[2]); o.rotation.set(0, q[3], 0); o.scale.setScalar(q[4]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.receiveShadow = true; im.computeBoundingSphere(); this.scene.add(im); this.own.push(im); }
    if (D.mark) {
      const m = MARKS[D.mark], b = this.g.edge === 'void' || this.g.edge === 'lava' ? -3 : this.height(...m.at) - 5, y = m.spin ? this.height(...m.at) - 0.3 : b; const mesh = this.place(m.parts, m.at[0], m.at[1], 0, 1, y); mesh.traverse(q => { if (!m.spin) { q.castShadow = false; } }); this.addSolid(m.at[0], m.at[1], m.r);
      if (m.spin) { const s = mk(m.spin.parts); s.position.set(m.at[0], y + m.spin.y, m.at[1] + m.spin.z); this.scene.add(s); this.spin.push([s, m.spin.s]); }
      if (this.g.edge === 'void') this.place([['cone', [26, 40, 9], [0, -20, 0], '#3a3358', { r: [Math.PI, 0, 0], s: [1.1, 1, 0.5] }]], m.at[0], m.at[1] - 3, 0, 1, y).castShadow = false;
    }
    if (this.arena) { // a ring of markers around the boss's ground
      const pr = { meadow: 'rock', noon: 'rock', desert: 'mesa', frost: 'icerock', forge: 'chimney', citadel: 'obelisk', glitch: 'pylon', hive: 'egg', mother: 'pylon', lastpage: 'column', far: 'shardrock' }[this.id], l = [];
      for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + 0.17; if (Math.abs(angDiff(a, 0)) < 0.3) continue; const x = this.arena.x + Math.sin(a) * 26, z = this.arena.z + Math.cos(a) * 26; l.push([x, this.height(x, z) - 0.2, z, a, pr === 'mesa' ? 0.7 : 1.5]); this.addSolid(x, z, 1.3); }
      inst(PROPS[pr], l, true);
    }
  }
  // Push a circle out of trees, rocks and the edge of the land.
  collide(p, r) {
    for (const c of this.cols) { const dx = p.x - c[0], dz = p.z - c[1], m = r + c[2]; if (dx < m && dx > -m && dz < m && dz > -m) { const d = Math.hypot(dx, dz); if (d < m) { const k = d > 0.001 ? m / d : 0; p.x = c[0] + (k ? dx * k : m); p.z = c[1] + dz * k; } } }
    const d = Math.hypot(p.x, p.z), lim = this.R - 2; if (d > lim) { p.x *= lim / d; p.z *= lim / d; }
  }
  update(dt, focus, cam) {
    this.t += dt; swayT.value = this.t; const su = this.sky.material.uniforms; su.t.value = this.t; su.tear.value = damp(su.tear.value, this.tear || 0, 1.2, dt);
    if (Math.abs(this.light - this.lightTo) > 0.002) this.applyLight(damp(this.light, this.lightTo, 0.9, dt));
    this.sky.position.copy(cam.position); this.sunMesh.position.copy(cam.position).addScaledVector(this.sunDir, 430); this.sunMesh.lookAt(cam.position);
    this.dir.target.position.copy(focus); this.dir.position.copy(focus).addScaledVector(this.lightDir, 55); this.dir.target.updateMatrixWorld();
    this.lamp.position.set(focus.x, focus.y + 2, focus.z);
    for (const s of this.spin) s[0].rotation.z += dt * s[1];
  }
  dispose() { for (const o of this.own) o.dispose(); this.dir.shadow.dispose && this.dir.shadow.dispose(); this.dir.dispose(); }
}
