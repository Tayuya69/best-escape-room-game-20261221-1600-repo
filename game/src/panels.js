// panels.js — zoom views over the dimmed room: the big freezer dial, the huge
// safe keypad beside its clues, the crank-and-levers jukebox, clue cards,
// the hint ladder, and the beach victory screen.
import { fillRR, strokeRR, circle, ring, text, wrapText, button, seeded, INK, PAPER, CORAL, TEAL, MINT, LEMON, BERRY } from "./draw.js";
import { MENU_LINES, SUNDAE_LAYERS, EXAMINE, HINTS, ITEM_INFO, currentHintKey } from "./clues.js";
import { drawDialFace, drawKeypadGrid } from "./locks.js";
import { drawSundaePoster } from "./room.js";
import { drawItemIcon } from "./inventory.js";
import { formatTime, starRating, hasItem } from "./state.js";

function panelShell(ctx, state, title, colour) {
  ctx.fillStyle = "rgba(10,40,44,0.62)";
  ctx.fillRect(0, 56, 1280, 348);
  const x = 240, y = 72, w = 800, h = 316;
  fillRR(ctx, x, y, w, h, 20, PAPER);
  strokeRR(ctx, x, y, w, h, 20, colour, 5);
  fillRR(ctx, x, y, w, 48, 20, colour);
  ctx.fillRect(x, y + 28, w, 20);
  text(ctx, title, x + w / 2, y + 25, 24, "#ffffff");
  button(state, "close", x + w - 52, y + 7, 40, 36, "✕", { ctx, bg: "rgba(0,0,0,0.25)", size: 18 });
  return { x, y, w, h };
}

export function drawDialPanel(ctx, state, t) {
  const p = panelShell(ctx, state, state.locks.dial ? "🔓 LOCK 1 OPEN — THE FREEZER SINGS" : "LOCK 1 · THE FREEZER DIAL", TEAL);
  // Menu clue card on the left.
  fillRR(ctx, p.x + 28, p.y + 68, 236, 196, 14, "#123f42");
  text(ctx, "★ MENU BOARD ★", p.x + 146, p.y + 92, 18, "#ffe066");
  MENU_LINES.forEach(([name, price, colour], i) => {
    const ly = p.y + 128 + i * 40;
    circle(ctx, p.x + 58, ly, 13, colour);
    text(ctx, name, p.x + 82, ly, 20, "#ffffff", "left");
    text(ctx, price, p.x + 228, ly, 28, "#ffe066");
  });
  text(ctx, "“in menu order”", p.x + 146, p.y + 248, 15, "#bfe8e2");
  // The big dial in the middle.
  drawDialFace(ctx, p.x + 420, p.y + 178, 96, state.dialValue, state.locks.dial);
  text(ctx, "drag the dial · ← → keys · click − / +", p.x + 420, p.y + 64, 14.5, TEAL);
  button(state, "dial:-1", p.x + 288, p.y + 156, 54, 44, "−", { ctx, bg: CORAL, size: 26 });
  button(state, "dial:+1", p.x + 498, p.y + 156, 54, 44, "+", { ctx, bg: MINT, size: 26 });
  // Entered slots and SET on the right.
  text(ctx, state.locks.dial ? "IT CLICKED OPEN!" : "THREE NUMBERS", p.x + 672, p.y + 86, 18, INK);
  for (let i = 0; i < 3; i++) {
    const sx = p.x + 596 + i * 56;
    fillRR(ctx, sx, p.y + 104, 48, 56, 10, state.locks.dial ? MINT : "#ffffff");
    strokeRR(ctx, sx, p.y + 104, 48, 56, 10, TEAL, 3);
    text(ctx, state.locks.dial ? "✓" : (state.dialEntered[i] ?? "·"), sx + 24, p.y + 133, 30, state.locks.dial ? "#ffffff" : INK);
  }
  if (state.locks.dial) {
    drawItemIcon(ctx, "key", p.x + 640, p.y + 208, 1.15);
    drawItemIcon(ctx, "note", p.x + 712, p.y + 208, 1.15);
    text(ctx, "brass key + frozen note!", p.x + 676, p.y + 246, 16, TEAL);
    button(state, "close", p.x + 612, p.y + 262, 128, 44, "TAKE THEM ✓", { ctx, bg: MINT, size: 16 });
  } else {
    wrapText(ctx, "Turn to a number, press SET. Three right numbers in a row and the freezer opens.", p.x + 676, p.y + 186, 190, 15.5, INK);
    button(state, "dial:set", p.x + 604, p.y + 252, 144, 52, "SET ▸", { ctx, bg: CORAL, size: 22 });
  }
}

