/* Optional, explicit cloud backups. No password or session token is persisted. */
(function (root) {
  'use strict';
  const STORAGE_KEY = 'thimoli-v1.1-premium-state';
  const BACKUP_KEY = 'thimoli-before-cloud-restore';
  const DEVICE_KEY = 'thimoli-cloud-device';
  function cleanPayload(value) {
    if (!value || Array.isArray(value) || typeof value !== 'object' || !Array.isArray(value.pathProgress) || !Array.isArray(value.lessonProgress)) throw new Error('invalid_backup');
    const text = JSON.stringify(value);
    if (new TextEncoder().encode(text).length > 900000) throw new Error('backup_too_large');
    return JSON.parse(text, (key, item) => ['__proto__', 'constructor', 'prototype'].includes(key) ? undefined : item);
  }
  class CloudClient {
    constructor(config, fetcher) {
      if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(config.url) || !config.publishableKey.startsWith('sb_publishable_')) throw new Error('invalid_config');
      this.config = config;
      this.fetcher = fetcher;
      this.session = null;
    }
    async request(path, options = {}, token) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const response = await this.fetcher(this.config.url + path, {
          ...options, signal: controller.signal,
          headers: { apikey: this.config.publishableKey, 'Content-Type': 'application/json',
            ...(token ? {Authorization: 'Bearer ' + token} : {}), ...options.headers }
        });
        if (!response.ok) {
          const error = new Error(response.status === 401 || response.status === 403 || (response.status === 400 && path.startsWith('/auth/v1/token')) ? 'auth_failed' : 'request_failed');
          error.status = response.status;
          throw error;
        }
        const text = await response.text();
        return text ? JSON.parse(text) : null;
      } finally { clearTimeout(timeout); }
    }
    acceptSession(value) {
      if (!value?.access_token || !value?.refresh_token || !value?.user?.id) throw new Error('auth_failed');
      this.session = {...value, expiresAt: Date.now() + (value.expires_in || 3600) * 1000};
    }
    async signIn(email, password) {
      this.acceptSession(await this.request('/auth/v1/token?grant_type=password', {method:'POST', body:JSON.stringify({email, password})}));
    }
    async signUp(email, password) {
      const result = await this.request('/auth/v1/signup?redirect_to=https%3A%2F%2Fthimoli.com%2F', {method:'POST', body:JSON.stringify({email, password})});
      if (result?.access_token) this.acceptSession(result);
    }
    async token() {
      if (!this.session) throw new Error('auth_failed');
      if (this.session.expiresAt < Date.now() + 60000) {
        try {
          this.acceptSession(await this.request('/auth/v1/token?grant_type=refresh_token', {method:'POST', body:JSON.stringify({refresh_token:this.session.refresh_token})}));
        } catch (error) { if (error.status === 400 || error.status === 401 || error.status === 403) this.session = null; throw error; }
      }
      return this.session.access_token;
    }
    async upload(payload, deviceId) {
      payload = cleanPayload(payload);
      const token = await this.token();
      return this.request('/rest/v1/mobile_progress_backups?on_conflict=user_id,device_id', {method:'POST', headers:{Prefer:'resolution=merge-duplicates,return=representation'}, body:JSON.stringify({user_id:this.session.user.id, device_id:deviceId, payload})}, token);
    }
    async latest() {
      const token = await this.token();
      const rows = await this.request('/rest/v1/mobile_progress_backups?select=payload,updated_at&user_id=eq.' + encodeURIComponent(this.session.user.id) + '&order=updated_at.desc&limit=1', {}, token);
      if (!rows?.length) throw new Error('no_backup');
      return {...rows[0], payload:cleanPayload(rows[0].payload)};
    }
    async signOut() {
      const token = this.session?.access_token;
      this.session = null;
      if (token) { try { await this.request('/auth/v1/logout?scope=local', {method:'POST'}, token); } catch (_) { /* Memory session is always cleared. */ } }
    }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {CloudClient, cleanPayload};
  if (!root?.document || !root.THIMOLI_SUPABASE || root.THIMOLI_SUPABASE.enabled === false) return;
  const client = new CloudClient(root.THIMOLI_SUPABASE, root.fetch.bind(root));
  let busy = false, message = '', adapter, restoreCandidate = null;
  const escape = value => String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const t = (...texts) => adapter ? adapter.translate(...texts) : texts[0];
  const button = (action, label) => `<button type="button" class="choice-chip" data-cloud-action="${action}" ${busy ? 'disabled' : ''}>${label}</button>`;
  function markup(translate) {
    const q = translate;
    return `<section class="settings-group" aria-label="${q('Sauvegarde en ligne','Cloud backup','Cloud-Sicherung')}"><span class="settings-label">${q('COMPTE ET SAUVEGARDE','ACCOUNT AND BACKUP','KONTO UND SICHERUNG')}</span><div class="settings-card cloud-card">
      <p>${q('Facultatif : ton e-mail et les sauvegardes que tu choisis d’envoyer sont hébergés chez Supabase (Paris). Aucun envoi automatique.','Optional: your email and the backups you choose to send are hosted by Supabase (Paris). No automatic uploads.','Optional: Deine E-Mail und die von dir gesendeten Sicherungen werden bei Supabase (Paris) gespeichert. Kein automatischer Upload.')}</p>
      ${client.session ? `<p>${q('Connecté','Signed in','Angemeldet')}: ${escape(client.session.user.email)}</p><div class="cloud-actions">${button('upload',q('Sauvegarder cet appareil','Back up this device','Dieses Gerät sichern'))}${button('preview',q('Récupérer une sauvegarde','Retrieve a backup','Sicherung abrufen'))}${button('logout',q('Se déconnecter','Sign out','Abmelden'))}</div>` : `<form data-cloud-login><label>${q('E-mail du parent ou de l’adulte','Parent or adult email','E-Mail der Eltern oder Erwachsenen')}<input name="email" type="email" autocomplete="email" maxlength="254" required></label><label>${q('Mot de passe','Password','Passwort')}<input name="password" type="password" autocomplete="current-password" minlength="8" maxlength="128" required></label><div class="cloud-actions"><button class="choice-chip" type="submit" ${busy?'disabled':''}>${q('Se connecter','Sign in','Anmelden')}</button><button class="choice-chip" type="submit" name="signup" value="1" ${busy?'disabled':''}>${q('Créer mon compte','Create account','Konto erstellen')}</button></div></form>`}
      ${restoreCandidate ? `<p>${q('Sauvegarde du','Backup from','Sicherung vom')} ${escape(new Date(restoreCandidate.updated_at).toLocaleString())}. ${q('Elle remplacera la progression de cet appareil. Une copie locale sera conservée.','It will replace progress on this device. A local copy will be kept.','Sie ersetzt den Fortschritt auf diesem Gerät. Eine lokale Kopie bleibt erhalten.')}</p><div class="cloud-actions">${button('restore',q('Confirmer la restauration','Confirm restore','Wiederherstellung bestätigen'))}${button('cancel',q('Annuler','Cancel','Abbrechen'))}</div>` : ''}
      <p role="status" aria-live="polite">${escape(busy ? q('Connexion…','Connecting…','Verbindung…') : message)}</p>
      ${button('undo',q('Annuler la dernière restauration','Undo last restore','Letzte Wiederherstellung rückgängig machen'))}
      <p><small>${q('Ta session reste ouverte jusqu’à la fermeture de l’app. Ton mot de passe n’est jamais enregistré sur l’appareil.','Your session stays open until the app closes. Your password is never saved on this device.','Deine Sitzung bleibt bis zum Schließen der App offen. Dein Passwort wird nicht auf dem Gerät gespeichert.')}</small></p>
    </div></section>`;
  }
  function redraw() { if (adapter) adapter.render(); }
  async function perform(action) {
    if (busy) return;
    busy = true; message = ''; redraw();
    try { await action(); }
    catch (error) {
      message = error.message === 'no_backup' ? t('Aucune sauvegarde sur ce compte.','No backup on this account.','Keine Sicherung in diesem Konto.') : error.message === 'auth_failed' ? t('Connexion refusée. Vérifie tes identifiants et la confirmation de ton e-mail.','Sign-in failed. Check your credentials and confirm your email.','Anmeldung fehlgeschlagen. Prüfe deine Zugangsdaten und bestätige deine E-Mail.') : t('Opération impossible. Vérifie ta connexion puis réessaie. Ta progression locale est conservée.','Operation failed. Check your connection and retry. Local progress is safe.','Vorgang fehlgeschlagen. Prüfe die Verbindung und versuche es erneut. Lokaler Fortschritt bleibt erhalten.');
    } finally { busy = false; redraw(); }
  }
  function restore(payload, backup = true) {
    const clean = cleanPayload(payload);
    if (backup) localStorage.setItem(BACKUP_KEY, localStorage.getItem(STORAGE_KEY) || '{}');
    // Existing application restoration validates saved progress at startup.
    localStorage.setItem(STORAGE_KEY, JSON.stringify({...clean, page:'settings'}));
    root.location.reload();
  }
  root.ThimoliCloud = {markup, bind(value) { adapter = value; }};
  document.addEventListener('submit', event => {
    if (!event.target.matches('[data-cloud-login]')) return;
    event.preventDefault();
    if (busy || !adapter) return;
    const data = new FormData(event.target), email = String(data.get('email') || '').trim(), password = String(data.get('password') || '');
    const signup = event.submitter?.name === 'signup';
    event.target.reset();
    perform(async () => {
      if (signup) { await client.signUp(email,password); message = t('Vérifie ta boîte mail pour confirmer ton compte, puis connecte-toi ici.','Check your inbox to confirm your account, then sign in here.','Bestätige dein Konto per E-Mail und melde dich dann hier an.'); }
      else { await client.signIn(email,password); message = t('Connecté. Choisis Sauvegarder ou Récupérer.','Signed in. Choose Back up or Retrieve.','Angemeldet. Wähle Sichern oder Abrufen.'); }
    });
  });
  document.addEventListener('click', event => {
    const target = event.target.closest('[data-cloud-action]');
    if (!target || !adapter || busy) return;
    const action = target.dataset.cloudAction;
    perform(async () => {
      if (action === 'upload') {
        adapter.save();
        let id = localStorage.getItem(DEVICE_KEY);
        if (!id) { id = root.crypto.randomUUID(); localStorage.setItem(DEVICE_KEY,id); }
        await client.upload(JSON.parse(localStorage.getItem(STORAGE_KEY)),id);
        restoreCandidate = null;
        message = t('Progression sauvegardée en ligne.','Progress backed up online.','Fortschritt online gesichert.');
      } else if (action === 'preview') restoreCandidate = await client.latest();
      else if (action === 'cancel') restoreCandidate = null;
      else if (action === 'restore' && restoreCandidate) restore(restoreCandidate.payload);
      else if (action === 'undo') {
        const previous = localStorage.getItem(BACKUP_KEY);
        if (!previous) throw new Error('no_backup');
        restore(JSON.parse(previous),false);
      } else if (action === 'logout') { restoreCandidate = null; await client.signOut(); }
    });
  });
})(typeof window !== 'undefined' ? window : undefined);
