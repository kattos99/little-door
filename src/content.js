// What Olivia learns, in order. English follows Sideroad's sound order (Draft 2, steps 1 to 8).
// French is a first draft written for this game. It has NOT been checked against her school's order.
//
// sounds: [spelling, cue word (spoken only), where the sound sits in the cue word]
// words:  words she can sound out at this step.  heart: words to know on sight.
// doors:  sentences made only of sounds and heart words she has met.

export const PICTURES = {
  en: { map: "🗺️", tap: "🚰", dad: "👨", pin: "📌", pan: "🍳", man: "🧍", cat: "🐱", dog: "🐶",
    pig: "🐷", pot: "🍲", mop: "🧹", cap: "🧢", cot: "🛏️", bag: "👜", bat: "🦇", hat: "🎩", ham: "🍖",
    bin: "🗑️", cab: "🚕", bed: "🛌", hen: "🐔", pen: "🖊️", net: "🥅", fan: "🪭", rat: "🐀", ten: "🔟",
    fin: "🦈", red: "🟥", men: "👬", bug: "🐛", bus: "🚌", cup: "☕", sun: "☀️", mug: "🍵",
    nut: "🌰", log: "🪵", bun: "🥯", hut: "🛖", kid: "🧒", leg: "🦵", lip: "👄", mud: "🟤", pup: "🐕",
    tub: "🛁", jam: "🍓", jet: "✈️", jug: "🫙", van: "🚐", vet: "🩺", web: "🕸️", box: "📦",
    fox: "🦊", six: "6️⃣", ox: "🐂", wax: "🕯️", yam: "🍠", zip: "🤐" },
  fr: { lama: "🦙", ami: "🧑‍🤝‍🧑", mur: "🧱", rue: "🛣️", mule: "🫏", lune: "🌙", moto: "🏍️", patate: "🥔",
    tomate: "🍅", papa: "👨", puma: "🐆", poule: "🐔", soupe: "🍲", vélo: "🚲", salade: "🥗", roue: "🛞",
    tour: "🗼", mouton: "🐑", bonbon: "🍬", vache: "🐄", robe: "👗", bébé: "👶", bol: "🥣",
    cochon: "🐷", mouche: "🪰", bouche: "👄", douche: "🚿", judo: "🥋", ruche: "🐝", note: "🎵",
    numéro: "🔢", dame: "👩", été: "🏖️" },
};

