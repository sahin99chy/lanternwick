// Everything Lanternwick paints: the two scenes, the three characters, the
// inventory icons and the interface. All drawing happens in the 1280x720
// stage space; the frame is scaled to fit whatever window it is given.
// The pictures are built from plain canvas paths in the warm cream, burnt
// orange and map teal palette the game is dressed in.

import { VIEW, PALETTE, FONTS, LAYOUT, TITLE_CARD, WIN_CARD, HINTS, ITEMS } from './config.js';
import { rankFor } from './dialogue.js';
import { hash2 } from './random.js';

const P = PALETTE;

// -- small canvas helpers --------------------------------------------------
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function disc(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function text(ctx, str, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrapLines(ctx, str, maxWidth) {
  const words = String(str).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// -- the sky, shared by the cliff -------------------------------------------
function paintStars(ctx, elapsed) {
  for (let i = 0; i < 70; i++) {
    const x = hash2(i, 7) * VIEW.w;
    const y = hash2(i, 13) * 270;
    const tw = 0.35 + 0.3 * Math.sin(elapsed * 0.7 + i);
    ctx.fillStyle = 'rgba(247, 239, 216, ' + tw.toFixed(3) + ')';
    const r = hash2(i, 29) * 1.6 + 0.6;
    disc(ctx, x, y, r);
    ctx.fill();
  }
}

function paintMoon(ctx) {
  const glow = ctx.createRadialGradient(155, 100, 10, 155, 100, 90);
  glow.addColorStop(0, 'rgba(247, 239, 216, 0.35)');
  glow.addColorStop(1, 'rgba(247, 239, 216, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(55, 0, 200, 200);
  ctx.fillStyle = '#efe8d2';
  disc(ctx, 155, 100, 38);
  ctx.fill();
  ctx.fillStyle = 'rgba(200, 190, 160, 0.5)';
  disc(ctx, 142, 90, 7);
  ctx.fill();
  disc(ctx, 168, 112, 5);
  ctx.fill();
}

function paintGulls(ctx, world) {
  ctx.strokeStyle = 'rgba(28, 26, 24, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (const g of world.gulls) {
    const flap = Math.sin(world.state.elapsed * 6 + g.flap) * 4;
    ctx.beginPath();
    ctx.moveTo(g.x - 11, g.y + flap);
    ctx.quadraticCurveTo(g.x - 4, g.y - 5 - flap, g.x, g.y);
    ctx.quadraticCurveTo(g.x + 4, g.y - 5 - flap, g.x + 11, g.y + flap);
    ctx.stroke();
  }
}

function shipLights(ctx, fleetStep, yBase, spread) {
  const spots = [300, 640, 1000];
  for (let i = 0; i < spots.length; i++) {
    const x = spots[i];
    const y = yBase + fleetStep * 12 + (i % 2) * 8;
    const r = 3 + fleetStep * 1.4;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 26 + fleetStep * 8);
    glow.addColorStop(0, 'rgba(242, 183, 5, 0.85)');
    glow.addColorStop(1, 'rgba(242, 183, 5, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 34, y - 34, 68, 68);
    ctx.fillStyle = '#f7efd8';
    disc(ctx, x, y, r);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 40, 48, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 5);
    ctx.lineTo(x + 12, y + 5);
    ctx.stroke();
  }
  void spread;
}

function paintSea(ctx, fleetStep) {
  const sea = ctx.createLinearGradient(0, 300, 0, 425);
  sea.addColorStop(0, '#1d6e7a');
  sea.addColorStop(1, P.tealSea);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 300, VIEW.w, 125);
  ctx.strokeStyle = 'rgba(247, 239, 216, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = 318 + i * 20;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.w; x += 64) {
      const yy = y + Math.sin(x * 0.02 + i * 2) * 2;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  shipLights(ctx, fleetStep, 338, 0);
}

// -- the cliff path ----------------------------------------------------------
function paintCliff(ctx, world) {
  const s = world.state;
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, P.tealSkyTop);
  sky.addColorStop(1, P.tealSky);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, 300);
  paintStars(ctx, s.elapsed);
  paintMoon(ctx);
  paintGulls(ctx, world);
  paintSea(ctx, s.fleetStep);

  // The ground and the worn path.
  const ground = ctx.createLinearGradient(0, 425, 0, 566);
  ground.addColorStop(0, '#4a3623');
  ground.addColorStop(1, '#2c2115');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 425, VIEW.w, 141);
  ctx.fillStyle = 'rgba(216, 201, 164, 0.35)';
  const stones = [590, 655, 720, 785, 850, 905];
  for (let i = 0; i < stones.length; i++) {
    ctx.beginPath();
    ctx.ellipse(stones[i], 505 + (i % 2) * 6, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(120, 160, 90, 0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const x = 40 + hash2(i, 3) * 1200;
    const y = 440 + hash2(i, 5) * 110;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y - 12);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 6, y - 10);
    ctx.stroke();
  }

  paintRowboat(ctx, s);
  paintBunting(ctx);
  paintTower(ctx);
  paintCrow(ctx, s);
  paintWren(ctx, s.wren.x, 505, s.wren.facing, s.wren.bob);
  paintAmbient(ctx, world);
}

