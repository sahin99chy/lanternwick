// Every word anyone says in Lanternwick.
// Bram's talk lines change as the lamp job moves forward: there is one small
// set of lines per story stage, and talking to him walks through the set for
// the stage the game is in, then repeats its last line. The other lines are
// fixed story beats. Wrong combinations get short story answers of their own.

import { RANKS } from './config.js';

function say(speaker, text) {
  return { speaker, text };
}

export function wrenLine(text) {
  return say('Wren', text);
}

export function bramLine(text) {
  return say('Old Bram', text);
}

export function maggieLine(text) {
  return say('Maggie', text);
}

// Fixed story beats, keyed by what happened.
export const STORY = {
  sea: wrenLine('Three lights on the water, far off. The fleet, feeling its way home along the rocks. They will look for our light first.'),
  flags: wrenLine('The signal flags, snapping in the wind: red for the fleet, gold for the harbour. Bram flies them every festival night.'),
  rowboatTake: wrenLine('A brass lure, bright as a coin. Maggie the crow has been eyeing my pockets all evening. She will want this.'),
  rowboatEmpty: wrenLine('The old rowboat, empty now. The lure is gone, and so is Maggie’s patience with me.'),
  crowRefuse: maggieLine('Caw. (Maggie holds the matchbox tighter and looks at your empty hands. Something shiny, she seems to say. Then we talk.)'),
  crowTrade: maggieLine('Caw! (Maggie snatches the lure, drops the matchbox at your feet, and struts off along the post, very pleased with herself.)'),
  crowRemembers: maggieLine('Caw. (Maggie turns the lure over in her claws and pretends not to know you. A bargain is a bargain.)'),
  doorEnter: wrenLine('Inside, out of the wind. The lamp room smells of oil and old wood, and Bram is waiting by the lamp.'),
  stairsDown: wrenLine('Down the winding stair, back out to the cliff path. The wind has not let up at all.'),
  lampExamine: wrenLine('The great lamp. Cold as a stone, dark as the sea at midnight. The fleet is out there, and this is the only light they trust.'),
  cupboardLocked: wrenLine('Locked. The key is in my pocket, though. Bram gave it to me this morning.'),
  cupboardUnlock: bramLine('That’s the way. Take the oil can, and mind you don’t spill it on my good rug.'),
  takeOil: wrenLine('The oil can, heavy and warm from the cupboard. The crank will drink this gladly.'),
  oilOnLamp: wrenLine('The lamp’s reservoir is full enough. It is the crank that is thirsty.'),
  crankOiled: bramLine('Ahh, listen to her. No grinding, no complaining. She’s ready to turn now.'),
  crankWound: bramLine('There she goes! Round and round, like the old days. You’ve got the touch, Wren.'),
  lampLights: bramLine('The light! The light is back! Oh, Wren, look at her burn. The fleet will see us from ten miles out.'),
  logbook: wrenLine('Bram’s logbook, open at tonight’s page. His handwriting leans like a drunk sailor: “Oil the crank before you strike the match, or the flame will starve.”'),
  crankExamine: wrenLine('The crank. Salt has furred its teeth green, and it will not budge. Bram says it seized in the storm.'),
  crankOiledExamine: wrenLine('The crank, oiled and gleaming. It turns smooth as butter now. All it needs is a good winding.'),
  crankWoundExamine: wrenLine('The crank, wound tight and ready. The lens is turning. Now for the match.'),
  lampReadyExamine: wrenLine('The great lamp, oiled and wound and waiting. One struck match and the fleet comes home.'),
  keyOnCrow: wrenLine('The key turns nothing here.'),
  matchesOnBram: bramLine('Bram raises an eyebrow. “I’m old, Wren, not flammable.”'),
  matchesOnLampEarly: wrenLine('Not yet. The lens isn’t turning, and a flame would burn one spot and crack the glass. Oil the crank first.'),
  cupboardEmpty: wrenLine('The cupboard stands open and empty. The oil can is in my hands now, where it belongs.'),
  lampLitExamine: wrenLine('The great lamp, burning bright and steady. The fleet will see us from ten miles out.'),
};

// Bram's talk sets, one per story stage. Stage 0 is the start of the night,
// stage 1 is oil in hand, stage 2 is the crank oiled, stage 3 is the crank
// wound. Talking walks through a stage's set, then stays on its last line.
export const BRAM_STAGES = [
  [
    'You felt it too, then. The light went out with the storm, and the fleet comes home tonight.',
    'The crank seized in the salt air, and the oil can is locked in the cupboard. The key is in your pocket, Wren. I gave it to you this morning, remember?',
    'Read the logbook if your memory needs a nudge. I wrote the order down years ago, when my own hands still worked.',
    'And if Maggie the crow has my matchbox again, she will trade for something shiny. She always does.',
  ],
  [
    'There it is. The crank drinks oil the way I drink tea: slowly, and all at once.',
    'Pour it steady, Wren. The crank has waited all evening for a drink.',
    'Mind you oil the teeth, not the floor. The floor has had enough oil for one lifetime.',
  ],
  [
    'Listen to her. No grinding now. Give the crank a good turn and the lens will follow.',
    'I oiled that crank the winter you were born, and it has held a grudge ever since. Turn it like you mean it.',
    'One good turn and she will sing. You will hear it in the walls.',
  ],
  [
    'She turns! Oh, she turns. Now the match, Wren. Strike it on the lamp, and do not blink.',
    'Steady hands now. The fleet is out there waiting on one small flame.',
    'When she catches, step back and watch the dark run away. It is the best sight on this coast.',
  ],
];

