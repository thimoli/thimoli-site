/* Original Thimoli preschool programme. Labels are explicit in all three UI
   languages. Numbers name quantities, not the historical Tamil numeral signs.
   Legacy q1..q18 retain their IDs and content so earned progress survives. */
(() => {
  const themes = [
    ['vowels','Voyelles','Vowels','Vokale','peach','அ'],
    ['numbers','Chiffres','Numbers','Zahlen','sky','123'],
    ['colors','Couleurs','Colours','Farben','sun','சிவப்பு'],
    ['body','Corps','Body','Körper','mint','கை'],
    ['animals','Animaux','Animals','Tiere','lavender','பூனை'],
    ['family','Famille','Family','Familie','rose','அம்மா'],
    ['shapes','Formes','Shapes','Formen','aqua','வட்டம்'],
    ['home','Maison','Home','Zuhause','peach','வீடு'],
    ['consonants','Consonnes','Consonants','Konsonanten','lavender','க்'],
    ['fruits','Fruits','Fruit','Obst','sun','மாம்பழம்'],
    ['vegetables','Légumes','Vegetables','Gemüse','mint','தக்காளி'],
    ['school','École','School','Schule','sky','புத்தகம்'],
    ['clothes','Vêtements','Clothes','Kleidung','rose','சட்டை'],
    ['actions','Actions','Actions','Aktionen','aqua','ஓடு'],
    ['greetings','Salutations','Greetings','Begrüßungen','sun','வணக்கம்'],
    ['time','Jours et temps','Days and time','Tage und Zeit','sky','காலை'],
    ['nature','Nature','Nature','Natur','mint','மரம்'],
    ['transport','Transports','Transport','Verkehr','peach','பேருந்து']
  ].map(([id,fr,en,de,tone,art])=>({id,labels:{fr,en,de},tone,art}));
  const words = (rows) => rows.map(([ta,fr,en,de])=>({ta,labels:{fr,en,de}}));
  const quests=[];
  const add=(id,theme,title,rows,extra={})=>quests.push({id:'t-'+id,theme,title,items:words(rows),kind:'themed',...extra});
  const numberWords='ஒன்று இரண்டு மூன்று நான்கு ஐந்து ஆறு ஏழு எட்டு ஒன்பது பத்து பதினொன்று பன்னிரண்டு பதின்மூன்று பதினான்கு பதினைந்து பதினாறு பதினேழு பதினெட்டு பத்தொன்பது இருபது'.split(' ');
  const frNumbers='un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt'.split(' ');
  const enNumbers='one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  const deNumbers='eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn zwanzig'.split(' ');
  // 21..30 one by one, then the tens up to 100 (added 10 Nov 2026; earlier quest ids unchanged).
  numberWords.push(...'இருபத்தொன்று இருபத்திரண்டு இருபத்துமூன்று இருபத்துநான்கு இருபத்தைந்து இருபத்தாறு இருபத்தேழு இருபத்தெட்டு இருபத்தொன்பது முப்பது'.split(' '));
  frNumbers.push(...'vingt-et-un vingt-deux vingt-trois vingt-quatre vingt-cinq vingt-six vingt-sept vingt-huit vingt-neuf trente'.split(' '));
  enNumbers.push(...'twenty-one twenty-two twenty-three twenty-four twenty-five twenty-six twenty-seven twenty-eight twenty-nine thirty'.split(' '));
  deNumbers.push(...'einundzwanzig zweiundzwanzig dreiundzwanzig vierundzwanzig fünfundzwanzig sechsundzwanzig siebenundzwanzig achtundzwanzig neunundzwanzig dreißig'.split(' '));
  for(const [start,end] of [[1,3],[4,6],[7,10],[11,13],[14,16],[17,20],[21,23],[24,26],[27,30]]) {
    add('numbers-'+start,'numbers',{fr:`Je compte de ${start} à ${end}`,en:`Count from ${start} to ${end}`,de:`Von ${start} bis ${end} zählen`},numberWords.slice(start-1,end).map((ta,i)=>[ta,frNumbers[start-1+i],enNumbers[start-1+i],deNumbers[start-1+i]]),{mode:'numbers'});
    quests.at(-1).items.forEach((item,i)=>item.number=start+i);
  }
  const tens=[[10,'பத்து','dix','ten','zehn'],[20,'இருபது','vingt','twenty','zwanzig'],[30,'முப்பது','trente','thirty','dreißig'],[40,'நாற்பது','quarante','forty','vierzig'],[50,'ஐம்பது','cinquante','fifty','fünfzig'],[60,'அறுபது','soixante','sixty','sechzig'],[70,'எழுபது','soixante-dix','seventy','siebzig'],[80,'எண்பது','quatre-vingts','eighty','achtzig'],[90,'தொண்ணூறு','quatre-vingt-dix','ninety','neunzig'],[100,'நூறு','cent','one hundred','hundert']];
  for(const [from,to] of [[10,50],[60,100]]) {
    const rows=tens.filter(([n])=>n>=from&&n<=to);
    add('numbers-tens-'+from,'numbers',{fr:`De 10 en 10 : ${from} à ${to}`,en:`Counting in tens: ${from} to ${to}`,de:`In Zehnerschritten: ${from} bis ${to}`},rows.map(([,ta,fr,en,de])=>[ta,fr,en,de]),{mode:'numbers'});
    quests.at(-1).items.forEach((item,i)=>item.number=rows[i][0]);
  }
  add('body-hands','body',{fr:'Mes mains et mon sourire',en:'My hands and my smile',de:'Meine Hände und mein Lächeln'},[['கை','main','hand','Hand'],['வாய்','bouche','mouth','Mund'],['கால்','jambe / pied','leg / foot','Bein / Fuß']]);
  add('shapes','shapes',{fr:'Ronds, carrés et triangles',en:'Circles, squares and triangles',de:'Kreise, Quadrate und Dreiecke'},[['வட்டம்','cercle','circle','Kreis'],['சதுரம்','carré','square','Quadrat'],['முக்கோணம்','triangle','triangle','Dreieck']],{mode:'shapes'});
  add('animals','animals',{fr:'Mes amis les animaux',en:'My animal friends',de:'Meine Tierfreunde'},[['பூனை','chat','cat','Katze'],['நாய்','chien','dog','Hund'],['பசு','vache','cow','Kuh'],['பறவை','oiseau','bird','Vogel'],['மீன்','poisson','fish','Fisch'],['ஆடு','chèvre','goat','Ziege']]);
  add('animals-forest','animals',{fr:'Dans la forêt',en:'In the forest',de:'Im Wald'},[['யானை','éléphant','elephant','Elefant'],['புலி','tigre','tiger','Tiger'],['குரங்கு','singe','monkey','Affe'],['கரடி','ours','bear','Bär'],['முயல்','lapin','rabbit','Hase']]);
  add('animals-wings','animals',{fr:'Plumes et carapaces',en:'Feathers and shells',de:'Federn und Panzer'},[['மயில்','paon','peacock','Pfau'],['கிளி','perroquet','parrot','Papagei'],['ஆமை','tortue','tortoise','Schildkröte'],['நண்டு','crabe','crab','Krabbe'],['குதிரை','cheval','horse','Pferd']]);
  add('colors-more','colors',{fr:'D’autres couleurs',en:'More colours',de:'Mehr Farben'},[['வெள்ளை','blanc','white','Weiß'],['கறுப்பு','noir','black','Schwarz'],['ஊதா','violet','purple','Lila'],['இளஞ்சிவப்பு','rose','pink','Rosa'],['ஆரஞ்சு','orange','orange','Orange'],['பழுப்பு','marron','brown','Braun'],['சாம்பல்','gris','grey','Grau']]);
  add('colors-rare','colors',{fr:'Les couleurs rares',en:'Rare colours',de:'Seltene Farben'},[['தங்கம்','or','gold','Gold'],['வெள்ளி','argent','silver','Silber'],['வெண்கலம்','bronze','bronze','Bronze']]);
  add('fruits','fruits',{fr:'Le panier des fruits',en:'The fruit basket',de:'Der Obstkorb'},[['ஆப்பிள்','pomme','apple','Apfel'],['வாழைப்பழம்','banane','banana','Banane'],['மாம்பழம்','mangue','mango','Mango']]);
  add('vegetables','vegetables',{fr:'Au potager',en:'In the vegetable garden',de:'Im Gemüsegarten'},[['மஞ்சள் முள்ளங்கி','carotte','carrot','Karotte'],['தக்காளி','tomate','tomato','Tomate'],['வெங்காயம்','oignon','onion','Zwiebel']]);
  add('vegetables-market','vegetables',{fr:'Au marché',en:'At the market',de:'Auf dem Markt'},[['கத்தரிக்காய்','aubergine','aubergine','Aubergine'],['மிளகாய்','piment','chilli','Chili'],['வெண்டைக்காய்','gombo','okra','Okra'],['உருளைக்கிழங்கு','pomme de terre','potato','Kartoffel'],['முருங்கைக்காய்','pilon (drumstick)','drumstick','Moringa-Schote']]);
  add('family-younger','family',{fr:'Petits et grands dans ma famille',en:'Young and old in my family',de:'Jung und alt in meiner Familie'},[['தம்பி','petit frère','younger brother','jüngerer Bruder'],['தங்கை','petite sœur','younger sister','jüngere Schwester'],['பாட்டி','grand-mère','grandmother','Großmutter'],['தாத்தா','grand-père','grandfather','Großvater']]);
  add('home','home',{fr:'Les trésors de la maison',en:'Things in my home',de:'Dinge bei mir zu Hause'},[['கதவு','porte','door','Tür'],['மேசை','table','table','Tisch'],['கதிரை','chaise','chair','Stuhl'],['கட்டில்','lit','bed','Bett']]);
  add('school-bag','school',{fr:'Dans mon cartable',en:'In my school bag',de:'In meinem Schulranzen'},[['எழுதுகோல்','crayon','pencil','Bleistift'],['புத்தகம்','livre','book','Buch'],['பை','sac','bag','Tasche']]);
  add('clothes','clothes',{fr:'Je m’habille',en:'Getting dressed',de:'Ich ziehe mich an'},[['சட்டை','chemise / haut','shirt / top','Hemd / Oberteil'],['கால்சட்டை','pantalon','trousers','Hose'],['காலணி','chaussure','shoe','Schuh']]);
  add('actions','actions',{fr:'Je bouge et je me repose',en:'Moving and resting',de:'Bewegen und ausruhen'},[['சாப்பிடு','mange','eat','iss'],['தூங்கு','dors','sleep','schlaf'],['ஓடு','cours','run','lauf']]);
  add('greetings','greetings',{fr:'Mes petits mots gentils',en:'My friendly words',de:'Meine freundlichen Wörter'},[['வணக்கம்','bonjour','hello','hallo'],['நன்றி','merci','thank you','danke'],['போய் வருகிறேன்','au revoir (quand je pars)','goodbye (when I leave)','auf Wiedersehen (wenn ich gehe)']],{mode:'greetings'});
  add('time','time',{fr:'Hier, aujourd’hui et demain',en:'Yesterday, today and tomorrow',de:'Gestern, heute und morgen'},[['நேற்று','hier','yesterday','gestern'],['இன்று','aujourd’hui','today','heute'],['நாளை','demain','tomorrow','morgen']],{mode:'time'});
  add('time-day','time',{fr:'Le matin, le soir et la nuit',en:'Morning, evening and night',de:'Morgen, Abend und Nacht'},[['காலை','matin','morning','Morgen'],['மாலை','soir','evening','Abend'],['இரவு','nuit','night','Nacht']]);
  add('nature','nature',{fr:'Le ciel et les arbres',en:'The sky and the trees',de:'Der Himmel und die Bäume'},[['சூரியன்','soleil','sun','Sonne'],['நிலா','lune','moon','Mond'],['மழை','pluie','rain','Regen'],['மரம்','arbre','tree','Baum']]);
  add('transport','transport',{fr:'En route !',en:'Let’s go!',de:'Los geht’s!'},[['கார்','voiture','car','Auto'],['பேருந்து','bus','bus','Bus'],['விமானம்','avion','plane','Flugzeug']]);
  window.THIMOLI_PRESCHOOL={themes,quests};
})();

