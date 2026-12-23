// The game itself: the menu, the four places, the story behind the door, the chest, and the check.
import * as W from "./world.js";
import { STEPS, PICTURES, TEAMS, ALIKE, PETS, MOVES, T, STORIES, wordsOf } from "./content.js";
import { S, save, mark, pool, pick, shuffle, today } from "./store.js";
import { say, tone, playRec, getRec, recKey, loadManifest, stopTalk } from "./voice.js";
import { openGrownUp } from "./grownup.js";
import * as P from "./panel.js";
import * as X from "./xr.js";

const $ = (s) => document.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

let lang = "en", t = T.en, ses = null, busy = false, again = () => {};
const L = () => S.langs[lang];
const setLang = (l) => { lang = l; t = T[l]; document.documentElement.lang = t.lang; };

async function tell(spoken, shown = spoken) {
  again = () => say(spoken, lang);
  $("#say").textContent = shown;
  await say(spoken, lang);
}
function score(kind, item, right) {
  mark(lang, kind, item, right);
  if (!ses) return;
  ses.total++; if (right) ses.right++; else ses.missed.push(item);
  saveResume();
}
const cheer = async () => { tone("good"); await say(rand(t.yes), lang); };
// A card is a few rows (see panel.js). press(id) is called for whatever she presses.
const card = (rows, press) => P.show(rows, press);
const closeCard = () => P.hide();
const fade = async (on) => { if (X.active()) return wait(200); $("#fade").classList.toggle("on", on); await wait(750); };
$("#cardIn").append(P.canvas);
P.hooks.shown = () => { $("#card").hidden = false; };
P.hooks.hidden = () => { $("#card").hidden = true; };
let canVR = false;
X.supported().then((v) => { canVR = v; });
// With ?test in the address, the right answer is exposed so a full day can be clicked through by a tester.
const dbg = (v) => { if (location.search.includes("test")) { window.__door = v; window.__spots = W.choiceSpots; window.__panel = P.spots; } };
const alike = (a, b) => ALIKE.some((g) => g.includes(a) && g.includes(b));

// ---------- a day ----------
function saveResume(next = ses.next) {
  if (["mine", "bench", "heart", "door"].includes(next)) S.resume = { lang, next, keys: ses.keys, date: today(), right: ses.right, total: ses.total, missed: ses.missed, helped: ses.helped };
  save();
}
async function startDay(l, resume) {
  setLang(l);
  // On a headset, a day is played inside the garden.
  if (canVR && !X.active()) await X.enter({ coat: S.hero.coat, again: () => again(), ended: () => location.reload() }).catch(() => {});
  ses = { start: Date.now(), keys: 0, right: 0, total: 0, missed: [], helped: [], quiz: [0, 0], story: "", next: "mine" };
  if (resume) Object.assign(ses, { keys: resume.keys, next: resume.next, right: resume.right || 0, total: resume.total || 0, missed: resume.missed || [], helped: resume.helped || [] });
  $("#title").hidden = true; $("#hud").hidden = false;
  showKeys();
  go(ses.next);
}
const showKeys = () => { document.querySelectorAll(".gem").forEach((g, i) => g.classList.toggle("on", i < ses.keys)); if (X.active()) X.setKeys(ses.keys); };
function go(place) {
  ses.next = place; saveResume();
  busy = false;
  W.setBeacon(place); W.setRoam(true); W.focus(false);
  tell({ mine: t.goMine, bench: t.goBench, heart: t.goHeart, door: t.goDoor, chest: t.chest }[place]);
}
function earnKey() { ses.keys++; showKeys(); tone("win"); W.burst(W.heroAt().setY(2)); }

W.setOnPlace((place) => {
  if (!ses || busy) return;
  if (place !== ses.next) return W.walkToPlace(place);
  busy = true; W.setRoam(false); W.setBeacon(null);
  W.walkToPlace(place, async () => { W.focus(true); await places[place](); });
});

