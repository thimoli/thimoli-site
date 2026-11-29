/* Village activity UI; uses the shared app state/navigation, without a second router. */
const learning = window.THIMOLI_LEARNING
const activityEscape = (value) => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]))
function activityResponse(question) {
  if (state.activityResponse?.key !== question.id) state.activityResponse = { key: question.id, order: [], links: {}, groups: {}, text: state.writingDrafts?.[question.id] || "", value: "", left: null, checks: [], flipped: [], matched: [] }
  if (question.type === 'memory') {
    const r = state.activityResponse
    r.flipped = Array.isArray(r.flipped) ? r.flipped : []
    r.matched = Array.isArray(r.matched) ? r.matched : []
    if (r.memoryPending && (!r.memoryAt || Date.now() - r.memoryAt >= 900)) { r.memoryPending = false; r.flipped = [] }
  }
  return state.activityResponse
}
function activityReset() {
  state.activityResponse = null
  state.studyStarted = false
}
function activitySolutionMarkup(q, response = null, feedback = null) {
  if (q.type === 'vgame') return q.fullAnswer ? String(q.fullAnswer).split('\n').map(line => { const [ta, fr] = line.split(' → '); return fr && !/[஀-௿]/.test(fr) ? `<span lang="ta">${activityEscape(ta)}</span> → ${activityEscape(translateUiText(fr))}` : `<span lang="ta">${activityEscape(line)}</span>` }).join('<br>') : ''
  const translated = text => activityEscape(translateUiText(text));
  if (q.type === 'match' && response && (feedback === 'correct' || feedback === 'wrong')) {
    return `<span class="learning-match-review">${q.pairs.map((pair,index)=>{
      const chosen = q.pairs.find(candidate=>candidate.id===response.links[pair.id])
      const correct = chosen?.id === pair.id
      return `<span class="learning-match-review-row ${correct?'is-pair-correct':'is-pair-wrong'}"><span class="learning-match-review-number" aria-hidden="true">${index+1}</span><span class="learning-match-review-copy"><span class="learning-match-review-answer"><span lang="ta">${activityEscape(pair.ta)}</span> → ${translated(chosen?.fr || activityFeedbackText('Sans paire','Unpaired','Ohne Paar'))}</span><span class="learning-match-verdict"><span aria-hidden="true">${correct?'✓':'×'}</span> ${correct?activityFeedbackText('Correct','Correct','Richtig'):activityFeedbackText('À corriger','Try again','Korrigieren')}</span>${correct?'':`<span class="learning-match-correction">${activityFeedbackText('Bonne association','Correct match','Richtige Zuordnung')} : <strong>${translated(pair.fr)}</strong></span>`}</span></span>`
    }).join('')}</span>`
  }
  if (q.type === 'match' || q.type === 'memory') return q.pairs.map(p => `<span lang="ta">${activityEscape(p.ta)}</span> → <span>${translated(p.fr)}</span>`).join('<br>');
  if (q.type === 'sort') return q.cards.map(p => `<span lang="ta">${activityEscape(p.text)}</span> → <span>${translated(q.categories[p.category])}</span>`).join('<br>');
  return `<span lang="ta">${activityEscape(learning.solution(q))}</span>`;
}
function activityFeedbackText(fr, en, de) {
  return ({fr,en,de})[state.settings.language] || fr
}
function activityFirstMissMarkup(q, r) {
  const multi = ['match','sort','memory'].includes(q.type)
  const said = multi ? '' : learning.answerText(q, r)
  const what = multi ? activityFeedbackText('Certaines associations ne vont pas ensemble.','Some pairs do not go together.','Einige Paare passen nicht zusammen.')
    : said ? `${activityFeedbackText('Ce n’est pas','It is not','Es ist nicht')} <strong lang="ta">${activityEscape(said)}</strong>.` : ''
  const nudge = q.audio ? activityFeedbackText('Réécoute le son, puis regarde bien chaque signe.','Listen to the sound again, then look closely at each sign.','Hör dir den Laut noch einmal an und sieh dir jedes Zeichen genau an.')
    : activityFeedbackText('Regarde bien chaque signe : une voyelle ou un point peut tout changer.','Look closely at each sign: a vowel or a dot can change everything.','Sieh dir jedes Zeichen genau an: Ein Vokal oder ein Punkt kann alles ändern.')
  return `<p class="learning-try-again">${what}</p><p>${nudge}</p>`
}
// Testers asked for a basic conjugation reminder: one regular verb (படி, to study/read)
// at the three tenses, shown in « Revoir la leçon » of every lesson about verbs.
const ACTIVITY_CONJUGATION = [
  ['நான்', 'je', 'படிக்கிறேன்', 'படித்தேன்', 'படிப்பேன்'],
  ['நீ', 'tu', 'படிக்கிறாய்', 'படித்தாய்', 'படிப்பாய்'],
  ['அவன்', 'il', 'படிக்கிறான்', 'படித்தான்', 'படிப்பான்'],
  ['அவள்', 'elle', 'படிக்கிறாள்', 'படித்தாள்', 'படிப்பாள்'],
  ['அவர்', 'il / elle (poli)', 'படிக்கிறார்', 'படித்தார்', 'படிப்பார்'],
  ['நாங்கள்', 'nous', 'படிக்கிறோம்', 'படித்தோம்', 'படிப்போம்'],
  ['நீங்கள்', 'vous', 'படிக்கிறீர்கள்', 'படித்தீர்கள்', 'படிப்பீர்கள்'],
  ['அவர்கள்', 'ils / elles', 'படிக்கிறார்கள்', 'படித்தார்கள்', 'படிப்பார்கள்']
]
const ACTIVITY_PRONOUNS = { je: ['je','I','ich'], tu: ['tu','you','du'], il: ['il','he','er'], elle: ['elle','she','sie'], 'il / elle (poli)': ['il / elle (poli)','he / she (polite)','er / sie (höflich)'], nous: ['nous','we','wir'], vous: ['vous','you (plural, polite)','ihr / Sie'], 'ils / elles': ['ils / elles','they','sie'] }
function activityConjugationTable(stage) {
  if (!stage || !/conjug|trois temps du verbe|accorder le verbe|trois personnes|verbe en morceaux|verbe à trois temps|verbe sous la loupe/i.test(`${stage.title} ${stage.lesson}`)) return ''
  const head = [activityFeedbackText('Qui ?','Who?','Wer?'), activityFeedbackText('Présent','Present','Präsens'), activityFeedbackText('Passé','Past','Vergangenheit'), activityFeedbackText('Futur','Future','Zukunft')]
  return `<div class="conjugation-card"><p class="conjugation-title"><strong>${activityFeedbackText('Rappel : la conjugaison','Reminder: conjugation','Erinnerung: Konjugation')}</strong> · <span lang="ta">படி</span> ${activityFeedbackText('(étudier, lire)','(to study, to read)','(lernen, lesen)')}</p><div class="conjugation-scroll"><table class="conjugation-table"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${ACTIVITY_CONJUGATION.map(([who, fr, ...forms]) => `<tr><th><span lang="ta">${who}</span><small>${activityFeedbackText(...(ACTIVITY_PRONOUNS[fr] || [fr, fr, fr]))}</small></th>${forms.map(f => `<td lang="ta">${f}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="conjugation-note">${activityFeedbackText('Présent : -கிற- · passé : -த்- · futur : -ப்- , puis la terminaison de la personne (-ஏன், -ஆய், -ஆன்…).','Present: -கிற- · past: -த்- · future: -ப்-, then the person ending (-ஏன், -ஆய், -ஆன்…).','Präsens: -கிற- · Vergangenheit: -த்- · Zukunft: -ப்-, dann die Personenendung (-ஏன், -ஆய், -ஆன்…).')}</p></div>`
}
function activityMeaningMarkup(q, feedback) {
  if (feedback !== 'correct' || !['build','gap','select','listen','vgame'].includes(q.type) || !q.meaning) return ''
  return `<p class="learning-meaning" lang="${activityEscape(state.settings.language)}"><span>${activityFeedbackText('Sens','Meaning','Bedeutung')}</span><strong>${activityEscape(translateUiText(q.meaning))}</strong></p>`
}
function activityMatchBody(q, r, disabled, feedback) {
  const graded = feedback === 'correct' || feedback === 'wrong'
  const pairNumber = id => q.pairs.findIndex(pair => pair.id === id) + 1
  const association = number => activityFeedbackText(`Paire ${number}`, `Pair ${number}`, `Paar ${number}`)
  const verdict = correct => correct ? activityFeedbackText('Correct','Correct','Richtig') : activityFeedbackText('À corriger','Try again','Korrigieren')
  const tile = (pair, side, sourceId) => {
    const linked = sourceId !== undefined
    const number = linked ? pairNumber(sourceId) : 0
    const selected = !graded && (side === 'left' ? r.left === pair.id : linked && r.left === sourceId)
    const correct = graded && linked && r.links[sourceId] === sourceId
    const result = graded && linked ? (correct ? 'is-pair-correct' : 'is-pair-wrong') : ''
    const meaning = translateUiText(pair.fr)
    const label = [side === 'left' ? pair.ta : meaning, linked ? association(number) : activityFeedbackText('Sans paire','Unpaired','Ohne Paar'), selected ? activityFeedbackText('Sélectionné','Selected','Ausgewählt') : '', graded && linked ? verdict(correct) : ''].filter(Boolean).join(', ')
    const picture = side === 'right' && q.visual !== false && typeof vocabularyPicture === 'function' ? vocabularyPicture(pair.ta) : ''
    const markup=`<button class="learning-match-tile ${linked?'is-linked':''} ${selected?'is-selected':''} ${result} ${picture?'has-picture':''}" data-activity="${side}" data-value="${activityEscape(pair.id)}" ${linked?`data-association="${(number-1)%6+1}"`:''} type="button" ${disabled} aria-pressed="${selected}" aria-label="${activityEscape(label)}"><span class="learning-match-number" aria-hidden="true">${linked?number:''}</span>${side==='left'?`<span class="learning-match-label" lang="ta">${activityEscape(pair.ta)}</span>${!q.soundMatch&&typeof commercialTamilAudioAvailable==='function'&&commercialTamilAudioAvailable(pair.ta)?`<span class="learning-match-speaker" aria-hidden="true">${speakerIcon}</span>`:''}`:q.soundMatch?`<span class="learning-match-speaker is-sound" aria-hidden="true">${speakerIcon}</span><span class="learning-match-label">${activityFeedbackText('Son','Sound','Laut')} ${q.order.indexOf(pair.id)+1}</span>`:picture?`<span class="learning-match-picture" aria-hidden="true">${picture}</span>`:`<span class="learning-match-label"${q.tamilRight?' lang="ta"':''}>${activityEscape(meaning)}</span>`}${graded&&linked?`<span class="learning-match-verdict"><span aria-hidden="true">${correct?'✓':'×'}</span> ${verdict(correct)}</span>`:selected?`<span class="learning-match-selected" aria-hidden="true">${activityFeedbackText('Sélectionné','Selected','Ausgewählt')}</span>`:''}</button>`
    // Sound tiles: the speaker sits inside the tile (tapping it plays the sound and links it).
    return markup
  }
  const count = Object.keys(r.links).length
  const correctCount = graded ? q.pairs.filter(pair => r.links[pair.id] === pair.id).length : 0
  const message = graded
    ? activityFeedbackText(`${correctCount}/${q.pairs.length} paires correctes. Une croix indique une paire à corriger.`, `${correctCount}/${q.pairs.length} pairs correct. A cross marks a pair to try again.`, `${correctCount}/${q.pairs.length} Paare richtig. Ein Kreuz markiert ein Paar zum Korrigieren.`)
    : activityFeedbackText(`${count}/${q.pairs.length} paires reliées`, `${count}/${q.pairs.length} pairs linked`, `${count}/${q.pairs.length} Paare verbunden`)
  return `<div class="learning-match" role="group" aria-label="${activityFeedbackText('Associer les deux colonnes','Match the two columns','Verbinde die beiden Spalten')}"><div>${q.pairs.map(pair=>tile(pair,'left',r.links[pair.id]!==undefined?pair.id:undefined)).join('')}</div><div>${q.order.map(id=>tile(q.pairs.find(pair=>pair.id===id),'right',Object.keys(r.links).find(key=>r.links[key]===id))).join('')}</div></div>${graded?`<p class="learning-fine learning-match-status" role="status">${message}</p>`:`<p class="learning-match-stars" role="status" aria-label="${activityEscape(message)}">${q.pairs.map((_,i)=>`<span class="${i<count?'is-on':''}" aria-hidden="true">★</span>`).join('')}</p>`}`
}
// Coloured lines between linked tiles (10 Nov 2026 redesign). Redrawn after every render and resize.
function drawMatchLines() {
  if (typeof document === 'undefined') return
  document.querySelectorAll('.learning-match').forEach(board => {
    board.querySelector(':scope > svg.learning-match-lines')?.remove()
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('class', 'learning-match-lines'); svg.setAttribute('aria-hidden', 'true')
    const box = board.getBoundingClientRect()
    board.querySelectorAll('.learning-match-tile.is-linked[data-activity="left"]').forEach(left => {
      const right = board.querySelector(`.learning-match-tile.is-linked[data-activity="right"][data-association="${left.dataset.association}"]`)
      if (!right) return
      const a = left.getBoundingClientRect(), b = right.getBoundingClientRect()
      const x1 = a.right - box.left, y1 = a.top + a.height / 2 - box.top, x2 = b.left - box.left, y2 = b.top + b.height / 2 - box.top, mx = (x1 + x2) / 2
      const ink = getComputedStyle(left).getPropertyValue('--pair-ink').trim() || '#395caa'
      svg.insertAdjacentHTML('beforeend', `<path d="M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="6" fill="${ink}"/><circle cx="${x2}" cy="${y2}" r="6" fill="${ink}"/>`)
    })
    board.prepend(svg)
  })
}
if (typeof window !== 'undefined' && typeof MutationObserver === 'function' && typeof document !== 'undefined') {
  let matchLineFrame = 0
  const queueMatchLines = () => { cancelAnimationFrame(matchLineFrame); matchLineFrame = requestAnimationFrame(drawMatchLines) }
  new MutationObserver(mutations => { if (mutations.some(m => !(m.target instanceof SVGElement))) queueMatchLines() }).observe(document.documentElement, { childList: true, subtree: true })
  window.addEventListener('resize', queueMatchLines)
}
function activityHeader(context, total, intro = false) {
  const close = context.exam ? "home" : "path"
  return `<header class="lesson-top"><button class="icon-button" type="button" data-go="${close}" aria-label="Quitter l’activité">×</button>${progressBar(intro ? 0 : state.lesson / total * 100, intro ? "Découvrir la leçon" : `Activité ${state.lesson + 1} sur ${total}`, "lesson-progress")}<button class="lesson-hearts" type="button" data-modal="hearts" aria-label="${livesText()} cœurs restants"><span class="lesson-heart-symbol" aria-hidden="true">♥</span><span class="lesson-heart-count">${livesText()}</span></button></header>`
}
function villageStudy(context) {
  const stage = context.stage
  const pack = learning.pack(context.villageIndex)
  const family = ['அம்மா','அப்பா'].every(word => stage.items.some(item => item.ta === word)) && typeof familyLearningDiagram === 'function' ? familyLearningDiagram() : ''
  return `<div class="app-view page-lesson learning-page">${statusBar()}${activityHeader(context,3,true)}<div class="learning-kicker">VILLAGE ${context.villageIndex + 1} <span>LEÇON ${context.node.stage+1}/10</span></div><h1>${activityEscape(stage.lesson)}</h1><p class="learning-lead">${activityEscape(stage.objective)}</p>${coach("hint", "D’abord, observe les exemples. Ensuite, à toi de relier, de compléter et de reconstruire.", {compact:true,label:"On apprend ensemble"})}
    ${family}<section class="study-card"><span class="eyebrow">LES MODÈLES À CONNAÎTRE</span>${stage.items.map(item => {
      const picture = typeof vocabularyPicture === 'function' ? vocabularyPicture(item.ta) : ''
      const audio = typeof commercialTamilAudioAvailable === 'function' && commercialTamilAudioAvailable(item.ta)
      return `<article class="study-word${picture ? ' has-picture' : ''}">${picture ? `<span class="study-word-picture" aria-hidden="true">${picture}</span>` : ''}<div class="study-word-copy"><strong lang="ta">${activityEscape(item.ta)}</strong><small lang="ta-Latn" translate="no">${activityEscape(tamilToPhonetic(item.ta))}</small><p>${activityEscape(item.fr)}</p></div>${audio ? `<button class="study-listen" type="button" data-speak="${activityEscape(item.ta)}" aria-label="${activityEscape(audioLabel(item.ta))}">${speakerIcon}</button>` : ''}</article>`
    }).join("")}${stage.note ? `<aside class="study-rule">${activityEscape(stage.note)}</aside>` : ""}</section>
    <details class="study-more"><summary>Préparer le défi du village <span aria-hidden="true">+</span></summary><h2>${activityEscape(pack.title)}</h2><p>${activityEscape(pack.rule)}</p><div class="study-examples">${pack.groups.map(([text,category])=>`<p><strong lang="ta">${activityEscape(text)}</strong><span>${activityEscape(pack.categories[category])}</span></p>`).join("")}</div><p lang="ta" class="study-sentence">${activityEscape(pack.sentence[0])}</p><p>${activityEscape(pack.sentence[1])}</p><p>Tu retrouveras aussi de courts textes à lire. Les réponses seront à chercher dans le texte.</p></details>
    <button class="primary learning-start" type="button" data-activity="start">J’ai lu, je m’entraîne <span aria-hidden="true">→</span></button><p class="learning-fine">Tu peux relire les modèles pendant les entraînements.</p></div>`
}
function activityBody(q,r,disabled,feedback = null) {
  if(q.type==='vgame'&&typeof villageGameMarkup==='function')return villageGameMarkup(q)
  // A French clue (the meaning) when no drawing exists for the word.
  if(q.clue&&!q.picture)return `<p class="learning-clue">${activityEscape(translateUiText(q.clue))}</p>`+activityBody({...q,clue:null},r,disabled,feedback)
  if(q.wordGrid)return `${q.picture?`<figure class="learning-picture-clue" aria-label="${activityEscape(translateUiText(q.meaning||''))}">${vocabularyPicture(q.picture)}</figure>`:''}<div class="learning-wordgrid" role="grid" style="--grid:${q.gridSize}" aria-label="${activityFeedbackText('Grille de lettres','Letter grid','Buchstabengitter')}">${q.cells.map(cell=>{const selected=r.order.includes(cell.id);const step=r.order.indexOf(cell.id)+1;return `<button type="button" role="gridcell" data-activity="${selected?'remove':'add'}" data-value="${activityEscape(cell.id)}" aria-pressed="${selected}" ${disabled}><span lang="ta">${activityEscape(cell.text)}</span>${selected?`<b aria-hidden="true">${step}</b>`:''}</button>`}).join('')}</div><p class="learning-fine">${activityFeedbackText('Touche les lettres du mot dans l’ordre. Touche encore une lettre pour l’enlever.','Tap the letters of the word in order. Tap a letter again to remove it.','Tippe die Buchstaben des Wortes der Reihe nach an. Tippe erneut, um einen zu entfernen.')}</p>`
  if(q.modelWord&&!q.picture)return `<p class="learning-picture-word preschool-word-model" lang="ta">${activityEscape(q.modelWord)}</p>`+activityBody({...q,modelWord:null},r,disabled,feedback)
  if(q.picture) return `<figure class="learning-picture-clue" aria-label="${activityEscape(translateUiText(q.meaning||''))}">${vocabularyPicture(q.picture)}</figure>` + activityBody({...q,picture:null},r,disabled,feedback)
  if(q.imageOptions) return `${q.display?`<p class="learning-picture-word" lang="ta">${activityEscape(q.display)}</p>`:''}<div class="learning-image-options">${q.options.map(value=>`<button type="button" class="learning-tile${r.wrong===value?' is-wrong':''}${feedback==='correct'&&value===q.target?' is-right':''}" data-activity="pick" data-value="${activityEscape(value)}" aria-pressed="${r.value===value}" aria-label="${activityEscape(q.optionLabels?.[value]||value)}" ${disabled}>${vocabularyPicture(value)}${feedback==='correct'&&value===q.target?`<span class="learning-image-caption" lang="ta">${activityEscape(value)}</span>`:''}</button>`).join('')}</div>`
  if (q.type === 'memory') return villageMemoryBody(q,r,disabled)
  if (q.type === 'listen') return `<div class="village-audio-prompt"><button type="button" class="listen-button" data-speak="${activityEscape(q.audio)}" aria-label="Écouter le message">${speakerIcon}<span>Écouter le message</span></button></div>` + activityBody({...q,type:q.tokens?'build':'select'},r,disabled,feedback)
  const button = (text, action, value, extra="") => `<button type="button" class="learning-tile" data-activity="${action}" data-value="${activityEscape(value)}" ${disabled} ${extra}>${activityEscape(text)}</button>`
  if(q.paint)return activityColoringBody(q,r,disabled)
  if(q.type==='hunt')return `<div class="learning-word-hunt" lang="ta">${q.passage.split(/\s+/).map(word=>button(word,'pick',learning.normalize(word),`aria-pressed="${r.value===learning.normalize(word)}"`)).join(' ')}</div><p class="learning-fine">${activityFeedbackText('Touche le mot dans le texte pour l’entourer.','Tap the word in the text to circle it.','Tippe auf das Wort im Text, um es zu markieren.')}</p>`
  if(q.journey)return activityJourneyBody(q,r,disabled)
  if (q.type === "match") return activityMatchBody(q,r,disabled,feedback)
  if (q.type === "build" && q.slots) {
    const slots=q.tokens.map((_,k)=>{const id=r.order[k],t=id!==undefined?q.tokens.find(x=>x.id===id):null;return `<button type="button" class="learning-slot${t?' is-filled':''}${r.wrong&&t?' is-wrong':''}${feedback==='correct'?' is-right':''}" data-activity="remove" data-value="${t?activityEscape(t.id):''}" ${t?'':'disabled'} ${disabled} aria-label="${k+1}"><em>${k+1}</em>${t?`<b lang="ta">${activityEscape(t.text)}</b>${feedback==='correct'&&t.num!==undefined?`<i>${t.num}</i>`:''}`:''}</button>`}).join('')
    const slotPicture = q.wordSlots && q.picture && typeof vocabularyPicture === 'function' ? vocabularyPicture(q.picture) : ''
    return `${slotPicture?`<div class="learning-slot-picture" aria-hidden="true">${slotPicture}</div>`:''}${q.wordSlots?'':`<div class="learning-slot-legend"><span>${activityFeedbackText('plus petit','smallest','am kleinsten')}</span><span aria-hidden="true">→</span><span>${activityFeedbackText('plus grand','biggest','am größten')}</span></div>`}<div class="learning-slots${q.wordSlots?' is-words':''}" style="--slots:${q.tokens.length}">${slots}</div>${r.wrong?`<p class="learning-slot-retry" role="status">${activityFeedbackText('Pas tout à fait. Touche une case pour la vider.','Not quite. Tap a box to empty it.','Noch nicht ganz. Tippe auf ein Feld, um es zu leeren.')}</p>`:''}<div class="learning-bank" lang="ta">${q.tokens.map(t=>button(t.text,'add',t.id,r.order.includes(t.id)?'disabled aria-hidden="true" style="visibility:hidden"':'')).join('')}</div>`
  }
  if (q.type === "build") {
    const tokenButton=(token,action)=>token.picture ? `<button type="button" class="learning-tile learning-picture-token" data-activity="${action}" data-value="${activityEscape(token.id)}" aria-label="${token.amount} ${activityFeedbackText('objets','objects','Objekte')}" ${disabled} ${action==='add'&&r.order.includes(token.id)?'disabled style="visibility:hidden"':''}><span class="learning-picture-quantity" aria-hidden="true">${Array.from({length:token.amount},()=>vocabularyPicture(token.picture)).join('')}</span><small>${token.amount}</small></button>` : token.number?`<button type="button" class="learning-tile preschool-number-token" data-activity="${action}" data-value="${activityEscape(token.id)}" ${disabled} ${action==='add'&&r.order.includes(token.id)?'disabled aria-hidden="true" style="visibility:hidden"':''}><b>${token.number}</b><span lang="ta">${activityEscape(token.text)}</span></button>`:button(token.text,action,token.id,action==='add'&&r.order.includes(token.id)?'disabled aria-hidden="true" style="visibility:hidden"':'');
    return `<div class="learning-answer-zone" aria-label="Ta réponse" lang="ta">${r.order.length?r.order.map(id=>tokenButton(q.tokens.find(t=>t.id===id),"remove")).join(""):`<span class="learning-placeholder" lang="${state.settings.language}">${activityEscape(translateUiText('Touche les blocs dans le bon ordre…'))}</span>`}</div><div class="learning-bank" lang="ta">${q.tokens.map(t=>tokenButton(t,"add")).join("")}</div><p class="learning-fine">Touche un bloc de ta réponse pour le remettre dans la réserve.</p>`
  }
  if (q.type === "gap" && q.tiles) { const audio=typeof commercialTamilAudioAvailable==='function'&&q.hiddenModel&&commercialTamilAudioAvailable(q.hiddenModel); return `${audio?`<p class="learning-say-row"><button type="button" class="learning-say" data-speak="${activityEscape(q.hiddenModel)}">${speakerIcon}<span>${activityFeedbackText('Écouter le mot','Listen to the word','Wort anhören')}</span></button></p>`:''}<div class="learning-word-tiles" lang="ta">${q.parts.map((part,i)=>i===q.hole?`<span class="learning-letter is-hole${feedback==='correct'?' is-right':''}">${feedback==='correct'?activityEscape(part):'?'}</span>`:`<span class="learning-letter">${activityEscape(part)}</span>`).join('')}</div>${q.hiddenModel?`<details class="learning-model-toggle"><summary>${activityFeedbackText('Voir le modèle','Show the model','Vorlage zeigen')}</summary><b lang="ta">${activityEscape(q.hiddenModel)}</b></details>`:''}<div class="learning-gap-options" lang="ta">${q.options.map(value=>`<button type="button" class="learning-tile${r.wrong===value?' is-wrong':''}" data-activity="pick" data-value="${activityEscape(value)}" ${disabled}>${activityEscape(value)}</button>`).join('')}</div>` }
  if (q.type === "gap") return `<p class="learning-cloze" lang="ta">${q.parts.map((part,i)=>i===q.hole?`<span class="learning-hole">${activityEscape(r.value||"…")}</span>`:activityEscape(part)).join(q.words?" ":"")}</p><div class="learning-bank" lang="ta">${q.options.map(value=>button(value,"pick",value,`aria-pressed="${r.value===value}"`)).join("")}</div>`
  if (q.type === "odd") { const solved=feedback==='correct', others=q.options.filter(v=>v!==q.target), same=others.length&&others.every(v=>v===others[0])?others[0]:null; return `<div class="learning-odd-grid${solved?' is-solved':''}" lang="ta">${q.options.map(value=>{const cls=solved?(value===q.target?' is-right':' is-same'):'';return q.pictureOptions?`<button class="learning-tile${cls}" data-activity="pick" data-value="${activityEscape(value)}" type="button" aria-pressed="${r.value===value}" aria-label="${activityEscape(q.optionLabels[value])}" ${disabled}>${vocabularyPicture(value)}</button>`:button(value,"pick",value,`aria-pressed="${r.value===value}" data-odd="${cls.trim()}"`)}).join("")}</div>${solved?`<p class="learning-odd-why" role="status">${same&&!q.pictureOptions?activityFeedbackText(`${q.target} est différent : les autres sont tous ${same}.`,`${q.target} is different: the others are all ${same}.`,`${q.target} ist anders: die anderen sind alle ${same}.`):activityFeedbackText(`${q.optionLabels?.[q.target]||q.target} est l’intrus.`,`${q.optionLabels?.[q.target]||q.target} is the odd one out.`,`${q.optionLabels?.[q.target]||q.target} ist anders.`)}</p>`:r.wrong?`<p class="learning-odd-retry" role="status">${activityFeedbackText('Non, celle-là ressemble à d’autres. Cherche celle qui est différente.','No, that one matches others. Look for the different one.','Nein, dieses gleicht anderen. Such das andere.')}</p>`:`<p class="learning-fine">${activityFeedbackText('Trois cases se ressemblent. Une seule est différente.','Three tiles match. Only one is different.','Drei Felder sind gleich. Nur eines ist anders.')}</p>`}` }
  if (false) return `<div class="learning-odd-grid" lang="ta">${q.options.map(value=>q.pictureOptions?`<button class="learning-tile" data-activity="pick" data-value="${activityEscape(value)}" type="button" aria-pressed="${r.value===value}" aria-label="${activityEscape(q.optionLabels[value])}" ${disabled}>${vocabularyPicture(value)}</button>`:button(value,"pick",value,`aria-pressed="${r.value===value}"`)).join("")}</div><p class="learning-fine">${activityFeedbackText('Trois cases se ressemblent. Une seule est différente.','Three tiles match. Only one is different.','Drei Felder sind gleich. Nur eines ist anders.')}</p>`
  if (q.type === "pattern") { const kinds=[...new Set([...q.sequence,q.target])], tone=v=>`tone-${Math.max(0,kinds.indexOf(v))%4}`, solved=feedback==='correct'; return `<div class="learning-pattern" lang="ta"><div class="learning-pattern-row">${q.sequence.map(value=>`<span class="${tone(value)}">${activityEscape(value)}</span>`).join('')}<span class="learning-pattern-hole${solved?' is-filled '+tone(q.target):''}">${activityEscape(solved?q.target:'?')}</span></div><div class="learning-bank learning-signs">${q.options.map(value=>button(value,"pick",value,`aria-pressed="${r.value===value}" data-odd="${r.wrong===value?'is-wrong':''}"`)).join("")}</div></div>` }
  if (q.type === "count" && q.digit) { const audioOk=v=>typeof commercialTamilAudioAvailable==='function'&&commercialTamilAudioAvailable(v); return `<div class="learning-count-digit" aria-label="${activityEscape(String(q.amount))}"><span>${q.amount}</span>${q.caption?`<small>${activityEscape(q.caption)}</small>`:''}</div><div class="learning-count-choices">${q.options.map(value=>`<div class="learning-count-choice"><button type="button" class="learning-tile${r.wrong===value?' is-wrong':''}${feedback==='correct'&&value===q.target?' is-right':''}" data-activity="pick" data-value="${activityEscape(value)}" aria-pressed="${r.value===String(value)}" lang="ta" ${disabled}>${activityEscape(value)}</button>${audioOk(value)?`<button type="button" class="learning-count-listen" data-speak="${activityEscape(value)}" aria-label="${activityEscape(audioLabel(value))}">${speakerIcon}<span>${activityFeedbackText('écouter','listen','anhören')}</span></button>`:''}</div>`).join('')}</div>` }
  if (q.type === "count") { const groups=Array.isArray(q.groups)&&q.groups.length?q.groups:[{item:q.item,amount:q.amount}], shown=groups.reduce((sum,g)=>sum+g.amount,0); return `<div class="learning-count-scene ${shown>6?'is-many':''} ${q.groups?'has-packs':''}" aria-label="${activityEscape(q.prompt)}"><div class="learning-count-items">${groups.map(group=>{const picture=typeof vocabularyPicture==='function'?vocabularyPicture(group.item):'';return Array.from({length:group.amount},()=>group.kind==='ten'?`<span class="learning-count-pack" aria-hidden="true"><b>10</b><i>${'<s></s>'.repeat(10)}</i></span>`:`<span aria-hidden="true">${picture||`<b ${group.item==='★'?'class="preschool-count-star"':'lang="ta"'}>${activityEscape(group.item)}</b>`}</span>`).join('')}).join('')}</div></div><div class="learning-bank learning-count-options">${q.options.map(value=>button(value,"pick",value,`aria-pressed="${r.value===String(value)}"`)).join("")}</div>` }
  if (q.type === "path") return `<div class="learning-path" role="grid" aria-label="${activityFeedbackText('Petit chemin de signes','Little sign path','Kleiner Zeichenweg')}">${q.cells.map(cell=>{const selected=r.order.includes(cell.id);const step=r.order.indexOf(cell.id)+1;return `<button type="button" role="gridcell" data-activity="${selected?'remove':'add'}" data-value="${activityEscape(cell.id)}" aria-pressed="${selected}" ${disabled}><span lang="ta">${activityEscape(cell.text)}</span>${selected?`<b aria-hidden="true">${step}</b>`:''}</button>`}).join('')}</div><p class="learning-fine">${activityFeedbackText('Pars du drapeau et touche les mêmes signes jusqu’à l’arrivée.','Start at the flag and tap the matching signs to the finish.','Starte bei der Fahne und tippe bis zum Ziel auf dieselben Zeichen.')}</p>`
  if (q.type === "select" && q.sentences) return `<blockquote class="learning-passage learning-long-passage" lang="ta">${activityEscape(q.passage)}</blockquote><div class="learning-sentence-options" ${q.optionLang?`lang="${q.optionLang}"`:'lang="ta"'}>${q.options.map(value=>button(value,"pick",value,`aria-pressed="${r.value===value}"`)).join("")}</div>`
  if (q.type === "select" && q.compare) { const solved=feedback==='correct'; return `<div class="learning-compare">${q.options.map(v=>{const len=q.lengths?.[v];return `<button type="button" class="learning-compare-card${r.wrong===v?' is-wrong':''}${solved&&v===q.target?' is-right':''}" data-activity="pick" data-value="${activityEscape(v)}" ${disabled}><b lang="ta">${activityEscape(v)}</b>${len?`<span class="learning-compare-bar is-${len}" aria-hidden="true"></span><small>${len==='short'?activityFeedbackText('court','short','kurz'):activityFeedbackText('long','long','lang')}</small>`:''}</button>`}).join('')}</div>${r.wrong&&!solved?`<p class="learning-odd-retry" role="status">${activityFeedbackText('Réécoute bien la durée du son.','Listen again to how long the sound lasts.','Hör noch einmal auf die Länge des Lauts.')}</p>`:''}` }
  if (q.type === "select") return `<div class="learning-bank learning-signs" lang="ta">${q.options.map(value=>button(value,"pick",value,`aria-pressed="${r.value===value}"`)).join("")}</div>`
  if (q.type === "sort" && q.baskets) { const left=q.cards.filter(c=>r.groups[c.id]===undefined); return `<div class="learning-sort-cards">${left.map(c=>`<button type="button" class="learning-sort-card${r.left===c.id?' is-selected':''}${r.wrong===c.id?' is-wrong':''}" data-activity="left" data-value="${activityEscape(c.id)}" aria-pressed="${r.left===c.id}" aria-label="${activityEscape(c.text)}" ${disabled}>${vocabularyPicture(c.picture||c.text)}</button>`).join('')}</div><div class="learning-baskets">${q.categories.map((cat,i)=>`<button type="button" class="learning-basket basket-${i}${r.left?' is-ready':''}" data-activity="sort" data-value="${activityEscape(r.left||'')}" data-category="${i}" ${disabled}><span class="learning-basket-name">${activityEscape(cat)}${q.basketWords?.[i]?`<small lang="ta">${activityEscape(q.basketWords[i])}</small>`:''}</span><span class="learning-basket-in" aria-hidden="true">${q.cards.filter(c=>r.groups[c.id]===i).map(c=>vocabularyPicture(c.picture||c.text)).join('')}</span></button>`).join('')}</div>` }
  if (q.type === "sort") return `<div class="learning-sort">${q.cards.map(card=>`<div class="learning-sort-row"><strong lang="ta">${card.picture?vocabularyPicture(card.picture):card.shape?`<span class="learning-shape shape-${activityEscape(card.shape)} shape-${activityEscape(card.color)}" aria-label="${activityEscape(card.text)}"></span>`:activityEscape(card.text)}</strong><div>${q.categories.map((cat,index)=>`<button type="button" data-activity="sort" data-value="${card.id}" data-category="${index}" aria-pressed="${r.groups[card.id]===index}" ${disabled}>${activityEscape(cat)}</button>`).join("")}</div></div>`).join("")}</div>`
  if (q.type === "read") return `<blockquote class="learning-passage" lang="ta">${activityEscape(q.passage)}</blockquote><label class="learning-input-label" for="learning-response">Ta réponse en tamoul</label><input id="learning-response" lang="ta" class="learning-input" data-activity-input value="${activityEscape(r.text)}" autocomplete="off" autocapitalize="off" spellcheck="false" ${disabled}><div class="learning-bank learning-reading-bank" lang="ta">${q.tokens.map(value=>button(value,"word",value)).join("")}</div><button class="learning-text-button" type="button" data-activity="clear" ${disabled}>Effacer ma réponse</button>`
  if (q.type === "write") return `<p class="learning-note">Atelier libre · pas de note automatique. Ton brouillon est enregistré sur cet appareil.</p><label class="learning-input-label" for="learning-response">Mon texte en tamoul</label><textarea id="learning-response" lang="ta" class="learning-input learning-draft" data-activity-input maxlength="6000" spellcheck="false" ${disabled}>${activityEscape(r.text)}</textarea><div class="writing-guide"><p class="writing-count"><b data-word-count>${writingWordCount(r.text)}</b>${q.minWords?`<span data-word-goal="${q.minWords}"> / ${q.minWords}</span>`:''}<span>mots</span></p>${q.minWords?`<span class="writing-meter" aria-hidden="true"><i data-word-meter style="width:${Math.min(100,Math.round(writingWordCount(r.text)/q.minWords*100))}%"></i></span>`:''}<details class="writing-plan"><summary>Mon plan en 5 étapes</summary><ol><li><strong lang="ta">முன்னுரை</strong><span>Présente le sujet en 2 ou 3 phrases.</span></li><li><strong>Idée 1</strong><span>Une idée et un exemple.</span><em lang="ta">முதலில்…</em></li><li><strong>Idée 2</strong><span>Une autre idée et un exemple.</span><em lang="ta">மேலும்…</em></li><li><strong>Idée 3</strong><span>Une dernière idée ou une difficulté.</span><em lang="ta">ஆனால்… · அதுமட்டுமன்றி…</em></li><li><strong lang="ta">முடிவுரை</strong><span>Redis ton avis en une ou deux phrases.</span><em lang="ta">ஆகவே… · இறுதியாக…</em></li></ol></details>${q.words?.length?`<div class="writing-words"><span>Mots utiles</span><div lang="ta">${q.words.map(w=>`<b>${activityEscape(w)}</b>`).join('')}</div></div>`:''}</div><details class="study-more"><summary>Une piste pour commencer</summary><p lang="ta" class="study-sentence">${activityEscape(q.model)}</p><p>C’est un début de texte, pas un corrigé complet.</p></details><div class="learning-checklist">${q.checklist.map((text,index)=>`<button type="button" data-activity="selfcheck" data-value="${index}" role="checkbox" aria-checked="${r.checks.includes(index)}" ${disabled}><b aria-hidden="true">${r.checks.includes(index)?"✓":"○"}</b><span>${activityEscape(text)}</span></button>`).join("")}</div>`
  return ""
}
function activityGameHeading(title,prompt,topic,tapAnswer=false) {
  let clue=translateUiText(prompt)
  if(tapAnswer)clue=state.settings.language==='de'?clue.replace(/\bSchreibe\b/g,'Tippe auf').replace(/ ab\./g,'.'):state.settings.language==='en'?clue.replace(/\bCopy\b/g,'Tap'):clue.replace(/\bRecopie\b/g,'Touche')
  return `<header class="play-game-heading"><div><span class="play-game-topic">${activityEscape(translateUiText(topic))}</span><h1>${activityEscape(translateUiText(title))}</h1><p>${activityEscape(clue)}</p></div>${mascot('hint','play-game-mascot','')}</header>`
}
function activityColoringBody(q,r,disabled) {
  const color=r.value||'0'
  return `<div class="learning-coloring"><p class="learning-fine">${activityFeedbackText('Choisis une couleur. Colorie chaque pétale comme son petit point.','Choose a colour. Paint each petal to match its little dot.','Wähle eine Farbe. Male jedes Blütenblatt wie seinen kleinen Punkt aus.')}</p><div class="learning-palette" role="group" aria-label="${activityFeedbackText('Palette de couleurs','Colour palette','Farbpalette')}">${q.palette.map((hex,i)=>`<button type="button" data-activity="pick" data-value="${i}" aria-pressed="${color===String(i)}" aria-label="${activityEscape(translateUiText(q.categories[i]))}" style="--paint:${hex}" ${disabled}><span aria-hidden="true"></span><small>${activityEscape(translateUiText(q.categories[i]))}</small></button>`).join('')}</div><div class="learning-paint-flower">${q.cards.map((card,i)=>`<button type="button" class="learning-petal petal-${i}" data-activity="sort" data-value="${card.id}" data-category="${color}" aria-label="${activityFeedbackText('Pétale','Petal','Blütenblatt')} ${i+1}: ${activityEscape(translateUiText(q.categories[card.category]))}" style="--petal:${q.palette[r.groups[card.id]]||'var(--card)'};--model:${q.palette[card.category]}" ${disabled}><span aria-hidden="true"></span></button>`).join('')}<span class="learning-flower-face" aria-hidden="true">☺</span></div><p class="learning-fine" role="status">${Object.keys(r.groups).length}/${q.cards.length} ${activityFeedbackText('pétales coloriés','petals coloured','Blütenblätter ausgemalt')}</p></div>`
}
function activityJourneyBody(q,r,disabled) {
  const position=r.order.length?r.order[r.order.length-1]:null
  return `<div class="learning-journey"><span class="learning-journey-start" aria-hidden="true">${mascot('welcome','','')}</span><div class="learning-path" role="group" aria-label="${activityFeedbackText('Le petit sentier','The little trail','Der kleine Pfad')}">${q.cells.map(cell=>{const selected=r.order.includes(cell.id);return `<button type="button" data-activity="${selected?'remove':'add'}" data-value="${cell.id}" aria-pressed="${selected}" class="${position===cell.id?'is-here':''}" ${disabled}><span lang="ta">${activityEscape(cell.text)}</span>${selected?`<b aria-hidden="true">${r.order.indexOf(cell.id)+1}</b>`:''}</button>`}).join('')}</div><span class="learning-journey-goal" aria-hidden="true">★</span></div><p class="learning-fine">${activityFeedbackText('Aide Thimoli à rejoindre l’étoile en suivant le même signe.','Help Thimoli reach the star by following the same character.','Hilf Thimoli, dem gleichen Zeichen bis zum Stern zu folgen.')}</p>`
}
// Village exercises: livelier games for the youngest levels, and from the
// second lesson on, one "On révise" round that brings back the words of the
// earlier lessons of the same village. Same Valar level, no harder content.
function villageTrain(items,id,seed) {
  const groups=[alphabetGroups.vowels,alphabetGroups.consonants].map(group=>group.map(x=>x.letter))
  const kind=['vowels','consonants'][groups.findIndex(group=>items.every(item=>group.includes(item.ta)))]
  return kind?kidTrain(id,{kind,items},seed):null
}
function villageEnhance(questions,context) {
  if(context.exam||!context.node||context.node.type!=='exercise'||!context.stage)return questions
  const v=context.villageIndex,si=context.node.stage,ex=context.node.exercise,items=context.stage.items
  const seed=v*113+si*17+ex+(state.lessonRun?.shuffleSeed||0)
  const out=questions.map(q=>{
    const heard=items.filter(x=>kidAudio(x.ta))
    if(q.type==='odd'&&heard.length)return {...kidBubbles(q.id+'-bubbles',items,[heard[seed%heard.length].ta],seed,false),hint:'',explanation:'Tu as éclaté toutes les bonnes bulles.'}
    if(q.type==='pattern')return villageTrain(items,q.id+'-train',seed)||q
    if(q.type==='listen'&&!q.tokens&&v<=1&&kidAudio(q.target)&&items.some(x=>x.ta===q.target))return {...kidFeed(q.id+'-feed',items,q.target,seed),hint:'',explanation:q.explanation}
    return q
  })
  if(si>0&&ex>=1) {
    // Exercises 2 and 3 both get a review: give each one other words (they used to repeat the same four).
    const seen=new Set(items.map(x=>x.ta)),pool=[]
    for(const stage of villageStages(v).slice(0,si).reverse())for(const item of stage.items)if(!seen.has(item.ta)){seen.add(item.ta);pool.push(item)}
    const turn=Math.max(0,ex-1),old=pool.length>=4?pool.slice(turn*2,turn*2+2):pool.slice(0,2)
    const mine=items.length>=4?items.slice(turn*2,turn*2+2):items.slice(0,2)
    if(old.length===2&&mine.length===2) {
      const pairs=learning.shuffle([...mine,...old],seed+809).map((item,i)=>({...item,id:String(i)}))
      const review={type:'match',review:true,id:`v${v+1}-s${si+1}-e${ex+1}-review`,title:'On révise',prompt:'Les mots de cette leçon et ceux des leçons d’avant : relie chaque mot tamoul à son sens.',pairs,order:learning.shuffle(pairs.map(p=>p.id),seed+811),hint:'Commence par les mots des leçons d’avant : tu les connais déjà.',explanation:'Les anciens mots reviennent pour que tu ne les oublies pas.'}
      const at=out.findIndex(q=>q.type==='write')
      at<0?out.push(review):out.splice(at,0,review)
    }
  }
  return out
}
function activitySettle(q,r,correct) {
  ensureLessonRun()
  state.questionAttempts++
  state.lessonRun.totalChecks++
  state.feedback=correct?"correct":"wrong"
  if (correct) { state.lessonRun.correctAnswers++; if (state.questionAttempts===1&&!r.helpUsed) state.lessonRun.firstTryCorrect++ }
  else {
    state.lessonRun.wrongAnswers++
    if (!state.heartLostThisQuestion) { loseHeart(); state.heartLostThisQuestion=true }
  }
  recordAnswer(q, q.type==="match"?JSON.stringify(r.links):q.type==="sort"?JSON.stringify(r.groups):q.type==='bubbles'?JSON.stringify(r.order):learning.answerText(q,r),correct)
  playFeedbackTone(correct)
}
function villageBulbSheet() { return '' }
function interactiveLesson(q, context, total) {
  const r = activityResponse(q)
  const exam = Boolean(context.exam || context.node?.type === "evaluation")
  const feedback = state.feedback
  const isReviewed = feedback === "reviewed"
  const isCorrect = feedback === "correct"
  const isWrong = feedback === "wrong"
  // First miss: no solution shown, the child tries again. Second miss: the answer is shown and the lesson moves on.
  const firstMiss = isWrong && !exam && (state.questionAttempts || 0) < 2
  const lastMiss = isWrong && !exam && !firstMiss
  const disabled = feedback ? "disabled" : ""
  const title = exam ? "Mise à l’épreuve" : context.stage?.title || "À toi de jouer"
  const kidGame = ['bubbles','feed','train','vgame'].includes(q.type)
  const submitText = q.type === "write" ? "Terminer mon auto-évaluation" : q.type === 'memory' ? 'Valider mes paires' : "Vérifier ma réponse"
  return `<div class="app-view page-lesson learning-page child-exercise">${statusBar()}${activityHeader(context,total)}<div class="learning-kicker">${exam ? "ÉVALUATION" : "VILLAGE "+(context.villageIndex+1)} <span>${state.lesson+1}/${total} ACTIVITÉS</span></div>${activityGameHeading(q.title,q.prompt,title,q.type==='hunt')}<div class="kid-tools"><button class="kid-say" type="button" data-activity="say" aria-label="Écouter la consigne">${speakerIcon}<span>Consigne</span></button>${q.review?'<span class="village-review-tag">Révision</span>':''}</div>
    ${exam ? '<p class="learning-note">Le score compte les réponses justes du premier coup, sans indice. Chaque activité vaut un point.</p>' : ""}
    <section class="learning-workspace ${isCorrect?"is-correct":isWrong?"is-wrong":""}">${kidGame&&q.type!=='vgame'?kidGameBody(q,r,{feedback},'activity'):kidHideHinted(activityBody(q,r,disabled,feedback),q,r)}</section>${isCorrect?kidConfetti():''}
    ${state.showHint && !feedback ? `<aside class="learning-hint"><strong>Un coup de pouce</strong><p>${activityEscape(q.hint)}</p></aside>`:""}
    ${!feedback?`<div class="learning-actions">${!exam && !['write','read','vgame'].includes(q.type)?`<button class="secondary village-bulb" type="button" data-activity="bulb" ${(state.lessonRun?.hints||0)>=villageHintLimit()?'disabled':''}>${typeof kuralBulbIcon==='string'?kuralBulbIcon:'💡'}<span>Indice</span><b class="village-bulb-count" aria-label="${villageHintLimit()-(state.lessonRun?.hints||0)} / ${villageHintLimit()}">${villageHintLimit()-(state.lessonRun?.hints||0)}</b></button>`:""}${kidGame?'':`<button class="primary" type="button" data-activity="check" ${learning.ready(q,r)?"":"disabled"}>${submitText}</button>`}</div>`:""}${!exam && context.stage?`<details class="study-more"><summary>Revoir la leçon</summary><p>${activityEscape(context.stage.note || context.stage.objective)}</p>${activityConjugationTable(context.stage)}${context.stage.items.map(item=>`<p><strong lang="ta">${activityEscape(item.ta)}</strong> · ${activityEscape(item.fr)}</p>`).join("")}<p>${activityEscape(learning.pack(context.villageIndex).rule)}</p><p lang="ta">${activityEscape(learning.pack(context.villageIndex).sentence[0])}</p><p>${activityEscape(learning.pack(context.villageIndex).sentence[1])}</p></details>`:""}
    ${feedback?`<section class="learning-feedback ${isWrong?"is-wrong":""}" role="status"><div class="learning-feedback-heading">${mascot(isWrong?"correction":"success","learning-coach","")}<div><span class="eyebrow">${isReviewed?"AUTO-ÉVALUATION TERMINÉE":isCorrect?"BIEN JOUÉ":firstMiss?activityFeedbackText('PAS ENCORE','NOT YET','NOCH NICHT'):"ON COMPREND, PUIS ON AVANCE"}</span><h2>${isReviewed?"Ton brouillon est conservé":isCorrect?(state.questionAttempts===1&&!r.helpUsed?"Réussi du premier coup !":"Tu as trouvé !") : firstMiss?activityFeedbackText('Presque ! Essaie encore','Almost! Try again','Fast! Versuch es noch einmal'):lastMiss?activityFeedbackText('Voici la bonne réponse','Here is the right answer','Hier ist die richtige Antwort'):"Compare avec le modèle"}</h2></div></div>${firstMiss?activityFirstMissMarkup(q,r):`${!isReviewed?`<p class="learning-solution">${activitySolutionMarkup(q,r,feedback)}</p>${activityMeaningMarkup(q,feedback)}`:""}<p>${activityEscape(q.explanation)}</p>`}${isWrong && q.type==="read"?`<p class="learning-note">Recopie exactement l’extrait demandé, avec sa forme dans la phrase.</p>`:""}<button class="primary" type="button" ${firstMiss?'data-activity="retry"':'data-activity="next"'}>${firstMiss?"Je réessaie":"Continuer"} <span aria-hidden="true">→</span></button></section>`:""}
    ${villageBulbSheet()}</div>`
}
function activityHandle(target) {
  const action = target.dataset.activity
  if (!action) return false
  if (action === "start") { state.studyStarted=true; saveState(); render(); window.scrollTo(0,0); return true }
  const q = currentLessonQuestions()[state.lesson]
  if (!q?.type) return true
  const r = activityResponse(q)
  const value = target.dataset.value
  const context = currentLearningContext()
  const exam = Boolean(context.exam || context.node?.type === "evaluation")
  if (action === 'say') { kidSayInstruction(translateUiText(q.prompt)); return true }
  if (action === 'bulb') {
    // Three free hints per lesson, no ad: each one gives a single piece of the answer.
    const run = state.lessonRun || (state.lessonRun = {})
    if (!exam && !state.feedback && kidApplyHint(q, r, run, villageHintLimit())) {
      r.helpUsed = true
      if (q.type === 'memory' && r.matched.length === q.pairs.length) activitySettle(q, r, true)
      else if (q.type === 'bubbles' && kidBubbleRound(q, r) >= q.rounds.length) activitySettle(q, r, true)
      saveState()
    }
    render(); return true
  }
  if (action === 'bulb-cancel') { state.bulbAd = false; render(); return true }
  if (action === 'bulb-claim') {
    state.bulbAd = false
    if (!exam && !state.feedback && kidApplyHint(q, r, {}, Infinity)) r.helpUsed = true
    if (q.type === 'memory' && r.matched.length === q.pairs.length) activitySettle(q, r, true)
    else if (q.type === 'bubbles' && kidBubbleRound(q, r) >= q.rounds.length) activitySettle(q, r, true)
    saveState(); render(); return true
  }
  if (action === 'flip' && q.type === 'memory') return villageMemoryFlip(q,r,value)
  if ((action === 'pop' || action === 'answer') && !state.feedback && state.lives <= 0) { openModal('hearts'); return true }
  if (action === 'pop' && q.type === 'bubbles' && !state.feedback) {
    const bubble = q.bubbles.find(b => b.id === value), round = kidBubbleRound(q, r)
    if (!bubble || r.order.includes(value)) return true
    if (bubble.text === q.rounds[round]) {
      r.order.push(value); r.left = null; if (r.value === value) r.value = ''; playFeedbackTone(true)
      const next = kidBubbleRound(q, r)
      if (next >= q.rounds.length) activitySettle(q, r, true)
      else if (next > round && kidAudio(q.rounds[next])) window.setTimeout(() => speakTamil(q.rounds[next]), 450)
    } else {
      r.left = value; r.helpUsed = true; playFeedbackTone(false)
      if (!state.heartLostThisQuestion) { loseHeart(); state.heartLostThisQuestion = true }
    }
    saveState(); render(); return true
  }
  if (action === 'answer' && (q.type === 'feed' || q.type === 'train') && !state.feedback) {
    r.value = value; activitySettle(q, r, value === q.target); saveState(); render(); return true
  }
  if (action === "next") {
    if (!(state.feedback === "correct" || state.feedback === "reviewed" || state.feedback === "wrong" && (exam || (state.questionAttempts || 0) >= 2))) return true
    stopTamilAudio()
    state.lesson++; state.feedback=null; state.showHint=false; state.questionAttempts=0; state.heartLostThisQuestion=false; state.activityResponse=null
    saveState(); render(); window.scrollTo(0,0); return true
  }
  if (action === "retry") {
    if (state.feedback !== "wrong" || exam || (state.questionAttempts || 0) >= 2) return true
    stopTamilAudio()
    state.feedback=null; state.showHint=false
    r.order=[]; r.links={}; r.groups={}; r.text=""; r.value=""; r.left=null; r.flipped=[]; r.matched=[]; r.memoryPending=false; state.bulbAd=false
  } else if (state.feedback) return true
  else if (action === "left") {r.left=value;if(q&&q.type==='match'&&!q.soundMatch){const p=q.pairs.find(x=>x.id===value);if(p&&typeof commercialTamilAudioAvailable==='function'&&commercialTamilAudioAvailable(p.ta)&&typeof speakTamil==='function')speakTamil(p.ta)}}
  else if (action === "right" && q?.type === 'match' && q.soundMatch && r.left===null) { const p=q.pairs.find(x=>x.id===value); if(p&&typeof speakTamil==='function')speakTamil(p.ta) }
  else if (action === "right" && r.left!==null) {
    if (q?.type === 'match' && q.soundMatch) { const p=q.pairs.find(x=>x.id===value); if(p&&typeof speakTamil==='function')speakTamil(p.ta) }
    for (const key of Object.keys(r.links)) if (r.links[key]===value) delete r.links[key]
    r.links[r.left]=value; r.left=null
  } else if (action === "add" && !r.order.includes(value)) r.order.push(value)
  else if (action === "remove") r.order=r.order.filter(id=>id!==value)
  else if (action === "pick") r.value=value
  else if (action === "sort") r.groups[value]=Number(target.dataset.category)
  else if (action === "word") r.text=(r.text+" "+value).trim()
  else if (action === "clear") r.text=""
  else if (action === "selfcheck") r.checks=r.checks.includes(Number(value))?r.checks.filter(i=>i!==Number(value)):[...r.checks,Number(value)]
  else if (action === "check") {
    if (!learning.ready(q,r)) return true
    if (state.lives<=0) { openModal('hearts'); return true }
    ensureLessonRun()
    const correct = learning.check(q,r)
    if (correct===null) {
      state.feedback="reviewed"
      state.lessonRun.selfReviewed=(state.lessonRun.selfReviewed||0)+1
    } else activitySettle(q,r,correct)
  }
  saveState(); render(); return true
}
function activityInput(event) {
  if (!event.target.matches("[data-activity-input]") || state.feedback) return
  const q = currentLessonQuestions()[state.lesson]
  if (!q) return
  const r = activityResponse(q)
  r.text=event.target.value.slice(0,6000)
  if (q.type==="write") state.writingDrafts[q.id]=r.text
  saveState()
  const check=app.querySelector('[data-activity="check"]')
  if (check) check.disabled=!learning.ready(q,r)
}
function writingWordCount(text){return String(text||'').trim().split(/\s+/).filter(word=>/[\u0b80-\u0bff]/.test(word)).length}
document.addEventListener?.('input',event=>{
  if(!event.target.matches?.('.learning-draft'))return
  const count=writingWordCount(event.target.value),label=document.querySelector('[data-word-count]'),meter=document.querySelector('[data-word-meter]')
  if(label)label.textContent=count
  const goal=Number(document.querySelector('[data-word-goal]')?.dataset.wordGoal)
  if(meter&&goal)meter.style.width=Math.min(100,Math.round(count/goal*100))+'%'
})
