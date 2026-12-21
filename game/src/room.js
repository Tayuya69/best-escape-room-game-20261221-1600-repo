// room.js — paints the whole parlour in one frame: arched sea window, striped
// awning, menu board clue, rainbow gelato counter, poster, plant and till.
// The three lock devices themselves live in locks.js.
import { rr, fillRR, strokeRR, circle, ring, text, hotspot, seeded, INK, PAPER, CORAL, TEAL, MINT, LEMON, BERRY } from "./draw.js";
import { MENU_LINES, SUNDAE_LAYERS } from "./clues.js";

export const ROOM_TOP = 56, ROOM_BOTTOM = 404;

export function drawWallsAndFloor(ctx, t) {
  // Pastel walls: mint left, lemon cream centre, coral blush right.
  ctx.fillStyle = "#cdeedd"; ctx.fillRect(0, ROOM_TOP, 430, ROOM_BOTTOM - ROOM_TOP);
  ctx.fillStyle = "#fdf3d8"; ctx.fillRect(430, ROOM_TOP, 430, ROOM_BOTTOM - ROOM_TOP);
  ctx.fillStyle = "#ffe3d9"; ctx.fillRect(860, ROOM_TOP, 420, ROOM_BOTTOM - ROOM_TOP);
  // Sunlight wash from the window.
  const sun = ctx.createLinearGradient(60, 60, 700, 404);
  sun.addColorStop(0, "rgba(255,236,160,0.55)");
  sun.addColorStop(1, "rgba(255,236,160,0)");
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.moveTo(70, 90); ctx.lineTo(300, 90); ctx.lineTo(720, 404); ctx.lineTo(240, 404);
  ctx.closePath(); ctx.fill();
  // Checkered floor in perspective.
  for (let row = 0; row < 4; row++) {
    const y = 356 + row * 12, h = 12;
    for (let col = 0; col < 16; col++) {
      ctx.fillStyle = (row + col) % 2 ? "#0e7c86" : "#fff8e7";
      ctx.globalAlpha = 0.9;
      ctx.fillRect(col * 80 + (row % 2) * 0, y, 80, h);
    }
  }
  ctx.globalAlpha = 1;
  // Dust motes drifting in the sunbeam.
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  for (let i = 0; i < 26; i++) {
    const x = 90 + seeded(i, 1) * 520 + Math.sin(t * 0.4 + i) * 6;
    const y = 90 + seeded(i, 2) * 290 + Math.cos(t * 0.3 + i * 2) * 5;
    circle(ctx, x, y, 1.8, "rgba(255,255,255,0.75)");
  }
}

export function drawWindow(ctx, state, t) {
  const x = 46, y = 78, w = 252, h = 252;
  hotspot(state, "window", x, y, w, h);
  // Arched frame.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 58, x + w, y + 90);
  ctx.lineTo(x + w, y + h); ctx.closePath();
  ctx.clip();
  // Sky and turquoise sea.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#8fe3ff"); sky.addColorStop(0.55, "#c9f4ff"); sky.addColorStop(0.56, "#19b8c4"); sky.addColorStop(1, "#0e7c86");
  ctx.fillStyle = sky; ctx.fillRect(x, y - 40, w, h + 40);
  circle(ctx, x + 196, y + 52, 27, "#ffe066");
  ring(ctx, x + 196, y + 52, 36, "rgba(255,224,102,0.55)", 7);
  // Sea sparkle.
  for (let i = 0; i < 34; i++) {
    const sx = x + 12 + seeded(i, 3) * (w - 24);
    const sy = y + 150 + seeded(i, 4) * 92;
    const tw = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7);
    ctx.fillStyle = "rgba(255,255,255," + (0.35 + tw * 0.6).toFixed(2) + ")";
    ctx.fillRect(sx, sy, 10 + tw * 8, 2.6);
  }
  // Sailboat drifting.
  const bx = x + 66 + Math.sin(t * 0.22) * 16, by = y + 168 + Math.sin(t * 0.9) * 2;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.moveTo(bx, by - 46); ctx.lineTo(bx, by - 4); ctx.lineTo(bx + 30, by - 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd9e2";
  ctx.beginPath(); ctx.moveTo(bx - 4, by - 38); ctx.lineTo(bx - 4, by - 4); ctx.lineTo(bx - 26, by - 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = CORAL;
  ctx.beginPath(); ctx.moveTo(bx - 30, by); ctx.lineTo(bx + 34, by); ctx.lineTo(bx + 24, by + 13); ctx.lineTo(bx - 20, by + 13); ctx.closePath(); ctx.fill();
  // Striped awning fluttering at the top.
  for (let i = 0; i < 8; i++) {
    const ax = x - 6 + i * 33;
    const flutter = Math.sin(t * 3 + i * 0.9) * 3;
    ctx.fillStyle = i % 2 ? "#ffffff" : CORAL;
    ctx.beginPath();
    ctx.moveTo(ax, y + 26); ctx.lineTo(ax + 33, y + 26);
    ctx.lineTo(ax + 29, y + 62 + flutter); ctx.lineTo(ax + 4, y + 62 - flutter);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 58, x + w, y + 90);
  ctx.lineTo(x + w, y + h); ctx.closePath();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 9; ctx.stroke();
  ctx.strokeStyle = TEAL; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 18); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
}

