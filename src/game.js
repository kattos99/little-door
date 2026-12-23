// The game itself: the menu, the four places, the story behind the door, the chest, and the check.
import * as W from "./world.js";
import { STEPS, PICTURES, TEAMS, ALIKE, PETS, MOVES, T, STORIES, wordsOf } from "./content.js";
import { S, save, mark, pool, pick, shuffle, today } from "./store.js";
import { say, tone, playRec, getRec, recKey, loadManifest, stopTalk } from "./voice.js";
import { openGrownUp } from "./grownup.js";

const $ = (s) => document.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SPEAKER = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.500 3A4.500 4.500 0 0 0 14 8v8a4.500 4.500 0 0 0 2.500-4z"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24"><path d="M8 4l10 8-10 8z"/></svg>';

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
const card = (html) => { $("#cardIn").innerHTML = html; $("#card").hidden = false; return $("#cardIn"); };
const closeCard = () => { $("#card").hidden = true; };
const fade = async (on) => { $("#fade").classList.toggle("on", on); await wait(750); };
// With ?test in the address, the right answer is exposed so a full day can be clicked through by a tester.
const dbg = (v) => { if (location.search.includes("test")) { window.__door = v; window.__spots = W.choiceSpots; } };
const alike = (a, b) => ALIKE.some((g) => g.includes(a) && g.includes(b));

// ---------- a day ----------
function saveResume(next = ses.next) {
  if (["mine", "bench", "heart", "door"].includes(next)) S.resume = { lang, next, keys: ses.keys, date: today(), right: ses.right, total: ses.total, missed: ses.missed, helped: ses.helped };
  save();
}
function startDay(l, resume) {
  setLang(l);
  ses = { start: Date.now(), keys: 0, right: 0, total: 0, missed: [], helped: [], quiz: [0, 0], story: "", next: "mine" };
  if (resume) Object.assign(ses, { keys: resume.keys, next: resume.next, right: resume.right || 0, total: resume.total || 0, missed: resume.missed || [], helped: resume.helped || [] });
  $("#title").hidden = true; $("#hud").hidden = false;
  showKeys();
  go(ses.next);
}
const showKeys = () => document.querySelectorAll(".gem").forEach((g, i) => g.classList.toggle("on", i < ses.keys));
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
    const c = card(`<div class="pic">${pic}</div><div class="line">${esc(line)}</div>
      ${prize ? `<div class="line" style="color:var(--rose)">${esc(t.prize)} ${esc(prize)}</div>` : ""}
      <button class="big" id="homeGo">${esc(t.home)}</button>`);
    say(line, lang).then(() => prize && say(`${t.prize} ${prize}`, lang));
    await new Promise((r) => (c.querySelector("#homeGo").onclick = r));
    finish();
  },
};

async function finish() {
  closeCard();
  L().log.push({ date: today(), step: L().step, mins: Math.max(1, Math.round((Date.now() - ses.start) / 60000)), right: ses.right, total: ses.total,
    missed: [...new Set(ses.missed)], helped: [...new Set(ses.helped)], story: ses.story, quiz: ses.quiz });
  S.resume = null; save();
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
function soundRound(s, all, place) {
  return new Promise((done) => {
    const labels = soundChoices(s[0], all);
    let first = true, over = false;
    again = () => askSound(s);
    dbg({ right: labels.indexOf(s[0]) });
    W.showChoices(place, labels, "#ffe3a3", async (i, block) => {
      if (over) return;
      if (labels[i] === s[0]) {
        over = true; score("sound", s[0], first);
        W.pop(block); W.clearChoices();
        await cheer(); done();
      } else { first = false; tone("bad"); W.shake(block); say(t.again, lang).then(() => !over && askSound(s)); }
    });
    askSound(s);
  });
}
function heartRound(w, p) {
  return new Promise((done) => {
    const others = shuffle([...p.heart, ...p.words.filter((x) => x.length <= 3)].filter((x) => x !== w)).slice(0, 2);
    const labels = shuffle([w, ...others]);
    let first = true, over = false;
    dbg({ right: labels.indexOf(w) });
    W.showChoices("heart", labels, "#ffd1dc", async (i, block) => {
      if (over) return;
      if (labels[i] === w) { over = true; score("heart", w, first); W.pop(block); W.clearChoices(); await cheer(); done(); }
      else { first = false; tone("bad"); W.shake(block); say(t.again, lang).then(() => !over && again()); }
    });
    tell(t.heart(w), t.listen);
  });
}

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
    const tiles = shuffle([...need, ...extra]);
    const c = card(`<div class="pic">${PICTURES[lang][word] || "🔨"}</div>
      <button class="round" id="hear" style="margin:0 auto">${SPEAKER}</button>
      <div class="slots">${need.map(() => '<div class="slot"></div>').join("")}</div>
      <div class="tiles">${tiles.map((g, i) => `<button class="tile" data-i="${i}">${esc(g)}</button>`).join("")}</div>`);
    let at = 0, first = true, wrongs = 0;
    dbg({ need });
    const ask = () => say(t.spell(word), lang);
    again = ask; $("#say").textContent = t.listen;
    c.querySelector("#hear").onclick = ask;
    c.querySelectorAll(".tile").forEach((b) => (b.onclick = async () => {
      if (tiles[b.dataset.i] === need[at]) {
        const slot = c.querySelectorAll(".slot")[at++];
        slot.textContent = need[at - 1]; slot.classList.add("full"); b.classList.add("used");
        c.querySelectorAll(".hint").forEach((x) => x.classList.remove("hint"));
        tone("step");
        if (at === need.length) { tone("good"); await say(t.made(word), lang); done(first); }
      } else {
        first = false; wrongs++; tone("bad");
        b.classList.remove("wrong"); void b.offsetWidth; b.classList.add("wrong");
        if (hints && wrongs >= 2) [...c.querySelectorAll(".tile:not(.used)")].find((x) => tiles[x.dataset.i] === need[at])?.classList.add("hint");
      }
    }));
    ask();
  });
}

