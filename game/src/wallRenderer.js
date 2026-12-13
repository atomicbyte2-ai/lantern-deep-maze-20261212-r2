// Carved stone walls with glowing cyan rune inlays over teal-black water.
// Walls are thick, light and bevelled so corridors read instantly at 300px.
import { TILE, tileAt } from './mazeGenerator.js';
import { hashTile } from './rng.js';

export const PALETTE = {
  water: '#06222b', waterDeep: '#04161d', wall: '#4a828d', wallTop: '#74adb5',
  wallEdge: '#9fd8d2', rune: '#39e6e0', amber: '#ffb340', cream: '#f4e8c8',
  brass: '#c9973f', ink: '#0a1a20', magenta: '#ff3d8a', exit: '#7dff4a',
  parchment: '#e8d5a8', danger: '#ff5a3c',
};
const RUNES = ['ᚱ', 'ᚦ', 'ᚨ', 'ᛟ', 'ᛗ', 'ᛚ', 'ᛊ', 'ᚹ'];

export function drawFloorTile(ctx, x, y, size, seed, lit) {
  ctx.fillStyle = hashTile(x, y, seed) > 0.5 ? PALETTE.water : PALETTE.waterDeep;
  ctx.fillRect(x * size, y * size, size, size);
  ctx.strokeStyle = 'rgba(80,200,205,0.16)';
  ctx.lineWidth = 1.5;
  const h = hashTile(x * 3, y * 7, seed);
  ctx.beginPath();
  ctx.arc(x * size + size * (0.3 + h * 0.4), y * size + size * 0.55, size * 0.22, 0.2, 2.6);
  ctx.stroke();
  if (lit > 0.55) {
    ctx.fillStyle = 'rgba(255,179,64,0.10)';
    ctx.fillRect(x * size, y * size, size, size);
  }
}

export function drawWallTile(ctx, maze, x, y, size, seed, time) {
  const px = x * size, py = y * size;
  ctx.fillStyle = '#173a42';
  ctx.fillRect(px, py, size, size);
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(px + 2, py + 2, size - 4, size - 4);
  ctx.fillStyle = PALETTE.wallTop;
  ctx.fillRect(px + 2, py + 2, size - 4, Math.max(5, size * 0.24));
  // Bright edge where the wall meets a corridor: instant readability.
  ctx.fillStyle = PALETTE.wallEdge;
  if (tileAt(maze, x, y + 1) !== TILE.WALL) ctx.fillRect(px + 2, py + size - 5, size - 4, 3);
  if (tileAt(maze, x, y - 1) !== TILE.WALL) ctx.fillRect(px + 2, py + 2, size - 4, 3);
  if (tileAt(maze, x + 1, y) !== TILE.WALL) ctx.fillRect(px + size - 5, py + 2, 3, size - 4);
  if (tileAt(maze, x - 1, y) !== TILE.WALL) ctx.fillRect(px + 2, py + 2, 3, size - 4);
  const h = hashTile(x, y, seed + 5);
  if (h > 0.62) {
    ctx.save();
    ctx.globalAlpha = 0.55 + 0.35 * Math.sin(time * 2 + h * 20);
    ctx.fillStyle = PALETTE.rune;
    ctx.font = `bold ${Math.round(size * 0.44)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = PALETTE.rune; ctx.shadowBlur = 7;
    ctx.fillText(RUNES[Math.floor(h * 97) % RUNES.length], px + size / 2, py + size / 2 + 1);
    ctx.restore();
  }
  // Stone cracks.
  ctx.strokeStyle = 'rgba(6,26,32,0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(px + size * h, py + 4);
  ctx.lineTo(px + size * (h * 0.7 + 0.15), py + size - 5);
  ctx.stroke();
}

export function drawGateTile(ctx, x, y, size, flooded, time) {
  const px = x * size, py = y * size;
  ctx.fillStyle = flooded ? '#0b4a63' : '#274b52';
  ctx.fillRect(px, py, size, size);
  ctx.strokeStyle = flooded ? '#3fc6ff' : PALETTE.rune;
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(px + (size / 4) * i, py + 4);
    ctx.lineTo(px + (size / 4) * i, py + size - 4);
    ctx.stroke();
  }
  ctx.fillStyle = flooded ? '#bdefff' : PALETTE.cream;
  ctx.font = `bold ${Math.round(size * 0.3)}px Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(flooded ? '≈' : 'ᚱ', px + size / 2, py + size / 2);
  if (!flooded) {
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.25 * Math.sin(time * 3);
    ctx.strokeStyle = PALETTE.rune;
    ctx.strokeRect(px + 3, py + 3, size - 6, size - 6);
    ctx.restore();
  }
}

export function drawExitSluice(ctx, x, y, size, time) {
  const px = x * size, py = y * size;
  ctx.save();
  ctx.shadowColor = PALETTE.exit; ctx.shadowBlur = 22;
  ctx.fillStyle = '#123d16';
  ctx.fillRect(px + 2, py + 2, size - 4, size - 4);
  ctx.strokeStyle = PALETTE.exit; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(px + size / 2, py + size * 0.62, size * 0.34, Math.PI, 0);
  ctx.lineTo(px + size * 0.84, py + size - 4);
  ctx.lineTo(px + size * 0.16, py + size - 4);
  ctx.closePath(); ctx.stroke();
  ctx.fillStyle = PALETTE.exit;
  ctx.font = `900 ${Math.round(size * 0.34)}px Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('EXIT', px + size / 2, py + size * 0.58);
  const pulse = 0.5 + 0.5 * Math.sin(time * 4);
  ctx.globalAlpha = 0.35 + pulse * 0.4;
  ctx.beginPath();
  ctx.arc(px + size / 2, py + size / 2, size * (0.5 + pulse * 0.16), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
