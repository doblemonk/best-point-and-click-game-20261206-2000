// Painting: the whole scene on one canvas — storm outside the window, the
// warm cottage, Mira, the cat, the hotspots, the inventory strip and the
// dialogue bar. One job: draw the world, never change it.
import { VIEW, FLOOR_Y, PALETTE, HOTSPOTS, ITEMS } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// --- the view through the window: storm sky, sea, lighthouse, ship ---
function drawWindowView(ctx, world, rain, t) {
  const x0 = 580, y0 = 90, x1 = 1180, y1 = 480;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, x1 - x0, y1 - y0);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y0, 0, y1);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  // Storm clouds, slow drift.
  ctx.fillStyle = 'rgba(10, 16, 28, 0.55)';
  for (let i = 0; i < 5; i++) {
    const cx = x0 + ((i * 173 + t * 0.012) % 640);
    ellipse(ctx, cx, y0 + 26 + i * 14, 120, 22);
  }
  // Rain, deterministic drops falling.
  ctx.strokeStyle = 'rgba(180, 205, 230, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const d of rain) {
    const yy = y0 + ((d.y + t * d.speed * 0.001) % (y1 - y0));
    ctx.moveTo(x0 + d.x, yy);
    ctx.lineTo(x0 + d.x + d.drift * 0.03, yy + d.len);
  }
  ctx.stroke();
  // Sea.
  const sea = ctx.createLinearGradient(0, 300, 0, y1);
  sea.addColorStop(0, PALETTE.seaTop);
  sea.addColorStop(1, PALETTE.seaBottom);
  ctx.fillStyle = sea;
  ctx.fillRect(x0, 300, x1 - x0, y1 - 300);
  ctx.strokeStyle = 'rgba(150, 200, 220, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const wy = 320 + i * 38;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 24) {
      const yy = wy + Math.sin(x * 0.02 + t * 0.002 + i * 2) * 5;
      if (x === x0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Lighthouse on its rock, right of centre.
  ctx.fillStyle = '#20242c';
  ellipse(ctx, 1010, 470, 90, 26);
  ctx.fillStyle = '#e8e2d4';
  ctx.fillRect(990, 300, 42, 170);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(990, 330, 42, 26);
  ctx.fillRect(990, 400, 42, 26);
  ctx.fillStyle = '#20242c';
  ctx.fillRect(984, 282, 54, 20);
  // The lighthouse beam: sweeping once the lamp is lit, dim before.
  const beamAngle = -0.5 + Math.sin(t * 0.0011) * 0.45;
  ctx.save();
  ctx.translate(1011, 292);
  ctx.rotate(beamAngle);
  ctx.fillStyle = world.flags.lampLit ? PALETTE.beam : 'rgba(255, 232, 150, 0.10)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-430, -26);
  ctx.lineTo(-430, 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = world.flags.lampLit ? PALETTE.lampGlass : '#5a5344';
  ellipse(ctx, 1011, 292, 12, 9);
  // The ship, small and dark, riding the swell.
  const shipX = 700 + Math.sin(t * 0.0006) * 12;
  const shipY = 392 + Math.sin(t * 0.0016) * 4;
  ctx.fillStyle = '#0d1117';
  ctx.beginPath();
  ctx.moveTo(shipX - 34, shipY);
  ctx.lineTo(shipX + 34, shipY);
  ctx.lineTo(shipX + 24, shipY + 14);
  ctx.lineTo(shipX - 24, shipY + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 3, shipY - 34, 5, 36);
  ctx.fillStyle = world.flags.lampLit ? '#ffd27a' : '#3a3f47';
  ellipse(ctx, shipX, shipY - 38, 4, 4);
  ctx.restore();
  // Window frame and sill.
  ctx.strokeStyle = '#1c130c';
  ctx.lineWidth = 10;
  ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  ctx.beginPath();
  ctx.moveTo((x0 + x1) / 2, y0);
  ctx.lineTo((x0 + x1) / 2, y1);
  ctx.moveTo(x0, (y0 + y1) / 2);
  ctx.lineTo(x1, (y0 + y1) / 2);
  ctx.stroke();
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(x0 - 8, y1, x1 - x0 + 16, 18);
}

function drawFireplace(ctx, t) {
  // Stone surround, dark mouth, flickering fire, warm glow on the wall.
  const glow = ctx.createRadialGradient(180, 500, 10, 180, 500, 260);
  const flick = 0.5 + 0.18 * Math.sin(t * 0.011) + 0.1 * Math.sin(t * 0.023);
  glow.addColorStop(0, `rgba(255, 150, 60, ${0.34 * flick})`);
  glow.addColorStop(1, 'rgba(255, 150, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 200, 560, 420);
  ctx.fillStyle = '#6b6258';
  ctx.fillRect(70, 240, 220, 360);
  ctx.fillStyle = '#4a4238';
  ctx.fillRect(86, 256, 188, 40);
  ctx.fillStyle = '#120c08';
  ctx.fillRect(110, 320, 140, 260);
  ctx.fillStyle = PALETTE.fireEdge;
  ellipse(ctx, 180, 540, 52, 42);
  ctx.fillStyle = PALETTE.fireMid;
  ellipse(ctx, 180, 545, 38, 32);
  ctx.fillStyle = PALETTE.fireCore;
  ellipse(ctx, 180, 550, 22, 20 + 6 * Math.sin(t * 0.013));
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(100, 580, 160, 14);
  ctx.fillStyle = '#8a7a66';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#cbb98f';
  ctx.fillText('EST. 1911', 138, 282);
}

function drawRug(ctx, world) {
  ctx.save();
  ctx.translate(260, 640);
  ctx.fillStyle = PALETTE.rugRed;
  ctx.beginPath();
  ctx.ellipse(0, 0, 150, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 126, 32, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 90, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (world.flags.rugLifted && !world.flags.keyTaken) {
    // The revealed key, glinting on the rug's lifted corner.
    ctx.fillStyle = '#d8b25e';
    ctx.beginPath();
    ctx.arc(96, -14, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(96, -16, 26, 4);
    ctx.fillRect(116, -16, 4, 12);
    ctx.fillRect(116, -8, 4, 8);
  }
  ctx.restore();
}

function drawLamp(ctx, world, t) {
  // The great lamp: a brass lantern on a dark wooden stand. Unlit, its glass
  // is dark amber; lit, a flame burns inside and the room warms.
  const lit = world.flags.lampLit;
  if (lit) {
    const glow = ctx.createRadialGradient(480, 290, 10, 480, 290, 260);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.5)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(200, 40, 560, 560);
  }
  // Stand: dark wood, thin, so the lantern head is the shape you read.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(474, 360, 12, 250);
  ctx.fillStyle = '#241a10';
  ctx.fillRect(452, 606, 56, 14);
  // Lantern head: brass frame around a glass box.
  ctx.fillStyle = PALETTE.lampBrass;
  ctx.fillRect(446, 336, 68, 10);
  ctx.fillRect(446, 236, 68, 10);
  ctx.fillRect(446, 236, 8, 110);
  ctx.fillRect(502, 236, 8, 110);
  ctx.fillStyle = lit ? PALETTE.lampGlass : '#4a3a20';
  ctx.fillRect(454, 246, 48, 90);
  // Crossbar in the glass, so it reads as a lantern, not a slab.
  ctx.fillStyle = PALETTE.lampBrass;
  ctx.fillRect(476, 246, 4, 90);
  // Cap and finial.
  ctx.beginPath();
  ctx.moveTo(446, 236);
  ctx.lineTo(514, 236);
  ctx.lineTo(496, 214);
  ctx.lineTo(464, 214);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 480, 210, 7, 6);
  if (lit) {
    ctx.fillStyle = 'rgba(255, 240, 180, 0.95)';
    ellipse(ctx, 478, 292, 10 + 2 * Math.sin(t * 0.01), 22);
  }
}

function drawShelf(ctx, world) {
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(1020, 116, 190, 12);
  // Blue jar, always there.
  ctx.fillStyle = '#3a6a8a';
  ctx.beginPath();
  ctx.ellipse(1165, 96, 22, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(1156, 66, 18, 14);
  if (!world.flags.oilTaken) {
    // The oil can, brass, behind the jar's shoulder.
    ctx.fillStyle = '#b98a3e';
    ctx.beginPath();
    ctx.ellipse(1075, 92, 20, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(1068, 60, 14, 12);
    ctx.beginPath();
    ctx.moveTo(1094, 78);
    ctx.quadraticCurveTo(1112, 70, 1110, 58);
    ctx.lineTo(1104, 62);
    ctx.quadraticCurveTo(1102, 70, 1092, 74);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCat(ctx, world, t) {
  // Sable: a black cat silhouette on the sill, tail curling, green eyes.
  const x = 850, y = 478;
  ctx.fillStyle = PALETTE.catBlack;
  ctx.beginPath();
  ctx.ellipse(x, y - 18, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 8, y - 52, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 66);
  ctx.lineTo(x - 4, y - 82);
  ctx.lineTo(x + 4, y - 68);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 66);
  ctx.lineTo(x + 22, y - 82);
  ctx.lineTo(x + 28, y - 66);
  ctx.closePath();
  ctx.fill();
  const wag = Math.sin(t * 0.002) * 6;
  ctx.strokeStyle = PALETTE.catBlack;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 8);
  ctx.quadraticCurveTo(x - 62, y - 6 + wag, x - 58, y - 34 + wag);
  ctx.stroke();
  ctx.fillStyle = PALETTE.catEye;
  ellipse(ctx, x + 2, y - 54, 3, 4);
  ellipse(ctx, x + 14, y - 54, 3, 4);
}

function drawMira(ctx, world, t) {
  // Mira: dark-blue cloak, red scarf, hair bun — readable by silhouette.
  const m = world.mira;
  const x = m.x, feet = 620;
  const bob = m.walking ? Math.sin(t * 0.02) * 2 : Math.sin(t * 0.002) * 1;
  const dir = m.facing;
  ctx.save();
  ctx.translate(x, feet + bob);
  ctx.scale(dir, 1);
  // Cloak.
  ctx.fillStyle = PALETTE.cloak;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-11, -72);
  ctx.quadraticCurveTo(0, -84, 11, -72);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  // Legs, stepping while walking.
  ctx.strokeStyle = '#1c2c40';
  ctx.lineWidth = 6;
  const step = m.walking ? Math.sin(t * 0.02) * 7 : 0;
  ctx.beginPath();
  ctx.moveTo(-5, -8);
  ctx.lineTo(-5 + step, 0);
  ctx.moveTo(5, -8);
  ctx.lineTo(5 - step, 0);
  ctx.stroke();
  // Head, hair bun, scarf.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(2, -92, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath();
  ctx.arc(0, -96, 13, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-10, -102, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(-12, -78, 26, 7);
  ctx.beginPath();
  ctx.moveTo(10, -72);
  ctx.lineTo(22, -58 + (m.walking ? step * 0.5 : 0));
  ctx.lineTo(16, -56);
  ctx.lineTo(6, -70);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawInventory(ctx, world) {
  ctx.fillStyle = PALETTE.invBg;
  roundRect(ctx, 16, 14, 250, 64, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.invBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, 16, 14, 250, 64, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('POCKET', 30, 32);
  const slots = ['key', 'oil'];
  slots.forEach((id, i) => {
    const sx = 96 + i * 72, sy = 22;
    ctx.fillStyle = PALETTE.invSlot;
    roundRect(ctx, sx, sy, 56, 48, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.invBorder;
    ctx.stroke();
    if (world.inventory.includes(id)) {
      const item = ITEMS[id];
      ctx.fillStyle = item.color;
      if (id === 'key') {
        ctx.beginPath();
        ctx.arc(sx + 20, sy + 24, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(sx + 26, sy + 22, 20, 4);
        ctx.fillRect(sx + 40, sy + 22, 4, 10);
      } else {
        ctx.beginPath();
        ctx.ellipse(sx + 26, sy + 28, 14, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(sx + 22, sy + 8, 9, 8);
      }
    }
  });
  // Slot labels under the strip, always visible so the strip reads.
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '11px Georgia, serif';
  ctx.fillText('Brass key', 96, 92);
  ctx.fillText('Oil can', 168, 92);
}

function drawDialog(ctx, world) {
  if (!world.dialog) return;
  const { speaker, text } = world.dialog;
  ctx.fillStyle = PALETTE.dialogBg;
  roundRect(ctx, 90, 636, 1100, 70, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, 90, 636, 1100, 70, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.lampBrass;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(speaker, 112, 662);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, text, 1040);
  lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 112, 686 + i * 20));
}

function drawHotspotHints(ctx, world, showAll) {
  // A pulsing ring on every hotspot the player can use; the hovered one
  // gets its label beside the cursor.
  const t = world.timeMs;
  const pulse = 0.6 + 0.4 * Math.sin(t * 0.006);
  for (const h of HOTSPOTS) {
    const usable = hotspotUsable(world, h.id);
    if (!usable && !showAll) continue;
    ctx.save();
    ctx.globalAlpha = h.id === world.hover ? 1 : 0.55 * pulse;
    ctx.strokeStyle = PALETTE.hotspotRing;
    ctx.lineWidth = h.id === world.hover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, h.x, h.y, h.w, h.h, 12);
    ctx.stroke();
    ctx.restore();
  }
  if (world.hover) {
    const h = HOTSPOTS.find((x) => x.id === world.hover);
    if (h) {
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(h.label).width + 20;
      const lx = Math.min(Math.max(world.mouse.x + 14, 8), VIEW.w - w - 8);
      const ly = Math.max(world.mouse.y - 34, 8);
      ctx.fillStyle = 'rgba(12, 10, 8, 0.85)';
      roundRect(ctx, lx, ly, w, 26, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(h.label, lx + 10, ly + 18);
    }
  }
}

function hotspotUsable(world, id) {
  if (id === 'rug') return !world.flags.keyTaken;
  if (id === 'oil') return !world.flags.oilTaken;
  if (id === 'lamp') return true;
  if (id === 'cat') return true;
  return false;
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(8, 6, 5, 0.62)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('Mira and the Lantern of Tides', VIEW.w / 2, 250);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A point-and-click tale of one stormy night', VIEW.w / 2, 292);
  ctx.fillStyle = PALETTE.lampBrass;
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Click anywhere — or press Enter — to begin', VIEW.w / 2, 360);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Find the key. Feed the lamp oil. Light it before the ship finds the rocks.', VIEW.w / 2, 396);
  ctx.textAlign = 'left';
}

function drawWin(ctx, world) {
  const secs = Math.max(0, Math.round(((world.winAtMs ?? world.timeMs) - (world.startedAtMs ?? 0)) / 1000));
  ctx.fillStyle = 'rgba(8, 6, 5, 0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('The light is lit!', VIEW.w / 2, 250);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '21px Georgia, serif';
  ctx.fillText('The beam sweeps out over the water, and the ship turns away from the rocks.', VIEW.w / 2, 296);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Finished in ${secs}s with ${world.clicks} clicks — press R to play again`, VIEW.w / 2, 340);
  ctx.textAlign = 'left';
}

// The full frame, in scene order.
export function render(ctx, world, rain) {
  const t = world.timeMs;
  // Wall and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.w, FLOOR_Y);
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW.h);
  floor.addColorStop(0, PALETTE.floorTop);
  floor.addColorStop(1, PALETTE.floorBottom);
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, VIEW.w, VIEW.h - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = FLOOR_Y + 22; y < VIEW.h; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.w, y);
    ctx.stroke();
  }
  drawWindowView(ctx, world, rain, t);
  drawFireplace(ctx, t);
  drawRug(ctx, world);
  drawShelf(ctx, world);
  drawLamp(ctx, world, t);
  drawCat(ctx, world, t);
  drawMira(ctx, world, t);
  drawInventory(ctx, world);
  if (world.screen === 'play') drawHotspotHints(ctx, world, false);
  drawDialog(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  if (world.screen === 'win') drawWin(ctx, world);
  // Vignette: the painted look.
  const vg = ctx.createRadialGradient(640, 360, 320, 640, 360, 760);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}
