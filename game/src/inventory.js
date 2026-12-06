// inventory.js — the player's carried items and the strip that shows them.
// One job: own the inventory model (what is held, what is selected) and
// draw the strip at the bottom of the stage, including item icons.

import { CANVAS_HEIGHT, LAYOUT, PALETTE } from './config.js';
import { inventoryItems, inventoryOrigin } from './world.js';

/** The slot rectangle for one inventory item, by its index in the strip. */
export function slotRect(state, index) {
  const origin = inventoryOrigin(state);
  return {
    x: origin.x + index * (origin.slot + origin.gap),
    y: LAYOUT.inventoryTop + (LAYOUT.inventoryHeight - origin.slot) / 2,
    w: origin.slot,
    h: origin.slot,
  };
}

/** Which inventory slot (item id) sits under a stage point, or null. */
export function itemAt(state, x, y) {
  const items = inventoryItems(state);
  for (let i = 0; i < items.length; i += 1) {
    const r = slotRect(state, i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return items[i].id;
  }
  return null;
}

/** Draw one item's icon inside a slot, centred on (cx, cy). */
export function drawItemIcon(ctx, itemId, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#3a2410';
  if (itemId === 'key') {
    // Small brass key: ring, shaft, two teeth.
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(-8, -6, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-8, -6, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#7a4a12';
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(-4, -8, 20, 4);
    ctx.fillRect(11, -8, 3, 9);
    ctx.fillRect(16, -8, 3, 6);
    ctx.strokeRect(-4, -8, 20, 4);
  } else if (itemId === 'matches') {
    // Matchbox: red box with a white label and one struck match.
    ctx.fillStyle = '#b03a2a';
    ctx.fillRect(-14, -9, 28, 18);
    ctx.strokeRect(-14, -9, 28, 18);
    ctx.fillStyle = '#f3e6c8';
    ctx.fillRect(-10, -5, 20, 10);
    ctx.fillStyle = '#2a1a0e';
    ctx.font = 'bold 7px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MATCH', 0, 0);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.lineTo(18, 16);
    ctx.stroke();
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.arc(19, 17, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'oilcan') {
    // Tin oil can: body, spout, handle.
    ctx.fillStyle = '#8fa3ad';
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(6, -6);
    ctx.lineTo(10, 6);
    ctx.lineTo(10, 14);
    ctx.lineTo(-12, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, -4);
    ctx.lineTo(16, -12);
    ctx.lineTo(19, -9);
    ctx.lineTo(9, 2);
    ctx.closePath();
    ctx.fillStyle = '#6b7f8a';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-6, -10, 6, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(0, 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draw the whole inventory strip: label, slots, icons, selection ring. */
export function drawInventory(ctx, state) {
  const top = LAYOUT.inventoryTop;
  ctx.fillStyle = 'rgba(16, 10, 5, 0.88)';
  ctx.fillRect(0, top, 1280, LAYOUT.inventoryHeight);
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(0, top, 1280, 2);

  ctx.fillStyle = PALETTE.dialogueText;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('POCKET', 24, top + LAYOUT.inventoryHeight / 2);

  const items = inventoryItems(state);
  if (items.length === 0) {
    ctx.fillStyle = 'rgba(247, 234, 208, 0.55)';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Empty \u2014 click around the cottage to find things', 640, top + LAYOUT.inventoryHeight / 2);
    return;
  }

  items.forEach((item, i) => {
    const r = slotRect(state, i);
    const selected = state.selectedItem === item.id;
    ctx.fillStyle = selected ? '#5a3d1e' : '#2e1c10';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = selected ? PALETTE.accent : PALETTE.paperEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    drawItemIcon(ctx, item.id, r.x + r.w / 2, r.y + r.h / 2 - 6, 1);
    ctx.fillStyle = PALETTE.dialogueText;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(item.name, r.x + r.w / 2, r.y + r.h - 6);
    if (selected) {
      ctx.fillStyle = PALETTE.accent;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText('USING', r.x + r.w / 2, r.y - 8);
    }
  });

  // Hint line on the right of the strip.
  ctx.fillStyle = 'rgba(247, 234, 208, 0.6)';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click an item, then click where to use it  \u00b7  Keys 1\u20133 select  \u00b7  T talk  \u00b7  R restart', 1256, top + LAYOUT.inventoryHeight / 2);
  void CANVAS_HEIGHT;
}
