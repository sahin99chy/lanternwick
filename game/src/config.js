// Static data for Lanternwick: the stage size, the palette, the hotspots,
// the inventory items, the win ranks and the fixed screen text.
// Nothing in here moves; the story logic lives in world.js and dialogue.js.

export const VIEW = { w: 1280, h: 720 };

export const PALETTE = {
  creamWall: '#f3e5c3',
  creamWallShade: '#e9d5ac',
  floorBrown: '#7a4a28',
  floorDark: '#5f3a1e',
  floorLine: '#4c2e16',
  woodDark: '#4a2c14',
  woodMid: '#6b4423',
  woodLight: '#8a5a33',
  tealDeep: '#123f4a',
  tealSea: '#14505c',
  tealSky: '#16424e',
  tealSkyTop: '#0f323d',
  tealWindow: '#1d6e7a',
  duskOrange: '#e08a3c',
  towerBrick: '#c96a2b',
  towerShade: '#a85420',
  towerBand: '#f3e5c3',
  gold: '#f2b705',
  goldDeep: '#c9962e',
  amber: '#e8a317',
  ember: '#e07840',
  ink: '#241a12',
  inkSoft: '#3a2c1c',
  paper: '#f7efd8',
  paperDim: '#d8c9a4',
  bramBlue: '#2f6b8a',
  bramBlueDark: '#23506a',
  crowBlack: '#1c1a18',
  matchRed: '#c93a2e',
  dialogBg: '#241a12',
  panelBg: 'rgba(36, 26, 18, 0.92)',
  dimVeil: 'rgba(10, 8, 6, 0.62)',
};

export const FONTS = {
  title: "700 64px 'Varela Round', 'Trebuchet MS', sans-serif",
  panelTitle: "700 46px 'Varela Round', 'Trebuchet MS', sans-serif",
  heading: "700 30px 'Varela Round', 'Trebuchet MS', sans-serif",
  body: "400 26px 'Nunito Sans', 'Trebuchet MS', sans-serif",
  bodySmall: "400 22px 'Nunito Sans', 'Trebuchet MS', sans-serif",
  speaker: "700 24px 'Nunito Sans', 'Trebuchet MS', sans-serif",
  label: "700 20px 'Nunito Sans', 'Trebuchet MS', sans-serif",
  tiny: "700 17px 'Nunito Sans', 'Trebuchet MS', sans-serif",
  itemName: "700 15px 'Nunito Sans', 'Trebuchet MS', sans-serif",
  hint: "400 20px 'Nunito Sans', 'Trebuchet MS', sans-serif",
};

// Hotspots are rectangles in the 1280x720 stage space. walkX is where Wren
// stops before acting. The order is the order Tab cycles through them.
export const HOTSPOTS = {
  cliff: [
    { id: 'door', label: 'the lighthouse door', verb: 'Go through', x: 980, y: 150, w: 130, h: 350, walkX: 1045 },
    { id: 'crow', label: 'Maggie the crow', verb: 'Talk to', x: 700, y: 110, w: 130, h: 150, walkX: 765 },
    { id: 'rowboat', label: 'the rowboat', verb: 'Look in', x: 110, y: 380, w: 230, h: 120, walkX: 225 },
    { id: 'flags', label: 'the signal flags', verb: 'Look at', x: 420, y: 80, w: 200, h: 130, walkX: 520 },
    { id: 'sea', label: 'the sea', verb: 'Look at', x: 30, y: 230, w: 270, h: 170, walkX: 165 },
  ],
  room: [
    { id: 'window', label: 'the window', verb: 'Look out of', x: 196, y: 76, w: 238, h: 236, walkX: 315 },
    { id: 'lamp', label: 'the great lamp', verb: 'Look at', x: 548, y: 64, w: 184, h: 286, walkX: 640 },
    { id: 'bram', label: 'Old Bram', verb: 'Talk to', x: 792, y: 188, w: 138, h: 312, walkX: 745 },
    { id: 'crank', label: 'the crank', verb: 'Turn', x: 1008, y: 176, w: 132, h: 168, walkX: 1074 },
    { id: 'cupboard', label: 'the cupboard', verb: 'Open', x: 28, y: 296, w: 142, h: 204, walkX: 130 },
    { id: 'logbook', label: 'the logbook', verb: 'Read', x: 1152, y: 336, w: 112, h: 164, walkX: 1180 },
    { id: 'stairs', label: 'the stairs down', verb: 'Go down', x: 200, y: 516, w: 130, h: 40, walkX: 265 },
  ],
};

export const ITEMS = {
  key: { name: 'Brass Key' },
  lure: { name: 'Brass Lure' },
  matches: { name: 'Matches' },
  oil: { name: 'Oil Can' },
};

export const ITEM_ORDER = ['key', 'lure', 'matches', 'oil'];

export const RANKS = [
  { max: 7, title: 'True Keeper of the Light', blurb: 'Seven moves, no wasted motion. Bram is already telling the fleet about you.' },
  { max: 10, title: 'Steady Hand of the Light', blurb: 'A few extra steps, but the lamp burns all the same. The fleet will not mind the wait.' },
  { max: Infinity, title: 'Friend of the Fleet', blurb: 'You took the long way round, and the light is lit at last. That is what counts tonight.' },
];

export const TITLE_CARD = {
  name: 'LANTERNWICK',
  tag: 'A point-and-click tale of one dark lamp',
  story: [
    'The night the light went out.',
    'The fishing fleet comes home tonight, and the great lamp of Lanternwick is dark.',
    'Mind the crow, mind the crank, and light the lamp.',
  ],
  begin: 'Click or press Space to begin',
};

export const WIN_CARD = {
  title: 'The Light Is Back',
  body: 'The beam sweeps out over the black water, and far below, the fleet turns toward home.',
  again: 'Click or press Space to play again',
};

export const HINTS = {
  dialogue: 'Click a thing to look at it, talk to it, or use it. The fleet is coming home tonight.',
  inventory: 'Click an item to pick it up, then click a thing to use it on.',
};

export const STATUS_TEXT = {
  title: 'Lanternwick. Press Space or click to start.',
  play: 'Playing. Maggie the crow has the matches. The lamp is dark and the fleet comes home tonight.',
};

export const BEST_KEY = 'lanternwick.best';
export const MUTE_KEY = 'lanternwick.muted';

export const WALK_SPEED = 320;
export const WIN_DELAY = 1.4;
export const BEAM_SPEED = 0.38;
export const CLIFF_START_X = 320;
export const ROOM_ENTRY_X = 640;
export const CLIFF_RETURN_X = 1045;

// Layout of the painted interface, in stage space.
export const LAYOUT = {
  dialogBar: { x: 40, y: 566, w: 1200, h: 84, r: 14 },
  inventoryBar: { y: 652, h: 68 },
  slot: { w: 88, h: 60, gap: 7, y: 656, spacing: 95 },
  helpButton: { x: 1130, y: 21, r: 21 },
  soundButton: { x: 1206, y: 21, r: 21 },
  titlePanel: { x: 230, y: 128, w: 820, h: 340, r: 18 },
  winPanel: { x: 290, y: 180, w: 700, h: 360, r: 18 },
  pausePanel: { x: 440, y: 260, w: 400, h: 170, r: 18 },
  helpPanel: { x: 330, y: 150, w: 620, h: 400, r: 18 },
};
