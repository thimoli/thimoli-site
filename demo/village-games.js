/* Village games: the exercise designs validated on 12 Nov 2026
   (modifications/2026-11-12-exercices-village). Each game answers at once,
   without a "Vérifier" button. A mistake costs one heart per question; the
   lesson feedback panel appears when the game is solved. */
(function () {
  "use strict"
  const SEG = typeof Intl === "object" && Intl.Segmenter ? new Intl.Segmenter("ta", { granularity: "grapheme" }) : null
  const G = w => SEG ? [...SEG.segment(String(w || ""))].map(s => s.segment) : learning.letters(w)
  const esc = v => activityEscape(v)
  /* English for the game messages (German falls back to English for now). Keys are the French text, {0} = value. */
  const DICT = {
    "Écouter la phrase": "Listen to the sentence", "Écoute la phrase": "Listen to the sentence", "Prononciation": "Pronunciation",
    "Écouter le mot": "Listen to the word", "Écouter le signe": "Listen to the sign", "Écouter la suite": "Listen to the sequence",
    "Bravo, la phrase est bien remise !": "Well done, the sentence is back in order!", "Bravo ! Phrase suivante…": "Well done! Next sentence…",
    "Bravo, tout est traduit !": "Well done, everything is translated!", "et non": "not",
    "Écoute encore le mot : une seule lettre change.": "Listen to the word again: only one letter changes.",
    "Regarde bien : une seule lettre change.": "Look closely: only one letter changes.", "Bravo : {0}{1} !": "Well done: {0}{1}!",
    "Ici, les deux mots se collent sans rien changer.": "Here, the two words join without changing anything.",
    "Les deux mots ne se collent pas tels quels : quelque chose change à l’attache.": "The two words don’t join as they are: something changes where they meet.",
    "Ce n’est pas la bonne attache. Écoute encore les deux mots.": "That’s not the right link. Listen to the two words again.",
    "Bravo ! ": "Well done! ", "Bravo !": "Well done!",
    "Non : {0}, c’est l’attache. Elle part quand on décroche.": "No: {0} is the link. It goes away when you unhook the words.",
    "Presque ! Tout seul, ce mot a une vraie fin.": "Almost! On its own, this word has a real ending.",
    "Bravo ! L’attache {0} s’en va : tout seul, le mot s’écrit {1}.": "Well done! The link {0} goes away: on its own, the word is written {1}.",
    "{0} devient {1} à l’attache.": "{0} becomes {1} where the words meet.",
    "{0} commence par {1} : on ajoute {2} à l’attache.": "{0} starts with {1}: we add {2} where the words meet.",
    "va dans": "goes in", "Bravo, tout est rangé !": "Well done, everything is sorted!",
    "Relis la phrase {0}, en jaune.": "Read sentence {0} again, in yellow.", "Relis les phrases {0} et {1}, en jaune.": "Read sentences {0} and {1} again, in yellow.",
    "Bravo ! La phrase {0}, en vert, le prouve.": "Well done! Sentence {0}, in green, proves it.",
    "Écoute encore le mot, puis réessaie.": "Listen to the word again, then try again.",
    "Regarde bien les lettres qui se ressemblent.": "Look closely at the letters that look alike.",
    "Écoute la suite": "Listen to the sequence", "Écoute bien la suite : chaque marche change un peu.": "Listen carefully: each step changes a little.",
    "Bravo ! Chaque marche prend la voyelle suivante : அ, ஆ, இ, ஈ, உ…": "Well done! Each step takes the next vowel: அ, ஆ, இ, ஈ, உ…",
    "Bravo, la suite est complète !": "Well done, the sequence is complete!",
    "consonne": "consonant", "voyelle": "vowel", "la consonne perd son point": "the consonant loses its dot", "on colle les deux": "we put them together",
    "Pas tout à fait. Écoute : {0} puis {1}.": "Not quite. Listen: {0} then {1}.", "Bravo ! {0} + {1} = {2}": "Well done! {0} + {1} = {2}",
    "Glisse ton doigt sur le mot, → ou ↓": "Slide your finger along the word, → or ↓",
    "Bravo, tu as trouvé les {0} mots !": "Well done, you found all {0} words!", "Bravo, tu as trouvé le mot !": "Well done, you found the word!",
    "pareil pour :": "same for:", "Quel est le lien ?": "What is the link?",
    "{0} veut dire « {1} ». Regarde le lien de la première paire.": "{0} means “{1}”. Look at the link in the first pair.",
    "Regarde le lien de la première paire.": "Look at the link in the first pair.",
    "Bravo ! {0} → {1}, comme {2} → {3}{4}.": "Well done! {0} → {1}, like {2} → {3}{4}.",
    "🔍 que des détails": "🔍 only details", "❌ pas comme dans le texte": "❌ not what the text says",
    "Montre l’essentiel": "Shows the main idea", "l’essentiel": "the main idea", "des détails": "details", "pas comme dans le texte": "not what the text says",
    "Ce résumé ne garde que des détails, regarde les phrases en bleu : il oublie l’idée principale.": "This summary only keeps details (see the sentences in blue): it misses the main idea.",
    "Ce résumé dit autre chose que le texte : relis les phrases en rouge.": "This summary says something the text doesn’t: read the sentences in red again.",
    "Bravo ! Ce résumé garde l’idée principale (en vert).": "Well done! This summary keeps the main idea (in green).",
    "Regarde bien la phrase {0} en tamoul.": "Look closely at sentence {0} in Tamil.", "Relis le texte tamoul.": "Read the Tamil text again.",
    "Bravo, tout le texte est traduit !": "Well done, the whole text is translated!", "Le signe :": "The sign:", "C’est parti !": "Let’s go!",
    "Ça, c’est {0} ! Tape seulement {1}.": "That’s {0}! Only tap {1}.", "Bravo, tu as attrapé {0} taupes {1} !": "Well done, you caught {0} {1} moles!",
    "Ça, c’est {0}. Cherche {1} !": "That’s {0}. Look for {1}!", "Bravo, la fusée est sur la lune !": "Well done, the rocket is on the moon!",
    "Ça, c’est {0}{1}. Écoute encore : {2}.": "That’s {0}{1}. Listen again: {2}.", "Écouter": "Listen", "écouter": "listen",
    "{0}… Écoute bien le début du mot.": "{0}… Listen carefully to the start of the word.", "Bravo : {0} commence par {1} !": "Well done: {0} starts with {1}!",
    "Relis la phrase en jaune.": "Read the sentence in yellow again.",
    "Bon mot, mais commence par le premier mot de la réponse.": "Right word, but start with the first word of the answer.",
    "Pas ce mot. Relis la question.": "Not that word. Read the question again.", "Bravo, détective !": "Well done, detective!",
    "👆 La réponse a {0} mots : touche-les dans le texte.": "👆 The answer has {0} words: tap them in the text.",
    "👆 Touche le bon mot dans le texte.": "👆 Tap the right word in the text.",
    "Maintenant, touche un pétale.": "Now tap a petal.", "Pot de peinture": "Paint pot", "D’abord, choisis un pot de peinture.": "First, choose a paint pot.",
    "{0}, c’est {1}. Prends l’autre pot !": "{0} is a {1}. Take the other pot!", "Bravo, ta fleur est toute colorée !": "Well done, your flower is all coloured in!",
    "« {0} {1} » : ça ne va pas ensemble. Essaie un autre morceau.": "“{0} {1}” doesn’t go together. Try another piece.",
    "Bravo, la phrase est recollée !": "Well done, the sentence is back together!",
    "🏫 À l’école, le matin": "🏫 At school, in the morning", "la maîtresse": "the teacher", "Thimoli arrive à l’école et voit la maîtresse.": "Thimoli arrives at school and sees the teacher.",
    "🏠 À la maison": "🏠 At home", "Maman offre un cadeau à Thimoli.": "Mum gives Thimoli a present.", "🚪 Devant la porte": "🚪 At the door",
    "Thimoli part à l’école et quitte papa.": "Thimoli leaves for school and says goodbye to Dad.",
    "{0} veut dire « {1} ». Ça ne va pas ici : regarde bien la scène.": "{0} means “{1}”. It doesn’t fit here: look closely at the scene.",
    "Bravo : {0}, « {1} » !": "Well done: {0}, “{1}”!", "aujourd’hui → demain": "today → tomorrow", "hier → aujourd’hui": "yesterday → today", "Avant aujourd’hui, quelle page c’était ?": "Before today, which page was it?",
    "{0}, c’est « {1} ». Regarde la page avec le « ? ».": "{0} is “{1}”. Look at the page with the “?”.", "Bravo : {0} = {1} !": "Well done: {0} = {1}!",
    "demain": "tomorrow", "aujourd’hui": "today", "hier": "yesterday", "après-demain": "the day after tomorrow", "avant-hier": "the day before yesterday",
    "bonjour": "hello", "merci": "thank you", "au revoir (quand je pars)": "goodbye (when I leave)", "matin": "morning",
    "Touche les étoiles : Meera compte avec toi.": "Tap the stars: Meera counts with you.",
    "Pas tout à fait. Écoute, on recompte ensemble !": "Not quite. Listen, let’s count again together!", "Bravo : {0} !": "Well done: {0}!",
    "👆 Touche le cadeau pour écouter": "👆 Tap the present to listen", "Ça, c’est {0}. Touche le cadeau pour réécouter.": "That’s {0}. Tap the present to listen again.",
    "Ça, c’est {0}. Cherche encore.": "That’s {0}. Keep looking.", "Le cadeau est ouvert !": "The present is open!", "Bravo, c’était {0} !": "Well done, it was {0}!",
    "{0} veut dire « {1} » : c’est pareil que le dessin. Cherche l’autre carte.": "{0} means “{1}”: it matches the picture. Look for the other card.",
    "Ce dessin a des jumeaux. Cherche l’autre carte.": "This picture has a twin. Look for the other card.", "Bravo : {0} est différent !": "Well done: {0} is the odd one out!",
    "Mon histoire": "My story", "✅ l’essentiel": "✅ the main idea", "Le cadeau cache :": "The present hides:",
    "la voyelle devient un signe": "the vowel becomes a sign", "அ n’ajoute aucun signe": "அ adds no sign", "Choisis un pot de peinture.": "Choose a paint pot.",
    "grand frère": "big brother", "grande sœur": "big sister", "petit frère": "little brother", "petite sœur": "little sister", "grand-père": "grandad", "grand-mère": "grandma", "papa": "dad", "maman": "mum", "poisson": "fish", "nage": "swims", "singe": "monkey", "saute": "jumps", "vole": "flies", "rampe": "crawls", "🎉 Ton histoire est écrite !": "🎉 Your story is written!", "Image {0} sur {1}": "Picture {0} of {1}",
    "Pas encore ce morceau : regarde le numéro de la case.": "Not this piece yet: look at the number on the box.",
    "Bravo ! Relis ton histoire à voix haute, du début à la fin.": "Well done! Read your story aloud, from beginning to end."
  }
  const lang = () => (typeof state === "object" && state && state.settings && state.settings.language) || "fr"
  function tr(key, ...a) {
    let s = key
    if (lang() !== "fr") { const t = DICT[key]; s = t !== undefined ? t : typeof translateUiText === "function" ? translateUiText(key) : key }
    return String(s).replace(/\{(\d+)\}/g, (_, i) => a[i] === undefined ? "" : a[i])
  }
  window.villageGameText = tr
  const T = v => tr(v)
  const has = w => typeof commercialTamilAudioAvailable === "function" && commercialTamilAudioAvailable(w)
  const say = w => { if (has(w) && typeof speakTamil === "function") speakTamil(w) }
  let sayTimers = []
  const sayAll = (ws, gap = 900) => { sayTimers.forEach(clearTimeout); sayTimers = ws.map((w, i) => setTimeout(() => say(w), i * gap)) }
  const pic = w => { try { const s = typeof vocabularyPicture === "function" ? vocabularyPicture(w) : ""; return /<svg/.test(s || "") ? s : "" } catch { return "" } }
  const gameArt = name => typeof vocabularyGameIllustration === "function" ? vocabularyGameIllustration(name) : ""
  const mix = a => { let out; let n = 0; do { out = a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]) } while (a.length > 1 && ++n < 8 && out.every((x, i) => x === a[i])); return out }
  const shake = el => { if (!el) return; el.classList.remove("vg-ko"); void el.offsetWidth; el.classList.add("vg-ko") }
  const node = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild }
  const btn = (cls, html, fn, lang) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = html; if (lang) b.lang = lang; b.onclick = () => fn(b); return b }
  const play = (label = "Écouter") => `<button class="vg-play" type="button" aria-label="${esc(T(label))}">${typeof speakerIcon === "string" ? speakerIcon : "🔊"}</button>`
  const msg = (root, ok, text) => { const m = root.querySelector(".vg-msg"); if (!m) return; m.className = "vg-msg " + (ok ? "is-good" : "is-bad"); m.textContent = T(text); m.hidden = false }
  const dots = (el, n, k, ok) => { if (el) el.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < k || ok && i === k ? "is-ok" : i === k ? "is-on" : ""}"></i>`).join("") }

  /* French-style pronunciation, shown under whole sentences only (never under tiles). */
  const PV = { "அ": "a", "ஆ": "aa", "இ": "i", "ஈ": "ii", "உ": "ou", "ஊ": "ouu", "எ": "é", "ஏ": "ê", "ஐ": "aï", "ஒ": "o", "ஓ": "ô", "ஔ": "aou" }
  const PS = { "ா": "aa", "ி": "i", "ீ": "ii", "ு": "ou", "ூ": "ouu", "ெ": "é", "ே": "ê", "ை": "aï", "ொ": "o", "ோ": "ô", "ௌ": "aou" }
  const PC = { "க": ["k", "g"], "ச": ["s", "s"], "ட": ["t", "d"], "த": ["t", "d"], "ப": ["p", "b"], "ற": ["r", "r"], "ங": ["ng"], "ஞ": ["gn"], "ண": ["n"], "ந": ["n"], "ன": ["n"], "ம": ["m"], "ய": ["y"], "ர": ["r"], "ல": ["l"], "வ": ["v"], "ழ": ["zh"], "ள": ["ll"], "ஜ": ["dj"], "ஷ": ["ch"], "ஸ": ["s"], "ஹ": ["h"] }
  const DBL = { "க": "kk", "ச": "tch", "ட": "tt", "த": "tt", "ப": "pp", "ற": "ttr" }
  const NAS = { "ங": 1, "ஞ": 1, "ண": 1, "ந": 1, "ம": 1, "ன": 1 }
  function frWord(word) {
    let out = "", prev = null; const ch = [...String(word).normalize("NFC")]
    for (let i = 0; i < ch.length; i++) {
      const c = ch[i], n = ch[i + 1]
      if (PV[c]) { out += PV[c]; prev = null; continue }
      if (!PC[c]) { out += c; prev = null; continue }
      const pulli = n === "்"
      if (pulli && ch[i + 2] === c) { const f = PC[c][0]; out += DBL[c] || (f.endsWith("ll") ? "ll" : f + f); i += 2; const v = PS[ch[i + 1]]; if (v !== undefined) i++; out += v === undefined ? "a" : v; prev = null; continue }
      let base = PC[c].length > 1 ? (i === 0 ? PC[c][0] : PC[c][1]) : PC[c][0]
      if (c === "ச" && prev === "nasal") base = "j"
      if (pulli) { if (c === "ச") base = "tch"; else if ((c === "ங" || c === "ஞ") && ch[i + 2]) base = "n"; out += base; prev = NAS[c] ? "nasal" : "cons"; i++; continue }
      const v = PS[n]; const vs = v === undefined ? "a" : v; if (v !== undefined) i++
      if (base === "g" && /^[iéêï]/.test(vs)) base = "gu"
      out += base + vs; prev = null
    }
    return out
  }
  const frSentence = s => String(s).split(/\s+/).map(w => lang() !== "fr" && typeof tamilToPhonetic === "function" ? tamilToPhonetic(w) : frWord(w)).join(" ").replace(/[.,!?;:]/g, "")
  window.villageFrenchPhonetic = frSentence

  /* Shared tile-into-slots board: used by the sentence, translation and scramble games. */
  function slotBoard(root, pieces, extra, opts) {
    const slots = root.querySelector(".vg-slots"), bank = root.querySelector(".vg-bank")
    let pos = 0, errs = 0
    slots.style.setProperty("--n", pieces.length)
    slots.innerHTML = pieces.map((_, i) => `<span class="vg-slot${i ? "" : " is-next"}"><i>${i + 1}</i><b></b></span>`).join("")
    const put = (i, text) => { const s = slots.children[i]; s.className = "vg-slot is-ok"; s.querySelector("b").textContent = text; s.lang = "ta" }
    if (opts.done) { pieces.forEach((p, i) => put(i, p)); bank.remove(); return }
    mix([...pieces, ...extra]).forEach(text => bank.appendChild(btn("vg-tile" + (opts.round ? " is-round" : ""), esc(text), b => {
      if (opts.ctx.blocked() || pos >= pieces.length) return
      if (b.textContent !== pieces[pos]) {
        shake(b); errs++; opts.ctx.fail()
        if (errs >= 2) [...bank.children].find(x => !x.classList.contains("is-used") && x.textContent === pieces[pos])?.classList.add("is-glow")
        if (opts.onWrong) opts.onWrong()
        return
      }
      b.classList.add("is-used"); bank.querySelectorAll(".is-glow").forEach(x => x.classList.remove("is-glow"))
      put(pos, pieces[pos]); pos++; errs = 0
      if (pos < pieces.length) slots.children[pos].classList.add("is-next")
      else opts.onDone()
    }, "ta")))
  }

  const GAMES = {}

  /* 1 · Écoute et remets la phrase (cloze, order) */
  GAMES.sentence = (root, d, c) => {
    const words = d.ta.split(/\s+/), audio = has(d.ta)
    root.innerHTML = `${audio ? `<div class="vg-row">${play(tr("Écouter la phrase"))}<span>${esc(tr("Écoute la phrase"))}</span></div>` : ""}
      <p class="vg-fr"${audio && !c.done ? " hidden" : ""}>${esc(T(d.fr || ""))}</p>
      <div class="vg-slots is-words"></div>
      <p class="vg-ph"${c.done ? "" : " hidden"}>${esc(frSentence(d.ta))}</p>
      ${c.done ? "" : `<button class="vg-aa" type="button" aria-pressed="false">Aa <span>${esc(tr("Prononciation"))}</span></button>`}
      <div class="vg-bank"></div><p class="vg-msg" hidden></p>`
    root.querySelector(".vg-play")?.addEventListener("click", () => say(d.ta))
    root.querySelector(".vg-aa")?.addEventListener("click", e => { const p = root.querySelector(".vg-ph"); p.hidden = !p.hidden; e.currentTarget.setAttribute("aria-pressed", String(!p.hidden)) })
    slotBoard(root, words, d.extra || [], { ctx: c, done: c.done, onDone: () => {
      root.querySelector(".vg-ph").hidden = false; root.querySelector(".vg-fr").hidden = false; root.querySelector(".vg-aa")?.remove()
      say(d.ta); msg(root, true, tr("Bravo, la phrase est bien remise !")); c.win()
    } })
    if (!c.done && audio) setTimeout(() => say(d.ta), 350)
  }

  /* 2 · Traduis la phrase (translate) */
  GAMES.translate = (root, d, c) => {
    let k = c.done ? d.rounds.length - 1 : 0
    root.innerHTML = `<div class="vg-dots"></div><div class="vg-frq"><b></b><small></small></div><div class="vg-slots is-words"></div><div class="vg-bank"></div><p class="vg-msg" hidden></p>`
    const show = () => {
      const r = d.rounds[k]
      dots(root.querySelector(".vg-dots"), d.rounds.length, k, c.done)
      root.querySelector(".vg-frq b").textContent = T(r.fr)
      root.querySelector(".vg-frq small").textContent = frSentence(r.ta)
      if (!root.querySelector(".vg-bank")) root.querySelector(".vg-slots").insertAdjacentHTML("afterend", '<div class="vg-bank"></div>')
      root.querySelector(".vg-bank").innerHTML = ""
      slotBoard(root, r.ta.split(/\s+/), r.x || [], { ctx: c, done: c.done, onDone: () => {
        say(r.ta); dots(root.querySelector(".vg-dots"), d.rounds.length, k, true)
        if (k < d.rounds.length - 1) { msg(root, true, tr("Bravo ! Phrase suivante…")); setTimeout(() => { k++; root.querySelector(".vg-msg").hidden = true; show() }, 1300) }
        else { msg(root, true, tr("Bravo, tout est traduit !")); c.win() }
      } })
    }
    show()
  }

  /* 3 · Le mot bien écrit (spell) */
  GAMES.spell = (root, d, c) => {
    const p = pic(d.a), a = G(d.a), b = G(d.d)
    const diff = a.length === b.length ? a.map((x, i) => x !== b[i] ? i : -1).filter(i => i >= 0) : []
    const mark = (w, g) => diff.length ? g.map((x, i) => diff.includes(i) ? `<mark>${esc(x)}</mark>` : esc(x)).join("") : esc(w)
    root.innerHTML = `<div class="vg-row">${p ? `<span class="vg-pic">${p}</span>` : `<span class="vg-clue">${esc(T(d.fr || ""))}</span>`}${has(d.a) ? play("Écouter le mot") : ""}</div>
      <div class="vg-cards"></div><div class="vg-loupe" hidden></div><p class="vg-msg" hidden></p>`
    root.querySelector(".vg-play")?.addEventListener("click", () => say(d.a))
    const cards = root.querySelector(".vg-cards")
    const solved = () => {
      cards.querySelectorAll(".vg-card").forEach(x => { const ok = x.dataset.w === d.a; x.classList.add(ok ? "is-ok" : "is-off"); x.disabled = true; x.querySelector("b").innerHTML = mark(x.dataset.w, ok ? a : b) })
      if (diff.length) { const l = root.querySelector(".vg-loupe"); l.innerHTML = `🔍 <b lang="ta">${esc(diff.map(i => a[i]).join(""))}</b> ${esc(tr("et non"))} <b lang="ta">${esc(diff.map(i => b[i]).join(""))}</b>`; l.hidden = false }
    }
    mix([d.a, d.d]).forEach(w => { const x = btn("vg-card", `<b lang="ta">${esc(w)}</b>`, el => {
      if (c.blocked()) return
      if (w !== d.a) { shake(el); c.fail(); msg(root, false, has(d.a) ? tr("Écoute encore le mot : une seule lettre change.") : tr("Regarde bien : une seule lettre change.")); return }
      solved(); say(d.a); msg(root, true, tr("Bravo : {0}{1} !", d.a, d.fr ? ", " + d.fr : "")); c.win()
    }); x.dataset.w = w; cards.appendChild(x) })
    if (c.done) solved(); else setTimeout(() => say(d.a), 350)
  }

  /* 4-5 · Accroche / Décroche les wagons (join, split) */
  const pre = list => { const g = list.map(G); let p = 0; while (g.every(x => x[p] !== undefined && x[p] === g[0][p])) p++; return p }
  const suf = list => { const g = list.map(G); let s = 0; while (g.every(x => x.length - 1 - s >= 0 && x[x.length - 1 - s] === g[0][g[0].length - 1 - s])) s++; return s }
  const cut = (w, p, s) => { const g = G(w); return [g.slice(0, p).join(""), g.slice(p, g.length - s).join(""), g.slice(g.length - s).join("")] }
  const hi = (w, p, s) => { const [a, m, b] = cut(w, p, s); return esc(a) + (m ? `<span class="vg-j">${esc(m)}</span>` : "") + esc(b) }
  const wagon = (cls, html, w) => `<div class="vg-wagon ${cls}">${pic(w || "") ? `<span class="vg-wpic">${pic(w)}</span>` : ""}<span class="vg-wta" lang="ta">${html}</span></div>`
  function wagonShell(root) {
    root.innerHTML = `<div class="vg-row">${play("Écouter")}</div><div class="vg-track"><div class="vg-train"></div></div><div class="vg-result"></div><div class="vg-opts"></div><p class="vg-msg" hidden></p>`
  }
  GAMES.join = (root, d, c) => {
    wagonShell(root)
    const all = [d.a, ...d.d], p = Math.min(pre([d.a1, ...all]), G(d.a1).length), s = Math.min(suf([d.a2, ...all]), G(d.a2).length)
    const g1 = G(d.a1), g2 = G(d.a2), end = g1.slice(p).join(""), hs = g2.length - s, head = g2.slice(0, hs).join("")
    const train = root.querySelector(".vg-train")
    train.innerHTML = wagon("is-a", esc(g1.slice(0, p).join("")) + (end ? `<span class="vg-end">${esc(end)}</span>` : ""), d.a1) + `<span class="vg-coupler">?</span>` + wagon("is-b", (head ? `<span class="vg-end">${esc(head)}</span>` : "") + esc(g2.slice(hs).join("")), d.a2)
    const mid = cut(d.a, p, s)[1]
    const rule = !mid ? tr("Ici, les deux mots se collent sans rien changer.") : end ? tr("{0} devient {1} à l’attache.", end, mid) : tr("{0} commence par {1} : on ajoute {2} à l’attache.", d.a2, [...d.a2][0], mid)
    root.querySelector(".vg-play").onclick = () => sayAll([d.a1, d.a2, d.a].filter((_, i) => i < 2 || c.solved))
    const solved = () => {
      const k = root.querySelector(".vg-coupler"); k.textContent = mid || "✓"; k.classList.add(mid ? "is-set" : "is-none"); train.classList.add("is-go")
      root.querySelector(".vg-result").innerHTML = `<span class="vg-big" lang="ta">${hi(d.a, p, s)}</span>`
      root.querySelectorAll(".vg-opt").forEach(x => { x.disabled = true; if (x.dataset.w === d.a) x.classList.add("is-ok") })
      c.solved = true
    }
    const box = root.querySelector(".vg-opts")
    mix(all).forEach(o => { const x = btn("vg-opt", hi(o, p, s), el => {
      if (c.blocked()) return
      if (o !== d.a) { shake(el); c.fail(); train.classList.add("is-split"); setTimeout(() => train.classList.remove("is-split"), 500); msg(root, false, cut(o, p, s)[1] === "" || o === d.a1 + d.a2 ? tr("Les deux mots ne se collent pas tels quels : quelque chose change à l’attache.") : tr("Ce n’est pas la bonne attache. Écoute encore les deux mots.")); return }
      solved(); say(d.a); msg(root, true, tr("Bravo ! ") + rule); c.win()
    }, "ta"); x.dataset.w = o; box.appendChild(x) })
    if (c.done) solved(); else setTimeout(() => sayAll([d.a1, d.a2]), 350)
  }
  GAMES.split = (root, d, c) => {
    wagonShell(root)
    const p = pre([d.w, d.a, ...d.d]), gw = G(d.w), gb = G(d.b), join = gw.slice(p, gw.length - gb.length).join("")
    const train = root.querySelector(".vg-train")
    const first = gw.slice(0, p).join(""), link = join || (gw.slice(p).join("") !== d.b ? gw[p] || "" : ""), shows = learning.normalize(first) === learning.normalize(d.a) && link
    train.innerHTML = shows
      ? wagon("is-a", esc(first) + `<span class="vg-end">${esc(link)}</span>`, "") + `<span class="vg-coupler is-set">·</span>` + wagon("is-b", esc(d.b), d.b)
      : wagon("is-a", esc(first), "") + `<span class="vg-coupler is-set">${esc(join || "·")}</span>` + wagon("is-b", esc(d.b), d.b)
    root.querySelector(".vg-play").onclick = () => say(d.w)
    const tail = o => G(o).slice(p).join("")
    const solved = () => {
      root.querySelector(".vg-coupler").classList.add("is-gone"); train.classList.add("is-split")
      const t = tail(d.a); root.querySelector(".vg-wagon.is-a .vg-wta").innerHTML = esc(G(d.a).slice(0, p).join("")) + (t ? `<span class="vg-end">${esc(t)}</span>` : "")
      root.querySelector(".vg-result").innerHTML = `<span class="vg-big" lang="ta">${esc(d.a)} + ${esc(d.b)}</span>`
      root.querySelectorAll(".vg-opt").forEach(x => { x.disabled = true; if (x.dataset.w === d.a) x.classList.add("is-ok") })
    }
    const box = root.querySelector(".vg-opts")
    mix([d.a, ...d.d]).forEach(o => { const t = tail(o); const x = btn("vg-opt", esc(G(o).slice(0, p).join("")) + (t ? `<span class="vg-j">${esc(t)}</span>` : ""), el => {
      if (c.blocked()) return
      if (o !== d.a) { shake(el); c.fail(); shake(root.querySelector(".vg-coupler")); msg(root, false, join && t === join ? tr("Non : {0}, c’est l’attache. Elle part quand on décroche.", join) : tr("Presque ! Tout seul, ce mot a une vraie fin.")); return }
      solved(); sayAll([d.a, d.b]); msg(root, true, join && join !== tail(d.a) ? tr("Bravo ! L’attache {0} s’en va : tout seul, le mot s’écrit {1}.", join, d.a) : tr("Bravo !")); c.win()
    }, "ta"); x.dataset.w = o; box.appendChild(x) })
    if (c.done) solved(); else setTimeout(() => say(d.w), 350)
  }

  /* 6 · Range les mots (sort) */
  GAMES.sort = (root, d, c) => {
    const cards = c.done ? [] : mix(d.cards.map(([text, cat]) => ({ text, cat })))
    let k = 0, busy = false
    root.innerHTML = `<div class="vg-deck"><span class="vg-left"></span><div class="vg-sortcard"></div></div><p class="vg-why"></p><div class="vg-crates">${d.cats.map((cat, i) => `<button type="button" class="vg-crate is-c${i % 4}" data-c="${i}"><span>${esc(T(cat))}</span><span class="vg-in" lang="ta">${c.done ? d.cards.filter(x => x[1] === i).map(x => `<span>${esc(x[0])}</span>`).join("") : ""}</span></button>`).join("")}</div><p class="vg-msg" hidden></p>`
    const card = root.querySelector(".vg-sortcard")
    const show = () => { const x = cards[k]; root.querySelector(".vg-left").textContent = `${k + 1} / ${cards.length}`; card.className = "vg-sortcard"; card.innerHTML = `${pic(x.text) ? `<span class="vg-pic">${pic(x.text)}</span>` : ""}<b lang="ta">${esc(x.text)}</b>`; root.querySelector(".vg-why").textContent = ""; setTimeout(() => say(x.text), 200) }
    if (c.done) { root.querySelector(".vg-deck").hidden = true; return }
    root.querySelectorAll(".vg-crate").forEach(b => b.onclick = () => {
      if (busy || k >= cards.length || c.blocked()) return
      const x = cards[k], i = +b.dataset.c
      if (i !== x.cat) { shake(card); c.fail(); root.querySelector(".vg-why").textContent = `${x.text} ${tr("va dans")} « ${T(d.cats[x.cat])} ».`; return }
      busy = true; card.classList.add("is-fly-" + (i % 2)); b.classList.remove("is-hit"); void b.offsetWidth; b.classList.add("is-hit")
      b.querySelector(".vg-in").insertAdjacentHTML("beforeend", `<span>${esc(x.text)}</span>`)
      setTimeout(() => { busy = false; k++; if (k < cards.length) show(); else { root.querySelector(".vg-deck").hidden = true; msg(root, true, tr("Bravo, tout est rangé !")); c.win() } }, 480)
    })
    show()
  }

  /* text helpers for reading games */
  const sentences = t => (String(t).match(/[^.!?;]+[.!?;]?/g) || [t]).map(s => s.trim()).filter(Boolean)
  const stems = s => String(s).replace(/[.,!?;:“”"«»]/g, " ").split(/\s+/).filter(Boolean).map(w => G(w).slice(0, 3).join(""))
  const overlap = (a, b) => { const A = stems(a), B = new Set(stems(b)); return A.length ? A.filter(x => B.has(x)).length / A.length : 0 }
  const best = (s, list) => list.map((x, i) => [overlap(s, x), i]).sort((p, q) => q[0] - p[0])[0]
  const reading = (list) => `<div class="vg-reading" lang="ta">${list.map((s, i) => `<p data-i="${i}"><i>${i + 1}</i><span>${esc(s)}</span></p>`).join("")}</div>`
  const P = (root, i) => root.querySelector(`.vg-reading [data-i="${i}"]`)
  const light = (root, ids, cls) => { ids.forEach(i => P(root, i)?.classList.add(cls)); P(root, ids[0])?.scrollIntoView({ block: "nearest", behavior: "smooth" }) }
  const clearLight = root => root.querySelectorAll(".vg-reading p").forEach(p => p.className = "")

  /* 7 · Lis et comprends (comp) */
  GAMES.comp = (root, d, c) => {
    const S = sentences(d.text), quote = (String(d.why || "").match(/«\s*([^»]*[஀-௿][^»]*?)\s*»/) || [])[1], qi = quote ? S.findIndex(s => s.includes(quote.slice(0, 18))) : -1, proof = qi >= 0 ? qi : best(d.a, S)[1], zone = proof > 0 ? [proof - 1, proof] : [proof, Math.min(S.length - 1, proof + 1)]
    root.innerHTML = `<div class="vg-question"><span aria-hidden="true">❓</span><span>${esc(T(d.q))}</span></div>${reading(S)}<div class="vg-answers"></div><p class="vg-msg" hidden></p>`
    const box = root.querySelector(".vg-answers")
    const solved = () => { clearLight(root); light(root, [proof], "is-proof"); box.querySelectorAll(".vg-ans").forEach(x => { x.disabled = true; if (x.dataset.a === "1") x.classList.add("is-ok") }) }
    mix([d.a, ...d.d]).forEach((o, i) => { const x = btn("vg-ans", `<em>${"ABCD"[i]}</em><span lang="ta">${esc(o)}</span>`, el => {
      if (c.blocked()) return
      if (o !== d.a) { shake(el); el.classList.add("is-ko"); c.fail(); clearLight(root); light(root, [...new Set(zone)], "is-lit"); msg(root, false, zone[0] === zone[1] ? tr("Relis la phrase {0}, en jaune.", zone[0] + 1) : tr("Relis les phrases {0} et {1}, en jaune.", zone[0] + 1, zone[1] + 1)); return }
      solved(); msg(root, true, tr("Bravo ! La phrase {0}, en vert, le prouve.", proof + 1)); c.win()
    }); x.dataset.a = o === d.a ? "1" : "0"; box.appendChild(x) })
    if (c.done) solved()
  }

  /* 8 · La lettre manquante (letter) */
  GAMES.letter = (root, d, c) => {
    const parts = learning.units(d.w), t = parts[d.h], p = pic(d.w)
    root.innerHTML = `<div class="vg-row">${p ? `<span class="vg-pic">${p}</span>` : d.fr ? `<span class="vg-clue">${esc(T(d.fr))}</span>` : ""}${has(d.w) ? play("Écouter le mot") : ""}</div>
      <div class="vg-word" lang="ta">${parts.map((x, i) => i === d.h ? `<span class="vg-lt is-hole">?</span>` : `<span class="vg-lt">${esc(x)}</span>`).join("")}</div>
      <div class="vg-choices"></div><div class="vg-loupe" hidden></div><p class="vg-msg" hidden></p>`
    root.querySelector(".vg-play")?.addEventListener("click", () => say(d.w))
    const box = root.querySelector(".vg-choices")
    const solved = () => {
      const h = root.querySelector(".is-hole"); h.textContent = t; h.classList.add("is-ok")
      box.querySelectorAll(".vg-choice").forEach(x => { x.disabled = true; if (x.textContent === t) x.classList.add("is-ok") })
      const l = root.querySelector(".vg-loupe"); l.innerHTML = `🔍 <b class="is-yes" lang="ta">${esc(t)}</b> ${esc(tr("et non"))} ${d.d.map(x => `<b lang="ta">${esc(x)}</b>`).join(" ")}`; l.hidden = false
    }
    mix([t, ...d.d]).forEach(o => box.appendChild(btn("vg-choice", esc(o), el => {
      if (c.blocked()) return
      if (o !== t) { shake(el); c.fail(); msg(root, false, has(d.w) ? tr("Écoute encore le mot, puis réessaie.") : tr("Regarde bien les lettres qui se ressemblent.")); return }
      solved(); say(d.w); msg(root, true, tr("Bravo : {0}{1} !", d.w, d.fr ? ", " + d.fr : "")); c.win()
    }, "ta")))
    if (c.done) solved(); else setTimeout(() => say(d.w), 350)
  }

  /* 9 · L'escalier des lettres (series) */
  const SIGN_VOWEL = { "": "அ", "ா": "ஆ", "ி": "இ", "ீ": "ஈ", "ு": "உ", "ூ": "ஊ", "ெ": "எ", "ே": "ஏ", "ை": "ஐ", "ொ": "ஒ", "ோ": "ஓ", "ௌ": "ஔ" }
  GAMES.series = (root, d, c) => {
    const bases = d.seq.map(s => [...s][0]), family = bases.every(b => b === bases[0]) && d.seq.every(s => SIGN_VOWEL[[...s].slice(1).join("")] !== undefined)
    root.innerHTML = `<div class="vg-row">${play("Écouter la suite")}<span>${esc(tr("Écoute la suite"))}</span></div>
      <div class="vg-stairs" style="--n:${d.seq.length}">${d.seq.map((s, i) => `<div class="vg-step${i === d.a ? " is-cur" : ""}" style="margin-bottom:${i * 10}px"><b lang="ta">${i === d.a ? "?" : esc(s)}</b>${family ? `<small lang="ta">${SIGN_VOWEL[[...s].slice(1).join("")]}</small>` : ""}</div>`).join("")}</div>
      <div class="vg-choices"></div><p class="vg-msg" hidden></p>`
    const steps = [...root.querySelectorAll(".vg-step")]
    let timers = []
    const sing = all => { timers.forEach(clearTimeout); timers = []; d.seq.forEach((s, i) => { if (!all && i === d.a) return; timers.push(setTimeout(() => { steps.forEach(x => x.classList.remove("is-sing")); steps[i].classList.add("is-sing"); say(s) }, i * 700)) }); timers.push(setTimeout(() => steps.forEach(x => x.classList.remove("is-sing")), d.seq.length * 700)) }
    root.querySelector(".vg-play").onclick = () => sing(c.solved)
    const box = root.querySelector(".vg-choices"), t = d.seq[d.a]
    const solved = () => { const cur = root.querySelector(".vg-step.is-cur"); cur.querySelector("b").textContent = t; cur.classList.add("is-ok"); root.querySelector(".vg-stairs").classList.add("is-show"); box.querySelectorAll(".vg-choice").forEach(x => { x.disabled = true; if (x.textContent === t) x.classList.add("is-ok") }); c.solved = true }
    mix([t, ...d.d]).forEach(o => box.appendChild(btn("vg-choice", esc(o), el => {
      if (c.blocked()) return
      if (o !== t) { shake(el); c.fail(); msg(root, false, tr("Écoute bien la suite : chaque marche change un peu.")); return }
      solved(); sing(true); msg(root, true, family ? tr("Bravo ! Chaque marche prend la voyelle suivante : அ, ஆ, இ, ஈ, உ…") : tr("Bravo, la suite est complète !")); c.win()
    }, "ta")))
    if (c.done) solved(); else setTimeout(() => sing(false), 400)
  }

  /* 10 · La recette de la lettre (compose) */
  GAMES.compose = (root, d, c) => {
    const base = d.c.replace("்", ""), sign = d.a.replace(base, "")
    root.innerHTML = `<div class="vg-recipe"><div class="vg-ing"><b lang="ta">${esc(d.c)}</b><small>${esc(tr("consonne"))}</small></div><span class="vg-op">+</span><div class="vg-ing"><b lang="ta">${esc(d.v)}</b><small>${esc(tr("voyelle"))}</small></div><span class="vg-op">=</span><div class="vg-pot" lang="ta">?</div></div>
      <div class="vg-choices"></div><div class="vg-how"></div><p class="vg-msg" hidden></p>`
    const box = root.querySelector(".vg-choices")
    const solved = () => {
      const pot = root.querySelector(".vg-pot"); pot.textContent = d.a; pot.classList.add("is-ok")
      box.querySelectorAll(".vg-choice").forEach(x => { x.disabled = true; if (x.textContent === d.a) x.classList.add("is-ok") })
      const how = root.querySelector(".vg-how")
      how.innerHTML = `<div><b lang="ta">${esc(d.c)} → ${esc(base)}</b>${esc(tr("la consonne perd son point"))}</div><div><b lang="ta">${esc(d.v)} → ${sign ? "◌" + esc(sign) : "–"}</b>${esc(T(sign ? "la voyelle devient un signe" : "அ n’ajoute aucun signe"))}</div><div><b lang="ta">${esc(d.a)}</b>${esc(tr("on colle les deux"))}</div>`
      setTimeout(() => how.classList.add("is-show"), 30)
    }
    mix([d.a, ...d.d]).forEach(o => box.appendChild(btn("vg-choice", esc(o), el => {
      if (c.blocked()) return
      if (o !== d.a) { shake(el); c.fail(); msg(root, false, tr("Pas tout à fait. Écoute : {0} puis {1}.", d.c, d.v)); sayAll([d.c, d.v], 800); return }
      solved(); say(d.a); msg(root, true, tr("Bravo ! {0} + {1} = {2}", d.c, d.v, d.a)); c.win()
    }, "ta")))
    if (c.done) solved(); else setTimeout(() => sayAll([d.c, d.v], 800), 350)
  }

  /* 11 · Les lettres mélangées (scramble) */
  GAMES.scramble = (root, d, c) => {
    const p = pic(d.w)
    root.innerHTML = `<div class="vg-row">${p ? `<span class="vg-pic">${p}</span>` : d.fr ? `<span class="vg-clue">${esc(T(d.fr))}</span>` : ""}${has(d.w) ? play("Écouter le mot") : ""}</div><div class="vg-slots is-letters"></div><div class="vg-bank is-jar"></div><p class="vg-msg" hidden></p>`
    root.querySelector(".vg-play")?.addEventListener("click", () => say(d.w))
    slotBoard(root, learning.letters(learning.normalize(d.w)), [], { ctx: c, done: c.done, round: true, onDone: () => { say(d.w); msg(root, true, tr("Bravo : {0}{1} !", d.w, d.fr ? ", " + d.fr : "")); c.win() } })
    if (!c.done) setTimeout(() => say(d.w), 350)
  }

  /* 12 · Les mots mêlés (grid) */
  const FILL = ["க", "ப", "ல", "டு", "வி", "சு", "நி", "தோ", "பு", "ன்", "கா", "பா", "தெ", "ழ", "லை", "று", "சி", "வா", "டை", "மீ", "ரு", "கொ"]
  GAMES.grid = (root, d, c) => {
    const W = d.words, N = Math.max(4, Math.min(6, Math.max(...W.map(x => G(x.w).length)) + 1))
    let cells = [], place = [], found = c.done ? W.map((_, i) => i) : [], errs = 0, start = null, drag = false, sel = []
    for (let t = 0; t < 300; t++) {
      const used = new Map(); place = []; let ok = true
      for (const x of W) {
        const parts = G(x.w); let put = false
        for (let a = 0; a < 60 && !put; a++) {
          const h = Math.random() < .5, L = parts.length, r = Math.floor(Math.random() * (h ? N : N - L + 1)), cc = Math.floor(Math.random() * (h ? N - L + 1 : N))
          const path = parts.map((_, i) => h ? r * N + cc + i : (r + i) * N + cc)
          if (path.every((q, i) => !used.has(q) || used.get(q) === parts[i])) { path.forEach((q, i) => used.set(q, parts[i])); place.push(path); put = true }
        }
        if (!put) { ok = false; break }
      }
      if (!ok) continue
      const letters = new Set(W.flatMap(x => G(x.w))), pool = FILL.filter(x => !letters.has(x))
      cells = Array.from({ length: N * N }, (_, i) => used.get(i) || pool[Math.floor(Math.random() * pool.length)]); break
    }
    root.innerHTML = `<div class="vg-demo" aria-hidden="true"><div class="vg-demo-row"><b>க</b><b>ப</b><b>ம</b><b>ர</b><b>ம்</b><b>லி</b><span class="vg-demo-cap"></span><span class="vg-demo-hand">👆</span></div><span>${esc(tr("Glisse ton doigt sur le mot, → ou ↓"))}</span></div>
      <div class="vg-wlist" style="--n:${W.length}" lang="ta">${W.map((x, i) => `<button type="button" class="vg-wi${found.includes(i) ? " is-found" : ""}" data-i="${i}"><span class="vg-wpc">${pic(x.w) || esc(T(x.fr || ""))}</span><b>${esc(x.w)}</b></button>`).join("")}</div>
      <div class="vg-grid" style="--n:${N}" lang="ta">${cells.map((t, i) => `<div class="vg-cell" data-i="${i}">${esc(t)}</div>`).join("")}</div><p class="vg-msg" hidden></p>`
    root.querySelectorAll(".vg-wi").forEach(b => b.onclick = () => say(W[+b.dataset.i].w))
    const grid = root.querySelector(".vg-grid"), C = i => grid.children[i]
    const line = (a, b) => { const ra = Math.floor(a / N), ca = a % N, rb = Math.floor(b / N), cb = b % N; if (ra === rb) { const s = Math.sign(cb - ca) || 1; return Array.from({ length: Math.abs(cb - ca) + 1 }, (_, k) => a + k * s) } if (ca === cb) { const s = Math.sign(rb - ra); return Array.from({ length: Math.abs(rb - ra) + 1 }, (_, k) => a + k * s * N) } return null }
    const paint = s => { [...grid.querySelectorAll(".vg-cell")].forEach(x => x.classList.remove("is-sel")); (s || []).forEach(i => C(i).classList.add("is-sel")); sel = s || [] }
    const cellAt = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.classList.contains("vg-cell") && grid.contains(el) ? +el.dataset.i : null }
    const cap = (path, k) => { const g = grid.getBoundingClientRect(), a = C(path[0]).getBoundingClientRect(), z = C(path[path.length - 1]).getBoundingClientRect(); const s = document.createElement("span"); s.className = "vg-cap is-c" + (k % 3); Object.assign(s.style, { left: (Math.min(a.left, z.left) - g.left - 2) + "px", top: (Math.min(a.top, z.top) - g.top - 2) + "px", width: (Math.max(a.right, z.right) - Math.min(a.left, z.left) + 4) + "px", height: (Math.max(a.bottom, z.bottom) - Math.min(a.top, z.top) + 4) + "px" }); grid.appendChild(s) }
    if (c.done) { requestAnimationFrame(() => place.forEach((p, k) => cap(p, k))); return }
    const judge = s => {
      if (!s || s.length < 2) return
      const f = s.join(), k = place.findIndex((p, i) => !found.includes(i) && (p.join() === f || [...p].reverse().join() === f))
      if (k < 0) { if (c.blocked()) return paint([]); grid.classList.remove("is-bad"); void grid.offsetWidth; grid.classList.add("is-bad"); errs++; c.fail(); setTimeout(() => { grid.classList.remove("is-bad"); paint([]); if (errs >= 2) { const m = place.findIndex((_, i) => !found.includes(i)); C(place[m][0]).classList.add("is-glow") } }, 450); return }
      found.push(k); errs = 0; paint([]); grid.querySelectorAll(".is-glow").forEach(x => x.classList.remove("is-glow")); cap(place[k], k); root.querySelectorAll(".vg-wi")[k].classList.add("is-found"); say(W[k].w)
      if (found.length === W.length) { msg(root, true, W.length > 1 ? tr("Bravo, tu as trouvé les {0} mots !", W.length) : tr("Bravo, tu as trouvé le mot !")); c.win() }
    }
    grid.addEventListener("pointerdown", e => { const i = cellAt(e); if (i == null) return; e.preventDefault(); if (start != null && start !== i) { const s = line(start, i); start = null; if (s) { paint(s); judge(s) } else paint([]); return } start = i; drag = true; paint([i]) })
    grid.addEventListener("pointermove", e => { if (!drag || start == null) return; const i = cellAt(e); if (i == null) return; const s = line(start, i); if (s) paint(s) })
    const up = () => { if (!drag) return; drag = false; if (sel.length > 1) { start = null; judge(sel) } }
    grid.addEventListener("pointerup", up); grid.addEventListener("pointercancel", up); grid.addEventListener("pointerleave", up)
  }

  /* 13 · Trouve la paire (analogy) */
  const WORDS = { "அண்ணன்": ["🧑", "grand frère"], "அக்கா": ["👩", "grande sœur"], "தம்பி": ["👦", "petit frère"], "தங்கை": ["👧", "petite sœur"], "அப்பா": ["👨", "papa"], "அம்மா": ["👩", "maman"], "தாத்தா": ["👴", "grand-père"], "பாட்டி": ["👵", "grand-mère"], "மீன்": ["🐟", "poisson"], "நீந்தும்": ["🌊", "nage"], "குரங்கு": ["🐒", "singe"], "தாவும்": ["🤸", "saute"], "பறக்கும்": ["🪽", "vole"], "ஊரும்": ["🐍", "rampe"] }
  const face = w => pic(w) ? `<span class="vg-pairpic">${pic(w)}</span>` : WORDS[w] ? `<span class="vg-emoji">${WORDS[w][0]}</span>` : ""
  const meaning = w => WORDS[w] ? T(WORDS[w][1]) : ""
  GAMES.analogy = (root, d, c) => {
    const arrow = '<svg viewBox="0 0 44 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h36M31 3l8 7-8 7"/></svg>'
    const card = (w, show, extra = "") => `<button type="button" class="vg-who${extra}" data-w="${esc(w)}">${face(w)}<b lang="ta">${esc(w)}</b><small>${show ? esc(meaning(w)) : ""}</small></button>`
    root.innerHTML = `<div class="vg-pair">${card(d.a1)}<div class="vg-link">${arrow}<em></em></div>${card(d.b1)}</div><p class="vg-same">${esc(tr("pareil pour :"))}</p><div class="vg-pair is-2">${card(d.a2)}<div class="vg-link">${arrow}<em></em></div><div class="vg-who is-hole">?</div></div>
      <div class="vg-choices is-wide"></div>${d.link ? `<button class="vg-hint" type="button">💡 ${esc(tr("Quel est le lien ?"))}</button>` : ""}<p class="vg-msg" hidden></p>`
    const bind = () => root.querySelectorAll("button.vg-who").forEach(b => b.onclick = () => say(b.dataset.w))
    bind()
    const reveal = all => { const ps = root.querySelectorAll(".vg-pair"); ps[0].querySelectorAll(".vg-who small").forEach((s, i) => s.textContent = meaning([d.a1, d.b1][i])); if (d.link) ps[0].querySelector("em").textContent = T(d.link); if (all) { ps[1].querySelector(".vg-who small").textContent = meaning(d.a2); if (d.link) ps[1].querySelector("em").textContent = T(d.link) } }
    const box = root.querySelector(".vg-choices")
    const solved = () => { const h = root.querySelector(".vg-who.is-hole"); h.outerHTML = card(d.a, true, " is-hole is-ok"); reveal(true); bind(); root.querySelector(".vg-hint")?.remove(); box.querySelectorAll(".vg-choice").forEach(x => { x.disabled = true; if (x.dataset.w === d.a) x.classList.add("is-ok") }) }
    mix([d.a, ...d.d]).forEach(o => { const x = btn("vg-choice", `${WORDS[o] && !pic(o) ? `<span class="vg-emoji-s">${WORDS[o][0]}</span> ` : ""}${esc(o)}`, el => {
      if (c.blocked()) return
      say(o)
      if (o !== d.a) { shake(el); c.fail(); reveal(false); msg(root, false, meaning(o) ? tr("{0} veut dire « {1} ». Regarde le lien de la première paire.", o, meaning(o)) : tr("Regarde le lien de la première paire.")); return }
      solved(); msg(root, true, tr("Bravo ! {0} → {1}, comme {2} → {3}{4}.", d.a1, d.b1, d.a2, d.a, d.link ? " : " + T(d.link) : "")); c.win()
    }, "ta"); x.dataset.w = o; box.appendChild(x) })
    root.querySelector(".vg-hint")?.addEventListener("click", () => reveal(false))
    if (c.done) solved()
  }

  /* 14 · Le meilleur résumé (summary) */
  GAMES.summary = (root, d, c) => {
    const S = sentences(d.text)
    const info = o => { const os = sentences(o), scores = os.map(s => best(s, S)), lit = [...new Set(scores.filter(x => x[0] > .25).map(x => x[1]))].sort((a, b) => a - b); const copied = scores.every(x => x[0] >= .6); return { kind: o === d.a ? "ok" : d.kinds?.[d.d.indexOf(o)] || (copied ? "det" : "wrong"), lit: lit.length ? lit : [scores[0][1]] } }
    const TAG = { ok: tr("✅ l’essentiel"), det: tr("🔍 que des détails"), wrong: tr("❌ pas comme dans le texte") }
    const opts = mix([d.a, ...d.d]).map(o => ({ o, ...info(o) }))
    const key = opts.find(x => x.kind === "ok").lit
    root.innerHTML = `${reading(S)}<button class="vg-hint" type="button">💡 ${esc(tr("Montre l’essentiel"))}</button><div class="vg-answers"></div><div class="vg-legend" hidden><span class="is-l1">${esc(tr("l’essentiel"))}</span><span class="is-l2">${esc(tr("des détails"))}</span><span class="is-l3">${esc(tr("pas comme dans le texte"))}</span></div><p class="vg-msg" hidden></p>`
    const box = root.querySelector(".vg-answers")
    const tag = (b, x) => { if (b.querySelector(".vg-tag")) return; b.classList.add("is-" + x.kind); b.insertAdjacentHTML("beforeend", `<span class="vg-tag">${esc(T(TAG[x.kind]))}</span>`) }
    const buttons = opts.map((x, i) => { const b = btn("vg-ans", `<em>${"ABCD"[i]}</em><span lang="ta">${esc(x.o)}</span>`, el => {
      if (c.blocked()) return
      clearLight(root)
      if (x.kind !== "ok") { shake(el); tag(el, x); c.fail(); light(root, x.lit, x.kind === "det" ? "is-det" : "is-wrong"); msg(root, false, x.kind === "det" ? tr("Ce résumé ne garde que des détails, regarde les phrases en bleu : il oublie l’idée principale.") : tr("Ce résumé dit autre chose que le texte : relis les phrases en rouge.")); return }
      solved(); msg(root, true, tr("Bravo ! Ce résumé garde l’idée principale (en vert).")); c.win()
    }); box.appendChild(b); return b })
    const solved = () => { clearLight(root); buttons.forEach((b, i) => { tag(b, opts[i]); b.disabled = true }); opts.filter(x => x.kind !== "ok").forEach(x => x.lit.forEach(i => P(root, i)?.classList.add(x.kind === "det" ? "is-det" : "is-wrong"))); light(root, key, "is-proof"); root.querySelector(".vg-legend").hidden = false; root.querySelector(".vg-hint")?.remove() }
    root.querySelector(".vg-hint").onclick = () => { clearLight(root); light(root, key, "is-lit") }
    if (c.done) solved()
  }

  /* 15 · Traduis le petit texte (para) */
  GAMES.para = (root, d, c) => {
    if (lang() !== "fr") d = { ...d, a: T(d.a), d: d.d.map(x => T(x)) }
    const split = t => (String(t).match(/[^.!?]+[.!?]/g) || [t]).map(s => s.trim())
    const all = [d.a, ...d.d].map(split), TA = split(d.ta)
    const S = all[0].map((s, i) => {
      const vs = [...new Set(all.map(x => x[i]).filter(Boolean))]; if (vs.length < 2) return { text: s }
      const W = vs.map(v => v.replace(/[.!?]$/, "").split(" ")); let p = 0; while (W.every(w => w[p] !== undefined && w[p] === W[0][p])) p++
      let q = 0; while (W.every(w => w.length - 1 - q >= p && w[w.length - 1 - q] === W[0][W[0].length - 1 - q])) q++
      const mid = w => w.slice(p, w.length - q).join(" ")
      return { i, pre: W[0].slice(0, p).join(" "), suf: W[0].slice(W[0].length - q).join(" "), end: s.slice(-1), right: mid(W[0]), choices: [...new Set(W.map(mid))] }
    })
    const gaps = S.filter(s => s.choices); let g = c.done ? gaps.length : 0
    root.innerHTML = `${reading(TA)}<div class="vg-frtext">${S.map((s, i) => `<p><i>${i + 1}</i><span>${s.choices ? `${esc(T(s.pre))} <span class="vg-gap" data-g="${gaps.indexOf(s)}">${c.done ? esc(T(s.right)) : "?"}</span>${s.suf ? " " + esc(T(s.suf)) : ""}${esc(s.end)}` : esc(T(s.text))}</span></p>`).join("")}</div><div class="vg-choices is-wide"></div><p class="vg-msg" hidden></p>`
    const focus = (s, cls) => { clearLight(root); if (TA.length === S.length) light(root, [s.i], cls) }
    const box = root.querySelector(".vg-choices")
    const step = () => { const s = gaps[g]; root.querySelectorAll(".vg-gap").forEach((x, j) => x.classList.toggle("is-cur", j === g)); focus(s, "is-lit"); box.innerHTML = ""
      mix(s.choices).forEach(o => box.appendChild(btn("vg-choice is-text", esc(T(o)), el => {
        if (c.blocked()) return
        if (o !== s.right) { shake(el); el.classList.add("is-ko"); c.fail(); msg(root, false, TA.length === S.length ? tr("Regarde bien la phrase {0} en tamoul.", s.i + 1) : tr("Relis le texte tamoul.")); return }
        const x = root.querySelector(`.vg-gap[data-g="${g}"]`); x.textContent = T(o); x.className = "vg-gap is-ok"; focus(s, "is-proof"); root.querySelector(".vg-msg").hidden = true; g++; box.innerHTML = ""
        if (g < gaps.length) setTimeout(step, 1100); else { msg(root, true, tr("Bravo, tout le texte est traduit !")); c.win() }
      }))) }
    if (c.done) root.querySelectorAll(".vg-gap").forEach(x => x.classList.add("is-ok"))
    else if (gaps.length) step()
    else { msg(root, true, tr("Bravo !")); c.win() }
  }


  /* ---------- Lesson games (lots 6 to 8, validated 12 Nov 2026) ---------- */
  // 1 to 30, so Meera can count every star of the « Chiffres » lessons (it stopped at 10).
  const NUMS = ["ஒன்று", "இரண்டு", "மூன்று", "நான்கு", "ஐந்து", "ஆறு", "ஏழு", "எட்டு", "ஒன்பது", "பத்து",
    "பதினொன்று", "பன்னிரண்டு", "பதின்மூன்று", "பதினான்கு", "பதினைந்து", "பதினாறு", "பதினேழு", "பதினெட்டு", "பத்தொன்பது", "இருபது",
    "இருபத்தொன்று", "இருபத்திரண்டு", "இருபத்துமூன்று", "இருபத்துநான்கு", "இருபத்தைந்து", "இருபத்தாறு", "இருபத்தேழு", "இருபத்தெட்டு", "இருபத்தொன்பது", "முப்பது"]
  const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
  const goal = t => `<div class="vg-goal"><span>${esc(tr("Le signe :"))}</span><b lang="ta">${esc(t)}</b>${has(t) ? play("Écouter le signe") : ""}</div>`

  /* Tape-taupe (replaces the sign path) */
  GAMES.moles = (root, d, c) => {
    const MOLE = gameArt("mole")
    const GOALN = 6; let hits = c.done ? GOALN : 0, timer = null
    root.innerHTML = `${goal(d.target)}<div class="vg-score"></div><div class="vg-field" lang="ta">${Array.from({ length: 6 }, () => `<div class="vg-hole"><span class="vg-pit"></span><div class="vg-clip"><button type="button" class="vg-mole"><span class="vg-stars" aria-hidden="true">${gameArt("sparkles")}</span><span class="vg-plac"></span>${MOLE}</button></div><span class="vg-front"></span></div>`).join("")}</div>${c.done ? "" : `<button class="vg-start" type="button">▶ ${esc(tr("C’est parti !"))}</button>`}<p class="vg-msg" hidden></p>`
    root.querySelector(".vg-play")?.addEventListener("click", () => say(d.target))
    const moles = [...root.querySelectorAll(".vg-mole")]
    const score = () => root.querySelector(".vg-score").innerHTML = Array.from({ length: GOALN }, (_, i) => `<i class="${i < hits ? "is-ok" : ""}"></i>`).join("")
    score(); if (c.done) return
    const down = m => { m.classList.remove("is-up", "is-bonk", "is-tongue"); delete m.dataset.hit }
    const pop = () => { if (!root.isConnected) return clearInterval(timer); const idle = moles.filter(m => !m.classList.contains("is-up")); if (!idle.length) return; const m = idle[Math.floor(Math.random() * idle.length)], s = Math.random() < .45 ? d.target : d.traps[Math.floor(Math.random() * d.traps.length)]; m.dataset.s = s; m.querySelector(".vg-plac").textContent = s; m.classList.add("is-up"); setTimeout(() => { if (!m.dataset.hit) down(m) }, 2200) }
    moles.forEach(m => m.onclick = () => {
      if (!m.classList.contains("is-up") || m.dataset.hit || c.blocked()) return
      const s = m.dataset.s; say(s)
      if (s !== d.target) { m.classList.add("is-tongue"); c.fail(); msg(root, false, tr("Ça, c’est {0} ! Tape seulement {1}.", s, d.target)); setTimeout(() => m.classList.remove("is-tongue"), 700); return }
      m.dataset.hit = "1"; m.classList.add("is-bonk"); hits++; score(); root.querySelector(".vg-msg").hidden = true; setTimeout(() => down(m), 700)
      if (hits >= GOALN) { clearInterval(timer); setTimeout(() => moles.forEach(down), 400); msg(root, true, tr("Bravo, tu as attrapé {0} taupes {1} !", GOALN, d.target)); c.win() }
    })
    root.querySelector(".vg-start").onclick = e => { e.currentTarget.remove(); pop(); timer = setInterval(pop, 900) }
  }

  /* La fusée vers la lune (replaces the sign path) */
  GAMES.rocket = (root, d, c) => {
    const STEPS = 5; let k = c.done ? STEPS : 0, busy = false
    root.innerHTML = `${goal(d.target)}<div class="vg-sky"><span class="vg-moon" aria-hidden="true">${gameArt("moon")}</span>${Array.from({ length: 12 }, (_, i) => `<span class="vg-star" style="left:${(i * 37) % 95}%;top:${(i * 23) % 78}%" aria-hidden="true">${gameArt("star")}</span>`).join("")}${Array.from({ length: STEPS }, (_, i) => `<div class="vg-floor" style="bottom:${8 + (i + 1) * 70 / STEPS}%"><span>${i + 1}</span></div>`).join("")}<span class="vg-rocket${c.done ? " is-land" : ""}" aria-hidden="true">${gameArt("rocket")}</span></div><div class="vg-ports" lang="ta"></div><p class="vg-msg" hidden></p>`
    root.querySelector(".vg-play")?.addEventListener("click", () => say(d.target))
    const rk = root.querySelector(".vg-rocket"), place = () => rk.style.bottom = `calc(${k * 70 / STEPS}% + 8px)`
    place(); if (c.done) return
    const step = () => { busy = false; const box = root.querySelector(".vg-ports"); box.innerHTML = ""; mix([d.target, ...mix(d.traps).slice(0, 2)]).forEach(o => box.appendChild(btn("vg-port", esc(o), b => {
      if (busy || c.blocked()) return; say(o)
      if (o !== d.target) { shake(b); rk.classList.remove("is-shake"); void rk.offsetWidth; rk.classList.add("is-shake"); c.fail(); msg(root, false, tr("Ça, c’est {0}. Cherche {1} !", o, d.target)); return }
      busy = true; b.classList.add("is-ok"); root.querySelector(".vg-msg").hidden = true; k++; place()
      setTimeout(() => { if (k < STEPS) return step(); box.innerHTML = ""; rk.classList.add("is-land"); msg(root, true, tr("Bravo, la fusée est sur la lune !")); c.win() }, 750)
    }, "ta"))) }
    step()
  }

  /* Trouve son image */
  GAMES.picture = (root, d, c) => {
    root.innerHTML = `<div class="vg-row"><span class="vg-parcel" lang="ta">${esc(d.w)}</span>${has(d.w) ? play("Écouter le mot") : ""}</div><div class="vg-pics"></div><p class="vg-msg" hidden></p>`
    root.querySelector(".vg-play")?.addEventListener("click", () => say(d.w))
    const box = root.querySelector(".vg-pics")
    d.options.forEach(w => { const b = btn("vg-pc", `${pic(w)}<small lang="ta">${c.done && w === d.w ? esc(w) : ""}</small>`, el => {
      if (c.blocked()) return; el.querySelector("small").textContent = w; say(w)
      if (w !== d.w) { shake(el); el.classList.add("is-ko"); c.fail(); msg(root, false, tr("Ça, c’est {0}{1}. Écoute encore : {2}.", w, d.labels?.[w] ? ", " + T(d.labels[w]) : "", d.w)); setTimeout(() => say(d.w), 1100); return }
      el.classList.add("is-ok"); msg(root, true, tr("Bravo : {0}{1} !", d.w, d.labels?.[d.w] ? ", " + T(d.labels[d.w]) : "")); c.win()
    }); if (c.done && w === d.w) b.classList.add("is-ok"); box.appendChild(b) })
    if (!c.done) setTimeout(() => say(d.w), 300)
  }

  /* La première lettre (word hidden, balloons with their own sound) */
  GAMES.first = (root, d, c) => {
    const g = G(d.w)
    root.innerHTML = `<div class="vg-row"><span class="vg-pic">${pic(d.w) || esc(T(d.fr || ""))}</span>${has(d.w) ? play("Écouter le mot") : ""}</div><div class="vg-word" lang="ta">${g.map((x, i) => `<span class="vg-lt ${c.done ? "" : i ? "is-show" : "is-hole"}">${c.done || i ? esc(x) : "?"}</span>`).join("")}</div><div class="vg-balloons"></div><p class="vg-msg" hidden></p>`
    root.querySelector(".vg-play")?.addEventListener("click", () => say(d.w))
    if (c.done) return
    const box = root.querySelector(".vg-balloons")
    d.options.forEach((o, i) => { const wrap = document.createElement("div"); wrap.className = "vg-bal is-b" + (i % 3); wrap.innerHTML = `<button type="button" class="vg-b" lang="ta">${esc(o)}</button>${has(o) ? `<button type="button" class="vg-ear" aria-label="${esc(tr("Écouter"))} ${esc(o)}">${typeof speakerIcon === "string" ? speakerIcon : "🔊"}<span>${esc(tr("écouter"))}</span></button>` : ""}`
      wrap.querySelector(".vg-ear")?.addEventListener("click", () => say(o))
      wrap.querySelector(".vg-b").onclick = () => {
        if (c.blocked()) return; say(o)
        if (o !== g[0]) { shake(wrap); c.fail(); msg(root, false, tr("{0}… Écoute bien le début du mot.", o)); setTimeout(() => say(d.w), 900); return }
        [...box.children].forEach(x => { if (x !== wrap) x.classList.add("is-gone") })
        const t = root.querySelectorAll(".vg-lt"); t[0].textContent = g[0]; t[0].className = "vg-lt is-hole is-ok"
        for (let j = 1; j < t.length; j++) setTimeout(() => t[j].className = "vg-lt is-show", 300 + j * 250)
        setTimeout(() => say(d.w), 400 + t.length * 250); msg(root, true, tr("Bravo : {0} commence par {1} !", d.w, g[0])); c.win()
      }
      box.appendChild(wrap) })
    setTimeout(() => say(d.w), 300)
  }

  /* Le détective des mots / Lis et mène l'enquête (one or several words) */
  GAMES.detective = (root, d, c) => {
    const S = sentences(d.text), A = learning.normalize(d.answer).split(" "), key = S.findIndex(s => A.every(a => learning.normalize(s).split(" ").includes(a)))
    let got = c.done ? A.length : 0, errs = 0
    root.innerHTML = `<div class="vg-question"><span aria-hidden="true">${gameArt("search")}</span><span>${esc(T(d.q))}</span></div><p class="vg-tip">${esc(A.length > 1 ? tr("👆 La réponse a {0} mots : touche-les dans le texte.", A.length) : tr("👆 Touche le bon mot dans le texte."))}</p>${A.length > 1 ? `<div class="vg-ans2" lang="ta">${A.map(a => `<span class="${c.done ? "is-ok" : ""}">${c.done ? esc(a) : ""}</span>`).join("")}</div>` : ""}<div class="vg-case${c.done ? " is-solved" : ""}" lang="ta">${S.map((s, i) => `<span class="vg-sent" data-i="${i}">${s.replace(/[.!?;]$/, "").split(/\s+/).map(w => `<button type="button" class="vg-wd${c.done && A.includes(learning.normalize(w)) && i === key ? " is-ok" : ""}">${esc(w)}</button>`).join(" ")}${esc((s.match(/[.!?;]$/) || [""])[0])}</span> `).join("")}</div><p class="vg-msg" hidden></p>`
    if (c.done) return
    root.querySelectorAll(".vg-wd").forEach(b => b.onclick = () => {
      if (c.blocked() || b.classList.contains("is-ok")) return
      const w = learning.normalize(b.textContent); say(w)
      if (w !== A[got]) { b.classList.remove("is-no"); void b.offsetWidth; b.classList.add("is-no"); setTimeout(() => b.classList.remove("is-no"), 700); errs++; c.fail()
        msg(root, false, errs >= 2 && key >= 0 ? tr("Relis la phrase en jaune.") : A.includes(w) ? tr("Bon mot, mais commence par le premier mot de la réponse.") : tr("Pas ce mot. Relis la question."))
        if (errs >= 2 && key >= 0) root.querySelector(`.vg-sent[data-i="${key}"]`)?.classList.add("is-lit"); return }
      b.classList.add("is-ok"); const slot = root.querySelectorAll(".vg-ans2 span")[got]; if (slot) { slot.textContent = w; slot.className = "is-ok" }
      got++; root.querySelector(".vg-msg").hidden = true
      if (got === A.length) { root.querySelector(".vg-case").classList.add("is-solved"); root.querySelectorAll(".is-lit").forEach(x => x.classList.remove("is-lit")); msg(root, true, tr("Bravo, détective !")); c.win() }
    })
  }

  /* La fleur des couleurs: petals carry the Tamil colour word, pots have no name */
  GAMES.flower = (root, d, c) => {
    let sel = null, left = d.petals.length
    root.innerHTML = `<div class="vg-pots"></div><p class="vg-ptext">${esc(T(c.done ? "Bravo, ta fleur est toute colorée !" : "Choisis un pot de peinture."))}</p><div class="vg-flower" lang="ta"><span class="vg-heart" aria-hidden="true">${gameArt("smile")}</span></div><p class="vg-msg" hidden></p>`
    const pots = root.querySelector(".vg-pots"), fl = root.querySelector(".vg-flower")
    d.colors.forEach((col, i) => { const b = btn("vg-pot2", "", el => { sel = i; pots.querySelectorAll(".vg-pot2").forEach(x => x.classList.toggle("is-sel", x === el)); root.querySelector(".vg-ptext").textContent = tr("Maintenant, touche un pétale.") }); b.style.background = col.hex; b.setAttribute("aria-label", tr("Pot de peinture") + " " + (i + 1)); pots.appendChild(b) })
    d.petals.forEach((ci, n) => { const a = (n * 360 / d.petals.length - 90) * Math.PI / 180; const p = btn("vg-petal" + (c.done ? " is-done" : ""), esc(d.colors[ci].ta), el => {
      if (c.blocked() || el.classList.contains("is-done")) return; say(d.colors[ci].ta)
      if (sel === null) { root.querySelector(".vg-ptext").textContent = tr("D’abord, choisis un pot de peinture."); return }
      if (sel !== ci) { shake(el); c.fail(); msg(root, false, tr("{0}, c’est {1}. Prends l’autre pot !", d.colors[ci].ta, T(d.colors[ci].fr))); return }
      el.classList.add("is-done"); el.style.background = d.colors[ci].hex; left--; root.querySelector(".vg-msg").hidden = true
      if (!left) { msg(root, true, tr("Bravo, ta fleur est toute colorée !")); c.win() }
    }); p.style.left = (32 + 32 * Math.cos(a)) + "%"; p.style.top = (32 + 32 * Math.sin(a)) + "%"; if (c.done) p.style.background = d.colors[ci].hex; fl.appendChild(p) })
  }

  /* La phrase déchirée (half sentences) */
  GAMES.torn = (root, d, c) => {
    let k = c.done ? d.pairs.length - 1 : 0, busy = false
    const zig = side => { const pts = []; for (let i = 0; i <= 7; i++) pts.push([i % 2, (i / 7 * 100).toFixed(1)]); return side === "l" ? `polygon(0 0,${pts.map(([o, y]) => `${o ? "calc(100% - 9px)" : "100%"} ${y}%`).join(",")},0 100%)` : `polygon(${pts.map(([o, y]) => `${o ? "0" : "9px"} ${y}%`).join(",")},100% 100%,100% 0)` }
    root.innerHTML = `<div class="vg-dots"></div><div class="vg-desk"><div class="vg-joined" lang="ta"></div></div><div class="vg-strips" lang="ta"></div><p class="vg-msg" hidden></p>`
    const show = () => {
      busy = false; const [a, b] = d.pairs[k]; dots(root.querySelector(".vg-dots"), d.pairs.length, k, c.done)
      const j = root.querySelector(".vg-joined"); j.className = "vg-joined" + (c.done ? " is-done" : "")
      j.innerHTML = `<span class="vg-paper is-l" style="clip-path:${zig("l")}">${esc(a)}</span>${c.done ? `<span class="vg-paper is-r" style="clip-path:${zig("r")}">${esc(b)}</span>` : `<span class="vg-paper is-hole">?</span>`}`
      const box = root.querySelector(".vg-strips"); box.innerHTML = ""; if (c.done) return
      const others = mix(d.pairs.filter((_, i) => i !== k).map(p => p[1])).slice(0, 2)
      mix([b, ...others]).forEach(o => box.appendChild(btn("vg-strip", `<span class="vg-paper is-r" style="clip-path:${zig("r")}">${esc(o)}</span>`, el => {
        if (busy || c.blocked()) return
        if (o !== b) { el.classList.remove("is-no"); void el.offsetWidth; el.classList.add("is-no"); setTimeout(() => el.classList.remove("is-no"), 650); c.fail(); msg(root, false, tr("« {0} {1} » : ça ne va pas ensemble. Essaie un autre morceau.", a, o)); return }
        busy = true; el.remove(); j.querySelector(".is-hole").outerHTML = `<span class="vg-paper is-r" style="clip-path:${zig("r")}">${esc(b)}</span>`; j.classList.add("is-done"); say(learning.normalize(a + " " + b))
        msg(root, true, tr("Bravo, la phrase est recollée !")); dots(root.querySelector(".vg-dots"), d.pairs.length, k, true)
        if (k < d.pairs.length - 1) setTimeout(() => { k++; root.querySelector(".vg-msg").hidden = true; show() }, 1200); else c.win()
      })))
    }
    show()
  }

  /* Le bon mot au bon moment: a scene with the app drawings and Thimoli */
  const SCENES = { "வணக்கம்": [tr("🏫 À l’école, le matin"), "ஆசிரியர்", tr("la maîtresse"), tr("Thimoli arrive à l’école et voit la maîtresse."), "வணக்கம்!", "பள்ளி"], "நன்றி": [tr("🏠 À la maison"), "அம்மா", "maman", tr("Maman offre un cadeau à Thimoli."), "😊", "வீடு"], "போய் வருகிறேன்": [tr("🚪 Devant la porte"), "அப்பா", "papa", tr("Thimoli part à l’école et quitte papa."), "சரி!", "கதவு"] }
  GAMES.scene = (root, d, c) => {
    const s = SCENES[d.target] || ["", "அம்மா", "", "", ""], i = Object.keys(SCENES).indexOf(d.target)
    root.innerHTML = `<div class="vg-scene is-s${Math.max(0, i)}"><span class="vg-place">${pic(s[5])}${esc(T(s[0]).replace(/^(?:🏫|🏠|🚪)\s*/u, ""))}</span><div class="vg-actor"><span class="vg-say is-small${c.done ? " is-on" : ""}" lang="ta">${s[4] === "😊" ? gameArt("smile") : esc(s[4])}</span><span class="vg-fig">${pic(s[1])}</span><span class="vg-tag2">${esc(T(s[2]))}</span></div><div class="vg-actor"><span class="vg-say ${c.done ? "is-ok" : "is-wait"}" lang="ta">${c.done ? esc(d.target) : "…"}</span><span class="vg-fig">${typeof mascot === "function" ? mascot("welcome", "", "") : ""}</span><span class="vg-tag2">Thimoli</span></div></div><p class="vg-ctx">${esc(T(s[3]))}</p><div class="vg-bubbles" lang="ta"></div><p class="vg-msg" hidden></p>`
    if (c.done) return
    const box = root.querySelector(".vg-bubbles")
    d.options.forEach(o => box.appendChild(btn("vg-bopt", esc(o), el => {
      if (c.blocked()) return; say(o)
      if (o !== d.target) { el.classList.remove("is-no"); void el.offsetWidth; el.classList.add("is-no"); setTimeout(() => el.classList.remove("is-no"), 650); c.fail(); msg(root, false, tr("{0} veut dire « {1} ». Ça ne va pas ici : regarde bien la scène.", o, T(d.labels?.[o] || ""))); return }
      el.classList.add("is-ok"); const b = root.querySelector(".vg-say.is-wait"); b.className = "vg-say is-ok"; b.textContent = d.target; setTimeout(() => root.querySelector(".vg-say.is-small").classList.add("is-on"), 500)
      msg(root, true, tr("Bravo : {0}, « {1} » !", d.target, T(d.labels?.[d.target] || ""))); c.win()
    })))
  }

  /* Le calendrier (Et après aujourd'hui ?) */
  GAMES.calendar = (root, d, c) => {
    // Tomorrow: today's page, then the "?" page. Yesterday: the "?" page comes first.
    const today = ["இன்று", "aujourd’hui", pic("சூரியன்")], ask = [d.target, d.before ? "hier" : "demain", pic(d.before ? "நேற்று" : "காலை")]
    const pages = d.before ? [ask, today] : [today, ask], known = d.before ? 1 : 0, asked = 1 - known
    root.innerHTML = `<div class="vg-cal">${pages.map((p, i) => `<div class="vg-page${i === known ? " is-now" : c.done ? " is-ok" : " is-q"}"><div class="vg-top">${esc(T(p[1]))}</div><div class="vg-day">${p[2]}</div><b lang="ta">${i === known || c.done ? esc(p[0]) : "?"}</b></div>`).join("")}</div><p class="vg-arrow">${esc(tr(d.before ? "hier → aujourd’hui" : "aujourd’hui → demain"))}</p><div class="vg-choices" lang="ta"></div><p class="vg-msg" hidden></p>`
    if (c.done) return
    const box = root.querySelector(".vg-choices")
    d.options.forEach(o => box.appendChild(btn("vg-choice", esc(o), el => {
      if (c.blocked()) return; say(o)
      if (o !== d.target) { shake(el); el.classList.add("is-ko"); c.fail(); msg(root, false, tr("{0}, c’est « {1} ». Regarde la page avec le « ? ».", o, T(d.labels?.[o] || ""))); return }
      el.classList.add("is-ok"); const p = root.querySelectorAll(".vg-page")[asked]; p.className = "vg-page is-ok"; p.querySelector("b").textContent = o; msg(root, true, tr("Bravo : {0} = {1} !", o, tr(d.before ? "hier" : "demain"))); c.win()
    }, "ta")))
    say("இன்று")
  }

  /* Je compte les étoiles: sound only, nothing written */
  GAMES.stars = (root, d, c) => {
    let lit = 0
    root.innerHTML = `<div class="vg-night"></div><p class="vg-count">${esc(tr("Touche les étoiles : Meera compte avec toi."))}</p><div class="vg-choices" lang="ta"></div><p class="vg-msg" hidden></p>`
    const sky = root.querySelector(".vg-night"), spots = []
    // A loose grid with a little jitter: every star always fits (random spots ran out of room past ~12).
    const cols = d.n <= 6 ? 3 : d.n <= 12 ? 4 : d.n <= 20 ? 5 : 6, rows = Math.ceil(d.n / cols), size = d.n <= 12 ? 44 : d.n <= 20 ? 38 : 32
    const H = Math.max(210, rows * (size + 14) + 28); sky.style.height = H + "px"; sky.style.setProperty("--st", size + "px")
    for (let i = 0; i < d.n; i++) { const r = Math.floor(i / cols), k = i % cols, inRow = Math.min(cols, d.n - r * cols), jx = ((hash(d.target + i) % 5) - 2) * .6, jy = ((hash(i + d.target) % 5) - 2) * .8
      spots.push([(k + .5 + (cols - inRow) / 2) / cols * 100 + jx, ((H - rows * (size + 14)) / 2 + (r + .5) * (size + 14)) / H * 100 + jy]) }
    spots.forEach(([x, y], index) => { const b = btn("vg-st" + (c.done ? " is-lit" : ""), gameArt("star"), el => { if (el.classList.contains("is-lit") || c.over) return; lit++; el.classList.add("is-lit"); say(NUMS[lit - 1]) }); b.setAttribute("aria-label", `${typeof fq === "function" ? fq("Étoile", "Star", "Stern") : "Étoile"} ${index + 1}`); b.style.left = `calc(${x}% - var(--st, 44px) / 2)`; b.style.top = `calc(${y}% - var(--st, 44px) / 2)`; sky.appendChild(b) })
    if (c.done) return
    const box = root.querySelector(".vg-choices")
    d.options.forEach(o => box.appendChild(btn("vg-choice", esc(o), el => {
      if (c.blocked()) return
      if (o !== d.target) { shake(el); el.classList.add("is-ko"); c.fail(); msg(root, false, tr("Pas tout à fait. Écoute, on recompte ensemble !")); const st = [...sky.children]; st.forEach(s => s.classList.remove("is-lit")); lit = 0; st.forEach((s, i) => setTimeout(() => s.click(), i * 800)); return }
      el.classList.add("is-ok"); say(o); msg(root, true, tr("Bravo : {0} !", o)); c.win()
    }, "ta")))
  }

  /* Le signe mystère: a wiggling gift says the hidden sign */
  GAMES.gift = (root, d, c) => {
    root.innerHTML = `<div class="vg-boxzone">${c.done ? `<span class="vg-reveal" lang="ta">${esc(d.target)}</span>` : `<button type="button" class="vg-gift" aria-label="${esc(tr("Écouter"))}">${gameArt("gift")}</button><span class="vg-hint2">${esc(T(has(d.target) ? tr("👆 Touche le cadeau pour écouter") : tr("Le cadeau cache :") + " ") + (has(d.target) ? "" : T(d.clue || "")))}</span>`}</div><div class="vg-choices" lang="ta"></div><p class="vg-msg" hidden></p>`
    if (c.done) return
    root.querySelector(".vg-gift").onclick = () => say(d.target)
    const box = root.querySelector(".vg-choices")
    d.options.forEach(o => box.appendChild(btn("vg-choice", esc(o), el => {
      if (c.blocked()) return; say(o)
      if (o !== d.target) { shake(el); el.classList.add("is-ko"); c.fail(); msg(root, false, has(d.target) ? tr("Ça, c’est {0}. Touche le cadeau pour réécouter.", o) : tr("Ça, c’est {0}. Cherche encore.", o)); return }
      el.classList.add("is-ok"); root.querySelector(".vg-boxzone").innerHTML = `<span class="vg-reveal" lang="ta">${esc(o)}</span><span class="vg-hint2">🎉 ${esc(tr("Le cadeau est ouvert !"))}</span>`; msg(root, true, tr("Bravo, c’était {0} !", o)); c.win()
    }, "ta")))
    setTimeout(() => say(d.target), 400)
  }

  /* L'image différente: picture and word cards mixed */
  GAMES.oddmix = (root, d, c) => {
    const forms = [["pic", d.same], ["word", d.same], ["pic", d.same], [hash(d.odd) % 2 ? "word" : "pic", d.odd]]
    const order = [0, 1, 2, 3].sort((a, b) => hash(d.same + a) - hash(d.same + b))
    root.innerHTML = `<div class="vg-oddgrid" lang="ta">${order.map(i => { const [f, w] = forms[i]; return `<button type="button" class="vg-oc${f === "word" ? " is-word" : ""}${c.done ? (w === d.odd ? " is-odd" : " is-same") : ""}" data-w="${esc(w)}" data-f="${f}">${f === "pic" ? pic(w) : `<span class="vg-oword">${esc(w)}</span>`}<small>${c.done && w === d.odd && f === "pic" ? esc(w) : ""}</small></button>` }).join("")}</div><div class="vg-eq"></div><p class="vg-msg" hidden></p>`
    if (c.done) return
    root.querySelectorAll(".vg-oc").forEach(el => el.onclick = () => {
      if (c.blocked()) return; const w = el.dataset.w; say(w)
      if (w !== d.odd) { el.classList.remove("is-no"); void el.offsetWidth; el.classList.add("is-no"); setTimeout(() => el.classList.remove("is-no"), 600); c.fail(); msg(root, false, el.dataset.f === "word" ? tr("{0} veut dire « {1} » : c’est pareil que le dessin. Cherche l’autre carte.", w, T(d.labels?.[w] || "")) : tr("Ce dessin a des jumeaux. Cherche l’autre carte.")); return }
      root.querySelectorAll(".vg-oc").forEach(x => x.classList.add(x === el ? "is-odd" : "is-same")); if (el.dataset.f === "pic") el.querySelector("small").textContent = w
      root.querySelector(".vg-eq").innerHTML = `${pic(d.same)}<span>=</span><b lang="ta">${esc(d.same)}</b>`
      msg(root, true, tr("Bravo : {0} est différent !", d.odd)); c.win()
    })
  }

  /* L'histoire en images (replaces free writing) */
  GAMES.story = (root, d, c) => {
    const said = s => lang() === "fr" ? s.fr : s.en || T(s.fr)
    let k = c.done ? d.steps.length : 0, pos = 0, errs = 0
    root.innerHTML = `<div class="vg-strip4">${d.steps.map((s, i) => `<div class="vg-pan${c.done || i < k ? " is-done" : i === k ? " is-cur" : ""}"><span class="vg-n">${i + 1}</span>${s.pics.map(pic).join("")}</div>`).join("")}</div><div class="vg-cap"></div><div class="vg-slots is-words"></div><div class="vg-bank"></div><p class="vg-why2"></p><div class="vg-story"><h3>✏️ ${esc(tr("Mon histoire"))}</h3>${c.done ? d.steps.map(s => `<p lang="ta">${esc(s.parts.join(" "))}.<small>${esc(said(s))}</small></p>`).join("") : ""}</div><p class="vg-msg" hidden></p>`
    if (c.done) { root.querySelector(".vg-cap").textContent = tr("🎉 Ton histoire est écrite !"); return }
    const show = () => {
      const s = d.steps[k]; pos = 0; errs = 0
      root.querySelectorAll(".vg-pan").forEach((x, i) => { x.classList.toggle("is-cur", i === k); x.classList.toggle("is-done", i < k) })
      root.querySelector(".vg-cap").innerHTML = `<small>${esc(tr("Image {0} sur {1}", k + 1, d.steps.length))}</small>${esc(said(s))}`
      const sl = root.querySelector(".vg-slots"); sl.innerHTML = s.parts.map((_, i) => `<span class="vg-slot${i ? "" : " is-next"}"><i>${i + 1}</i><b></b></span>`).join("")
      const bank = root.querySelector(".vg-bank"); bank.innerHTML = ""
      mix([...s.parts, ...s.traps.map(t => t[0])]).forEach(t => bank.appendChild(btn("vg-tile", esc(t), el => {
        if (c.blocked() || pos >= s.parts.length) return
        const want = s.parts[pos]
        if (t !== want) { shake(el); errs++; c.fail(); const hit = s.traps.find(x => x[0] === t); root.querySelector(".vg-why2").textContent = hit ? (lang() === "fr" ? hit[1] : hit[2] || hit[1]) : tr("Pas encore ce morceau : regarde le numéro de la case."); if (errs >= 2) [...bank.children].find(x => x.textContent === want && !x.classList.contains("is-used"))?.classList.add("is-glow"); return }
        el.classList.add("is-used"); const slot = sl.children[pos]; slot.className = "vg-slot is-ok"; slot.querySelector("b").textContent = t; pos++; errs = 0; root.querySelector(".vg-why2").textContent = ""; bank.querySelectorAll(".is-glow").forEach(x => x.classList.remove("is-glow"))
        if (pos < s.parts.length) { sl.children[pos].classList.add("is-next"); return }
        root.querySelector(".vg-story").insertAdjacentHTML("beforeend", `<p lang="ta">${esc(s.parts.join(" "))}.<small>${esc(said(s))}</small></p>`)
        if (k < d.steps.length - 1) { k++; setTimeout(show, 900) } else { root.querySelectorAll(".vg-pan").forEach(x => { x.classList.remove("is-cur"); x.classList.add("is-done") }); sl.innerHTML = ""; bank.innerHTML = ""; root.querySelector(".vg-cap").textContent = tr("🎉 Ton histoire est écrite !"); msg(root, true, tr("Bravo ! Relis ton histoire à voix haute, du début à la fin.")); c.win() }
      }, "ta")))
    }
    show()
  }

  /* ---------- Converting the old question shapes into these games ---------- */
  /* L'histoire en images: one story per village, harder each time. Traps are [wrong tile, French reason, English reason].
     To be checked by a Tamil teacher (written 12 Nov 2026). */
  const st = (pics, fr, en, parts, traps) => ({ pics, fr, en, parts, traps })
  const STORIES = {
    0: { why: ["Pour une personne, on dit இவர் ; pour un objet ou un animal, இது.", "For a person we say இவர்; for a thing or an animal, இது."], steps: [
      st(["வீடு"], "Voici ma maison.", "This is my house.", ["இது", "என்", "வீடு"], [["உன்", "உன் veut dire « ton, ta ». « Ma maison », c’est என் வீடு.", "உன் means “your”. “My house” is என் வீடு."]]),
      st(["அம்மா"], "Voici ma maman.", "This is my mum.", ["இவர்", "என்", "அம்மா"], [["இது", "இது, c’est pour un objet ou un animal. Pour une personne, on dit இவர்.", "இது is for a thing or an animal. For a person we say இவர்."]]),
      st(["அப்பா"], "Voici mon papa.", "This is my dad.", ["இவர்", "என்", "அப்பா"], [["அம்மா", "அம்மா, c’est maman. Papa, c’est அப்பா.", "அம்மா is mum. Dad is அப்பா."]]),
      st(["நாய்"], "Voici mon chien.", "This is my dog.", ["இது", "என்", "நாய்"], [["இவர்", "இவர், c’est pour une personne. Pour un animal, on dit இது.", "இவர் is for a person. For an animal we say இது."]])] },
    1: { why: ["-கிறேன் : c’est moi (நான்) qui fais l’action, maintenant.", "-கிறேன்: I (நான்) am doing the action, now."], steps: [
      st(["பள்ளி"], "Je vais à l’école.", "I am going to school.", ["நான்", "பள்ளிக்குப்", "போகிறேன்"], [["போகிறாள்", "போகிறாள், c’est « elle va ». Avec நான் (je) : போகிறேன்.", "போகிறாள் means “she goes”. With நான் (I): போகிறேன்."]]),
      st(["புத்தகம்"], "Je lis un livre.", "I am reading a book.", ["நான்", "புத்தகம்", "படிக்கிறேன்"], [["பேனா", "பேனா, c’est le stylo. Le livre, c’est புத்தகம்.", "பேனா is the pen. The book is புத்தகம்."], ["படிக்கிறாள்", "படிக்கிறாள், c’est « elle lit ». Avec நான் : படிக்கிறேன்.", "படிக்கிறாள் means “she reads”. With நான்: படிக்கிறேன்."]]),
      st(["பேனா"], "J’écris avec un stylo.", "I am writing with a pen.", ["நான்", "பேனாவால்", "எழுதுகிறேன்"], [["எழுதுகிறான்", "எழுதுகிறான், c’est « il écrit ». Avec நான் : எழுதுகிறேன்.", "எழுதுகிறான் means “he writes”. With நான்: எழுதுகிறேன்."]]),
      st(["வீடு", "சோறு"], "À la maison, je mange du riz.", "At home, I eat rice.", ["வீட்டில்", "நான்", "சோறு", "சாப்பிடுகிறேன்"], [["வீடு", "வீடு, c’est « la maison ». « À la maison », c’est வீட்டில்.", "வீடு means “house”. “At home” is வீட்டில்."]])] },
    2: { why: ["La fin du verbe dit qui agit : -கிறேன் (je), -கிறான் (il), -கிறாள் (elle), -கிறார் (par respect).", "The verb ending tells who acts: -கிறேன் (I), -கிறான் (he), -கிறாள் (she), -கிறார் (respectful)."], steps: [
      st(["அக்கா", "பூ"], "Ma grande sœur cueille des fleurs.", "My big sister is picking flowers.", ["என் அக்கா", "பூக்களைப்", "பறிக்கிறாள்"], [["பறிக்கிறான்", "-ஆன் (பறிக்கிறான்), c’est pour un garçon. அக்கா est une fille : பறிக்கிறாள்.", "-ஆன் (பறிக்கிறான்) is for a boy. அக்கா is a girl: பறிக்கிறாள்."]]),
      st(["தம்பி", "பந்து"], "Mon petit frère joue au ballon.", "My little brother is playing ball.", ["என் தம்பி", "பந்து", "விளையாடுகிறான்"], [["விளையாடுகிறாள்", "-ஆள், c’est pour une fille. தம்பி est un garçon : விளையாடுகிறான்.", "-ஆள் is for a girl. தம்பி is a boy: விளையாடுகிறான்."]]),
      st(["அம்மா", "பால்"], "Maman boit du lait.", "Mum is drinking milk.", ["அம்மா", "பால்", "குடிக்கிறார்"], [["குடிக்கிறது", "-அது, c’est pour un animal ou un objet. Pour maman, par respect : குடிக்கிறார்.", "-அது is for an animal or a thing. For mum, out of respect: குடிக்கிறார்."]]),
      st(["நான்", "பூனை"], "Moi, je joue avec le chat.", "I am playing with the cat.", ["நான்", "பூனையுடன்", "விளையாடுகிறேன்"], [["விளையாடுகிறான்", "விளையாடுகிறான், c’est « il joue ». Avec நான் (je) : விளையாடுகிறேன்.", "விளையாடுகிறான் means “he plays”. With நான் (I): விளையாடுகிறேன்."]])] },
    3: { why: ["Relis ton histoire à voix haute : chaque phrase est au passé.", "Read your story aloud: every sentence is in the past."], steps: [
      st(["வீடு", "நாய்"], "Un matin, un chiot attendait devant la porte de notre maison.", "One morning, a puppy was waiting at the door of our house.", ["ஒரு காலை", "எங்கள் வீட்டு வாசலில்", "ஒரு நாய்க்குட்டி", "நின்றது"], [["நிற்கிறது", "நிற்கிறது est au présent. L’histoire est au passé : நின்றது.", "நிற்கிறது is in the present. The story is in the past: நின்றது."]]),
      st(["நாய்"], "Il avait faim.", "It was hungry.", ["அது", "பசியோடு", "இருந்தது"], [["இருந்தான்", "இருந்தான் (-ஆன்), c’est pour un garçon ou un homme. Pour un animal (அது) : இருந்தது.", "இருந்தான் (-ஆன்) is for a boy or a man. For an animal (அது): இருந்தது."]]),
      st(["பால்", "நாய்"], "Je lui ai donné du lait.", "I gave it some milk.", ["நான்", "அதற்குப்", "பால்", "கொடுத்தேன்"], [["கொடுக்கிறேன்", "கொடுக்கிறேன் est au présent : « je donne ». Au passé : கொடுத்தேன்.", "கொடுக்கிறேன் is in the present: “I give”. In the past: கொடுத்தேன்."], ["கொடுத்தான்", "கொடுத்தான் veut dire « il a donné ». Ici, c’est moi (நான்) : கொடுத்தேன்.", "கொடுத்தான் means “he gave”. Here it is me (நான்): கொடுத்தேன்."]]),
      st(["அப்பா", "நாய்"], "Avec papa, nous avons cherché son maître.", "With Dad, we looked for its owner.", ["அப்பாவுடன்", "அதன் உரிமையாளரைத்", "தேடினோம்"], [["அப்பாவுக்கு", "அப்பாவுக்கு veut dire « à papa ». « Avec papa », c’est அப்பாவுடன்.", "அப்பாவுக்கு means “to Dad”. “With Dad” is அப்பாவுடன்."], ["தேடுவோம்", "தேடுவோம் est au futur : « nous chercherons ». Au passé : தேடினோம்.", "தேடுவோம் is in the future: “we will look”. In the past: தேடினோம்."]])] },
    4: { why: ["Attention aux lettres jumelles : ண / ன, ழ / ள, ற / ர. Une seule lettre change le mot.", "Watch out for twin letters: ண / ன, ழ / ள, ற / ர. One letter changes the word."], steps: [
      st(["அம்மா", "பானை"], "Pour Pongal, maman a acheté une nouvelle marmite.", "For Pongal, Mum bought a new pot.", ["பொங்கலுக்கு", "அம்மா", "புதிய", "பானை", "வாங்கினார்"], [["பாணை", "Marmite s’écrit பானை, avec ன, pas ண.", "Pot is written பானை, with ன, not ண."]]),
      st(["நான்", "தண்ணீர்"], "J’ai versé de l’eau dans la marmite.", "I poured water into the pot.", ["நான்", "பானையில்", "தண்ணீர்", "ஊற்றினேன்"], [["தன்னீர்", "L’eau s’écrit தண்ணீர், avec ண்ண (langue recourbée), pas ன்ன.", "Water is written தண்ணீர், with ண்ண (curled tongue), not ன்ன."], ["ஊற்றுகிறேன்", "ஊற்றுகிறேன் est au présent. L’histoire est au passé : ஊற்றினேன்.", "ஊற்றுகிறேன் is in the present. The story is in the past: ஊற்றினேன்."]]),
      st(["பால்"], "Le lait a bouilli et débordé.", "The milk boiled over.", ["பால்", "பொங்கி", "வழிந்தது"], [["வளிந்தது", "வழிந்தது s’écrit avec ழ, pas ள.", "வழிந்தது is written with ழ, not ள."]]),
      st(["பசு"], "Le lendemain, nous avons décoré les vaches.", "The next day, we decorated the cows.", ["மறுநாள்", "நாங்கள்", "பசுக்களை", "அலங்கரித்தோம்"], [["மருநாள்", "மறுநாள் s’écrit avec ற, pas ர.", "மறுநாள் is written with ற, not ர."], ["அலங்கரித்தேன்", "அலங்கரித்தேன், c’est « j’ai décoré ». Avec நாங்கள் (nous) : அலங்கரித்தோம்.", "அலங்கரித்தேன் means “I decorated”. With நாங்கள் (we): அலங்கரித்தோம்."]])] },
    5: { why: ["Personnes (உயர்திணை) : -ஆர், -ஆர்கள். Animaux et objets (அஃறிணை) : -அது, -அன.", "People (உயர்திணை): -ஆர், -ஆர்கள். Animals and things (அஃறிணை): -அது, -அன."], steps: [
      st(["யானை"], "Au zoo, nous avons vu un éléphant.", "At the zoo, we saw an elephant.", ["மிருகக்காட்சிசாலையில்", "நாங்கள்", "ஒரு யானையைப்", "பார்த்தோம்"], [["ஒரு யானை", "Ici, l’éléphant est ce qu’on voit : on ajoute -ஐ → யானையைப் பார்த்தோம்.", "Here the elephant is what we see: add -ஐ → யானையைப் பார்த்தோம்."]]),
      st(["குரங்கு", "மரம்"], "Les singes sautaient dans les arbres.", "The monkeys jumped in the trees.", ["குரங்குகள்", "மரங்களில்", "குதித்தன"], [["குதித்தார்கள்", "-ஆர்கள், c’est pour des personnes (உயர்திணை). Les singes sont அஃறிணை : குதித்தன.", "-ஆர்கள் is for people (உயர்திணை). Monkeys are அஃறிணை: குதித்தன."]]),
      st(["மயில்"], "Un paon a dansé en ouvrant sa queue.", "A peacock danced with its tail spread.", ["ஒரு மயில்", "தோகை விரித்து", "ஆடியது"], [["ஆடினாள்", "-ஆள், c’est pour une femme (உயர்திணை). Le paon est அஃறிணை : ஆடியது.", "-ஆள் is for a woman (உயர்திணை). A peacock is அஃறிணை: ஆடியது."]]),
      st(["ஆசிரியர்"], "Le maître nous a parlé des animaux.", "The teacher told us about the animals.", ["ஆசிரியர்", "எங்களுக்கு", "விலங்குகளைப் பற்றிச்", "சொன்னார்"], [["சொன்னது", "-அது, c’est pour un animal ou un objet. Le maître est une personne (உயர்திணை) : சொன்னார்.", "-அது is for an animal or a thing. The teacher is a person (உயர்திணை): சொன்னார்."]])] },
    6: { why: ["Devant un nom : பெயரெச்சம் (செய்த பட்டம்). Devant un verbe : வினையெச்சம் (ஏறி எடுத்தார்).", "Before a noun: பெயரெச்சம் (செய்த பட்டம்). Before a verb: வினையெச்சம் (ஏறி எடுத்தார்)."], steps: [
      st(["அண்ணன்", "பட்டம்"], "Mon grand frère a fabriqué un cerf-volant.", "My big brother made a kite.", ["என் அண்ணன்", "ஒரு பட்டம்", "செய்தான்"], [["செய்த", "செய்த est un பெயரெச்சம் : il attend un nom (செய்த பட்டம்). Pour finir la phrase : செய்தான்.", "செய்த is a பெயரெச்சம்: it waits for a noun (செய்த பட்டம்). To end the sentence: செய்தான்."]]),
      st(["பட்டம்"], "Il a fait voler le cerf-volant qu’il avait fabriqué.", "He flew the kite he had made.", ["அவன்", "செய்த", "பட்டத்தைப்", "பறக்கவிட்டான்"], [["செய்து", "செய்து est un வினையெச்சம் : il attend un verbe. Devant le nom பட்டத்தை, on met செய்த.", "செய்து is a வினையெச்சம்: it waits for a verb. Before the noun பட்டத்தை, use செய்த."]]),
      st(["பட்டம்", "மரம்"], "Avec le vent, le cerf-volant s’est coincé dans un arbre.", "In the wind, the kite got stuck in a tree.", ["காற்றில்", "பட்டம்", "ஒரு மரத்தில்", "சிக்கிக்கொண்டது"], [["சிக்கிக்கொண்டான்", "-ஆன், c’est pour un garçon. Le cerf-volant est un objet : சிக்கிக்கொண்டது.", "-ஆன் is for a boy. The kite is a thing: சிக்கிக்கொண்டது."]]),
      st(["அப்பா", "மரம்"], "Papa est monté dans l’arbre et l’a récupéré.", "Dad climbed the tree and got it back.", ["அப்பா", "மரத்தில்", "ஏறி", "அதை எடுத்தார்"], [["ஏறிய", "ஏறிய attend un nom. Ici, il complète le verbe எடுத்தார் : ஏறி (வினையெச்சம்).", "ஏறிய waits for a noun. Here it goes with the verb எடுத்தார்: ஏறி (வினையெச்சம்)."]])] },
    7: { why: ["Chaque animal a son cri et son petit (மரபு) : நாய் குரைக்கும், குதிரை கனைக்கும், மயில் அகவும், பசுவின் கன்று.", "Each animal has its own cry and its own word for its young (மரபு): நாய் குரைக்கும், குதிரை கனைக்கும், மயில் அகவும், பசுவின் கன்று."], steps: [
      st(["நாய்"], "À la ferme, le chien a aboyé.", "At the farm, the dog barked.", ["பண்ணையில்", "நாய்", "குரைத்தது"], [["கனைத்தது", "கனைத்தது, c’est le cri du cheval (குதிரை கனைக்கும்). Le chien : குரைத்தது.", "கனைத்தது is the horse’s cry (குதிரை கனைக்கும்). The dog: குரைத்தது."]]),
      st(["குதிரை"], "Aussitôt, le cheval a henni.", "At once, the horse neighed.", ["உடனே", "குதிரை", "கனைத்தது"], [["பிளிறியது", "பிளிறியது, c’est le cri de l’éléphant (யானை பிளிறும்). Le cheval : கனைத்தது.", "பிளிறியது is the elephant’s cry (யானை பிளிறும்). The horse: கனைத்தது."]]),
      st(["பசு"], "Près de la vache se tenait son veau.", "Next to the cow stood her calf.", ["பசுவின் அருகில்", "அதன்", "கன்று", "நின்றது"], [["குட்டி", "Chaque petit a son mot (மரபு) : le petit de la vache, c’est கன்று.", "Each young animal has its own word (மரபு): a cow’s young is கன்று."]]),
      st(["மயில்", "வீடு"], "Sur le toit, un paon a crié.", "On the roof, a peacock called out.", ["கூரையின் மேல்", "ஒரு மயில்", "அகவியது"], [["கூவியது", "கூவியது, c’est le chant du coucou (குயில் கூவும்). Le paon : அகவியது.", "கூவியது is the cuckoo’s song (குயில் கூவும்). The peacock: அகவியது."]])] },
    8: { why: ["Avec நாளை (demain), tous les verbes sont au futur : செல்வோம், சமைப்பார், தேடுவோம், பார்ப்போம்.", "With நாளை (tomorrow), every verb is in the future: செல்வோம், சமைப்பார், தேடுவோம், பார்ப்போம்."], steps: [
      st(["அப்பா", "தம்பி"], "Demain, nous irons à la plage.", "Tomorrow, we will go to the beach.", ["நாளை", "நாங்கள்", "கடற்கரைக்குச்", "செல்வோம்"], [["சென்றோம்", "சென்றோம் est au passé : « nous sommes allés ». Avec நாளை (demain), il faut le futur : செல்வோம்.", "சென்றோம் is in the past: “we went”. With நாளை (tomorrow), use the future: செல்வோம்."]]),
      st(["அம்மா", "சோறு"], "Maman préparera du riz.", "Mum will cook rice.", ["அம்மா", "சோறு", "சமைப்பார்"], [["சமைத்தார்", "சமைத்தார் est au passé. Demain, c’est le futur : சமைப்பார்.", "சமைத்தார் is in the past. Tomorrow needs the future: சமைப்பார்."]]),
      st(["நண்டு"], "Là-bas, nous chercherons des crabes.", "There, we will look for crabs.", ["அங்கே", "நாங்கள்", "நண்டுகளைத்", "தேடுவோம்"], [["தேடுகிறோம்", "தேடுகிறோம் est au présent : « nous cherchons ». Demain : தேடுவோம்.", "தேடுகிறோம் is in the present: “we are looking”. Tomorrow: தேடுவோம்."]]),
      st(["ஆமை"], "Peut-être verrons-nous aussi une tortue.", "Maybe we will see a turtle too.", ["ஒருவேளை", "ஓர் ஆமையையும்", "பார்ப்போம்"], [["பார்த்தோம்", "பார்த்தோம் est au passé : « nous avons vu ». Demain : பார்ப்போம்.", "பார்த்தோம் is in the past: “we saw”. Tomorrow: பார்ப்போம்."]])] },
    9: { why: ["பேசும் கிளி, பழுத்த மாம்பழம் : பெயரெச்சம் devant un nom. பறந்து, இறங்கி : வினையெச்சம் devant un verbe.", "பேசும் கிளி, பழுத்த மாம்பழம்: பெயரெச்சம் before a noun. பறந்து, இறங்கி: வினையெச்சம் before a verb."], steps: [
      st(["கிளி"], "Grand-mère avait un perroquet qui parlait.", "Grandma had a parrot that could talk.", ["பாட்டியிடம்", "பேசும்", "ஒரு கிளி", "இருந்தது"], [["பேசி", "பேசி est un வினையெச்சம் : il attend un verbe. Devant le nom கிளி, il faut பேசும்.", "பேசி is a வினையெச்சம்: it waits for a verb. Before the noun கிளி, use பேசும்."]]),
      st(["கிளி", "மரம்"], "Un jour, il s’est envolé et s’est posé sur un arbre.", "One day, it flew off and landed in a tree.", ["ஒரு நாள்", "அது", "பறந்து", "ஒரு மரத்தில் அமர்ந்தது"], [["பறந்த", "பறந்த attend un nom. Ici, il est suivi du verbe அமர்ந்தது : பறந்து.", "பறந்த waits for a noun. Here a verb follows (அமர்ந்தது): பறந்து."]]),
      st(["தம்பி", "மாம்பழம்"], "Mon petit frère lui a montré une mangue mûre.", "My little brother showed it a ripe mango.", ["என் தம்பி", "அதற்குப்", "பழுத்த", "மாம்பழத்தைக்", "காட்டினான்"], [["பழுத்து", "Devant un nom (மாம்பழம்), on met le பெயரெச்சம் பழுத்த, pas பழுத்து.", "Before a noun (மாம்பழம்), use the பெயரெச்சம் பழுத்த, not பழுத்து."]]),
      st(["கிளி", "மாம்பழம்"], "Le perroquet est descendu et a mangé la mangue.", "The parrot came down and ate the mango.", ["கிளி", "கீழே இறங்கி", "மாம்பழத்தைத்", "தின்றது"], [["தின்றான்", "-ஆன், c’est pour un homme. Le perroquet est அஃறிணை : தின்றது.", "-ஆன் is for a man. The parrot is அஃறிணை: தின்றது."]])] },
    10: { why: ["Deux composés cachés : தாய்தந்தையர் (தாயும் தந்தையும் : உம்மைத்தொகை) et சுடுசோறு (வினைத்தொகை). Et attention : சோறு devient சோற்று devant -உடன்.", "Two hidden compounds: தாய்தந்தையர் (தாயும் தந்தையும்: உம்மைத்தொகை) and சுடுசோறு (வினைத்தொகை). And careful: சோறு becomes சோற்று before -உடன்."], steps: [
      st(["அம்மா", "அப்பா"], "Mes parents (la mère et le père) travaillent jour et nuit.", "My parents (mother and father) work day and night.", ["என் தாய்தந்தையர்", "இரவுபகலாக", "உழைக்கிறார்கள்"], [["உழைக்கின்றன", "-அன, c’est pour des animaux ou des objets. Les parents sont des personnes : உழைக்கிறார்கள்.", "-அன is for animals or things. Parents are people: உழைக்கிறார்கள்."]]),
      st(["சோறு"], "Le soir, grand-mère nous sert du riz bien chaud.", "In the evening, Grandma serves us hot rice.", ["மாலையில்", "பாட்டி", "எங்களுக்குச்", "சுடுசோறு", "பரிமாறுகிறார்"], [["எங்களை", "எங்களை, c’est « nous » comme complément direct. On sert « à nous » : எங்களுக்கு.", "எங்களை is “us” as a direct object. We are served “to us”: எங்களுக்கு."]]),
      st(["மாம்பழம்"], "Avec le riz, il y a aussi du pickle de mangue.", "With the rice, there is mango pickle too.", ["சோற்றுடன்", "மாங்காய் ஊறுகாயும்", "இருக்கிறது"], [["சோறுடன்", "Devant -உடன், சோறு devient சோற்று : சோற்றுடன்.", "Before -உடன், சோறு becomes சோற்று: சோற்றுடன்."]]),
      st(["நான்"], "Je dis merci à grand-mère.", "I say thank you to Grandma.", ["நான்", "பாட்டிக்கு", "நன்றி", "சொல்கிறேன்"], [["பாட்டியை", "பாட்டியை, c’est grand-mère comme complément direct. On dit merci « à » quelqu’un : பாட்டிக்கு.", "பாட்டியை is Grandma as a direct object. We say thank you “to” someone: பாட்டிக்கு."]])] },
    11: { why: ["நட்டார் / நட வைத்தார், சிரித்தாள் / சிரிக்க வைத்தாள் : le பிறவினை fait faire l’action à quelqu’un d’autre.", "நட்டார் / நட வைத்தார், சிரித்தாள் / சிரிக்க வைத்தாள்: the பிறவினை makes someone else do the action."], steps: [
      st(["ஆசிரியர்", "மரம்"], "Le maître nous a fait planter de jeunes arbres.", "The teacher had us plant young trees.", ["ஆசிரியர்", "எங்களை", "மரக்கன்றுகளை", "நட வைத்தார்"], [["நட்டார்", "நட்டார் = il a planté lui-même (தன்வினை). Ici, il nous les fait planter (பிறவினை) : நட வைத்தார்.", "நட்டார் = he planted them himself (தன்வினை). Here he has us plant them (பிறவினை): நட வைத்தார்."]]),
      st(["தம்பி", "தண்ணீர்"], "Mon petit frère a arrosé les plantes.", "My little brother watered the plants.", ["என் தம்பி", "செடிகளுக்குத்", "தண்ணீர்", "ஊற்றினான்"], [["ஊற்றுவித்தான்", "ஊற்றுவித்தான் = il a fait arroser quelqu’un d’autre (பிறவினை). Ici, il arrose lui-même : ஊற்றினான்.", "ஊற்றுவித்தான் = he had someone else water them (பிறவினை). Here he waters them himself: ஊற்றினான்."]]),
      st(["பூ"], "Un mois plus tard, les fleurs se sont ouvertes.", "A month later, the flowers bloomed.", ["ஒரு மாதம் கழித்து", "பூக்கள்", "மலர்ந்தன"], [["மலர்ந்தார்கள்", "-ஆர்கள், c’est pour des personnes. Les fleurs sont அஃறிணை : மலர்ந்தன.", "-ஆர்கள் is for people. Flowers are அஃறிணை: மலர்ந்தன."]]),
      st(["தங்கை"], "En racontant cette histoire, ma petite sœur a fait rire tout le monde.", "Telling this story, my little sister made everyone laugh.", ["என் தங்கை", "இந்தக் கதையைச் சொல்லி", "எல்லோரையும்", "சிரிக்க வைத்தாள்"], [["சிரித்தாள்", "சிரித்தாள் = elle a ri elle-même (தன்வினை). Elle fait rire les autres : சிரிக்க வைத்தாள் (பிறவினை).", "சிரித்தாள் = she laughed herself (தன்வினை). She makes the others laugh: சிரிக்க வைத்தாள் (பிறவினை)."]])] }
  }
  const GREET = { "வணக்கம்": "bonjour", "நன்றி": "merci", "போய் வருகிறேன்": "au revoir (quand je pars)", "இன்று": "aujourd’hui", "நாளை": "demain", "நேற்று": "hier", "காலை": "matin" }
  const base = (q, game, data, extra = {}) => ({ id: q.id, type: "vgame", game, data, title: q.title, prompt: q.prompt, hint: q.hint || "", explanation: q.explanation || "", target: q.target, meaning: q.meaning, ...extra })
  const allPictured = list => list.every(w => pic(w))
  window.villageGameConvert = (q, level) => {
    if (!q || q.type === "vgame") return q
    try {
      if (q.type === "bubbles" && !q.visual && q.rounds?.length && G(q.rounds[0]).length === 1 && hash(q.id) % 3 !== 2) {
        const target = q.rounds[0], traps = [...new Set(q.bubbles.map(x => x.text).filter(t => !q.rounds.includes(t)))]
        if (traps.length) { const moles = hash(q.id) % 3 === 0; return base(q, moles ? "moles" : "rocket", { target, traps }, { title: moles ? "Tape-taupe" : "La fusée vers la lune", prompt: moles ? `Tape seulement les taupes qui tiennent « ${target} » !` : `À chaque étage, touche le hublot « ${target} » pour monter.`, target, fullAnswer: target }) }
      }
      if (q.type === "path") {
        const target = q.cells.find(x => x.id === q.solution[0])?.text, traps = [...new Set(q.cells.map(x => x.text).filter(t => t !== target))]
        if (!target || !traps.length) return q
        const moles = hash(q.id) % 2 === 0
        return base(q, moles ? "moles" : "rocket", { target, traps }, { title: moles ? "Tape-taupe" : "La fusée vers la lune", prompt: moles ? `Tape seulement les taupes qui tiennent « ${target} » !` : `À chaque étage, touche le hublot « ${target} » pour monter.`, target, fullAnswer: target })
      }
      if (q.type === "select" && q.imageOptions && q.display && allPictured(q.options)) return base(q, "picture", { w: q.target, options: q.options, labels: q.optionLabels }, { prompt: "Écoute le mot. Quel dessin va avec ?", fullAnswer: q.target })
      if (q.type === "select" && q.modelWord && q.picture) return base(q, "first", { w: q.modelWord, options: q.options, fr: q.meaning }, { prompt: "Écoute le mot. Par quelle lettre commence-t-il ?", fullAnswer: q.modelWord })
      if ((q.type === "hunt" || q.type === "read") && q.passage) return base(q, "detective", { text: q.passage, q: String(q.prompt || "").replace(/\bRecopie\b/g, "Touche"), answer: q.target }, { title: q.type === "read" ? "Lis et mène l’enquête" : "Le détective des mots", prompt: "Lis le petit texte et trouve la réponse.", fullAnswer: q.target })
      if (q.type === "sort" && q.paint) { const colors = q.cards.map(cd => ({ ta: cd.text, fr: q.categories[cd.category], hex: q.palette[cd.category] })); return base(q, "flower", { colors, petals: [...colors.keys(), ...colors.keys()].slice(0, 6) }, { prompt: "Lis le mot sur chaque pétale et peins-le de la bonne couleur.", target: "fleur" }) }
      if (q.type === "sort" && !q.baskets && q.cards?.length && !q.cards.some(cd => cd.shape)) return base(q, "sort", { cats: q.categories, cards: q.cards.map(cd => [cd.text, cd.category]) }, { target: q.cards.map(cd => cd.text).join(" ") })
      if (q.type === "match" && q.tamilRight && q.pairs?.length) return base(q, "torn", { pairs: q.pairs.map(p => [p.ta, p.fr]) }, { title: "La phrase déchirée", prompt: "La phrase est déchirée en deux. Trouve le bon morceau pour la recoller.", target: q.pairs.map(p => p.ta + " " + p.fr).join(" / "), fullAnswer: q.pairs.map(p => `${p.ta} ${p.fr}`).join("\n") })
      if (q.type === "select" && /-context\d$/.test(q.id) && SCENES[q.target]) return base(q, "scene", { target: q.target, options: q.options.filter(o => GREET[o]), labels: GREET }, { prompt: "Regarde la scène. Que dit Thimoli ?", fullAnswer: q.target })
      if (q.type === "select" && /-(tomorrow|yesterday)$/.test(q.id)) { const before = /-yesterday$/.test(q.id); return base(q, "calendar", { target: q.target, before, options: q.options.filter(o => GREET[o]), labels: GREET }, { title: "Le calendrier", prompt: before ? "Avant aujourd’hui, quelle page c’était ?" : "Après aujourd’hui, quelle page vient ?", fullAnswer: q.target }) }
      if (q.type === "count" && q.item === "★" && !q.groups) return base(q, "stars", { n: q.amount, target: q.target, options: q.options }, { prompt: "Touche chaque étoile pour l’allumer et compter. Combien y en a-t-il ?", fullAnswer: q.target })
      if (q.type === "select" && /-select$/.test(q.id) && !q.imageOptions && !q.compare && q.options?.length <= 6) return base(q, "gift", { target: q.target, options: q.options, clue: (String(q.prompt).match(/:\s*(.+)$/) || [])[1] || "" }, { title: "Le signe mystère", prompt: "Quel signe est caché dans le cadeau ?", fullAnswer: q.target })
      if (q.type === "odd" && q.pictureOptions) { const same = q.options.find(o => o !== q.target); return base(q, "oddmix", { same, odd: q.target, labels: q.optionLabels }, { prompt: "Trois cartes parlent de la même chose, en image ou en mot tamoul. Touche celle qui est différente.", fullAnswer: q.target }) }
      if (q.type === "write") { const story = STORIES[Math.max(0, Math.min(11, level))]; return story ? base(q, "story", { steps: story.steps }, { title: "L’histoire en images", prompt: "Écris l’histoire, une phrase par image. Attention aux pièges !", target: "histoire", explanation: lang() === "fr" ? story.why[0] : story.why[1] }) : null }
    } catch (error) { console.error("village game convert", error) }
    return q
  }

  /* Mounting inside the lesson page */
  function context(q, r, root) {
    const exam = Boolean(currentLearningContext()?.exam || currentLearningContext()?.node?.type === "evaluation")
    const c = {
      done: Boolean(state.feedback), exam, over: false,
      blocked() { if (c.over || state.feedback) return true; if (state.lives <= 0 && !exam) { openModal("hearts"); return true } return false },
      fail() {
        r.errs = (r.errs || 0) + 1; r.helpUsed = true
        if (typeof playFeedbackTone === "function") playFeedbackTone(false)
        if (!state.heartLostThisQuestion) { loseHeart(); state.heartLostThisQuestion = true; const n = document.querySelector(".lesson-heart-count"); if (n && typeof livesText === "function") n.textContent = livesText() }
        saveState()
      },
      win() {
        if (c.over) return; c.over = true
        r.done = true; r.value = q.target
        activitySettle(q, r, exam ? !(r.errs > 0) : true)
        saveState()
        root.classList.add("is-won")
        setTimeout(() => { if (currentLessonQuestions()[state.lesson]?.id === q.id) { render() } }, 1500)
      }
    }
    return c
  }
  /* Foundation quests (Quêtes) have their own run: no hearts, mistakes are counted. */
  function questContext(q, r, root, run) {
    const c = {
      done: Boolean(run.feedback), exam: false, over: false,
      blocked() { return c.over || Boolean(run.feedback) },
      fail() { run.mistakes = (run.mistakes || 0) + 1; r.errs = (r.errs || 0) + 1; if (typeof playFeedbackTone === "function") playFeedbackTone(false); saveState() },
      win() {
        if (c.over) return; c.over = true
        r.done = true; run.feedback = "correct"; if (typeof playFeedbackTone === "function") playFeedbackTone(true); saveState()
        root.classList.add("is-won"); const step = run.index
        setTimeout(() => { if (state.foundationRun === run && run.index === step) render() }, 1500)
      }
    }
    return c
  }
  function currentQuest() {
    if (state.page !== "lesson" || state.lessonMode !== "Quêtes" || !state.foundationRun || typeof foundationQuests !== "function") return null
    return foundationQuests().find(x => x.id === state.foundationRun.id) || null
  }
  function mount() {
    if (typeof document === "undefined") return
    document.querySelectorAll(".vg:not([data-on])").forEach(root => {
      root.dataset.on = "1"
      const quest = currentQuest()
      if (quest) {
        const run = state.foundationRun, q = foundationQuestions(quest)[run.index]
        if (!q || q.id !== root.dataset.id || !GAMES[q.game]) return
        const r = foundationResponse()
        try { GAMES[q.game](root, q.data, questContext(q, r, root, run)) } catch (error) { console.error("quest game", q.game, error) }
        return
      }
      const q = typeof currentLessonQuestions === "function" ? currentLessonQuestions()[state.lesson] : null
      if (!q || q.id !== root.dataset.id || !GAMES[q.game]) return
      const r = activityResponse(q)
      try { GAMES[q.game](root, q.data, context(q, r, root)) } catch (error) { console.error("village game", q.game, error) }
    })
  }
  window.villageGameMarkup = q => `<div class="vg vg-game-${esc(q.game)}" data-id="${esc(q.id)}"></div>`
  window.villageGameSolution = q => q.data?.solution || ""
  if (typeof MutationObserver === "function" && typeof document !== "undefined") new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true })
})()