export const STEPS = {
  en: [
    { title: "m, s, a, t, p",
      sounds: [["m", "map", "start"], ["s", "sun", "start"], ["a", "apple", "start"], ["t", "tap", "start"], ["p", "pig", "start"]],
      words: ["am", "at", "map", "mat", "pat", "sap", "sat", "tap"],
      heart: ["a", "I"],
      doors: ["Pat sat.", "I tap a map.", "I am at a mat."] },
    { title: "n, i, d",
      sounds: [["n", "nap", "start"], ["i", "in", "start"], ["d", "dog", "start"]],
      words: ["an", "dad", "did", "dim", "dip", "in", "it", "mad", "man", "mid", "nap", "pad", "pan", "pin", "pit", "sad", "sip", "sit", "tan", "tin", "tip"],
      heart: ["the"],
      doors: ["Dad sat in the pit.", "I pat the mat.", "Nan did a tap dip."] },
    { title: "o, c, g",
      sounds: [["o", "octopus", "start"], ["c", "cat", "start"], ["g", "goat", "start"]],
      words: ["can", "cap", "cat", "cod", "cot", "dig", "dog", "dot", "gap", "gas", "got", "mom", "mop", "nod", "not", "on", "pig", "pod", "pop", "pot", "tag", "top", "tot"],
      heart: ["to"],
      doors: ["The dog got on top.", "A cat can nap on a cot.", "The pig can dig."] },
    { title: "b, h, and s saying z",
      sounds: [["b", "big", "start"], ["h", "hat", "start"]],
      words: ["as", "bad", "bag", "bat", "bib", "bid", "big", "bin", "bit", "cab", "cob", "had", "ham", "has", "hat", "hid", "him", "his", "hit", "hop", "hot", "is", "sob"],
      heart: ["he", "she"],
      doors: ["He has a big hat.", "The bat hid in his bag.", "She is hot."] },
    { title: "e, r, f",
      sounds: [["e", "egg", "start"], ["r", "red", "start"], ["f", "fan", "start"]],
      words: ["bed", "beg", "den", "fan", "fed", "fig", "fin", "fit", "fog", "get", "hen", "if", "men", "met", "net", "peg", "pen", "pet", "rag", "ran", "rat", "red", "rib", "rim", "rip", "rod", "rot", "set", "ten"],
      heart: ["we", "me", "said"],
      doors: ["The red hen fed ten men.", "We met a rat in a den.", "He said, get the pet a bed."] },
    { title: "u, l, k",
      sounds: [["u", "up", "start"], ["l", "leg", "start"], ["k", "kit", "start"]],
      words: ["bug", "bun", "bus", "but", "cup", "cut", "dug", "fun", "gum", "hug", "hum", "hut", "kid", "kit", "lap", "leg", "let", "lid", "lip", "log", "lot", "mud", "mug", "nut", "pup", "rub", "rug", "run", "sun", "tub", "up", "us"],
      heart: ["you", "was"],
      doors: ["The pup dug in the mud.", "You can run in the sun.", "It was fun on the bus."] },
    { title: "j, w, v",
      sounds: [["j", "jam", "start"], ["w", "win", "start"], ["v", "van", "start"]],
      words: ["jam", "jet", "job", "jog", "jug", "van", "vet", "wag", "web", "wet", "wig", "win"],
      heart: ["of", "are"],
      doors: ["The vet got the wet dog.", "Jam is in the jug.", "We are in the van."] },
    { title: "y, z, x, qu",
      sounds: [["y", "yes", "start"], ["z", "zip", "start"], ["x", "box", "end"], ["qu", "queen", "start"]],
      words: ["box", "fix", "fox", "mix", "ox", "quit", "quiz", "six", "wax", "yam", "yes", "yet", "yum", "zap", "zed", "zip"],
      heart: ["do"],
      doors: ["The fox is in the box.", "Can you fix the box?", "Yes, the quiz was fun."] },
  ],
  fr: [
    { title: "a, i, o, l, m",
      sounds: [["a", "ami", "start"], ["i", "île", "start"], ["o", "olive", "start"], ["l", "lune", "start"], ["m", "maman", "start"]],
      words: ["la", "ma", "il", "ami", "mal", "lama", "mil"],
      heart: ["un", "et"],
      doors: ["Il a mal.", "Mila a un ami.", "Il a un lama."] },
    { title: "u, e, r, s",
      sounds: [["u", "usine", "start"], ["e", "le", "end"], ["r", "rue", "start"], ["s", "sac", "start"]],
      words: ["le", "me", "lu", "mur", "sur", "rue", "sale", "rame", "lire", "rire", "mule", "sol"],
      heart: ["est", "les"],
      doors: ["Le mur est sale.", "Il a lu sur le mur.", "La mule est sur la rue."] },
    { title: "é, p, t, n",
      sounds: [["é", "été", "start"], ["p", "papa", "start"], ["t", "tomate", "start"], ["n", "nez", "start"]],
      words: ["papa", "été", "moto", "lune", "une", "patate", "tomate", "puma", "numéro", "tape", "pire", "note"],
      heart: ["des", "dans"],
      doors: ["Papa a une moto.", "Mila a une tomate et une patate.", "La lune est sur le mur."] },
    { title: "ou, d, f, v",
      sounds: [["ou", "oui", "start"], ["d", "dame", "start"], ["f", "four", "start"], ["v", "vélo", "start"]],
      words: ["fou", "sou", "mou", "roue", "poule", "soupe", "vélo", "vide", "midi", "date", "dame", "four", "pour", "tour", "vite", "salade", "malade"],
      heart: ["elle", "avec"],
      doors: ["La poule est sur le vélo.", "Elle a de la soupe.", "Papa est malade."] },
    { title: "ch, on, b, j",
      sounds: [["ch", "chat", "start"], ["on", "oncle", "start"], ["b", "bol", "start"], ["j", "jupe", "start"]],
      words: ["bonbon", "mouton", "jupe", "joli", "bol", "robe", "bébé", "vache", "niche", "ruche", "poche", "mon", "ton", "son", "bon", "on", "judo", "biche", "bouche", "mouche", "douche", "cochon"],
      heart: ["mes", "moi"],
      doors: ["Le mouton a un bonbon.", "La vache est dans la douche.", "Mon bébé a un bol."] },
  ],
};