const places = {
  async mine() {
    const p = pool(lang);
    let rounds = pick(lang, "sound", p.sounds, p.now.sounds, 6, (s) => s[0]);
    while (rounds.length < 6) rounds = rounds.concat(shuffle(p.now.sounds)).slice(0, 6);
    for (const s of rounds) await soundRound(s, p.sounds, "mine");
    earnKey(); go("bench");
  },
  async bench() {
    const p = pool(lang);
    for (const w of pick(lang, "spell", p.words, p.now.words, 4)) {
      const first = await spellRound(w, true);
      score("spell", w, first);
      const pic = PICTURES[lang][w];
      if (pic && !S.shelf.includes(pic)) { S.shelf.push(pic); save(); W.addShelf(pic); }
    }
    closeCard();
    earnKey();
    await moveBreak();
    go("heart");
  },
  async heart() {
    const p = pool(lang);
    let rounds = pick(lang, "heart", p.heart, p.now.heart, 4);
    while (rounds.length < 4) rounds = rounds.concat(shuffle(p.heart)).slice(0, 4);
    for (const w of rounds) await heartRound(w, p);
    earnKey(); go("door");
  },
  async door() {
    const step = L().step, sentence = STEPS[lang][step - 1].doors[L().sent % 3];
    const helped = await readCard(sentence, null, true);
    score("door", sentence, !helped);
    L().doors++; L().sent++; save();
    closeCard(); tone("win"); W.openDoor(true);
    await wait(500); await fade(true);
    W.setNight(true); W.placeHero(0, 3); W.focus(false);
    await fade(false);
    await story(STORIES[lang][step - 1], true);
    ses.next = "chest"; busy = false;
    W.setBeacon("chest"); W.setRoam(true);
    tell(t.chest);
  },
  async chest() {
    W.openChest(); tone("win");
    const pet = PETS.find((p) => !S.pets.includes(p.id));
    let line = t.allPets, pic = "🌈";
    if (pet) { S.pets.push(pet.id); W.addPet(pet); line = t.found(pet[lang]); pic = "🎁"; }
    const prize = S.prize; S.prize = ""; save();
    await wait(700);
    say(line, lang).then(() => prize && say(`${t.prize} ${prize}`, lang));
    await new Promise((r) => card([{ pic }, { line }, ...(prize ? [{ line: `${t.prize} ${prize}`, colour: "#c94f6d" }] : []), { buttons: [{ id: "home", label: `🏠 ${t.home}` }] }], r));
    finish();
  },
};

async function finish() {
  closeCard();
  L().log.push({ date: today(), step: L().step, mins: Math.max(1, Math.round((Date.now() - ses.start) / 60000)), right: ses.right, total: ses.total,
    missed: [...new Set(ses.missed)], helped: [...new Set(ses.helped)], story: ses.story, quiz: ses.quiz });
  S.resume = null; save();
  if (X.active()) { await say(t.done, lang); return X.leave(); } // leaving VR returns to the menu
  await fade(true);
  W.setNight(false); W.openDoor(false); W.placeHero(0, 1); W.focus(false);
  ses = null;
  $("#hud").hidden = true;
  showTitle(true);
  await fade(false);
  say(t.done, lang);
}

// ---------- the rounds ----------
async function askSound([g, cue, pos]) {
  $("#say").textContent = t.listen;
  const key = recKey(lang, "sound", g);
  if (await getRec(key)) { await say(t.findSound, lang); await playRec(key); }
  else await say(pos === "start" ? t.starts(cue) : t.ends(cue), lang);
}
function soundChoices(g, all) {
  const others = [...new Set(all.map((s) => s[0]))].filter((x) => x !== g && !alike(x, g));
  return shuffle([g, ...shuffle(others).slice(0, 3)]);
}
// Floating blocks at a place: the right one pops, a wrong one shakes and the question comes again.
function blockRound(place, labels, right, colour, kind, ask) {
  return new Promise((done) => {
    let first = true, over = false;
    again = ask;
    dbg({ right: labels.indexOf(right) });
    W.showChoices(place, labels, colour, async (i, block) => {
      if (over) return;
      if (labels[i] === right) { over = true; score(kind, right, first); W.pop(block); W.clearChoices(); await cheer(); done(); }
      else { first = false; tone("bad"); W.shake(block); say(t.again, lang).then(() => !over && ask()); }
    });
    ask();
  });
}
const soundRound = (s, all, place) => blockRound(place, soundChoices(s[0], all), s[0], "#ffe3a3", "sound", () => askSound(s));
const heartChoices = (w, p) => shuffle([w, ...shuffle([...p.heart, ...p.words.filter((x) => x.length <= 3)].filter((x) => x !== w)).slice(0, 2)]);
const heartRound = (w, p) => blockRound("heart", heartChoices(w, p), w, "#ffd1dc", "heart", () => { $("#say").textContent = t.listen; return say(t.heart(w), lang); });

