/* The illustrated world is a navigation layer, not a claim of textbook equivalence. */
function villageNextNode(index = state.currentVillage) {
  if (villageHasRunningMission(index)) return state.activePathNode
  if (state.pathProgress[index] < PATH_NODE_COUNT) return state.pathProgress[index]
  const replay = Array.from({length:40}, (_, i) => i)
  replay.sort((a,b) => (state.villagePractice[`${index}:${a}`]?.last || 0) - (state.villagePractice[`${index}:${b}`]?.last || 0))
  return replay[0]
}
function villageHasRunningMission(index = state.currentVillage) {
  return !state.examKind && Number.isInteger(state.activePathNode) && state.lessonRun && !state.lessonRun.finalized && state.lessonRun.contextKey === `path:${index}:${state.activePathNode}:${state.lessonMode}`
}
function villageMissionAction(index, node) {
  return villageHasRunningMission(index) && state.activePathNode === node ? 'data-village-resume' : `data-path-node="${node}"`
}
function villageQuestIcon(kind) {
  const shapes = {
    book: '<path fill="var(--quest-icon-fill)" d="M5 7.5c4-1.5 7-1 11 1.5 4-2.5 7-3 11-1.5V25c-4-1.5-7-1-11 1.5-4-2.5-7-3-11-1.5Z"/><path d="M5 7.5c4-1.5 7-1 11 1.5 4-2.5 7-3 11-1.5V25c-4-1.5-7-1-11 1.5-4-2.5-7-3-11-1.5Zm11 1.5v17.5M9 12l3 1M9 17l3 1M20 13l3-1M20 18l3-1"/>',
    cards: '<rect x="4" y="5" width="15" height="20" rx="4" fill="var(--quest-icon-fill)" transform="rotate(-10 11.5 15)"/><rect x="12" y="8" width="15" height="20" rx="4" fill="var(--quest-icon-paper)"/><path fill="var(--quest-icon-fill)" d="m19.5 13 1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4Z"/>',
    puzzle: '<path fill="var(--quest-icon-fill)" d="M6 8h7V6a3 3 0 0 1 6 0v2h7v7h-2a3 3 0 0 0 0 6h2v6h-7v-2a3 3 0 0 0-6 0v2H6v-7h2a3 3 0 0 0 0-6H6Z"/>',
    flag: '<path fill="var(--quest-icon-fill)" d="M9 6c5-4 9 4 16 0v13c-7 4-11-4-16 0Z"/><path d="M9 4v24M5 28h9M9 6c5-4 9 4 16 0v13c-7 4-11-4-16 0"/><path d="m14 12 2 2 4-4"/>'
  }
  return `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes[kind] || shapes.book}</svg>`
}
function villageQuestInfo(stage, slot) {
  const pictured=stage.items.some(item=>typeof vocabularyPicture==='function'&&vocabularyPicture(item.ta))
  const games = [
    {name:fq('Découvrir','Discover','Entdecken'),kind:'book',detail:fq('Observe les modèles, puis joue','Look at the examples, then play','Beispiele anschauen, dann spielen')},
    {name:fq('Les jeux d’observation','Observation games','Beobachtungsspiele'),kind:'cards',detail:pictured?fq('Paires, dessins et mots à assembler','Pairs, pictures and word puzzles','Paare, Bilder und Wortpuzzle'):fq('Paires, signes et associations','Pairs, characters and matching','Paare, Zeichen und Zuordnungen')},
    {name:fq('L’atelier des mots','Word workshop','Wortwerkstatt'),kind:'puzzle',detail:fq('Premières lettres, écoute et mots à compléter','First characters, listening and missing pieces','Erste Zeichen, Hören und fehlende Teile')},
    {name:fq('Mon mini-défi','My mini-challenge','Meine kleine Herausforderung'),kind:'flag',detail:fq('Paniers, enquête ou phrase à reconstruire','Sorting, word detective or sentence puzzle','Sortieren, Wortdetektiv oder Satzpuzzle')}
  ]
  return games[slot]
}
function villageAdventureHome() {
  const index=state.currentVillage, village=villages[index], progress=state.pathProgress[index]
  const next=villageNextNode(index), node=pathNodesFor(index)[next]
  const stage=villageStages(index)[Math.min(9,node.stage)]
  const percent=Math.round(progress/PATH_NODE_COUNT*100)
  const done=progress>=PATH_NODE_COUNT
  return `<div class="app-view page-home village-adventure">${statusBar()}<header class="va-heading"><div><span class="eyebrow">TON AVENTURE</span><h1>Mes villages</h1></div><button class="secondary" type="button" data-go="levels">La carte ↗</button></header>
    <section class="va-world"><button class="va-world-art" type="button" data-go="levels" aria-label="Voir les douze villages">${villageImage(index,'',village.name)}</button><div class="va-world-copy"><span class="eyebrow">VILLAGE ${index+1} / 12</span><h2>${village.name}</h2><p lang="ta">${village.ta}</p><span class="va-world-theme">${village.theme}</span></div><div class="va-progress"><span>${Math.min(10,Math.floor(progress/4))}/10 quêtes parcourues</span><strong>${percent}%</strong>${progressBar(percent,`${percent}% du village parcouru`)}</div></section>
    <section class="va-mission"><div class="va-mission-head"><span class="eyebrow">${done?'POUR GARDER TES ACQUIS':'TA PROCHAINE MISSION'}</span>${mascot('hint','va-coach','')}</div><h2>${next===40?'La grande épreuve':stage.title}</h2><p>${next===40?'Rassemble ce que tu as appris, sans te précipiter.':stage.objective}</p><div class="va-mission-tags"><span>${node.type==='lesson'?'Découvrir → jouer':node.type==='evaluation'?'12 défis':'Jeux courts'}</span><span>${next===40?'Objectif 8/12':`Quête ${node.stage+1} sur 10`}</span></div><button class="primary" type="button" ${villageMissionAction(index,next)}>${villageHasRunningMission(index)?'Reprendre ma mission':done?'Rejouer une mission':progress===0?'Commencer l’aventure':'Continuer ma mission'} <span aria-hidden="true">→</span></button></section>
    <button class="va-route-link" type="button" data-open-path><span><strong>Mon sentier de quêtes</strong><small>Choisir une leçon ou rejouer un défi</small></span><span aria-hidden="true">→</span></button>
    <div class="va-game-strip" aria-label="Les jeux du village"><span>▦ Mémoire</span><span>↔ Associations</span><span>✦ Assemblage</span><span>◖ Écoute</span></div>
    <details class="va-exams"><summary>Me préparer à l’évaluation</summary>${villageExams(index)}</details>${villageSourceNote()}${bottomNav()}</div>`
}
function villageSourceNote() {
  return `<details class="va-sources"><summary>D’où viennent ces leçons ?</summary><p>Ces activités sont des créations originales de Thimoli, organisées en douze niveaux comme dans les écoles tamoules. Elles ne reproduisent aucun manuel scolaire ni sujet d’examen.</p><p>Thimoli est un projet indépendant, sans lien avec une association ou une école. Une réussite ici n’est pas une certification scolaire.</p></details>`
}
function villageAdventurePath() {
  const index=state.currentVillage, village=villages[index], progress=state.pathProgress[index]
  const next=villageNextNode(index), stages=villageStages(index)
  const places=['La porte des savoirs','La maison des mots','Le jardin des phrases','La place des histoires','L’école du village']
  const cards=stages.map((stage,i)=>{
    const earned=Math.min(4,Math.max(0,progress-i*4))
    const active=next>=i*4&&next<i*4+4
    const slots=[0,1,2,3].map(slot=>{
      const n=i*4+slot, info=villageQuestInfo(stage,slot), status=pathNodeState(n)
      const result=state.villagePractice[`${index}:${n}`]
      return `<button type="button" class="va-stop ${status} ${n===next?'suggested':''}" data-path-node="${n}" ${status==='locked'?'disabled':''}><span class="va-stop-icon va-icon-${info.kind}" aria-hidden="true">${villageQuestIcon(info.kind)}${status==='complete'?'<i class="va-icon-done">✓</i>':''}</span><span><strong>${info.name}</strong><small>${info.detail}</small></span><span class="va-stop-score">${result?`${result.best}%`:'→'}</span></button>`
    }).join('')
    return `${i%2===0?`<div class="va-chapter"><span>${String(i/2+1).padStart(2,'0')}</span><h2>${places[i/2]}</h2></div>`:''}<details class="va-quest ${earned===4?'complete':''}" ${active?'open':''}><summary><span class="va-quest-number">${earned===4?'✓':i+1}</span><span><small>QUÊTE ${i+1}</small><strong>${stage.title}</strong></span><span class="va-quest-count">${earned}/4</span></summary><p>${stage.objective}</p><div class="va-stops">${slots}</div><p class="va-quest-foot">${earned===4?'Parcours terminé · rejoue pour consolider.':'Une leçon, puis trois missions pour pratiquer.'}</p></details>`
  }).join('')
  return `<div class="app-view page-path village-adventure">${statusBar()}<header class="va-heading"><button class="icon-button" type="button" data-go="levels" aria-label="Retour à la carte des villages">←</button><div><span class="eyebrow">VILLAGE ${index+1}</span><h1>Mes quêtes</h1></div><span aria-hidden="true"></span></header><section class="va-path-banner">${villageImage(index,'',village.name)}<div><h2>${village.name}</h2><p>${progress}/${PATH_NODE_COUNT} étapes parcourues</p>${progressBar(Math.round(progress/PATH_NODE_COUNT*100),'Progression du sentier')}</div></section>
    <section class="path-resume va-resume"><div><span class="eyebrow">${progress===PATH_NODE_COUNT?'À REJOUER':'LA SUITE DE TON AVENTURE'}</span><h2>${next===40?fq('L’examen final','The final exam','Die Abschlussprüfung'):stages[Math.floor(next/4)].title}</h2></div><button type="button" ${villageMissionAction(index,next)}>C’est parti →</button></section><main class="va-trail">${cards}</main>${villagePoemLink()}${villageTestOut(index)}${villageSourceNote()}${bottomNav()}</div>`
}
// Test-out card: the mock exam is practice; passing the final exam validates the village at once.
function villageTestOut(index) {
  const done = state.pathProgress[index] >= PATH_NODE_COUNT
  return `<section class="va-testout"><div class="va-testout-head"><span class="va-testout-icon" aria-hidden="true">🎓</span><div><span class="eyebrow">${done || state.pathProgress[index] >= PATH_NODE_COUNT - 1 ? fq('EXAMENS DU VILLAGE','VILLAGE EXAMS','DORFPRÜFUNGEN') : fq('TU CONNAIS DÉJÀ CE NIVEAU ?','ALREADY KNOW THIS LEVEL?','KENNST DU DIESE STUFE SCHON?')}</span><h2>${done ? fq('Village validé','Village completed','Dorf geschafft') : state.pathProgress[index] >= PATH_NODE_COUNT - 1 ? fq('Dernière étape : l’examen','Last step: the exam','Letzter Schritt: die Prüfung') : fq('Passe directement l’examen','Take the exam straight away','Mach direkt die Prüfung')}</h2></div></div><p>${done ? fq('Tu peux repasser les examens pour t’entraîner.','You can retake the exams to practise.','Du kannst die Prüfungen zum Üben wiederholen.') : state.pathProgress[index] >= PATH_NODE_COUNT - 1 ? fq('Tu as fini les quêtes : réussis l’examen final pour valider le village.','You finished the quests: pass the final exam to complete the village.','Du hast die Quests geschafft: Bestehe die Abschlussprüfung, um das Dorf abzuschließen.') : fq(`Réussis l’examen final (2 bonnes réponses sur 3 au premier essai) : le village est validé et le village ${index + 2 <= 12 ? index + 2 : 12} s’ouvre, sans faire les quêtes.`, `Pass the final exam (2 out of 3 right on the first try): the village is completed and village ${index + 2 <= 12 ? index + 2 : 12} opens, without doing the quests.`, `Bestehe die Abschlussprüfung (2 von 3 beim ersten Versuch richtig): Das Dorf ist geschafft und Dorf ${index + 2 <= 12 ? index + 2 : 12} öffnet sich, ohne die Quests.`)}</p><div class="va-testout-actions"><button class="secondary" type="button" data-start-exam="mock" data-exam-village="${index}">${fq('Examen blanc','Mock exam','Probeprüfung')}<small>${fq('pour t’entraîner','for practice','zum Üben')}</small></button><button class="primary" type="button" data-start-exam="final" data-exam-village="${index}">${fq('Examen final','Final exam','Abschlussprüfung')}<small>${fq('valide le village','completes the village','schließt das Dorf ab')}</small></button></div></section>`
}
function villageMemoryBody(q, r, disabled) {
  return `<div class="village-memory" role="group" aria-label="Jeu des paires cachées">${q.cards.map((card,i) => {
    const found=r.matched.includes(card.pair), open=found||r.flipped.includes(card.id)
    return `<button type="button" data-activity="flip" data-value="${card.id}" class="${open?'is-open':''} ${found?'is-found':''} ${r.memoryPending&&open&&!found?'is-wrong':''}" lang="${open&&card.side==='ta'?'ta':state.settings.language}" ${disabled||found||r.memoryPending?'disabled':''} aria-label="${open?activityEscape(card.side==='ta'?card.text:translateUiText(card.text))+(found?', '+fq('paire trouvée','pair found','Paar gefunden'):''):`${fq('Carte','Card','Karte')} ${i+1}, ${fq('face cachée','face down','verdeckt')}`}">${open?(card.picture?`<span class="village-memory-picture" aria-hidden="true">${vocabularyPicture(card.picture)}</span>`:activityEscape(card.side==='ta'?card.text:translateUiText(card.text))):'<span aria-hidden="true">✦</span>'}</button>`
  }).join('')}</div><p class="village-memory-note ${r.memoryPending?'is-wrong':''}" role="status">${r.memoryPending?'Ce n’est pas la même paire. Les cartes vont se retourner.':`${r.matched.length}/${q.pairs.length} paires retrouvées`}</p>`
}
function villageMemoryFlip(q,r,id) {
  const card=q.cards.find(c=>c.id===id)
  if (state.feedback||!card||r.memoryPending||r.flipped.includes(id)||r.matched.includes(card.pair)) return true
  r.flipped.push(id)
  if (r.flipped.length===2) {
    const a=q.cards.find(c=>c.id===r.flipped[0]), b=q.cards.find(c=>c.id===r.flipped[1])
    if(a.pair===b.pair) { r.matched.push(a.pair); r.flipped=[]; playFeedbackTone(true) }
    else {
      r.memoryPending=true; r.memoryAt=Date.now(); r.helpUsed=true; playFeedbackTone(false)
      window.setTimeout(()=>{
        if (state.activityResponse!==r) return
        r.flipped=[]; r.memoryPending=false; saveState()
        if(state.page==='lesson') render()
      },900)
    }
  }
  saveState(); render(); return true
}
function restoreVillageResponse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || typeof value.key !== 'string') return null
  const strings = (items, test, limit = 100) => Array.isArray(items) ? [...new Set(items.filter(item => typeof item === 'string' && test(item)))].slice(0, limit) : []
  const entries = record => record && typeof record === 'object' && !Array.isArray(record) ? Object.entries(record) : []
  const id = text => /^\d{1,3}$/.test(text)
  // Preserve valid answers and free-writing drafts, but repair partial saves.
  // A pending wrong-pair animation must never keep both cards locked on reload.
  const flipped = strings(value.flipped, text => /^[0-2]-(ta|fr)$/.test(text), 2)
  return {
    key:value.key,
    order:strings(value.order, id),
    links:Object.fromEntries(entries(value.links).filter(([key,target]) => id(key) && typeof target === 'string' && id(target))),
    groups:Object.fromEntries(entries(value.groups).filter(([key,category]) => id(key) && Number.isInteger(category) && category >= 0 && category < 20)),
    text:typeof value.text === 'string' ? value.text.slice(0,6000) : '',
    value:typeof value.value === 'string' ? value.value.slice(0,6000) : '',
    left:typeof value.left === 'string' && id(value.left) ? value.left : null,
    checks:Array.isArray(value.checks) ? [...new Set(value.checks.filter(index => Number.isInteger(index) && index >= 0 && index < 100))] : [],
    flipped:value.memoryPending || flipped.length > 1 ? [] : flipped,
    matched:strings(value.matched, text => /^[0-2]$/.test(text), 3),
    memoryPending:false,
    memoryAt:Number.isFinite(value.memoryAt) ? value.memoryAt : 0,
    helpUsed:value.helpUsed === true
  }
}

