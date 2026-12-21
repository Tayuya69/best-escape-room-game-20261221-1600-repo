// main.js — boots the parlour: canvas, frame loop, pointer wiring, and the
// deterministic ?shot= states the screenshots are taken from.
import { freshState, giveItem } from "./state.js";
import { drawWallsAndFloor, drawWindow, drawMenuBoard, drawSundaePoster, drawCounter, drawPlant } from "./room.js";
import { drawFreezer, drawSafe, drawJukebox, drawDoor, drawLockLabels } from "./locks.js";
import { drawBanner, drawInventoryTray } from "./inventory.js";
import { drawDialPanel, drawKeypadPanel, drawCrankPanel, drawCluePanel, drawHintPanel, drawVictory, drawToastAndMessage } from "./panels.js";
import { handleButton, handleHotspot, handleKey, windTick } from "./input.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let state = freshState();
let startedAt = performance.now() / 1000;
let lastFrame = startedAt;
let dialDrag = null;

function applyShotState(name) {
  state.shot = name;
  state.spoonTaken = true;
  state.tokenTaken = true;
  giveItem(state, "spoon"); giveItem(state, "token");
  state.flyItem = null;
  if (name === "cover") {
    state.locks.dial = true;
    state.dialValue = 4;
    giveItem(state, "key"); giveItem(state, "note");
    state.elapsed = 167;
    state.message = "Lock 1 open! The frozen note points at the safe keypad.";
  } else if (name === "dial") {
    state.locks.dial = true;
    state.dialValue = 4;
    giveItem(state, "key"); giveItem(state, "note");
    state.elapsed = 96;
    state.panel = "dial";
    state.toast = "🔓 Brass key + frozen note found!";
    state.toastUntil = Infinity;
  } else if (name === "keypad") {
    state.locks.dial = true;
    state.dialValue = 4;
    giveItem(state, "key"); giveItem(state, "note");
    state.keypadEntry = "25";
    state.elapsed = 203;
    state.panel = "keypad";
  } else if (name === "victory") {
    state.locks = { dial: true, keypad: true, crank: true };
    state.crankFitted = true;
    state.crankWind = 100;
    state.leverProgress = 3;
    giveItem(state, "key"); giveItem(state, "note");
    giveItem(state, "crank"); giveItem(state, "recipe");
    state.inventory = ["spoon", "token", "key", "note", "crank", "recipe"];
    state.elapsed = 252;
    state.hintsUsed = 1;
    state.won = true;
    state.panel = "victory";
  }
  state.flyItem = null;
}

const shotParam = new URLSearchParams(location.search).get("shot");
if (shotParam) applyShotState(shotParam);

function draw(now) {
  const t = state.shot ? 12.5 : now - startedAt;
  state.buttons = [];
  state.hotspots = [];
  drawWallsAndFloor(ctx, t);
  drawWindow(ctx, state, t);
  drawMenuBoard(ctx, state);
  drawSundaePoster(ctx, state);
  drawPlant(ctx, state, t);
  drawCounter(ctx, state, t);
  drawFreezer(ctx, state, t);
  drawSafe(ctx, state);
  drawJukebox(ctx, state, t);
  drawDoor(ctx, state, t);
  drawLockLabels(ctx, state);
  if (state.panel === "victory") drawVictory(ctx, state, t);
  else if (state.panel === "dial") drawDialPanel(ctx, state, t);
  else if (state.panel === "keypad") drawKeypadPanel(ctx, state);
  else if (state.panel === "crank") drawCrankPanel(ctx, state, t);
  else if (state.panel === "clue") drawCluePanel(ctx, state);
  else if (state.panel === "hint") drawHintPanel(ctx, state);
  drawBanner(ctx, state);
  drawInventoryTray(ctx, state, t);
  drawToastAndMessage(ctx, state, state.shot ? 0 : now);
}

function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - lastFrame);
  lastFrame = now;
  if (state.restartRequested) {
    state = freshState();
    startedAt = now;
    window.__gelato = state;
  }
  if (!state.shot && !state.paused && !state.won) {
    state.elapsed += dt;
    windTick(state, dt);
    if (state.flyItem) {
      state.flyItem.t += dt * 1.7;
      if (state.flyItem.t >= 1) state.flyItem = null;
    }
  }
  draw(now);
  requestAnimationFrame(frame);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function hit(list, p) {
  for (let i = list.length - 1; i >= 0; i--) {
    const b = list[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return b;
  }
  return null;
}

canvas.addEventListener("pointerdown", (event) => {
  const p = canvasPoint(event);
  const now = performance.now() / 1000;
  // Dragging the big dial in its panel.
  if (state.panel === "dial" && Math.hypot(p.x - 660, p.y - 250) < 110) {
    dialDrag = Math.atan2(p.y - 250, p.x - 660);
    return;
  }
  const b = hit(state.buttons, p);
  if (b) { handleButton(state, b.id, now); return; }
  if (!state.panel && !state.paused) {
    const h = hit(state.hotspots, p);
    if (h) handleHotspot(state, h.id, now);
  }
});

canvas.addEventListener("pointermove", (event) => {
  if (dialDrag === null || state.panel !== "dial") return;
  const p = canvasPoint(event);
  const ang = Math.atan2(p.y - 250, p.x - 660);
  let delta = ang - dialDrag;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  if (Math.abs(delta) > (Math.PI * 2) / 10) {
    const steps = Math.round(delta / ((Math.PI * 2) / 10));
    state.dialValue = ((state.dialValue + steps) % 10 + 10) % 10;
    dialDrag = ang;
  }
});

function releasePointer() {
  dialDrag = null;
  state.winding = false;
}
canvas.addEventListener("pointerup", releasePointer);
canvas.addEventListener("pointerleave", releasePointer);

window.addEventListener("keydown", (event) => handleKey(state, event, performance.now() / 1000));
window.addEventListener("keyup", (event) => { if (event.key === " ") state.winding = false; });

// Exposed for the maker's headless playtest; harmless in normal play.
window.__gelato = state;
window.__gelatoApi = { handleButton, handleHotspot, handleKey, freshState };

requestAnimationFrame(frame);
