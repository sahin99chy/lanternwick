// The living state of Lanternwick: where Wren stands, what he carries, what
// Bram and Maggie remember, and what happens when Wren arrives somewhere.
// A click never acts at once. It sets a pending errand and a walk target;
// the errand is resolved when Wren arrives, and a later click replaces it.
// Every use of an item counts as a try, wanted or not, which is why the
// try-count climbs even on the right combinations.

import {
  HOTSPOTS,
  RANKS,
  WALK_SPEED,
  BEAM_SPEED,
  CLIFF_START_X,
  ROOM_ENTRY_X,
  CLIFF_RETURN_X,
  BEST_KEY,
} from './config.js';
import { STORY, BRAM_STAGES, bramLine, wrongLine, bramTalk, examineText, rankFor } from './dialogue.js';
import { makeRng, range } from './random.js';
import { sfx } from './sound.js';

function freshFlags() {
  return {
    lureTaken: false,
    crowTraded: false,
    cupboardOpen: false,
    hasOil: false,
    crankOiled: false,
    crankWound: false,
    lampLit: false,
    readLog: false,
    lookedWindow: false,
    metBram: false,
  };
}

function freshState() {
  return {
    flags: freshFlags(),
    wren: { x: CLIFF_START_X, targetX: CLIFF_START_X, walking: false, facing: 1, bob: 0 },
    scene: 'cliff',
    inventory: ['key'],
    selected: null,
    dialogue: [],
    dialogueIndex: 0,
    currentLine: null,
    steps: 0,
    wrong: 0,
    won: false,
    winTimer: 0,
    beamAngle: 0,
    fleetStep: 0,
    talkCounts: [0, 0, 0, 0],
    examineCounts: {},
    pending: null,
    elapsed: 0,
  };
}

function seedParticles(seed) {
  const rng = makeRng(seed === undefined ? 20261207 : seed);
  const motes = [];
  for (let i = 0; i < 26; i++) {
    motes.push({
      x: range(rng, 10, 1270),
      y: range(rng, 20, 540),
      r: range(rng, 1.2, 3.2),
      drift: range(rng, 0.2, 0.8),
      phase: range(rng, 0, 6.28),
    });
  }
  const grain = [];
  for (let i = 0; i < 90; i++) {
    grain.push({
      x: range(rng, 0, 1280),
      y: range(rng, 0, 560),
      a: range(rng, 0.02, 0.07),
    });
  }
  const gulls = [];
  for (let i = 0; i < 4; i++) {
    gulls.push({
      x: range(rng, 0, 1280),
      y: range(rng, 40, 170),
      speed: range(rng, 18, 38),
      flap: range(rng, 0, 6.28),
    });
  }
  return { motes, grain, gulls };
}

