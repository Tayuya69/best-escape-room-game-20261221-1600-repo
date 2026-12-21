// input.js — mouse and keyboard: hotspot clicks, panel buttons, dial dragging,
// keypad typing, crank winding, item use. Every click answers with something.
import {
  giveItem, hasItem, toast, turnDial, setDialNumber, pressKeypad,
  fitCrank, windCrank, pullLever, openDoor, itemLabel,
} from "./state.js";
import { EXAMINE, ITEM_INFO, currentHintKey } from "./clues.js";
import * as sfx from "./audio.js";

export function say(state, message) { state.message = message; }

function unlockFeedback(state, now, text) {
  sfx.unlockSound();
  toast(state, text, now);
  say(state, text);
}

export function handleButton(state, id, now) {
  if (id === "close") { state.panel = null; sfx.clickSound(); return; }
  if (id === "hint") { state.panel = "hint"; sfx.clickSound(); return; }
  if (id === "hint:more") {
    const key = currentHintKey(state);
    state.hintTier[key] = Math.min(3, (state.hintTier[key] || 0) + 1);
    state.hintsUsed += 1;
    sfx.clickSound();
    return;
  }
  if (id === "pause") { state.paused = !state.paused; sfx.clickSound(); return; }
  if (id === "mute") { state.muted = !state.muted; sfx.setMuted(state.muted); return; }
  if (id === "restart") { state.restartRequested = true; return; }
  if (id.startsWith("item:")) {
    const item = id.slice(5);
    state.selected = state.selected === item ? null : item;
    say(state, itemLabel(item) + " — " + ITEM_INFO[item].blurb);
    sfx.clickSound();
    return;
  }
  if (id === "dial:-1" || id === "dial:+1") {
    turnDial(state, id.endsWith("+1") ? 1 : -1);
    sfx.dialClickSound();
    return;
  }
  if (id === "dial:set") {
    const r = setDialNumber(state);
    if (r === "opened") unlockFeedback(state, now, "🔓 Freezer open! Brass key + frozen note found!");
    else if (r === "good") { sfx.pickupSound(); say(state, "Click… that number felt right. " + state.dialEntered.length + " of 3."); }
    else if (r === "wrong") { sfx.wrongSound(); say(state, "Clunk. The dial resets — check the menu board order."); }
    return;
  }
  if (id.startsWith("key:")) {
    const digit = id.slice(4);
    sfx.keypadBeepSound(digit);
    const r = pressKeypad(state, digit);
    if (r === "opened") unlockFeedback(state, now, "🔓 Safe open! Crank handle + recipe card found!");
    else if (r === "wrong") { sfx.wrongSound(); say(state, "Buzz. Wrong code — count the sundae layers again, top first."); }
    return;
  }
  if (id === "crank:fit") {
    const r = fitCrank(state);
    if (r === "fitted") { sfx.pickupSound(); say(state, "The crank slots home with a satisfying clunk. Wind it!"); }
    else { sfx.wrongSound(); say(state, "An empty square socket. Something in the safe would fit…"); }
    return;
  }
  if (id === "crank:wind") { state.winding = true; return; }
  if (id.startsWith("lever:")) {
    const flavour = id.slice(6);
    const r = pullLever(state, flavour);
    if (r === "opened") unlockFeedback(state, now, "🔓 The tune plays — the door chain releases!");
    else if (r === "good") { sfx.leverSound(flavour); say(state, "♪ That note rings true. " + state.leverProgress + " of 3."); }
    else if (r === "wrong") { sfx.wrongSound(); say(state, "A sour note. The levers reset — follow the recipe card."); }
    else if (r === "not-wound") { sfx.wrongSound(); say(state, "The levers are limp. Wind the crank to 100% first."); }
    else if (r === "not-fitted") { sfx.wrongSound(); say(state, "No crank, no music. Fit the handle first."); }
    return;
  }
}

