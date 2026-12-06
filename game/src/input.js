// Mouse and keyboard for Lanternwick.
// Clicks are translated from screen pixels into the 1280x720 stage, then
// routed: the two round buttons at the top, the inventory strip, the
// dialogue bar, or a hotspot in the scene. Keys cover the same ground for
// players who prefer them. The mode (title / play / paused / win) lives in
// the ui object main.js owns; this file only asks the controls to change it.

import { VIEW, LAYOUT } from './config.js';
import { toggleMuted } from './sound.js';

function stagePoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.w, rect.height / VIEW.h);
  const ox = (rect.width - VIEW.w * scale) / 2;
  const oy = (rect.height - VIEW.h * scale) / 2;
  return {
    x: (clientX - rect.left - ox) / scale,
    y: (clientY - rect.top - oy) / scale,
  };
}

function slotRects(count) {
  const out = [];
  const s = LAYOUT.slot;
  for (let i = 0; i < count; i++) {
    const cx = VIEW.w / 2 + (i - (count - 1) / 2) * s.spacing;
    out.push({ x: cx - s.w / 2, y: s.y, w: s.w, h: s.h, index: i });
  }
  return out;
}

function insideCircle(px, py, c) {
  const dx = px - c.x;
  const dy = py - c.y;
  return dx * dx + dy * dy <= c.r * c.r;
}

export function attachInput(canvas, world, ui, controls) {
  function virtual(e) {
    return stagePoint(canvas, e.clientX, e.clientY);
  }

  function routeClick(e) {
    const p = virtual(e);
    const mode = ui.mode;
    if (mode === 'title') {
      controls.start();
      return;
    }
    if (mode === 'win') {
      controls.again();
      return;
    }
    if (mode === 'paused') return;
    if (mode !== 'play') return;

    if (ui.helpOpen) {
      ui.helpOpen = false;
      return;
    }
    if (insideCircle(p.x, p.y, LAYOUT.helpButton)) {
      ui.helpOpen = true;
      return;
    }
    if (insideCircle(p.x, p.y, LAYOUT.soundButton)) {
      ui.muted = toggleMuted();
      return;
    }
    for (const slot of slotRects(world.state.inventory.length)) {
      if (p.x >= slot.x && p.x <= slot.x + slot.w && p.y >= slot.y && p.y <= slot.y + slot.h) {
        world.clickInventory(slot.index);
        return;
      }
    }
    const bar = LAYOUT.dialogBar;
    if (p.x >= bar.x && p.x <= bar.x + bar.w && p.y >= bar.y && p.y <= bar.y + bar.h) {
      world.advanceDialogue();
      return;
    }
    world.clickScene(p.x, p.y);
  }

  canvas.addEventListener('click', routeClick);

  canvas.addEventListener('mousemove', (e) => {
    const p = virtual(e);
    ui.hoverX = p.x;
    ui.hoverY = p.y;
    if (ui.mode !== 'play') {
      ui.hover = null;
      canvas.style.cursor = 'default';
      return;
    }
    const spot = world.hotspotAt(p.x, p.y);
    ui.hover = spot;
    let over = !!spot;
    if (!over) {
      for (const slot of slotRects(world.state.inventory.length)) {
        if (p.x >= slot.x && p.x <= slot.x + slot.w && p.y >= slot.y && p.y <= slot.y + slot.h) {
          over = true;
          break;
        }
      }
    }
    if (!over && (insideCircle(p.x, p.y, LAYOUT.helpButton) || insideCircle(p.x, p.y, LAYOUT.soundButton))) {
      over = true;
    }
    canvas.style.cursor = over ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    ui.hover = null;
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (ui.mode === 'title') controls.start();
      else if (ui.mode === 'win') controls.again();
      else if (ui.mode === 'paused') controls.togglePause();
      else if (ui.mode === 'play') world.advanceDialogue();
      return;
    }
    if (e.code === 'KeyP') {
      if (ui.mode === 'play' || ui.mode === 'paused') controls.togglePause();
      return;
    }
    if (e.code === 'Escape') {
      if (ui.mode !== 'play') return;
      if (world.state.selected) {
        world.state.selected = null;
      } else {
        controls.togglePause();
      }
      return;
    }
    if (e.code === 'KeyH') {
      if (ui.mode === 'play') ui.labelsOn = !ui.labelsOn;
      return;
    }
    if (e.code === 'KeyM') {
      ui.muted = toggleMuted();
      return;
    }
    if (e.code === 'Tab') {
      if (ui.mode !== 'play') return;
      e.preventDefault();
      const spots = world.hotspots();
      if (!spots.length) return;
      const current = spots.findIndex((h) => h.id === ui.focusId);
      const next = spots[(current + 1) % spots.length];
      ui.focusId = next.id;
      ui.hover = next;
      return;
    }
    if (e.code === 'Enter') {
      if (ui.mode !== 'play' || !ui.focusId) return;
      const spot = world.hotspotById(ui.focusId);
      if (spot) world.clickScene(spot.x + spot.w / 2, spot.y + spot.h / 2);
      return;
    }
    if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
      if (ui.mode !== 'play') return;
      const index = Number(e.code.slice(5)) - 1;
      world.clickInventory(index);
    }
  });
}
