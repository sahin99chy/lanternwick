// Lanternwick bootstrap: wire the world, the painter and the input together,
// run the clock, and expose the small debug hook the play tests read.
// Opened with one of the four still-shot names in the address, the game
// instead paints one still title frame and stays out of the way. A bare
// shot name (play, start, cliff, end) pre-stages the night to that moment
// and stays playable, with the seed (when given) fixing the dust, gulls
// and motes for that load.

import { STATUS_TEXT, WIN_DELAY } from './config.js';
import { createWorld, stageWorld } from './world.js';
import { createRenderer } from './render.js';
import { attachInput } from './input.js';
import { isStillMode, stagedShotName } from './shots.js';
import { isMuted } from './sound.js';

const canvas = document.querySelector('#game');
const statusEl = document.querySelector('#status');

// A seed in the address fixes the sky for a reproducible load.
function seedFromAddress() {
  try {
    const raw = new URLSearchParams(window.location.search).get('seed');
    const n = raw === null ? NaN : Number(raw);
    return Number.isFinite(n) ? n : undefined;
  } catch (err) {
    return undefined;
  }
}

const world = createWorld(seedFromAddress());

// A bare shot name in the address pre-stages the night to that moment:
// the lamp room with Bram talking, the cliff with Maggie refusing, or the
// lamp lit and the win card up. The game stays live and playable.
const staged = stagedShotName();
if (staged) stageWorld(world, staged);

const renderer = createRenderer(canvas);

const ui = {
  mode: 'title',
  labelsOn: true,
  helpOpen: false,
  hover: null,
  hoverX: 0,
  hoverY: 0,
  focusId: null,
  muted: isMuted(),
};

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

const controls = {
  start() {
    ui.mode = 'play';
    ui.helpOpen = false;
    setStatus(STATUS_TEXT.play);
  },
  again() {
    world.reset();
    ui.mode = 'play';
    ui.helpOpen = false;
    ui.focusId = null;
    setStatus(STATUS_TEXT.play);
  },
  togglePause() {
    if (ui.mode === 'play') ui.mode = 'paused';
    else if (ui.mode === 'paused') ui.mode = 'play';
  },
  setStatus,
};

const still = isStillMode();

if (!still) {
  if (staged === 'end') {
    ui.mode = 'win';
    setStatus('The light is back. You lit the lamp in ' + world.state.steps + ' moves.');
  } else if (staged === 'play' || staged === 'cliff') {
    ui.mode = 'play';
    setStatus(STATUS_TEXT.play);
  } else {
    setStatus(STATUS_TEXT.title);
  }
  attachInput(canvas, world, ui, controls);
  window.__lanternwick = {
    world,
    screen() {
      return ui.mode;
    },
  };
}

let last = performance.now();
let shotReady = false;
function frame(now) {
  const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
  last = now;
  world.step(dt, ui.mode);
  if (world.state.won && ui.mode === 'play' && world.state.winTimer >= WIN_DELAY) {
    ui.mode = 'win';
    setStatus('The light is back. You lit the lamp in ' + world.state.steps + ' moves.');
  }
  renderer.render(world, ui);
  // The first painted frame is the shot: tell the play tests the picture
  // is ready to capture. Set on every load, staged or plain.
  if (!shotReady) {
    shotReady = true;
    try {
      window.__shotReady = true;
    } catch (err) {
      // The flag is a nicety for the tests, never a failure.
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
