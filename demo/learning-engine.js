/* Original Thimoli activities. Historical Valar assessments inform formats,
   not an asserted reproduction of the twelve textbooks. See PEDAGOGIE_VALAR.md. */
(function (root, factory) {
  const api = factory()
  if (typeof module === "object" && module.exports) module.exports = api
  else root.THIMOLI_LEARNING = api
})(typeof window === "object" ? window : globalThis, function () {
  "use strict"
  const version = 4
  const pictureWords = ['அம்மா','அப்பா','அண்ணன்','அக்கா','தம்பி','தங்கை','நான்','தலை','கண்','காது','மூக்கு','கை','கால்','சிவப்பு','நீலம்','பச்சை','மஞ்சள்','பள்ளி','புத்தகம்','பேனா','ஆசிரியர்','எழுதுகோல்','வீடு','கதவு','மேசை','பூனை','நாய்','பறவை','தண்ணீர்','சோறு','பால்','மாம்பழம்','வாழைப்பழம்','கத்தரிக்காய்','மரம்','பூ','பசு','யானை','புலி','முயல்','குரங்கு','ஆமை','மயில்','கிளி','கரடி','நண்டு','குதிரை','பப்பாளி','அன்னாசி','மிளகாய்','பானை','வாளி','பந்து','பட்டம்','பம்பரம்','மத்தளம்','ஊஞ்சல்','கணினி','மழை','மேசை','கட்டில்','தக்காளி']
  const hasPicture = text => {
    const word = normalize(text)
    // Use the shared artwork inventory once loaded; don't leave newer drawings out of games.
    // Social formulas and relative dates still need their written context for fair grading.
    if (typeof vocabularyPicture === 'function') return !['வணக்கம்','நன்றி','போய் வருகிறேன்','இன்று','நாளை'].includes(word) && Boolean(vocabularyPicture(word))
    return pictureWords.includes(word) // Standalone engine consumers can run without the optional art module.
  }
  const normalize = (text) => String(text || "").normalize("NFC").replace(/[.,!?;:…।]/g, "").replace(/\s+/g, " ").trim()
  // Keep Tamil vowel signs and pulli attached to their base; never split code units.
  const letters = (text) => Array.from(String(text).normalize("NFC")).reduce((out, char) => {
    if (/\p{M}/u.test(char) && out.length) out[out.length - 1] += char
    else out.push(char)
    return out
  }, [])
  const units = (text) => normalize(text).includes(" ") ? normalize(text).split(" ") : letters(normalize(text))
  function shuffle(values, seed = 1) {
    const result = values.slice()
    // Well-mixed generator (mulberry32): the old one gave nearly the same first draw for
    // consecutive seeds, so the right answer was almost never placed last.
    let a = (seed + 17) >>> 0
    const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
    // Never hand back the original order (match columns must differ), but redraw instead of
    // rotating, so the first item does not always end up last.
    for (let round = 0; round < 8; round++) {
      for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1))
        ;[result[i], result[j]] = [result[j], result[i]]
      }
      if (!(result.length > 1 && result.every((v, i) => v === values[i]))) break
    }
    if (result.length > 1 && result.every((v, i) => v === values[i])) result.push(result.shift())
    return result
  }
  const packs = [
    {
      title: "Voyelles courtes et longues", rule: "அ, இ, உ, எ, ஒ sont des voyelles brèves. ஆ, ஈ, ஊ, ஏ, ஓ sont longues. ஐ et ஔ sont des diphtongues : elles ne figurent pas dans ce tri.",
      categories: ["Courte", "Longue"], groups: [["அ",0],["ஆ",1],["இ",0],["ஈ",1]],
      sentence: ["இது என் வீடு", "c’est ma maison"],
      text: "இது என் வீடு. இது என் அம்மா.", question: "Recopie le mot qui désigne la maison.", answer: "வீடு", reason: "வீடு désigne la maison ; அம்மா désigne maman."
    },
    {
      title: "Des noms et des actions", rule: "Un nom sert à nommer, un verbe exprime ici une action. Dans ces exemples, les formes en -கிறேன் décrivent ce que je fais au présent.",
      categories: ["Nom", "Verbe"], groups: [["பள்ளி",0],["புத்தகம்",0],["படிக்கிறேன்",1],["எழுதுகிறேன்",1]],
      sentence: ["நான் புத்தகம் படிக்கிறேன்", "je lis un livre"],
      text: "இது என் பள்ளி. நான் புத்தகம் படிக்கிறேன். நான் தமிழ் எழுதுகிறேன்.", question: "Quelle langue est écrite ? Recopie son nom.", answer: "தமிழ்", reason: "La dernière phrase indique : j’écris en tamoul.",
      writing: "Écris 3 phrases sur ta famille : qui est là, ce que chacun fait et où.", model: "அம்மா வீட்டில் இருக்கிறாள். அவள் சமைக்கிறாள். தம்பி பந்து விளையாடுகிறான்."
    },
    {
      title: "Le sujet et le verbe", rule: "Dans ces phrases, la fin du verbe permet de retrouver le sujet : -கிறேன் avec நான் (je), -கிறாள் avec அவள் (elle).",
      categories: ["Je · நான்", "Elle · அவள்"], groups: [["படிக்கிறேன்",0],["பாடுகிறாள்",1],["எழுதுகிறேன்",0],["வருகிறாள்",1]],
      sentence: ["அவள் வீட்டில் பாடுகிறாள்", "elle chante à la maison"],
      text: "அக்கா வீட்டில் இருக்கிறாள். அவள் பாடுகிறாள். தம்பி பள்ளியில் இருக்கிறான்.", question: "Qui chante ? Recopie le nom de cette personne dans le texte.", answer: "அக்கா", reason: "அவள் reprend அக்கா, la grande sœur.",
      writing: "Écris 5 phrases sur une journée au parc : qui, quoi, où, quand et ce que tu as ressenti.", model: "நேற்று நாங்கள் பூங்காவுக்குச் சென்றோம். அங்கே பல மரங்கள் இருந்தன. தம்பி ஊஞ்சல் ஆடினான். நான் பந்து விளையாடினேன். எல்லோரும் மகிழ்ச்சியாக இருந்தோம்."
    },
    {
      title: "Présent et passé", rule: "Compare les formes entières : சாப்பிடுகிறேன் (je mange) / சாப்பிட்டேன் (j’ai mangé), வருகிறாள் (elle vient) / வந்தாள் (elle est venue).",
      categories: ["Présent", "Passé"], groups: [["சாப்பிடுகிறேன்",0],["சாப்பிட்டேன்",1],["வருகிறாள்",0],["வந்தாள்",1]],
      sentence: ["நேற்று அவள் மாம்பழம் சாப்பிட்டாள்", "hier, elle a mangé une mangue"],
      text: "நேற்று மழை பெய்தது. இன்று வெயில் அடிக்கிறது. தோட்டத்தில் ஒரு மரம் இருக்கிறது.", question: "Quel mot situe la pluie dans le passé ? Recopie-le.", answer: "நேற்று", reason: "நேற்று signifie hier ; இன்று signifie aujourd’hui.",
      writing: "Continue l’histoire en au moins 30 mots : un matin, un petit chien perdu attend devant ta maison. Raconte au passé et donne une fin.", model: "ஒரு காலை எங்கள் வீட்டு வாசலில் ஒரு சிறிய நாய்க்குட்டி நின்றது. அது பசியோடு இருந்தது. நான் அதற்குப் பால் கொடுத்தேன். அதன் கழுத்தில் ஒரு பெயர்ப்பட்டை இருந்தது. அப்பாவுடன் சென்று அதை உரிமையாளரிடம் ஒப்படைத்தோம். அவர் மகிழ்ந்து நன்றி சொன்னார்."
    },
    {
      title: "Un son, deux sens", rule: "மணம் (parfum) et பணி (travail) s’écrivent avec ண ; மனம் (esprit) et பனி (rosée, neige) avec ன. Une seule lettre change le sens.",
      categories: ["Avec ண", "Avec ன"], groups: [["மணம்",0],["பணி",0],["மனம்",1],["பனி",1]],
      sentence: ["மல்லிகைப் பூ நல்ல மணம் வீசுகிறது", "le jasmin répand un bon parfum"],
      text: "தை மாதம் முதல் நாள் பொங்கல் விழா வருகிறது. அன்று அதிகாலையில் வாசலில் கோலம் போடுவோம். புதுப் பானையில் பொங்கல் சமைப்போம். சூரியனுக்கு நன்றி சொல்வோம்.", question: "À qui dit-on merci ? Recopie le mot du texte.", answer: "சூரியனுக்கு", reason: "சூரியனுக்கு signifie au soleil (cas en -உக்கு) : Pongal remercie le soleil pour la récolte.",
      writing: "Écris au moins 60 mots en tamoul sur la fête de Pongal : quand elle a lieu, ce que fait ta famille et ce que tu ressens.", model: "பொங்கல் தமிழர்களின் அறுவடைத் திருநாள். அது தை மாதம் முதல் நாள் கொண்டாடப்படுகிறது. அன்று காலையில் நாங்கள் எல்லோரும் சீக்கிரம் எழுந்திருப்போம். அம்மா வாசலில் அழகான கோலம் போடுவார். அப்பா புதுப் பானையில் பால் ஊற்றிப் பொங்கல் சமைப்பார். பால் பொங்கும்போது நாங்கள் பொங்கலோ பொங்கல் என்று மகிழ்ச்சியாகக் கூவுவோம். சூரியனுக்கும் உழவர்களுக்கும் நன்றி சொல்வோம். பிறகு உறவினர்களுடன் சேர்ந்து இனிப்புப் பொங்கல் சாப்பிடுவோம். மறுநாள் மாட்டுப் பொங்கல் அன்று மாடுகளுக்கு நன்றி செலுத்துவோம். எனக்கு இந்த விழா மிகவும் பிடிக்கும்."
    },
    {
      title: "உயர்திணை ou அஃறிணை ?", rule: "உயர்திணை regroupe les êtres humains ; அஃறிணை regroupe tout le reste : animaux, plantes et objets.",
      categories: ["உயர்திணை · humains", "அஃறிணை · le reste"], groups: [["ஆசிரியர்",0],["மாணவி",0],["யானை",1],["மரம்",1]],
      sentence: ["மாணவர்கள் மரங்களை நட்டார்கள்", "les élèves ont planté des arbres"],
      text: "யாழ்ப்பாணம் இலங்கையின் வடக்கே உள்ளது. அங்கே பனை மரங்கள் நிறைய வளர்கின்றன. அங்குள்ள மக்கள் தமிழ் பேசுகிறார்கள். பழைய காலத்தில் அங்கே தமிழ் அரசர்கள் ஆட்சி செய்தார்கள்.", question: "Quel arbre y pousse en abondance ? Recopie son nom.", answer: "பனை", reason: "பனை désigne le palmier palmyre, arbre emblématique de la péninsule de Jaffna.",
      writing: "Écris au moins 80 mots en tamoul sur ta famille : présente chacun, ce qu’il fait, et raconte un moment passé ensemble.", model: "என் குடும்பம் ஒரு சிறிய அழகான குடும்பம். எங்கள் வீட்டில் அப்பா, அம்மா, அண்ணா, நான் என நான்கு பேர் இருக்கிறோம். என் அப்பா ஒரு மருத்துவமனையில் வேலை செய்கிறார். அவர் நோயாளிகளுக்கு உதவுகிறார். என் அம்மா ஓர் ஆசிரியை. அவர் குழந்தைகளுக்குக் கணக்குக் கற்பிக்கிறார். என் அண்ணா பல்கலைக்கழகத்தில் படிக்கிறான். அவனுக்குக் கால்பந்து மிகவும் பிடிக்கும். நான் பள்ளியில் ஆறாம் வகுப்பில் படிக்கிறேன். ஒவ்வொரு ஞாயிற்றுக்கிழமையும் நாங்கள் எல்லோரும் சேர்ந்து சாப்பிடுவோம். கடந்த விடுமுறையில் பாட்டி வீட்டுக்குச் சென்றோம். அங்கே நாங்கள் கடற்கரையில் விளையாடினோம். மாலையில் பாட்டி எங்களுக்குப் பழைய கதைகள் சொன்னார். என் குடும்பத்தை நான் மிகவும் நேசிக்கிறேன்."
    },
    {
      title: "Devant un nom ou devant un verbe ?", rule: "Un பெயரெச்சம் complète un nom : படித்த மாணவன் (l’élève qui a étudié). Un வினையெச்சம் complète un verbe : படித்து முடித்தான் (il a fini d’étudier).",
      categories: ["பெயரெச்சம் · devant un nom", "வினையெச்சம் · devant un verbe"], groups: [["படித்த",0],["ஓடிய",0],["படித்து",1],["ஓடி",1]],
      sentence: ["கரிகாலன் கட்டிய கல்லணை இன்றும் உள்ளது", "le barrage construit par Karikalan existe encore aujourd’hui"],
      text: "கரிகால் சோழன் காவிரி ஆற்றின் குறுக்கே கல்லணையைக் கட்டினான். அந்த அணை வயல்களுக்குத் தண்ணீர் தந்தது. அது சுமார் இரண்டாயிரம் ஆண்டுகள் பழமையானது. இன்றும் அது பயன்படுகிறது.", question: "Quel roi a construit le barrage ? Recopie son nom.", answer: "கரிகால் சோழன்", reason: "கரிகால் சோழன், roi chola, est le sujet de la première phrase.",
      writing: "Écris au moins 100 mots en tamoul sur l’hospitalité (விருந்தோம்பல்) : explique cette valeur, puis raconte la visite d’invités chez toi.", model: "விருந்தோம்பல் தமிழர்களின் சிறந்த பண்பு. வீட்டுக்கு வரும் விருந்தினரை இன்முகத்துடன் வரவேற்க வேண்டும் என்று நம் முன்னோர்கள் சொன்னார்கள். திருவள்ளுவர் திருக்குறளில் விருந்தோம்பலுக்கு ஓர் அதிகாரம் ஒதுக்கியுள்ளார். கடந்த மாதம் என் மாமாவின் குடும்பம் கனடாவிலிருந்து எங்கள் வீட்டுக்கு வந்தது. அம்மா அவர்களுக்காகச் சுவையான உணவு சமைத்தார். அப்பா அவர்களை விமான நிலையத்திலிருந்து அழைத்து வந்தார். நான் என் அறையை அவர்களுக்குக் கொடுத்தேன். நாங்கள் ஒன்றாகக் கோயிலுக்கும் கடற்கரைக்கும் சென்றோம். மாலையில் பழைய நினைவுகளைப் பேசி மகிழ்ந்தோம். அவர்கள் புறப்படும்போது எங்களுக்கு நன்றி சொன்னார்கள். விருந்தினரை மகிழ்விப்பதால் நமக்கும் மகிழ்ச்சி கிடைக்கிறது. அதனால் இந்த நல்ல பண்பை நாம் எப்போதும் காக்க வேண்டும்."
    },
    {
      title: "Cri ou petit ?", rule: "Le tamoul a un mot codifié (மரபு) pour le cri de chaque animal et pour son petit : யானை பிளிறும், குதிரை கனைக்கும் ; பசுவின் கன்று, கோழியின் குஞ்சு.",
      categories: ["Cri", "Petit"], groups: [["பிளிறும்",0],["கனைக்கும்",0],["கன்று",1],["குஞ்சு",1]],
      sentence: ["பசு தன் கன்றுக்குப் பால் கொடுக்கிறது", "la vache donne du lait à son veau"],
      text: "கோடை விடுமுறையில் நாங்கள் தொடர்வண்டியில் கண்டிக்குப் பயணம் செய்தோம். வழியில் பச்சைத் தேயிலைத் தோட்டங்களைப் பார்த்தோம். அங்கே காற்று குளிர்ச்சியாக இருந்தது. மாலையில் ஏரிக்கரையில் நடந்தோம்.", question: "Comment ont-ils voyagé ? Recopie le moyen de transport.", answer: "தொடர்வண்டியில்", reason: "தொடர்வண்டியில் signifie en train (தொடர்வண்டி + -இல்).",
      writing: "Écris au moins 125 mots en tamoul sur un voyage : le trajet, les lieux visités, les personnes rencontrées et ce que tu en retiens.", model: "கடந்த கோடை விடுமுறையில் நாங்கள் குடும்பத்துடன் இலங்கைக்குச் சுற்றுலா சென்றோம். பாரிசிலிருந்து விமானத்தில் கொழும்புக்குப் பயணம் செய்தோம். அங்கிருந்து தொடர்வண்டியில் கண்டிக்குச் சென்றோம். வழியெங்கும் பச்சைப் பசேலென்ற வயல்களும் மலைகளும் தெரிந்தன. கண்டியில் அழகான ஏரி ஒன்று இருக்கிறது. மாலையில் அதன் கரையில் நடந்தோம். அடுத்த நாள் ஒரு தேயிலைத் தோட்டத்துக்குச் சென்று தேயிலை எப்படித் தயாரிக்கப்படுகிறது என்று பார்த்தோம். பிறகு பேருந்தில் யாழ்ப்பாணத்துக்குப் பயணம் செய்தோம். அங்கே என் தாத்தாவும் பாட்டியும் வாழ்கிறார்கள். அவர்கள் எங்களை அன்புடன் வரவேற்றார்கள். நாங்கள் நல்லூர்க் கோயிலுக்கும் கீரிமலைக்கும் சென்றோம். பாட்டி சமைத்த ஒடியல் கூழ் மிகவும் சுவையாக இருந்தது. நான் உறவினர்களுடன் தமிழில் பேசினேன். அது எனக்குப் பெருமையாக இருந்தது. இந்தப் பயணம் என் வாழ்க்கையில் மறக்க முடியாத அனுபவம். அடுத்த ஆண்டும் மீண்டும் அங்கே செல்ல விரும்புகிறேன்."
    },
    {
      title: "Le verbe montre-t-il le temps ?", rule: "Un தெரிநிலை வினை montre clairement le temps : படித்தான் (passé), வருவாள் (futur). Un குறிப்பு வினை le laisse seulement deviner : நல்லன் (il est bon), இனியள் (elle est douce).",
      categories: ["தெரிநிலை வினை","குறிப்பு வினை"], groups: [["படித்தான்",0],["வருவாள்",0],["நல்லன்",1],["இனியள்",1]],
      sentence: ["என் பாட்டி மிகவும் இனியள்","ma grand-mère est très douce"],
      text: "எங்கள் ஊரில் ஒரு பெரிய குளம் இருக்கிறது. அதன் கரையில் பனைமரங்கள் வரிசையாக நிற்கின்றன. மாலையில் சிறுவர்கள் அங்கே கூடி விளையாடுவார்கள். பறவைகளின் ஒலி இனிமையாகக் கேட்கும்.", question: "Où se dressent les palmiers ? Recopie le mot du texte.", answer: "கரையில்", reason: "கரையில் (au bord, கரை + -இல், 7e cas) indique où se dressent les palmiers.",
      writing: "Écris une rédaction d’au moins 150 mots en tamoul sur l’un de ces sujets : « மரங்கள் நம் நண்பர்கள் », « ஒரு தமிழ்ப் புலவரின் வாழ்க்கை » ou « நான் மறக்க முடியாத ஒரு நாள் ». Prévois un முன்னுரை, trois ou quatre paragraphes avec chacun une idée et un exemple, puis un முடிவுரை.", model: "மரங்கள் நம் நண்பர்கள்\n\nமுன்னுரை: மனிதன் நலமாக வாழ இயற்கை தேவை. இயற்கை நமக்குத் தந்த பெருங்கொடைகளுள் மரங்களும் அடங்கும். அவை பேசாத நண்பர்களாக நமக்குப் பல நன்மைகளைச் செய்கின்றன.\n\nமரங்கள் நாம் மூச்சுவிடத் தேவையான தூய காற்றைத் தருகின்றன. வெயில் காலத்தில் குளிர்ந்த நிழல் தருகின்றன. மா, பலா, வாழை போன்றவை சுவையான கனிகளைக் கொடுக்கின்றன. மேலும் பறவைகளும் அணில்களும் மரங்களில் கூடு கட்டி வாழ்கின்றன.\n\nமரங்கள் மழை பெய்யவும் உதவுகின்றன. அவற்றின் வேர்கள் மண் அரிப்பைத் தடுக்கின்றன. பனைமரம் ஓலை, நுங்கு, கிழங்கு, மரம் எனப் பல பொருள்களைத் தருவதால் அதனைக் கற்பகதரு என்று அழைப்பர்.\n\nநம் முன்னோர்கள் மரங்களைப் பெரிதும் போற்றினார்கள். கோவில்கள்தோறும் ஒரு மரத்தைத் தலமரமாக வளர்த்தார்கள். ஊர்களின் நடுவே ஆலமரங்கள் நின்றன. அவற்றின் நிழலில் மக்கள் கூடிப் பேசி மகிழ்ந்தார்கள். திருவள்ளுவரும் ஊருக்கு நடுவே பழுத்த பயன்மரத்தை நல்ல மனிதருக்கு உவமையாகக் கூறுகிறார்.\n\nஆனால் இன்று பலர் வீடுகளும் சாலைகளும் அமைப்பதற்காக மரங்களை வெட்டுகின்றனர். இதனால் வெப்பம் கூடுகிறது. மழையும் குறைகிறது. பறவைகள் தங்கள் வீடுகளை இழக்கின்றன.\n\nமுடிவுரை: ஆகவே ஒவ்வொருவரும் ஆண்டுக்கு ஒரு மரமாவது நட வேண்டும். எங்கள் பள்ளியில் ஒவ்வொரு மாணவனும் தன் பிறந்தநாளில் ஒரு மரக்கன்றை நடுகிறான். நாமும் மரக்கன்றுகளை நட்டு அவற்றுக்குத் தினமும் தண்ணீர் ஊற்றி அன்புடன் வளர்ப்போம். மரங்களை நாம் காத்தால் மரங்கள் நம்மைக் காக்கும். மரம் வளர்ப்போம்; மழை பெறுவோம்; நலமாக வாழ்வோம்."
    },
    {
      title: "பெயரெச்சம் ou வினையெச்சம் ?", rule: "Le பெயரெச்சம் est un verbe inachevé qui attend un nom : படித்த மாணவன், பாடிய பாடல். Le வினையெச்சம் attend un verbe : படித்து முடித்தான், பாடி மகிழ்ந்தாள்.",
      categories: ["பெயரெச்சம்","வினையெச்சம்"], groups: [["படித்த",0],["பாடிய",0],["படித்து",1],["பாடி",1]],
      sentence: ["நேற்று வாங்கிய புத்தகத்தைப் படித்து முடித்தேன்","j’ai fini de lire le livre acheté hier"],
      text: "எங்கள் பள்ளியில் புதிய நூலகம் திறக்கப்பட்டது. அங்கே அழகான படங்கள் உள்ள நூல்கள் பல இருக்கின்றன. மாணவர்கள் ஓய்வு நேரத்தில் அமைதியாக அமர்ந்து வாசிக்கிறார்கள். வாசித்த கதைகளை வகுப்பில் பகிர்ந்து கொள்கிறார்கள்.", question: "Recopie le verbe à la voix passive (செயப்பாட்டுவினை).", answer: "திறக்கப்பட்டது", reason: "திறக்கப்பட்டது (a été ouverte) contient படு : c’est la voix passive.",
      writing: "Écris une rédaction d’au moins 200 mots en tamoul sur l’un de ces sujets : « வாசிப்பின் பயன்கள் », « சூழலைப் பாதுகாப்போம் » ou « வில்லுப்பாட்டு ». Prévois un முன்னுரை, trois paragraphes (par exemple : les causes, les conséquences, les solutions) avec chacun une idée et un exemple, puis un முடிவுரை. Place si possible un proverbe ou un kural.", model: "வாசிப்பின் பயன்கள்\n\nமுன்னுரை: உடலுக்கு உணவு எவ்வளவு தேவையோ அதைப் போலவே மனத்துக்கு வாசிப்பு தேவை. நல்ல நூல்கள் நம்மோடு பேசும் அமைதியான நண்பர்கள். இன்று பலர் வாசிப்பதைக் குறைத்துவிட்டார்கள். ஆகவே வாசிப்பின் பயன்களை நாம் அறிந்துகொள்ள வேண்டும்.\n\nவாசிப்பு நம் அறிவை வளர்க்கிறது. ஒரு வரலாற்று நூலைப் படிக்கும்போது பழைய மன்னர்களையும் புலவர்களையும் சந்திக்கிறோம். அறிவியல் நூல்கள் விண்மீன்கள், கடல், உடல் பற்றிய புதிய செய்திகளைக் கற்றுத் தருகின்றன. வீட்டில் இருந்தபடியே உலகம் முழுவதையும் சுற்றி வரலாம். ஒரு பயண நூல் தொலைவில் உள்ள மலைகளையும் ஆறுகளையும் நம் கண்முன் கொண்டுவருகிறது. ஒரு வாழ்க்கை வரலாறு பெரியோர்கள் எப்படித் துன்பங்களை வென்று முன்னேறினார்கள் என்று காட்டுகிறது.\n\nவாசிப்பு நம் மொழியையும் வளப்படுத்துகிறது. தமிழ்க் கதைகளை வாசிக்கும் பிள்ளைகள் புதிய சொற்களைக் கற்கிறார்கள். அவர்கள் பிழையின்றி எழுதவும் அழகாகப் பேசவும் பழகுகிறார்கள். புலம்பெயர் நாடுகளில் வாழும் நமக்குத் தாய்மொழியைக் காக்க இது பெரிய துணை.\n\nவாசிப்பு நம் கற்பனையையும் வளர்க்கிறது. ஒரு கதையை வாசிக்கும்போது அதன் மாந்தர்களை நம் மனக்கண்ணில் காண்கிறோம். அவர்களுடைய மகிழ்ச்சியிலும் துன்பத்திலும் நாமும் பங்குகொள்கிறோம். இதனால் பிறருடைய உணர்வுகளைப் புரிந்துகொள்ளும் பண்பு நம்மிடம் வளர்கிறது. திருக்குறள், ஔவையாரின் பாடல்கள் போன்ற அறநூல்கள் நல்ல வழியில் நடக்கவும் கற்றுத் தருகின்றன.\n\nஆனால் இன்று தொலைபேசியும் தொலைக்காட்சியும் நம் நேரத்தைப் பறித்துக்கொள்கின்றன. அதனால் நூலகங்களுக்குச் செல்வோர் குறைந்துவிட்டனர். இதை மாற்ற ஒவ்வொரு நாளும் படுக்கைக்குச் செல்லும் முன் அரை மணி நேரம் வாசிக்கலாம். பெற்றோர் பிள்ளைகளுக்குப் பிறந்தநாள் பரிசாக நூல்களைக் கொடுக்கலாம். பள்ளிகளில் வாசிப்புப் போட்டிகளை நடத்தலாம். நண்பர்களோடு சேர்ந்து ஒரு சிறிய வாசிப்பு வட்டத்தையும் தொடங்கலாம்.\n\nமுடிவுரை: சிறுதுளி பெருவெள்ளம் என்பது போல நாள்தோறும் சில பக்கங்கள் வாசித்தாலும் ஆண்டின் முடிவில் பல நூல்களை முடித்திருப்போம். வாசிப்பு நம்மை அறிவுள்ளவர்களாகவும் நல்ல மனிதர்களாகவும் ஆக்கும். ஒரு நல்ல நூல் நூறு நண்பர்களுக்குச் சமம் என்று சொல்வார்கள். எனவே இன்றே ஒரு நல்ல நூலைக் கையில் எடுப்போம்; வாசிப்பை நம் வாழ்க்கையின் பழக்கமாக்குவோம்."
    },
    {
      title: "Les composés cachés", rule: "Dans un தொகைநிலைத்தொடர், un élément est caché : ஊறுகாய் = ஊறிய, ஊறுகின்ற ou ஊறும் காய் (வினைத்தொகை) ; தாய்தந்தை = தாயும் தந்தையும் (உம்மைத்தொகை).",
      categories: ["வினைத்தொகை · temps caché","உம்மைத்தொகை · « et » caché"], groups: [["ஊறுகாய்",0],["வளர்பிறை",0],["தாய்தந்தை",1],["இரவுபகல்",1]],
      sentence: ["பாட்டி சுவையான ஊறுகாய் செய்தார்","grand-mère a préparé un délicieux condiment mariné"],
      text: "முன்பு கிராமங்களில் மக்கள் வயலில் வேலை செய்யும்போது பாடல்களைப் பாடினர். அந்தப் பாடல்கள் உழவர்களின் களைப்பை நீக்கின. இன்று நகரங்களில் அந்தக் கலைகள் அருகி வருகின்றன. அவற்றைக் காப்பது நம் கடமை.", question: "Où les gens chantaient-ils en travaillant ? Recopie le mot du texte.", answer: "வயலில்", reason: "வயலில் signifie « dans le champ » (வயல் + -இல்) : on y chantait en travaillant.",
      writing: "Écris au moins 200 mots en tamoul : « Pourquoi j’apprends le tamoul en France ». Fais une introduction, trois paragraphes (une raison chacun), une difficulté et une conclusion.", model: "நான் பிரான்சில் பிறந்து வளர்ந்த ஒரு தமிழ் மாணவன். ஒவ்வொரு சனிக்கிழமையும் நான் தமிழ்ப் பள்ளிக்குச் செல்கிறேன். நான் ஏன் தமிழ் படிக்கிறேன் என்று பலர் என்னிடம் கேட்கிறார்கள். அதற்கான கரணியங்களை இங்கே விளக்குகிறேன். முதலாவதாக, தமிழ் என் தாய்மொழி. என் பெற்றோரும் தாத்தா பாட்டியும் வீட்டில் தமிழில்தான் பேசுகிறார்கள். அவர்களுடன் அன்பாக உரையாட எனக்குத் தமிழ் தேவை. இலங்கையில் வாழும் உறவினர்களுக்குக் கடிதம் எழுதவும் தமிழ் உதவுகிறது. இரண்டாவதாக, தமிழ் மிகப் பழமையான மொழி. அதற்கு இரண்டாயிரம் ஆண்டுகளுக்கு மேற்பட்ட இலக்கிய வரலாறு உண்டு. சங்க இலக்கியங்கள் அன்றைய மக்களின் வாழ்க்கையை நமக்குக் காட்டுகின்றன. திருக்குறளையும் சிலப்பதிகாரத்தையும் மூல மொழியிலேயே படிக்கும்போது நான் பெருமை அடைகிறேன். திருவள்ளுவரின் அறிவுரைகள் இன்றைய வாழ்க்கைக்கும் பொருந்துகின்றன. மூன்றாவதாக, மொழி ஓர் இனத்தின் அடையாளம். புலம்பெயர்ந்த நாட்டில் வாழ்ந்தாலும் நம் பண்பாட்டை நாம் மறக்கக்கூடாது. பொங்கல், தமிழ்ப் புத்தாண்டு போன்ற விழாக்களின் பொருளைத் தமிழ் வழியாகவே நான் நன்றாகப் புரிந்துகொள்கிறேன். பிரெஞ்சும் தமிழும் தெரிந்திருப்பதால் இரண்டு உலகங்களுக்கு இடையே நான் ஒரு பாலமாக இருக்க முடியும். தமிழ் கற்பது சில நேரங்களில் கடினமாக இருக்கிறது. பள்ளிப் பாடங்களுக்கும் விளையாட்டுக்கும் இடையே நேரம் ஒதுக்க வேண்டியுள்ளது. சில சொற்களை எழுதும்போது நான் தவறுகள் செய்கிறேன். ஆனாலும் ஆசிரியர்களின் உதவியாலும் பெற்றோரின் ஊக்கத்தாலும் நான் தொடர்ந்து முயல்கிறேன். தமிழ்ப் பள்ளியில் எனக்குப் பல நண்பர்கள் கிடைத்திருக்கிறார்கள். நாங்கள் சேர்ந்து பாடல்கள் பாடுகிறோம்; நாடகங்களில் நடிக்கிறோம்; பட்டிமன்றங்களிலும் பேசுகிறோம். இந்த நிகழ்வுகள் தமிழ் கற்பதை ஒரு மகிழ்ச்சியான பயணமாக மாற்றுகின்றன. ஒவ்வொரு நாளும் சிறிது நேரம் தமிழ் நூல்களையும் செய்தித்தாள்களையும் வாசிக்கிறேன். புதிய சொற்களை ஒரு குறிப்பேட்டில் எழுதி வைக்கிறேன். முடிவாக, தமிழ் எனக்கு ஒரு பாடம் மட்டுமல்ல; அது என் வேர். எதிர்காலத்தில் என் பிள்ளைகளுக்கும் இந்த அழகான மொழியை நான் கற்றுக்கொடுப்பேன். தமிழை வாழ வைப்பது ஒவ்வொரு புலம்பெயர் தமிழரின் கடமை என்று நான் நம்புகிறேன்."
    },
    {
      title: "Verbe simple ou causatif", rule: "Un தன்வினை décrit ce que le sujet fait lui-même ; le பிறவினை indique qu’il fait faire l’action à quelqu’un d’autre : திருந்தினான் (il s’est corrigé) → திருத்தினான் (il a corrigé quelqu’un) ; செய்தான் → செய்வித்தான்.",
      categories: ["தன்வினை · le sujet agit lui-même","பிறவினை · faire faire"], groups: [["திருந்தினான்",0],["செய்தான்",0],["திருத்தினான்",1],["செய்வித்தான்",1]],
      sentence: ["ஆசிரியர் மாணவனின் பிழைகளைத் திருத்தினார்","le professeur a corrigé les fautes de l’élève"],
      text: "யாழ்ப்பாணத்துக்கு அருகிலுள்ள ஒரு சிற்றூரில் ஆண்டுதோறும் பொங்கல் விழா நடைபெறுகிறது. அன்று காலையில் உழவர்கள் புதிய அரிசியால் பொங்கல் சமைக்கின்றனர். சிறுவர்கள் வண்ணக் கோலங்களால் வாசல்களை அழகுபடுத்துகின்றனர். மாலையில் எல்லோரும் ஊர்த் திடலில் கூடி நாட்டுப்புறப் பாடல்களைக் கேட்கின்றனர்.", question: "Avec quoi les paysans préparent-ils le pongal ? Recopie le mot du texte.", answer: "அரிசியால்", reason: "அரிசியால் signifie « avec le riz » (அரிசி + ஆல், 3e cas) : les paysans cuisent le pongal avec du riz nouveau.",
      writing: "Écris au moins 200 mots en tamoul : « Les bienfaits de la lecture et le rôle de la bibliothèque ». Fais une introduction, trois paragraphes (une idée chacun), un paragraphe sur la bibliothèque et une conclusion.", model: "வாசிப்பு மனிதனின் அறிவை வளர்க்கும் சிறந்த பழக்கம். இன்று கைபேசியும் தொலைக்காட்சியும் நம் நேரத்தின் பெரும்பகுதியை எடுத்துக்கொள்கின்றன. சிலர் வாசிப்பு நேரத்தை வீணாக்கும் செயல் என்று நினைக்கின்றனர்; அது தவறான எண்ணம். ஆயினும் நூல்களை வாசிப்பதால் கிடைக்கும் பயன்கள் பல. அவற்றை இக்கட்டுரையில் காண்போம். முதலாவதாக, வாசிப்பு அறிவை விரிவாக்குகிறது. வரலாறு, அறிவியல், இலக்கியம் போன்ற பல துறைகளைப் பற்றி நூல்கள் நமக்குக் கற்பிக்கின்றன. நாம் ஒருபோதும் செல்லாத நாடுகளையும் சந்திக்காத மனிதர்களையும் நூல்கள் வழியாக அறிந்துகொள்ளலாம். பழந்தமிழ் இலக்கியங்களைப் படிக்கும்போது நம் முன்னோரின் வாழ்க்கை முறையையும் அறிகிறோம். ஒரு நல்ல நூல் வாழ்நாள் முழுவதும் நம்முடன் வரும் நண்பனைப் போன்றது. இரண்டாவதாக, வாசிப்பு மொழித்திறனை வளர்க்கிறது. தமிழ் நூல்களைத் தொடர்ந்து வாசிக்கும் மாணவர் புதிய சொற்களைக் கற்றுக்கொள்கிறார். அவருடைய எழுத்தில் பிழைகள் குறைகின்றன; கருத்துகளைத் தெளிவாக வெளிப்படுத்தும் ஆற்றலும் பெருகுகிறது. புலம்பெயர் நாட்டில் வாழும் நமக்குத் தாய்மொழியைக் காக்க இது பெரிதும் உதவுகிறது. மூன்றாவதாக, வாசிப்பு நல்ல பண்புகளை வளர்க்கிறது. திருக்குறள் போன்ற அற நூல்கள் வாழ்க்கைக்குத் தேவையான அறிவுரைகளைத் தருகின்றன. கதைகளைப் படிக்கும்போது பிறருடைய உணர்வுகளைப் புரிந்துகொள்ளும் மனம் உருவாகிறது. மேலும் வாசிப்பு மன அமைதியையும் தருகிறது. களைப்பான ஒரு நாளின் முடிவில் ஒரு சிறுகதையைப் படித்தால் மனம் இலேசாகிறது. இப்பழக்கத்தை வளர்ப்பதில் நூலகங்களுக்குப் பெரும் பங்கு உண்டு. எல்லோராலும் எல்லா நூல்களையும் விலைக்கு வாங்க முடியாது. நூலகத்தில் ஆயிரக்கணக்கான நூல்களை இலவசமாகப் படிக்கலாம். நூலகர்கள் நமக்கு ஏற்ற நூல்களைத் தேர்ந்தெடுக்கவும் உதவுகின்றனர். பல நூலகங்கள் சிறுவர்களுக்காகக் கதை நேரங்களையும் வாசிப்புப் போட்டிகளையும் நடத்துகின்றன. அமைதியான சூழலில் அமர்ந்து படிப்பதால் கவனமும் கூடுகிறது. பிரான்சில் உள்ள சில நகர நூலகங்களில் தமிழ் நூல்களும் கிடைக்கின்றன. முடிவாக, வாசிப்பு அறிவையும் மொழியையும் பண்பையும் ஒருசேர வளர்க்கிறது. ஒவ்வொரு நாளும் குறைந்தது அரை மணி நேரம் ஒரு நூலைக் கையில் எடுப்போம். பெற்றோரும் ஆசிரியர்களும் இதற்கு ஊக்கம் தர வேண்டும். வாசிக்கும் சமூகமே வளரும் சமூகம் என்பதை நாம் மறக்கக்கூடாது."
    }
  ]
  // Revisit a text with a different reading objective, not the same answer.
  const readingVariants = [
    [["Recopie le mot qui désigne maman.","அம்மா","அம்மா désigne maman dans la deuxième phrase."],["Recopie le mot qui signifie mon ou ma.","என்","என் marque ici la possession : ma maison, ma maman."]],
    [["Recopie le mot qui désigne l’école.","பள்ளி","பள்ளி est le lieu présenté dans la première phrase."],["Quel objet est lu ? Recopie son nom.","புத்தகம்","புத்தகம் désigne le livre ; படிக்கிறேன் signifie je lis."]],
    [["Qui est à l’école ? Recopie le nom de cette personne.","தம்பி","La dernière phrase situe le petit frère à l’école."],["Recopie le verbe qui décrit ce que fait la grande sœur.","பாடுகிறாள்","பாடுகிறாள் signifie elle chante ; le sujet est repris par அவள்."]],
    [["Quel mot situe le soleil dans le présent ? Recopie-le.","இன்று","இன்று signifie aujourd’hui, par opposition à நேற்று, hier."],["Qu’y a-t-il dans le jardin ? Recopie le nom.","மரம்","மரம் désigne l’arbre de la dernière phrase."]],
    [["Quel mois commence avec la fête ? Recopie son nom.","தை","தை est le mois tamoul qui ouvre la fête de Pongal."],["Que dessine-t-on devant la porte ? Recopie le mot.","கோலம்","கோலம் est le dessin tracé au seuil de la maison à l’aube."]],
    [["Dans quelle direction se trouve la ville ? Recopie le mot.","வடக்கே","வடக்கே signifie au nord : Jaffna est au nord de l’île."],["Qu’ont fait les rois d’autrefois ? Recopie le nom de l’action.","ஆட்சி","ஆட்சி செய்தார்கள் signifie ils ont régné."]],
    [["Sur quel fleuve est le barrage ? Recopie son nom.","காவிரி","காவிரி est le fleuve que traverse le barrage."],["Qu’apporte le barrage aux champs ? Recopie le mot.","தண்ணீர்","தண்ணீர் signifie l’eau, apportée aux வயல்கள், les champs."]],
    [["Comment était l’air là-bas ? Recopie le mot.","குளிர்ச்சியாக","காற்று குளிர்ச்சியாக இருந்தது : l’air était frais."],["Où ont-ils marché le soir ? Recopie le lieu.","ஏரிக்கரையில்","ஏரிக்கரையில் signifie au bord du lac (ஏரி + கரை + -இல்)."]],
    [["Dans la première phrase, recopie le mot au 7e cas qui dit où se trouve l’étang.","ஊரில்","ஊரில் = dans notre village : ஊர் + -இல் (இட வேற்றுமை)."],["Recopie le mot qui dit à quel moment les enfants se réunissent.","மாலையில்","மாலையில் signifie le soir ; c’est à ce moment que les enfants viennent jouer."]],
    [["Recopie le பெயரெச்சம் placé devant « கதைகளை ».","வாசித்த","வாசித்த attend un nom (கதைகளை) : c’est un பெயரெச்சம் du passé."],["Dans la troisième phrase, recopie le வினையெச்சம் en -து.","அமர்ந்து","அமர்ந்து (s’étant assis) attend un verbe (வாசிக்கிறார்கள்) : c’est un வினையெச்சம்."]],
    [["Qu’est-ce que les chants chassaient chez les paysans ? Recopie le mot.","களைப்பை","களைப்பை signifie « la fatigue » (களைப்பு + -ஐ) : les chants la faisaient disparaître."],["Où ces arts déclinent-ils aujourd’hui ? Recopie le mot.","நகரங்களில்","நகரங்களில் signifie « dans les villes » : c’est là que les arts populaires se raréfient."]],
    [["Avec quoi les enfants embellissent-ils les entrées ? Recopie le mot.","கோலங்களால்","கோலங்களால் signifie « avec des kolams » (கோலம் + கள் + ஆல்) : les enfants décorent les seuils avec des dessins colorés."],["Où tout le monde se réunit-il le soir ? Recopie le mot.","திடலில்","திடலில் signifie « sur la place » (திடல் + இல், 7e cas) : le soir, on s’y rassemble pour écouter des chants populaires."]]
  ]
  // All examples above are original; free writing is NOT machine-graded.
  function pack(level) { return packs[Math.max(0, Math.min(11, level))] }
  function matching(items, id, seed, limit = 3) {
    const selected=items.length>limit?shuffle(items,seed+701).slice(0,limit):items
    const pairs = selected.map((item, index) => ({ ...item, id: String(index) }))
    return { type: "match", id, title: "Relie les bonnes paires", prompt: "Touche un mot en tamoul, puis son sens. Tu peux modifier tes liens avant de vérifier.", pairs, order: shuffle(pairs.map(p => p.id), seed), hint: "Commence par la paire que tu reconnais le mieux.", explanation: "Relis les associations dans la correction, puis essaie de retrouver leur sens sans regarder." }
  }
  function build(item, id, seed, pool) {
    const parts = units(item.ta)
    if (parts.length < 2) return choice(item, id, seed, pool)
    const words = normalize(item.ta).includes(" ")
    return { type: "build", id, title: words ? "Remets la phrase en ordre" : "Reconstruis le mot", prompt: `Retrouve ${words ? "la phrase" : "le mot"} étudié : « ${item.fr} ».`, target: normalize(item.ta), words, tokens: shuffle(parts.map((text, index) => ({ id: String(index), text })), seed), hint: `Le modèle commence par « ${parts[0]} ».`, explanation: words ? "Lis la phrase obtenue d’un seul trait. Ici, on reconstitue le modèle étudié ; d’autres formulations peuvent exister." : "Le signe vocalique et sa consonne restent ensemble : observe chaque bloc sans le couper.", meaning: item.fr }
  }
  function choice(item, id, seed, pool) {
    const options = [item.ta, ...pool.filter(p => p.ta !== item.ta).map(p => p.ta)].slice(0, 4)
    return { type: "select", id, title: "Retrouve le signe", prompt: `Quel signe correspond à « ${item.fr} » ?`, target: item.ta, options: shuffle(options, seed), hint: "Revois le modèle de la mini-leçon si nécessaire.", explanation: `${item.ta} : ${item.fr}.`, meaning: item.fr }
  }
  function gap(item, id, seed, pool) {
    const parts = units(item.ta)
    if (parts.length < 2) return choice(item, id, seed, pool)
let index = seed % parts.length
    for (let k = 0; k < parts.length && normalize(item.fr).includes(parts[index]); k++) index = (index + 1) % parts.length
    const size = x => Array.from(String(x)).length, want = size(parts[index])
    const shown = new Set(parts.filter((_, i) => i !== index))
    const others = Array.from(new Set(pool.flatMap(p => [...units(p.ta), ...normalize(p.ta).split(" ")]))).filter(x => x && x !== parts[index] && !shown.has(x))
    const near = others.map((x, i) => [x, i]).sort((a, b) => Math.abs(size(a[0]) - want) - Math.abs(size(b[0]) - want) || a[1] - b[1]).map(x => x[0])
    const candidates = near.length >= 2 ? [parts[index], ...near.slice(0, 4)] : Array.from(new Set([parts[index], ...pool.flatMap(p => units(p.ta))])).filter(Boolean).slice(0, 5)
    const words = normalize(item.ta).includes(" ")
return { type: "gap", id, title: words ? "Complète la phrase" : "Trouve le signe manquant", prompt: `Complète le modèle étudié : « ${item.fr} ».`, parts, hole: index, words, options: shuffle(candidates, seed), target: parts[index], fullAnswer: normalize(item.ta), hint: words ? "Lis les mots avant et après le trou." : "Compare la forme de la consonne et les marques de voyelle.", explanation: words ? "Relis la phrase complète : chaque mot doit garder sa place dans ce modèle." : "Relis le mot complété. Vérifie le signe ajouté, sa voyelle éventuelle et le point pulli : chaque détail compte.", meaning: item.fr }
  }
  function sorting(level, id, seed) {
    const p = pack(level)
    return { type: "sort", id, title: "Range dans la bonne famille", prompt: p.title, categories: p.categories, cards: shuffle(p.groups.map(([text, category], index) => ({ text, category, id: String(index) })), seed), hint: p.rule, explanation: p.rule }
  }
  function reading(level, id, variant = 0) {
    const p = pack(level)
    const [prompt, target, explanation] = variant % 3 ? readingVariants[level][(variant % 3)-1] : [p.question,p.answer,p.reason]
    return { type: "read", id, title: "Lis et mène l’enquête", prompt, passage: p.text, target, tokens: Array.from(new Set(p.text.split(/\s+/).map(normalize).filter(Boolean))), hint: "La réponse se trouve dans le texte. Touche les mots pour composer ta réponse, ou saisis-la au clavier tamoul.", explanation }
  }
  function writing(level, id, items = []) {
    const p = pack(level)
    const minWords = Math.max(0, ...(String(p.writing).match(/\d+(?= ?(?:à \d+ )?mots)/g) || []).map(Number)); return { type: "write", id, minWords, words: items.map(item => item.ta).filter(Boolean).slice(0, 8), title: "À toi d’écrire", prompt: p.writing, model: p.model, hint: "Prépare tes idées, puis rédige. Utilise ton clavier tamoul ; le brouillon reste sur cet appareil.", checklist: ["J’ai répondu au sujet avec mes propres idées.", "J’ai vérifié les sujets, les verbes et les temps.", "J’ai relu les signes tamouls et la ponctuation."], explanation: "Cet atelier est une auto-évaluation, pas une correction automatique. Le modèle est une piste, pas l’unique bonne réponse. Fais relire ton texte par un professeur pour un avis linguistique." }
  }

  // Exam-style drills written in curriculum.js for levels 1–4. Each spec is
  // turned into one of the shared activity types, so grading stays the same.
  const DRILL_TEXT = {
    series: ["Continue la suite", "Trouve ce qui manque dans la suite.", "Récite la suite à voix haute depuis le début.", "Une suite garde toujours le même ordre : récite-la souvent."],
    compose: ["Assemble la lettre", "Consonne + voyelle : quelle lettre obtiens-tu ?", "La consonne perd son point et prend la marque de la voyelle.", "Une consonne et une voyelle forment ensemble une lettre composée (உயிர்மெய்)."],
    letter: ["La lettre manquante", "Complète le mot avec la bonne lettre.", "Regarde bien : ல/ள/ழ, ன/ண/ந et ர/ற se ressemblent.", "Relis le mot complété. Vérifie le signe ajouté, sa voyelle éventuelle et le point pulli : chaque détail compte."],
    scramble: ["Les lettres mélangées", "Remets les lettres dans l’ordre pour écrire le mot.", "Commence par la lettre qui ouvre le mot.", "Chaque lettre garde sa voyelle et son point pulli."],
    grid: ["Le mot caché", "Trouve le mot caché : touche ses lettres dans l’ordre.", "Le mot se lit de gauche à droite ou de haut en bas.", "Le mot caché est écrit en ligne droite dans la grille."],
    spell: ["Le mot bien écrit", "Choisis le mot bien écrit.", "Prononce le mot lentement et écoute la lettre difficile.", "Une seule lettre change, mais elle change tout le mot."],
    cloze: ["Complète la phrase", "Choisis le mot qui complète la phrase.", "Lis toute la phrase avant de choisir."],
    analogy: ["Trouve la paire", "Complète la deuxième paire sur le même modèle.", "Cherche le lien entre les deux premiers mots.", "Les deux paires suivent le même lien."],
    halves: [null, "Touche un début, puis la fin qui va avec.", "Lis la phrase entière à voix haute pour vérifier.", "Chaque paire est juste quand l’ensemble a du sens."],
    sort: ["Range les mots", "Range chaque mot dans la bonne colonne.", "Lis le mot, puis demande-toi à quel groupe il appartient.", "Chaque mot appartient à un seul groupe."],
    order: ["Remets la phrase en ordre", "Touche les mots dans le bon ordre.", "En tamoul, le verbe vient à la fin de la phrase."],
    join: ["Unis les deux mots", "Quel mot obtiens-tu en unissant les deux mots ?", "Le second mot commence par க, ச, த ou ப ? La consonne double souvent.", "En s’unissant, deux mots peuvent doubler une consonne ou en changer une."],
    split: ["Coupe le mot", "Retrouve le premier mot de ce mot composé.", "Pense au mot tel qu’on l’écrit tout seul.", "En s’unissant, deux mots peuvent doubler une consonne ou en changer une."],
    translate: ["Traduis en français", "Relie chaque phrase tamoule à sa traduction.", "Repère d’abord les mots que tu connais.", "Une bonne traduction garde le sens de toute la phrase."],
    read: ["Lis et réponds", null, "Relis la phrase qui parle de la question."],
    comp: ["Compréhension de texte", null, "Relis le passage du texte qui parle de la question, puis compare chaque réponse avec lui."],
    summary: ["Le meilleur résumé", "Lis le texte, puis choisis le résumé qui garde l’idée principale.", "Un bon résumé garde l’essentiel en trois fois moins de mots : ni détail inutile, ni idée inventée."],
    para: ["Traduis le paragraphe", "Lis le paragraphe tamoul, puis choisis la traduction exacte.", "Vérifie les temps, les personnes et les négations, phrase par phrase."]
  }
  const GRID_FILL = ["க", "ப", "ம", "த", "ச", "வ", "ய", "ர", "ல", "ன", "டு", "தி", "பா", "கு", "சி", "வெ"]
  function wordGrid(word, seed) {
    const letters = units(word), size = letters.length > 3 ? 4 : 3, across = seed % 2 === 0
    const line = seed % size, start = (seed >> 1) % (size - letters.length + 1)
    const solution = letters.map((_, i) => across ? line * size + start + i : (start + i) * size + line)
    const fill = GRID_FILL.filter(text => !letters.includes(text))
    const cells = Array.from({ length: size * size }, (_, index) => {
      const at = solution.indexOf(index)
      return { id: String(index), text: at >= 0 ? letters[at] : fill[(index * 7 + seed) % fill.length] }
    })
    return { cells, solution: solution.map(String), size }
  }
  // Validated village games (12 Nov 2026): answered at once inside the game.
  const NEAR = [["கிறாள்","கிறான்"],["கிறான்","கிறாள்"],["கிறேன்","கிறான்"],["கிறோம்","கிறேன்"],["கிறது","கிறான்"],["ினாள்","ினான்"],["ினான்","ினாள்"],["ான்","ாள்"],["ாள்","ான்"],["ேன்","ோம்"],["ோம்","ேன்"]]
  function nearForm(sentence) {
    const words = normalize(sentence).split(" ")
    for (const w of words.slice().reverse()) for (const [from, to] of NEAR) if (w.endsWith(from) && w.length > from.length + 1) return w.slice(0, -from.length) + to
    return null
  }
  function stageWords(stage) {
    const out = []
    for (const x of stage?.drills || []) {
      if (x.ta) out.push(...normalize(x.ta).split(" "))
      if (x.pairs) for (const [ta] of x.pairs) out.push(...normalize(ta).split(" "))
    }
    for (const item of stage?.items || []) if (!normalize(item.ta).includes(" ")) out.push(normalize(item.ta))
    return Array.from(new Set(out.filter(Boolean)))
  }
  function gridWords(d, stage) {
    const list = [{ w: normalize(d.w), fr: d.fr }]
    const fits = w => w && !w.includes(" ") && letters(w).length >= 2 && letters(w).length <= 5 && hasPicture(w) && !list.some(x => x.w === w)
    for (const x of stage?.drills || []) { const w = normalize(x.w || (x.t === "spell" ? x.a : "")); if (list.length < 3 && fits(w)) list.push({ w, fr: x.fr }) }
    for (const item of stage?.items || []) { const w = normalize(item.ta); if (list.length < 3 && fits(w)) list.push({ w, fr: item.fr }) }
    return list
  }
  function drill(d, id, seed, stage) {
    const [title, prompt, hint, explanation] = DRILL_TEXT[d.t] || []
    const base = { id, title, prompt, hint, explanation }
    const game = (name, data, target, extra = {}) => ({ ...base, type: "vgame", game: name, data, target, ...extra })
    const others = (sentence) => { const own = new Set(normalize(sentence).split(" ")); return shuffle(stageWords(stage).filter(w => !own.has(w)), seed) }
    if (d.t === "series") return game("series", { seq: d.seq, a: d.a, d: d.d }, d.seq[d.a])
    if (d.t === "compose") return game("compose", { c: d.c, v: d.v, a: d.a, d: d.d }, d.a, { fullAnswer: `${d.c} + ${d.v} = ${d.a}` })
    if (d.t === "letter") { const parts = units(d.w); return game("letter", { w: normalize(d.w), h: d.h, d: d.d, fr: d.fr }, parts[d.h], { fullAnswer: normalize(d.w), meaning: d.fr }) }
    if (d.t === "scramble") return game("scramble", { w: normalize(d.w), fr: d.fr }, normalize(d.w), { fullAnswer: normalize(d.w), meaning: d.fr })
    if (d.t === "grid") { const words = gridWords(d, stage); return { ...game("grid", { words }, normalize(d.w), { fullAnswer: words.map(x => x.w).join(" · "), meaning: d.fr }), title: "Les mots mêlés", prompt: words.length > 1 ? `Les ${words.length} mots sont cachés dans la grille. Trouve-les !` : "Le mot est caché dans la grille. Trouve-le !" } }
    if (d.t === "spell") return game("spell", { a: d.a, d: d.d, fr: d.fr }, d.a, { fullAnswer: d.a, meaning: d.fr })
    if (d.t === "cloze" || d.t === "order") {
      const ta = normalize(d.ta), own = new Set(ta.split(" "))
      const trap = (Array.isArray(d.d) ? d.d : d.d ? [d.d] : []).map(normalize).find(w => w && !own.has(w)) || others(ta)[0]
      return { ...game("sentence", { ta, fr: d.fr, extra: trap ? [trap] : [] }, ta, { fullAnswer: ta, explanation: d.fr, meaning: d.fr }), title: "Écoute et remets la phrase", prompt: "Remets les mots dans l’ordre. Attention : un mot est en trop !" }
    }
    if (d.t === "translate") {
      const rounds = d.pairs.slice(0, 3).map(([ta, fr], i) => {
        const own = new Set(normalize(ta).split(" ")), near = nearForm(ta)
        const far = shuffle(d.pairs.filter((_, j) => j !== i).flatMap(([t]) => normalize(t).split(" ")).concat(stageWords(stage)).filter(w => !own.has(w) && w !== near), seed + i)
        return { ta: normalize(ta), fr, x: [near, far[0], near ? null : far[1]].filter(Boolean) }
      })
      return { ...game("translate", { rounds }, rounds.map(r => r.ta).join(" / "), { fullAnswer: rounds.map(r => `${r.ta} → ${r.fr}`).join("\n") }), title: "Traduis la phrase", prompt: "Écris la phrase en tamoul avec les bons mots. Attention aux pièges !" }
    }
    if (d.t === "analogy") return game("analogy", { a1: d.a1, b1: d.b1, a2: d.a2, a: d.a, d: d.d, link: d.link }, d.a, { fullAnswer: `${d.a1} → ${d.b1} = ${d.a2} → ${d.a}` })
    if (d.t === "halves") {
      const pairs = d.pairs.map(([ta, fr], index) => ({ ta, fr, id: String(index) }))
      return { ...base, ...(d.title ? { title: d.title } : {}), type: "match", visual: false, tamilRight: true, pairs, order: shuffle(pairs.map(p => p.id), seed) }
    }
    if (d.t === "sort") return game("sort", { cats: d.cats, cards: d.cards }, d.cards.map(c => c[0]).join(" "))
    if (d.t === "join") return { ...game("join", { a1: d.a1, a2: d.a2, a: d.a, d: d.d }, d.a, { fullAnswer: `${d.a1} + ${d.a2} = ${d.a}` }), title: "Accroche les wagons", prompt: "Écoute les deux mots. Comment s’écrivent-ils accrochés ?" }
    if (d.t === "split") return { ...game("split", { w: d.w, a: d.a, b: d.b, d: d.d }, d.a, { fullAnswer: `${d.w} = ${d.a} + ${d.b}` }), title: "Décroche les wagons", prompt: "Décroche le premier wagon : comment s’écrit ce mot tout seul ?" }
    if (d.t === "comp") return game("comp", { text: d.text, q: d.q, a: d.a, d: d.d, why: d.why }, d.a, { prompt: "Lis d’abord la question, puis cherche dans le texte.", explanation: d.why })
    if (d.t === "summary") return game("summary", { text: d.text, a: d.a, d: d.d, kinds: d.k || d.d.map((_, i) => i === 0 ? "det" : "wrong") }, d.a, { explanation: d.why })
    if (d.t === "para") return { ...game("para", { ta: d.ta, a: d.a, d: d.d }, d.a, { explanation: d.why }), title: "Traduis le petit texte", prompt: "La traduction a des trous. Choisis le bon morceau." }
    if (d.t === "read") return { ...base, type: "hunt", passage: d.text, prompt: d.q, target: normalize(d.a), options: Array.from(new Set(d.text.split(/\s+/).map(normalize).filter(Boolean))), explanation: d.why }
    return null
  }
  function stageDrills(stage, exercise, id, seed) {
    return (stage.drills || []).map((d, index) => ({ d, index })).filter(({ index }) => index % 3 === exercise)
      .map(({ d, index }) => drill(d, `${id}-d${index + 1}`, seed + index * 31, stage)).filter(Boolean)
  }
  // Order of the official annual exam, level by level (types only).
  const EXAM_PLANS = [
    { final: ["grid", "order", "halves", "spell", "letter", "scramble", "letter", "sort", "compose", "series", "spell", "cloze"], mock: ["grid", "halves", "letter", "scramble", "spell", "sort", "compose", "series", "order", "cloze"] },
    { final: ["cloze", "cloze", "order", "cloze", "halves", "letter", "read", "sort", "cloze", "halves", "spell", "analogy"], mock: ["cloze", "order", "halves", "letter", "read", "sort", "cloze", "spell", "analogy", "cloze"] },
    { final: ["cloze", "cloze", "cloze", "spell", "cloze", "halves", "join", "analogy", "read", "sort", "translate", "cloze"], mock: ["cloze", "cloze", "spell", "halves", "join", "read", "sort", "cloze", "translate", "cloze"] },
    { final: ["cloze", "cloze", "cloze", "spell", "cloze", "join", "split", "halves", "read", "translate", "order", "cloze"], mock: ["cloze", "cloze", "spell", "split", "join", "halves", "read", "translate", "cloze", "order"] },
    { final: ["cloze", "cloze", "cloze", "spell", "halves", "cloze", "halves", "sort", "cloze", "read", "translate", "order"], mock: ["cloze", "cloze", "halves", "cloze", "halves", "read", "cloze", "translate", "order", "cloze"] },
    { final: ["sort", "cloze", "sort", "halves", "cloze", "split", "join", "cloze", "halves", "read", "translate", "order"], mock: ["sort", "cloze", "halves", "split", "cloze", "sort", "read", "translate", "cloze", "order"] },
    { final: ["cloze", "halves", "cloze", "sort", "join", "split", "cloze", "halves", "spell", "read", "translate", "order"], mock: ["cloze", "halves", "sort", "join", "cloze", "halves", "read", "translate", "cloze", "order"] },
    { final: ["cloze", "halves", "cloze", "halves", "join", "split", "cloze", "sort", "series", "read", "translate", "order"], mock: ["cloze", "halves", "cloze", "join", "halves", "cloze", "read", "translate", "order", "cloze"] },
    { final: ["cloze", "cloze", "join", "cloze", "comp", "summary", "order", "sort", "split", "spell", "translate", "halves"], mock: ["cloze", "join", "cloze", "comp", "summary", "order", "sort", "spell", "translate", "halves"] },
    { final: ["cloze", "para", "halves", "sort", "comp", "summary", "order", "split", "join", "spell", "halves", "translate"], mock: ["cloze", "halves", "cloze", "comp", "summary", "order", "split", "spell", "halves", "translate"] },
    { final: ["cloze", "cloze", "spell", "para", "summary", "comp", "read", "order", "sort", "join", "split", "translate"], mock: ["cloze", "para", "halves", "comp", "read", "sort", "split", "halves", "translate", "order"] },
    { final: ["cloze", "cloze", "spell", "para", "summary", "comp", "read", "sort", "split", "join", "halves", "translate"], mock: ["cloze", "para", "halves", "comp", "read", "sort", "split", "halves", "order", "translate"] }
  ]
  function drillExam(stages, level, kind) {
    const plan = EXAM_PLANS[level][kind === "mock" ? "mock" : "final"]
    const pool = stages.flatMap((stage, s) => (stage.drills || []).map((d, i) => ({ d, s, i })))
    const used = new Set(), offset = kind === "mock" ? 5 : 0
    const rank = entry => (entry.s - offset + stages.length) % stages.length
    return plan.map((type, n) => {
      const free = pool.filter(entry => !used.has(entry)).sort((a, b) => rank(a) - rank(b))
      const pick = free.find(entry => entry.d.t === type && rank(entry) >= n % stages.length) || free.find(entry => entry.d.t === type) || free[0]
      used.add(pick)
      return drill(pick.d, `exam-${kind}-${level}-${n}`, level * 37 + n + (kind === "mock" ? 41 : 0), stages[pick.s])
    })
  }
  function lessonQuestions(stage, level, stageIndex) {
    const seed = level * 113 + stageIndex * 17
    return [matching(stage.items, `l${level}-${stageIndex}-match`, seed), ...stage.items.slice(0,2).map((item,i) => gap(item, `l${level}-${stageIndex}-gap${i}`, seed+i, stage.items))].map(q=>illustrate(q,level,seed))
  }
  function memory(items, id, seed) {
    const pairs = (items.length>3?shuffle(items,seed+709).slice(0,3):items).map((item,i) => ({...item,id:String(i)}))
    const cards = shuffle(pairs.flatMap(pair => [
      {id:pair.id+'-ta',pair:pair.id,side:'ta',text:pair.ta},
      {id:pair.id+'-fr',pair:pair.id,side:'fr',text:pair.fr}
    ]),seed)
    return {type:'memory',id,title:'Les paires cachées',prompt:'Retourne deux cartes : associe le tamoul à son sens. Une erreur ? Observe, puis retente.',pairs,cards,
      hint:'Lis le mot et son sens à voix haute quand tu retrouves une paire.',explanation:'Les paires sont réunies. Essaie maintenant de redire leur sens sans les regarder.'}
  }
  function oddOne(items,id,seed) {
    const target=items[(seed+1)%items.length]
    const common=items.find(item=>item.ta!==target.ta) || items[0]
    return {type:'odd',id,title:"Trouve l’intrus",prompt:'Quel signe est différent des trois autres ?',target:target.ta,options:shuffle([common.ta,common.ta,common.ta,target.ta],seed),hint:'Cherche les trois formes exactement identiques.',explanation:'Le signe entouré est le seul qui soit différent.'}
  }
  function pattern(items,id,seed) {
    const a=items[seed%items.length],b=items[(seed+1)%items.length]
    return {type:'pattern',id,title:'Continue la suite',prompt:'Observe le rythme et choisis le signe suivant.',sequence:[a.ta,b.ta,a.ta,b.ta],target:a.ta,options:shuffle(items.map(item=>item.ta),seed+7),hint:'La suite alterne toujours deux signes.',explanation:'Le rythme recommence après le deuxième signe.'}
  }
  function signPath(items,id,seed) {
    const routes=[[0,3,4,7,8],[0,1,4,5,8],[0,1,2,5,8]]
    const solution=routes[seed%routes.length].map(String)
    const target=items[seed%items.length]
    const distractors=items.filter(item=>item.ta!==target.ta)
    return {type:'path',id,title:'Le chemin des signes',prompt:'Pars du drapeau et touche uniquement le même signe jusqu’à l’arrivée.',solution,cells:Array.from({length:9},(_,index)=>({id:String(index),text:solution.includes(String(index))?target.ta:distractors[(seed+index)%distractors.length].ta})),hint:'Toutes les bonnes cases portent exactement le même signe.',explanation:'Le bon chemin suit le même signe du début à la fin.'}
  }
  function listening(item,id,seed,pool) {
    const q = build(item,id,seed,pool)
    const hasCommercialAudio = typeof window === 'object' && Boolean(window.THIMOLI_ALPHABET_AUDIO?.[normalize(item.ta)])
    if (!hasCommercialAudio) return q.type === 'build'
      ? {...q,title:'Reconstruis le modèle',prompt:'Replace les blocs dans le bon ordre en t’aidant de la prononciation écrite.',hint:'Lis chaque bloc lentement avant de reconstruire le mot ou la phrase.'}
      : q
    return {...q,type:'listen',audio:item.ta,title:'Le message à retrouver',prompt:q.tokens?'Écoute, puis assemble les blocs pour retrouver ce que tu entends.':'Écoute, puis retrouve le signe que tu entends.',hint:'Réécoute aussi souvent que nécessaire, puis observe les signes proposés.',explanation:'Compare le son avec la réponse. Observe en particulier les voyelles courtes et longues.'}
  }
  function initialLetter(item,id,seed,pool) {
    const target=letters(item.ta)[0],options=[...new Set([target,...pool.map(p=>letters(p.ta)[0])])]
    if(!hasPicture(item.ta)||options.length<2)return build(item,id,seed,pool)
    return {type:'select',id,title:'La première lettre',prompt:'Quel signe commence le mot de cette image ?',picture:item.ta,modelWord:item.ta,meaning:item.fr,target,options:shuffle(options,seed),hint:'Regarde le premier signe du mot modèle.',explanation:'Le premier signe est celui placé au début du mot.'}
  }
  function pictureChoice(item,id,seed,pool) {
    const pictures=pool.filter(p=>hasPicture(p.ta))
    if(!hasPicture(item.ta)||pictures.length<2)return choice(item,id,seed,pool)
    return {type:'select',id,title:'Trouve son image',prompt:'Quel dessin correspond à ce mot ?',display:item.ta,target:item.ta,options:shuffle(pictures.map(p=>p.ta),seed),imageOptions:true,optionLabels:Object.fromEntries(pictures.map(p=>[p.ta,p.fr])),hint:'Compare les dessins aux modèles de la leçon.',explanation:'Le dessin et le mot désignent la même chose.',meaning:item.fr}
  }
  function countObjects(items,id,seed) {
    const numbers={'ஒன்று':1,'இரண்டு':2,'மூன்று':3,'நான்கு':4,'ஐந்து':5,'ஆறு':6}
    const candidates=items.filter(item=>numbers[item.ta])
    if(candidates.length<2)return null
    const item=candidates[seed%candidates.length]
    return {type:'count',id,title:'Compte les images',prompt:'Compte les objets et touche le bon nombre en tamoul.',item:'புத்தகம்',amount:numbers[item.ta],target:item.ta,options:shuffle(candidates.map(p=>p.ta),seed),hint:'Touche chaque image une fois en comptant.',explanation:'Le nombre choisi correspond au total des images.',meaning:item.fr}
  }
  function pictureSorting(items,id,seed) {
    const groups={'மாம்பழம்':0,'வாழைப்பழம்':0,'கத்தரிக்காய்':1}
    if(!items.every(item=>Object.hasOwn(groups,item.ta))||new Set(items.map(p=>groups[p.ta])).size<2)return null
    return {type:'sort',id,title:'Les paniers d’images',prompt:'Range les fruits et les légumes dans leur panier.',categories:['Fruit','Légume'],cards:shuffle(items.map((item,i)=>({id:String(i),text:item.ta,picture:item.ta,category:groups[item.ta]})),seed),hint:'La mangue et la banane sont des fruits. L’aubergine est classée ici avec les légumes.',explanation:'On utilise ici les catégories des aliments du quotidien.'}
  }
  function wordHunt(level,id,variant) {
    const q=reading(level,id,variant)
    if(units(q.target).length!==letters(q.target).length||normalize(q.target).includes(' '))return q
    return {...q,type:'hunt',title:'Le détective des mots',options:q.tokens,meaning:null}
  }
  function illustrate(question,level,seed) {
    const q={...question}
    if(q.type==='memory') {
      q.cards=q.cards.map(card=>card.side==='fr'&&hasPicture(q.pairs.find(p=>p.id===card.pair).ta)?{...card,picture:q.pairs.find(p=>p.id===card.pair).ta}:card)
      if(q.cards.some(card=>card.picture))q.prompt='Retourne les cartes : associe les images à leurs mots.'
    }
    if(q.type==='match'&&level<=1&&q.pairs.every(p=>letters(p.ta).length===1)&&typeof window==='object'&&q.pairs.every(p=>window.THIMOLI_ALPHABET_AUDIO?.[normalize(p.ta)])){
      q.soundMatch=true;q.prompt='Écoute à droite, puis relie le son à sa lettre.'
    }
    const picture=normalize(q.fullAnswer||q.target)
    if(['build','gap'].includes(q.type)&&hasPicture(picture))q.picture=picture
    if(q.type==='path'&&level<=1)q.journey=true
    return q
  }
  function exerciseQuestions(stage, level, stageIndex, exercise, runSeed = 0) {
    const seed = level * 113 + stageIndex * 17 + exercise + runSeed
    const id = `v${level+1}-s${stageIndex+1}-e${exercise+1}`
    const items = stage.items
    const signs=items.every(item=>letters(item.ta).length===1)
    const pictured=items.filter(item=>hasPicture(item.ta))
    const selected=items[(stageIndex+(runSeed>>>0))%items.length]
    let result
    if (exercise === 0) {
      const opener=signs&&level<=1?[memory(items,id+'-memory',seed),oddOne(items,id+'-odd',seed),pattern(items,id+'-pattern',seed)][stageIndex%3]:memory(items,id+'-memory',seed)
      const visual=signs&&level<=1&&stageIndex%2?signPath(items,id+'-path',seed+1):pictured.length>=2&&stageIndex%2?pictureChoice(pictured[seed%pictured.length],id+'-picture',seed+1,items):matching(items,id+'-match',seed+1)
      result=[opener,visual,build(selected,id+'-build',seed+2,items)]
    }
    if (exercise === 1) {
      result=items.slice(0,3).map((item,i) => i===0 ? listening(item,id+'-listen',seed,items) : i===1&&pictured.length>=2 ? initialLetter(item,id+'-initial',seed+i,items) : i===1&&signs&&level<=1&&stageIndex%2 ? pattern(items,id+'-pattern',seed+i) : i%2?gap(item,id+'-gap'+i,seed+i,items):build(item,id+'-build'+i,seed+i,items))
      const count=countObjects(items,id+'-count',seed)
      if(count)result[0]=count
    }
    // Valar-aligned lessons swap generic activities for their exam-style drills,
    // keeping each session to three short activities.
    if(result&&stage.drills?.length)result=[...result.slice(0,exercise===0?1:2),...stageDrills(stage,exercise,id,seed)].slice(0,3)
    if(result)return result.map(q=>illustrate(q,level,seed))
    const p = pack(level)
    const challenge = pictureSorting(items,id+'-picture-sort',seed)||countObjects(items,id+'-count',seed)||(stageIndex % 3 === 0 ? sorting(level, id+"-sort", seed) : stageIndex % 3 === 1 ? wordHunt(level,id+"-hunt",Math.floor(stageIndex/3)) : build({ta:p.sentence[0],fr:p.sentence[1]},id+"-sentence",seed,items))
    result = stage.drills?.length ? [challenge, ...stageDrills(stage,exercise,id,seed)] : [gap(selected,id+"-gap",seed,items), challenge]
    if (stageIndex === 9 && p.writing) result.push(writing(level,id+"-write",items))
    return result.map(q=>illustrate(q,level,seed))
  }
  function examQuestions(stages, level, kind) {
    if (EXAM_PLANS[level] && stages.every(stage => stage.drills?.length)) return drillExam(stages, level, kind)
    const result = stages.map((stage,index) => {
      const seed = level * 37 + index + (kind === "mock" ? 41 : 0)
      const id = `exam-${kind}-${level}-${index}`
      const item = stage.items[(kind === "mock" ? 0 : 1) % stage.items.length]
      return index % 3 === 0 ? matching(stage.items,id,seed,stage.items.length) : index % 3 === 1 ? build(item,id,seed,stage.items) : gap(item,id,seed,stage.items)
    })
    if (kind !== "mock") result.push(sorting(level,`exam-${kind}-${level}-sort`,level),reading(level,`exam-${kind}-${level}-read`))
    return result
  }
  function answerText(question, response) {
    if (question.type === "build" || question.type === 'listen' && question.tokens) return (response.order || []).map(id => question.tokens.find(t => t.id === id)?.text || "").join(question.words ? " " : "")
    return response.text || response.value || ""
  }
  function ready(q, r) {
    if (q.type === "vgame") return Boolean(r.done)
    if (q.type === 'memory') return q.pairs.every(p => r.matched?.includes(p.id))
    if (q.type === "match") return q.pairs.every(p => r.links?.[p.id] !== undefined) && new Set(Object.values(r.links || {})).size === q.pairs.length
    if (q.type === "sort") return q.cards.every(p => Number.isInteger(r.groups?.[p.id]))
    if (q.type === "path") return r.order?.length === q.solution.length && new Set(r.order).size === q.solution.length
    if (q.type === "build" || q.type === 'listen' && q.tokens) return r.order?.length === q.tokens.length && new Set(r.order).size === q.tokens.length
    if (q.type === "write") return /[\u0b85-\u0b94\u0b95-\u0bb9]/u.test(r.text || "") && q.checklist.every((_,i) => r.checks?.includes(i))
    return Boolean(normalize(answerText(q,r)))
  }
  function check(q, r) {
    if (!ready(q,r)) return false
    if (q.type === 'memory') return true
    if (q.type === "vgame") return Boolean(r.done)
    if (q.type === "write") return null // Deliberately no claim that free writing is correct.
    if (q.type === "match") return q.pairs.every(p => r.links[p.id] === p.id)
    if (q.type === "sort") return q.cards.every(p => r.groups[p.id] === p.category)
    if (q.type === "path") return r.order.join(',') === q.solution.join(',')
    return normalize(answerText(q,r)) === normalize(q.target)
  }
  function solution(q) {
    if (q.type === "vgame") return q.fullAnswer || ""
    if (q.type === "match" || q.type === 'memory') return q.pairs.map(p => `${p.ta} → ${p.fr}`).join("\n")
    if (q.type === "sort") return q.cards.map(p => `${p.text} → ${q.categories[p.category]}`).join("\n")
    if (q.type === "path") return q.cells.filter(cell => q.solution.includes(cell.id)).map(cell => cell.text).join(' → ')
    return q.fullAnswer || q.target || q.model
  }
  return { version, pictureWords, normalize, letters, units, shuffle, pack, lessonQuestions, exerciseQuestions, examQuestions, ready, check, answerText, solution }
})