export function drawKeypadPanel(ctx, state) {
  const p = panelShell(ctx, state, state.locks.keypad ? "🔓 LOCK 2 OPEN — THE SAFE GIVES UP ITS CRANK" : "LOCK 2 · THE BRASS SAFE KEYPAD", "#b97e10");
  // Frozen note clue.
  fillRR(ctx, p.x + 28, p.y + 62, 252, 96, 14, "#dff4ff");
  strokeRR(ctx, p.x + 28, p.y + 62, 252, 96, 14, "#19b8c4", 3);
  text(ctx, "❄ FROZEN NOTE ❄", p.x + 154, p.y + 84, 17, TEAL);
  wrapText(ctx, "“Safe code = the scoops in each sundae layer, top to bottom.”", p.x + 154, p.y + 108, 224, 16, INK);
  // Sundae poster clue beside it.
  drawSundaePoster(ctx, state, p.x + 66, p.y + 166, 176, 138, true);
  // The safe itself: display + huge keys.
  fillRR(ctx, p.x + 330, p.y + 62, 300, 242, 18, "#f4c95d");
  strokeRR(ctx, p.x + 330, p.y + 62, 300, 242, 18, "#c9932b", 4);
  fillRR(ctx, p.x + 356, p.y + 74, 248, 40, 10, "#123f42");
  const shown = state.locks.keypad ? "O P E N" : state.keypadEntry.padEnd(4, "·").split("").join("  ");
  text(ctx, shown, p.x + 480, p.y + 95, 28, state.locks.keypad ? "#7dffb0" : "#ffe066");
  drawKeypadGrid(ctx, p.x + 417, p.y + 122, 38, state.keypadEntry, state.locks.keypad, true, state);
  // Right column: what to do / what you won.
  if (state.locks.keypad) {
    drawItemIcon(ctx, "crank", p.x + 712, p.y + 130, 1.3);
    drawItemIcon(ctx, "recipe", p.x + 712, p.y + 196, 1.3);
    text(ctx, "crank handle", p.x + 712, p.y + 162, 15.5, INK);
    text(ctx, "+ recipe card!", p.x + 712, p.y + 232, 15.5, INK);
    button(state, "close", p.x + 648, p.y + 256, 128, 44, "TAKE THEM ✓", { ctx, bg: MINT, size: 16 });
  } else {
    wrapText(ctx, "Count the poster layers, top first. Type 4 digits — or click the big keys.", p.x + 712, p.y + 110, 150, 16, INK);
    text(ctx, "digits work too", p.x + 712, p.y + 196, 14.5, TEAL);
    if (!hasItem(state, "note")) {
      wrapText(ctx, "You have not found the frozen note yet — the freezer knows.", p.x + 712, p.y + 228, 150, 14.5, CORAL);
    }
  }
}