function paintAmbient(ctx, world) {
  const s = world.state;
  for (const m of world.motes) {
    const a = 0.25 + 0.2 * Math.sin(s.elapsed * 0.8 + m.phase);
    ctx.fillStyle = 'rgba(242, 183, 5, ' + a.toFixed(3) + ')';
    disc(ctx, m.x, m.y, m.r);
    ctx.fill();
  }
  for (const g of world.grain) {
    ctx.fillStyle = 'rgba(247, 239, 216, ' + g.a.toFixed(3) + ')';
    ctx.fillRect(g.x, g.y, 1.6, 1.6);
  }
}

function paintRowboat(ctx, s) {
  ctx.fillStyle = '#5f3a1e';
  ctx.beginPath();
  ctx.moveTo(110, 505);
  ctx.quadraticCurveTo(130, 445, 225, 440);
  ctx.quadraticCurveTo(320, 445, 340, 505);
  ctx.quadraticCurveTo(225, 520, 110, 505);
  ctx.fill();
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(130, 480);
  ctx.lineTo(320, 480);
  ctx.moveTo(170, 462);
  ctx.lineTo(280, 462);
  ctx.stroke();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(105, 495, 240, 8);
  if (!s.flags.lureTaken) {
    const glint = ctx.createRadialGradient(250, 468, 1, 250, 468, 16);
    glint.addColorStop(0, 'rgba(242, 183, 5, 0.95)');
    glint.addColorStop(1, 'rgba(242, 183, 5, 0)');
    ctx.fillStyle = glint;
    ctx.fillRect(234, 452, 32, 32);
    ctx.fillStyle = P.gold;
    disc(ctx, 250, 468, 4);
    ctx.fill();
  }
}

function paintBunting(ctx) {
  ctx.strokeStyle = '#4a2c14';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(380, 300);
  ctx.lineTo(380, 80);
  ctx.moveTo(620, 300);
  ctx.lineTo(620, 80);
  ctx.stroke();
  ctx.strokeStyle = '#2c2115';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(380, 88);
  ctx.quadraticCurveTo(500, 150, 620, 88);
  ctx.stroke();
  const cols = ['#c93a2e', P.gold, '#2f6b8a', '#c93a2e', P.gold];
  for (let i = 0; i < 5; i++) {
    const t = (i + 0.5) / 5;
    const x = 380 + t * 240;
    const y = 88 + Math.sin(t * Math.PI) * 52;
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 4);
    ctx.lineTo(x + 13, y - 4);
    ctx.lineTo(x, y + 22);
    ctx.closePath();
    ctx.fill();
  }
}

function paintTower(ctx) {
  ctx.fillStyle = P.towerBrick;
  ctx.fillRect(980, 0, 150, 566);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.fillRect(980, 0, 18, 566);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(1112, 0, 18, 566);
  ctx.fillStyle = P.towerBand;
  ctx.fillRect(980, 148, 150, 16);
  ctx.fillRect(980, 298, 150, 16);
  // Small high window.
  ctx.fillStyle = P.woodDark;
  rr(ctx, 1040, 42, 34, 52, 14);
  ctx.fill();
  ctx.fillStyle = '#f7d774';
  rr(ctx, 1046, 48, 22, 40, 10);
  ctx.fill();
  // The arched door.
  ctx.fillStyle = P.woodDark;
  ctx.beginPath();
  ctx.moveTo(1000, 500);
  ctx.lineTo(1000, 240);
  ctx.quadraticCurveTo(1055, 180, 1110, 240);
  ctx.lineTo(1110, 500);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.goldDeep;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1055, 205);
  ctx.lineTo(1055, 500);
  ctx.stroke();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 4;
  disc(ctx, 1085, 375, 10);
  ctx.stroke();
}

function paintCrow(ctx, s) {
  // The signal post.
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(704, 110, 12, 290);
  ctx.fillRect(688, 118, 44, 8);
  const cx = 748;
  const cy = 128;
  const bob = Math.sin(s.elapsed * 3) * 1.5;
  // Tail, body, head.
  ctx.fillStyle = P.crowBlack;
  ctx.beginPath();
  ctx.moveTo(cx - 26, cy + 26);
  ctx.lineTo(cx - 44, cy + 52);
  ctx.lineTo(cx - 30, cy + 54);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cy + 18 + bob, 24, 30, 0.15, 0, Math.PI * 2);
  ctx.fill();
  disc(ctx, cx + 14, cy - 8 + bob, 15);
  ctx.fill();
  // Beak and eye.
  ctx.fillStyle = P.duskOrange;
  ctx.beginPath();
  ctx.moveTo(cx + 26, cy - 12 + bob);
  ctx.lineTo(cx + 44, cy - 6 + bob);
  ctx.lineTo(cx + 26, cy - 2 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7efd8';
  disc(ctx, cx + 18, cy - 12 + bob, 2.5);
  ctx.fill();
  // Legs on the post.
  ctx.strokeStyle = P.crowBlack;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 6, cy + 46);
  ctx.lineTo(cx - 6, cy + 56);
  ctx.moveTo(cx + 6, cy + 46);
  ctx.lineTo(cx + 6, cy + 56);
  ctx.stroke();
  // What she is holding: the matchbox, or the lure after the trade.
  if (s.flags.crowTraded) {
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.ellipse(cx + 36, cy + 2 + bob, 12, 5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c93a2e';
    disc(ctx, cx + 28, cy + 4 + bob, 4);
    ctx.fill();
  } else {
    ctx.fillStyle = '#f7efd8';
    ctx.fillRect(cx + 30, cy - 14 + bob, 26, 16);
    ctx.fillStyle = P.matchRed;
    ctx.fillRect(cx + 30, cy - 14 + bob, 26, 6);
    ctx.fillRect(cx + 30, cy - 2 + bob, 26, 4);
  }
}

