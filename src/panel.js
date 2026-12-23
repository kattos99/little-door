// The card she reads and presses: one drawing, shown flat on a screen or as a board in the VR garden.
// A card is a list of rows:
//   { pic }  { line }  { note }  { sentence: [words], lit, frame }  { slots: [letters] }
//   { tiles: [{ id, label, used, hint, bad }] }  { buttons: [{ id, label, kind }] }
const W = 1024, H = 768, FONT = 'ui-rounded, "Arial Rounded MT Bold", "Segoe UI", system-ui, sans-serif';
const INK = "#2d2a3e", CREAM = "#fff8ea", TEAL = "#2f9c95", GOLD = "#ffc857", ROSE = "#c94f6d", SOFT = "#efe4cc";

export const canvas = document.createElement("canvas");
canvas.width = W; canvas.height = H; canvas.id = "panel";
const g = canvas.getContext("2d");
let rows = null, onPress = null, regions = [];
export const hooks = { shown() {}, drawn() {}, hidden() {} };
export const isOpen = () => !!rows;

const rr = (x, y, w, h, r, fill, stroke, lw = 6) => {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
};
const font = (px) => { g.font = `700 ${px}px ${FONT}`; };
const text = (s, x, y, px, colour = INK) => { font(px); g.fillStyle = colour; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); };
function wrap(items, widthOf, gap, max) {
  const lines = [[]]; let used = 0;
  items.forEach((it, i) => {
    const w = widthOf(it, i);
    if (used + w > max && lines[lines.length - 1].length) { lines.push([]); used = 0; }
    lines[lines.length - 1].push({ it, i, w }); used += w + gap;
  });
  return lines;
}
// Lay a wrapped set out, centred, and call place(item, index, x, y, w) for each.
function flow(lines, gap, rowH, y, place) {
  lines.forEach((line, n) => {
    let x = (W - line.reduce((a, b) => a + b.w, 0) - gap * (line.length - 1)) / 2;
    line.forEach(({ it, i, w }) => { place(it, i, x, y + n * rowH, w); x += w + gap; });
  });
}

function measure(row) {
  if (row.pic !== undefined) return 170;
  if (row.line !== undefined) { font(52); row._lines = wrap(String(row.line).split(" "), (w) => g.measureText(w + " ").width, 0, 900); return row._lines.length * 66 + 10; }
  if (row.note !== undefined) { font(30); row._lines = wrap(String(row.note).split(" "), (w) => g.measureText(w + " ").width, 0, 900); return row._lines.length * 40 + 10; }
  if (row.sentence) {
    row._px = row.sentence.join(" ").length > 30 ? 74 : 96; font(row._px);
    row._lines = wrap(row.sentence, (w) => g.measureText(w).width + 24, 14, row.frame ? 820 : 920);
    return row._lines.length * (row._px + 34) + (row.frame ? 70 : 20);
  }
  if (row.slots) return 140;
  if (row.tiles) { font(64); row._lines = wrap(row.tiles, (t) => Math.max(120, g.measureText(t.label).width + 56), 18, 940); return row._lines.length * 140; }
  if (row.buttons) { font(54); row._lines = wrap(row.buttons, (b) => Math.max(190, g.measureText(b.label).width + 80), 26, 940); return row._lines.length * 140 + 10; }
  return 0;
}

function draw() {
  regions = [];
  g.clearRect(0, 0, W, H);
  rr(6, 6, W - 12, H - 12, 46, CREAM, "#e3d5b4", 8);
  const heights = rows.map(measure);
  let y = Math.max(24, (H - heights.reduce((a, b) => a + b, 0)) / 2);
  rows.forEach((row, n) => {
    const h = heights[n];
    if (row.pic !== undefined) text(row.pic, W / 2, y + h / 2 + 6, 132);
    else if (row.line !== undefined) row._lines.forEach((l, i) => text(l.map((x) => x.it).join(" "), W / 2, y + 38 + i * 66, 52, row.colour || INK));
    else if (row.note !== undefined) row._lines.forEach((l, i) => text(l.map((x) => x.it).join(" "), W / 2, y + 24 + i * 40, 30, "#6b6578"));
    else if (row.sentence) {
      const rowH = row._px + 34, top = y + (row.frame ? 35 : 10);
      if (row.frame) rr(60, y + 8, W - 120, h - 16, 34, "#fff", TEAL, 14);
      font(row._px);
      flow(row._lines, 14, rowH, top, (w, i, x, yy, wd) => {
        if (row.lit === i) rr(x, yy + 4, wd, rowH - 12, 18, GOLD);
        text(w, x + wd / 2, yy + rowH / 2, row._px);
        regions.push({ id: "w" + i, x, y: yy, w: wd, h: rowH });
      });
    } else if (row.slots) {
      const n2 = row.slots.length, x0 = (W - n2 * 124 + 14) / 2;
      row.slots.forEach((s, i) => {
        rr(x0 + i * 124, y + 14, 110, 110, 20, s ? "#dff5f0" : "#fff", s ? TEAL : "#d8c9a8");
        if (s) text(s, x0 + i * 124 + 55, y + 72, 64);
      });
    } else if (row.tiles) {
      font(64);
      flow(row._lines, 18, 140, y, (t, i, x, yy, wd) => {
        if (t.used) return;
        rr(x, yy + 20, wd, 112, 22, "#d49b22");
        rr(x, yy + 10, wd, 112, 22, t.bad ? "#f6a39b" : GOLD, t.hint ? TEAL : null, 12);
        text(t.label, x + wd / 2, yy + 70, 64);
        regions.push({ id: t.id, x, y: yy + 6, w: wd, h: 128 });
      });
    } else if (row.buttons) {
      font(54);
      flow(row._lines, 26, 140, y + 6, (b, i, x, yy, wd) => {
        const [face, edge, ink] = { go: [TEAL, "#1f746f", "#fff"], fr: [ROSE, "#8f3149", "#fff"], plain: [SOFT, "#cdbf9f", INK] }[b.kind || "go"];
        rr(x, yy + 20, wd, 108, 30, edge);
        rr(x, yy + 10, wd, 108, 30, face);
        text(b.label, x + wd / 2, yy + 68, 54, ink);
        regions.push({ id: b.id, x, y: yy + 4, w: wd, h: 130 });
      });
    }
    y += h;
  });
  hooks.drawn();
}

export function show(newRows, cb) { const was = !!rows; rows = newRows; onPress = cb; draw(); if (!was) hooks.shown(); }
export const redraw = () => rows && draw();
export function hide() { if (!rows) return; rows = null; onPress = null; regions = []; hooks.hidden(); }
// A press at a spot on the drawing (x across, y down, in the drawing's own 1024 by 768).
export function pressAt(x, y) {
  const r = regions.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
  if (r && onPress) onPress(r.id);
  return !!r;
}
export const pressId = (id) => { if (onPress && regions.some((r) => r.id === id)) onPress(id); };
// Where each pressable thing sits, as a share of the drawing (used when testing with real clicks).
export const spots = () => regions.map((r) => ({ id: r.id, u: (r.x + r.w / 2) / W, v: (r.y + r.h / 2) / H }));

canvas.addEventListener("pointerdown", (e) => {
  const b = canvas.getBoundingClientRect();
  pressAt(((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H);
});