export function split(word, l = lang) {
  const out = [];
  for (let i = 0; i < word.length;) { const team = TEAMS[l].find((x) => word.startsWith(x, i)) || word[i]; out.push(team); i += team.length; }
  return out;
}
// Returns true when she spelled it with no wrong tile.
function spellRound(word, hints) {
  return new Promise((done) => {
    const need = split(word), p = pool(lang);
    const extra = shuffle([...new Set(p.sounds.map((s) => s[0]))].filter((g) => !need.includes(g))).slice(0, 3);
    const tiles = shuffle([...need, ...extra]).map((label, i) => ({ id: "t" + i, label }));
    const slots = need.map(() => "");
    let at = 0, first = true, wrongs = 0, over = false;
    const ask = () => say(t.spell(word), lang);
    again = ask; $("#say").textContent = t.listen;
    dbg({ need });
    card([{ pic: PICTURES[lang][word] || "🔨" }, { slots }, { tiles }, { buttons: [{ id: "hear", label: "🔊", kind: "plain" }] }], async (id) => {
      if (id === "hear") return ask();
      const tile = tiles.find((x) => x.id === id);
      if (over || !tile || tile.used) return;
      tiles.forEach((x) => { x.bad = false; });
      if (tile.label === need[at]) {
        slots[at++] = tile.label; tile.used = true;
        tiles.forEach((x) => { x.hint = false; });
        tone("step"); P.redraw();
        if (at === need.length) { over = true; tone("good"); await say(t.made(word), lang); done(first); }
      } else {
        first = false; wrongs++; tone("bad"); tile.bad = true;
        if (hints && wrongs >= 2) { const help = tiles.find((x) => !x.used && x.label === need[at]); if (help) help.hint = true; }
        P.redraw();
      }
    });
    ask();
  });
}

function moveBreak() {
  return new Promise((done) => {
    const move = rand(MOVES[lang]);
    $("#say").textContent = t.moveTitle;
    say(t.moveTitle, lang).then(() => say(move, lang));
    again = () => say(move, lang);
    card([{ pic: "🤸" }, { line: move }, { buttons: [{ id: "ok", label: `✅ ${t.moveDone}` }] }], () => { closeCard(); done(); });
  });
}

// One sentence to read. Pressing a word says it. Returns true if she asked for help.
function readCard(sentence, picture, door) {
  return new Promise((done) => {
    let helped = false;
    const words = sentence.split(/\s+/), row = { sentence: words, frame: door, lit: -1 };
    again = () => { helped = true; return say(sentence, lang); };
    card([...(picture ? [{ pic: picture }] : []), row, { buttons: [{ id: "help", label: "🔊", kind: "plain" }, { id: "next", label: door ? "🔑" : "▶" }] }], (id) => {
      if (id === "next") { stopTalk(); return done(helped); }
      helped = true;
      if (id === "help") return say(sentence, lang);
      const i = Number(id.slice(1)), w = wordsOf(words[i])[0];
      if (w && ses && !ses.helped.includes(w)) ses.helped.push(w);
      row.lit = i; P.redraw();
      if (w) say(w, lang);
    });
    if (door) { $("#say").textContent = t.readDoor; say(t.readDoor, lang); }
  });
}