export function drawCrankPanel(ctx, state, t) {
  const p = panelShell(ctx, state, state.locks.crank ? "🔓 LOCK 3 OPEN — THE TUNE RELEASES THE CHAIN" : "LOCK 3 · CRANK & FLAVOUR LEVERS", "#5e35b1");
  // Recipe card clue.
  fillRR(ctx, p.x + 28, p.y + 68, 226, 150, 14, "#fff3d6");
  strokeRR(ctx, p.x + 28, p.y + 68, 226, 150, 14, BERRY, 3);
  text(ctx, "♪ RECIPE CARD ♪", p.x + 141, p.y + 90, 17, BERRY);
  wrapText(ctx, "“Wind the jukebox, then pull the flavours as the tune goes:”", p.x + 141, p.y + 114, 198, 15.5, INK);
  [["MINT", MINT], ["BERRY", BERRY], ["LEMON", LEMON]].forEach(([name, colour], i) => {
    const lx = p.x + 62 + i * 66;
    circle(ctx, lx + 22, p.y + 186, 19, colour);
    text(ctx, name, lx + 22, p.y + 187, 11.5, "#ffffff");
    if (i < 2) text(ctx, "▸", lx + 56, p.y + 187, 18, INK);
  });
  text(ctx, hasItem(state, "recipe") ? "(you carry this card)" : "(the safe hides this card)", p.x + 141, p.y + 238, 13.5, TEAL);
  // The crank wheel.
  const cx = p.x + 400, cy = p.y + 172;
  circle(ctx, cx, cy, 84, "#2a1a4e");
  ring(ctx, cx, cy, 84, "#ffd23f", 5);
  ring(ctx, cx, cy, 62, "rgba(255,255,255,0.3)", 3);
  if (state.crankFitted) {
    const ang = (state.crankWind / 100) * Math.PI * 6 + (state.winding ? t * 9 : 0);
    ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 66, cy + Math.sin(ang) * 66); ctx.stroke();
    circle(ctx, cx + Math.cos(ang) * 72, cy + Math.sin(ang) * 72, 15, CORAL);
    ring(ctx, cx + Math.cos(ang) * 72, cy + Math.sin(ang) * 72, 15, "#ffffff", 3);
    circle(ctx, cx, cy, 16, LEMON);
  } else {
    text(ctx, "EMPTY", cx, cy - 14, 20, "#ffe066");
    text(ctx, "SOCKET", cx, cy + 14, 20, "#ffe066");
  }
  // Wind meter + button.
  fillRR(ctx, p.x + 300, p.y + 268, 200, 18, 9, "#e3d8f7");
  fillRR(ctx, p.x + 300, p.y + 268, 200 * state.crankWind / 100, 18, 9, state.crankWind >= 100 ? MINT : LEMON);
  text(ctx, "WIND " + Math.round(state.crankWind) + "%", p.x + 400, p.y + 300, 15, INK);
  if (!state.crankFitted) {
    button(state, "crank:fit", p.x + 316, p.y + 68, 168, 46, hasItem(state, "crank") ? "FIT THE CRANK" : "NEED A CRANK…", { ctx, bg: hasItem(state, "crank") ? CORAL : "#9a8fb5", size: 16.5 });
  } else if (state.crankWind < 100) {
    button(state, "crank:wind", p.x + 306, p.y + 68, 188, 46, "HOLD TO WIND ⟳", { ctx, bg: CORAL, size: 17 });
    text(ctx, "or hold SPACE", p.x + 400, p.y + 128, 13.5, TEAL);
  } else {
    text(ctx, "♪ FULLY WOUND ♪", p.x + 400, p.y + 90, 19, MINT);
  }
  // Three big levers.
  const flavours = [["mint", "MINT", MINT], ["berry", "BERRY", BERRY], ["lemon", "LEMON", LEMON]];
  flavours.forEach(([id, name, colour], i) => {
    const lx = p.x + 548 + i * 78, ly = p.y + 84;
    const pulled = state.locks.crank || i < state.leverProgress;
    fillRR(ctx, lx, ly, 64, 150, 14, "#ffffff");
    strokeRR(ctx, lx, ly, 64, 150, 14, colour, 4);
    ctx.strokeStyle = "#c9d4d8"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(lx + 32, ly + 24); ctx.lineTo(lx + 32, ly + 104); ctx.stroke();
    circle(ctx, lx + 32, ly + (pulled ? 104 : 28), 21, colour);
    ring(ctx, lx + 32, ly + (pulled ? 104 : 28), 21, "#ffffff", 3.5);
    text(ctx, name, lx + 32, ly + 132, 14.5, INK);
    state.buttons.push({ id: "lever:" + id, x: lx, y: ly, w: 64, h: 150 });
  });
  text(ctx, state.locks.crank ? "CHAIN RELEASED ✓" : "pull in tune order", p.x + 664, p.y + 262, 16, state.locks.crank ? MINT : INK);
  if (state.locks.crank) button(state, "close", p.x + 600, p.y + 276, 128, 40, "TO THE DOOR ▸", { ctx, bg: MINT, size: 15.5 });
}