export function drawMenuBoard(ctx, state) {
  const x = 322, y = 72, w = 228, h = 168;
  hotspot(state, "menu", x, y, w, h);
  fillRR(ctx, x - 6, y - 6, w + 12, h + 12, 16, "#8a5a33");
  fillRR(ctx, x, y, w, h, 12, "#123f42");
  text(ctx, "★ TODAY'S SCOOPS ★", x + w / 2, y + 26, 19, "#ffe066");
  MENU_LINES.forEach(([name, price, colour], i) => {
    const ly = y + 60 + i * 32;
    circle(ctx, x + 30, ly, 12, colour);
    circle(ctx, x + 26, ly - 4, 4, "rgba(255,255,255,0.75)");
    text(ctx, name, x + 52, ly, 21, "#ffffff", "left");
    text(ctx, price, x + w - 34, ly, 27, "#ffe066");
    ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2;
    ctx.setLineDash([2, 6]);
    ctx.beginPath(); ctx.moveTo(x + 130, ly + 6); ctx.lineTo(x + w - 58, ly + 6); ctx.stroke();
    ctx.setLineDash([]);
  });
  text(ctx, "“the freezer loves today's", x + w / 2, y + h - 27, 14, "#bfe8e2");
  text(ctx, "scoops, in menu order”", x + w / 2, y + h - 10, 14, "#bfe8e2");
}

export function drawSundaePoster(ctx, state, x = 566, y = 72, w = 104, h = 168, big = false) {
  if (!big) hotspot(state, "poster", x, y, w, h);
  fillRR(ctx, x, y, w, h, 10, "#ffffff");
  strokeRR(ctx, x, y, w, h, 10, BERRY, 3);
  text(ctx, "SUNDAE", x + w / 2, y + 15, h > 180 ? 20 : 15, BERRY);
  text(ctx, "LAYERS", x + w / 2, y + (h > 180 ? 38 : 32), h > 180 ? 20 : 15, BERRY);
  // Glass with four counted layers, top to bottom.
  const gx = x + w / 2, top = y + 46, layerH = Math.max(16, (h - 70) / 4);
  SUNDAE_LAYERS.forEach(([name, count, colour], i) => {
    const ly = top + i * layerH;
    const lw = w - 24 - i * 3;
    fillRR(ctx, gx - lw / 2, ly, lw, layerH - 3, 6, colour);
    text(ctx, name + " " + count, gx, ly + layerH / 2 - 1, Math.min(16, layerH - 4, w / 7), "#ffffff");
  });
  const baseY = top + 4 * layerH + 4;
  ctx.strokeStyle = TEAL; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(gx, baseY); ctx.lineTo(gx, baseY + 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gx - 24, baseY + 14); ctx.lineTo(gx + 24, baseY + 14); ctx.stroke();
  circle(ctx, gx + 30, top - 4, 8, "#d90429");
  ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(gx + 30, top - 10); ctx.quadraticCurveTo(gx + 38, top - 20, gx + 44, top - 21); ctx.stroke();
}