export function createWorld(seed) {
  const seedValue = seed === undefined ? 20261207 : seed;
  const world = {
    state: freshState(),
    flags: null,
    motes: [],
    grain: [],
    gulls: [],
    step,
    reset,
    clickScene,
    clickInventory,
    advanceDialogue,
    hotspotAt,
    hotspotById,
    hotspots,
    storyStage,
  };
  world.flags = world.state.flags;
  const parts = seedParticles(seedValue);
  world.motes = parts.motes;
  world.grain = parts.grain;
  world.gulls = parts.gulls;
  return world;

  // -- derived -------------------------------------------------------------
  function storyStage() {
    const f = world.state.flags;
    return (f.hasOil ? 1 : 0) + (f.crankOiled ? 1 : 0) + (f.crankWound ? 1 : 0) + (f.lampLit ? 1 : 0);
  }

  function syncFleet() {
    world.state.fleetStep = Math.min(storyStage(), 3);
  }

  // -- dialogue ------------------------------------------------------------
  function say(line) {
    const s = world.state;
    s.dialogue = [line];
    s.dialogueIndex = 0;
    s.currentLine = line;
  }

  function advanceDialogue() {
    const s = world.state;
    if (!s.dialogue.length) return;
    s.dialogueIndex += 1;
    s.currentLine = s.dialogue[s.dialogueIndex] || null;
  }

  // -- lookup --------------------------------------------------------------
  function hotspots() {
    return HOTSPOTS[world.state.scene];
  }

  function hotspotAt(x, y) {
    for (const h of hotspots()) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function hotspotById(id) {
    for (const h of hotspots()) {
      if (h.id === id) return h;
    }
    return null;
  }

  // -- input ---------------------------------------------------------------
  function clickScene(x, y) {
    const s = world.state;
    const spot = hotspotAt(x, y);
    if (!spot) return null;
    s.pending = { id: spot.id, item: s.selected };
    s.selected = null;
    s.wren.targetX = spot.walkX;
    s.wren.facing = spot.walkX >= s.wren.x ? 1 : -1;
    if (Math.abs(spot.walkX - s.wren.x) < 2) {
      arrive();
    } else {
      s.wren.walking = true;
    }
    return spot;
  }

  function clickInventory(index) {
    const s = world.state;
    if (index >= 0 && index < s.inventory.length) {
      s.selected = s.inventory[index];
      sfx.click();
    }
    return index;
  }

  function reset() {
    world.state = freshState();
    world.flags = world.state.flags;
    const parts = seedParticles(seedValue);
    world.motes = parts.motes;
    world.grain = parts.grain;
    world.gulls = parts.gulls;
  }

  // -- time ----------------------------------------------------------------
  function step(dt, mode) {
    const s = world.state;
    s.elapsed += dt;
    if (s.wren.walking) {
      const target = s.wren.targetX;
      const gap = target - s.wren.x;
      const stride = WALK_SPEED * dt;
      if (Math.abs(gap) <= stride) {
        s.wren.x = target;
        s.wren.walking = false;
        s.wren.bob = 0;
        arrive();
      } else {
        s.wren.x += Math.sign(gap) * stride;
        s.wren.bob = Math.sin(s.elapsed * 14) * 2;
      }
    }
    if (s.won && mode === 'play') s.winTimer += dt;
    if (s.flags.lampLit) s.beamAngle += BEAM_SPEED * dt;
    for (const m of world.motes) {
      m.y += m.drift * dt * 3;
      m.x += Math.sin(s.elapsed * 0.4 + m.phase) * dt * 4;
      if (m.y > 560) m.y = 10;
      if (m.x < 0) m.x = 1280;
      if (m.x > 1280) m.x = 0;
    }
    for (const g of world.gulls) {
      g.x += g.speed * dt;
      if (g.x > 1330) g.x = -50;
    }
  }

  function arrive() {
    const s = world.state;
    const job = s.pending;
    s.pending = null;
    if (!job) return;
    resolve(job.id, job.item);
  }

  // -- the story -----------------------------------------------------------
  // Every resolution ends by showing one line. A puzzle step advances the
  // move count; any resolved use of an item counts as a try.
  function resolve(id, item) {
    const s = world.state;
    const f = s.flags;
    const useItem = () => { s.wrong += 1; };
    const progress = () => { s.steps += 1; syncFleet(); };

    if (s.scene === 'cliff') {
      if (id === 'sea') {
        s.examineCounts.sea = (s.examineCounts.sea || 0) + 1;
        say(STORY.sea);
        return;
      }
      if (id === 'flags') {
        s.examineCounts.flags = (s.examineCounts.flags || 0) + 1;
        say(STORY.flags);
        return;
      }
      if (id === 'rowboat') {
        if (!f.lureTaken) {
          f.lureTaken = true;
          s.inventory.push('lure');
          progress();
          say(STORY.rowboatTake);
          sfx.pickup();
        } else {
          say(STORY.rowboatEmpty);
        }
        return;
      }
      if (id === 'crow') {
        if (item === 'lure' && !f.crowTraded) {
          f.crowTraded = true;
          s.inventory = s.inventory.filter((it) => it !== 'lure');
          s.inventory.push('matches');
          progress();
          useItem();
          say(STORY.crowTrade);
          sfx.caw();
        } else if (f.crowTraded) {
          say(STORY.crowRemembers);
        } else if (item) {
          useItem();
          say(wrongLine('crow', item));
          sfx.wrong();
        } else {
          say(STORY.crowRefuse);
          sfx.caw();
        }
        return;
      }
      if (id === 'door') {
        s.scene = 'room';
        s.wren.x = ROOM_ENTRY_X;
        s.wren.targetX = ROOM_ENTRY_X;
        s.wren.walking = false;
        say(STORY.doorEnter);
        sfx.step();
        return;
      }
      return;
    }

    // The lamp room.
    if (id === 'window') {
      f.lookedWindow = true;
      s.examineCounts.window = (s.examineCounts.window || 0) + 1;
      say(STORY.sea);
      return;
    }
    if (id === 'lamp') {
      if (item === 'matches') {
        useItem();
        if (f.crankWound) {
          f.lampLit = true;
          s.won = true;
          progress();
          say(STORY.lampLights);
          sfx.light();
          sfx.win();
          keepBest();
        } else {
          say(STORY.matchesOnLampEarly);
          sfx.wrong();
        }
        return;
      }
      if (item === 'oil') {
        useItem();
        say(STORY.oilOnLamp);
        sfx.wrong();
        return;
      }
      if (item) {
        useItem();
        say(wrongLine('lamp', item));
        sfx.wrong();
        return;
      }
      s.examineCounts.lamp = (s.examineCounts.lamp || 0) + 1;
      say(examineText('lamp', s));
      return;
    }
    if (id === 'bram') {
      if (item) {
        useItem();
        say(wrongLine('bram', item));
        sfx.wrong();
        return;
      }
      f.metBram = true;
      say(bramTalk(s));
      sfx.talk();
      return;
    }
    if (id === 'crank') {
      if (item === 'oil') {
        if (!f.crankOiled) {
          f.crankOiled = true;
          progress();
          useItem();
          say(STORY.crankOiled);
          sfx.oil();
        } else {
          say(examineText('crank', s));
        }
        return;
      }
      if (item) {
        useItem();
        say(wrongLine('crank', item));
        sfx.wrong();
        return;
      }
      if (!f.crankOiled) {
        s.examineCounts.crank = (s.examineCounts.crank || 0) + 1;
        say(STORY.crankExamine);
        return;
      }
      if (!f.crankWound) {
        f.crankWound = true;
        progress();
        say(STORY.crankWound);
        sfx.wind();
        return;
      }
      s.examineCounts.crank = (s.examineCounts.crank || 0) + 1;
      say(STORY.crankWoundExamine);
      return;
    }
    if (id === 'cupboard') {
      if (!f.cupboardOpen) {
        if (item === 'key') {
          f.cupboardOpen = true;
          progress();
          useItem();
          say(STORY.cupboardUnlock);
          sfx.unlock();
        } else if (item) {
          useItem();
          say(wrongLine('cupboard', item));
          sfx.wrong();
        } else {
          say(STORY.cupboardLocked);
        }
        return;
      }
      if (!f.hasOil) {
        f.hasOil = true;
        s.inventory.push('oil');
        progress();
        say(STORY.takeOil);
        sfx.pickup();
        return;
      }
      say(STORY.cupboardEmpty);
      return;
    }
    if (id === 'logbook') {
      f.readLog = true;
      s.examineCounts.logbook = (s.examineCounts.logbook || 0) + 1;
      say(STORY.logbook);
      return;
    }
    if (id === 'stairs') {
      s.scene = 'cliff';
      s.wren.x = CLIFF_RETURN_X;
      s.wren.targetX = CLIFF_RETURN_X;
      s.wren.walking = false;
      say(STORY.stairsDown);
      sfx.step();
      return;
    }
  }

  function keepBest() {
    const s = world.state;
    const rank = rankFor(s.steps);
    try {
      const stored = window.localStorage.getItem(BEST_KEY);
      if (!stored) {
        window.localStorage.setItem(BEST_KEY, rank.title);
        return;
      }
      const order = RANKS.map((r) => r.title);
      const oldIndex = order.indexOf(stored);
      const newIndex = order.indexOf(rank.title);
      if (newIndex >= 0 && (oldIndex < 0 || newIndex < oldIndex)) {
        window.localStorage.setItem(BEST_KEY, rank.title);
      }
    } catch (err) {
      // Best-rank memory is a nicety, never a failure.
    }
  }
}

// Put a fresh world into one of the four named shot states the tests open
// with ?shot= in the address, so a screenshot can be taken without playing
// the whole night first. Each state is exactly what a real playthrough
// would have reached at that moment: the same flags, steps, bag and line.
// 'start' needs no staging: a fresh world already is the title card.
// Returns true when the name was a staged shot, false otherwise.
export function stageWorld(world, name) {
  const s = world.state;
  const f = s.flags;
  function show(line) {
    s.dialogue = [line];
    s.dialogueIndex = 0;
    s.currentLine = line;
  }
  function stand(x) {
    s.wren.x = x;
    s.wren.targetX = x;
    s.wren.walking = false;
    s.wren.bob = 0;
    s.wren.facing = 1;
  }
  if (name === 'play') {
    // The lamp room, oil in hand, Bram mid-sentence: four moves in.
    s.scene = 'room';
    f.lureTaken = true;
    f.crowTraded = true;
    f.cupboardOpen = true;
    f.hasOil = true;
    f.metBram = true;
    s.inventory = ['key', 'matches', 'oil'];
    s.selected = null;
    s.steps = 4;
    s.wrong = 0;
    s.talkCounts = [0, 1, 0, 0];
    s.fleetStep = 1;
    s.pending = null;
    stand(745);
    show(bramLine(BRAM_STAGES[1][0]));
    return true;
  }
  if (name === 'cliff') {
    // The cliff path, lure just taken, Maggie refusing the empty-handed ask.
    s.scene = 'cliff';
    f.lureTaken = true;
    s.inventory = ['key', 'lure'];
    s.selected = null;
    s.steps = 1;
    s.wrong = 0;
    s.fleetStep = 0;
    s.pending = null;
    stand(765);
    show(STORY.crowRefuse);
    return true;
  }
  if (name === 'end') {
    // The lamp lit and the win card up: seven moves, True Keeper.
    s.scene = 'room';
    f.lureTaken = true;
    f.crowTraded = true;
    f.cupboardOpen = true;
    f.hasOil = true;
    f.crankOiled = true;
    f.crankWound = true;
    f.lampLit = true;
    f.metBram = true;
    s.inventory = ['key', 'matches', 'oil'];
    s.selected = null;
    s.steps = 7;
    s.wrong = 0;
    s.talkCounts = [0, 1, 0, 0];
    s.fleetStep = 3;
    s.won = true;
    s.winTimer = 1.5;
    s.beamAngle = 1.2;
    s.pending = null;
    stand(640);
    show(STORY.lampLights);
    return true;
  }
  return false;
}
