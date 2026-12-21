// locks.js — the three lock devices and the exit door, drawn big and labelled
// so the room's structure reads in one glance: freezer dial, safe keypad,
// jukebox crank, and a door wearing all three bolts.
import { fillRR, strokeRR, circle, ring, text, lockLabel, hotspot, INK, CORAL, TEAL, MINT, LEMON, BERRY } from "./draw.js";

export const FREEZER = { x: 688, y: 108, w: 132, h: 296 };
export const SAFE = { x: 836, y: 196, w: 132, h: 208 };
export const JUKEBOX = { x: 982, y: 128, w: 116, h: 276 };
export const DOOR = { x: 1112, y: 84, w: 144, h: 320 };

export function drawDialFace(ctx, cx, cy, r, value, open) {
  circle(ctx, cx, cy, r + 7, "#ffffff");
  circle(ctx, cx, cy, r, open ? "#d8f7e8" : "#123f42");
  for (let n = 0; n < 10; n++) {
    const ang = -Math.PI / 2 + (n / 10) * Math.PI * 2;
    const nx = cx + Math.cos(ang) * (r - 15), ny = cy + Math.sin(ang) * (r - 15);
    text(ctx, String(n), nx, ny, r > 60 ? 24 : 17, open ? TEAL : (n === value ? "#ffe066" : "#ffffff"));
  }
  const ang = -Math.PI / 2 + (value / 10) * Math.PI * 2;
  ctx.strokeStyle = CORAL; ctx.lineWidth = r > 60 ? 9 : 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ang) * (r - 30), cy + Math.sin(ang) * (r - 30)); ctx.stroke();
  circle(ctx, cx, cy, r > 60 ? 17 : 11, LEMON);
  ring(ctx, cx, cy, r > 60 ? 17 : 11, "#ffffff", 3);
  text(ctx, String(value), cx, cy + 1, r > 60 ? 20 : 13, INK);
}

export function drawFreezer(ctx, state, t) {
  const { x, y, w, h } = FREEZER;
  hotspot(state, "freezer", x, y, w, h);
  fillRR(ctx, x, y, w, h, 16, state.locks.dial ? "#bdf0dc" : "#9fe3d4");
  strokeRR(ctx, x, y, w, h, 16, "#ffffff", 4);
  fillRR(ctx, x + 10, y + 44, w - 20, 74, 10, "rgba(255,255,255,0.65)");
  // Frosty tubs behind the freezer glass.
  ["#ff5d8f", "#ffd23f", "#3ddc97", "#4361ee"].forEach((c, i) => {
    circle(ctx, x + 30 + (i % 2) * 62, y + 68 + Math.floor(i / 2) * 34, 16, c);
    circle(ctx, x + 24 + (i % 2) * 62, y + 62 + Math.floor(i / 2) * 34, 5, "rgba(255,255,255,0.9)");
  });
  if (state.locks.dial) {
    fillRR(ctx, x + w / 2 - 46, y + 66, 92, 34, 17, "#ffffff");
    strokeRR(ctx, x + w / 2 - 46, y + 66, 92, 34, 17, MINT, 3);
    text(ctx, "OPEN!", x + w / 2, y + 84, 22, TEAL);
    // Cold vapour spilling out.
    for (let i = 0; i < 5; i++) {
      const vx = x + 18 + i * 24, vy = y + 128 + Math.sin(t * 2 + i * 1.6) * 5;
      circle(ctx, vx, vy, 13, "rgba(255,255,255,0.55)");
    }
  }
  drawDialFace(ctx, x + w / 2, y + 186, 52, state.dialValue, state.locks.dial);
  // Entered-number slots.
  for (let i = 0; i < 3; i++) {
    const sx = x + w / 2 - 44 + i * 36;
    fillRR(ctx, sx, y + 252, 30, 34, 8, state.locks.dial ? MINT : "#ffffff");
    text(ctx, state.locks.dial ? "✓" : (state.dialEntered[i] ?? "·"), sx + 15, y + 270, 20, state.locks.dial ? "#ffffff" : INK);
  }
}

