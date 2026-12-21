// clues.js — every word the parlour says: menu, notes, poster, hints, examine text.
// The three codes live here so the room, the panels and the playtest all agree.

export const DIAL_CODE = [3, 1, 4];        // menu prices: Lemon 3, Mint 1, Berry 4
export const KEYPAD_CODE = "2518";        // sundae scoops top to bottom: 2, 5, 1, 8
export const LEVER_ORDER = ["mint", "berry", "lemon"]; // the recipe-card tune

export const MENU_LINES = [
  ["LEMON", "3", "#f2b705"],
  ["MINT", "1", "#1faa7a"],
  ["BERRY", "4", "#e5487c"],
];

export const SUNDAE_LAYERS = [
  ["BERRY", 2, "#e5487c"],
  ["LEMON", 5, "#f2b705"],
  ["MINT", 1, "#1faa7a"],
  ["CHOCO", 8, "#7a4a2b"],
];

export const ITEM_INFO = {
  spoon:  { label: "Sundae spoon", blurb: "Still cold. Perfect for prising, pointing and tasting evidence." },
  token:  { label: "Brass token",  blurb: "Stamped with a tiny sun. The till gave it up without a fight." },
  key:    { label: "Brass key",    blurb: "Heavy, warm from the freezer's cold. It fits the parlour door." },
  note:   { label: "Frozen note",  blurb: "“Safe code = the scoops in each sundae layer, top to bottom.”" },
  crank:  { label: "Crank handle", blurb: "Square socket, smooth grip. Something round is missing this." },
  recipe: { label: "Recipe card",  blurb: "“Wind the jukebox, then pull the flavours as the tune goes: MINT, BERRY, LEMON.”" },
};

export const EXAMINE = {
  window: ["The arched window", "Turquoise sea, one lazy sailboat, and an awning doing its best. The glass is locked from outside — the door is the only way out."],
  menu:   ["Today's menu board", "LEMON 3 · MINT 1 · BERRY 4. Underneath, in chalk: “The freezer loves today's scoops, in menu order.” A clue in plain sight."],
  counter:["The gelato counter", "Rainbow tubs under glass, already softening at the edges. A sundae spoon waits on top. Noon is not kind to gelato."],
  till:   ["The old till", "It rings open with a cheerful ding. Inside: one brass token and a receipt that just says NOON."],
  plant:  ["The parlour plant", "A very smug basil plant. It knows all three codes and is saying nothing."],
  poster: ["Sundae-layer poster", "Four layers, top to bottom — BERRY 2 scoops, LEMON 5, MINT 1, CHOCO 8. Somebody counted very carefully."],
  door:   ["The parlour door", "Three bolts hold it: a freezer bolt, a safe bolt and a crank chain. Open all three locks, turn the brass key, and lunch is saved."],
};

export const HINTS = {
  dial: [
    "The menu board is not just a menu. Read it top to bottom.",
    "Today's scoop prices, in menu order, are the freezer's three numbers.",
    "Turn the dial to 3 and SET, then 1 and SET, then 4 and SET.",
  ],
  keypad: [
    "Something frozen is carrying the safe's secret. Open the freezer first.",
    "The frozen note points at the sundae poster. Count scoops, top layer first.",
    "Berry 2, Lemon 5, Mint 1, Choco 8 — type 2 5 1 8 on the keypad.",
  ],
  crank: [
    "The safe is hiding a handle and a tune. The jukebox wants both.",
    "Fit the crank, wind it all the way, then pull flavours in recipe order.",
    "Wind to 100%, then pull MINT, then BERRY, then LEMON.",
  ],
  door: [
    "All three bolts are open. The brass key finishes the job.",
    "Click the parlour door on the right and turn the brass key.",
    "Click the door. Beach. Now.",
  ],
};

export function currentHintKey(state) {
  if (!state.locks.dial) return "dial";
  if (!state.locks.keypad) return "keypad";
  if (!state.locks.crank) return "crank";
  return "door";
}
