// inventory.js — the fat tray along the bottom: everything you have found,
// big icons with labels, click to select, plus the banner and melting meter.
import { fillRR, strokeRR, circle, ring, text, button, INK, PAPER, CORAL, TEAL, MINT, LEMON, BERRY } from "./draw.js";
import { ITEM_INFO } from "./clues.js";
import { formatTime, meltPercent } from "./state.js";

export function drawItemIcon(ctx, id, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === "spoon") {
    ctx.rotate(-0.5);
    fillRR(ctx, -3, -4, 6, 30, 3, "#9fb3bd");
    ctx.beginPath(); ctx.ellipse(0, -14, 10, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#e6edf2"; ctx.fill();
    ctx.strokeStyle = "#8fa3ad"; ctx.lineWidth = 2.5; ctx.stroke();
  } else if (id === "token") {
    circle(ctx, 0, 0, 17, LEMON);
    ring(ctx, 0, 0, 17, "#c9932b", 3);
    text(ctx, "☀", 0, 1, 19, "#8a5a00");
  } else if (id === "key") {
    ctx.rotate(-0.4);
    ring(ctx, -13, 0, 11, "#c9932b", 6);
    fillRR(ctx, -4, -3.5, 32, 7, 3, "#f4c95d");
    fillRR(ctx, 18, 3, 6, 11, 2, "#f4c95d");
    fillRR(ctx, 27, 3, 6, 14, 2, "#f4c95d");
  } else if (id === "note") {
    fillRR(ctx, -15, -19, 30, 38, 4, "#dff4ff");
    strokeRR(ctx, -15, -19, 30, 38, 4, "#19b8c4", 2.5);
    text(ctx, "❄", 0, -8, 16, TEAL);
    [2, 10].forEach((ly) => fillRR(ctx, -10, ly, 20, 3, 1.5, "#7fc8d8"));
  } else if (id === "crank") {
    ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-16, 12); ctx.lineTo(2, 12); ctx.lineTo(2, -8); ctx.lineTo(18, -8); ctx.stroke();
    circle(ctx, -16, 12, 8, CORAL);
    circle(ctx, 18, -8, 7, "#5e35b1");
  } else if (id === "recipe") {
    fillRR(ctx, -16, -19, 32, 38, 4, "#fff3d6");
    strokeRR(ctx, -16, -19, 32, 38, 4, BERRY, 2.5);
    circle(ctx, -7, -9, 6, MINT); circle(ctx, 6, -9, 6, BERRY); circle(ctx, 0, 3, 6, LEMON);
    fillRR(ctx, -10, 12, 20, 3, 1.5, "#d8a7b8");
  }
  ctx.restore();
}

export function drawBanner(ctx, state) {
  fillRR(ctx, 0, 0, 1280, 56, 0, "#123f42");
  text(ctx, "🍦 GELATO LOCKDOWN", 18, 20, 25, "#ffe066", "left");
  text(ctx, "The Noon Parlour Escape — open 3 locks before it melts!", 18, 43, 14.5, "#bfe8e2", "left", 700);
  // Melting meter with a dripping scoop.
  const melt = meltPercent(state);
  text(ctx, "MELTING", 742, 17, 14, "#ffffff", "left");
  fillRR(ctx, 742, 28, 190, 16, 8, "rgba(255,255,255,0.25)");
  const grad = ctx.createLinearGradient(742, 0, 932, 0);
  grad.addColorStop(0, "#3ddc97"); grad.addColorStop(0.6, "#ffd23f"); grad.addColorStop(1, "#ff5d5d");
  fillRR(ctx, 742, 28, Math.max(16, 190 * melt / 100), 16, 8, grad);
  circle(ctx, 742 + 190 * melt / 100, 36, 8, "#ff5d8f");
  text(ctx, melt + "%", 946, 37, 17, "#ffe066", "left");
  text(ctx, "⏱ " + formatTime(state.elapsed), 1010, 28, 20, "#ffffff", "left");
  button(state, "hint", 1106, 10, 52, 36, "? HINT", { ctx, bg: BERRY, size: 14.5 });
  button(state, "pause", 1164, 10, 48, 36, state.paused ? "▶" : "❚❚", { ctx, bg: TEAL, size: 15 });
  button(state, "mute", 1218, 10, 48, 36, state.muted ? "♪✕" : "♪", { ctx, bg: TEAL, size: 17 });
}

export function drawInventoryTray(ctx, state, t) {
  fillRR(ctx, 0, 404, 1280, 76, 0, "#123f42");
  text(ctx, "INVENTORY", 18, 428, 16, "#ffe066", "left");
  text(ctx, "click an item, then click where to use it", 18, 452, 12.5, "#bfe8e2", "left", 700);
  const slotW = 128, startX = 196;
  for (let i = 0; i < 6; i++) {
    const x = startX + i * (slotW + 10), y = 412;
    const id = state.inventory[i];
    const selected = id && state.selected === id;
    fillRR(ctx, x, y, slotW, 60, 12, selected ? "#ffe066" : "rgba(255,255,255,0.12)");
    strokeRR(ctx, x, y, slotW, 60, 12, selected ? "#ffffff" : "rgba(255,255,255,0.4)", selected ? 3.5 : 2);
    if (id) {
      drawItemIcon(ctx, id, x + 32, y + 30, 0.95);
      const label = ITEM_INFO[id].label;
      const words = label.split(" ");
      if (words.length > 1) {
        text(ctx, words[0], x + 86, y + 21, 14.5, selected ? INK : "#ffffff");
        text(ctx, words.slice(1).join(" "), x + 86, y + 41, 14.5, selected ? INK : "#ffffff");
      } else {
        text(ctx, label, x + 86, y + 31, 15, selected ? INK : "#ffffff");
      }
      state.buttons.push({ id: "item:" + id, x, y, w: slotW, h: 60 });
    } else {
      text(ctx, "· empty ·", x + slotW / 2, y + 31, 13, "rgba(255,255,255,0.45)");
    }
  }
  // Lock progress pips at the tray's right end.
  const locks = [["1 DIAL", state.locks.dial], ["2 KEYPAD", state.locks.keypad], ["3 CRANK", state.locks.crank]];
  locks.forEach(([label, open], i) => {
    const x = 1052 + i * 74;
    circle(ctx, x + 16, 430, 14, open ? MINT : CORAL);
    ring(ctx, x + 16, 430, 14, "#ffffff", 2.5);
    text(ctx, open ? "✓" : "🔒", x + 16, 431, open ? 15 : 12, "#ffffff");
    text(ctx, label, x + 16, 458, 11.5, "#ffffff");
  });
  // Item flying into the tray after a pickup.
  if (state.flyItem && !state.shot) {
    const f = state.flyItem;
    const slot = state.inventory.indexOf(f.id);
    const tx = startX + slot * (slotW + 10) + 32, ty = 442;
    const k = Math.min(1, f.t);
    const x = f.x + (tx - f.x) * k;
    const y = f.y + (ty - f.y) * k - Math.sin(k * Math.PI) * 70;
    drawItemIcon(ctx, f.id, x, y, 1.25 - k * 0.3);
  }
}
