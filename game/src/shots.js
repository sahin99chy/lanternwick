// The four screenshots Lanternwick hands in, and the still-frame mode the
// game enters when it is opened with one of those four shot names in the
// address. A still frame is a living picture, not a playable game: the
// lamp-room clock keeps ticking so the gulls and dust drift, but no input
// is attached, no debug hook is installed, and the status line is left
// empty. Every still name opens the same title picture; the played shots
// are driven by hand. Any other shot value in the address (the tests open
// ?shot=play&seed=7 for a live seeded game) is NOT a still: it loads the
// normal playable game.

export const SHOTS = [
  { name: '1-play', shows: 'The lamp room, Bram talking, three things in the bag.' },
  { name: '2-start', shows: 'The title card over the cliff path at dusk.' },
  { name: '3-cliff', shows: 'The cliff path, Maggie refusing, the lure in hand.' },
  { name: '4-end', shows: 'The lamp lit and the win card over the room.' },
];

export function describeShot(name) {
  for (const shot of SHOTS) {
    if (shot.name === name) return shot;
  }
  return null;
}

// The still shot name from the address, if the game was opened for one of
// the four catalogued still frames. Any other shot value is not a still.
export function stillShotName() {
  try {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    return shot && describeShot(shot) ? shot : null;
  } catch (err) {
    return null;
  }
}

export function isStillMode() {
  return stillShotName() !== null;
}

// The four live staged states the tests open with a bare shot name:
// play, start, cliff and end. Unlike the still frames above, these are
// playable games pre-staged to a moment of the night, with the debug hook
// installed, so the tests can screenshot a state and then keep playing.
export const STAGED_SHOTS = ['play', 'start', 'cliff', 'end'];

export function stagedShotName() {
  try {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    return shot && STAGED_SHOTS.indexOf(shot) >= 0 ? shot : null;
  } catch (err) {
    return null;
  }
}
