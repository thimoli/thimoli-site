// Publishable client identifier; never put a secret/service-role key here.
// Cloud backup is switched OFF for the v1.0 release (decided 12 Nov 2026): no account, no server.
// To switch it back on later, set enabled to true, then update legal.js (CLOUD_BACKUP_ENABLED),
// the App Store privacy answers, and add in-app account deletion (Apple requirement).
window.THIMOLI_SUPABASE = Object.freeze({
  enabled: false,
  url: 'https://mauauzwogiyfuqpsmngb.supabase.co',
  publishableKey: 'sb_publishable_rVr49fZT-ncLSE9SNeTMQQ_4OQzNEUp'
});
