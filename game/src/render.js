// render.js — every picture the game paints, in code.
// One job: draw the cottage, the dusk outside, Mara, Pip, the lamp and
// all the UI on the canvas. Nothing here decides game logic; it only
// shows the state world.js owns. All art is vector-drawn, no images.

import { CANVAS_WIDTH, CANVAS_HEIGHT, LAYOUT, PALETTE } from './config.js';
import { HOTSPOTS } from './world.js';
import { drawInventory } from './inventory.js';
import { TITLE_HOOK, WIN_LINE } from './dialogue.js';

/** Soft radial glow: a coloured wash centred on (x, y). */
function glow(ctx, x, y, radius, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The room itself: walls, floorboards, rug, beams. */
function drawRoom(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 520);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 520);
  // Wall planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let x = 40; x < CANVAS_WIDTH; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 520);
    ctx.stroke();
  }
  // Ceiling beam.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 26);
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(0, 26, CANVAS_WIDTH, 6);

  const floor = ctx.createLinearGradient(0, 520, 0, CANVAS_HEIGHT);
  floor.addColorStop(0, PALETTE.floorTop);
  floor.addColorStop(1, PALETTE.floorBottom);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 520, CANVAS_WIDTH, CANVAS_HEIGHT - 520);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let y = 540; y < CANVAS_HEIGHT; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  // Round braided rug under the table.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 500, 240, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 500, 200, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 500, 150, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** The arched window: dusk sky, sea, and the lighthouse beyond. */
function drawWindow(ctx, state, now) {
  const x = 700;
  const y = 60;
  const w = 330;
  const h = 260;
  // Frame.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 14, y - 14, w + 28, h + 28);
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  // Sky.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, PALETTE.duskSkyTop);
  sky.addColorStop(0.55, PALETTE.duskSkyMid);
  sky.addColorStop(1, PALETTE.duskSkyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Low sun.
  ctx.fillStyle = '#ffcf8a';
  ctx.beginPath();
  ctx.arc(x + 70, y + 175, 26, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, x + 70, y + 175, 70, '#ffb060', 0.5);
  // Stars fading in.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const stars = [[250, 30], [290, 70], [200, 55], [150, 25], [90, 60], [310, 120]];
  stars.forEach(([sx, sy]) => {
    ctx.fillRect(x + sx, y + sy, 2, 2);
  });
  // Sea.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(x, y + 190, w, h - 190);
  ctx.strokeStyle = PALETTE.seaDark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const wy = y + 205 + i * 15;
    ctx.beginPath();
    for (let wx = x; wx <= x + w; wx += 20) {
      const wave = Math.sin((wx + now / 300 + i * 40) / 30) * 3;
      if (wx === x) ctx.moveTo(wx, wy + wave);
      else ctx.lineTo(wx, wy + wave);
    }
    ctx.stroke();
  }
  // The lighthouse on its rock, dark until the lamp is lit.
  const lx = x + 235;
  const rockY = y + 205;
  ctx.fillStyle = '#3a3a44';
  ctx.beginPath();
  ctx.moveTo(lx - 55, rockY);
  ctx.lineTo(lx - 30, rockY - 22);
  ctx.lineTo(lx + 30, rockY - 22);
  ctx.lineTo(lx + 55, rockY);
  ctx.closePath();
  ctx.fill();
  const towerH = 130;
  ctx.fillStyle = state.lampLit ? PALETTE.lighthouseWhite : '#5a5148';
  ctx.beginPath();
  ctx.moveTo(lx - 16, rockY - 18);
  ctx.lineTo(lx - 11, rockY - 18 - towerH);
  ctx.lineTo(lx + 11, rockY - 18 - towerH);
  ctx.lineTo(lx + 16, rockY - 18);
  ctx.closePath();
  ctx.fill();
  if (!state.lampLit) {
    ctx.fillStyle = '#6e3a30';
    ctx.fillRect(lx - 14, rockY - 95, 28, 22);
  } else {
    ctx.fillStyle = PALETTE.lighthouseRed;
    ctx.fillRect(lx - 14, rockY - 95, 28, 22);
    // The lit beam sweeps the dusk, out to sea on the left.
    const sweep = Math.sin(now / 900) * 0.3;
    ctx.save();
    ctx.translate(lx, rockY - 18 - towerH - 6);
    ctx.rotate(Math.PI + sweep);
    const beam = ctx.createLinearGradient(0, 0, 300, 0);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.85)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(300, -46);
    ctx.lineTo(300, 46);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    glow(ctx, lx, rockY - 18 - towerH - 6, 46, '#ffe9a8', 0.9);
  }
  // Lamp room cap.
  ctx.fillStyle = '#2e1c10';
  ctx.fillRect(lx - 14, rockY - 18 - towerH - 12, 28, 12);
  // Window crossbars and sill.
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h / 2 - 4, w, 8);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x - 20, y + h + 8, w + 40, 14);
  // Curtains.
  ctx.fillStyle = '#6e2f35';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 14);
  ctx.lineTo(x + 26, y - 14);
  ctx.lineTo(x + 14, y + h + 8);
  ctx.lineTo(x - 14, y + h + 8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w - 26, y - 14);
  ctx.lineTo(x + w + 14, y - 14);
  ctx.lineTo(x + w + 14, y + h + 8);
  ctx.lineTo(x + w - 14, y + h + 8);
  ctx.closePath();
  ctx.fill();
}

