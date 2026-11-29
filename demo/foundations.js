/* Level zero: short, original quests built from the app's shared Tamil inventory. */
// Counting answers are Tamil number words (testers asked for words, not digits); the digits
// are recalled in « Revoir les modèles ».
const FOUNDATION_NUMBER_WORDS = ['', 'ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து']
function fq(fr, en, de) { return ({ fr, en, de })[state.settings.language] || fr }
function audioLabel(text) {
  return text === 'ஃ' ? fq('Écouter le nom : āytam','Listen to the name: āytam','Namen anhören: āytam') : `${fq('Écouter','Listen','Anhören')} ${text}`
}
function foundationAudioButton(text) {
  if (typeof commercialTamilAudioAvailable !== 'function' || !commercialTamilAudioAvailable(text)) return ''
  return `<button type="button" data-speak="${text}" aria-label="${audioLabel(text)}">${speakerIcon}</button>`
}
function pronunciationLibrary() {
  const button = text => `<button type="button" data-speak="${text}" aria-label="${audioLabel(text)}"><strong lang="ta">${text}</strong><small translate="no">${text==='ஃ'?fq('āytam · nom du signe','āytam · sign name','āytam · Zeichenname'):tamilToPhonetic(text)}</small></button>`
  return `<section class="pronunciation-library"><h2>${fq('Tous les sons, à portée de doigt','Every sound at your fingertips','Alle Laute zum Anhören')}</h2><p class="writing-practice-note">${fq('Enregistrements de synthèse vocale. Écoute, puis répète tranquillement.','Synthesised recordings. Listen, then repeat at your own pace.','Synthetische Sprachaufnahmen. Höre zu und sprich in Ruhe nach.')}</p><details open><summary>${fq('Voyelles','Vowels','Vokale')} · 12</summary><div class="pronunciation-letter-grid">${alphabetGroups.vowels.map(x=>button(x.letter)).join('')}</div></details><details><summary>${fq('Consonnes et signe spécial','Consonants and special sign','Konsonanten und Sonderzeichen')} · 19</summary><div class="pronunciation-letter-grid">${[...alphabetGroups.consonants,...alphabetGroups.special].map(x=>button(x.letter)).join('')}</div></details><details><summary>${fq('Les combinaisons','Combinations','Kombinationen')} · 216</summary><label class="writing-family-select">${fq('Choisis une famille','Choose a family','Wähle eine Familie')}<select data-sound-family>${alphabetGroups.consonants.map(x=>`<option value="${x.letter}" ${state.syllableConsonant===x.letter?'selected':''}>${x.letter}</option>`).join('')}</select></label><div class="pronunciation-letter-grid">${alphabetGroups.vowels.map((_,i)=>button(uyirmeiCombo(state.syllableConsonant,i))).join('')}</div></details></section>`
}
function restoreFoundationRun(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !validFoundationQuestId(raw.id) || !['intro','play','complete'].includes(raw.phase)) return null
  // Review lessons have a fourth game; ask the catalogue when it is ready.
  let steps=6
  try { const quest=foundationQuests().find(q=>q.id===raw.id); if(quest)steps=foundationQuestions(quest).length } catch {}
  if (!Number.isInteger(raw.index) || raw.index < 0 || raw.index > (raw.phase==='complete'?steps:steps-1)) return null
  const response = raw.response && typeof raw.response === 'object' && !Array.isArray(raw.response) ? raw.response : {}
  const strings = (value, test, limit) => Array.isArray(value) ? [...new Set(value.filter(item => typeof item === 'string' && test(item)))].slice(0, limit) : []
  const entries = value => value && typeof value === 'object' && !Array.isArray(value) ? Object.entries(value) : []
  const id = value => /^\d{1,3}$/.test(value)
  const nonnegative = (value, fallback, maximum) => Number.isFinite(value) ? Math.max(0, Math.min(maximum, value)) : fallback
  // Saved drafts may come from an older build or an interrupted write. Rebuild
  // the expected shape so a missing array cannot blank the entire lesson.
  return {
    id:raw.id, phase:raw.phase, index:raw.index,
    seed:Number.isInteger(raw.seed)?raw.seed>>>0:(Date.now()>>>0),
    mistakes:Math.floor(nonnegative(raw.mistakes, 0, 100000)),
    startedAt:Number.isFinite(raw.startedAt) && raw.startedAt > 0 ? Math.min(raw.startedAt, Date.now()) : Date.now(),
    assisted:raw.assisted === true,
    feedback:['correct','wrong'].includes(raw.feedback) ? raw.feedback : null,
    stars:Math.floor(nonnegative(raw.stars, raw.phase === 'complete' ? 1 : 0, 3)),
    reward:nonnegative(raw.reward, 0, 15),
    memoryWrong:false,
    hints:Math.floor(nonnegative(raw.hints, 0, 3)),
    response:{
      key:Number.isInteger(response.key) ? response.key : -1,
      order:strings(response.order, id, 100),
      links:Object.fromEntries(entries(response.links).filter(([key,value]) => id(key) && typeof value === 'string' && id(value))),
      groups:Object.fromEntries(entries(response.groups).filter(([key,value]) => id(key) && Number.isInteger(value) && value >= 0 && value < 20)),
      value:typeof response.value === 'string' ? response.value.slice(0, 6000) : '',
      left:typeof response.left === 'string' && id(response.left) ? response.left : null,
      flipped:raw.memoryWrong ? [] : strings(response.flipped, value => /^[0-5][ab]$/.test(value), 2),
      matched:strings(response.matched, value => value.length > 0 && value.length < 256, 6)
    }
  }
}
let tamilTilesObserver = null
function fitTamilTiles() {
  tamilTilesObserver?.disconnect()
  if(!app.querySelectorAll || !document.fonts)return
  const tiles=app.querySelectorAll('.alphabet-grid-clean strong, .syllable-cell strong, .writing-picker strong, .pronunciation-letter-grid strong, .quest-hero-signs span, .quest-memory [lang="ta"], .alphabet-focus-letter > span, .kid-bubble > [lang="ta"], .feed-food > [lang="ta"], .kid-car > [lang="ta"]')
  const fit=()=>tiles.forEach(el=>{
    const parent=el.parentElement
    const style=getComputedStyle(parent)
    const available=parent.clientWidth-parseFloat(style.paddingLeft||0)-parseFloat(style.paddingRight||0)-4
    if(available<=0)return
    el.style.fontSize=''
    const size=parseFloat(getComputedStyle(el).fontSize)
    // Measure after the Tamil font is ready; keep the whole grapheme together.
    const range=document.createRange();range.selectNodeContents(el)
    const width=range.getBoundingClientRect().width
    if(width>available)el.style.fontSize=`${Math.max(16,size*available/width)}px`
  })
  document.fonts.ready.then(fit)
  if(typeof ResizeObserver!=='undefined'){
    tamilTilesObserver=new ResizeObserver(fit)
    const parents=new Set(Array.from(tiles,el=>el.parentElement))
    parents.forEach(el=>tamilTilesObserver.observe(el))
  }
}
let foundationCatalogue = null
function foundationConsonantHint(item) {
  const hints = {
    en: ['k as in kilo', 'ng as in sing', 'ch as in match', 'ny with the tongue near the palate', 't with the tongue curled back', 'n with the tongue curled back', 't with the tongue at the teeth', 'n with the tongue at the teeth', 'p as in papa', 'm as in mum', 'y as in yoga', 'a brief tapped r', 'a light l', 'between v and w', 'a deep Tamil sound with the tongue curled back', 'l with the tongue curled back', 'a strong, rapid r', 'n with the tongue behind the upper teeth'],
    de: ['k wie in Kilo', 'ng wie in singen', 'tsch wie in Matsch', 'nj mit der Zunge nahe am Gaumen', 't mit zurückgebogener Zungenspitze', 'n mit zurückgebogener Zungenspitze', 't mit der Zunge an den Zähnen', 'n mit der Zunge an den Zähnen', 'p wie in Papa', 'm wie in Mama', 'j wie in Yoga', 'ein kurz angeschlagenes r', 'ein leichtes l', 'zwischen deutschem w und englischem w', 'ein tiefer tamilischer Laut mit zurückgebogener Zunge', 'l mit zurückgebogener Zungenspitze', 'ein kräftiges, schnelles r', 'n mit der Zunge hinter den oberen Zähnen']
  }
  return hints[state.settings.language]?.[alphabetGroups.consonants.indexOf(item)] || item.hint
}
function foundationQuests() {
  if (foundationCatalogue) return foundationCatalogue
  const list = []
  const add = (kind, title, items, chapter) => list.push({ id: `q${list.length + 1}`, kind, title, items, chapter })
  // Resolve sound labels when read, so switching language never leaves cached French hints.
  for (let i = 0; i < 12; i += 3) add('vowels', ['Les premières voix', 'De nouvelles voix', 'La chasse aux voyelles', 'Les dernières voyelles'][i / 3], alphabetGroups.vowels.slice(i, i + 3).map(x => ({ ta: x.letter, get fr() { return tamilToPhonetic(x.letter) }, word: x.word })), 0)
  for (let i = 0; i < 18; i += 3) add('consonants', `Les consonnes · ${i / 3 + 1}`, alphabetGroups.consonants.slice(i, i + 3).map(x => ({ ta: x.letter, get fr() { return foundationConsonantHint(x) } })), 1)
  add('families', 'Chaque signe a sa famille', [{ta:'அ',get fr(){return fq('Voyelle','Vowel','Vokal')}}, {ta:'க்',get fr(){return fq('Consonne','Consonant','Konsonant')}}, {ta:'ஃ',get fr(){return fq('Signe spécial','Special sign','Sonderzeichen')}}], 1)
  for (const consonant of ['க்','ம்','த்']) add('combos', `${consonant} + une voyelle`, [0,1,2].map(i => ({ta:uyirmeiCombo(consonant,i),fr:`${consonant} + ${alphabetGroups.vowels[i].letter}`})), 2)
  vocabularySets.forEach(set => add('words', set.name, set.words.slice(0,4).map(([ta,fr])=>({ta,fr})), 2))
  list.forEach((quest,index)=>{quest.theme=index<4?'vowels':index<14?'consonants':['family','body','colors','school'][index-14]})
  for(const quest of window.THIMOLI_PRESCHOOL.quests)list.push({...quest,items:quest.items.map(item=>({...item,get fr(){return fq(item.labels.fr,item.labels.en,item.labels.de)}}))})
  foundationCatalogue = list
  return list
}
function foundationTitle(quest) {
  if(quest.kind==='themed')return fq(quest.title.fr,quest.title.en,quest.title.de)
  const index = foundationQuests().indexOf(quest)
  const english = ['First sounds','New sounds','Vowel hunt','The last vowels']
  const german = ['Die ersten Laute','Neue Laute','Vokalsuche','Die letzten Vokale']
  if (index < 4) return fq(quest.title, english[index], german[index])
  if (quest.kind === 'consonants') return fq(quest.title, `Consonants · ${index - 3}`, `Konsonanten · ${index - 3}`)
  if (quest.kind === 'families') return fq(quest.title, 'Find each family', 'Die Zeichenfamilien')
  if (quest.kind === 'combos') return quest.title.replace('une voyelle', fq('une voyelle','a vowel','ein Vokal'))
  return translateUiText(quest.title)
}
function foundationUnlocked(index) {
  const quest=foundationQuests()[index]
  if(!quest)return false
  if(window.THIMOLI_RELEASE?.unlockAll===true)return true
  const sequence=foundationQuests().filter(q=>q.theme===quest.theme),position=sequence.indexOf(quest)
  return position===0 || Boolean(state.foundationProgress[quest.id]) || Boolean(state.foundationProgress[sequence[position-1].id])
}
function foundationColoringQuestion(items,id,seed) {
  return {type:'sort',paint:true,visual:true,id,title:fq('La fleur des couleurs','The colour flower','Die Farbenblume'),prompt:fq('À toi de colorier !','Your turn to colour!','Jetzt malst du aus!'),palette:['#dd615d','#518cca','#6c9e69','#f1c044'],categories:items.map(item=>translateUiText(item.fr)),cards:learning.shuffle(items.map((item,i)=>({id:String(i),text:item.ta,category:i})),seed)}
}
function foundationBaseQuestions(quest) {
  if(quest.kind==='themed')return preschoolThemeQuestions(quest)
  const questIndex = foundationQuests().indexOf(quest)
  const n = questIndex + 1
  const runSeed = state.foundationRun?.id === quest.id && Number.isInteger(state.foundationRun.seed) ? state.foundationRun.seed : n
  const items = quest.items
  const match = {visual:quest.kind==='words',type:'match',id:`${quest.id}-match`,title:fq('À toi de relier','Match the pairs','Verbinde die Paare'),prompt:fq('Touche un signe, puis son partenaire.','Tap a sign, then its partner.','Tippe auf ein Zeichen und dann auf seinen Partner.'),pairs:items.map((x,i)=>({...x,id:String(i),fr:translateUiText(x.fr)})),order:learning.shuffle(items.map((_,i)=>String(i)),runSeed+101)}
  const memory = {type:'memory',id:`${quest.id}-memory`,title:fq('Le jeu des paires','Memory pairs','Das Paarspiel'),prompt:fq('Retourne deux cartes et retrouve les signes identiques.','Turn over two cards and find matching signs.','Decke zwei Karten auf und finde gleiche Zeichen.'),cards:learning.shuffle(items.slice(0,3).flatMap((x,i)=>[{id:`${i}a`,text:x.ta},{id:`${i}b`,text:x.ta}]),runSeed+211)}
  if (quest.kind === 'words') {
    memory.visual=true
    memory.prompt=fq('Associe chaque image à son mot tamoul.','Match each picture with its Tamil word.','Verbinde jedes Bild mit seinem tamilischen Wort.')
    memory.cards.forEach(card=>{if(card.id.endsWith('b'))card.picture=card.text})
    match.prompt=fq('Touche un mot, puis son image.','Tap a word, then its picture.','Tippe auf ein Wort und dann auf sein Bild.')
  } else if (items.every(item=>commercialTamilAudioAvailable(item.ta))) {
    match.soundMatch=true
    match.prompt=fq('Écoute à droite, puis relie le son à sa lettre.','Listen on the right, then match the sound to its letter.','Höre rechts zu und verbinde den Laut mit seinem Zeichen.')
  }
  const oddTarget = items[(questIndex + 1) % items.length]
  const oddCommon = items[questIndex % items.length] === oddTarget ? items[(questIndex + 2) % items.length] : items[questIndex % items.length]
  const odd = {type:'odd',id:`${quest.id}-odd`,title:fq("Trouve l’intrus",'Find the odd one out','Finde den Unterschied'),prompt:fq('Quel signe est différent des trois autres ?','Which sign is different from the other three?','Welches Zeichen ist anders als die drei anderen?'),target:oddTarget.ta,options:learning.shuffle([oddCommon.ta,oddCommon.ta,oddCommon.ta,oddTarget.ta],runSeed+223)}
  const patternA = items[questIndex % items.length]
  const patternB = items[(questIndex + 1) % items.length]
  const pattern = {type:'pattern',id:`${quest.id}-pattern`,title:fq('Continue la suite','Continue the pattern','Setze die Reihe fort'),prompt:fq('Observe le rythme et choisis le signe suivant.','Look at the pattern and choose the next sign.','Sieh dir das Muster an und wähle das nächste Zeichen.'),sequence:[patternA.ta,patternB.ta,patternA.ta,patternB.ta],target:patternA.ta,options:learning.shuffle(items.map(item=>item.ta),runSeed+227)}
  const route = [[0,3,4,7,8],[0,1,4,5,8],[0,1,2,5,8]][questIndex % 3]
  const pathTarget = items[questIndex % items.length]
  const pathDistractors=items.filter(item=>item.ta!==pathTarget.ta)
  const path = {type:'path',id:`${quest.id}-path`,title:fq('Le chemin des signes','The sign path','Der Zeichenweg'),prompt:fq(`Retrouve le chemin de « ${pathTarget.ta} ».`,`Follow the “${pathTarget.ta}” path.`,`Folge dem Weg mit „${pathTarget.ta}“.`),solution:route.map(String),cells:Array.from({length:9},(_,i)=>({id:String(i),text:route.includes(i)?pathTarget.ta:pathDistractors[(questIndex+i)%pathDistractors.length].ta}))}
  path.journey=true
  const riverOthers=pathDistractors.map(x=>x.ta)
  const river={type:'river',id:`${quest.id}-river`,title:fq('Traverse la rivière','Cross the river','Überquere den Fluss'),prompt:fq(`Saute seulement sur les pierres « ${pathTarget.ta} ».`,`Jump only on the “${pathTarget.ta}” stones.`,`Springe nur auf die Steine „${pathTarget.ta}“.`),target:pathTarget.ta,audio:commercialTamilAudioAvailable(pathTarget.ta)?pathTarget.ta:null,rows:Array.from({length:4},(_,k)=>learning.shuffle([pathTarget.ta,riverOthers[k%riverOthers.length],riverOthers[(k+1)%riverOthers.length]],runSeed+233+k))}
  const countAmount = 2 + (questIndex % 4)
  const countItem = items[questIndex % items.length]
  const count = {visual:quest.kind==='words',type:'count',id:`${quest.id}-count`,title:fq('Compte les images','Count the pictures','Zähle die Bilder'),prompt:fq('Combien en vois-tu ?','How many can you see?','Wie viele siehst du?'),item:countItem.ta,amount:countAmount,target:FOUNDATION_NUMBER_WORDS[countAmount],options:learning.shuffle([2,3,4,5].map(n=>FOUNDATION_NUMBER_WORDS[n]),runSeed+229),numberHelp:true}
  let challenge
  if (quest.kind === 'words') {
    const item = items[n % items.length]
    const units = learning.units(item.ta)
    challenge = {type:'build',id:`${quest.id}-build`,title:fq('Le mot en morceaux','Word puzzle','Wortpuzzle'),prompt:fq(`Reconstruis « ${item.fr} ».`,`Build the word for “${translateUiText(item.fr)}”.`,`Setze das Wort für „${translateUiText(item.fr)}“ zusammen.`),target:item.ta,meaning:item.fr,tokens:learning.shuffle(units.map((text,i)=>({id:String(i),text})),runSeed+307)}
  } else if (quest.kind === 'families') {
    challenge = {type:'sort',id:`${quest.id}-sort`,title:fq('Range les signes','Sort the signs','Ordne die Zeichen'),prompt:fq('À quelle famille appartient chaque signe ?','Which family does each sign belong to?','Zu welcher Familie gehört jedes Zeichen?'),categories:['Voyelle','Consonne','Signe spécial'].map(x=>translateUiText(x)),cards:[{id:'0',text:'ஈ',category:0},{id:'1',text:'ம்',category:1},{id:'2',text:'ஃ',category:2}]}
  } else {
    const target = items[1]
    challenge = {type:'select',id:`${quest.id}-select`,title:quest.kind==='vowels'?fq('Tends l’oreille','Listen closely','Hör genau hin'):fq('Le signe mystère','Mystery sign','Das gesuchte Zeichen'),prompt:quest.kind==='vowels'?fq('Écoute, puis retrouve le signe. Tu peux réécouter.','Listen and find the sign. Replay as often as you need.','Höre zu und finde das Zeichen. Du kannst es erneut anhören.'):fq(`Retrouve : ${target.fr}`,`Find: ${translateUiText(target.fr)}`,`Finde: ${translateUiText(target.fr)}`),target:target.ta,options:learning.shuffle(items.map(x=>x.ta),runSeed+401),audio:quest.kind==='vowels'?target.ta:null}
  }
  let opener = [memory,odd,pattern][questIndex % 3]
  let middle = quest.kind === 'words' && questIndex % 2 ? count : questIndex % 2 ? river : match
  if (quest.kind === 'words') {
    const item=items[runSeed%items.length]
    const pictureChoice={type:'select',visual:true,id:`${quest.id}-picture`,title:fq('Trouve son image','Find the picture','Finde das Bild'),prompt:fq('Quel dessin correspond à ce mot ?','Which picture matches this word?','Welches Bild passt zu diesem Wort?'),display:item.ta,target:item.ta,imageOptions:true,options:learning.shuffle(items.map(x=>x.ta),runSeed+419),optionLabels:Object.fromEntries(items.map(x=>[x.ta,translateUiText(x.fr)]))}
    opener=questIndex%2?pictureChoice:memory
    middle=questIndex%2?count:match
    challenge.picture=item.ta
    challenge.prompt=fq('Reconstruis le mot de cette image.','Build the word for this picture.','Setze das Wort zu diesem Bild zusammen.')
    challenge.target=item.ta;challenge.meaning=item.fr
    const units=learning.units(item.ta)
    challenge.tokens=learning.shuffle(units.map((text,i)=>({id:String(i),text})),runSeed+307)
    if (questIndex%2) {
      const hole=units.length-1,target=units[hole]
      challenge={type:'gap',id:`${quest.id}-picture-gap`,picture:item.ta,title:fq('Le morceau manquant','The missing piece','Das fehlende Teil'),prompt:fq('Complète le mot de cette image.','Complete the word for this picture.','Ergänze das Wort zu diesem Bild.'),parts:units,hole,target,meaning:item.fr,options:learning.shuffle([...new Set([target,...items.flatMap(x=>learning.units(x.ta))])].slice(0,4),runSeed+421)}
    }
    if (items[0].ta==='சிவப்பு') {
      middle={type:'sort',visual:true,id:`${quest.id}-colors`,title:fq('Les paniers de couleurs','Colour baskets','Die Farbkörbe'),prompt:fq('Range chaque objet dans sa couleur.','Sort each object by its colour.','Ordne jedes Objekt seiner Farbe zu.'),categories:items.slice(0,2).map(x=>translateUiText(x.fr)),cards:learning.shuffle(Array.from({length:4},(_,i)=>({id:String(i),text:items[i%2].ta,picture:items[i%2].ta,category:i%2})),runSeed+423)}
      // Shapes are taught in their own theme (t-shapes); the colours lesson only sorts colours.
      if(runSeed%3===0)middle=foundationColoringQuestion(items,`${quest.id}-paint`,runSeed+431)
    }
    if (items[0].ta==='அம்மா') {
      middle={type:'sort',visual:true,id:`${quest.id}-family-groups`,title:fq('Les familles d’images','Picture groups','Bildergruppen'),prompt:fq('Qui est un parent ? Qui est un frère ou une sœur ?','Who is a parent? Who is a brother or sister?','Wer ist ein Elternteil? Wer ist Bruder oder Schwester?'),categories:[fq('Parents','Parents','Eltern'),fq('Frères et sœurs','Brothers and sisters','Geschwister')],cards:learning.shuffle(items.map((x,i)=>({id:String(i),text:x.ta,picture:x.ta,category:i<2?0:1})),runSeed+429)}
    }
    if (items[0].ta==='பள்ளி') {
      middle={type:'build',visual:true,id:`${quest.id}-picture-order`,title:fq('Du plus petit au plus grand','From fewest to most','Von wenigen zu vielen'),prompt:fq('Compte les objets, puis range les cartes du plus petit au plus grand nombre.','Count the objects, then order the cards from fewest to most.','Zähle die Objekte und ordne die Karten von wenigen zu vielen.'),words:true,target:'ஒன்று இரண்டு மூன்று',tokens:learning.shuffle(['ஒன்று','இரண்டு','மூன்று'].map((text,i)=>({id:String(i),text,picture:'புத்தகம்',amount:i+1})),runSeed+425)}
    }
    const recorded=items.filter(x=>commercialTamilAudioAvailable(x.ta))
    if(recorded.length>=2) {
      // Listen to another word than the one rebuilt at the end (testers saw the same word again and again).
      const heard=recorded.find(x=>x.ta!==items[n % items.length].ta&&x.ta!==item.ta)||recorded[runSeed%recorded.length]
      opener={...pictureChoice,id:`${quest.id}-listen-picture`,display:null,audio:heard.ta,target:heard.ta,title:fq('Écoute et retrouve','Listen and find','Höre zu und finde'),prompt:fq('Écoute le mot et touche son image.','Listen to the word and tap its picture.','Höre das Wort und tippe auf sein Bild.')}
    }
  }
  // Word lessons were short (3 games): add the other practice game, so both pairing and counting come back.
  if (quest.kind === 'words') return [opener, middle, ...(middle === count ? [match] : [count]), challenge]
  return [opener,middle,challenge]
}
function foundationGameArt(kind) {
  const star='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/></svg>'
  const shell=content=>`<span class="foundation-game-art art-${kind}" aria-hidden="true">${content}</span>`
  if(kind==='listen')return shell(`<span class="art-letter art-letter-main" lang="ta">அ</span><span class="art-speaker">${speakerIcon}</span><span class="art-spark art-spark-one">${star}</span>`)
  if(kind==='match')return shell('<svg class="art-link" viewBox="0 0 100 110" fill="none"><path d="M22 67c-1 22 44 31 60 2" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 7"/><circle cx="22" cy="67" r="5" fill="#ef906a" stroke="#fffaf4" stroke-width="3"/><circle cx="82" cy="69" r="5" fill="#409779" stroke="#fffaf4" stroke-width="3"/></svg><span class="art-letter art-letter-left" lang="ta">அ</span><span class="art-letter art-letter-right" lang="ta">ஆ</span>')
  return shell('<span class="art-letter art-letter-trace" lang="ta">இ</span><svg class="art-trace" viewBox="0 0 100 110" fill="none"><path d="M42 43c-23 9-27 32-12 43 15 11 35-2 45-17" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="2 6"/></svg><svg class="art-pencil" viewBox="0 0 28 88"><path d="M5 12h18v53H5Z" fill="#efa83b"/><path d="M5 12h7v53H5Z" fill="#ffd370"/><path d="M5 12V7a9 9 0 0 1 18 0v5" fill="#ee826a"/><path d="M5 15h18v7H5Z" fill="#284e66"/><path d="m5 65 9 20 9-20Z" fill="#eccda5"/><path d="m11 78 3 7 3-7Z" fill="#284e66"/></svg>')
}
// Signs from the earlier steps of the same theme, newest first. A quest that
// follows another one replays them mixed with today's signs, so each step
// builds on the last instead of starting from zero.
function foundationReviewItems(quest) {
  const sequence=foundationQuests().filter(q=>q.theme===quest.theme),position=sequence.indexOf(quest)
  const seen=new Set(quest.items.map(x=>x.ta)),out=[]
  for(let i=position-1;i>=0&&out.length<3;i--)for(const item of sequence[i].items)if(out.length<3&&!seen.has(item.ta)){seen.add(item.ta);out.push(item)}
  // A theme with a single lesson borrows pictured words from themes the child already finished.
  const pictured=quest=>['themed','words'].includes(quest.kind)&&quest.mode!=='numbers'
  if(out.length<2&&pictured(quest)&&typeof vocabularyPicture==='function'&&state.foundationProgress) {
    const borrowed=[]
    for(const other of foundationQuests()){
      if(other.theme===quest.theme||!pictured(other)||!state.foundationProgress[other.id])continue
      for(const item of other.items)if(!seen.has(item.ta)&&vocabularyPicture(item.ta)){seen.add(item.ta);borrowed.push(item)}
    }
    // Each run starts somewhere else in what the child knows, so it isn't always the same words.
    const seed=state.foundationRun?.id===quest.id&&Number.isInteger(state.foundationRun.seed)?state.foundationRun.seed:0
    const start=borrowed.length?seed%borrowed.length:0
    for(let i=0;i<borrowed.length&&out.length<3;i++)out.push(borrowed[(start+i)%borrowed.length])
  }
  return out
}
function foundationMixQuestion(quest,review,seed,useMatch) {
  const pool=learning.shuffle([...quest.items.slice(0,2),...review.slice(0,2)],seed+601)
  const visual=['words','themed'].includes(quest.kind)&&quest.mode!=='numbers'&&typeof vocabularyPicture==='function'
  const title=fq('Le grand mélange','The big mix','Die große Mischung')
  if(useMatch)return {type:'match',visual,id:`${quest.id}-mix-match`,title,prompt:visual?fq('Les anciens et les nouveaux mots : relie chaque mot à son image.','Old and new words: match each word to its picture.','Alte und neue Wörter: Verbinde jedes Wort mit seinem Bild.'):fq('Les anciens et les nouveaux signes : relie chacun à son son.','Old and new signs: match each one to its sound.','Alte und neue Zeichen: Verbinde jedes mit seinem Laut.'),pairs:pool.map((x,i)=>({...x,id:String(i),fr:x.number?String(x.number):translateUiText(x.fr)})),order:learning.shuffle(pool.map((_,i)=>String(i)),seed+607)}
  return {type:'memory',big:true,visual,id:`${quest.id}-mix-memory`,title,prompt:visual?fq('Retrouve chaque image et son mot, les anciens comme les nouveaux.','Find each picture and its word, old and new.','Finde jedes Bild und sein Wort, alte und neue.'):fq('Retrouve les paires, les anciens signes comme les nouveaux.','Find the pairs, old signs and new ones.','Finde die Paare, alte und neue Zeichen.'),cards:learning.shuffle(pool.flatMap((x,i)=>[{id:`${i}a`,text:x.ta},{id:`${i}b`,text:x.ta,...(visual?{picture:x.ta}:{})}]),seed+613)}
}
// Vowel and consonant lessons end with the ear and the hand: compare two
// close sounds, then trace one of today's letters with the finger.
function foundationLetterSteps(quest,seed) {
  if(!['vowels','consonants'].includes(quest.kind))return []
  const items=quest.items,steps=[]
  if(quest.kind==='vowels') {
    const pair=pronunciationPairs.find(p=>items.some(x=>x.ta===p.short||x.ta===p.long))
    if(pair&&commercialTamilAudioAvailable(pair.short)&&commercialTamilAudioAvailable(pair.long)) {
      const target=seed%2?pair.long:pair.short
      steps.push({type:'select',compare:true,id:`${quest.id}-compare`,title:fq('Court ou long ?','Short or long?','Kurz oder lang?'),prompt:fq('Écoute bien la durée du son, puis choisis le bon signe.','Listen to how long the sound lasts, then pick the right sign.','Hör auf die Länge des Lauts und wähle dann das richtige Zeichen.'),audio:target,target,lengths:{[pair.short]:'short',[pair.long]:'long'},options:[pair.short,pair.long]})
    }
  } else {
    const heard=items.filter(x=>commercialTamilAudioAvailable(x.ta))
    if(heard.length>=2) {
      const a=heard[seed%heard.length],b=heard[(seed+1)%heard.length]
      steps.push({type:'select',compare:true,id:`${quest.id}-compare`,title:fq('Lequel tu entends ?','Which one do you hear?','Welches hörst du?'),prompt:fq('Deux signes, un seul son. Écoute et choisis.','Two signs, one sound. Listen and choose.','Zwei Zeichen, ein Laut. Hör zu und wähle.'),audio:a.ta,target:a.ta,options:learning.shuffle([a.ta,b.ta],seed+631)})
    }
  }
  const letter=items[seed%items.length].ta
  if(writingCurriculum[0].items.some(x=>x.text===letter))steps.push({type:'trace',id:`${quest.id}-trace`,title:fq('Trace la lettre','Trace the letter','Zeichne den Buchstaben nach'),prompt:fq('Suis le modèle avec ton doigt.','Follow the guide with your finger.','Fahre die Vorlage mit dem Finger nach.'),target:letter,audio:letter})
  return steps
}
// Old exercise shapes are turned into the validated games (village-games.js).
function foundationQuestions(quest) {
  const qs=foundationQuestionsRaw(quest)
  return typeof villageGameConvert==='function'?qs.map(q=>villageGameConvert(q)).filter(Boolean):qs
}
function foundationQuestionsRaw(quest) {
  const seed=state.foundationRun?.id===quest.id&&Number.isInteger(state.foundationRun.seed)?state.foundationRun.seed:foundationQuests().indexOf(quest)+1
  const letters=['vowels','consonants'].includes(quest.kind)
  const visual=['words','themed'].includes(quest.kind)&&quest.mode!=='numbers'
  const heard=quest.items[seed%quest.items.length],spoken=kidAudio(heard.ta)?heard:quest.items.find(x=>kidAudio(x.ta))
  let base=foundationBaseQuestions(quest).map((q,step)=>{
    if(q.type==='memory') {
      // Sound memory: for letters one card shows the sign, its partner only speaks.
      const sound=letters&&quest.items.every(x=>kidAudio(x.ta))
      return {...q,cards:q.cards.map(c=>({...c,...(sound&&c.id.endsWith('b')?{sound:true}:{})})),prompt:sound?fq('Une carte montre le signe, l’autre le fait entendre. Retrouve les paires.','One card shows the sign, the other one speaks it. Find the pairs.','Eine Karte zeigt das Zeichen, die andere spricht es. Finde die Paare.'):q.prompt}
    }
    // Word puzzles use numbered boxes; picture gaps show the word as letter tiles.
    if(q.type==='build'&&!q.slots&&!q.visual&&!q.words&&q.tokens.every(t=>!t.picture&&!t.number))return {...q,slots:true,wordSlots:true,audio:kidAudio(q.target)?q.target:q.audio}
    if(q.type==='gap'&&q.picture&&!q.tiles&&!q.words){const word=q.parts.join('');return {...q,tiles:true,audio:kidAudio(word)?word:q.audio}}
    if(!letters)return q
    if(step===0&&q.type==='odd'&&spoken)return kidHarvest(`${quest.id}-harvest`,quest.items,spoken.ta)
    if(step===0&&q.type==='pattern')return kidTrain(`${quest.id}-train`,quest,seed)||q
    if(step===2&&q.type==='select'&&kidAudio(q.target))return kidFeed(`${quest.id}-feed`,quest.items,q.target,seed)
    return q
  })
  base=[...base,...foundationLetterSteps(quest,seed)]
  const review=foundationReviewItems(quest)
  if(review.length<2)return base
  const out=base.map(q=>{
    // Plain sign choices also hide yesterday's signs among the answers.
    if(q.type==='select'&&!q.compare&&!q.imageOptions&&!q.visual&&!q.picture)return {...q,options:learning.shuffle([...new Set([...q.options,...review.map(x=>x.ta)])],seed+617)}
    return q
  })
  // The big mix: pop bubbles of a new sign, then of an old one.
  const freshPool=quest.items.filter(x=>kidAudio(x.ta)),oldPool=review.filter(x=>kidAudio(x.ta))
  // Today's word is not one the two games just before asked for.
  const recent=new Set(out.slice(-2).flatMap(q=>[q.target,q.audio,q.picture,q.display,q.modelWord]).filter(x=>typeof x==='string').map(x=>learning.normalize(x)))
  const fresh=freshPool.find(x=>!recent.has(learning.normalize(x.ta)))||spoken
  const old=oldPool.length?oldPool[seed%oldPool.length]:null
  if(fresh&&old&&(!visual||typeof vocabularyPicture==='function')) {
    const pool=[fresh,...quest.items.filter(item=>item.ta!==fresh.ta).slice(0,2),...review]
    out.push({...kidBubbles(`${quest.id}-mix-bubbles`,pool,[fresh.ta,old.ta],seed,visual),title:fq('Le grand mélange','The big mix','Die große Mischung'),prompt:visual?fq('Deux manches : un mot d’aujourd’hui, puis un mot déjà appris. Écoute et éclate les bonnes bulles.','Two rounds: a word from today, then one you already know. Listen and pop the right bubbles.','Zwei Runden: ein Wort von heute, dann eines, das du schon kennst. Hör zu und lass die richtigen Blasen platzen.'):fq('Deux manches : un son d’aujourd’hui, puis un son déjà appris. Écoute et éclate les bonnes bulles.','Two rounds: a sound from today, then one you already know. Listen and pop the right bubbles.','Zwei Runden: ein Laut von heute, dann einer, den du schon kennst. Hör zu und lass die richtigen Blasen platzen.')})
  } else out.push(foundationMixQuestion(quest,review,seed,base.some(q=>q.type==='memory')))
  return out
}
function memoryPairs(q){return q.cards.length/2}
function foundationsHome() {
  if(state.foundationTheme)return preschoolThemeView(state.foundationTheme)
  const quests = foundationQuests()
  const done = quests.filter(q => state.foundationProgress[q.id]).length
  const running = state.foundationRun && quests.find(q=>q.id===state.foundationRun.id) && state.foundationRun.phase !== 'complete'
  const next = running ? quests.find(q=>q.id===state.foundationRun.id) : quests.find((q,i)=>!state.foundationProgress[q.id]&&foundationUnlocked(i)) || quests[0]
  const missionStar='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/></svg>'
  return `<div class="app-view page-foundation-quests preschool-home foundation-illustrated">${statusBar()}${pageIntroBanner("review")}${logoBar()}
    ${preschoolThemeGrid()}
    ${bottomNav()}</div>`
}
function startFoundationQuest(id) {
  const quests=foundationQuests(), index=quests.findIndex(q=>q.id===id)
  if(index<0 || !foundationUnlocked(index))return
  if(state.foundationRun?.id!==id || state.foundationRun.phase==='complete')state.foundationRun={id,phase:'intro',index:0,mistakes:0,assisted:false,response:{},seed:(Date.now()^Math.floor(Math.random()*0xffffffff))>>>0,startedAt:Date.now()}
  state.page='lesson';state.lessonMode='Quêtes';state.activePathNode=null;state.examKind=null;state.examVillage=null
  stopTamilAudio(); saveState(); updateUrl('lesson');render();window.scrollTo(0,0)
}
function blankFoundationResponse(index) { return {key:index,order:[],links:{},groups:{},value:'',left:null,flipped:[],matched:[]} }
function foundationNextQuestId(id) {
  const quests=foundationQuests(),current=quests.find(q=>q.id===id)
  if(!current || !state.foundationProgress[id])return null
  const sequence=quests.filter(q=>q.theme===current.theme),next=sequence[sequence.indexOf(current)+1]
  return next && foundationUnlocked(quests.indexOf(next)) ? next.id : null
}
function foundationResponse() {
  const run=state.foundationRun
  if(run.response?.key!==run.index)run.response=blankFoundationResponse(run.index)
  // A reload during the short wrong-pair animation must never leave two cards stuck open.
  if(!run.memoryWrong&&run.response.flipped?.length>=2)run.response.flipped=[]
  return run.response
}
function foundationQuestView() {
  const run=state.foundationRun, quest=foundationQuests().find(q=>q.id===run?.id)
  if(!quest)return foundationsHome()
  const qs=foundationQuestions(quest), r=foundationResponse()
  if(run.phase==='play'&&run.index>=qs.length){finishFoundationQuest();saveState()}
  const q=qs[run.index], review=foundationReviewItems(quest)
  const head=`<header class="quest-play-head"><button class="icon-button" type="button" data-foundation-theme="${quest.theme}" aria-label="${fq('Retour au thème','Back to theme','Zurück zum Thema')}">×</button>${progressBar(run.phase==='complete'?100:run.index/qs.length*100,fq('Avancée de la quête','Quest progress','Quest-Fortschritt'))}<span>${Math.min(run.index+1,qs.length)}/${qs.length}</span></header>`
  if(run.phase==='complete')return `<div class="app-view quest-play quest-finish">${statusBar()}${head}${mascot('celebrate','quest-finish-mascot','')}<span class="eyebrow">${fq('QUÊTE TERMINÉE','QUEST COMPLETE','QUEST GESCHAFFT')}</span><h1>${fq('Une étape de plus !','One step further!','Ein Schritt weiter!')}</h1><div class="quest-stars" aria-label="${run.stars}/3">${'★'.repeat(run.stars)}${'☆'.repeat(3-run.stars)}</div><p>${fq('Tu as travaillé','You practised','Du hast geübt')} <strong>${foundationTitle(quest)}</strong>.</p><p class="quest-reward">${run.reward?`+${run.reward} XP`:fq('Entraînement supplémentaire','Extra practice','Zusätzliches Training')}</p>${foundationNextQuestId(quest.id)?`<button class="primary" data-quest-start="${foundationNextQuestId(quest.id)}" type="button">${fq('Étape suivante','Next step','Nächster Schritt')} →</button>`:''}<button class="${foundationNextQuestId(quest.id)?'secondary':'primary'}" data-go="review" type="button">${fq('Retour à mon aventure','Back to my adventure','Zurück zum Abenteuer')} →</button><button class="text-button" data-quest-start="${quest.id}" type="button">${fq('Rejouer pour progresser','Play again to improve','Noch einmal üben')}</button></div>`
  if(run.phase==='intro')return `<div class="app-view quest-play">${statusBar()}${head}<span class="eyebrow">${fq('AVANT DE JOUER','BEFORE YOU PLAY','BEVOR ES LOSGEHT')}</span><h1>${foundationTitle(quest)}</h1><p class="quest-instruction">${(review.length>=2?fq('Observe ces modèles. Dans les jeux, ils seront mélangés avec ce que tu as déjà appris.','Look at these examples. In the games they’ll be mixed with what you already know.','Schau dir diese Beispiele an. In den Spielen werden sie mit dem gemischt, was du schon kannst.'):fq('Observe ces modèles. Tu vas les retrouver dans les petits jeux.','Look at these examples. You’ll use them in the short games.','Schau dir diese Beispiele an. Du brauchst sie in den kleinen Spielen.'))}</p>${quest.kind==='words'&&quest.items[0]?.ta==='அம்மா'&&typeof familyLearningDiagram==='function'?familyLearningDiagram():''}<div class="quest-models ${['words','themed'].includes(quest.kind)?'quest-models-visual':''}">${quest.items.map(x=>`<article>${x.number?`<div class="quest-model-picture preschool-number-model">${x.number}</div>`:['words','themed'].includes(quest.kind)&&typeof vocabularyPicture==='function'?`<div class="quest-model-picture">${vocabularyPicture(x.ta)}</div>`:''}<strong lang="ta">${x.ta}</strong><span>${translateUiText(x.fr)}</span>${foundationAudioButton(x.ta)}</article>`).join('')}</div>${review.length>=2?`<div class="quest-review"><span class="eyebrow">${fq('ON RÉVISE AUSSI','WE ALSO REVIEW','WIR WIEDERHOLEN AUCH')}</span><div>${review.map(x=>`<span lang="ta">${x.ta}</span>`).join('')}</div></div>`:''}<button class="primary" type="button" data-quest="begin">${fq('J’ai observé, je joue','Ready to play','Bereit zum Spielen')} →</button></div>`
  let body
  if(q.type==='memory')body=`<div class="quest-memory ${['words','themed'].includes(quest.kind)?'quest-memory-words':''} ${q.big?'quest-memory-big':''}">${q.cards.map(card=>{const paired=r.matched.includes(card.text),visible=paired||r.flipped.includes(card.id),wrong=run.memoryWrong&&r.flipped.includes(card.id);return `<button type="button" data-quest="flip" data-value="${card.id}" class="${visible?'is-revealed':''} ${paired?'is-paired':''} ${wrong?'is-wrong':''}" aria-label="${visible?(card.sound?fq('Carte son','Sound card','Klangkarte'):card.text):fq('Carte cachée','Hidden card','Verdeckte Karte')}" ${paired||run.feedback||run.memoryWrong?'disabled':''}><span ${visible?'lang="ta"':'aria-hidden="true"'}>${visible?(card.sound?`<span class="quest-memory-sound" aria-hidden="true">${speakerIcon}</span>${paired?`<small class="quest-memory-pronunciation" lang="ta">${activityEscape(card.text)}</small>`:''}`:card.picture?`<span class="quest-memory-picture" aria-hidden="true">${vocabularyPicture(card.picture)}</span>`:`${activityEscape(card.text)}${['words','themed'].includes(quest.kind)?`<small class="quest-memory-pronunciation" lang="ta-Latn" translate="no">${activityEscape(tamilToPhonetic(card.text))}</small>`:''}`):''}</span></button>`}).join('')}</div><p class="quest-memory-count ${run.memoryWrong?'is-wrong':''}" role="${run.memoryWrong?'alert':'status'}">${run.memoryWrong?fq('Pas la même paire… regarde bien, les cartes vont se retourner.','Not a pair… look closely, the cards will turn back.','Kein Paar… schau genau hin, die Karten drehen sich zurück.'):`${r.matched.length}/${memoryPairs(q)} ${fq('paires retrouvées','pairs found','Paare gefunden')}`}</p>`
  else if(q.type==='trace')body=run.feedback?`<div class="quest-trace-done" lang="ta">${q.target}</div>`:`<section class="writing-board-card quest-trace"><canvas id="writing-canvas" class="writing-canvas" data-letter="${q.target}" data-guided="true" data-auto="true" aria-label="${fq('Zone de dessin','Drawing area','Zeichenfläche')} ${q.target}"></canvas><div class="quest-trace-meter" aria-hidden="true"><i id="quest-trace-meter"></i></div><div class="quest-trace-row"><div id="writing-feedback" class="writing-feedback" aria-live="polite"><span>${fq('Passe ton doigt sur la lettre pour la colorier.','Run your finger over the letter to colour it in.','Fahre mit dem Finger über den Buchstaben, um ihn auszumalen.')}</span></div><b id="quest-trace-stars" class="quest-trace-stars" aria-hidden="true">☆☆☆</b></div></section>`
  else if(['bubbles','feed','train','river','harvest'].includes(q.type))body=kidGameBody(q,r,run)
  else body=kidHideHinted(activityBody(q,r,run.feedback?'disabled':'',run.feedback),q,r)
  const kidGame=['bubbles','feed','train','river','harvest'].includes(q.type)
  const ready=q.type==='trace'||kidGame?false:q.type==='memory'?r.matched.length===memoryPairs(q):learning.ready(q,r)
  const traceActions=`<div class="writing-actions"><button class="secondary" type="button" data-writing-clear>${fq('Effacer','Clear','Löschen')}</button></div><button class="text-button quest-trace-skip" type="button" data-quest="trace-skip">${fq('Passer ce tracé','Skip this tracing','Diese Zeichnung überspringen')}</button>`
  return `<div class="app-view quest-play learning-page child-exercise">${statusBar()}${head}${activityGameHeading(q.title,q.prompt,foundationTitle(quest))}<div class="kid-tools"><button class="kid-say" type="button" data-quest="say" aria-label="${fq('Écouter la consigne','Hear the instructions','Anleitung anhören')}">${speakerIcon}<span>${fq('Consigne','Instructions','Anleitung')}</span></button>${kidHintButton(q,run)}</div>${q.audio&&q.type!=='bubbles'?q.type==='feed'?'':(q.imageOptions||['train','river','harvest','trace'].includes(q.type)||q.slots||(q.type==='gap'&&q.tiles)||(q.type==='select'&&q.compare)?`<div class="quest-listen-big"><button class="quest-listen-round" type="button" data-speak="${q.audio}" aria-label="${fq('Écouter le mot','Listen to the word','Wort anhören')}">${speakerIcon}</button><small>${fq('Touche pour réécouter','Tap to listen again','Tippe zum erneuten Hören')}</small></div>`:`<button class="quest-listen" type="button" data-speak="${q.audio}">${speakerIcon}<span>${fq('Écouter le son','Listen to the sound','Laut anhören')}</span></button>`):''}<section class="learning-workspace">${body}</section>${run.feedback==='correct'?kidConfetti():''}${run.feedback?`<section class="quest-feedback ${run.feedback}">${mascot(run.feedback==='correct'?'success':'correction','','')}<div><strong>${run.feedback==='correct'?fq('Bien joué !','Well done!','Gut gemacht!'):fq('On réessaie ensemble','Let’s try again','Versuchen wir es noch einmal')}</strong><p>${run.feedback==='correct'?fq('Tu peux passer au défi suivant.','You can move on to the next challenge.','Weiter zur nächsten Aufgabe.'):fq('Compare avec les modèles, puis corrige ta réponse. Tu ne perds pas de cœur ici.','Check the examples and try again. You won’t lose a heart here.','Vergleiche mit den Beispielen und versuche es erneut. Hier verlierst du kein Herz.')}</p>${q.type==='match'?`<p class="learning-solution">${activitySolutionMarkup(q,r,run.feedback)}</p>`:''}${activityMeaningMarkup(q,run.feedback)}</div></section><button class="primary" type="button" data-quest="${run.feedback==='correct'?'next':'retry'}">${run.feedback==='correct'?fq('Continuer','Continue','Weiter'):fq('Réessayer','Try again','Erneut versuchen')} →</button>`:q.type==='trace'?traceActions:kidGame||q.type==='vgame'||q.type==='memory'||(q.type==='count'&&q.digit)||(q.type==='select'&&q.imageOptions)||(q.type==='gap'&&q.tiles)||(q.type==='build'&&q.slots)||(q.type==='sort'&&q.baskets)||q.type==='odd'||q.type==='pattern'||(q.type==='select'&&q.compare)?'':`<button class="primary" type="button" data-quest="check" ${ready?'':'disabled'}>${fq('Valider mon défi','Check my challenge','Aufgabe prüfen')}</button>`}<details class="quest-help"><summary>${fq('Revoir les modèles','See the examples again','Beispiele noch einmal ansehen')}</summary>${q.numberHelp?`<div class="quest-number-help">${[2,3,4,5].map(n=>`<p><b>${n}</b> = <strong lang="ta">${FOUNDATION_NUMBER_WORDS[n]}</strong>${foundationAudioButton(FOUNDATION_NUMBER_WORDS[n])}</p>`).join('')}</div>`:''}${quest.items.map(x=>`<div class="quest-audio-model"><p><strong lang="ta">${x.ta}</strong> · ${translateUiText(x.fr)}</p>${foundationAudioButton(x.ta)}</div>`).join('')}</details></div>`
}
function finishFoundationQuest() {
  const run=state.foundationRun
  if(run.phase==='complete')return
  const quest=foundationQuests().find(q=>q.id===run.id),steps=quest?foundationQuestions(quest).length:3
  const stars=Math.min(run.hints?2:3,run.assisted?1:run.mistakes===0?3:run.mistakes<steps?2:1)
  const before=state.foundationProgress[run.id]
  state.foundationProgress[run.id]={stars:Math.max(before?.stars||0,stars),timestamp:Date.now()}
  run.stars=stars;run.reward=before?0:15;run.phase='complete'
  if(!before){state.sessions.push({timestamp:Date.now(),duration:Math.max(0.1,Math.min(30,(Date.now()-run.startedAt)/60000)),accuracy:Math.round(steps/(steps+run.mistakes)*100),xp:15,mode:'Quêtes',village:null});state.sessions=state.sessions.slice(-100)}
}
function foundationHandle(target) {
  if(preschoolThemeHandle(target))return true
  if(target.dataset.questStart){startFoundationQuest(target.dataset.questStart);return true}
  if(state.page!=='lesson'||state.lessonMode!=='Quêtes'||!state.foundationRun)return false
  const action=target.dataset.quest||target.dataset.activity
  if(!action)return false
  const run=state.foundationRun, quest=foundationQuests().find(q=>q.id===run.id)
  if(!quest)return true
  const q=foundationQuestions(quest)[run.index],r=foundationResponse(),value=target.dataset.value
  if(action==='begin'){run.phase='play';run.feedback=null}
  else if(action==='next'&&run.feedback==='correct'){stopTamilAudio();run.index++;run.feedback=null;run.response={};if(run.index>=foundationQuestions(quest).length)finishFoundationQuest()}
  else if(action==='retry'){stopTamilAudio();lastAutoSpeechKey='';run.feedback=null;run.memoryWrong=false;run.response=blankFoundationResponse(run.index)}
  else if(!run.feedback&&run.phase==='play'){
    if(action==='flip'&&q.type==='memory'&&!run.memoryWrong&&r.flipped.length<2){const card=q.cards.find(x=>x.id===value);if(card&&!r.flipped.includes(value)&&!r.matched.includes(card.text)){r.flipped.push(value);if((card.sound||(!card.picture&&q.visual))&&kidAudio(card.text))speakTamil(card.text);if(r.flipped.length===2){const a=q.cards.find(x=>x.id===r.flipped[0]),b=q.cards.find(x=>x.id===r.flipped[1]);if(a.text===b.text){r.matched.push(a.text);r.flipped=[];playFeedbackTone(true);if(r.matched.length===memoryPairs(q))run.feedback='correct'}else{if(!q.big)run.mistakes++;run.memoryWrong=true;playFeedbackTone(false);const runId=run.id,step=run.index,wrongCards=r.flipped.slice();window.setTimeout(()=>{const current=state.foundationRun;if(state.page==='lesson'&&current?.id===runId&&current.index===step&&current.memoryWrong&&wrongCards.every((id,i)=>current.response?.flipped?.[i]===id)){current.response.flipped=[];current.memoryWrong=false;saveState();render()}},900)}}}}
    else if(action==='say'){kidSayInstruction(translateUiText(q.prompt));return true}
    else if(action==='hint'){if(!kidApplyHint(q,r,run))return true;if(q.type==='memory'&&r.matched.length===memoryPairs(q))run.feedback='correct'}
    else if(action==='pop'&&q.type==='bubbles'){const b=q.bubbles.find(x=>x.id===value),round=kidBubbleRound(q,r);if(!b||r.order.includes(value))return true;if(b.text===q.rounds[round]){r.order.push(value);r.left=null;if(r.value===value)r.value='';playFeedbackTone(true);const next=kidBubbleRound(q,r);if(next>=q.rounds.length)run.feedback='correct';else if(next>round&&kidAudio(q.rounds[next]))window.setTimeout(()=>speakTamil(q.rounds[next]),450)}else{r.left=value;run.mistakes++;playFeedbackTone(false)}}
    else if(action==='answer'&&(q.type==='feed'||q.type==='train')){r.value=value;const correct=value===q.target;run.feedback=correct?'correct':'wrong';if(!correct)run.mistakes++;playFeedbackTone(correct)}
    else if(action==='stone'&&q.type==='river'){const [k,j]=String(value).split('-').map(Number),step=r.order.length;if(k!==step||!q.rows[k])return true;const s=q.rows[k][j];if(kidAudio(s))speakTamil(s);if(s===q.target){r.order.push(j);r.left=null;r.value='';playFeedbackTone(true);if(r.order.length>=q.rows.length)run.feedback='correct'}else{r.left=value;run.mistakes++;playFeedbackTone(false)}}
    else if(action==='harvest-done'&&q.type==='harvest'){run.feedback='correct';playFeedbackTone(true)}
    else if(action==='left'&&q.type==='sort'&&q.baskets){r.left=value;r.wrong=null;const c=q.cards.find(x=>x.id===value);if(c&&kidAudio(c.text))speakTamil(c.text)}
    else if(action==='sort'&&q.baskets){const cat=Number(target.dataset.category),word=q.basketWords?.[cat];if(!value){if(word&&kidAudio(word))speakTamil(word)}else{const c=q.cards.find(x=>x.id===value);if(c&&c.category===cat){r.groups[value]=cat;r.left=null;r.wrong=null;if(kidAudio(c.text))speakTamil(c.text);if(word&&kidAudio(word))window.setTimeout(()=>speakTamil(word),900);playFeedbackTone(true);if(q.cards.every(x=>r.groups[x.id]!==undefined))run.feedback='correct'}else{r.wrong=value;r.left=null;run.mistakes++;playFeedbackTone(false)}}}
    else if(action==='add'&&q.type==='build'&&q.slots){if(!r.order.includes(value)&&r.order.length<q.tokens.length){r.order.push(value);r.wrong=false;const t=q.tokens.find(x=>x.id===value);if(t&&kidAudio(t.text))speakTamil(t.text);if(r.order.length===q.tokens.length){const correct=learning.check(q,r);if(correct)run.feedback='correct';else{r.wrong=true;run.mistakes++}playFeedbackTone(correct)}}}
    else if(action==='remove'&&q.type==='build'&&q.slots){r.order=r.order.filter(x=>x!==value);r.wrong=false}
    else if(action==='left'){r.left=value;if(q&&q.type==='match'&&!q.soundMatch){const p=q.pairs.find(x=>x.id===value);if(p&&typeof commercialTamilAudioAvailable==='function'&&commercialTamilAudioAvailable(p.ta)&&typeof speakTamil==='function')speakTamil(p.ta)}}
    else if(action==='right'&&q?.type==='match'&&q.soundMatch&&r.left===null){const p=q.pairs.find(x=>x.id===value);if(p&&typeof speakTamil==='function')speakTamil(p.ta)}
    else if(action==='right'&&r.left!==null){if(q?.type==='match'&&q.soundMatch){const p=q.pairs.find(x=>x.id===value);if(p&&typeof speakTamil==='function')speakTamil(p.ta)}Object.keys(r.links).forEach(k=>{if(r.links[k]===value)delete r.links[k]});r.links[r.left]=value;r.left=null}
    else if(action==='pick'){r.value=value;if((q.type==='select'&&(q.imageOptions||q.compare))||q.type==='count'||(q.type==='gap'&&q.tiles)||q.type==='odd'||q.type==='pattern'){const correct=learning.check(q,r);if(correct){run.feedback='correct';r.wrong=null;const said=q.type==='gap'?(q.hiddenModel||q.parts.join('')):q.target;if(q.compare&&q.lengths){const short=Object.keys(q.lengths).find(k=>q.lengths[k]==='short'),long=Object.keys(q.lengths).find(k=>q.lengths[k]==='long');window.setTimeout(()=>speakTamil(short),700);window.setTimeout(()=>speakTamil(long),1700)}else if(said&&kidAudio(said))speakTamil(said)}else{r.wrong=value;r.value='';run.mistakes++}playFeedbackTone(correct)}}
    else if(action==='add'&&!r.order.includes(value))r.order.push(value)
    else if(action==='remove')r.order=r.order.filter(x=>x!==value)
    else if(action==='sort')r.groups[value]=Number(target.dataset.category)
    else if(action==='trace-check'&&q.type==='trace'){validateWritingCanvas();const kind=state.writingResult?.kind;if(kind!=='success'&&kind!=='almost'){saveState();return true}state.writingResult=null;run.feedback='correct'}
    else if(action==='trace-skip'&&q.type==='trace'){state.writingResult=null;run.mistakes++;run.feedback='correct'}
    else if(action==='check'){const ready=q.type!=='trace'&&(q.type==='memory'?r.matched.length===memoryPairs(q):learning.ready(q,r));if(!ready)return true;const correct=q.type==='memory'||learning.check(q,r);run.feedback=correct?'correct':'wrong';if(!correct)run.mistakes++;playFeedbackTone(correct)}
  }
  saveState();render();return true
}
// ---- Preschool games: bubbles, feed the monster, letter train, light bulb ----
const KID_HINTS_PER_LESSON = 3
function kidAudio(text) { return typeof commercialTamilAudioAvailable === 'function' && commercialTamilAudioAvailable(text) }
function kidBubbles(id, pool, targets, seed, visual) {
  // Each target floats three times among a few other signs from the lesson.
  const others = pool.filter(x => !targets.includes(x.ta))
  const list = []
  targets.forEach(ta => { for (let i = 0; i < 3; i++) list.push(pool.find(x => x.ta === ta)) })
  for (let i = 0; list.length < 9 && others.length; i++) list.push(others[i % others.length])
  const bubbles = learning.shuffle(list.map(x => x.ta), seed + 641).map((ta, i) => ({ id: String(i), text: ta, ...(visual ? { picture: ta } : {}) }))
  return { type: 'bubbles', visual, id, title: fq('Les bulles à éclater', 'Pop the bubbles', 'Blasen platzen lassen'), prompt: visual ? fq('Écoute le mot, puis éclate toutes les bulles avec la bonne image.', 'Listen to the word, then pop every bubble with the right picture.', 'Hör das Wort und lass alle Blasen mit dem richtigen Bild platzen.') : fq('Écoute le son, puis éclate toutes les bulles avec ce signe.', 'Listen to the sound, then pop every bubble with that sign.', 'Hör den Laut und lass alle Blasen mit diesem Zeichen platzen.'), rounds: targets, bubbles, audio: targets[0] }
}
function kidBubbleRound(q, r) {
  let round = 0
  while (round < q.rounds.length && q.bubbles.filter(b => b.text === q.rounds[round]).every(b => r.order.includes(b.id))) round++
  return round
}
function kidFeed(id, items, target, seed) {
  const others = items.filter(x => x.ta !== target).map(x => x.ta)
  return { type: 'feed', id, title: fq('Nourris le petit monstre', 'Feed the little monster', 'Füttere das kleine Monster'), prompt: fq('Écoute le son qu’il réclame, puis donne-lui la lettre qui fait ce son.', 'Listen to the sound it asks for, then give it the letter that makes that sound.', 'Hör dir den Laut an, den es möchte, und gib ihm den Buchstaben, der so klingt.'), target, audio: target, options: learning.shuffle([target, ...others.slice(0, 2)], seed + 653) }
}
function kidTrain(id, quest, seed) {
  const alphabet = (quest.kind === 'vowels' ? alphabetGroups.vowels : alphabetGroups.consonants).map(x => x.letter)
  const target = quest.items[seed % quest.items.length].ta, at = alphabet.indexOf(target)
  if (at < 0) return null
  const start = Math.max(0, Math.min(alphabet.length - 4, at - 1 - (seed % 2)))
  const cars = alphabet.slice(start, start + 4)
  const options = learning.shuffle([...new Set([target, ...quest.items.map(x => x.ta)])].slice(0, 3), seed + 659)
  return { type: 'train', id, title: fq('Le train des lettres', 'The letter train', 'Der Buchstabenzug'), prompt: fq('Un wagon est vide. Quelle lettre monte dans le train ?', 'One carriage is empty. Which letter gets on the train?', 'Ein Wagen ist leer. Welcher Buchstabe steigt ein?'), cars: cars.map(ta => ta === target ? null : ta), target, options, audio: target }
}
function kidMonster(state) {
  const art = typeof vocabularyGameIllustration === 'function' ? vocabularyGameIllustration('monster') : ''
  return art.replace('class="vocabulary-game-art', 'class="feed-monster ' + (state ? 'is-' + state + ' ' : '') + 'vocabulary-game-art')
}
function kidGameBody(q, r, run, attr = 'quest') {
  const out = new Set(r.groups ? Object.keys(r.groups).filter(k => r.groups[k] === 99).map(k => q.options?.[Number(k)]) : [])
  if (q.type === 'river') {
    const step = r.order.length, done = step >= q.rows.length || run.feedback === 'correct'
    const thimoli = `<img class="kid-river-thimoli" src="${typeof mascotSources === 'object' ? (mascotSources.hint || mascotSources.welcome) : ''}" alt="">`
    const rows = q.rows.map((row, k) => `<div class="kid-river-row${k === step && !done ? ' is-now' : ''}">${row.map((s, j) => { const id = `${k}-${j}`, on = r.order[k] === j; return `<button type="button" class="kid-stone${on ? ' is-on' : ''}${r.left === id ? ' is-sinking' : ''}${r.value === id ? ' is-hint' : ''}" data-${attr}="stone" data-value="${id}" lang="ta" aria-label="${s}" ${k === step && !run.feedback ? '' : 'disabled'}>${s}${on && k === step - 1 && !done ? thimoli : ''}</button>` }).join('')}</div>`).reverse().join('')
    const left = q.rows.length - step
    return `<p class="kid-river-left" aria-live="polite">${done ? '' : fq(`Encore ${left} saut${left > 1 ? 's' : ''}`, `${left} jump${left > 1 ? 's' : ''} left`, `Noch ${left} Sprung${left > 1 ? 'e' : ''}`)}</p><div class="kid-river"><div class="kid-river-bank is-top">${done ? thimoli : ''}<span aria-hidden="true">${typeof vocabularyPicture === 'function' ? vocabularyPicture('வீடு') : ''}</span><em>${fq('La maison', 'Home', 'Zuhause')}</em></div>${rows}<div class="kid-river-bank is-bottom">${step === 0 ? thimoli : ''}<em>${fq('Départ', 'Start', 'Start')}</em></div></div>`
  }
  if (q.type === 'harvest') {
    const tree = (typeof vocabularyGameIllustration === 'function' ? vocabularyGameIllustration('orchard') : '').replace('class="vocabulary-game-art', 'class="kid-harvest-tree vocabulary-game-art')
    const basket = typeof vocabularyGameIllustration === 'function' ? vocabularyGameIllustration('basket') : ''
    return `<div class="kid-harvest" id="kid-harvest" data-target="${q.target}" data-others="${q.others.join('|')}" data-need="${q.need}" tabindex="0" aria-label="${fq('Le verger', 'The orchard', 'Der Obstgarten')}">${tree}<div class="kid-harvest-basket" aria-hidden="true">${basket}<b>${run.feedback === 'correct' ? q.need : 0}</b></div>${run.feedback ? '' : `<button type="button" class="primary kid-harvest-start">▶ ${fq('Commencer', 'Start', 'Los geht’s')}</button>`}</div><p class="kid-harvest-left" aria-live="polite">${run.feedback === 'correct' ? '' : fq(`Attrape ${q.need} lettres`, `Catch ${q.need} letters`, `Fang ${q.need} Buchstaben`)}</p>`
  }
  if (q.type === 'bubbles') {
    const round = kidBubbleRound(q, r), current = q.rounds[Math.min(round, q.rounds.length - 1)]
    const remaining = q.bubbles.filter(b => b.text === current && !r.order.includes(b.id)).length
    const listen = `<div class="quest-listen-big"><button class="quest-listen-round" type="button" data-speak="${current}" aria-label="${fq('Réécouter', 'Listen again', 'Nochmal hören')}">${speakerIcon}</button><small>${remaining ? fq(`Encore ${remaining} bulle${remaining > 1 ? 's' : ''}`, `${remaining} bubble${remaining > 1 ? 's' : ''} left`, `Noch ${remaining} Blase${remaining > 1 ? 'n' : ''}`) : ''}</small></div>`
    const steps = q.rounds.length > 1 ? `<p class="bubbles-round">${fq('Manche', 'Round', 'Runde')} ${Math.min(round + 1, q.rounds.length)}/${q.rounds.length}</p>` : ''
    const words=!q.visual&&q.bubbles.some(b=>learning.units(b.text).length>2)
    return `${listen}${steps}<div class="bubbles-field ${q.visual ? 'is-visual' : ''} ${words ? 'has-words' : ''}">${q.bubbles.map((b, i) => { const popped = r.order.includes(b.id), shake = r.left === b.id, glow = r.value === b.id && !popped; return `<button type="button" class="kid-bubble ${popped ? 'is-popped' : ''} ${shake ? 'is-wrong' : ''} ${glow ? 'is-hint' : ''}" style="--i:${i}" data-${attr}="pop" data-value="${b.id}" ${popped || run.feedback ? 'disabled' : ''} aria-label="${popped ? fq('Bulle éclatée', 'Popped bubble', 'Geplatzte Blase') : b.text}">${popped ? '<span class="kid-bubble-pop" aria-hidden="true">✦</span>' : b.picture && typeof vocabularyPicture === 'function' ? `<span class="kid-bubble-picture">${vocabularyPicture(b.picture)}</span>` : `<span lang="ta">${b.text}</span>`}</button>` }).join('')}</div>`
  }
  if (q.type === 'feed') {
    const mood = run.feedback === 'correct' ? 'happy' : run.feedback === 'wrong' ? 'yuck' : ''
    const ask = `<button class="feed-ask" type="button" data-speak="${q.audio || q.target}" aria-label="${fq('Écouter le son que veut le monstre', 'Hear the sound the monster wants', 'Den Laut anhören, den das Monster möchte')}">${speakerIcon}<span>${fq('Miam ! Écoute ce que je veux', 'Yum! Hear what I want', 'Mjam! Hör, was ich möchte')}</span></button>`
    return `<div class="feed-scene">${run.feedback ? '' : ask}<div class="feed-mouth" data-feed-mouth>${kidMonster(mood)}${run.feedback === 'correct' ? `<span class="feed-eaten" lang="ta">${q.target}</span>` : ''}</div><div class="feed-foods">${q.options.map(v => `<button type="button" class="feed-food ${r.value === v ? 'is-chosen' : ''} ${out.has(v) ? 'is-out' : ''}" data-${attr}="answer" data-value="${v}" ${run.feedback || out.has(v) ? 'disabled' : ''}><span lang="ta">${v}</span></button>`).join('')}</div><p class="feed-tip">${fq('Glisse la bonne lettre jusqu’à sa bouche, ou touche-la.', 'Drag the right letter to its mouth, or tap it.', 'Zieh den richtigen Buchstaben zu seinem Mund oder tippe darauf.')}</p></div>`
  }
  if (q.type === 'train') {
    const placed = run.feedback === 'correct' ? q.target : r.value || ''
    return `<div class="kid-train${run.feedback === 'correct' ? ' is-leaving' : ''}" aria-label="${fq('Le train', 'The train', 'Der Zug')}"><span class="kid-loco" aria-hidden="true"><svg viewBox="0 0 80 64"><rect x="6" y="18" width="50" height="32" rx="8" fill="#ef6b4f"/><rect x="40" y="6" width="22" height="44" rx="6" fill="#d9573d"/><rect x="45" y="12" width="12" height="12" rx="3" fill="#fff6e9"/><rect x="12" y="8" width="10" height="12" rx="2" fill="#5a4a42"/><circle cx="20" cy="54" r="8" fill="#22313f"/><circle cx="46" cy="54" r="8" fill="#22313f"/></svg></span>${q.cars.map(c => `<${c === null ? 'span' : 'button type="button"'} class="kid-car ${c === null ? 'is-empty' : ''} ${c === null && run.feedback === 'wrong' ? 'is-wrong' : ''}" ${c === null ? '' : `data-speak="${c}" aria-label="${c}"`}><b lang="ta">${c === null ? (placed || '?') : c}</b><i></i><i></i></${c === null ? 'span' : 'button'}>`).join('')}</div><div class="kid-train-options">${q.options.map(v => `<button type="button" class="learning-tile ${out.has(v) ? 'is-out' : ''}" data-${attr}="answer" data-value="${v}" ${run.feedback || out.has(v) ? 'disabled' : ''}><span lang="ta">${v}</span></button>`).join('')}</div>`
  }
  return ''
}
function kidHintButton(q, run) {
  if (run.feedback || q.type === 'trace' || q.type === 'harvest' || q.type === 'vgame') return ''
  const left = KID_HINTS_PER_LESSON - (run.hints || 0)
  const bulb = typeof kuralBulbIcon === 'string' ? kuralBulbIcon : '💡'
  return `<button class="kid-hint ${left ? '' : 'is-empty'}" type="button" data-quest="hint" ${left ? '' : 'disabled'} aria-label="${fq('Utiliser une ampoule', 'Use a light bulb', 'Eine Glühbirne benutzen')}">${bulb}<span>${left ? fq(`Un indice · ${left}`, `A hint · ${left}`, `Ein Tipp · ${left}`) : fq('Plus d’ampoule', 'No bulbs left', 'Keine Glühbirne mehr')}</span></button>`
}
// One bulb never answers the whole game: it removes a wrong choice, places one
// pair or one piece, or makes one good bubble glow.
function kidApplyHint(q, r, run, limit = KID_HINTS_PER_LESSON) {
  if ((run.hints || 0) >= limit || ['trace', 'read', 'write'].includes(q.type)) return false
  let used = false
  if (q.type === 'memory' && q.cards.some(c => c.pair !== undefined)) { const pair = q.pairs.map(p => p.id).find(id => !r.matched.includes(id)); if (pair) { r.matched.push(pair); r.flipped = []; used = true } }
  else if (q.type === 'memory') { const text = q.cards.map(c => c.text).find(t => !r.matched.includes(t)); if (text) { r.matched.push(text); r.flipped = []; used = true } }
  else if (q.type === 'match') { const pair = q.pairs.find(p => r.links[p.id] !== p.id); if (pair) { Object.keys(r.links).forEach(k => { if (r.links[k] === pair.id) delete r.links[k] }); r.links[pair.id] = pair.id; used = true } }
  else if (q.type === 'bubbles') { const current = q.rounds[kidBubbleRound(q, r)]; const b = q.bubbles.find(x => x.text === current && !r.order.includes(x.id)); if (b) { r.value = b.id; used = true } }
  else if (q.type === 'build' || q.tokens && q.type === 'listen') { const order = q.tokens.slice().sort((a, b) => Number(a.id) - Number(b.id)).map(t => t.id); const good = []; for (const id of order) { if (r.order[good.length] === id) good.push(id); else break } if (good.length < order.length) { r.order = [...good, order[good.length]]; used = true } }
  else if (q.type === 'river') { const k = r.order.length; if (k < q.rows.length) { r.value = `${k}-${q.rows[k].indexOf(q.target)}`; used = true } }
  else if (q.type === 'path') { const good = []; for (const id of q.solution) { if (r.order[good.length] === id) good.push(id); else break } if (good.length < q.solution.length) { r.order = [...good, q.solution[good.length]]; used = true } }
  else if (q.type === 'sort') { const card = q.cards.find(c => r.groups[c.id] !== c.category); if (card) { r.groups[card.id] = card.category; used = true } }
  else if (q.options) {
    if (!r.groups || typeof r.groups !== 'object') r.groups = {}
    const wrong = q.options.map((v, i) => [v, i]).filter(([v, i]) => v !== q.target && r.groups[i] !== 99)
    const distinct = new Set(q.options.filter((v, i) => r.groups[i] !== 99))
    if (wrong.length && distinct.size > 2) { const [v] = wrong[0]; q.options.forEach((x, i) => { if (x === v) r.groups[i] = 99 }); if (r.value === v) r.value = ''; used = true }
  }
  if (used) { run.hints = (run.hints || 0) + 1; playFeedbackTone(true) }
  return used
}
function kidHideHinted(html, q, r) {
  if (!q.options || !r.groups) return html
  for (const [k, v] of Object.entries(r.groups)) if (v === 99) { const value = q.options[Number(k)]; if (value) html = html.split(`data-value="${activityEscape(value)}"`).join(`data-value="${activityEscape(value)}" disabled data-hint-out`) }
  return html
}
function kidSayInstruction(text) {
  try {
    if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') return
    const lang = { fr: 'fr-FR', en: 'en-GB', de: 'de-DE' }[state.settings.language] || 'fr-FR'
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang; utterance.rate = 0.92
    const voice = window.speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(lang.slice(0, 2)))
    if (voice) utterance.voice = voice
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(utterance)
  } catch {}
}
function kidConfetti() {
  return `<div class="kid-confetti" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>`
}
// Drag a sign to the monster's mouth; a plain tap still works everywhere.
if (typeof document !== 'undefined' && document.addEventListener) {
  let drag = null
  document.addEventListener('pointerdown', event => {
    const food = event.target.closest?.('.feed-food:not([disabled])')
    if (!food) return
    drag = { food, x: event.clientX, y: event.clientY, moved: false }
  })
  document.addEventListener('pointermove', event => {
    if (!drag) return
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 8) return
    drag.moved = true
    drag.food.classList.add('is-dragging')
    drag.food.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`
  })
  document.addEventListener('pointerup', event => {
    if (!drag) return
    const { food, moved } = drag; drag = null
    food.classList.remove('is-dragging'); food.style.transform = ''
    if (!moved) return
    // The browser may still send a click after a drag: ignore it, we decide here.
    food.dataset.dragged = '1'
    window.setTimeout(() => { delete food.dataset.dragged }, 350)
    const mouth = document.querySelector('[data-feed-mouth]')?.getBoundingClientRect()
    if (mouth && event.clientX >= mouth.left && event.clientX <= mouth.right && event.clientY >= mouth.top && event.clientY <= mouth.bottom) foundationHandle({ dataset: { quest: 'answer', value: food.dataset.value } })
  })
  document.addEventListener('click', event => {
    if (event.target.closest?.('[data-dragged]')) { event.preventDefault(); event.stopPropagation() }
  }, true)
}
// ---- Harvest game: letters fall from a mango tree, the child slides the basket ----
function kidHarvest(id, items, target) {
  const others = items.filter(x => x.ta !== target).map(x => x.ta).slice(0, 3)
  return { type: 'harvest', id, title: fq('La cueillette', 'The harvest', 'Die Ernte'), prompt: fq(`Attrape dans ton panier les lettres « ${target} ». Laisse tomber les autres.`, `Catch the “${target}” letters in your basket. Let the others fall.`, `Fang die Buchstaben „${target}“ mit deinem Korb. Lass die anderen fallen.`), target, audio: target, others, need: 4 }
}
function setupKidHarvest() {
  const box = typeof app !== 'undefined' && app.querySelector ? app.querySelector('#kid-harvest') : null
  if (!box || box.__ready) return
  box.__ready = true
  const start = box.querySelector('.kid-harvest-start'), basket = box.querySelector('.kid-harvest-basket'), count = basket && basket.querySelector('b'), left = box.parentElement && box.parentElement.querySelector('.kid-harvest-left')
  if (!start || !basket) return
  const target = box.dataset.target, others = (box.dataset.others || '').split('|').filter(Boolean), need = Number(box.dataset.need) || 4
  let bx = 0.5, got = 0, items = [], running = false, last = 0, spawnIn = 0, seq = 0, drag = false
  const setB = x => { bx = Math.max(0.14, Math.min(0.86, x)); basket.style.left = bx * 100 + '%' }
  const xOf = e => { const b = box.getBoundingClientRect(); return (e.clientX - b.left) / b.width }
  box.addEventListener('pointerdown', e => { if (!running || e.target.closest('button')) return; drag = true; setB(xOf(e)); try { box.setPointerCapture?.(e.pointerId) } catch (err) {} })
  box.addEventListener('pointermove', e => { if (drag) setB(xOf(e)) })
  const up = () => { drag = false }
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up)
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') setB(bx - 0.12); if (e.key === 'ArrowRight') setB(bx + 0.12) })
  const say = t => { if (kidAudio(t)) speakTamil(t) }
  const spawn = () => {
    seq++
    const good = seq % 2 === 1 || !others.length || Math.random() < 0.35
    const t = good ? target : others[Math.floor(Math.random() * others.length)]
    const el = document.createElement('span'); el.className = 'kid-harvest-fruit'; el.lang = 'ta'; el.textContent = t; box.appendChild(el)
    items.push({ el, t, x: 0.12 + Math.random() * 0.76, y: 60, v: 55 + Math.random() * 20 })
  }
  const tick = () => {
    if (!running || !box.isConnected) return
    const now = performance.now(), dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
    spawnIn -= dt; if (spawnIn <= 0) { spawn(); spawnIn = 1.9 }
    const W = box.clientWidth, H = box.clientHeight, by = H - 14 - basket.offsetHeight
    for (const it of items.slice()) {
      it.y += it.v * dt; it.el.style.transform = `translate(${it.x * W}px,${it.y}px)`
      if (it.y + 54 >= by && it.y < by + 20 && Math.abs(it.x - bx) * W < basket.offsetWidth * 0.56) {
        items.splice(items.indexOf(it), 1); it.el.classList.add('is-caught'); window.setTimeout(() => it.el.remove(), 260); say(it.t)
        if (it.t === target) {
          got++; count.textContent = got
          basket.classList.remove('is-yum'); void basket.offsetWidth; basket.classList.add('is-yum')
          const l = need - got
          if (left) left.textContent = l > 0 ? fq(`Encore ${l} lettre${l > 1 ? 's' : ''}`, `${l} more letter${l > 1 ? 's' : ''}`, `Noch ${l} Buchstabe${l > 1 ? 'n' : ''}`) : ''
          if (got >= need) { running = false; items.forEach(i => i.el.remove()); items = []; window.setTimeout(() => foundationHandle({ dataset: { quest: 'harvest-done' } }), 700); return }
        } else { basket.classList.remove('is-wrong'); void basket.offsetWidth; basket.classList.add('is-wrong') }
      } else if (it.y > H) { items.splice(items.indexOf(it), 1); it.el.remove() }
    }
    window.setTimeout(tick, 16)
  }
  start.addEventListener('click', e => { e.stopPropagation(); start.hidden = true; running = true; last = 0; spawnIn = 0.3; say(target); tick() })
  setB(0.5)
}
// ---- Tracing: the letter is checked after each stroke, no validate button ----
function foundationTraceStroke() {
  const run = state.foundationRun
  if (!run || run.feedback || state.page !== 'lesson') return
  const quest = foundationQuests().find(x => x.id === run.id), q = quest && foundationQuestions(quest)[run.index]
  if (!q || q.type !== 'trace') return
  const res = validateWritingCanvas(true)
  if (!res) return
  const pct = Math.min(100, Math.round((res.coverage || 0) / 0.68 * 100)), n = pct >= 100 ? 3 : pct >= 66 ? 2 : pct >= 33 ? 1 : 0
  const meter = app.querySelector('#quest-trace-meter'); if (meter) meter.style.width = pct + '%'
  const stars = app.querySelector('#quest-trace-stars'); if (stars) stars.textContent = '★'.repeat(n) + '☆'.repeat(3 - n)
  if (res.dotOk !== false && (res.kind === 'success' || (res.kind === 'almost' && (res.coverage || 0) >= 0.68))) {
    if (Array.isArray(state.writingTraced) && !state.writingTraced.includes(q.target)) state.writingTraced.push(q.target)
    run.feedback = 'correct'; playFeedbackTone(true); if (kidAudio(q.target)) speakTamil(q.target); saveState(); render()
  } else if (res.dotOk === false && pct >= 66) {
    const f = app.querySelector('#writing-feedback'); if (f) f.innerHTML = `<span>${fq('Presque ! Trace toute la lettre, sans oublier les points ou les petits signes à part.', 'Almost! Trace the whole letter, including dots and small separate signs.', 'Fast! Zeichne den ganzen Buchstaben, auch Punkte und kleine Zeichen.')}</span>`
  } else if (pct >= 100) {
    const f = app.querySelector('#writing-feedback'); if (f) f.innerHTML = `<span>${fq('Reste bien sur la lettre, puis continue.', 'Stay on the letter, then keep going.', 'Bleib auf dem Buchstaben und mach weiter.')}</span>`
  }
}