const TUBS = [
  ["LEMON", "#ffd23f"], ["MINT", "#3ddc97"], ["BERRY", "#ff5d8f"], ["MANGO", "#ff9f1c"],
  ["PISTACHIO", "#8ac926"], ["BLUEBERRY", "#4361ee"], ["VANILLA", "#fff3d6"], ["CHOCO", "#7a4a2b"],
];

export function drawCounter(ctx, state, t) {
  const x = 306, y = 262, w = 368, h = 142;
  hotspot(state, "counter", x, y, w, h);
  // Counter body and glass case.
  fillRR(ctx, x, y + 62, w, h - 62, 10, CORAL);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.05)";
    ctx.fillRect(x + 8 + i * 45, y + 72, 34, h - 84);
  }
  fillRR(ctx, x - 4, y + 52, w + 8, 16, 8, "#ffffff");
  fillRR(ctx, x + 6, y, w - 12, 58, 12, "rgba(200,240,255,0.55)");
  strokeRR(ctx, x + 6, y, w - 12, 58, 12, "#ffffff", 3.5);
  // Rainbow tubs with glossy scoops.
  TUBS.forEach(([name, colour], i) => {
    const tx = x + 16 + i * 44, ty = y + 30;
    fillRR(ctx, tx, ty, 38, 24, 5, "#e8f6f8");
    circle(ctx, tx + 12, ty + 2, 11, colour);
    circle(ctx, tx + 26, ty + 2, 11, colour);
    circle(ctx, tx + 19, ty - 6, 11, colour);
    circle(ctx, tx + 15, ty - 10, 3.6, "rgba(255,255,255,0.85)");
    text(ctx, name.slice(0, 4), tx + 19, ty + 15, 9.5, INK);
  });
  text(ctx, "GELATO — MELTING FAST!", x + w / 2 + 72, y + 84, 15.5, "#ffffff");
  // The sundae spoon, until taken.
  if (!state.spoonTaken) {
    const sx = x + w - 52, sy = y + 44 + Math.sin(t * 2.2) * 2;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.6);
    fillRR(ctx, -3, -6, 6, 34, 3, "#c0c8ce");
    ctx.beginPath(); ctx.ellipse(0, -14, 9, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#e6edf2"; ctx.fill();
    ctx.strokeStyle = "#8fa3ad"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    text(ctx, "spoon!", sx + 4, sy + 34, 13, TEAL);
  }
  // Till with the brass token.
  const tx = x + 16, ty = y + 58;
  hotspot(state, "till", tx, ty, 74, 40);
  fillRR(ctx, tx, ty + 14, 74, 28, 7, TEAL);
  fillRR(ctx, tx + 10, ty, 54, 20, 6, "#0a5a63");
  text(ctx, state.tokenTaken ? "NOON" : "★ 1 ★", tx + 37, ty + 11, 13, "#ffe066");
  circle(ctx, tx + 58, ty + 28, 6, LEMON);
}

export function drawPlant(ctx, state, t) {
  const x = 268, y = 330;
  hotspot(state, "plant", x - 34, y - 78, 68, 112);
  fillRR(ctx, x - 24, y, 48, 40, 6, "#e76f51");
  fillRR(ctx, x - 28, y - 8, 56, 14, 6, "#c7512f");
  for (let i = 0; i < 9; i++) {
    const ang = -Math.PI / 2 + (i - 4) * 0.34 + Math.sin(t * 1.4 + i) * 0.05;
    const len = 46 + seeded(i, 7) * 26;
    const lx = x + Math.cos(ang) * len, ly = y - 6 + Math.sin(ang) * len;
    ctx.strokeStyle = "#1faa7a"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.5, y - 6 + Math.sin(ang) * len * 0.6, lx, ly); ctx.stroke();
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(ang + 0.7);
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? "#37c99a" : "#1faa7a"; ctx.fill();
    ctx.restore();
  }
}

