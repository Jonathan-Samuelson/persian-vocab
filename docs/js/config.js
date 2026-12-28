// LOCAL: true = no server and no sign-in. Progress is kept in this browser (localStorage), and the two
// values below are not used. To go back to accounts on Supabase: set LOCAL to false and add the project's
// address to connect-src in index.html.
//
// Fill these two values from Supabase > Project Settings > API (or "Connect").
// The anon/publishable key is meant to be public. NEVER put the service_role / secret key here.
// With LOCAL false, while both are empty, the site runs in DEMO mode: everything is saved only in this browser.
window.APP_CONFIG = {
  LOCAL: true,
  SUPABASE_URL: 'https://zxtrjykeonpnbpklcpns.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_TOYy6LsfaeEl6O_VEgVHpw_9pFktRay',
};