// Spellings that make one sound and so sit on one tile.
export const TEAMS = { en: ["qu"], fr: ["ou", "ch", "on"] };
// Spellings that sound alike: never offered as a wrong choice for each other.
export const ALIKE = [["c", "k", "qu"], ["s", "z"], ["o", "ou", "on"], ["e", "é"], ["i", "e"]];

export const PETS = [
  { id: "rabbit", en: "a rabbit", fr: "un lapin", body: "#f4efe6", ear: 0.7, earW: 0.14 },
  { id: "cat", en: "a cat", fr: "un chat", body: "#8d8fa3", ear: 0.2, earW: 0.2 },
  { id: "chick", en: "a chick", fr: "un poussin", body: "#f5cf4b", ear: 0, earW: 0, beak: "#e8833a" },
  { id: "frog", en: "a frog", fr: "une grenouille", body: "#74b85a", ear: 0.14, earW: 0.24 },
  { id: "fox", en: "a fox", fr: "un renard", body: "#e07b39", ear: 0.3, earW: 0.2 },
  { id: "owl", en: "an owl", fr: "un hibou", body: "#9a7350", ear: 0.16, earW: 0.14, beak: "#e8b23a" },
  { id: "pig", en: "a pig", fr: "un cochon", body: "#f0a8b4", ear: 0.14, earW: 0.2 },
  { id: "bear", en: "a bear cub", fr: "un ourson", body: "#6b4a34", ear: 0.16, earW: 0.2 },
];

export const MOVES = {
  en: ["Jump like a frog 5 times!", "Touch your toes 5 times!", "Spin around 3 times!", "Stomp like a bear 10 times!",
    "Reach up to the sky and count to 5!", "Hop on one foot 5 times!", "Flap like an owl 10 times!"],
  fr: ["Saute comme une grenouille 5 fois !", "Touche tes orteils 5 fois !", "Tourne 3 fois !", "Marche comme un ours 10 fois !",
    "Touche le ciel et compte jusqu'à 5 !", "Saute sur un pied 5 fois !", "Bats des ailes comme un hibou 10 fois !"],
};

export const T = {
  en: {
    lang: "en-CA", day: "English day", findSound: "Find this sound.", starts: (w) => `What sound does ${w} start with?`,
    ends: (w) => `What sound is at the end of ${w}?`, spell: (w) => `Spell ${w}.`, heart: (w) => `Find the heart word: ${w}.`,
    goMine: "Go to the sound rocks!", goBench: "Go to the making bench!", goHeart: "Go to the heart crystals!", goDoor: "The little door is glowing!",
    yes: ["Yes!", "You got it!", "Nice digging!", "That's it!"], again: "Try again.", made: (w) => `You made ${w}!`,
    readDoor: "Read the words on the door.", iRead: "She read it", help: "Help me", moveTitle: "Wiggle time!", moveDone: "Done!",
    chest: "Tap the chest!", found: (p) => `You found ${p}!`, prize: "And a real prize:", home: "Back home", again2: "Hear it again",
    allPets: "You found a new block colour for your garden!", done: "The door is closed until next time. Great reading!",
  },
  fr: {
    lang: "fr-CA", day: "Jour français", findSound: "Trouve ce son.", starts: (w) => `Quel son entends-tu au début de ${w} ?`,
    ends: (w) => `Quel son entends-tu à la fin de ${w} ?`, spell: (w) => `Écris ${w}.`, heart: (w) => `Trouve le mot : ${w}.`,
    goMine: "Va aux roches des sons !", goBench: "Va à l'établi !", goHeart: "Va aux cristaux !", goDoor: "La petite porte brille !",
    yes: ["Oui !", "Bravo !", "C'est ça !", "Super !"], again: "Essaie encore.", made: (w) => `Tu as fait ${w} !`,
    readDoor: "Lis les mots sur la porte.", iRead: "Elle l'a lu", help: "Aide-moi", moveTitle: "On bouge !", moveDone: "Fini !",
    chest: "Touche le coffre !", found: (p) => `Tu as trouvé ${p} !`, prize: "Et un vrai prix :", home: "Retour à la maison", again2: "Écoute encore",
    allPets: "Tu as trouvé une nouvelle couleur pour ton jardin !", done: "La porte est fermée jusqu'à la prochaine fois. Bravo !",
  },
};