/** Hearth, fire, mantelpiece and the brass key while it waits there. */
function drawHearth(ctx, state, now) {
  // Stone hearth.
  ctx.fillStyle = '#6b6b66';
  ctx.fillRect(40, 300, 210, 220);
  ctx.strokeStyle = '#4a4a44';
  ctx.lineWidth = 2;
  for (let ry = 320; ry < 500; ry += 36) {
    ctx.beginPath();
    ctx.moveTo(40, ry);
    ctx.lineTo(250, ry);
    ctx.stroke();
  }
  // Firebox.
  ctx.fillStyle = '#1c0f08';
  ctx.fillRect(80, 380, 130, 140);
  // Logs.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(95, 470, 100, 16);
  ctx.fillRect(100, 452, 90, 14);
  // Flames (flicker from the clock, frozen in shot mode).
  const flick = Math.sin(now / 130) * 6 + Math.sin(now / 47) * 4;
  ctx.fillStyle = PALETTE.fireOrange;
  ctx.beginPath();
  ctx.moveTo(105, 478);
  ctx.quadraticCurveTo(115, 420 + flick, 145, 428);
  ctx.quadraticCurveTo(165, 440, 175, 478);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.fireYellow;
  ctx.beginPath();
  ctx.moveTo(120, 478);
  ctx.quadraticCurveTo(130, 445 + flick, 148, 450);
  ctx.quadraticCurveTo(160, 458, 162, 478);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 145, 440, 150, '#ff9a3c', 0.28);
  // Mantel shelf and its small treasures.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(40, 250, 210, 16);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(40, 250, 210, 5);
  // Clock.
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(200, 214, 36, 36);
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.arc(218, 232, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a1a0e';
  ctx.beginPath();
  ctx.moveTo(218, 232);
  ctx.lineTo(218, 222);
  ctx.moveTo(218, 232);
  ctx.lineTo(226, 236);
  ctx.stroke();
  // Shell.
  ctx.fillStyle = '#e8b8a0';
  ctx.beginPath();
  ctx.arc(90, 240, 12, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  // The brass key, glinting until the player takes it.
  if (!state.hasKey) {
    const glint = 0.6 + Math.sin(now / 250) * 0.4;
    ctx.save();
    ctx.globalAlpha = glint;
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(150, 238, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(146, 240, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(150, 238, 18, 4);
    ctx.fillRect(163, 238, 3, 8);
  }
  // Pip the cat, asleep on the hearth rug.
  drawCat(ctx, now);
}

/** Pip: a sleeping ginger cat, curled by the hearth. */
function drawCat(ctx, now) {
  const breathe = Math.sin(now / 600) * 2;
  ctx.fillStyle = '#c97e3a';
  ctx.beginPath();
  ctx.ellipse(215, 505, 52, 22 + breathe * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(258, 492, 18, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(246, 480);
  ctx.lineTo(250, 466);
  ctx.lineTo(258, 478);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(264, 478);
  ctx.lineTo(270, 464);
  ctx.lineTo(274, 480);
  ctx.closePath();
  ctx.fill();
  // Tail curled round.
  ctx.strokeStyle = '#c97e3a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(180, 512, 22, Math.PI * 0.6, Math.PI * 1.6);
  ctx.stroke();
  // Stripes and closed eye.
  ctx.strokeStyle = '#8a5420';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(190, 488);
  ctx.lineTo(196, 498);
  ctx.moveTo(210, 486);
  ctx.lineTo(214, 497);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(262, 492);
  ctx.quadraticCurveTo(266, 495, 270, 492);
  ctx.stroke();
}

/** The desk with its drawer (left), and the cupboard (right). */
function drawFurniture(ctx, state) {
  // Desk.
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(50, 400, 170, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(58, 414, 10, 106);
  ctx.fillRect(202, 414, 10, 106);
  // Drawer front.
  ctx.fillStyle = state.drawerOpen ? '#5a3d24' : PALETTE.woodLight;
  ctx.fillRect(70, 428, 130, 62);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(70, 428, 130, 62);
  ctx.fillStyle = '#2e1c10';
  ctx.beginPath();
  ctx.arc(135, 459, 6, 0, Math.PI * 2);
  ctx.fill();
  if (state.drawerOpen) {
    ctx.fillStyle = '#1c0f08';
    ctx.fillRect(70, 414, 130, 14);
    ctx.fillStyle = '#b03a2a';
    ctx.fillRect(88, 402, 26, 12);
  }
  // Inkwell and papers on the desk.
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath();
  ctx.arc(195, 392, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3e6c8';
  ctx.save();
  ctx.rotate(-0.08);
  ctx.fillRect(80, 372, 70, 22);
  ctx.restore();
  ctx.strokeStyle = '#8a8a7a';
  ctx.beginPath();
  ctx.moveTo(88, 382);
  ctx.lineTo(140, 380);
  ctx.moveTo(88, 390);
  ctx.lineTo(130, 388);
  ctx.stroke();

  // Cupboard (right wall).
  const cx = 1065;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(cx, 170, 150, 300);
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(cx + 8, 178, 134, 284);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx + 75, 178);
  ctx.lineTo(cx + 75, 462);
  ctx.stroke();
  // Doors and knobs.
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.strokeRect(cx + 16, 190, 50, 120);
  ctx.strokeRect(cx + 84, 190, 50, 120);
  ctx.strokeRect(cx + 16, 330, 50, 120);
  ctx.strokeRect(cx + 84, 330, 50, 120);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(cx + 68, 250, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 82, 250, 5, 0, Math.PI * 2);
  ctx.fill();
  // Lock plate: brass while locked, open doors once unlocked.
  if (state.cupboardUnlocked) {
    ctx.fillStyle = '#1c0f08';
    ctx.fillRect(cx + 60, 300, 30, 60);
    ctx.fillStyle = '#8fa3ad';
    ctx.fillRect(cx + 66, 318, 18, 26);
  } else {
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(cx + 66, 296, 18, 24);
    ctx.beginPath();
    ctx.arc(cx + 75, 300, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#2e1c10';
    ctx.fill();
  }
  // Bookshelf above the cupboard.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(cx - 10, 96, 170, 12);
  const bookColours = ['#7a2e2e', '#2e5a3a', '#3a4a7a', '#8a6a2a', '#5a3a6e'];
  bookColours.forEach((colour, i) => {
    ctx.fillStyle = colour;
    ctx.fillRect(cx + i * 30, 52, 24, 44);
  });
}

/** The round table and the brass lamp that is the heart of the game. */
function drawTableAndLamp(ctx, state, now) {
  // Table.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.ellipse(640, 470, 150, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodMid;
  ctx.beginPath();
  ctx.ellipse(640, 462, 150, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(628, 470, 24, 50);
  ctx.fillStyle = '#2e1c10';
  ctx.fillRect(600, 516, 80, 8);
  // A book and a teacup on the table.
  ctx.fillStyle = '#3a4a7a';
  ctx.fillRect(520, 440, 60, 16);
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(520, 440, 60, 4);
  ctx.fillStyle = '#e8ddc8';
  ctx.fillRect(730, 446, 26, 18);
  ctx.strokeStyle = '#c9a86a';
  ctx.strokeRect(730, 446, 26, 18);

  // The brass lamp.
  const lx = 640;
  const ly = 400;
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.ellipse(lx, ly + 58, 42, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.lampBrass;
  ctx.beginPath();
  ctx.moveTo(lx - 26, ly + 56);
  ctx.quadraticCurveTo(lx - 30, ly + 10, lx - 12, ly + 6);
  ctx.lineTo(lx + 12, ly + 6);
  ctx.quadraticCurveTo(lx + 30, ly + 10, lx + 26, ly + 56);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a4a12';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Glass chimney.
  ctx.fillStyle = state.lampLit ? PALETTE.lampGlass : 'rgba(220, 220, 200, 0.35)';
  ctx.beginPath();
  ctx.moveTo(lx - 10, ly + 6);
  ctx.lineTo(lx - 7, ly - 34);
  ctx.lineTo(lx + 7, ly - 34);
  ctx.lineTo(lx + 10, ly + 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a4a12';
  ctx.stroke();
  if (state.lampLit) {
    const flame = Math.sin(now / 120) * 3;
    ctx.fillStyle = PALETTE.fireYellow;
    ctx.beginPath();
    ctx.moveTo(lx - 6, ly - 8);
    ctx.quadraticCurveTo(lx - 4, ly - 26 + flame, lx, ly - 30);
    ctx.quadraticCurveTo(lx + 4, ly - 26 + flame, lx + 6, ly - 8);
    ctx.closePath();
    ctx.fill();
    glow(ctx, lx, ly - 10, 220, '#ffd76a', 0.55);
  } else if (state.lampOiled) {
    // Oiled but unlit: the glass shows a faint sheen.
    ctx.fillStyle = 'rgba(255, 233, 168, 0.25)';
    ctx.beginPath();
    ctx.moveTo(lx - 10, ly + 6);
    ctx.lineTo(lx - 7, ly - 34);
    ctx.lineTo(lx + 7, ly - 34);
    ctx.lineTo(lx + 10, ly + 6);
    ctx.closePath();
    ctx.fill();
  }
}

/** Mara Wren, keeper of Gull's Rest light: shawl, bun, and a warm mug. */
function drawMara(ctx, state, now) {
  const x = 365;
  const y = 510;
  const sway = Math.sin(now / 800) * 2;
  // Long skirt.
  ctx.fillStyle = '#4a3a5e';
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.lineTo(x - 22, y - 150);
  ctx.lineTo(x + 22, y - 150);
  ctx.lineTo(x + 34, y);
  ctx.closePath();
  ctx.fill();
  // Shawl and shoulders.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 140);
  ctx.quadraticCurveTo(x, y - 185, x + 30, y - 140);
  ctx.lineTo(x + 18, y - 110);
  ctx.lineTo(x - 18, y - 110);
  ctx.closePath();
  ctx.fill();
  // Arms, one holding a mug.
  ctx.strokeStyle = '#7a2e2e';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 160);
  ctx.lineTo(x - 38, y - 118);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 22, y - 160);
  ctx.lineTo(x + 40 + sway, y - 120);
  ctx.stroke();
  // Mug with steam.
  ctx.fillStyle = '#e8ddc8';
  ctx.fillRect(x + 34 + sway, y - 132, 18, 16);
  ctx.strokeStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(x + 54 + sway, y - 124, 6, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 40 + sway, y - 136);
  ctx.quadraticCurveTo(x + 36 + sway, y - 148, x + 42 + sway, y - 156);
  ctx.stroke();
  // Head, bun, and face.
  ctx.fillStyle = '#e8b898';
  ctx.beginPath();
  ctx.arc(x, y - 196, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9c9c9';
  ctx.beginPath();
  ctx.arc(x, y - 204, 20, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 222, 9, 0, Math.PI * 2);
  ctx.fill();
  // Eyes and smile.
  ctx.fillStyle = '#2a1a0e';
  ctx.beginPath();
  ctx.arc(x - 7, y - 196, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 7, y - 196, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y - 190, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

/** Hover highlight, hotspot labels, and the hint line under the cursor. */
function drawHotspotLayer(ctx, state, showLabels) {
  HOTSPOTS.forEach((h) => {
    const hovered = state.hoveredHotspot === h.id;
    if (hovered) {
      ctx.save();
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(h.rect.x, h.rect.y, h.rect.w, h.rect.h);
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255, 215, 106, 0.12)';
      ctx.fillRect(h.rect.x, h.rect.y, h.rect.w, h.rect.h);
      ctx.restore();
    }
    if (showLabels || hovered) {
      const cx = h.rect.x + h.rect.w / 2;
      const cy = h.rect.y - 12;
      ctx.font = 'bold 13px Georgia, serif';
      const tw = ctx.measureText(h.label).width;
      ctx.fillStyle = 'rgba(20, 12, 6, 0.85)';
      roundRect(ctx, cx - tw / 2 - 10, cy - 13, tw + 20, 24, 10);
      ctx.fill();
      ctx.strokeStyle = hovered ? PALETTE.accent : PALETTE.paperEdge;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = PALETTE.dialogueText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.label, cx, cy);
      // Small marker dot on the hotspot itself.
      ctx.fillStyle = PALETTE.accent;
      ctx.beginPath();
      ctx.arc(cx, h.rect.y + h.rect.h / 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2a1a0e';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  });
}

/** The dialogue box: speaker name and the current line, wrapped. */
function drawDialogueBox(ctx, line) {
  const top = LAYOUT.dialogueTop;
  const h = LAYOUT.dialogueHeight;
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(24, top, 1232, h);
  ctx.strokeStyle = PALETTE.paperEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(24, top, 1232, h);
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(24, top, 4, h);
  const text = line ? line.text : '';
  const speaker = line && line.speaker ? line.speaker : 'Narrator';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(speaker, 48, top + 28);
  ctx.fillStyle = PALETTE.dialogueText;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, text, 48, top + 56, 1180, 23);
}

/** Word-wrap `text` into lines starting at (x, y), stepping lineHeight. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const words = text.split(' ');
  let line = '';
  let cy = y;
  words.forEach((word) => {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  });
  if (line !== '') ctx.fillText(line, x, cy);
}

/** The title screen: the scene behind a story card, "Click to begin". */
function drawTitle(ctx, state, now) {
  drawScene(ctx, state, now, false);
  ctx.fillStyle = 'rgba(10, 6, 3, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, 290, 150, 700, 330, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.paperEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#7a2e2e';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Lamplight at', 640, 225);
  ctx.fillText('Gull\u2019s Rest', 640, 280);
  ctx.fillStyle = PALETTE.textInk;
  ctx.font = 'italic 19px Georgia, serif';
  wrapText(ctx, TITLE_HOOK, 340, 330, 600, 26);
  ctx.textAlign = 'center';
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#5a3d2b';
  ctx.fillText('A point-and-click tale in one room, at dusk.', 640, 400);
  const pulse = 0.7 + Math.sin(now / 400) * 0.3;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#7a2e2e';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click anywhere to begin', 640, 448);
  ctx.restore();
  ctx.fillStyle = '#8a8a7a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Mouse to explore \u00b7 Click an item, then where to use it \u00b7 T to talk \u00b7 R to restart', 640, 520);
}

/** The win screen: beam over the sea, the closing line, restart prompt. */
function drawWin(ctx, state, now) {
  drawScene(ctx, state, now, false);
  ctx.fillStyle = 'rgba(10, 6, 3, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, 290, 170, 700, 290, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.paperEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#7a2e2e';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is lit!', 640, 245);
  ctx.fillStyle = PALETTE.textInk;
  ctx.font = 'italic 19px Georgia, serif';
  wrapText(ctx, WIN_LINE, 340, 300, 600, 26);
  ctx.textAlign = 'center';
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#5a3d2b';
  ctx.fillText('Mara smiles. Pip does not wake up. The ships turn for home.', 640, 380);
  const pulse = 0.7 + Math.sin(now / 400) * 0.3;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#7a2e2e';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click or press R to play again', 640, 428);
  ctx.restore();
}

/** The room, characters and furniture, without screens or UI. */
function drawScene(ctx, state, now, showLabels) {
  drawRoom(ctx);
  drawWindow(ctx, state, now);
  drawHearth(ctx, state, now);
  drawFurniture(ctx, state);
  drawTableAndLamp(ctx, state, now);
  drawMara(ctx, state, now);
  drawHotspotLayer(ctx, state, showLabels);
}

/** Draw one full frame for the current screen. */
export function drawFrame(ctx, state, now, showHotspotLabels) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (state.screen === 'title') {
    drawTitle(ctx, state, now);
    return;
  }
  if (state.screen === 'win') {
    drawWin(ctx, state, now);
    return;
  }
  drawScene(ctx, state, now, showHotspotLabels);
  if (state.dialogueLine) drawDialogueBox(ctx, state.dialogueLine);
  // Toast message above the inventory.
  if (state.message && now < state.messageUntil) {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.8)';
    ctx.font = 'italic 14px Georgia, serif';
    const tw = ctx.measureText(state.message).width;
    roundRect(ctx, 640 - tw / 2 - 14, LAYOUT.inventoryTop - 34, tw + 28, 26, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.dialogueText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.message, 640, LAYOUT.inventoryTop - 21);
  }
  drawInventory(ctx, state);
}