// -- the walkers ---------------------------------------------------------------
function paintWren(ctx, x, feetY, facing, bob) {
  ctx.save();
  ctx.translate(x, feetY + bob * 0.4);
  ctx.scale(facing, 1);
  // Legs.
  ctx.fillStyle = '#2c2115';
  ctx.fillRect(-7, -22, 5, 22);
  ctx.fillRect(2, -22, 5, 22);
  // Coat.
  ctx.fillStyle = P.ember;
  rr(ctx, -17, -58, 34, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#c25a28';
  ctx.fillRect(-17, -26, 34, 6);
  // Arms.
  ctx.fillStyle = '#c25a28';
  rr(ctx, -21, -52, 7, 26, 3);
  ctx.fill();
  rr(ctx, 14, -52, 7, 26, 3);
  ctx.fill();
  // Head and cap.
  ctx.fillStyle = '#f0c49a';
  disc(ctx, 0, -66, 13);
  ctx.fill();
  ctx.fillStyle = P.ember;
  ctx.beginPath();
  ctx.arc(0, -70, 13, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-13, -72, 26, 5);
  // Face.
  ctx.fillStyle = '#241a12';
  disc(ctx, 5, -67, 1.8);
  ctx.fill();
  ctx.restore();
}

function paintBram(ctx, s) {
  const x = 861;
  const feetY = 502;
  const sway = Math.sin(s.elapsed * 1.2) * 1.5;
  ctx.save();
  ctx.translate(x + sway, feetY);
  // Coat.
  ctx.fillStyle = P.bramBlue;
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.quadraticCurveTo(-64, -190, -40, -240);
  ctx.lineTo(40, -240);
  ctx.quadraticCurveTo(64, -190, 58, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.bramBlueDark;
  ctx.fillRect(-58, -14, 116, 14);
  // Belt and buttons.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(-58, -120, 116, 12);
  ctx.fillStyle = P.gold;
  disc(ctx, 0, -170, 5);
  ctx.fill();
  disc(ctx, 0, -205, 5);
  ctx.fill();
  // Beard.
  ctx.fillStyle = '#f7f2e6';
  ctx.beginPath();
  ctx.moveTo(-30, -252);
  ctx.quadraticCurveTo(-34, -190, 0, -176);
  ctx.quadraticCurveTo(34, -190, 30, -252);
  ctx.closePath();
  ctx.fill();
  // Face and cap.
  ctx.fillStyle = '#f0c49a';
  disc(ctx, 0, -268, 26);
  ctx.fill();
  ctx.fillStyle = '#1d4a61';
  ctx.beginPath();
  ctx.arc(0, -272, 27, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-28, -276, 56, 7);
  // Eyes and smile.
  ctx.fillStyle = '#241a12';
  disc(ctx, -10, -268, 2.4);
  ctx.fill();
  disc(ctx, 10, -268, 2.4);
  ctx.fill();
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -256, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // The little book in his hand.
  ctx.fillStyle = '#c96a2b';
  rr(ctx, 52, -150, 22, 30, 3);
  ctx.fill();
  ctx.fillStyle = '#f7efd8';
  ctx.fillRect(56, -146, 14, 22);
  ctx.restore();
}

// -- the lamp room ------------------------------------------------------------
function paintRoom(ctx, world) {
  const s = world.state;
  // Wall and floor.
  ctx.fillStyle = P.creamWall;
  ctx.fillRect(0, 0, VIEW.w, 458);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
  ctx.fillRect(0, 0, 90, 458);
  ctx.strokeStyle = 'rgba(138, 90, 51, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(60, 60, 150, 0.2, 1.4);
  ctx.arc(60, 60, 190, 0.3, 1.2);
  ctx.stroke();
  ctx.fillStyle = P.floorBrown;
  ctx.fillRect(0, 458, VIEW.w, 108);
  ctx.strokeStyle = P.floorLine;
  ctx.lineWidth = 2;
  for (let y = 478; y < 566; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.w, y);
    ctx.stroke();
  }
  ctx.fillStyle = P.floorDark;
  ctx.fillRect(0, 450, VIEW.w, 8);

  paintRoomWindow(ctx, s);
  paintPicture(ctx);
  paintSpiral(ctx);
  paintShelf(ctx);
  paintCupboard(ctx, s);
  paintCrank(ctx, s);
  paintCandle(ctx);
  paintLogbook(ctx);
  paintStairs(ctx);
  paintRug(ctx);
  paintLamp(ctx, s);
  paintBram(ctx, s);
  paintWren(ctx, s.wren.x, 480, s.wren.facing, s.wren.bob);
  paintAmbient(ctx, world);
}

function paintRoomWindow(ctx, s) {
  // Arched frame.
  ctx.fillStyle = P.woodMid;
  ctx.beginPath();
  ctx.moveTo(196, 312);
  ctx.lineTo(196, 150);
  ctx.quadraticCurveTo(315, 60, 434, 150);
  ctx.lineTo(434, 312);
  ctx.closePath();
  ctx.fill();
  // Sea and dusk inside.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(210, 300);
  ctx.lineTo(210, 152);
  ctx.quadraticCurveTo(315, 78, 420, 152);
  ctx.lineTo(420, 300);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 78, 0, 300);
  sky.addColorStop(0, '#2a7d8c');
  sky.addColorStop(0.55, P.tealWindow);
  sky.addColorStop(1, P.tealSea);
  ctx.fillStyle = sky;
  ctx.fillRect(196, 76, 238, 236);
  ctx.fillStyle = '#f2b705';
  disc(ctx, 315, 218, 26);
  ctx.fill();
  ctx.fillStyle = 'rgba(242, 183, 5, 0.25)';
  disc(ctx, 315, 218, 44);
  ctx.fill();
  ctx.strokeStyle = 'rgba(247, 239, 216, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y = 240 + i * 16;
    ctx.beginPath();
    ctx.moveTo(210, y);
    ctx.lineTo(420, y);
    ctx.stroke();
  }
  // The fleet, closer with every step of the job.
  const spots = [248, 315, 382];
  for (let i = 0; i < spots.length; i++) {
    const y = 252 + s.fleetStep * 10 + (i % 2) * 6;
    ctx.fillStyle = '#f7efd8';
    disc(ctx, spots[i], y, 3 + s.fleetStep);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 40, 48, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(spots[i] - 9, y + 4);
    ctx.lineTo(spots[i] + 9, y + 4);
    ctx.stroke();
  }
  // Gulls outside.
  ctx.strokeStyle = 'rgba(28, 26, 24, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(252, 130);
  ctx.quadraticCurveTo(258, 124, 264, 130);
  ctx.quadraticCurveTo(270, 124, 276, 130);
  ctx.moveTo(330, 150);
  ctx.quadraticCurveTo(336, 144, 342, 150);
  ctx.quadraticCurveTo(348, 144, 354, 150);
  ctx.stroke();
  ctx.restore();
  // Mullions.
  ctx.strokeStyle = P.woodMid;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(315, 82);
  ctx.lineTo(315, 308);
  ctx.moveTo(200, 210);
  ctx.lineTo(430, 210);
  ctx.stroke();
}