// One story per step, behind the little door. She reads one sentence, then something happens.
// pages: [picture, sentence]. pick: a spoken question and two paths, chosen by reading one word.
// quiz: [spoken question, [right word, picture], [wrong word, picture]]
export const STORIES = {
  en: [
    { title: "Pam", pic: "👧", pages: [["👧", "Pam sat."], ["👧🟪", "Pam sat at a mat."], ["🗺️", "A map!"]],
      pick: { ask: "What will Pam do?", a: ["tap", [["👧🗺️", "Pam taps a map."], ["✨🗺️✨", "Tap, tap, tap!"]]], b: ["pat", [["👧🟪", "Pam pats a mat."], ["✨🟪✨", "Pat, pat, pat!"]]] },
      quiz: [["Who sat at a mat?", ["Pam", "👧"], ["Sam", "👦"]], ["What did Pam find?", ["map", "🗺️"], ["mat", "🟪"]]] },
    { title: "The tin man", pic: "🤖", pages: [["🤖🕳️", "A tin man sat in a pit."], ["🤖😟", "Sad, sad tin man."], ["👧🤖", "Nan pats the tin man."]],
      pick: { ask: "What will the tin man do?", a: ["nap", [["🤖😴", "The tin man naps in the pit."], ["🌙⭐", "Nap, tin man, nap."]]], b: ["sip", [["🤖🥤", "The tin man sips."], ["🤖😀", "Tin man did it!"]]] },
      quiz: [["Where did the tin man sit?", ["pit", "🕳️"], ["pan", "🍳"]], ["Who pats the tin man?", ["Nan", "👧"], ["Dad", "👨"]]] },
    { title: "The dog and the cat", pic: "🐶", pages: [["🐶🛏️", "A dog sat on a cot."], ["🐱🐶", "A cat sat on top."], ["🐶💢", "The dog got mad."]],
      pick: { ask: "What will the cat do?", a: ["nap", [["🐱😴🐶", "The cat can nap on the dog."], ["🐶💤", "Not a mad dog. A cot dog!"]]], b: ["dig", [["🐱⛏️", "The cat can dig. Dig, cat, dig!"], ["🐱🍲", "The cat got a pot!"]]] },
      quiz: [["Who sat on the cot?", ["dog", "🐶"], ["pig", "🐷"]], ["Who sat on top?", ["cat", "🐱"], ["dad", "👨"]]] },
    { title: "The bat in the hat", pic: "🦇", pages: [["🦇🎩", "A bat hid in a big hat."], ["👦🎩", "Sam has the hat."], ["😮🦇", "The bat is in his hat!"]],
      pick: { ask: "What will Sam do?", a: ["hop", [["👦🦇", "Sam hops. The bat hops!"], ["🎵🦇🎵", "Hip hop, bat."]]], b: ["bag", [["👦👜", "Sam has a bag."], ["🦇👜", "The bat can sit in the bag."]]] },
      quiz: [["What hid in the hat?", ["bat", "🦇"], ["cat", "🐱"]], ["Who has the hat?", ["Sam", "👦"], ["Mom", "👩"]]] },
    { title: "The red hen", pic: "🐔", pages: [["🐔🐀", "A red hen met a rat."], ["🐀😟", "The rat said, I am not fed."], ["🐔🏠", "The hen said, get in."]],
      pick: { ask: "What will the hen get?", a: ["fig", [["🐔🫐", "The hen got a fig."], ["🐀😀", "The rat is fed. He ran."]]], b: ["bed", [["🐔🛏️", "The hen got a bed."], ["🐀💤", "The rat can nap. He is a pet!"]]] },
      quiz: [["Who did the hen meet?", ["rat", "🐀"], ["pig", "🐷"]], ["What colour was the hen?", ["red", "🟥"], ["tan", "🟫"]]] },
    { title: "The mud pup", pic: "🐕", pages: [["🐕🟤", "A pup dug in the mud."], ["🐕😀", "It was fun in the mud!"], ["👩🛁", "Mom said, pup, you get in the tub."]],
      pick: { ask: "What will the pup do?", a: ["run", [["🐕💨", "The pup can run. Run, pup, run!"], ["👩🐕", "Mom got him. Hug, hug."]]], b: ["tub", [["🐕🛁", "The pup sat in the tub."], ["🫧🐕🫧", "Rub a dub. Not a mud pup!"]]] },
      quiz: [["Where did the pup dig?", ["mud", "🟤"], ["tub", "🛁"]], ["Who said, get in the tub?", ["Mom", "👩"], ["Dad", "👨"]]] },
    { title: "The van", pic: "🚐", pages: [["🚐", "We are in a van."], ["🌧️🚐", "It is wet. The van is in the mud."], ["🧑✈️", "A man said, I can get you a jet!"]],
      pick: { ask: "What will we do?", a: ["jet", [["✈️", "We got in the jet. Up, up, up!"], ["🏆", "We win!"]]], b: ["jog", [["🏃🌧️", "We jog in the wet."], ["🫙🍓", "A jug of jam! We win."]]] },
      quiz: [["What was the van in?", ["mud", "🟤"], ["jam", "🍓"]], ["Was it wet or hot?", ["wet", "💧"], ["hot", "☀️"]]] },
    { title: "The fox in the box", pic: "🦊", pages: [["🦊📦", "A fox sat in a box."], ["🐂📦", "An ox sat on the box!"], ["🦊😮", "The fox said, I can not get up!"]],
      pick: { ask: "What will the fox do?", a: ["zap", [["🦊⚡", "The fox can zap. Zap! Zip!"], ["🐂💨", "The ox ran. The fox is up."]]], b: ["fix", [["🦊⛏️", "The fox can fix it. He dug."], ["🦊😀", "Yes! The fox got up."]]] },
      quiz: [["Who sat on the box?", ["ox", "🐂"], ["fox", "🦊"]], ["Where was the fox?", ["box", "📦"], ["bus", "🚌"]]] },
  ],
  fr: [
    { title: "Mila et Milo", pic: "👧", pages: [["👧👦", "Mila a un ami."], ["👦😟", "Milo a mal."], ["😢", "Mal, mal, mal."]],
      pick: { ask: "Que donne Mila ?", a: ["lama", [["👦🦙", "Il a un lama."], ["👦😀🦙", "Il a un ami lama !"]]], b: ["Momo", [["👦🧸", "Il a Momo."], ["🧸😀", "Momo et Milo !"]]] },
      quiz: [["Qui a mal ?", ["Milo", "👦"], ["Mila", "👧"]]] },
    { title: "La mule", pic: "🫏", pages: [["🫏🛣️", "La mule est sur la rue."], ["🧱", "Le mur est sale."], ["🫏🧱", "La mule est sur le mur !"]],
      pick: { ask: "Que fait la mule ?", a: ["rire", [["🫏😄", "La mule a ri."], ["👧😄", "Mila a ri. Le mur a ri !"]]], b: ["lire", [["🫏📖", "La mule a lu."], ["😮🧱", "La mule a lu sur le mur !"]]] },
      quiz: [["Qui est sur la rue ?", ["la mule", "🫏"], ["le lama", "🦙"]]] },
    { title: "La moto de papa", pic: "🏍️", pages: [["👨🏍️", "Papa a une moto."], ["🏍️🛣️", "La moto est dans la rue."], ["🥔🏍️", "Une patate est sur la moto !"]],
      pick: { ask: "Que fait papa ?", a: ["tape", [["👨🥔", "Papa tape la patate."], ["🥔🌙", "La patate est sur la lune !"]]], b: ["pelé", [["👨🔪🥔", "Papa a pelé la patate."], ["👨😋", "Papa a une patate pelée."]]] },
      quiz: [["Qui a une moto ?", ["papa", "👨"], ["le puma", "🐆"]], ["Qu'est-ce qui est sur la moto ?", ["une patate", "🥔"], ["une tomate", "🍅"]]] },
    { title: "La poule à vélo", pic: "🐔", pages: [["🐔🚲", "La poule a un vélo."], ["🚲💨", "Elle roule vite."], ["🍲🛣️", "La soupe est sur la route !"]],
      pick: { ask: "Que fait la poule ?", a: ["tourne", [["🐔↩️", "La poule tourne."], ["😅", "Ouf ! Elle a évité la soupe."]]], b: ["roule", [["🐔🍲", "La poule roule dans la soupe."], ["🚲🍲", "Elle a de la soupe sur le vélo !"]]] },
      quiz: [["Qui a un vélo ?", ["la poule", "🐔"], ["la mule", "🫏"]], ["Qu'est-ce qui est sur la route ?", ["la soupe", "🍲"], ["la salade", "🥗"]]] },
    { title: "Le bonbon", pic: "🍬", pages: [["🐑🍬", "Le mouton a un bonbon."], ["🐄👀", "La vache a vu le bonbon."], ["🐑💨", "Le mouton file."]],
      pick: { ask: "Que fait la vache ?", a: ["ruche", [["🐄🐝", "La vache a une ruche."], ["🍯", "Bon, bon, bon !"]]], b: ["douche", [["🐄🚿", "La vache est dans la douche."], ["🐑😄", "Le mouton a ri. Joli !"]]] },
      quiz: [["Qui a un bonbon ?", ["le mouton", "🐑"], ["le cochon", "🐷"]], ["Qui a vu le bonbon ?", ["la vache", "🐄"], ["la mouche", "🪰"]]] },
  ],
};