export function handleHotspot(state, id, now) {
  if (id === "freezer") { state.panel = "dial"; sfx.freezerHumSound(); return; }
  if (id === "safe") { state.panel = "keypad"; sfx.clickSound(); return; }
  if (id === "jukebox") {
    state.panel = "crank";
    if (state.selected === "crank" && !state.crankFitted) {
      fitCrank(state);
      state.selected = null;
      say(state, "Crank fitted! Hold to wind, then pull the flavours in tune order.");
      sfx.pickupSound();
    } else sfx.clickSound();
    return;
  }
  if (id === "counter") {
    if (!state.spoonTaken) {
      state.spoonTaken = true;
      giveItem(state, "spoon", 620, 300);
      toast(state, "🥄 Sundae spoon found!", now);
      say(state, "A cold sundae spoon. Evidence, tool, and dessert insurance.");
      sfx.pickupSound();
    } else { state.panel = "clue"; state.clueKey = "counter"; sfx.clickSound(); }
    return;
  }
  if (id === "till") {
    if (!state.tokenTaken) {
      state.tokenTaken = true;
      giveItem(state, "token", 360, 240);
      toast(state, "☀ Brass token found in the till!", now);
      say(state, "Ding! A brass token stamped with a tiny sun.");
      sfx.pickupSound();
    } else { state.panel = "clue"; state.clueKey = "till"; sfx.clickSound(); }
    return;
  }
  if (id === "door") {
    const { result, open } = openDoor(state);
    if (result === "escaped") { sfx.victoryJingle(); toast(state, "☀ ESCAPED!", now); }
    else if (result === "no-key") { sfx.wrongSound(); say(state, "All bolts open, but the brass key is missing. The freezer has it."); }
    else {
      sfx.wrongSound();
      say(state, "Locked fast — " + open + " of 3 bolts open. " +
        (!state.locks.dial ? "Start with the freezer dial and the menu board." :
         !state.locks.keypad ? "The safe keypad is next; the frozen note knows." :
         "The jukebox crank holds the last chain."));
    }
    return;
  }
  if (EXAMINE[id]) { state.panel = "clue"; state.clueKey = id; sfx.clickSound(); }
}

export function handleKey(state, event, now) {
  const k = event.key;
  if (k === "Escape") { state.panel = null; return; }
  if (k === "h" || k === "H" || k === "?") { state.panel = state.panel === "hint" ? null : "hint"; return; }
  if (k === "m" || k === "M") { state.muted = !state.muted; sfx.setMuted(state.muted); return; }
  if (k === "p" || k === "P") { state.paused = !state.paused; return; }
  if (state.panel === "dial") {
    if (k === "ArrowLeft" || k === "ArrowDown") { turnDial(state, -1); sfx.dialClickSound(); }
    if (k === "ArrowRight" || k === "ArrowUp") { turnDial(state, 1); sfx.dialClickSound(); }
    if (k === "Enter" || k === " ") handleButton(state, "dial:set", now);
  } else if (state.panel === "keypad") {
    if (/^[0-9]$/.test(k)) handleButton(state, "key:" + k, now);
    if (k === "Backspace") handleButton(state, "key:⌫", now);
    if (k === "c" || k === "C") handleButton(state, "key:C", now);
  } else if (state.panel === "crank") {
    if (k === " ") {
      if (!state.crankFitted) handleButton(state, "crank:fit", now);
      else state.winding = true;
    }
    const flavours = { "1": "mint", "2": "berry", "3": "lemon" };
    if (flavours[k]) handleButton(state, "lever:" + flavours[k], now);
  } else if (!state.panel) {
    if (k === "1") state.panel = "dial";
    if (k === "2") state.panel = "keypad";
    if (k === "3") state.panel = "crank";
  }
  if ([" ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(k)) event.preventDefault();
}

export function windTick(state, dt) {
  if (!state.winding || state.panel !== "crank") return;
  const before = state.crankWind;
  const r = windCrank(state, dt * 38);
  if (Math.floor(state.crankWind / 10) !== Math.floor(before / 10)) sfx.crankSound(state.crankWind);
  if (r === "wound") {
    state.winding = false;
    say(state, "♪ Fully wound! Now pull MINT, BERRY, LEMON — as the recipe sings.");
    sfx.unlockSound();
  }
}