export function drawKeypadGrid(ctx, x, y, cell, entry, open, register, state) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
  keys.forEach((k, i) => {
    const kx = x + (i % 3) * (cell + 6), ky = y + Math.floor(i / 3) * (cell + 6);
    fillRR(ctx, kx, ky, cell, cell, 9, open ? "#d8f7e8" : "#fff8e7");
    strokeRR(ctx, kx, ky, cell, cell, 9, "#c9932b", 2.5);
    text(ctx, k, kx + cell / 2, ky + cell / 2 + 1, cell * 0.52, INK);
    if (register) state.buttons.push({ id: "key:" + k, x: kx, y: ky, w: cell, h: cell });
  });
}

export function drawSafe(ctx, state) {
  const { x, y, w, h } = SAFE;
  hotspot(state, "safe", x, y, w, h);
  fillRR(ctx, x, y, w, h, 16, state.locks.keypad ? "#ffe9a8" : "#f4c95d");
  strokeRR(ctx, x, y, w, h, 16, "#ffffff", 4);
  strokeRR(ctx, x + 9, y + 40, w - 18, h - 50, 12, "#c9932b", 3.5);
  // Display showing typed digits.
  fillRR(ctx, x + 18, y + 48, w - 36, 30, 8, "#123f42");
  const shown = state.locks.keypad ? "OPEN" : (state.keypadEntry.padEnd(4, "·").split("").join(" "));
  text(ctx, shown, x + w / 2, y + 64, 19, state.locks.keypad ? "#7dffb0" : "#ffe066");
  drawKeypadGrid(ctx, x + 24, y + 86, 24, state.keypadEntry, state.locks.keypad, false, state);
  if (state.locks.keypad) text(ctx, "CRANK INSIDE ✓", x + w / 2, y + h - 13, 13.5, "#8a5a00");
}

export function drawJukebox(ctx, state, t) {
  const { x, y, w, h } = JUKEBOX;
  hotspot(state, "jukebox", x, y, w, h);
  // Arched jukebox body with rainbow tubes.
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 64);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 64);
  ctx.lineTo(x + w, y + h); ctx.closePath();
  ctx.fillStyle = state.locks.crank ? "#7c4dff" : "#5e35b1"; ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.stroke();
  ["#ff5d8f", "#ffd23f", "#3ddc97", "#19b8c4"].forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 86, 46 - i * 10, Math.PI, 0);
    ctx.strokeStyle = c; ctx.lineWidth = 7;
    ctx.globalAlpha = state.crankWind >= 100 || state.locks.crank ? 1 : 0.45 + 0.25 * Math.sin(t * 3 + i);
    ctx.stroke(); ctx.globalAlpha = 1;
  });
  text(ctx, "JUKEBOX", x + w / 2, y + 102, 17, "#ffffff");
  // Speaker grille and record.
  circle(ctx, x + w / 2, y + 140, 27, "#1d1430");
  ring(ctx, x + w / 2, y + 140, 19, "#3a2a5e", 3);
  circle(ctx, x + w / 2, y + 140, 9, BERRY);
  // Three flavour levers.
  const flavours = [["MIN", MINT], ["BER", BERRY], ["LEM", LEMON]];
  flavours.forEach(([name, colour], i) => {
    const lx = x + 16 + i * 36, ly = y + 184;
    const pulled = state.locks.crank || i < state.leverProgress;
    fillRR(ctx, lx, ly, 28, 52, 9, "#ffffff");
    circle(ctx, lx + 14, ly + (pulled ? 40 : 13), 11, colour);
    ring(ctx, lx + 14, ly + (pulled ? 40 : 13), 11, "#ffffff", 2.5);
    text(ctx, name, lx + 14, ly + 64, 9, "#ffffff");
  });
  // Crank socket / fitted crank.
  const cx = x + w - 16, cy = y + 146;
  if (state.crankFitted) {
    const ang = (state.crankWind / 100) * Math.PI * 6 + t * (state.winding ? 9 : 0);
    ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 26, cy + Math.sin(ang) * 26); ctx.stroke();
    circle(ctx, cx + Math.cos(ang) * 30, cy + Math.sin(ang) * 30, 9, CORAL);
  } else {
    circle(ctx, cx, cy, 12, "#1d1430");
    ring(ctx, cx, cy, 12, "#ffd23f", 3.5);
    text(ctx, "crank?", cx - 4, cy + 26, 12, "#ffe066");
  }
  // Wind meter.
  fillRR(ctx, x + 12, y + h - 18, w - 24, 10, 5, "rgba(255,255,255,0.35)");
  fillRR(ctx, x + 12, y + h - 18, (w - 24) * (state.crankWind / 100), 10, 5, LEMON);
}

