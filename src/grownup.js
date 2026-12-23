// The grown-up page: today's report, ratings, the step check, the real prize, her look, and voice recordings.
import { STEPS, STORIES, allLines } from "./content.js";
import { S, save, reset, rating, RATING_NAMES, pool } from "./store.js";
import { record, putRec, delRec, playRec, recKey, allRecKeys, spokenFiles, loadManifest, say } from "./voice.js";
import { colourHero } from "./world.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let tab = "en", runCheck = () => {};

const chip = (lang, kind, item) => {
  const it = S.langs[lang].items[`${kind}:${item}`], r = rating(lang, kind, item);
  return `<span class="chip r${r}" title="${RATING_NAMES[r]}">${esc(item)}${it ? `<small>${it.r}/${it.n}</small>` : ""}</span>`;
};

// Ready for the check when every sound of the step is known and most tried words are at least getting there.
function ready(lang) {
  const now = STEPS[lang][S.langs[lang].step - 1];
  const tried = now.words.filter((w) => rating(lang, "spell", w) > 0);
  return now.sounds.every((s) => rating(lang, "sound", s[0]) === 3) && tried.length >= 4 && tried.filter((w) => rating(lang, "spell", w) >= 2).length / tried.length >= 0.7;
}

function report(lang) {
  const log = S.langs[lang].log;
  if (!log.length) return "<p>No finished session yet in this language.</p>";
  const last = log[log.length - 1];
  const list = (a) => (a && a.length ? a.map(esc).join(", ") : "none");
  return `<p><b>${last.date}</b>, step ${last.step}, about ${last.mins} minutes. Right on the first try: <b>${last.right} of ${last.total}</b>.</p>
    <table><tr><th>Missed on the first try</th><td>${list(last.missed)}</td></tr>
    <tr><th>Words she asked to hear</th><td>${list(last.helped)}</td></tr>
    <tr><th>Story</th><td>${esc(last.story || "none")}, questions ${last.quiz ? `${last.quiz[0]} of ${last.quiz[1]}` : "none"}</td></tr></table>
    ${log.length > 1 ? `<p style="margin-top:10px">Earlier: ${log.slice(-8, -1).reverse().map((e) => `${e.date} (${e.right}/${e.total})`).join(" · ")}</p>` : ""}`;
}