function paintPicture(ctx) {
  ctx.fillStyle = P.woodMid;
  ctx.fillRect(440, 95, 72, 78);
  ctx.fillStyle = P.paper;
  ctx.fillRect(448, 103, 56, 62);
  ctx.strokeStyle = '#2f6b8a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(452, 152);
  ctx.quadraticCurveTo(470, 118, 484, 138);
  ctx.quadraticCurveTo(494, 150, 500, 122);
  ctx.stroke();
  ctx.fillStyle = '#c93a2e';
  disc(ctx, 484, 138, 3);
  ctx.fill();
}

function paintSpiral(ctx) {
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let a = 0; a < Math.PI * 5; a += 0.2) {
    const r = 4 + a * 3.2;
    const x = 470 + Math.cos(a) * r;
    const y = 232 + Math.sin(a) * r;
    if (a === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(470, 262);
  ctx.quadraticCurveTo(478, 292, 468, 312);
  ctx.stroke();
}

function paintShelf(ctx) {
  ctx.fillStyle = P.woodMid;
  ctx.fillRect(28, 252, 152, 10);
  ctx.fillStyle = '#2f6b8a';
  rr(ctx, 52, 208, 26, 44, 5);
  ctx.fill();
  ctx.fillStyle = '#c96a2b';
  rr(ctx, 96, 214, 26, 38, 5);
  ctx.fill();
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(50, 202, 30, 8);
  ctx.fillRect(94, 208, 30, 8);
}

function paintCupboard(ctx, s) {
  const open = s.flags.cupboardOpen;
  ctx.fillStyle = P.woodDark;
  rr(ctx, 0, 290, 170, 212, 8);
  ctx.fill();
  ctx.fillStyle = '#241608';
  rr(ctx, 14, 306, 142, 180, 4);
  ctx.fill();
  if (open) {
    // Doors swung open.
    ctx.fillStyle = '#3a2410';
    ctx.beginPath();
    ctx.moveTo(14, 306);
    ctx.lineTo(-6, 330);
    ctx.lineTo(-6, 462);
    ctx.lineTo(14, 486);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(156, 306);
    ctx.lineTo(176, 330);
    ctx.lineTo(176, 462);
    ctx.lineTo(156, 486);
    ctx.closePath();
    ctx.fill();
    if (!s.flags.hasOil) paintOilCan(ctx, 85, 420, 1);
    ctx.strokeStyle = 'rgba(247, 239, 216, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 396);
    ctx.lineTo(150, 396);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#5f3a1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(85, 310);
    ctx.lineTo(85, 482);
    ctx.stroke();
    ctx.fillStyle = P.gold;
    disc(ctx, 74, 396, 5);
    ctx.fill();
    disc(ctx, 96, 396, 5);
    ctx.fill();
  }
}

function paintCrank(ctx, s) {
  ctx.fillStyle = '#5f3a1e';
  rr(ctx, 1000, 170, 148, 182, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(1000, 170, 148, 14);
  const cx = 1074;
  const cy = 258;
  const turn = s.flags.crankWound ? 0.7 : s.flags.crankOiled ? 0.25 : 0;
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 9;
  disc(ctx, cx, cy, 52);
  ctx.stroke();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(turn);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.moveTo(0, -52);
  ctx.lineTo(0, 52);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#8a5a33';
  disc(ctx, cx, cy, 14);
  ctx.fill();
  ctx.fillStyle = 'rgba(47, 107, 138, 0.55)';
  ctx.beginPath();
  ctx.ellipse(cx - 26, cy + 26, 12, 8, 0.4, 0, Math.PI * 2);
  ctx.fill();
}

function paintCandle(ctx) {
  ctx.fillStyle = '#f7f2e6';
  ctx.fillRect(1192, 168, 10, 34);
  ctx.fillStyle = P.gold;
  disc(ctx, 1197, 162, 4);
  ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(1188, 202, 18, 6);
}

function paintLogbook(ctx) {
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(1206, 420, 6, 66);
  ctx.beginPath();
  ctx.moveTo(1180, 492);
  ctx.lineTo(1236, 492);
  ctx.lineTo(1224, 482);
  ctx.lineTo(1192, 482);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.paper;
  ctx.beginPath();
  ctx.moveTo(1209, 380);
  ctx.quadraticCurveTo(1170, 360, 1148, 378);
  ctx.lineTo(1148, 420);
  ctx.quadraticCurveTo(1178, 404, 1209, 420);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1209, 380);
  ctx.quadraticCurveTo(1248, 360, 1270, 378);
  ctx.lineTo(1270, 420);
  ctx.quadraticCurveTo(1240, 404, 1209, 420);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.6)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(1156, 388 + i * 10);
    ctx.lineTo(1200, 388 + i * 10);
    ctx.moveTo(1218, 388 + i * 10);
    ctx.lineTo(1262, 388 + i * 10);
    ctx.stroke();
  }
}

