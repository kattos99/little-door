// Makes a spoken file for every line the game can say, with the Mac's own voices.
// Run:  node tools/voices.mjs     (only makes the files that are missing)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, writeFileSync, mkdirSync, readFileSync, readdirSync, unlinkSync } from "node:fs";
import { allLines } from "../src/content.js";

// Slow and clear for a beginning reader. Change a rate here and run again to remake every file.
const VOICES = { en: ["Samantha", "112"], fr: ["Amélie", "105"] };
const manifest = {};
const old = existsSync("audio/manifest.json") ? JSON.parse(readFileSync("audio/manifest.json", "utf8")) : {};
for (const lang of ["en", "fr"]) {
  manifest[lang] = {};
  mkdirSync(`audio/${lang}`, { recursive: true });
  for (const line of allLines(lang)) {
    const kept = old[lang] && old[lang][line];
    if (kept && kept.startsWith("rec-")) { manifest[lang][line] = kept; continue; } // a person's recording stays
    const name = createHash("sha1").update(VOICES[lang].join() + line).digest("hex").slice(0, 12) + ".m4a";
    const file = `audio/${lang}/${name}`;
    if (!existsSync(file)) {
      // Speak to a full-quality file first, then pack it small without thinning the sound.
      execFileSync("say", ["-v", VOICES[lang][0], "-r", VOICES[lang][1], "-o", "audio/tmp.aiff", line]);
      execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "64000", "audio/tmp.aiff", file]);
    }
    manifest[lang][line] = name;
  }
  console.log(lang, Object.keys(manifest[lang]).length, "lines");
}
writeFileSync("audio/manifest.json", JSON.stringify(manifest));
// Clear out files no line uses any more.
for (const lang of ["en", "fr"]) {
  const used = new Set(Object.values(manifest[lang]));
  for (const f of readdirSync(`audio/${lang}`)) if (!used.has(f)) unlinkSync(`audio/${lang}/${f}`);
}
if (existsSync("audio/tmp.aiff")) unlinkSync("audio/tmp.aiff");
