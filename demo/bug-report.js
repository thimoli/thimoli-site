// « Signaler un bug » (Paramètres). No server in v1.0: the report is prepared on the device and
// sent by the person's own e-mail app (or copied), so nothing leaves the phone without their action.
const BUG_EMAIL = 'contact.thimoli@gmail.com'
const bugUi = { kind: '', text: '', copied: false, sent: false }
let bugLastExercise = null

function bugT(fr, en, de) { return typeof fq === 'function' ? fq(fr, en, de) : fr }
function bugEsc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]) }

// Called after every render: remember the last exercise screen, to join it to the report.
function bugReportRemember() {
  try {
    if (state.page !== 'lesson') return
    const title = document.querySelector('.learning-page h1, .learning-page h2, .quest-play h1')?.textContent?.trim() || ''
    let where = ''
    if (state.lessonMode === 'Quêtes' && state.foundationRun) {
      const qd = foundationQuests().find(x => x.id === state.foundationRun.id)
      const q = qd ? foundationQuestions(qd)[state.foundationRun.index] : null
      where = `quête ${state.foundationRun.id}, exercice ${state.foundationRun.index + 1}${q?.id ? ` (${q.id})` : ''}`
    } else {
      const q = currentLessonQuestions()[state.lesson]
      where = `village ${(state.currentVillage ?? 0) + 1}, étape ${(state.activePathNode ?? 0) + 1}, activité ${(state.lesson ?? 0) + 1}${q?.id ? ` (${q.id})` : ''}`
    }
    bugLastExercise = { title, where, at: new Date().toLocaleString() }
  } catch (e) { /* the report works without it */ }
}

const BUG_KINDS = () => [
  ['sound', '🔊', bugT('Un son', 'A sound', 'Ein Ton')],
  ['exercise', '🧩', bugT('Un exercice', 'An exercise', 'Eine Übung')],
  ['text', '🔤', bugT('Un mot ou une traduction', 'A word or translation', 'Ein Wort oder eine Übersetzung')],
  ['screen', '📱', bugT('L’affichage', 'The display', 'Die Anzeige')],
  ['other', '💬', bugT('Autre chose', 'Something else', 'Etwas anderes')]
]

function bugDeviceInfo() {
  const ua = navigator.userAgent || ''
  const device = /iPhone|iPad|iPod/.test(ua) ? 'iPhone / iPad' : /Android/.test(ua) ? 'Android' : 'Navigateur'
  const os = (ua.match(/OS (\d+[_.]\d+)/) || ua.match(/Android (\d+(\.\d+)?)/) || [])[1]?.replace('_', '.') || ''
  return {
    version: 'Thimoli 1.0',
    device: [device, os].filter(Boolean).join(' '),
    screen: `${window.innerWidth}×${window.innerHeight}`,
    language: state.settings?.language || 'fr',
    theme: document.documentElement.dataset.theme || state.settings?.theme || ''
  }
}

function bugReportText() {
  const info = bugDeviceInfo(), kind = BUG_KINDS().find(k => k[0] === bugUi.kind)
  return [
    `Type : ${kind ? kind[2] : '—'}`,
    '',
    'Ce qui s’est passé :',
    bugUi.text.trim() || '—',
    '',
    '— Informations ajoutées par l’app —',
    `Dernier exercice : ${bugLastExercise ? `${bugLastExercise.title} · ${bugLastExercise.where} · ${bugLastExercise.at}` : 'aucun'}`,
    `Version : ${info.version}`,
    `Appareil : ${info.device} · écran ${info.screen}`,
    `Langue : ${info.language} · thème ${info.theme}`
  ].join('\n')
}