async function draw() {
  const L = S.langs[tab], steps = STEPS[tab], p = pool(tab), now = steps[L.step - 1], recs = await allRecKeys();
  const toRecord = [...now.sounds.map((s) => ["sound", s[0], `as in ${s[1]}`])];
  document.querySelector("#grownIn").innerHTML = `
    <div class="top"><h2>For the grown-up</h2><button class="btn" id="close">Back to the game</button></div>
    <ol>
      <li>Each day she finds three keys: sounds at the rocks, spelling at the bench, heart words at the crystals.</li>
      <li>She reads the sentence on the little door. Sit with her for this part and tap the key when she has read it.</li>
      <li>Behind the door she reads a short story, picks what happens, answers a question or two, and opens the chest.</li>
      <li>The game brings back what she misses. When a step looks solid, run the check below; passing it opens the next step.</li>
    </ol>
    <div class="tabs"><button class="btn" data-tab="en" aria-pressed="${tab === "en"}">English</button><button class="btn" data-tab="fr" aria-pressed="${tab === "fr"}">French</button></div>

    <h3>Last session</h3>${report(tab)}

    <h3>Step</h3>
    <div class="row"><select id="step">${steps.map((s, i) => `<option value="${i + 1}" ${i + 1 === L.step ? "selected" : ""}>Step ${i + 1}: ${esc(s.title)}</option>`).join("")}</select>
      <button class="btn" id="check">Run the check for step ${L.step}</button></div>
    <p>${ready(tab) ? "<b>She looks ready for the check.</b>" : "Not ready for the check yet, by the game's count. You can run it any time."}
      ${L.checks.length ? ` Checks so far: ${L.checks.slice(-5).map((c) => `step ${c.step}, ${c.right}/${c.total}${c.passed ? " passed" : ""} (${c.date})`).join(" · ")}` : ""}</p>
    ${tab === "fr" ? "<p>The French order of sounds is a first draft and has not been checked against her school's program. Change the step to match what her class is on.</p>" : ""}

    <h3>How she is doing</h3>
    <p><span class="chip">New</span> <span class="chip r1">Needs practice</span> <span class="chip r2">Getting there</span> <span class="chip r3">Knows it</span> &nbsp; The small numbers are right on the first try, out of tries.</p>
    <p><b>Sounds</b></p><div class="chips">${[...new Set(p.sounds.map((s) => s[0]))].map((g) => chip(tab, "sound", g)).join("")}</div>
    <p><b>Heart words</b></p><div class="chips">${p.heart.map((w) => chip(tab, "heart", w)).join("")}</div>
    <p><b>Spelling</b> (words she has tried)</p><div class="chips">${p.words.filter((w) => L.items[`spell:${w}`]).map((w) => chip(tab, "spell", w)).join("") || "None yet."}</div>
    <p><b>Reading aloud</b> (from checks)</p><div class="chips">${p.words.filter((w) => L.items[`read:${w}`]).map((w) => chip(tab, "read", w)).join("") || "None yet."}</div>

    <h3>Today's real prize</h3>
    <p>Whatever you type here is shown and read out when she opens the chest, once.</p>
    <div class="row"><input type="text" id="prize" value="${esc(S.prize)}" placeholder="For example: hot chocolate with Grandpa"></div>

    <h3>Her look</h3>
    <div class="row"><label>Coat <input type="color" id="coat" value="${S.hero.coat}"></label><label>Hair <input type="color" id="hair" value="${S.hero.hair}"></label></div>

    <h3>Your voice for the letter sounds</h3>
    <p>The built-in voice cannot say a letter sound by itself, so it asks "What sound does map start with?" Record the sound alone (about two seconds, said short and clean, "mmm" not "muh") and the game will play yours and say "Find this sound." Recording needs a microphone, and works on this computer or on a secure (https) address.</p>
    <div class="rec">${toRecord.map(([kind, item, hint]) => {
      const k = recKey(tab, kind, item), has = recs.includes(k);
      return `<div><b>${esc(item)}</b><span style="flex:1">${esc(hint)}</span><button class="btn" data-rec="${esc(k)}">${has ? "Again" : "Record"}</button>${has ? `<button class="btn quiet" data-play="${esc(k)}">Play</button><button class="btn quiet" data-del="${esc(k)}">Remove</button>` : ""}</div>`;
    }).join("")}</div>

    <h3>Recording booth: a real voice for every line</h3>
    <p>The game ships with the computer's voice as a stand-in. Here a person replaces it, line by line: press Record, read the line warmly, press Stop. Each recording is saved into the game's own folder, so it is heard on every device the game is copied to. ${tab === "fr" ? "French lines should be read by a fluent French speaker." : ""} This works only on the computer that runs the game (with <code>python3 tools/serve.py</code>).</p>
    <div id="booth"></div>

    <h3>Spoken commands</h3>
    <label class="row"><input type="checkbox" id="vc" ${S.voiceCommands ? "checked" : ""}> Let her say "again", "next" and "home" (only on browsers that can listen; the Quest browser may not).</label>

    <h3>Start over</h3>
    <div class="row"><button class="btn warn" id="wipe">Erase all progress</button><span id="wipeNote"></span></div>`;

  const q = (s) => document.querySelector(s), all = (s) => document.querySelectorAll(s);
  q("#close").onclick = () => location.reload();
  all("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; draw(); }));
  q("#step").onchange = (e) => { L.step = Number(e.target.value); L.sent = 0; if (S.resume && S.resume.lang === tab) S.resume = null; save(); draw(); };
  q("#check").onclick = () => { document.querySelector("#grown").hidden = true; runCheck(tab); };
  q("#prize").oninput = (e) => { S.prize = e.target.value; save(); };
  q("#coat").oninput = (e) => { S.hero.coat = e.target.value; save(); colourHero(S.hero); };
  q("#hair").oninput = (e) => { S.hero.hair = e.target.value; save(); colourHero(S.hero); };
  q("#vc").onchange = (e) => { S.voiceCommands = e.target.checked; save(); };
  all("[data-rec]").forEach((b) => (b.onclick = async () => {
    b.textContent = "Speak now…";
    try { await putRec(b.dataset.rec, await record()); draw(); } catch { b.textContent = "No microphone"; }
  }));
  all("[data-play]").forEach((b) => (b.onclick = () => playRec(b.dataset.play)));
  all("[data-del]").forEach((b) => (b.onclick = async () => { await delRec(b.dataset.del); draw(); }));
  booth(q("#booth"));
  let armed = false;
  q("#wipe").onclick = () => {
    if (!armed) { armed = true; q("#wipe").textContent = "Press again to erase everything"; q("#wipeNote").textContent = "Pets, ratings, reports and saved place in both languages."; return; }
    reset(); location.reload();
  };
}

// One line at a time: record, listen, keep, next.
let boothAt = -1;
function booth(el) {
  const lines = allLines(tab), files = spokenFiles()[tab] || {};
  const done = (l) => (files[l] || "").startsWith("rec-");
  if (boothAt < 0 || boothAt >= lines.length || done(lines[boothAt])) boothAt = lines.findIndex((l) => !done(l));
  const left = lines.filter((l) => !done(l)).length, line = lines[boothAt];
  if (boothAt < 0) { el.innerHTML = `<p><b>Every one of the ${lines.length} lines has a recorded voice.</b></p>`; return; }
  el.innerHTML = `<p>${lines.length - left} of ${lines.length} lines recorded in this language.</p>
    <div style="background:#fff;border-radius:14px;padding:18px;font-size:30px;font-weight:700;text-align:center">${esc(line)}</div>
    <div class="row" style="margin-top:10px"><button class="btn" id="bRec">Record</button><button class="btn quiet" id="bHear">Hear the stand-in</button><button class="btn quiet" id="bSkip">Skip this line</button><span id="bNote"></span></div>`;
  const note = el.querySelector("#bNote"), btn = el.querySelector("#bRec");
  let rec = null;
  el.querySelector("#bHear").onclick = () => say(line, tab);
  el.querySelector("#bSkip").onclick = () => { boothAt = lines.findIndex((l, i) => i > boothAt && !done(l)); booth(el); };
  btn.onclick = async () => {
    if (rec) return rec.stop();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const res = await fetch("/voice", { method: "POST", headers: { "X-Lang": tab, "X-Line": encodeURIComponent(line) }, body: new Blob(parts) }).catch(() => null);
        if (!res || !res.ok) { note.textContent = "Could not save. Is the game running from tools/serve.py on this computer?"; rec = null; btn.textContent = "Record"; return; }
        await loadManifest(); await say(line, tab); booth(el);
      };
      rec.start(); btn.textContent = "Stop"; btn.classList.add("warn"); note.textContent = "Recording…";
    } catch { note.textContent = "No microphone was allowed."; }
  };
}

export function openGrownUp(check) {
  runCheck = check;
  if (S.resume) tab = S.resume.lang;
  document.querySelector("#grown").hidden = false;
  draw();
}