// ---- Mon poème ------------------------------------------------------------
// The learner photographs the poem of their own school book; Tamil OCR runs on
// the device (Tesseract, bundled) and nothing leaves the phone. The poem is
// kept in local storage only and trained with four memory games.
const POEM_KEY='thimoli-poems-v1', POEM_MAX=20, POEM_MAX_LINES=60
const poemUi={view:'list',id:null,game:null,ocr:null,draft:null,play:null,confirmDelete:false,from:'kural'}
function poemStore(){try{const raw=JSON.parse(localStorage.getItem(POEM_KEY)||'{}');return Array.isArray(raw.poems)?raw.poems.filter(p=>p&&typeof p.id==='string'&&Array.isArray(p.lines)).slice(0,POEM_MAX):[]}catch{return []}}
function poemSave(poems){try{localStorage.setItem(POEM_KEY,JSON.stringify({poems:poems.slice(0,POEM_MAX)}));return true}catch{return false}}
function poemEsc(text){return String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])}
function poemLines(text){return String(text||'').replace(/[\u200b-\u200d\ufeff]/g,'').split(/\r?\n/).map(line=>line.replace(/[^\u0b80-\u0bff\s.,;:!?'"“”‘’()–—-]/g,'').replace(/\s+/g,' ').trim()).filter(line=>/[\u0b80-\u0bff]/.test(line)).slice(0,POEM_MAX_LINES)}
function poemWords(line){return line.split(' ').map(w=>w.replace(/[.,;:!?'"“”‘’()–—-]+$/,'').replace(/^[.,;:!?'"“”‘’()–—-]+/,'')).filter(Boolean)}
function poemNorm(word){return String(word).replace(/[\u200b-\u200d]/g,'').replace(/[.,;:!?'"“”‘’()–—-]/g,'').normalize('NFC')}
function poemUnits(word){const api=window.THIMOLI_LEARNING;return api?.units?api.units(word):Array.from(word)}
function poemCurrent(){return poemStore().find(p=>p.id===poemUi.id)||null}
function poemStars(p){return ['holes','order','memory'].filter(g=>(p.best?.[g]||0)>=80).length}
function kuralPoemCard(){
  const count=poemStore().length
  return `<button class="kural-poem-card" type="button" data-poem-open data-poem-from="kural"><span class="kural-poem-icon" aria-hidden="true">📷</span><span class="kural-poem-copy"><small>${fq('POUR L’EXAMEN DE FIN D’ANNÉE','FOR THE END-OF-YEAR EXAM','FÜR DIE JAHRESPRÜFUNG')}</small><strong>${fq('Mon poème à réciter','My poem to recite','Mein Gedicht zum Aufsagen')}</strong><em>${count?`${count} ${fq(count>1?'poèmes enregistrés':'poème enregistré',count>1?'saved poems':'saved poem',count>1?'gespeicherte Gedichte':'gespeichertes Gedicht')}`:fq('Prends en photo le poème de ton livre et apprends-le par cœur.','Photograph the poem in your book and learn it by heart.','Fotografiere das Gedicht aus deinem Buch und lerne es auswendig.')}</em></span><b aria-hidden="true">›</b></button>`
}
function villagePoemLink(){
  return `<button class="va-route-link va-poem-link" type="button" data-poem-open data-poem-from="path"><span><strong>${fq('Mon poème à réciter','My poem to recite','Mein Gedicht zum Aufsagen')}</strong><small>${fq('Prends en photo le poème de ton livre de tamoul et apprends-le par cœur.','Photograph the poem in your Tamil book and learn it by heart.','Fotografiere das Gedicht aus deinem Tamilbuch und lerne es auswendig.')}</small></span><span class="va-poem-icon" aria-hidden="true">📷</span></button>`
}
function poemHeader(title,back){return `<header class="va-heading"><button class="icon-button" type="button" ${back} aria-label="${fq('Retour','Back','Zurück')}">←</button><div><span class="eyebrow">${fq('MON POÈME','MY POEM','MEIN GEDICHT')}</span><h1>${title}</h1></div><span aria-hidden="true"></span></header>`}
function poemPage(){
  const v=poemUi.view, p=poemCurrent()
  const body=v==='add'?poemAddView():v==='detail'&&p?poemDetailView(p):v==='game'&&p?poemGameView(p):poemListView()
  return `<div class="app-view page-poem village-adventure">${statusBar()}${body}${bottomNav()}</div>`
}
function poemListView(){
  const poems=poemStore()
  const cards=poems.map(p=>`<button type="button" class="poem-card" data-poem-id="${poemEsc(p.id)}"><span class="poem-card-title">${poemEsc(p.title)}</span><span class="poem-card-first" lang="ta">${poemEsc(p.lines[0]||'')}</span><span class="poem-card-meta"><span>${p.lines.length} ${fq('vers','lines','Verse')}</span><span class="poem-stars" aria-label="${poemStars(p)}/3">${'★'.repeat(poemStars(p))}${'☆'.repeat(3-poemStars(p))}</span></span></button>`).join('')
  return `${poemHeader(fq('Mes poèmes','My poems','Meine Gedichte'),`data-go="${poemUi.from==='path'?'path':'kural'}"`)}
  <section class="poem-hero"><p>${fq('À l’examen de fin d’année, tu dois souvent écrire de mémoire le poème de ton livre. Photographie-le, vérifie le texte, puis entraîne-toi avec les jeux.','In the end-of-year exam you often write the poem from your book from memory. Photograph it, check the text, then practise with the games.','In der Jahresprüfung schreibst du oft das Gedicht aus deinem Buch auswendig auf. Fotografiere es, prüfe den Text und übe dann mit den Spielen.')}</p><button class="primary" type="button" data-poem-add>＋ ${fq('Ajouter un poème','Add a poem','Gedicht hinzufügen')}</button></section>
  ${poems.length?`<div class="poem-list">${cards}</div>`:`<p class="poem-empty">${fq('Aucun poème pour l’instant.','No poems yet.','Noch keine Gedichte.')}</p>`}
  <p class="poem-privacy">🔒 ${fq('La photo est lue sur ton appareil et n’est envoyée nulle part. Le poème reste sur ce téléphone.','The photo is read on your device and never sent anywhere. The poem stays on this phone.','Das Foto wird auf deinem Gerät gelesen und nirgendwohin gesendet. Das Gedicht bleibt auf diesem Telefon.')}</p>`
}
function poemAddView(){
  const o=poemUi.ocr, d=poemUi.draft||{title:'',text:''}
  const pickers=`<div class="poem-pickers"><label class="poem-pick primary"><input type="file" accept="image/*" capture="environment" data-poem-file>📷 ${fq('Prendre en photo','Take a photo','Foto aufnehmen')}</label><label class="poem-pick secondary"><input type="file" accept="image/*" data-poem-file>🖼️ ${fq('Choisir une image','Choose an image','Bild auswählen')}</label></div>`
  const status=o?.status==='loading'?`<div class="poem-ocr-status" role="status"><span class="poem-spinner" aria-hidden="true"></span><span>${fq('Je lis ton poème…','Reading your poem…','Ich lese dein Gedicht…')} ${Math.round((o.progress||0)*100)} %</span></div>`:o?.status==='error'?`<p class="poem-ocr-error" role="alert">${fq('Je n’ai pas réussi à lire cette image. Essaie une photo plus nette, bien éclairée, ou écris le texte.','I could not read this image. Try a sharper, well-lit photo, or type the text.','Ich konnte dieses Bild nicht lesen. Versuche ein schärferes, gut beleuchtetes Foto oder tippe den Text ein.')}</p>`:''
  const lines=poemLines(d.text).length
  return `${poemHeader(fq('Ajouter un poème','Add a poem','Gedicht hinzufügen'),'data-poem-list')}
  <section class="poem-step"><span class="poem-step-n">1</span><div><h2>${fq('Photographie la page','Photograph the page','Fotografiere die Seite')}</h2><p>${fq('Cadre seulement le poème, à plat, avec une bonne lumière.','Frame only the poem, flat, in good light.','Nimm nur das Gedicht auf, flach und gut beleuchtet.')}</p>${pickers}${status}</div></section>
  <section class="poem-step"><span class="poem-step-n">2</span><div><h2>${fq('Vérifie le texte','Check the text','Prüfe den Text')}</h2><p>${fq('Un vers par ligne. Regarde bien les petits signes : ு / ூ, ெ / ே, ொ / ோ.','One line per verse. Check the small signs carefully: ு / ூ, ெ / ே, ொ / ோ.','Ein Vers pro Zeile. Achte genau auf die kleinen Zeichen: ு / ூ, ெ / ே, ொ / ோ.')}</p>
  <label class="poem-field"><span>${fq('Titre','Title','Titel')}</span><input type="text" maxlength="60" data-poem-title value="${poemEsc(d.title)}" placeholder="${fq('Ex. : Le poème de la leçon 4','E.g. The poem from lesson 4','Z. B. Das Gedicht aus Lektion 4')}"></label>
  <label class="poem-field"><span>${fq('Poème','Poem','Gedicht')}</span><textarea lang="ta" rows="10" data-poem-text placeholder="${fq('Le texte apparaît ici après la photo. Tu peux aussi l’écrire.','The text appears here after the photo. You can also type it.','Der Text erscheint hier nach dem Foto. Du kannst ihn auch eintippen.')}">${poemEsc(d.text)}</textarea></label>
  <p class="poem-count" data-poem-count>${lines} ${fq('vers','lines','Verse')}</p>
  <button class="primary poem-save" type="button" data-poem-save>${fq('Enregistrer le poème','Save the poem','Gedicht speichern')}</button></div></section>`
}
function poemDetailView(p){
  const games=[['holes','🧩',fq('Vers à trous','Fill the gaps','Lückenverse'),fq('Retrouve le mot qui manque.','Find the missing word.','Finde das fehlende Wort.')],['order','🔀',fq('Remets dans l’ordre','Put in order','In die richtige Reihenfolge'),fq('Range les vers comme dans le poème.','Order the lines as in the poem.','Ordne die Verse wie im Gedicht.')],['initials','🔤',fq('Premières lettres','First letters','Anfangsbuchstaben'),fq('Récite avec seulement le début des mots.','Recite with only the start of each word.','Sag es nur mit den Wortanfängen auf.')],['memory','✍️',fq('De mémoire','From memory','Auswendig'),fq('Écris tout le poème, comme à l’examen.','Write the whole poem, as in the exam.','Schreib das ganze Gedicht, wie in der Prüfung.')]]
  return `${poemHeader(poemEsc(p.title),'data-poem-list')}
  <section class="poem-text" lang="ta">${p.lines.map((l,i)=>`<p><span>${i+1}</span>${poemEsc(l)}</p>`).join('')}</section>
  <div class="poem-games">${games.map(([id,icon,name,detail])=>`<button type="button" class="poem-game" data-poem-game="${id}"><span class="poem-game-icon" aria-hidden="true">${icon}</span><span><strong>${name}</strong><small>${detail}</small></span>${id!=='initials'&&p.best?.[id]!=null?`<b class="poem-best">${p.best[id]} %</b>`:''}</button>`).join('')}</div>
  <div class="poem-tools"><button type="button" class="secondary" data-poem-edit>${fq('Modifier le texte','Edit the text','Text bearbeiten')}</button><button type="button" class="secondary poem-delete" data-poem-delete>${poemUi.confirmDelete?fq('Confirmer la suppression','Confirm deletion','Löschen bestätigen'):fq('Supprimer','Delete','Löschen')}</button></div>`
}
function poemShuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function poemStartGame(p,game){
  poemUi.game=game
  if(game==='holes'){
    const all=[...new Set(p.lines.flatMap(poemWords).map(poemNorm).filter(Boolean))]
    const rounds=poemShuffle(p.lines.map((l,i)=>i).filter(i=>poemWords(p.lines[i]).length>=2)).slice(0,Math.min(6,p.lines.length)).sort((a,b)=>a-b).map(i=>{
      const words=poemWords(p.lines[i]);const hole=words.reduce((best,w,k)=>poemUnits(w).length>poemUnits(words[best]).length?k:best,0)
      const target=poemNorm(words[hole]),head=poemUnits(target).slice(0,1).join('');const others=poemShuffle(all.filter(w=>w!==target&&!(poemUnits(w)[0]===head&&Math.abs(poemUnits(w).length-poemUnits(target).length)<=1))).slice(0,2)
      return {line:i,words,hole,target,options:poemShuffle([target,...others])}
    }).filter(r=>r.options.length>=2)
    poemUi.play={rounds,index:0,correct:0,answer:null}
  } else if(game==='order'){
    const size=Math.min(4,p.lines.length),start=Math.floor(Math.random()*(p.lines.length-size+1))
    const slice=p.lines.slice(start,start+size).map((text,k)=>({id:String(k),text}))
    let shuffled=poemShuffle(slice);if(slice.length>1)while(shuffled.every((x,k)=>x.id===String(k)))shuffled=poemShuffle(slice)
    poemUi.play={start,cards:shuffled,picked:[],checked:null}
  } else if(game==='initials'){poemUi.play={revealed:[]}}
  else {poemUi.play={text:'',result:null}}
  poemUi.view='game'
}
function poemRecord(p,game,score){const poems=poemStore();const item=poems.find(x=>x.id===p.id);if(!item)return;item.best={...(item.best||{})};item.best[game]=Math.max(item.best[game]||0,score);poemSave(poems)}
function poemGameView(p){
  const g=poemUi.game, s=poemUi.play
  const back=`data-poem-id="${poemEsc(p.id)}"`
  if(g==='holes'){
    if(!s.rounds.length)return `${poemHeader(fq('Vers à trous','Fill the gaps','Lückenverse'),back)}<p class="poem-empty">${fq('Ajoute un poème d’au moins deux mots par vers.','Add a poem with at least two words per line.','Füge ein Gedicht mit mindestens zwei Wörtern pro Vers hinzu.')}</p>`
    if(s.index>=s.rounds.length){const score=Math.round(s.correct/s.rounds.length*100);return `${poemHeader(fq('Vers à trous','Fill the gaps','Lückenverse'),back)}${poemResult(score,s.correct+' / '+s.rounds.length)}`}
    const r=s.rounds[s.index]
    const line=r.words.map((w,k)=>k===r.hole?`<span class="poem-hole ${s.answer?(s.answer===r.target?'ok':'ko'):''}">${s.answer?poemEsc(r.target):'…'}</span>`:poemEsc(w)).join(' ')
    return `${poemHeader(fq('Vers à trous','Fill the gaps','Lückenverse'),back)}<p class="poem-progress">${s.index+1} / ${s.rounds.length}</p>
    <section class="poem-card-play">${r.line>0?`<p class="poem-context" lang="ta">${poemEsc(p.lines[r.line-1])}</p>`:''}<p class="poem-line" lang="ta">${line}</p></section>
    <div class="poem-options">${r.options.map(o=>`<button type="button" class="poem-option ${s.answer?(o===r.target?'ok':o===s.answer?'ko':''):''}" data-poem-pick="${poemEsc(o)}" ${s.answer?'disabled':''} lang="ta">${poemEsc(o)}</button>`).join('')}</div>
    ${s.answer?`<button class="primary poem-next" type="button" data-poem-next>${fq('Continuer','Continue','Weiter')} →</button>`:''}`
  }
  if(g==='order'){
    const done=s.picked.length===s.cards.length
    const picked=s.picked.map(id=>s.cards.find(c=>c.id===id))
    return `${poemHeader(fq('Remets dans l’ordre','Put in order','In die richtige Reihenfolge'),back)}<p class="poem-hint">${fq('Touche les vers dans l’ordre du poème, en commençant au vers','Tap the lines in the poem’s order, starting at line','Tippe die Verse in der Reihenfolge des Gedichts an, beginnend bei Vers')} ${s.start+1}.</p>
    <ol class="poem-built" lang="ta">${picked.map((c,k)=>`<li class="${s.checked?(c.id===String(k)?'ok':'ko'):''}">${poemEsc(c.text)}</li>`).join('')||`<li class="poem-built-empty">…</li>`}</ol>
    <div class="poem-cards">${s.cards.filter(c=>!s.picked.includes(c.id)).map(c=>`<button type="button" class="poem-option poem-verse" data-poem-place="${c.id}" lang="ta">${poemEsc(c.text)}</button>`).join('')}</div>
    <div class="poem-tools">${s.picked.length&&!s.checked?`<button type="button" class="secondary" data-poem-undo>${fq('Annuler','Undo','Rückgängig')}</button>`:''}${done&&!s.checked?`<button type="button" class="primary" data-poem-check>${fq('Vérifier','Check','Prüfen')}</button>`:''}${s.checked?`<button type="button" class="primary" data-poem-game="order">${fq('Une autre strophe','Another stanza','Eine andere Strophe')} →</button>`:''}</div>
    ${s.checked?`<p class="poem-feedback ${s.checked==='ok'?'ok':'ko'}" role="status">${s.checked==='ok'?fq('Bravo, l’ordre est parfait !','Well done, perfect order!','Super, die Reihenfolge stimmt!'):fq('Pas tout à fait : les vers en rouge ne sont pas à leur place.','Not quite: the red lines are out of place.','Nicht ganz: Die roten Verse stehen falsch.')}</p>`:''}`
  }
  if(g==='initials'){
    return `${poemHeader(fq('Premières lettres','First letters','Anfangsbuchstaben'),back)}<p class="poem-hint">${fq('Récite chaque vers à voix haute. Touche un vers pour vérifier.','Recite each line aloud. Tap a line to check.','Sag jeden Vers laut auf. Tippe einen Vers an, um zu prüfen.')}</p>
    <div class="poem-initials" lang="ta">${p.lines.map((l,i)=>`<button type="button" class="poem-initial-line ${s.revealed.includes(i)?'open':''}" data-poem-reveal="${i}"><span>${i+1}</span>${s.revealed.includes(i)?poemEsc(l):poemWords(l).map(w=>poemEsc(poemUnits(w)[0]||'')+'…').join(' ')}</button>`).join('')}</div>`
  }
  const r=s.result
  return `${poemHeader(fq('De mémoire','From memory','Auswendig'),back)}<p class="poem-hint">${fq('Écris tout le poème sans regarder, un vers par ligne.','Write the whole poem without looking, one line per verse.','Schreib das ganze Gedicht, ohne hinzusehen, einen Vers pro Zeile.')}</p>
  ${r?`${poemResult(r.score,r.found+' / '+r.total+' '+fq('mots','words','Wörter'))}<section class="poem-text poem-diff" lang="ta">${r.lines.map((ws,i)=>`<p><span>${i+1}</span>${ws.map(([w,ok])=>`<b class="${ok?'ok':'ko'}">${poemEsc(w)}</b>`).join(' ')}</p>`).join('')}</section><p class="poem-hint">${fq('En rouge : les mots oubliés ou mal écrits.','In red: missing or misspelt words.','Rot: vergessene oder falsch geschriebene Wörter.')}</p>`
  :`<label class="poem-field"><span class="sr-only">${fq('Ton poème','Your poem','Dein Gedicht')}</span><textarea lang="ta" rows="10" data-poem-memory>${poemEsc(s.text)}</textarea></label><button class="primary" type="button" data-poem-grade>${fq('Vérifier','Check','Prüfen')}</button>`}`
}
function poemResult(score,detail){return `<section class="poem-result"><strong>${score} %</strong><span>${detail}</span><p>${score>=80?fq('Excellent, tu es prêt pour l’examen !','Excellent, you are ready for the exam!','Ausgezeichnet, du bist bereit für die Prüfung!'):score>=50?fq('C’est bien parti. Encore un essai ?','Good progress. One more try?','Guter Fortschritt. Noch ein Versuch?'):fq('Relis le poème, puis réessaie.','Read the poem again, then try again.','Lies das Gedicht noch einmal und versuche es erneut.')}</p><button class="primary" type="button" data-poem-game="${poemUi.game}">${fq('Rejouer','Play again','Nochmal spielen')}</button></section>`}
function poemGradeMemory(p,text){
  const typed=poemLines(text).flatMap(poemWords).map(poemNorm)
  const lines=p.lines.map(l=>poemWords(l))
  const flat=lines.flat().map(poemNorm)
  // Longest common subsequence keeps the order of the poem, like a teacher reading the copy.
  const n=flat.length,m=typed.length,dp=Array.from({length:n+1},()=>new Uint16Array(m+1))
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=flat[i]===typed[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1])
  const hit=new Array(n).fill(false);for(let i=0,j=0;i<n&&j<m;){if(flat[i]===typed[j]){hit[i]=true;i++;j++}else if(dp[i+1][j]>=dp[i][j+1])i++;else j++}
  let k=0;const marked=lines.map(ws=>ws.map(w=>[w,hit[k++]]))
  const found=hit.filter(Boolean).length
  return {score:n?Math.round(found/n*100):0,found,total:n,lines:marked}
}
let poemOcrWorker=null
function poemLoadScript(src){return new Promise((resolve,reject)=>{if(window.Tesseract)return resolve();const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s)})}
async function poemPrepareImage(file){
  // createImageBitmap (or a data: URL) keeps the strict img-src policy: no blob: image is needed.
  const source=window.createImageBitmap?await createImageBitmap(file):await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=reader.result};reader.onerror=reject;reader.readAsDataURL(file)})
  const width=source.naturalWidth||source.width,height=source.naturalHeight||source.height
  const scale=Math.min(1,2200/Math.max(width,height)),canvas=document.createElement('canvas')
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale)
  const ctx=canvas.getContext('2d');ctx.filter='grayscale(1) contrast(1.35)';ctx.drawImage(source,0,0,canvas.width,canvas.height)
  source.close?.()
  return canvas
}
async function poemRecognize(file){
  poemUi.ocr={status:'loading',progress:0};render()
  try{
    const canvas=await poemPrepareImage(file)
    await poemLoadScript('assets/ocr/tesseract.min.js')
    if(!poemOcrWorker)poemOcrWorker=await window.Tesseract.createWorker('tam',1,{workerPath:'assets/ocr/worker.min.js',corePath:'assets/ocr/tesseract-core-lstm.wasm.js',langPath:'assets/ocr',workerBlobURL:false,cacheMethod:'none',gzip:true,logger:m=>{if(m.status==='recognizing text'&&poemUi.ocr){poemUi.ocr.progress=m.progress;const el=document.querySelector('.poem-ocr-status span:last-child');if(el)el.textContent=`${fq('Je lis ton poème…','Reading your poem…','Ich lese dein Gedicht…')} ${Math.round(m.progress*100)} %`}}})
    const result=await poemOcrWorker.recognize(canvas)
    const text=poemLines(result.data.text).join('\n')
    if(!text)throw new Error('empty')
    poemUi.draft={title:poemUi.draft?.title||'',text:poemUi.draft?.text?`${poemUi.draft.text}\n${text}`:text}
    poemUi.ocr={status:'done'}
  }catch{poemUi.ocr={status:'error'}}
  if(state.page==='poem'&&poemUi.view==='add')render()
}
function poemOpen(view,id=null){poemUi.view=view;poemUi.id=id;poemUi.confirmDelete=false;if(state.page!=='poem')goTo('poem');else{render();window.scrollTo({top:0})}}
function poemHandle(target){
  if(target.hasAttribute('data-poem-open')){poemUi.from=target.dataset.poemFrom==='path'?'path':'kural';poemOpen('list');return true}
  if(target.hasAttribute('data-poem-list')){poemOpen('list');return true}
  if(state.page!=='poem')return false
  if(target.hasAttribute('data-poem-add')){poemUi.draft={title:'',text:''};poemUi.ocr=null;poemUi.editId=null;poemOpen('add');return true}
  if(target.dataset.poemId!==undefined){poemOpen('detail',target.dataset.poemId);return true}
  const p=poemCurrent()
  if(target.hasAttribute('data-poem-save')){
    const lines=poemLines(poemUi.draft?.text),title=(poemUi.draft?.title||'').trim().slice(0,60)||(lines[0]||'').slice(0,40)
    if(lines.length<2){const c=document.querySelector('[data-poem-count]');if(c){c.textContent=fq('Il faut au moins deux vers.','At least two lines are needed.','Es braucht mindestens zwei Verse.');c.classList.add('ko')}return true}
    const poems=poemStore();let id=poemUi.editId
    if(id&&poems.some(x=>x.id===id)){const item=poems.find(x=>x.id===id);item.title=title;item.lines=lines;item.best={}}
    else{if(poems.length>=POEM_MAX)poems.shift();id='p'+Date.now().toString(36);poems.push({id,title,lines,created:Date.now(),village:state.currentVillage,best:{}})}
    poemSave(poems);poemUi.draft=null;poemUi.editId=null;poemOpen('detail',id);return true
  }
  if(target.hasAttribute('data-poem-edit')&&p){poemUi.draft={title:p.title,text:p.lines.join('\n')};poemUi.editId=p.id;poemUi.ocr=null;poemOpen('add',p.id);return true}
  if(target.hasAttribute('data-poem-delete')&&p){if(!poemUi.confirmDelete){poemUi.confirmDelete=true;render();return true}poemSave(poemStore().filter(x=>x.id!==p.id));poemOpen('list');return true}
  if(target.dataset.poemGame&&p){poemStartGame(p,target.dataset.poemGame);render();window.scrollTo({top:0});return true}
  const s=poemUi.play
  if(target.dataset.poemPick!==undefined&&s&&!s.answer){const r=s.rounds[s.index];s.answer=target.dataset.poemPick;if(s.answer===r.target)s.correct++;render();return true}
  if(target.hasAttribute('data-poem-next')&&s){s.index++;s.answer=null;if(s.index>=s.rounds.length&&p)poemRecord(p,'holes',Math.round(s.correct/s.rounds.length*100));render();return true}
  if(target.dataset.poemPlace!==undefined&&s){s.picked.push(target.dataset.poemPlace);render();return true}
  if(target.hasAttribute('data-poem-undo')&&s){s.picked.pop();render();return true}
  if(target.hasAttribute('data-poem-check')&&s&&p){s.checked=s.picked.every((id,k)=>id===String(k))?'ok':'ko';poemRecord(p,'order',s.checked==='ok'?100:Math.round(s.picked.filter((id,k)=>id===String(k)).length/s.picked.length*100));render();return true}
  if(target.dataset.poemReveal!==undefined&&s){const i=Number(target.dataset.poemReveal);s.revealed=s.revealed.includes(i)?s.revealed.filter(x=>x!==i):[...s.revealed,i];render();return true}
  if(target.hasAttribute('data-poem-grade')&&s&&p){s.result=poemGradeMemory(p,s.text);poemRecord(p,'memory',s.result.score);render();window.scrollTo({top:0});return true}
  return false
}
document.addEventListener?.('input',event=>{
  const t=event.target
  if(t.matches?.('[data-poem-text]')){poemUi.draft={...(poemUi.draft||{title:''}),text:t.value};const c=document.querySelector('[data-poem-count]');if(c){c.classList.remove('ko');c.textContent=`${poemLines(t.value).length} ${fq('vers','lines','Verse')}`}}
  if(t.matches?.('[data-poem-title]'))poemUi.draft={...(poemUi.draft||{text:''}),title:t.value}
  if(t.matches?.('[data-poem-memory]')&&poemUi.play)poemUi.play.text=t.value
})
document.addEventListener?.('change',event=>{const t=event.target;if(t.matches?.('[data-poem-file]')&&t.files?.[0])poemRecognize(t.files[0])})

// ---- Accueil au premier lancement, rappels et Thimoli Plus (mode test) ----
// Everything stays on the device (key thimoli-profile-v1): an age band, never a
// birth date or a name. Reminders are local notifications scheduled by the phone.
const PROFILE_KEY='thimoli-profile-v1'
const AGE_BANDS=['3-5','6-9','10-13','14+','adult']
const obUi={step:0,open:false,gate:null}
function learnerProfile(){try{const p=JSON.parse(localStorage.getItem(PROFILE_KEY)||'{}');return p&&typeof p==='object'?p:{}}catch{return {}}}
function saveLearnerProfile(patch){const next={...learnerProfile(),...patch};try{localStorage.setItem(PROFILE_KEY,JSON.stringify(next))}catch{}return next}
function hasLearningProgress(){return (state.pathProgress||[]).some(v=>v>0)||Object.keys(state.foundationProgress||{}).length>0}
function onboardingActive(){
  if(obUi.open)return true
  const p=learnerProfile()
  if(p.done)return false
  // Headless test harnesses have no navigator: they start straight in the app.
  if(typeof navigator==='undefined')return false
  // Existing learners keep their app as it is; only a fresh install sees the welcome.
  if(hasLearningProgress()){saveLearnerProfile({done:true,skipped:true});return false}
  obUi.open=true;return true
}
function onboardingView(){
  if(!onboardingActive())return ''
  const p=learnerProfile(),step=obUi.step,lang=state.settings.language
  const dots=`<div class="ob-dots" aria-hidden="true">${[0,1,2,3].map(i=>`<i class="${i===step?'on':i<step?'done':''}"></i>`).join('')}</div>`
  const choice=(attr,value,label,current,extra='')=>`<button type="button" class="ob-choice ${String(current)===String(value)?'selected':''}" ${attr}="${value}" aria-pressed="${String(current)===String(value)}" ${extra}>${label}</button>`
  let body=''
  if(step===0)body=`<img class="ob-mascot" src="assets/mascot/mascot-welcome.webp" alt="" width="120" height="120"><h2 id="ob-title"><span lang="ta">வணக்கம்</span> ! ${fq('Bienvenue dans Thimoli','Welcome to Thimoli','Willkommen bei Thimoli')}</h2><p>${fq('Choisis ta langue.','Choose your language.','Wähle deine Sprache.')}</p><div class="ob-choices">${choice('data-ob-lang','fr','Français',lang)}${choice('data-ob-lang','en','English',lang)}</div>`
  if(step===1)body=`<h2 id="ob-title">${fq('Qui va apprendre ?','Who is learning?','Wer lernt?')}</h2><p>${fq('Pour adapter les jeux. Nous ne demandons ni nom ni date de naissance.','To adapt the games. We never ask for a name or a birth date.','Damit die Spiele passen. Wir fragen nie nach Namen oder Geburtsdatum.')}</p><div class="ob-choices">${choice('data-ob-age','3-5',fq('Un enfant de 3 à 5 ans','A child aged 3 to 5','Ein Kind von 3 bis 5'),p.ageBand)}${choice('data-ob-age','6-9',fq('Un enfant de 6 à 9 ans','A child aged 6 to 9','Ein Kind von 6 bis 9'),p.ageBand)}${choice('data-ob-age','10-13',fq('Un enfant de 10 à 13 ans','A child aged 10 to 13','Ein Kind von 10 bis 13'),p.ageBand)}${choice('data-ob-age','14+',fq('Un ado de 14 ans ou plus','A teen aged 14 or more','Ein Teen ab 14'),p.ageBand)}${choice('data-ob-age','adult',fq('Un parent ou un adulte','A parent or an adult','Ein Elternteil oder Erwachsener'),p.ageBand)}</div>`
  if(step===2)body=`<h2 id="ob-title">${fq('Tu vas à l’école tamoule ?','Do you go to Tamil school?','Gehst du in die Tamilschule?')}</h2><p>${fq('Choisis ton niveau de cette année, ou « Je débute ».','Choose your level this year, or “I’m a beginner”.','Wähle deine Stufe in diesem Jahr oder „Ich fange an“.')}</p><div class="ob-levels">${Array.from({length:12},(_,i)=>choice('data-ob-level',i+1,String(i+1),p.schoolLevel)).join('')}</div><div class="ob-choices">${choice('data-ob-level',0,fq('Je débute','I’m a beginner','Ich fange an'),p.schoolLevel)}</div>`
  if(step===3){const r=p.reminder||{on:false,time:'18:00'};body=`<h2 id="ob-title">${fq('Ton rythme','Your pace','Dein Tempo')}</h2><p>${fq('Un peu chaque jour, c’est le secret.','A little every day is the secret.','Ein bisschen jeden Tag ist das Geheimnis.')}</p><span class="ob-label">${fq('Objectif du jour','Daily goal','Tagesziel')}</span><div class="ob-goals">${[5,10,15].map(m=>choice('data-ob-goal',m,m+' min',state.settings.dailyGoal)).join('')}</div><span class="ob-label">${fq('Rappel quotidien','Daily reminder','Tägliche Erinnerung')}</span><div class="ob-goals">${choice('data-ob-reminder','on',fq('Oui','Yes','Ja'),r.on?'on':'off')}${choice('data-ob-reminder','off',fq('Non merci','No thanks','Nein danke'),r.on?'on':'off')}</div>${r.on?`<label class="ob-time"><span>${fq('À quelle heure ?','At what time?','Um wie viel Uhr?')}</span><select data-ob-time>${['16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30','20:00'].map(t=>`<option value="${t}" ${r.time===t?'selected':''}>${t}</option>`).join('')}</select></label><p class="ob-note">${fq('Ton téléphone te demandera l’autorisation d’afficher les notifications.','Your phone will ask for permission to show notifications.','Dein Telefon fragt nach der Erlaubnis für Mitteilungen.')}</p>`:''}`}
  const canNext=step===0||step===1&&p.ageBand||step===2&&p.schoolLevel!==undefined||step===3
  const next=step<3?`<button class="primary ob-next" type="button" data-ob-next ${canNext?'':'disabled'}>${fq('Continuer','Continue','Weiter')}</button>`:`<button class="primary ob-next" type="button" data-ob-finish>${fq('C’est parti !','Let’s go!','Los geht’s!')}</button>`
  return `<div class="ob-layer"><section class="ob-card" role="dialog" aria-modal="true" aria-labelledby="ob-title">${dots}${step>0?`<button class="ob-back" type="button" data-ob-back aria-label="${fq('Retour','Back','Zurück')}">←</button>`:''}${body}${next}<button class="ob-skip" type="button" data-ob-skip>${fq('Passer','Skip','Überspringen')}</button></section></div>`
}
function finishOnboarding(skipped=false){
  const p=saveLearnerProfile({done:true,skipped,finishedAt:Date.now()})
  obUi.open=false;obUi.step=0
  if(!skipped){
    if(p.reminder?.on)scheduleDailyReminder(p.reminder.time)
    state.page=p.ageBand==='3-5'?'review':'path'
  }
  saveState();render();window.scrollTo?.({top:0})
}
function onboardingHandle(target){
  if(!obUi.open)return false
  const p=learnerProfile()
  if(target.dataset.obLang){if(['fr','en'].includes(target.dataset.obLang)){state.settings.language=target.dataset.obLang;saveState()}render();return true}
  if(target.dataset.obAge){if(AGE_BANDS.includes(target.dataset.obAge))saveLearnerProfile({ageBand:target.dataset.obAge});render();return true}
  if(target.dataset.obLevel!==undefined){const n=Number(target.dataset.obLevel);if(Number.isInteger(n)&&n>=0&&n<=12)saveLearnerProfile({schoolLevel:n});render();return true}
  if(target.dataset.obGoal){const m=Number(target.dataset.obGoal);if([5,10,15].includes(m)){state.settings.dailyGoal=m;saveState()}render();return true}
  if(target.dataset.obReminder){saveLearnerProfile({reminder:{on:target.dataset.obReminder==='on',time:p.reminder?.time||'18:00'}});render();return true}
  if(target.hasAttribute('data-ob-next')){obUi.step=Math.min(3,obUi.step+1);if(obUi.step===2&&p.ageBand==='3-5'){saveLearnerProfile({schoolLevel:0});obUi.step=3}render();return true}
  if(target.hasAttribute('data-ob-back')){obUi.step=Math.max(0,obUi.step-1);if(obUi.step===2&&p.ageBand==='3-5')obUi.step=1;render();return true}
  if(target.hasAttribute('data-ob-finish')){finishOnboarding(false);return true}
  if(target.hasAttribute('data-ob-skip')){finishOnboarding(true);return true}
  return Boolean(target.closest?.('.ob-layer'))
}
document.addEventListener?.('change',event=>{const t=event.target;if(t.matches?.('[data-ob-time]')){const p=learnerProfile();saveLearnerProfile({reminder:{on:Boolean(p.reminder?.on),time:t.value}})}})
// The school level only suggests where to start: earlier villages are opened by their final exams.
function placementBanner(){
  const p=learnerProfile(),n=Number(p.schoolLevel)
  if(!(n>1)||state.pathProgress[Math.min(11,n-2)]>=PATH_NODE_COUNT)return ''
  return `<section class="ob-placement"><strong>${fq(`Tu es en niveau ${n} à l’école`,`You are in level ${n} at school`,`Du bist in Stufe ${n} in der Schule`)}</strong><p>${fq(`Valide les villages 1 à ${n-1} avec leur examen final pour arriver vite à ton niveau.`,`Pass the final exam of villages 1 to ${n-1} to reach your level quickly.`,`Bestehe die Abschlussprüfung der Dörfer 1 bis ${n-1}, um schnell deine Stufe zu erreichen.`)}</p></section>`
}

// Daily reminder: a local notification scheduled on the phone (no server, nothing sent).
function reminderPlugin(){return window.Capacitor?.Plugins?.LocalNotifications||null}
async function scheduleDailyReminder(time){
  const plugin=reminderPlugin();if(!plugin)return 'web'
  try{
    const perm=await plugin.requestPermissions();if(perm?.display!=='granted')return 'denied'
    const [hour,minute]=String(time||'18:00').split(':').map(Number)
    await plugin.cancel({notifications:[{id:1}]}).catch?.(()=>{})
    await plugin.schedule({notifications:[{id:1,title:'Thimoli',body:fq('🌴 Ton village t’attend ! 5 minutes de tamoul aujourd’hui ?','🌴 Your village is waiting! 5 minutes of Tamil today?','🌴 Dein Dorf wartet! 5 Minuten Tamil heute?'),schedule:{on:{hour,minute},allowWhileIdle:true}}]})
    return 'scheduled'
  }catch{return 'error'}
}
async function cancelDailyReminder(){const plugin=reminderPlugin();if(!plugin)return;try{await plugin.cancel({notifications:[{id:1}]})}catch{}}
function profileSettingsMarkup(){
  const p=learnerProfile(),r=p.reminder||{on:false,time:'18:00'}
  const ageLabel={'3-5':fq('3 à 5 ans','3 to 5','3 bis 5'),'6-9':fq('6 à 9 ans','6 to 9','6 bis 9'),'10-13':fq('10 à 13 ans','10 to 13','10 bis 13'),'14+':fq('14 ans et plus','14 and over','ab 14'),'adult':fq('Adulte','Adult','Erwachsen')}
  const web=!reminderPlugin()
  return `<section class="settings-group settings-profile"><span class="settings-label">${fq('MON PROFIL','MY PROFILE','MEIN PROFIL')}</span><div class="settings-card">
  <label class="setting"><div><strong>${fq('Âge','Age','Alter')}</strong><small>${fq('Une tranche d’âge seulement','An age band only','Nur eine Altersgruppe')}</small></div><select data-profile-age>${['',...AGE_BANDS].map(a=>`<option value="${a}" ${p.ageBand===a||(!p.ageBand&&!a)?'selected':''}>${a?ageLabel[a]:'—'}</option>`).join('')}</select></label>
  <label class="setting"><div><strong>${fq('Niveau à l’école tamoule','Tamil school level','Stufe in der Tamilschule')}</strong><small>${fq('Pour savoir où commencer','To know where to start','Um zu wissen, wo du anfängst')}</small></div><select data-profile-level>${Array.from({length:13},(_,i)=>`<option value="${i}" ${Number(p.schoolLevel||0)===i?'selected':''}>${i?fq('Niveau ','Level ','Stufe ')+i:fq('Je débute','Beginner','Anfänger')}</option>`).join('')}</select></label>
  <label class="setting"><div><strong>${fq('Rappel quotidien','Daily reminder','Tägliche Erinnerung')}</strong><small>${web?fq('Fonctionne dans l’app iPhone','Works in the iPhone app','Funktioniert in der iPhone-App'):fq('Une notification par jour','One notification a day','Eine Mitteilung pro Tag')}</small></div><select data-profile-reminder><option value="off" ${!r.on?'selected':''}>${fq('Désactivé','Off','Aus')}</option>${['16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30','20:00'].map(t=>`<option value="${t}" ${r.on&&r.time===t?'selected':''}>${t}</option>`).join('')}</select></label>
  <button class="setting setting-link" type="button" data-ob-restart><div><strong>${fq('Revoir l’accueil','See the welcome again','Begrüßung erneut ansehen')}</strong><small>${fq('Langue, âge, niveau, rythme','Language, age, level, pace','Sprache, Alter, Stufe, Tempo')}</small></div><span aria-hidden="true">›</span></button>
  ${plusSettingsRow()}</div></section>`
}
document.addEventListener?.('change',event=>{
  const t=event.target
  if(t.matches?.('[data-profile-age]')){if(!t.value||AGE_BANDS.includes(t.value))saveLearnerProfile({ageBand:t.value||undefined})}
  if(t.matches?.('[data-profile-level]')){const n=Number(t.value);if(Number.isInteger(n)&&n>=0&&n<=12)saveLearnerProfile({schoolLevel:n})}
  if(t.matches?.('[data-profile-reminder]')){const on=t.value!=='off';saveLearnerProfile({reminder:{on,time:on?t.value:(learnerProfile().reminder?.time||'18:00')}});if(on)scheduleDailyReminder(t.value);else cancelDailyReminder()}
})

// Thimoli Plus — TEST MODE ONLY. No real purchase exists yet, so the offer is shown
// only in the preview build; release builds never display it.
const PLUS_TEST_MODE=window.THIMOLI_RELEASE?.unlockAll===true
function isPlus(){return PLUS_TEST_MODE&&learnerProfile().plusTest===true}
function heartCost(){return isPlus()?0.5:1}
function villageHintLimit(){return isPlus()?5:3}
function livesText(){const v=Math.max(0,Number(state.lives)||0);return Number.isInteger(v)?String(v):`${Math.floor(v)}½`}
function plusSettingsRow(){
  if(!PLUS_TEST_MODE)return ''
  return `<button class="setting setting-link" type="button" data-plus-open><div><strong>Thimoli Plus ${isPlus()?'✓':''}</strong><small>${isPlus()?fq('Activé en mode test','On in test mode','Im Testmodus aktiv'):fq('Zéro pub, demi-cœurs, 5 indices (mode test)','No ads, half hearts, 5 hints (test mode)','Keine Werbung, halbe Herzen, 5 Tipps (Testmodus)')}</small></div><span aria-hidden="true">›</span></button>`
}
function plusHeartsLink(){return PLUS_TEST_MODE&&!isPlus()?`<button class="plus-link" type="button" data-plus-open>✦ ${fq('Avec Thimoli Plus : 1 erreur = ½ cœur','With Thimoli Plus: 1 mistake = ½ heart','Mit Thimoli Plus: 1 Fehler = ½ Herz')}</button>`:''}
function plusModal(){
  const gate=obUi.gate
  if(gate)return `<div class="modal-backdrop" role="presentation"><section class="modal-card plus-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><h2 id="modal-title">${fq('Demande à un parent','Ask a parent','Frag einen Elternteil')}</h2><p>${fq('Pour continuer, réponds à cette question :','To continue, answer this question:','Beantworte diese Frage, um fortzufahren:')}</p><p class="plus-gate-question">${gate.a} × ${gate.b} = ?</p><input class="plus-gate-input" inputmode="numeric" maxlength="3" data-plus-gate-input aria-label="${fq('Réponse','Answer','Antwort')}">${gate.error?`<p class="plus-gate-error" role="alert">${fq('Ce n’est pas la bonne réponse.','That is not the right answer.','Das ist nicht die richtige Antwort.')}</p>`:''}<button class="primary" type="button" data-plus-gate-check>${fq('Valider','Confirm','Bestätigen')}</button><button class="text-button" type="button" data-plus-close>${fq('Annuler','Cancel','Abbrechen')}</button></section></div>`
  const on=isPlus()
  return `<div class="modal-backdrop" data-close-modal role="presentation"><section class="modal-card plus-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button class="modal-close" type="button" data-close-modal aria-label="${fq('Fermer','Close','Schließen')}">×</button><span class="plus-badge">✦ PLUS</span><h2 id="modal-title">Thimoli Plus</h2><ul class="plus-benefits"><li><b>🚫</b><span>${fq('Zéro publicité','No ads at all','Keine Werbung')}</span></li><li><b>💗</b><span>${fq('Demi-cœurs : une erreur ne coûte qu’un demi-cœur','Half hearts: a mistake costs only half a heart','Halbe Herzen: Ein Fehler kostet nur ein halbes Herz')}</span></li><li><b>💡</b><span>${fq('5 indices par leçon au lieu de 3','5 hints per lesson instead of 3','5 Tipps pro Lektion statt 3')}</span></li><li><b>🌱</b><span>${fq('Tu soutiens l’apprentissage du tamoul','You support Tamil learning','Du unterstützt das Tamil-Lernen')}</span></li></ul><p class="plus-test-note">${fq('Mode test : aucun paiement. Le prix sera annoncé à la sortie.','Test mode: no payment. The price will be announced at launch.','Testmodus: keine Zahlung. Der Preis wird zum Start bekannt gegeben.')}</p>${on?`<button class="secondary" type="button" data-plus-off>${fq('Désactiver le mode test','Turn off test mode','Testmodus ausschalten')}</button>`:`<button class="primary" type="button" data-plus-start>${fq('Essayer Thimoli Plus','Try Thimoli Plus','Thimoli Plus testen')}</button>`}</section></div>`
}
function plusHandle(target){
  if(!PLUS_TEST_MODE)return false
  if(target.hasAttribute('data-plus-open')){obUi.gate=null;state.modal={type:'plus'};render();return true}
  if(state.modal?.type!=='plus')return false
  if(target.hasAttribute('data-plus-start')){const a=6+Math.floor(Math.random()*4),b=6+Math.floor(Math.random()*4);obUi.gate={a,b,error:false};render();window.setTimeout?.(()=>document.querySelector('[data-plus-gate-input]')?.focus?.(),50);return true}
  if(target.hasAttribute('data-plus-gate-check')&&obUi.gate){const value=Number(document.querySelector('[data-plus-gate-input]')?.value);if(value===obUi.gate.a*obUi.gate.b){obUi.gate=null;saveLearnerProfile({plusTest:true})}else obUi.gate.error=true;render();return true}
  if(target.hasAttribute('data-plus-off')){saveLearnerProfile({plusTest:false});render();return true}
  if(target.hasAttribute('data-plus-close')){obUi.gate=null;render();return true}
  return false
}