function bugReportPage() {
  const info = bugDeviceInfo(), ready = bugUi.text.trim().length >= 3
  const back = `<button class="icon-button" type="button" data-go="settings" aria-label="${bugT('Retour aux paramètres', 'Back to settings', 'Zurück zu den Einstellungen')}">←</button>`
  return `<div class="app-view page-settings page-bug">${statusBar()}${pageHeader(bugT('Signaler un bug', 'Report a bug', 'Fehler melden'), bugT('Quelque chose ne marche pas ? Dis-le-nous, on corrige vite.', 'Something not working? Tell us and we’ll fix it.', 'Funktioniert etwas nicht? Sag es uns, wir beheben es.'), back)}
    <section class="settings-group"><span class="settings-label">${bugT('1 · C’EST À PROPOS DE…', '1 · WHAT IS IT ABOUT?', '1 · WORUM GEHT ES?')}</span>
      <div class="bug-kinds" role="group" aria-label="${bugT('Type de problème', 'Kind of problem', 'Art des Problems')}">${BUG_KINDS().map(([id, icon, label]) => `<button type="button" class="bug-kind ${bugUi.kind === id ? 'is-on' : ''}" data-bug-kind="${id}" aria-pressed="${bugUi.kind === id}"><span aria-hidden="true">${icon}</span>${bugEsc(label)}</button>`).join('')}</div>
    </section>
    <section class="settings-group"><label class="settings-label" for="bug-text">${bugT('2 · QUE S’EST-IL PASSÉ ? (OBLIGATOIRE)', '2 · WHAT HAPPENED? (REQUIRED)', '2 · WAS IST PASSIERT? (PFLICHTFELD)')}</label>
      <div class="settings-card bug-card"><textarea id="bug-text" class="bug-text" rows="5" maxlength="2000" required aria-required="true" placeholder="${bugT('Ex. : dans « Nourris le petit monstre », le son ne sort pas quand je touche la bulle.', 'E.g. in “Feed the little monster”, there is no sound when I tap the bubble.', 'Z. B.: Bei „Füttere das kleine Monster“ kommt kein Ton, wenn ich die Blase antippe.')}">${bugEsc(bugUi.text)}</textarea>
      <p class="bug-hint">${bugT('Dis où tu étais et ce que tu as touché. Une capture d’écran aide beaucoup : tu pourras l’ajouter dans l’e-mail.', 'Say where you were and what you tapped. A screenshot helps a lot: you can add it to the e-mail.', 'Sag, wo du warst und was du angetippt hast. Ein Bildschirmfoto hilft sehr: Du kannst es an die E-Mail anhängen.')}</p></div>
    </section>
    <section class="settings-group"><span class="settings-label">${bugT('3 · AJOUTÉ AUTOMATIQUEMENT', '3 · ADDED AUTOMATICALLY', '3 · AUTOMATISCH HINZUGEFÜGT')}</span>
      <div class="settings-card bug-auto"><dl>
        <div><dt>${bugT('Dernier exercice', 'Last exercise', 'Letzte Übung')}</dt><dd>${bugLastExercise ? `${bugEsc(bugLastExercise.title)}<small>${bugEsc(bugLastExercise.where)}</small>` : bugT('Aucun pour l’instant', 'None yet', 'Noch keine')}</dd></div>
        <div><dt>${bugT('Appareil', 'Device', 'Gerät')}</dt><dd>${bugEsc(info.device)} · ${bugEsc(info.screen)}</dd></div>
        <div><dt>${bugT('Version', 'Version', 'Version')}</dt><dd>${bugEsc(info.version)} · ${bugEsc(info.language)}</dd></div>
      </dl></div>
    </section>
    <div class="bug-actions">
      <button class="primary" type="button" data-bug-send ${ready ? '' : 'disabled'}>${bugT('Envoyer par e-mail', 'Send by e-mail', 'Per E-Mail senden')}</button>
      <button class="secondary" type="button" data-bug-copy ${ready ? '' : 'disabled'}>${bugUi.copied ? bugT('Rapport copié ✓', 'Report copied ✓', 'Bericht kopiert ✓') : bugT('Copier le rapport', 'Copy the report', 'Bericht kopieren')}</button>
    </div>
    ${bugUi.sent ? `<p class="bug-thanks" role="status">${bugT('Merci ! Ton application e-mail s’est ouverte : il ne reste qu’à appuyer sur Envoyer.', 'Thank you! Your e-mail app opened: just press Send.', 'Danke! Deine E-Mail-App hat sich geöffnet: Tippe nur noch auf Senden.')}</p>` : ''}
    <p class="settings-honesty-note">${bugT(`Rien n’est envoyé tout seul : c’est toi qui envoies l’e-mail, à ${BUG_EMAIL}. Si aucune application e-mail ne s’ouvre, copie le rapport et colle-le dans un message à cette adresse. N’écris pas d’informations personnelles. Enfant ? Demande à un adulte.`, `Nothing is sent on its own: you send the e-mail yourself, to ${BUG_EMAIL}. If no e-mail app opens, copy the report and paste it into a message to that address. Don’t write personal information. A child? Ask an adult.`, `Nichts wird automatisch gesendet: Du schickst die E-Mail selbst an ${BUG_EMAIL}. Wenn sich keine E-Mail-App öffnet, kopiere den Bericht und füge ihn in eine Nachricht an diese Adresse ein. Schreib keine persönlichen Daten. Ein Kind? Frag einen Erwachsenen.`)}</p>
    <p class="settings-honesty-note">${bugT('Ton e-mail sert uniquement à te répondre et à corriger le problème ; il est supprimé au plus tard 3 ans après le dernier échange.', 'Your e-mail is only used to answer you and fix the problem; it is deleted at the latest 3 years after the last exchange.', 'Deine E-Mail dient nur dazu, dir zu antworten und den Fehler zu beheben; sie wird spätestens 3 Jahre nach dem letzten Austausch gelöscht.')} <a href="legal.html?view=privacy&lang=${bugEsc(state.settings?.language || 'fr')}">${bugT('Confidentialité', 'Privacy', 'Datenschutz')}</a></p>
    ${bottomNav()}</div>`
}

function bugReportHandle(target) {
  if (target.dataset.bugKind) { bugUi.kind = target.dataset.bugKind; render(); return true }
  if (target.hasAttribute('data-bug-send')) {
    const kind = BUG_KINDS().find(k => k[0] === bugUi.kind)
    const subject = `Thimoli · bug${kind ? ` · ${kind[2]}` : ''}`
    window.location.href = `mailto:${BUG_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bugReportText())}`
    bugUi.sent = true; render(); return true
  }
  if (target.hasAttribute('data-bug-copy')) {
    const done = () => { bugUi.copied = true; render() }
    const text = bugReportText()
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => { bugCopyFallback(text); done() })
    else { bugCopyFallback(text); done() }
    return true
  }
  return false
}
function bugCopyFallback(text) {
  const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'
  document.body.appendChild(t); t.select(); try { document.execCommand('copy') } catch (e) {} t.remove()
}
// Typing does not re-render (keeps the keyboard open); only the two buttons follow the text.
document.addEventListener('input', event => {
  if (event.target?.id !== 'bug-text') return
  bugUi.text = event.target.value; bugUi.copied = false; bugUi.sent = false
  const ok = bugUi.text.trim().length >= 3
  document.querySelectorAll('[data-bug-send],[data-bug-copy]').forEach(b => { b.disabled = !ok })
})