Object.assign(T.en, { listen: "Listen.", story: "Story time!", readWord: "Read this word.", bravo: "You read the whole story!",
  books: "My books", go: "Keep going", checkDone: "All done. Thank you!", notQuite: "Good try. Look, it is this one." });
Object.assign(T.fr, { listen: "Écoute.", story: "C'est l'heure de l'histoire !", readWord: "Lis ce mot.", bravo: "Tu as lu toute l'histoire !",
  books: "Mes livres", go: "Continue", checkDone: "C'est fini. Merci !", notQuite: "Bel essai. Regarde, c'est celui-ci." });

// The plain words of a sentence, for tapping one word to hear it.
export const wordsOf = (sentence) => sentence.split(/\s+/).map((w) => w.replace(/[.,!?:«»]/g, "")).filter(Boolean);

// Every line the game can say, so the voice files can be made ahead of time (tools/voices.mjs).
export function allLines(lang) {
  const t = T[lang], out = new Set(), add = (x) => x && out.add(x);
  Object.values(t).forEach((v) => (typeof v === "string" ? add(v) : Array.isArray(v) && v.forEach(add)));
  out.delete(t.lang);
  MOVES[lang].forEach(add);
  PETS.forEach((p) => add(t.found(p[lang])));
  STEPS[lang].forEach((s) => {
    s.sounds.forEach(([, cue, pos]) => add(pos === "start" ? t.starts(cue) : t.ends(cue)));
    s.words.forEach((w) => { add(w); add(t.spell(w)); add(t.made(w)); });
    s.heart.forEach((w) => { add(w); add(t.heart(w)); });
    s.doors.forEach((d) => { add(d); wordsOf(d).forEach(add); });
  });
  STORIES[lang].forEach((st) => {
    add(st.title); add(st.pick.ask);
    const pages = [...st.pages, ...st.pick.a[1], ...st.pick.b[1]];
    pages.forEach(([, s]) => { add(s); wordsOf(s).forEach(add); });
    add(st.pick.a[0]); add(st.pick.b[0]);
    st.quiz.forEach(([q, a, b]) => { add(q); add(a[0]); add(b[0]); });
  });
  return [...out];
}