function moveBreak() {
  return new Promise((done) => {
    const move = rand(MOVES[lang]);
    const c = card(`<div class="pic">🤸</div><div class="line">${esc(move)}</div><button class="big" id="ok">${esc(t.moveDone)}</button>`);
    $("#say").textContent = t.moveTitle;
    say(t.moveTitle, lang).then(() => say(move, lang));
    again = () => say(move, lang);
    c.querySelector("#ok").onclick = () => { closeCard(); done(); };
  });
}

// One sentence to read. Tapping a word says it. Returns true if she asked for help.
function readCard(sentence, picture, door) {
  return new Promise((done) => {
    let helped = false;
    const words = sentence.split(/\s+/);
    const c = card(`${picture ? `<div class="pic">${picture}</div>` : ""}
      <div class="${door ? "doorframe" : ""}"><div class="sentence">${words.map((w) => `<span>${esc(w)}</span>`).join(" ")}</div></div>
      <div><button class="big plain" id="help">${SPEAKER.replace("<svg", '<svg width="30" height="30" style="vertical-align:-6px"')}</button>
      <button class="big" id="next" data-next>${door ? "🔑" : ARROW.replace("<svg", '<svg width="34" height="34" fill="#fff" style="vertical-align:-8px"')}</button></div>`);
    const spans = [...c.querySelectorAll(".sentence span")];
    spans.forEach((sp, i) => (sp.onclick = () => {
      helped = true; const w = wordsOf(words[i])[0];
      if (w && ses && !ses.helped.includes(w)) ses.helped.push(w);
      spans.forEach((x) => x.classList.toggle("lit", x === sp));
      if (w) say(w, lang);
    }));
    c.querySelector("#help").onclick = () => { helped = true; say(sentence, lang); };
    c.querySelector("#next").onclick = () => { stopTalk(); done(helped); };
    again = () => say(sentence, lang);
    if (door) tell(t.readDoor, t.readDoor).then(() => (again = () => say(sentence, lang)));
  });
}

function pickCard(ask, a, b, kind) {
  return new Promise((done) => {
    const opts = shuffle([a, b]);
    const c = card(`<div class="line">${SPEAKER.replace("<svg", '<svg width="30" height="30" style="vertical-align:-6px"')}</div>
      <div class="opts">${opts.map((o, i) => `<button class="tile" data-i="${i}">${esc(o.word)}</button>`).join("")}</div><div class="pic" id="shown"></div>`);
    again = () => say(ask, lang); $("#say").textContent = t.listen; say(ask, lang);
    c.querySelector(".line").onclick = () => say(ask, lang);
    let over = false;
    dbg({ pick: a.word });
    c.querySelectorAll(".tile").forEach((btn) => (btn.onclick = async () => {
      if (over) return; over = true;
      const o = opts[btn.dataset.i], right = kind !== "quiz" || o === a;
      const good = kind === "quiz" ? a : o;
      [...c.querySelectorAll(".tile")].find((x) => opts[x.dataset.i] === good).classList.add("hint");
      c.querySelector("#shown").textContent = good.pic || "";
      if (right) { tone("good"); await say(o.word, lang); } else { tone("bad"); await say(t.notQuite, lang); await say(a.word, lang); }
      await wait(500);
      done(kind === "quiz" ? right : o);
    }));
  });
}

