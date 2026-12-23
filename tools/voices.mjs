// Makes a spoken file for every line the game can say, with the Mac's own voices.
// Run:  node tools/voices.mjs     (only makes the files that are missing)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { allLines } from "../src/content.js";

const VOICES = { en: ["Samantha", "150"], fr: ["Amélie", "140"] };
const manifest = {};
const old = existsSync("audio/manifest.json") ? JSON.parse(readFileSync("audio/manifest.json", "utf8")) : {};
for (const lang of ["en", "fr"]) {
  manifest[lang] = {};
  mkdirSync(`audio/${lang}`, { recursive: true });
  for (const line of allLines(lang)) {
    const kept = old[lang] && old[lang][line];
    if (kept && kept.startsWith("rec-")) { manifest[lang][line] = kept; continue; } // a person's recording stays
    const name = createHash("sha1").update(line).digest("hex").slice(0, 12) + ".m4a";
    const file = `audio/${lang}/${name}`;
    if (!existsSync(file)) execFileSync("say", ["-v", VOICES[lang][0], "-r", VOICES[lang][1], "-o", file, "--data-format=aac", line]);
    manifest[lang][line] = name;
  }
  console.log(lang, Object.keys(manifest[lang]).length, "lines");
}
writeFileSync("audio/manifest.json", JSON.stringify(manifest));
