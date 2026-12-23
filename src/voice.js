// Speaking. A recording made by the family is used when there is one; otherwise the device's own voice reads.
// A device voice cannot say a letter sound on its own, which is why recordings matter for the sound rocks.
import { T } from "./content.js";

let db = null;
const open = () => new Promise((done) => {
  if (db) return done(db);
  const req = indexedDB.open("olivia-door-voice", 1);
  req.onupgradeneeded = () => req.result.createObjectStore("rec");
  req.onsuccess = () => { db = req.result; done(db); };
  req.onerror = () => done(null);
});
const tx = async (mode, fn) => {
  const d = await open();
  if (!d) return null;
  return new Promise((done) => {
    const req = fn(d.transaction("rec", mode).objectStore("rec"));
    req.onsuccess = () => done(req.result ?? null);
    req.onerror = () => done(null);
  });
};
export const recKey = (lang, kind, item) => `${lang}:${kind}:${item}`;
export const getRec = (key) => tx("readonly", (s) => s.get(key));
export const putRec = (key, blob) => tx("readwrite", (s) => s.put(blob, key));
export const delRec = (key) => tx("readwrite", (s) => s.delete(key));
export const allRecKeys = async () => (await tx("readonly", (s) => s.getAllKeys())) || [];

export async function playRec(key) {
  const blob = await getRec(key);
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  await new Promise((done) => {
    const a = new Audio(url);
    a.onended = a.onerror = done;
    a.play().catch(done);
  });
  URL.revokeObjectURL(url);
  return true;
}

function voiceFor(tag) {
  const voices = speechSynthesis.getVoices();
  const base = tag.slice(0, 2);
  return voices.find((v) => v.lang.replace("_", "-") === tag) || voices.find((v) => v.lang.startsWith(base)) || null;
}

// Spoken files made ahead of time (tools/voices.mjs), so the game talks on devices with no voice of their own.
let manifest = {}, talking = null;
export const spokenFiles = () => manifest;
export const loadManifest = () => fetch("audio/manifest.json").then((r) => r.json()).then((m) => { manifest = m; }).catch(() => {});
export function stopTalk() {
  if (talking) { talking.pause(); talking.onended && talking.onended(); talking = null; }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}

export function say(text, lang) {
  stopTalk();
  const file = manifest[lang] && manifest[lang][text];
  if (file) return new Promise((done) => {
    const a = new Audio(`audio/${lang}/${file}`);
    talking = a;
    a.onended = a.onerror = () => { if (talking === a) talking = null; done(); };
    a.play().catch(() => a.onended());
  });
  return new Promise((done) => {
    if (!("speechSynthesis" in window)) return done();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = T[lang].lang;
    const v = voiceFor(u.lang);
    if (v) u.voice = v;
    u.rate = 0.85;
    u.onend = u.onerror = () => done();
    speechSynthesis.speak(u);
    setTimeout(done, 6000); // some browsers never report the end
  });
}

// Small sounds made on the spot, so there are no sound files to load.
let ctx = null;
export function tone(kind) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { good: [660, 880], bad: [200], win: [523, 659, 784, 1047], step: [440] }[kind] || [440];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.11;
      o.type = kind === "bad" ? "triangle" : "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 0.3);
    });
  } catch { /* no sound is fine */ }
}

export async function record(seconds = 2.5) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream), parts = [];
  rec.ondataavailable = (e) => parts.push(e.data);
  const stopped = new Promise((done) => (rec.onstop = done));
  rec.start();
  setTimeout(() => rec.stop(), seconds * 1000);
  await stopped;
  stream.getTracks().forEach((t) => t.stop());
  return new Blob(parts, { type: rec.mimeType });
}