// Two words to choose from. For a story path either is fine; for a question one is right.
function pickCard(ask, a, b, kind) {
  return new Promise((done) => {
    const opts = shuffle([a, b]), tiles = opts.map((o, i) => ({ id: "t" + i, label: o.word })), shown = { pic: " " };
    let over = false;
    again = () => say(ask, lang); $("#say").textContent = t.listen; say(ask, lang);
    dbg({ pick: a.word });
    card([{ buttons: [{ id: "ask", label: "🔊", kind: "plain" }] }, { tiles }, shown], async (id) => {
      if (id === "ask") return say(ask, lang);
      if (over) return; over = true;
      const o = opts[Number(id.slice(1))], right = kind !== "quiz" || o === a, good = kind === "quiz" ? a : o;
      tiles[opts.indexOf(good)].hint = true; shown.pic = good.pic || " ";
      if (!right) tiles[opts.indexOf(o)].bad = true;
      P.redraw();
      if (right) { tone("good"); await say(o.word, lang); } else { tone("bad"); await say(t.notQuite, lang); await say(a.word, lang); }
      await wait(500);
      done(kind === "quiz" ? right : o);
    });
  });
}

async function story(st, scored) {
  if (ses) ses.story = st.title;
  await tell(t.story);
  const read = async (pages) => { for (const [pic, s] of pages) { await readCard(s, pic); tone("step"); } };
  await read(st.pages);
  const path = await pickCard(st.pick.ask, { word: st.pick.a[0], pages: st.pick.a[1] }, { word: st.pick.b[0], pages: st.pick.b[1] }, "pick");
  await read(path.pages);
  for (const [q, a, b] of st.quiz) {
    const right = await pickCard(q, { word: a[0], pic: a[1] }, { word: b[0], pic: b[1] }, "quiz");
    if (scored) { score("quiz", q, right); ses.quiz[1]++; if (right) ses.quiz[0]++; }
  }
  closeCard();
  const books = (L().books ||= []), n = STORIES[lang].indexOf(st);
  if (!books.includes(n)) { books.push(n); save(); }
  tone("win");
  await tell(t.bravo);
}

// ---------- the check: one step, no hints, run with a grown-up (on a flat screen) ----------
async function runCheck(l) {
  setLang(l); ses = null;
  $("#title").hidden = true; $("#hud").hidden = false;
  const step = L().step, now = STEPS[l][step - 1], p = pool(l);
  let right = 0, total = 0;
  const tally = (kind, item, ok) => { mark(l, kind, item, ok); total++; if (ok) right++; };
  const choose = (labels, ask) => new Promise((done) => {
    again = ask; ask();
    card([{ buttons: [{ id: "hear", label: "🔊", kind: "plain" }] }, { tiles: labels.map((label, i) => ({ id: "t" + i, label })) }], (id) => {
      if (id === "hear") return ask();
      stopTalk(); tone("step"); done(labels[Number(id.slice(1))]);
    });
  });
  for (const s of now.sounds) tally("sound", s[0], (await choose(soundChoices(s[0], p.sounds), () => askSound(s))) === s[0]);
  for (const w of shuffle(now.words).slice(0, 4)) tally("spell", w, await spellRound(w, false));
  for (const w of now.heart) tally("heart", w, (await choose(heartChoices(w, p), () => say(t.heart(w), l))) === w);
  for (const w of shuffle(now.words).slice(0, 5)) {
    $("#say").textContent = t.readWord; say(t.readWord, l); again = () => say(t.readWord, l);
    const ok = await new Promise((done) => card([{ sentence: [w] }, { note: "Grown-up: did she read it right, on her own?" },
      { buttons: [{ id: "y", label: "Yes" }, { id: "n", label: "Not yet", kind: "plain" }] }], (id) => done(id === "y")));
    tally("read", w, ok);
  }
  const passed = right / total >= 0.8, last = step >= STEPS[l].length;
  L().checks.push({ date: today(), step, right, total, passed }); save();
  say(t.checkDone, l);
  const note = passed ? (last ? "Passed. This is the last step built so far." : "Passed (8 in 10 or better). Ready for the next step.") : "Not yet at 8 in 10. Keep playing this step; the game will bring back what she missed.";
  card([{ pic: passed ? "🌟" : "🌱" }, { line: `Step ${step} check: ${right} of ${total}` }, { note },
    { buttons: [...(passed && !last ? [{ id: "up", label: `Move to step ${step + 1}` }] : []), { id: "back", label: "Back to the menu", kind: "plain" }] }], (id) => {
    if (id === "up") { L().step++; L().sent = 0; save(); }
    location.reload();
  });
}