export function drawDoor(ctx, state, t) {
  const { x, y, w, h } = DOOR;
  hotspot(state, "door", x, y, w, h);
  const allOpen = state.locks.dial && state.locks.keypad && state.locks.crank;
  // Frame and beach light when every bolt is open.
  fillRR(ctx, x - 8, y - 8, w + 16, h + 8, 14, "#8a5a33");
  if (state.won) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#8fe3ff"); g.addColorStop(0.6, "#c9f4ff"); g.addColorStop(1, "#ffe9a8");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    circle(ctx, x + w - 34, y + 44, 20, "#ffe066");
    ctx.fillStyle = "#19b8c4"; ctx.fillRect(x, y + h - 96, w, 42);
    ctx.fillStyle = "#ffe9a8"; ctx.fillRect(x, y + h - 54, w, 54);
    text(ctx, "BEACH!", x + w / 2, y + 96, 26, TEAL);
  } else {
    fillRR(ctx, x, y, w, h, 8, allOpen ? "#2a9d8f" : "#177e89");
    strokeRR(ctx, x + 14, y + 16, w - 28, 118, 10, "rgba(255,255,255,0.55)", 3);
    strokeRR(ctx, x + 14, y + 196, w - 28, 104, 10, "rgba(255,255,255,0.55)", 3);
    // Porthole window onto the beach.
    circle(ctx, x + w / 2, y + 74, 34, "#c9f4ff");
    ring(ctx, x + w / 2, y + 74, 34, "#ffffff", 5);
    circle(ctx, x + w / 2 + 14, y + 60, 10, "#ffe066");
    ctx.fillStyle = "#19b8c4";
    ctx.beginPath(); ctx.arc(x + w / 2, y + 74, 31, 0.25, Math.PI - 0.25); ctx.closePath(); ctx.fill();
    text(ctx, "EXIT", x + w / 2, y + 128, 25, "#ffffff");
    text(ctx, "TO THE BEACH", x + w / 2, y + 152, 13.5, "#bfe8e2");
    circle(ctx, x + 24, y + 176, 9, LEMON);
    ring(ctx, x + 24, y + 176, 9, "#ffffff", 2.5);
  }
  // The three bolts, numbered to match the three locks.
  const bolts = [state.locks.dial, state.locks.keypad, state.locks.crank];
  bolts.forEach((open, i) => {
    const bx = x + 34 + i * 38, by = y + h - 26;
    circle(ctx, bx, by, 16, open ? MINT : CORAL);
    ring(ctx, bx, by, 16, "#ffffff", 3);
    text(ctx, open ? "✓" : String(i + 1), bx, by + 1, 16, "#ffffff");
  });
  if (allOpen && !state.won) {
    const pulse = 1 + Math.sin(t * 4) * 0.04;
    ctx.save(); ctx.translate(x + w / 2, y + 176); ctx.scale(pulse, pulse);
    text(ctx, "TURN THE KEY!", 0, 0, 19, "#ffe066");
    ctx.restore();
  }
}

// Labels drawn last, in the wall space above each device, so no neighbouring
// machine ever clips the words that name the three locks.
export function drawLockLabels(ctx, state) {
  lockLabel(ctx, FREEZER.x + FREEZER.w / 2, FREEZER.y - 18, "LOCK 1 · FREEZER DIAL", state.locks.dial, TEAL);
  lockLabel(ctx, SAFE.x + SAFE.w / 2, SAFE.y - 18, "LOCK 2 · SAFE KEYPAD", state.locks.keypad, "#b97e10");
  lockLabel(ctx, JUKEBOX.x + JUKEBOX.w / 2, JUKEBOX.y - 18, "LOCK 3 · CRANK & LEVERS", state.locks.crank, "#5e35b1");
}
