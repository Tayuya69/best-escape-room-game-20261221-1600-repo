// draw.js — tiny canvas helpers shared by every painter in the parlour:
// rounded shapes, chunky type, lock labels and clickable button registry.

export const W = 1280, H = 480;
export const INK = "#173f42";
export const PAPER = "#fff8e7";
export const CORAL = "#ff6b5e";
export const TEAL = "#0e7c86";
export const MINT = "#37c99a";
export const LEMON = "#f2b705";
export const BERRY = "#e5487c";

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, colour) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = colour;
  ctx.fill();
}

export function strokeRR(ctx, x, y, w, h, r, colour, width = 3) {
  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function circle(ctx, x, y, r, colour) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
}

export function ring(ctx, x, y, r, colour, width = 4) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function text(ctx, str, x, y, size, colour = INK, align = "center", weight = 800) {
  ctx.fillStyle = colour;
  ctx.font = weight + " " + size + "px 'Trebuchet MS','Segoe UI',Verdana,sans-serif";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, x, y, maxWidth, size, colour = INK, lineHeight = null, align = "center") {
  ctx.font = "700 " + size + "px 'Trebuchet MS','Segoe UI',Verdana,sans-serif";
  const words = String(str).split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? line + " " + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  const lh = lineHeight || size * 1.32;
  lines.forEach((l, i) => text(ctx, l, x, y + i * lh, size, colour, align, 700));
  return lines.length * lh;
}

// A big readable pill naming a lock, so the room's structure reads at a glance.
export function lockLabel(ctx, x, y, label, open, colour) {
  ctx.font = "900 14.5px 'Trebuchet MS','Segoe UI',Verdana,sans-serif";
  const w = ctx.measureText(label).width + 42;
  fillRR(ctx, x - w / 2, y - 14, w, 28, 14, open ? MINT : colour);
  strokeRR(ctx, x - w / 2, y - 14, w, 28, 14, "#ffffff", 2.5);
  text(ctx, (open ? "✓ " : "🔒 ") + label, x, y + 1, 14.5, "#ffffff");
  return w;
}

// Register a clickable rectangle for this frame and optionally paint it as a button.
export function button(state, id, x, y, w, h, label, opts = {}) {
  state.buttons.push({ id, x, y, w, h });
  if (opts.hidden) return;
  const ctx = opts.ctx;
  fillRR(ctx, x, y, w, h, opts.radius ?? 12, opts.bg || TEAL);
  strokeRR(ctx, x, y, w, h, opts.radius ?? 12, opts.border || "#ffffff", 2.5);
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 17, opts.fg || "#ffffff");
}

export function hotspot(state, id, x, y, w, h) {
  state.hotspots.push({ id, x, y, w, h });
}

// Deterministic pseudo-random from an index, for sparkle and confetti that
// must look identical in every screenshot.
export function seeded(i, salt = 0) {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
}