export function drawCluePanel(ctx, state) {
  const key = state.clueKey || "menu";
  const [title, body] = EXAMINE[key] || ["Look closer", "Nothing but noon light."];
  const p = panelShell(ctx, state, title.toUpperCase(), TEAL);
  if (key === "poster") drawSundaePoster(ctx, state, p.x + 70, p.y + 70, 190, 226, true);
  else if (key === "menu") {
    fillRR(ctx, p.x + 60, p.y + 76, 240, 190, 14, "#123f42");
    text(ctx, "★ TODAY'S SCOOPS ★", p.x + 180, p.y + 104, 18, "#ffe066");
    MENU_LINES.forEach(([name, price, colour], i) => {
      const ly = p.y + 142 + i * 42;
      circle(ctx, p.x + 96, ly, 13, colour);
      text(ctx, name, p.x + 120, ly, 20, "#ffffff", "left");
      text(ctx, price, p.x + 262, ly, 28, "#ffe066");
    });
  } else {
    circle(ctx, p.x + 180, p.y + 168, 62, "#c9f4ff");
    ring(ctx, p.x + 180, p.y + 168, 62, TEAL, 5);
    text(ctx, { window: "🌊", counter: "🍦", till: "★", plant: "🌿", door: "🚪" }[key] || "☀", p.x + 180, p.y + 170, 54, INK);
  }
  wrapText(ctx, body, p.x + 540, p.y + 118, 420, 20, INK, 29);
  button(state, "close", p.x + 476, p.y + 252, 128, 46, "BACK ✓", { ctx, bg: MINT, size: 17 });
}

export function drawHintPanel(ctx, state) {
  const p = panelShell(ctx, state, "💡 A LITTLE SHADE, A LITTLE HELP", BERRY);
  const key = currentHintKey(state);
  const tier = state.hintTier[key] || 0;
  const names = { dial: "Lock 1 — freezer dial", keypad: "Lock 2 — safe keypad", crank: "Lock 3 — crank & levers", door: "The door" };
  text(ctx, "You are working on: " + names[key], p.x + p.w / 2, p.y + 82, 20, INK);
  if (tier === 0) {
    wrapText(ctx, "Hints come in three strengths: a nudge, a push, and the plain answer. Each one counts, but melting gelato counts more.", p.x + p.w / 2, p.y + 122, 560, 18, INK, 27);
  } else {
    for (let i = 0; i < tier; i++) {
      fillRR(ctx, p.x + 90, p.y + 104 + i * 52, p.w - 180, 44, 12, i === tier - 1 ? "#ffe3ee" : "#f2f7f7");
      text(ctx, ["NUDGE", "PUSH", "ANSWER"][i], p.x + 150, p.y + 127 + i * 52, 13, BERRY);
      wrapText(ctx, HINTS[key][i], p.x + p.w / 2 + 40, p.y + 118 + i * 52, 470, 16.5, INK, 22);
    }
  }
  text(ctx, "Hints used so far: " + state.hintsUsed, p.x + p.w / 2, p.y + 272, 15.5, TEAL);
  if (tier < 3) button(state, "hint:more", p.x + 246, p.y + 278, 196, 34, tier === 0 ? "GIVE ME A NUDGE" : "STRONGER, PLEASE", { ctx, bg: BERRY, size: 15 });
  button(state, "close", p.x + 466, p.y + 278, 140, 34, "BACK TO IT", { ctx, bg: MINT, size: 15 });
}