function validFoundationQuestId(id) {
  return typeof id==='string' && (/^q([1-9]|1[0-8])$/.test(id)||window.THIMOLI_PRESCHOOL.quests.some(q=>q.id===id))
}
function preschoolThemeName(theme) {return fq(theme.labels.fr,theme.labels.en,theme.labels.de)}
function preschoolThemeArt(theme) {
  const sign=letter=>`<span class="theme-art-letter" lang="ta">${letter}</span>`
  if(theme.id==='vowels'||theme.id==='consonants')return sign(theme.art)
  if(theme.id==='numbers')return '<span class="theme-art-numbers"><b>1</b><b>2</b><b>3</b></span>'
  if(theme.id==='colors')return '<span class="theme-art-colors"><i></i><i></i><i></i></span>'
  if(theme.id==='shapes')return '<span class="theme-art-shapes"><i></i><i></i><i></i></span>'
  if(theme.id==='family')return `<span class="theme-art-family">${vocabularyPicture('அம்மா')}${vocabularyPicture('அப்பா')}${vocabularyPicture('நான்')}</span>`
  return vocabularyPicture(theme.art)
}
function preschoolThemeGrid() {
  const themes=window.THIMOLI_PRESCHOOL.themes
  return `<section class="preschool-theme-section"><h2>${fq('Choisis un thème','Choose a theme','Wähle ein Thema')}</h2><p class="preschool-theme-caption">${fq('Découvre, joue, recommence.','Discover, play, try again.','Entdecken, spielen, wiederholen.')}</p><div class="preschool-theme-grid">${themes.map((theme,index)=>{
    const quests=foundationQuests().filter(q=>q.theme===theme.id),done=quests.filter(q=>state.foundationProgress[q.id]).length
    return `<button class="preschool-theme theme-${theme.tone}" type="button" data-foundation-theme="${theme.id}" ${index>=8&&!state.foundationAllThemes?'hidden':''}><span class="preschool-theme-art" aria-hidden="true">${preschoolThemeArt(theme)}</span><span class="preschool-theme-name">${preschoolThemeName(theme)}</span><span class="preschool-theme-arrow" aria-hidden="true">›</span>${done?`<span class="preschool-theme-progress">${done===quests.length?'✓':done+'/'+quests.length}<span class="sr-only"> ${fq('étapes terminées','steps completed','Schritte abgeschlossen')}</span></span>`:''}</button>`
  }).join('')}</div><button class="secondary preschool-show-themes" type="button" data-foundation-expand aria-expanded="${Boolean(state.foundationAllThemes)}">${state.foundationAllThemes?fq('Voir moins de thèmes','Show fewer themes','Weniger Themen zeigen'):fq('Voir les 18 thèmes','See all 18 themes','Alle 18 Themen zeigen')} <span aria-hidden="true">${state.foundationAllThemes?'−':'+'}</span></button></section>`
}
// Three big activity tiles for the letter themes: listen to every sign, compare sounds, trace with a finger.
function preschoolThemeView(id) {
  const theme=window.THIMOLI_PRESCHOOL.themes.find(t=>t.id===id)
  if(!theme){state.foundationTheme=null;return foundationsHome()}
  const quests=foundationQuests().filter(q=>q.theme===id),done=quests.filter(q=>state.foundationProgress[q.id]).length
  const next=quests.find(q=>!state.foundationProgress[q.id]&&foundationUnlocked(foundationQuests().indexOf(q)))||quests[0]
  const name=preschoolThemeName(theme)
  return `<div class="app-view preschool-theme-view">${statusBar()}<header class="theme-page-header"><button class="icon-button" data-foundation-theme="" type="button" aria-label="${fq('Retour aux thèmes','Back to themes','Zurück zu den Themen')}">←</button><div><span class="eyebrow">${fq('PRÉSCOLAIRE · NIVEAU ZÉRO','PRESCHOOL · LEVEL ZERO','VORSCHULE · LEVEL NULL')}</span><h1>${name}</h1></div></header><section class="theme-discovery theme-${theme.tone}"><span class="preschool-theme-art" aria-hidden="true">${preschoolThemeArt(theme)}</span><div><strong>${fq('Une petite aventure à la fois','One little adventure at a time','Ein kleines Abenteuer nach dem anderen')}</strong><p>${done}/${quests.length} ${fq('étapes terminées','steps completed','Schritte abgeschlossen')}</p>${progressBar(done/quests.length*100,name)}</div></section>${done<quests.length&&!state.foundationProgress[next.id]&&foundationUnlocked(foundationQuests().indexOf(next))?`<button class="primary theme-continue" data-quest-start="${next.id}" type="button"><span>${done?fq('Continuer','Continue','Weiter'):fq('Commencer','Start','Los geht’s')}</span><small>${foundationTitle(next)}</small><span aria-hidden="true">→</span></button>`:''}${(()=>{const seen=new Set(),words=quests.flatMap(q=>q.items).filter(x=>x&&x.ta&&!seen.has(x.ta)&&seen.add(x.ta));return words.length>1&&done===quests.length?`<details class="theme-recap"><summary><span aria-hidden="true">📋</span> ${fq('Bravo ! Tous les mots que tu connais','Well done! All the words you know','Super! Alle Wörter, die du kennst')} · ${words.length}</summary><ul>${words.map(x=>`<li>${typeof vocabularyPicture==='function'&&vocabularyPicture(x.ta)?`<span class="theme-recap-pic" aria-hidden="true">${vocabularyPicture(x.ta)}</span>`:`<span class="theme-recap-pic" aria-hidden="true"></span>`}<span><strong lang="ta">${x.ta}</strong><small>${typeof tamilToPhonetic==='function'?tamilToPhonetic(x.ta)+' · ':''}${translateUiText(x.fr||'')}</small></span>${foundationAudioButton(x.ta)}</li>`).join('')}</ul></details>`:''})()}<ol class="theme-quest-list">${quests.map((q,index)=>{
    const progress=state.foundationProgress[q.id],unlocked=foundationUnlocked(foundationQuests().indexOf(q))
    return `<li><button class="theme-quest ${q.id===next.id?'is-next':''}" data-quest-start="${q.id}" type="button" ${unlocked?'':'disabled'}><span class="theme-step" aria-hidden="true">${progress?'✓':index+1}</span><span><strong>${foundationTitle(q)}</strong><small>${progress?`${'★'.repeat(progress.stars)} · ${fq('Rejouer','Play again','Noch einmal')}`:unlocked?(n=>foundationReviewItems(q).length>=2?fq(`Découverte + ${n} jeux · révision`,`Discover + ${n} games · review`,`Entdecken + ${n} Spiele · Wiederholung`):fq(`Découverte + ${n} petits jeux`,`Discover + ${n} short games`,`Entdecken + ${n} kleine Spiele`))(foundationQuestions(q).length):fq('Termine l’étape juste au-dessus','Finish the step above','Schließe den Schritt darüber ab')}</small></span><b aria-hidden="true">${unlocked?'›':'<svg class="theme-lock" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'}</b></button></li>`
  }).join('')}</ol>${bottomNav()}</div>`
}
function preschoolThemeHandle(target) {
  if(target.dataset.foundationTheme!==undefined) {
    const id=target.dataset.foundationTheme
    if(id&&!window.THIMOLI_PRESCHOOL.themes.some(t=>t.id===id))return true
    stopTamilAudio();state.foundationTheme=id||null;state.page='review';state.modal=null
    saveState();updateUrl('review');render();window.scrollTo(0,0);return true
  }
  if(target.dataset.foundationExpand!==undefined){state.foundationAllThemes=!state.foundationAllThemes;render();return true}
  if(target.dataset.foundationTrace) {
    const sign=target.dataset.foundationTrace,level=writingCurriculum[0].items.some(item=>item.text===sign)?0:1,index=writingCurriculum[level].items.findIndex(item=>item.text===sign)
    if(index<0)return true
    state.writingLevel=level;state.writingLetterIndex=index;state.writingGuided=true;state.writingResult=null
    startLesson('Écriture');return true
  }
  return false
}
function preschoolThemeQuestions(quest) {
  const seed=state.foundationRun?.id===quest.id&&Number.isInteger(state.foundationRun.seed)?state.foundationRun.seed:271
  const items=quest.items,chosen=items[seed%items.length],id=quest.id
  const selected=learning.shuffle(items,seed+3).slice(0,3)
  const match={type:'match',visual:true,id:id+'-match',title:fq('À toi de relier','Match the pairs','Verbinde die Paare'),prompt:fq('Relie chaque mot à son image.','Match each word to its picture.','Verbinde jedes Wort mit seinem Bild.'),pairs:selected.map((item,i)=>({...item,id:String(i)})),order:learning.shuffle(['0','1','2'],seed+7)}
  const memory={type:'memory',visual:true,id:id+'-memory',title:fq('Les paires cachées','Hidden pairs','Versteckte Paare'),prompt:fq('Trouve l’image et son mot tamoul.','Find the picture and its Tamil word.','Finde das Bild und sein tamilisches Wort.'),cards:learning.shuffle(selected.flatMap((item,i)=>[{id:i+'a',text:item.ta},{id:i+'b',text:item.ta,picture:item.ta}]),seed+11)}
  const pictureChoice={type:'select',visual:true,imageOptions:true,id:id+'-picture',title:fq('Trouve son image','Find the picture','Finde das Bild'),prompt:fq('Touche le dessin de ce mot.','Tap the picture for this word.','Tippe auf das Bild zu diesem Wort.'),display:chosen.ta,target:chosen.ta,options:learning.shuffle(items.map(x=>x.ta),seed+17),optionLabels:Object.fromEntries(items.map(x=>[x.ta,x.fr]))}
  if(quest.mode==='numbers') {
    match.visual=false;match.prompt=fq('Relie le nombre tamoul au chiffre.','Match the Tamil number to the digit.','Verbinde das tamilische Zahlwort mit der Zahl.')
    match.pairs=selected.map((item,i)=>({...item,id:String(i),fr:String(item.number)}))
    const count={type:'count',id:id+'-count',title:fq('Je compte les étoiles','Count the stars','Zähle die Sterne'),prompt:fq('Combien d’étoiles ? Touche le nombre tamoul.','How many stars? Tap the Tamil number.','Wie viele Sterne? Tippe auf das tamilische Zahlwort.'),item:'★',amount:chosen.number,target:chosen.ta,options:learning.shuffle(items.map(x=>x.ta),seed+19)}
    // Above 20, draw packs of ten plus loose stars instead of dozens of stars.
    // Owner's choice (10 Nov 2026): show the number itself and ask for its Tamil word, no stars or packs.
    Object.assign(count,{digit:true,caption:translateUiText(chosen.fr||''),title:fq('Quel est ce nombre ?','Which number is this?','Welche Zahl ist das?'),prompt:fq('Touche le nombre en tamoul.','Tap the number in Tamil.','Tippe auf die Zahl auf Tamil.')})
    if(false&&chosen.number>20){const packs=Math.floor(chosen.number/10),loose=chosen.number%10;Object.assign(count,{title:fq('Je compte par paquets de 10','Count in packs of ten','Zähle in Zehnerpäckchen'),prompt:fq('Chaque paquet vaut 10. Combien en tout ? Touche le nombre tamoul.','Each pack is worth 10. How many altogether? Tap the Tamil number.','Jedes Päckchen zählt 10. Wie viele insgesamt? Tippe auf das tamilische Zahlwort.'),groups:[{item:'10',amount:packs,kind:'ten'},...(loose?[{item:'★',amount:loose}]:[])]})}
    const ordered=items.slice(0,3)
    const order={type:'build',words:true,slots:true,id:id+'-order',title:fq('Du plus petit au plus grand','From smallest to biggest','Von klein nach groß'),prompt:fq('Touche les nombres dans l’ordre. Touche une case pour la vider.','Tap the numbers in order. Tap a box to empty it.','Tippe die Zahlen der Reihe nach an. Tippe auf ein Feld, um es zu leeren.'),target:ordered.map(x=>x.ta).join(' '),tokens:learning.shuffle(ordered.map((item,i)=>({id:String(i),text:item.ta,num:item.number})),seed+23)}
    return [count,match,order]
  }
  if(quest.mode==='greetings') {
    // Social meaning is taught explicitly; a waving picture cannot distinguish
    // hello from goodbye by itself, so don't use ambiguous image-only grading.
    match.visual=false;match.prompt=fq('Relie les petits mots à leur sens.','Match the friendly words to their meaning.','Verbinde die freundlichen Wörter mit ihrer Bedeutung.')
    const scenarios=[['Tu rencontres quelqu’un. Comment dire bonjour ?','You meet someone. How do you say hello?','Du triffst jemanden. Wie sagst du hallo?'],['On t’aide. Comment dire merci ?','Someone helps you. How do you say thank you?','Jemand hilft dir. Wie sagst du danke?'],['Tu pars. Que peux-tu dire ?','You are leaving. What can you say?','Du gehst. Was kannst du sagen?']]
    const index=seed%3
    const make=(offset)=>({type:'select',id:id+'-context'+offset,title:fq('Le bon mot au bon moment','The right word at the right time','Das richtige Wort zur richtigen Zeit'),prompt:fq(...scenarios[(index+offset)%3]),target:items[(index+offset)%3].ta,options:learning.shuffle(items.map(x=>x.ta),seed+31+offset)})
    return [make(0),match,make(1)]
  }
  if(quest.mode==='time') {
    match.visual=false;match.prompt=fq('Relie chaque mot à son sens.','Match each word to its meaning.','Verbinde jedes Wort mit seiner Bedeutung.')
    // The day question never asks again for the word of the first game.
    const before=chosen.ta==='நாளை'
    return [pictureChoice,match,{type:'select',id:id+(before?'-yesterday':'-tomorrow'),title:before?fq('Et avant aujourd’hui ?','What came before today?','Was war vor heute?'):fq('Et après aujourd’hui ?','What comes after today?','Was kommt nach heute?'),prompt:before?fq('Avant aujourd’hui, c’était…','Before today, it was…','Vor heute war…'):fq('Après aujourd’hui, ce sera…','After today, it will be…','Nach heute ist…'),target:before?'நேற்று':'நாளை',options:learning.shuffle(items.map(x=>x.ta),seed+37)}]
  }
  const spellWord=items.length>1?items.find((x,i)=>i===(seed+2)%items.length&&x.ta!==chosen.ta)||items.find(x=>x.ta!==chosen.ta):chosen
  const letters=learning.units(chosen.ta),hole=seed%letters.length
  const gap={type:'gap',tiles:true,picture:chosen.ta,id:id+'-gap',title:fq('Le morceau manquant','The missing piece','Das fehlende Teil'),prompt:fq('Quelle lettre manque ?','Which letter is missing?','Welcher Buchstabe fehlt?'),parts:letters,hole,target:letters[hole],hiddenModel:chosen.ta,meaning:chosen.fr,options:learning.shuffle([...new Set([letters[hole],...items.flatMap(x=>learning.units(x.ta))])].slice(0,4),seed+41)}
  const first={type:'select',picture:chosen.ta,modelWord:chosen.ta,id:id+'-first',title:fq('La première lettre','The first letter','Das erste Zeichen'),prompt:fq('Regarde le modèle. Quel signe commence le mot ?','Look at the example. Which sign starts the word?','Schau auf die Vorlage. Welches Zeichen steht am Anfang?'),target:letters[0],options:learning.shuffle([...new Set([letters[0],...items.map(x=>learning.units(x.ta)[0])])],seed+43),meaning:chosen.fr}
  let middle=match
  if(quest.mode==='shapes')middle={type:'sort',visual:true,id:id+'-shapes',title:fq('Les paniers de formes','Shape baskets','Die Formen-Körbe'),prompt:fq('Range chaque forme dans son panier.','Put each shape in its basket.','Lege jede Form in ihren Korb.'),categories:items.map(x=>x.fr),cards:learning.shuffle(items.map((x,i)=>({id:String(i),text:x.ta,picture:x.ta,category:i})),seed+47)}
  if(quest.theme==='fruits'||quest.theme==='vegetables') {
    const other=window.THIMOLI_PRESCHOOL.quests.find(q=>q.theme===(quest.theme==='fruits'?'vegetables':'fruits')).items[0]
    middle={type:'sort',visual:true,baskets:true,basketWords:['பழங்கள்','காய்கறிகள்'],id:id+'-baskets',title:fq('Les paniers du marché','Market baskets','Die Marktkörbe'),prompt:fq('Touche un dessin, puis le bon panier.','Tap a picture, then the right basket.','Tippe auf ein Bild und dann auf den richtigen Korb.'),categories:[fq('Fruits','Fruit','Obst'),fq('Légumes','Vegetables','Gemüse')],cards:learning.shuffle([...items.slice(0,2).map(x=>({...x,category:quest.theme==='fruits'?0:1})),{...other,category:quest.theme==='fruits'?1:0}].map((x,i)=>({id:String(i),text:x.ta,picture:x.ta,category:x.category})),seed+53)}
  }
  const common=items.find(x=>x.ta!==chosen.ta)
  const odd={type:'odd',visual:true,pictureOptions:true,id:id+'-odd-picture',title:fq('L’image différente','The different picture','Das andere Bild'),prompt:fq('Trois dessins sont pareils. Touche l’intrus.','Three pictures are the same. Tap the odd one out.','Drei Bilder sind gleich. Tippe auf das andere.'),target:chosen.ta,options:learning.shuffle([common.ta,common.ta,common.ta,chosen.ta],seed+59),optionLabels:pictureChoice.optionLabels}
  let opener=[pictureChoice,memory,odd][seed%3]
  const recorded=items.filter(x=>commercialTamilAudioAvailable(x.ta))
  if(recorded.length>=2){const heard=recorded.find(x=>x.ta!==chosen.ta&&x.ta!==spellWord.ta)||recorded[(seed+1)%recorded.length];opener={...pictureChoice,display:null,audio:heard.ta,target:heard.ta,title:fq('Écoute et retrouve','Listen and find','Höre zu und finde'),prompt:fq('Écoute et touche l’image.','Listen and tap the picture.','Höre zu und tippe auf das Bild.')};}
  // « Forme le mot »: build the word of the picture letter by letter (testers asked for it).
  // Each exercise works on another word, so the same word no longer comes back three times.
  const spellLetters=learning.units(spellWord.ta)
  const spell=spellLetters.length>=2?{type:'build',slots:true,wordSlots:true,words:false,picture:spellWord.ta,audio:commercialTamilAudioAvailable(spellWord.ta)?spellWord.ta:null,id:id+'-spell',title:fq('Forme le mot','Build the word','Bilde das Wort'),prompt:fq('Remets les lettres dans l’ordre pour écrire le mot de l’image.','Put the letters in order to write the word for the picture.','Bring die Buchstaben in die richtige Reihenfolge.'),target:learning.normalize(spellWord.ta),tokens:learning.shuffle(spellLetters.map((text,i)=>({id:String(i),text})),seed+53),meaning:spellWord.fr,hint:fq('Écoute le mot, puis commence par sa première lettre.','Listen to the word, then start with its first letter.','Hör dir das Wort an und beginne mit dem ersten Buchstaben.'),explanation:fq('Chaque lettre garde sa place dans le mot.','Each letter keeps its place in the word.','Jeder Buchstabe hat seinen Platz im Wort.')}:null
  return [opener,middle,first.options.length>1&&seed%3===0?first:gap,...(spell?[spell]:[])]
}
