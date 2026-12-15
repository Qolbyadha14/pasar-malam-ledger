// Pasar Malam — The Night Market Ledger: scene and difference tables.
// One render function draws both panels; a difference is data, and the
// right panel applies exactly the flags listed here. Nothing else drifts.

export const VIEW = { w: 1280, h: 720 };
export const PANEL = { w: 580, h: 540, y: 92, leftX: 34, rightX: 666 };
export const SCORE = { find: 100, wrong: -25, hint: -50, timeBonusPerSecond: 2 };
export const HINTS_PER_GAME = 3;

// x/y are panel-local centres; r is the generous click radius (and the
// marker ring radius). Every altered element is at least ~26px across.
export const SCENES = [
  {
    id: 'gerbang',
    name: 'Scene 1 · Gerbang Senja',
    subtitle: 'The gate at dusk — five things have wandered',
    sky: ['#1b2350', '#4a2a63', '#b8524f'],
    ground: '#3a2440',
    accent: '#ffb84d',
    timeLimit: 120,
    differences: [
      { id: 'lantern-gone', label: 'a paper lantern vanished from the string', x: 168, y: 118, r: 34 },
      { id: 'clock-hands', label: 'the tower clock jumped an hour and a half', x: 82, y: 176, r: 36 },
      { id: 'sign-letter', label: 'the sate sign lost its last letter', x: 128, y: 338, r: 40 },
      { id: 'balloon-count', label: 'one balloon slipped its string', x: 492, y: 300, r: 38 },
      { id: 'cat-gone', label: 'the market cat left its crate', x: 318, y: 486, r: 38 },
    ],
  },
  {
    id: 'lapak',
    name: 'Scene 2 · Lapak Tengah',
    subtitle: 'The middle stalls — seven quiet changes',
    sky: ['#101c46', '#33265e', '#7c3a63'],
    ground: '#2e1f3d',
    accent: '#ffd166',
    timeLimit: 150,
    differences: [
      { id: 'star-lantern', label: 'a round lantern became a star', x: 228, y: 104, r: 34 },
      { id: 'moon-full', label: 'the crescent moon filled itself in', x: 512, y: 74, r: 36 },
      { id: 'umbrella-shape', label: 'the kopi umbrella changed its stripes and point', x: 300, y: 292, r: 44 },
      { id: 'price-board', label: 'the kopi price quietly rose', x: 356, y: 382, r: 36 },
      { id: 'jar-count', label: 'a spice jar left the sate counter', x: 178, y: 424, r: 34 },
      { id: 'cabin-shape', label: 'a ferris cabin turned from round to square', x: 392, y: 245, r: 36 },
      { id: 'kite-gone', label: 'the toy kite fell from its pole', x: 528, y: 368, r: 36 },
    ],
  },
  {
    id: 'bianglala',
    name: 'Scene 3 · Bianglala & Jam',
    subtitle: 'The wheel and the clock — nine, and the night is deep',
    sky: ['#0a1233', '#241a4d', '#55295c'],
    ground: '#241832',
    accent: '#ffcf87',
    timeLimit: 180,
    differences: [
      { id: 'big-star', label: 'the brightest star went out', x: 196, y: 66, r: 32 },
      { id: 'lantern-gone', label: 'a paper lantern vanished from the string', x: 396, y: 122, r: 34 },
      { id: 'clock-hands', label: 'the tower clock jumped an hour and a half', x: 82, y: 176, r: 36 },
      { id: 'window-dark', label: 'a lit window went dark and shuttered', x: 150, y: 252, r: 34 },
      { id: 'sign-letter', label: 'the sate sign lost its last letter', x: 128, y: 338, r: 40 },
      { id: 'umbrella-shape', label: 'the kopi umbrella changed its stripes and point', x: 300, y: 292, r: 44 },
      { id: 'balloon-count', label: 'one balloon slipped its string', x: 492, y: 300, r: 38 },
      { id: 'cat-moved', label: 'the market cat moved to the other crate', x: 352, y: 486, r: 58 },
      { id: 'jar-count', label: 'a spice jar left the sate counter', x: 178, y: 424, r: 34 },
    ],
  },
];

export const TOTAL_DIFFERENCES = SCENES.reduce((n, s) => n + s.differences.length, 0);
