// state.js — the parlour's memory: locks, inventory, timer, and the pure
// puzzle rules. No drawing here, so the whole solution chain can be tested
// headless by importing this file alone.
import { DIAL_CODE, KEYPAD_CODE, LEVER_ORDER, ITEM_INFO } from "./clues.js";

export function freshState() {
  return {
    locks: { dial: false, keypad: false, crank: false },
    inventory: [],            // item ids in found order
    selected: null,           // selected inventory item id
    dialValue: 0,             // number the freezer dial points at
    dialEntered: [],          // confirmed dial numbers so far
    keypadEntry: "",          // digits typed on the safe
    crankFitted: false,
    crankWind: 0,             // 0..100
    leverProgress: 0,         // correct levers pulled in a row
    spoonTaken: false,
    tokenTaken: false,
    panel: null,              // null | dial | keypad | crank | clue | hint | victory
    clueKey: null,
    toast: "",
    toastUntil: 0,
    message: "Door slammed at noon! Open 3 locks before the gelato melts!",
    hintsUsed: 0,
    hintTier: {},             // hint key -> tiers revealed
    elapsed: 0,               // seconds of play
    paused: false,
    muted: false,
    won: false,
    buttons: [],              // clickable rects rebuilt every frame by the drawers
    hotspots: [],
    shot: null,               // deterministic screenshot state, if any
    flyItem: null,            // {id, x, y, t} item animating into the tray
  };
}

export function hasItem(state, id) { return state.inventory.includes(id); }

export function giveItem(state, id, fromX = 640, fromY = 240) {
  if (hasItem(state, id)) return false;
  state.inventory.push(id);
  state.flyItem = { id, x: fromX, y: fromY, t: 0 };
  return true;
}

export function toast(state, text, now) {
  state.toast = text;
  state.toastUntil = now + 3.2;
}

export function meltPercent(state) {
  // The gelato softens over six minutes; it never hard-fails the player.
  return Math.min(100, Math.round((state.elapsed / 360) * 100));
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60), s = Math.floor(seconds % 60);
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

export function starRating(state) {
  if (state.hintsUsed === 0 && state.elapsed < 300) return 3;
  if (state.hintsUsed <= 2) return 2;
  return 1;
}

// --- Lock 1: the freezer dial -------------------------------------------------
export function turnDial(state, delta) {
  state.dialValue = ((state.dialValue + delta) % 10 + 10) % 10;
  return state.dialValue;
}

export function setDialNumber(state) {
  if (state.locks.dial) return "already-open";
  state.dialEntered.push(state.dialValue);
  const i = state.dialEntered.length - 1;
  if (state.dialEntered[i] !== DIAL_CODE[i]) {
    state.dialEntered = [];
    return "wrong";
  }
  if (state.dialEntered.length === DIAL_CODE.length) {
    state.locks.dial = true;
    giveItem(state, "key", 745, 250);
    giveItem(state, "note", 745, 290);
    return "opened";
  }
  return "good";
}

// --- Lock 2: the safe keypad --------------------------------------------------
export function pressKeypad(state, digit) {
  if (state.locks.keypad) return "already-open";
  if (digit === "C") { state.keypadEntry = ""; return "cleared"; }
  if (digit === "⌫") { state.keypadEntry = state.keypadEntry.slice(0, -1); return "erased"; }
  if (state.keypadEntry.length >= 4) return "full";
  state.keypadEntry += digit;
  if (state.keypadEntry.length < 4) return "typing";
  if (state.keypadEntry === KEYPAD_CODE) {
    state.locks.keypad = true;
    giveItem(state, "crank", 900, 300);
    giveItem(state, "recipe", 900, 330);
    return "opened";
  }
  state.keypadEntry = "";
  return "wrong";
}

// --- Lock 3: crank and flavour levers -----------------------------------------
export function fitCrank(state) {
  if (!hasItem(state, "crank")) return "no-crank";
  state.crankFitted = true;
  return "fitted";
}

export function windCrank(state, amount) {
  if (!state.crankFitted) return "not-fitted";
  state.crankWind = Math.min(100, state.crankWind + amount);
  return state.crankWind >= 100 ? "wound" : "winding";
}

export function pullLever(state, flavour) {
  if (state.locks.crank) return "already-open";
  if (!state.crankFitted) return "not-fitted";
  if (state.crankWind < 100) return "not-wound";
  if (flavour !== LEVER_ORDER[state.leverProgress]) {
    state.leverProgress = 0;
    return "wrong";
  }
  state.leverProgress += 1;
  if (state.leverProgress === LEVER_ORDER.length) {
    state.locks.crank = true;
    return "opened";
  }
  return "good";
}

// --- The door -----------------------------------------------------------------
export function openDoor(state) {
  const open = [state.locks.dial, state.locks.keypad, state.locks.crank].filter(Boolean).length;
  if (open < 3) return { result: "locked", open };
  if (!hasItem(state, "key")) return { result: "no-key", open };
  state.won = true;
  state.panel = "victory";
  return { result: "escaped", open };
}

export function itemLabel(id) { return ITEM_INFO[id] ? ITEM_INFO[id].label : id; }