async function story(st, scored) {
  if (ses) ses.story = st.title;
  await tell(t.story);
  const read = async (pages) => { for (const [pic, s] of pages) { await readCard(s, pic); tone("step"); W.burst(W.heroAt().setY(2.5), 0x9ff5e1); } };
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

// ---------- the check: one step, no hints, run with a grown-up ----------
async function runCheck(l) {
  setLang(l); ses = null;
  $("#title").hidden = true; $("#hud").hidden = false;
  const step = L().step, now = STEPS[l][step - 1], p = pool(l);
  let right = 0, total = 0;
  const tally = (kind, item, ok) => { mark(l, kind, item, ok); total++; if (ok) right++; };
  const choose = (labels, ask) => new Promise((done) => {
    const c = card(`<button class="round" id="hear" style="margin:0 auto">${SPEAKER}</button>
      <div class="opts">${labels.map((x, i) => `<button class="tile" data-i="${i}">${esc(x)}</button>`).join("")}</div>`);
    c.querySelector("#hear").onclick = ask; again = ask; ask();
    c.querySelectorAll(".tile").forEach((b) => (b.onclick = () => { stopTalk(); tone("step"); done(labels[b.dataset.i]); }));
  });
  for (const s of now.sounds) tally("sound", s[0], (await choose(soundChoices(s[0], p.sounds), () => askSound(s))) === s[0]);
  for (const w of shuffle(now.words).slice(0, 4)) tally("spell", w, await spellRound(w, false));
  for (const w of now.heart) {
    const labels = shuffle([w, ...shuffle([...p.heart, ...p.words.filter((x) => x.length <= 3)].filter((x) => x !== w)).slice(0, 2)]);
    tally("heart", w, (await choose(labels, () => say(t.heart(w), l))) === w);
  }
  for (const w of shuffle(now.words).slice(0, 5)) {
    const ok = await new Promise((done) => {
      const c = card(`<div class="word">${esc(w)}</div><div class="note">Grown-up: did she read it right, on her own?</div>
        <button class="big" id="y">Yes</button><button class="big plain" id="n">Not yet</button>`);
      $("#say").textContent = t.readWord; say(t.readWord, l); again = () => say(t.readWord, l);
      c.querySelector("#y").onclick = () => done(true); c.querySelector("#n").onclick = () => done(false);
    });
    tally("read", w, ok);
  }
  const passed = right / total >= 0.8, last = step >= STEPS[l].length;
  L().checks.push({ date: today(), step, right, total, passed }); save();
  say(t.checkDone, l);
  const c = card(`<div class="pic">${passed ? "🌟" : "🌱"}</div><div class="line">Step ${step} check: ${right} of ${total}</div>
    <div class="note" style="font-size:18px">${passed ? (last ? "Passed. This is the last step built so far." : "Passed (8 in 10 or better). Ready for the next step.") : "Not yet at 8 in 10. Keep playing this step; the game will bring back what she missed."}</div>
    ${passed && !last ? `<button class="big" id="up">Move to step ${step + 1}</button>` : ""}<button class="big plain" id="back">Back to the menu</button>`);
  const up = c.querySelector("#up");
  if (up) up.onclick = () => { L().step++; L().sent = 0; save(); location.reload(); };
  c.querySelector("#back").onclick = () => location.reload();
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
  const c = card(`<div class="line">📚</div><div class="opts">${list.map((b, i) => `<button class="big ${b.l === "fr" ? "fr" : ""}" data-i="${i}"><span style="font-size:1.5em;display:block">${b.st.pic}</span>${esc(b.st.title)}</button>`).join("")}</div>
    <button class="big plain" id="back">🏠</button>`);
  c.querySelector("#back").onclick = () => location.reload();
  c.querySelectorAll("[data-i]").forEach((b) => (b.onclick = async () => {
    const pick = list[b.dataset.i];
    setLang(pick.l); $("#hud").hidden = false;
    await story(pick.st, false);
    location.reload();
  }));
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
    else if (/next|suivant|go\b|ensuite/.test(heard)) document.querySelector("[data-next]")?.click();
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