// ---------- the menu ----------
function showTitle(justFinished) {
  const r = S.resume, panel = $("#title .panel");
  const tile = (id, pic, label, cls = "") => `<button class="big ${cls}" id="${id}"><span style="font-size:1.6em;display:block">${pic}</span>${esc(label)}</button>`;
  panel.innerHTML = `<h1>Olivia's Little Door</h1><p class="sub">Find three gold keys. Read the door. See what is behind it.</p>
    ${r ? tile("goOn", "▶️", T[r.lang].go, r.lang === "fr" ? "fr" : "") : ""}
    ${tile("en", "🍁", T.en.day)}${tile("fr", "⚜️", T.fr.day, "fr")}
    ${(S.langs.en.books || []).length + (S.langs.fr.books || []).length ? tile("books", "📚", `${T.en.books} · ${T.fr.books}`, "plain") : ""}
    ${justFinished ? '<p class="note">Grown-up: today\'s report is ready. Press and hold the button at the bottom right.</p>' : ""}`;
  $("#title").hidden = false;
  panel.querySelector("#goOn")?.addEventListener("click", () => startDay(r.lang, r));
  panel.querySelector("#en").onclick = () => startDay("en");
  panel.querySelector("#fr").onclick = () => startDay("fr");
  panel.querySelector("#books")?.addEventListener("click", showBooks);
}
function showBooks() {
  $("#title").hidden = true;
  const list = ["en", "fr"].flatMap((l) => (S.langs[l].books || []).map((n) => ({ l, st: STORIES[l][n] })));
  card([{ pic: "📚" }, { buttons: list.map((b, i) => ({ id: "b" + i, label: `${b.st.pic} ${b.st.title}`, kind: b.l === "fr" ? "fr" : "go" })) }, { buttons: [{ id: "home", label: "🏠", kind: "plain" }] }], async (id) => {
    if (id === "home") return location.reload();
    const pick = list[Number(id.slice(1))];
    setLang(pick.l); $("#hud").hidden = false;
    await story(pick.st, false);
    location.reload();
  });
}

// Spoken commands, where the browser can listen: "again", "next", "home" (and in French).
function listen() {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec || !S.voiceCommands) return;
  const rec = new Rec();
  rec.continuous = true;
  rec.onresult = (e) => {
    const heard = e.results[e.results.length - 1][0].transcript.toLowerCase();
    if (/again|encore|répète/.test(heard)) again();
    else if (/next|suivant|go\b|ensuite/.test(heard)) P.pressId("next");
    else if (/home|maison/.test(heard)) location.reload();
  };
  rec.onend = () => { try { rec.lang = t.lang; rec.start(); } catch { /* stays off */ } };
  rec.lang = t.lang;
  try { rec.start(); } catch { /* stays off */ }
}

// ---------- start ----------
W.start($("#world"), S.hero);
PETS.filter((p) => S.pets.includes(p.id)).forEach(W.addPet);
S.shelf.forEach(W.addShelf);
loadManifest();
showTitle(false);
$("#againBtn").onclick = () => again();
$("#homeBtn").onclick = () => location.reload();
addEventListener("pointerdown", listen, { once: true });

const gear = $("#gear");
let hold = null;
const letGo = () => { clearTimeout(hold); gear.classList.remove("holding"); };
gear.addEventListener("pointerdown", () => { gear.classList.add("holding"); hold = setTimeout(() => { letGo(); openGrownUp(runCheck); }, 1200); });
["pointerup", "pointerleave", "pointercancel"].forEach((e) => gear.addEventListener(e, letGo));