// Short story answers for the wrong item on the wrong thing. These are all
// new lines written for the combinations the main path never uses.
export const WRONG_LINES = {
  'bram:key': bramLine('Bram pats his pockets. “That key opens the cupboard, Wren, not old men.”'),
  'bram:matches': STORY.matchesOnBram,
  'bram:oil': bramLine('Bram waves the oil can away. “Save it for the crank. I am oiled enough as it is.”'),
  'bram:lure': bramLine('Bram squints at the lure. “Pretty thing. Maggie would trade her own tail for it.”'),
  'crow:key': wrenLine('The key turns nothing here.'),
  'crow:oil': wrenLine('Maggie eyes the oil can, unimpressed. She wants something shiny, not something greasy.'),
  'crow:matches': wrenLine('Maggie hops back from the matches. She has the matchbox already, and she knows it.'),
  'lamp:key': wrenLine('The key does not fit the lamp. The lamp needs a flame, not a lock.'),
  'lamp:oil': STORY.oilOnLamp,
  'lamp:lure': wrenLine('The lure dangles by the lamp glass. The fleet will not follow a fishing lure home.'),
  'crank:key': wrenLine('The key will not turn the crank. It needs oil first, then a strong arm.'),
  'crank:matches': wrenLine('A match will not turn the crank, and striking one here would only waste it.'),
  'crank:lure': wrenLine('The lure catches on the crank teeth for a moment, then slips free. Not the tool for this.'),
  'cupboard:matches': wrenLine('The matches will not open a locked cupboard. The key is in my pocket.'),
  'cupboard:oil': wrenLine('The oil can is no key. The cupboard stays locked until I use the brass key.'),
  'cupboard:lure': wrenLine('The lure is not a key, however shiny it is. The cupboard wants brass of another kind.'),
  'door:key': wrenLine('The door is not locked. No key needed, just a push.'),
  'door:oil': wrenLine('The door hinges are fine. Save the oil for the crank.'),
  'door:matches': wrenLine('No need for a match out here. The moon lights the path well enough.'),
  'door:lure': wrenLine('The lure will not open the door. Doors open with hands, not bait.'),
};

export function wrongLine(hotspotId, itemId) {
  const hit = WRONG_LINES[hotspotId + ':' + itemId];
  if (hit) return hit;
  return wrenLine('That does nothing here. Some other thing wants this more.');
}

// Pick Bram's next line for the current story stage, counting the talk in
// this stage's slot so each stage starts at its own first line. The stage
// comes from how much of the lamp job is done: oil in hand, crank oiled,
// crank wound, lamp lit.
export function bramTalk(state) {
  const f = state.flags;
  const stage = (f.hasOil ? 1 : 0) + (f.crankOiled ? 1 : 0) + (f.crankWound ? 1 : 0) + (f.lampLit ? 1 : 0);
  const capped = Math.min(stage, BRAM_STAGES.length - 1);
  const set = BRAM_STAGES[capped];
  const slot = Math.min(capped, state.talkCounts.length - 1);
  const count = state.talkCounts[slot] || 0;
  const index = Math.min(count, set.length - 1);
  state.talkCounts[slot] = count + 1;
  return bramLine(set[index]);
}

// The examine line for a hotspot, with the ones that change as the night
// goes on picked from the current state.
export function examineText(id, state) {
  const f = state.flags;
  if (id === 'sea' || id === 'window') return STORY.sea;
  if (id === 'flags') return STORY.flags;
  if (id === 'rowboat') return f.lureTaken ? STORY.rowboatEmpty : STORY.rowboatTake;
  if (id === 'lamp') {
    if (f.lampLit) return STORY.lampLitExamine;
    if (f.crankWound) return STORY.lampReadyExamine;
    return STORY.lampExamine;
  }
  if (id === 'crank') {
    if (f.crankWound) return STORY.crankWoundExamine;
    if (f.crankOiled) return STORY.crankOiledExamine;
    return STORY.crankExamine;
  }
  if (id === 'cupboard') {
    if (f.cupboardOpen) return f.hasOil ? STORY.cupboardEmpty : STORY.takeOil;
    return STORY.cupboardLocked;
  }
  if (id === 'logbook') return STORY.logbook;
  return null;
}

export function rankFor(steps) {
  for (const rank of RANKS) {
    if (steps <= rank.max) return rank;
  }
  return RANKS[RANKS.length - 1];
}