export function drawVictory(ctx, state, t) {
  // Beach through the open door, confetti everywhere.
  const g = ctx.createLinearGradient(0, 56, 0, 404);
  g.addColorStop(0, "#8fe3ff"); g.addColorStop(0.55, "#c9f4ff"); g.addColorStop(0.56, "#19b8c4"); g.addColorStop(0.78, "#19b8c4"); g.addColorStop(0.79, "#ffe9a8"); g.addColorStop(1, "#ffe9a8");
  ctx.fillStyle = g; ctx.fillRect(0, 56, 1280, 348);
  circle(ctx, 1120, 116, 44, "#ffe066");
  ring(ctx, 1120, 116, 58, "rgba(255,224,102,0.5)", 10);
  for (let i = 0; i < 40; i++) {
    const sx = seeded(i, 11) * 1280, sy = 250 + seeded(i, 12) * 60;
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fillRect(sx, sy, 16, 3);
  }
  // Umbrella and a rescued gelato.
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(180, 392); ctx.lineTo(214, 288); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "#ffffff" : CORAL;
    ctx.beginPath(); ctx.moveTo(214, 288);
    ctx.arc(214, 288, 92, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6);
    ctx.closePath(); ctx.fill();
  }
  const colours = [CORAL, LEMON, MINT, BERRY, TEAL, "#7c4dff"];
  for (let i = 0; i < 90; i++) {
    const fx = seeded(i, 21) * 1280;
    const fy = 60 + ((seeded(i, 22) * 348 + (state.shot ? 0 : t * 55)) % 348);
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(seeded(i, 23) * 3 + (state.shot ? 0 : t * 2));
    ctx.fillStyle = colours[i % colours.length];
    ctx.fillRect(-6, -3, 12, 6);
    ctx.restore();
  }
  // Victory card.
  const x = 340, y = 84, w = 600, h = 292;
  fillRR(ctx, x, y, w, h, 22, "rgba(255,248,231,0.96)");
  strokeRR(ctx, x, y, w, h, 22, CORAL, 5);
  text(ctx, "☀ YOU ESCAPED! ☀", x + w / 2, y + 42, 38, CORAL);
  text(ctx, "All three locks open — freezer dial ✓  safe keypad ✓  crank & levers ✓", x + w / 2, y + 80, 16.5, TEAL);
  const stars = starRating(state);
  for (let i = 0; i < 3; i++) text(ctx, i < stars ? "★" : "☆", x + w / 2 - 52 + i * 52, y + 122, 46, i < stars ? LEMON : "#c9d4d8");
  text(ctx, "Time  " + formatTime(state.elapsed) + "      Hints used  " + state.hintsUsed + "      Gelato saved  " + (100 - Math.min(100, Math.round(state.elapsed / 3.6))) + "%", x + w / 2, y + 168, 19, INK);
  wrapText(ctx, "The parlour door swings wide, the sea sparkles, and not one scoop was lost. Lunch, at last, is served.", x + w / 2, y + 198, 500, 17, INK, 25);
  button(state, "restart", x + w / 2 - 110, y + 238, 220, 44, "↻ PLAY AGAIN", { ctx, bg: MINT, size: 18 });
}

export function drawToastAndMessage(ctx, state, now) {
  if (state.toast && now < state.toastUntil) {
    ctx.font = "900 19px 'Trebuchet MS','Segoe UI',Verdana,sans-serif";
    const w = ctx.measureText(state.toast).width + 48;
    fillRR(ctx, 640 - w / 2, 356, w, 40, 20, "#123f42");
    strokeRR(ctx, 640 - w / 2, 356, w, 40, 20, "#ffe066", 3);
    text(ctx, state.toast, 640, 377, 19, "#ffe066");
  } else if (state.message && !state.panel) {
    ctx.font = "800 16px 'Trebuchet MS','Segoe UI',Verdana,sans-serif";
    const w = Math.min(668, ctx.measureText(state.message).width + 40);
    fillRR(ctx, 10, 366, w, 34, 17, "rgba(255,248,231,0.94)");
    strokeRR(ctx, 10, 366, w, 34, 17, TEAL, 2.5);
    text(ctx, state.message, 30, 384, 16, INK, "left");
  }
  if (state.paused && !state.shot) {
    ctx.fillStyle = "rgba(10,40,44,0.55)";
    ctx.fillRect(0, 56, 1280, 348);
    text(ctx, "❚❚ PAUSED — the gelato waits (barely)", 640, 220, 30, "#ffffff");
    text(ctx, "Press P or the ▶ button to keep escaping", 640, 258, 17, "#bfe8e2");
  }
}

export function itemBlurb(id) { return ITEM_INFO[id] ? ITEM_INFO[id].blurb : ""; }