function paintStairs(ctx) {
  ctx.fillStyle = '#241608';
  rr(ctx, 200, 516, 130, 40, 6);
  ctx.fill();
  ctx.strokeStyle = '#5f3a1e';
  ctx.lineWidth = 3;
  rr(ctx, 200, 516, 130, 40, 6);
  ctx.stroke();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  disc(ctx, 265, 536, 9);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(212, 524);
  ctx.lineTo(318, 524);
  ctx.stroke();
}

function paintRug(ctx) {
  ctx.fillStyle = '#a83a2e';
  rr(ctx, 455, 520, 370, 40, 8);
  ctx.fill();
  ctx.strokeStyle = P.goldDeep;
  ctx.lineWidth = 3;
  rr(ctx, 463, 526, 354, 28, 6);
  ctx.stroke();
  ctx.fillStyle = P.gold;
  disc(ctx, 640, 540, 8);
  ctx.fill();
}

function paintLamp(ctx, s) {
  const lit = s.flags.lampLit;
  const cx = 640;
  // Hanging rods.
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 52, 0);
  ctx.lineTo(cx - 34, 58);
  ctx.moveTo(cx + 52, 0);
  ctx.lineTo(cx + 34, 58);
  ctx.stroke();
  // Glow behind the glass when lit.
  if (lit) {
    const glow = ctx.createRadialGradient(cx, 190, 10, cx, 190, 260);
    glow.addColorStop(0, 'rgba(242, 183, 5, 0.5)');
    glow.addColorStop(1, 'rgba(242, 183, 5, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 260, -70, 520, 520);
    // The sweeping beam.
    const a = s.beamAngle;
    ctx.save();
    ctx.translate(cx, 190);
    ctx.rotate(a);
    const beam = ctx.createLinearGradient(0, 0, 420, 0);
    beam.addColorStop(0, 'rgba(247, 215, 116, 0.5)');
    beam.addColorStop(1, 'rgba(247, 215, 116, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(420, -90);
    ctx.lineTo(420, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Brass dome.
  ctx.fillStyle = '#c9962e';
  ctx.beginPath();
  ctx.moveTo(cx - 62, 78);
  ctx.quadraticCurveTo(cx - 58, 8, cx, 4);
  ctx.quadraticCurveTo(cx + 58, 8, cx + 62, 78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.gold;
  disc(ctx, cx, 4, 8);
  ctx.fill();
  // Glass body.
  ctx.fillStyle = lit ? '#ffe9a8' : '#b9cdd4';
  ctx.beginPath();
  ctx.moveTo(cx - 58, 78);
  ctx.lineTo(cx - 52, 268);
  ctx.quadraticCurveTo(cx, 292, cx + 52, 268);
  ctx.lineTo(cx + 58, 78);
  ctx.closePath();
  ctx.fill();
  // Frame bars.
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 58, 78);
  ctx.lineTo(cx - 52, 268);
  ctx.moveTo(cx + 58, 78);
  ctx.lineTo(cx + 52, 268);
  ctx.moveTo(cx, 78);
  ctx.lineTo(cx, 282);
  ctx.moveTo(cx - 58, 170);
  ctx.lineTo(cx + 58, 170);
  ctx.stroke();
  // Base.
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.moveTo(cx - 52, 268);
  ctx.quadraticCurveTo(cx, 292, cx + 52, 268);
  ctx.lineTo(cx + 40, 296);
  ctx.quadraticCurveTo(cx, 308, cx - 40, 296);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.gold;
  disc(ctx, cx, 296, 6);
  ctx.fill();
}

// -- inventory icons ----------------------------------------------------------
function paintOilCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#d98a1f';
  rr(ctx, -16, -14, 30, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(10, -22, 14, 8);
  ctx.beginPath();
  ctx.moveTo(14, -20);
  ctx.lineTo(26, -30);
  ctx.lineTo(30, -26);
  ctx.lineTo(18, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.gold;
  disc(ctx, -2, 0, 7);
  ctx.fill();
  ctx.restore();
}

function drawItemIcon(ctx, id, x, y) {
  if (id === 'key') {
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    disc(ctx, x - 8, y - 6, 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - 1);
    ctx.lineTo(x + 16, y + 10);
    ctx.moveTo(x + 9, y + 4);
    ctx.lineTo(x + 13, y - 1);
    ctx.moveTo(x + 13, y + 7);
    ctx.lineTo(x + 17, y + 2);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#f7efd8';
    rr(ctx, x - 16, y - 12, 32, 22, 3);
    ctx.fill();
    ctx.fillStyle = P.matchRed;
    ctx.fillRect(x - 16, y - 12, 32, 7);
    ctx.fillRect(x - 16, y + 5, 32, 5);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x - 2, y - 12, 4, 22);
  } else if (id === 'oil') {
    paintOilCan(ctx, x, y + 2, 0.9);
  } else if (id === 'lure') {
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c93a2e';
    disc(ctx, x - 8, y + 2, 5);
    ctx.fill();
    ctx.fillStyle = '#2f6b8a';
    disc(ctx, x + 8, y - 2, 4);
    ctx.fill();
    ctx.strokeStyle = P.goldDeep;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 2);
    ctx.quadraticCurveTo(x + 18, y + 12, x + 12, y + 16);
    ctx.stroke();
  }
}

// -- interface ------------------------------------------------------------------
function paintDialogBar(ctx, world) {
  const s = world.state;
  const bar = LAYOUT.dialogBar;
  ctx.fillStyle = P.dialogBg;
  rr(ctx, bar.x, bar.y, bar.w, bar.h, bar.r);
  ctx.fill();
  ctx.strokeStyle = P.goldDeep;
  ctx.lineWidth = 2;
  rr(ctx, bar.x, bar.y, bar.w, bar.h, bar.r);
  ctx.stroke();
  const line = s.currentLine;
  ctx.font = "400 24px 'Nunito Sans', 'Trebuchet MS', sans-serif";
  if (line) {
    // Speaker on the first row, wrapped text on the next two rows, all
    // baselines kept inside the bar so a long line never slips under it.
    text(ctx, line.speaker, bar.x + 24, bar.y + 26, "700 22px 'Nunito Sans', 'Trebuchet MS', sans-serif", P.ember);
    const lines = wrapLines(ctx, line.text, bar.w - 48);
    const shown = lines.slice(0, 2);
    shown.forEach((ln, i) => {
      text(ctx, ln, bar.x + 24, bar.y + 52 + i * 26, "400 24px 'Nunito Sans', 'Trebuchet MS', sans-serif", P.paper);
    });
  } else {
    text(ctx, HINTS.dialogue, bar.x + 24, bar.y + 52, "400 24px 'Nunito Sans', 'Trebuchet MS', sans-serif", P.paper);
  }
}

function paintInventory(ctx, world, ui) {
  const s = world.state;
  const barY = LAYOUT.inventoryBar.y;
  ctx.fillStyle = P.ink;
  ctx.fillRect(0, barY, VIEW.w, LAYOUT.inventoryBar.h);
  ctx.fillStyle = P.goldDeep;
  ctx.fillRect(0, barY, VIEW.w, 2);
  text(ctx, 'INVENTORY', 24, barY + 42, FONTS.label, P.paperDim);
  const count = s.inventory.length;
  const slot = LAYOUT.slot;
  for (let i = 0; i < count; i++) {
    const id = s.inventory[i];
    const cx = VIEW.w / 2 + (i - (count - 1) / 2) * slot.spacing;
    const x = cx - slot.w / 2;
    const selected = s.selected === id;
    ctx.fillStyle = selected ? '#4a3623' : '#33261a';
    rr(ctx, x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? P.gold : '#6b4423';
    ctx.lineWidth = selected ? 3 : 2;
    rr(ctx, x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, cx, slot.y + 22);
    text(ctx, ITEMS[id].name, cx, slot.y + 52, FONTS.itemName, P.paper, 'center');
  }
  text(ctx, HINTS.inventory, VIEW.w - 24, barY + 42, FONTS.hint, P.paperDim, 'right');
}

function paintLabels(ctx, world, ui) {
  if (!ui.labelsOn || ui.mode !== 'play' || ui.helpOpen) return;
  ctx.font = FONTS.label;
  for (const h of world.hotspots()) {
    const label = h.label;
    const w = ctx.measureText(label).width + 22;
    let lx = h.x + h.w / 2 - w / 2;
    let ly = h.id === 'stairs' ? h.y - 34 : h.y + h.h + 8;
    lx = Math.max(8, Math.min(VIEW.w - w - 8, lx));
    ctx.fillStyle = 'rgba(36, 26, 18, 0.82)';
    rr(ctx, lx, ly, w, 26, 13);
    ctx.fill();
    text(ctx, label, lx + w / 2, ly + 19, FONTS.label, P.paper, 'center');
  }
}

function paintHover(ctx, ui) {
  if (!ui.hover || ui.mode !== 'play' || ui.helpOpen) return;
  const label = ui.hover.verb + ' ' + ui.hover.label;
  ctx.font = FONTS.label;
  const w = ctx.measureText(label).width + 22;
  let lx = ui.hoverX + 16;
  let ly = ui.hoverY - 34;
  lx = Math.max(8, Math.min(VIEW.w - w - 8, lx));
  ly = Math.max(8, ly);
  ctx.fillStyle = 'rgba(36, 26, 18, 0.9)';
  rr(ctx, lx, ly, w, 26, 13);
  ctx.fill();
  ctx.strokeStyle = P.goldDeep;
  ctx.lineWidth = 1.5;
  rr(ctx, lx, ly, w, 26, 13);
  ctx.stroke();
  text(ctx, label, lx + w / 2, ly + 19, FONTS.label, P.paper, 'center');
}

function paintFocus(ctx, ui, world) {
  if (!ui.focusId || ui.mode !== 'play') return;
  const spot = world.hotspotById(ui.focusId);
  if (!spot) return;
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  rr(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 10);
  ctx.stroke();
  ctx.setLineDash([]);
}

function paintTopButtons(ctx, ui) {
  for (const [btn, glyph] of [
    [LAYOUT.helpButton, '?'],
    [LAYOUT.soundButton, '♪'],
  ]) {
    ctx.fillStyle = 'rgba(36, 26, 18, 0.85)';
    disc(ctx, btn.x, btn.y, btn.r);
    ctx.fill();
    ctx.strokeStyle = P.goldDeep;
    ctx.lineWidth = 2;
    disc(ctx, btn.x, btn.y, btn.r);
    ctx.stroke();
    text(ctx, glyph, btn.x, btn.y + 8, "700 22px 'Nunito Sans', 'Trebuchet MS', sans-serif", P.paper, 'center');
    if (btn === LAYOUT.soundButton && ui.muted) {
      ctx.strokeStyle = P.matchRed;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(btn.x - 12, btn.y + 12);
      ctx.lineTo(btn.x + 12, btn.y - 12);
      ctx.stroke();
    }
  }
}

function paintVeil(ctx) {
  ctx.fillStyle = P.dimVeil;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

function paintTitle(ctx, world) {
  paintVeil(ctx);
  const p = LAYOUT.titlePanel;
  ctx.fillStyle = P.panelBg;
  rr(ctx, p.x, p.y, p.w, p.h, p.r);
  ctx.fill();
  ctx.strokeStyle = P.goldDeep;
  ctx.lineWidth = 3;
  rr(ctx, p.x, p.y, p.w, p.h, p.r);
  ctx.stroke();
  text(ctx, TITLE_CARD.name, VIEW.w / 2, p.y + 88, FONTS.title, P.gold, 'center');
  text(ctx, TITLE_CARD.tag, VIEW.w / 2, p.y + 130, FONTS.body, P.paper, 'center');
  TITLE_CARD.story.forEach((ln, i) => {
    text(ctx, ln, VIEW.w / 2, p.y + 176 + i * 30, FONTS.bodySmall, P.paperDim, 'center');
  });
  text(ctx, TITLE_CARD.begin, VIEW.w / 2, p.y + 298, "700 24px 'Nunito Sans', 'Trebuchet MS', sans-serif", P.ember, 'center');
}

function paintWin(ctx, world) {
  paintVeil(ctx);
  const s = world.state;
  const rank = rankFor(s.steps);
  const p = LAYOUT.winPanel;
  ctx.fillStyle = P.panelBg;
  rr(ctx, p.x, p.y, p.w, p.h, p.r);
  ctx.fill();
  ctx.strokeStyle = P.goldDeep;
  ctx.lineWidth = 3;
  rr(ctx, p.x, p.y, p.w, p.h, p.r);
  ctx.stroke();
  text(ctx, WIN_CARD.title, VIEW.w / 2, p.y + 62, FONTS.panelTitle, P.gold, 'center');
  ctx.font = FONTS.body;
  const body = wrapLines(ctx, WIN_CARD.body, p.w - 80);
  body.forEach((ln, i) => {
    text(ctx, ln, VIEW.w / 2, p.y + 108 + i * 30, FONTS.body, P.paper, 'center');
  });
  const movesY = p.y + 108 + body.length * 30 + 14;
  text(ctx, 'You lit the lamp in ' + s.steps + ' moves.', VIEW.w / 2, movesY, FONTS.body, P.paper, 'center');
  text(ctx, rank.title, VIEW.w / 2, movesY + 42, "700 28px 'Varela Round', 'Trebuchet MS', sans-serif", P.gold, 'center');
  ctx.font = FONTS.bodySmall;
  const blurb = wrapLines(ctx, rank.blurb, p.w - 80);
  blurb.forEach((ln, i) => {
    text(ctx, ln, VIEW.w / 2, movesY + 76 + i * 28, FONTS.bodySmall, P.paperDim, 'center');
  });
  text(ctx, WIN_CARD.again, VIEW.w / 2, p.y + p.h - 28, "700 22px 'Nunito Sans', 'Trebuchet MS', sans-serif", P.ember, 'center');
}

function paintPause(ctx) {
  paintVeil(ctx);
  const p = LAYOUT.pausePanel;
  ctx.fillStyle = P.panelBg;
  rr(ctx, p.x, p.y, p.w, p.h, p.r);
  ctx.fill();
  ctx.strokeStyle = P.goldDeep;
  ctx.lineWidth = 3;
  rr(ctx, p.x, p.y, p.w, p.h, p.r);
  ctx.stroke();
  text(ctx, 'Paused', VIEW.w / 2, p.y + 68, FONTS.panelTitle, P.gold, 'center');
  text(ctx, 'Press P to carry on', VIEW.w / 2, p.y + 112, FONTS.body, P.paper, 'center');
}

function paintHelp(ctx) {
  paintVeil(ctx);
  const p = LAYOUT.helpPanel;
  ctx.fillStyle = P.panelBg;
  rr(ctx, p.x, p.y, p.w, p.h, p.r);
  ctx.fill();
  ctx.strokeStyle = P.goldDeep;
  ctx.lineWidth = 3;
  rr(ctx, p.x, p.y, p.w, p.h, p.r);
  ctx.stroke();
  text(ctx, 'How to play', VIEW.w / 2, p.y + 58, FONTS.panelTitle, P.gold, 'center');
  const lines = [
    'Click a thing to look at it, talk to it, or use it.',
    'Click an item first, then click a thing to use it there.',
    'Keys 1 to 3 pick an item. Tab hops between things.',
    'H shows the names. M hushes the sound. P pauses.',
    'Esc puts an item away. Space carries the tale on.',
    'Light the great lamp before the fleet comes home.',
    '',
    'Click anywhere to close this.',
  ];
  lines.forEach((ln, i) => {
    text(ctx, ln, VIEW.w / 2, p.y + 106 + i * 30, FONTS.bodySmall, P.paper, 'center');
  });
}

// -- the frame ------------------------------------------------------------------
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fitCanvas() {
    const w = canvas.clientWidth || VIEW.w;
    const h = canvas.clientHeight || VIEW.h;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function render(world, ui) {
    fitCanvas();
    const cw = canvas.width;
    const ch = canvas.height;
    const scale = Math.min(cw / VIEW.w, ch / VIEW.h);
    const ox = (cw - VIEW.w * scale) / 2;
    const oy = (ch - VIEW.h * scale) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#171008';
    ctx.fillRect(0, 0, cw, ch);
    ctx.setTransform(scale, 0, 0, scale, ox, oy);

    const s = world.state;
    if (s.scene === 'cliff') paintCliff(ctx, world);
    else paintRoom(ctx, world);

    if (ui.mode === 'title') {
      paintDialogBar(ctx, world);
      paintInventory(ctx, world, ui);
      paintTopButtons(ctx, ui);
      paintTitle(ctx, world);
      return;
    }
    paintDialogBar(ctx, world);
    paintInventory(ctx, world, ui);
    paintLabels(ctx, world, ui);
    paintFocus(ctx, ui, world);
    paintHover(ctx, ui);
    paintTopButtons(ctx, ui);
    if (ui.helpOpen) paintHelp(ctx);
    else if (ui.mode === 'paused') paintPause(ctx);
    else if (ui.mode === 'win') paintWin(ctx, world);
  }

  return { render };
}
