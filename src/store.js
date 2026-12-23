// Everything the game remembers, kept on this device only (in the browser's own storage).
import { STEPS } from "./content.js";

const KEY = "olivia-door-v1";
const blankLang = () => ({ step: 1, items: {}, doors: 0, sent: 0, checks: [], log: [] });
const blank = () => ({ hero: { coat: "#c94f6d", hair: "#5a3825" }, prize: "", pets: [], shelf: [], langs: { en: blankLang(), fr: blankLang() } });

export let S = blank();
try {
  const raw = localStorage.getItem(KEY);
  if (raw) S = { ...blank(), ...JSON.parse(raw) };
} catch { /* a damaged save starts fresh */ }

export const save = () => localStorage.setItem(KEY, JSON.stringify(S));
export const reset = () => { S = blank(); save(); };
export const today = () => new Date().toLocaleDateString("en-CA");

// One answer. Only the first try at a question counts, so a hint never earns credit.
export function mark(lang, kind, item, right) {
  const items = S.langs[lang].items, k = `${kind}:${item}`;
  const it = items[k] || (items[k] = { h: [], n: 0, r: 0 });
  it.h.push(right ? 1 : 0);
  if (it.h.length > 5) it.h.shift();
  it.n++; if (right) it.r++;
  it.last = today();
  save();
}

// 0 new, 1 needs practice, 2 getting there, 3 knows it
export function rating(lang, kind, item) {
  const it = S.langs[lang].items[`${kind}:${item}`];
  if (!it || !it.n) return 0;
  const last3 = it.h.slice(-3);
  if (last3.length === 3 && last3.every(Boolean)) return 3;
  const share = it.h.reduce((a, b) => a + b, 0) / it.h.length;
  return share >= 0.5 ? 2 : 1;
}
export const RATING_NAMES = ["New", "Needs practice", "Getting there", "Knows it"];

// Everything met up to and including the current step.
export function pool(lang, upTo = S.langs[lang].step) {
  const steps = STEPS[lang].slice(0, upTo);
  return {
    sounds: steps.flatMap((s) => s.sounds),
    words: steps.flatMap((s) => s.words),
    heart: steps.flatMap((s) => s.heart),
    now: steps[steps.length - 1],
  };
}

// Pick n different things, leaning toward the current step and toward what she finds hard.
export function pick(lang, kind, all, current, n, keyOf = (x) => x) {
  const weightOf = [3, 6, 3, 1];
  const bag = all.map((x) => ({ x, w: weightOf[rating(lang, kind, keyOf(x))] * (current.includes(x) ? 3 : 1) }));
  const out = [];
  while (out.length < n && bag.length) {
    let roll = Math.random() * bag.reduce((a, b) => a + b.w, 0), i = 0;
    while (i < bag.length - 1 && (roll -= bag[i].w) > 0) i++;
    out.push(bag.splice(i, 1)[0].x);
  }
  return out;
}

export const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
