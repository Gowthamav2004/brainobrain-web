require('dotenv').config();
const { migrate, get } = require('./db');
const { getOAuthToken } = require('./syncService');

(async () => {
  await migrate();
  const fb = await getOAuthToken('facebook');
  const user = await get(`SELECT value FROM site_settings WHERE key = 'meta_user_access_token'`);
  const token = user?.value || fb?.access_token;
  console.log('has_user_token', Boolean(user?.value), 'has_page_token', Boolean(fb?.access_token), 'page_id', fb?.account_id);

  if (!token) {
    console.log('No Meta token');
    process.exit(1);
  }

  try {
    const url = `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,instagram_business_account{id,username}&access_token=${encodeURIComponent(token)}`;
    const resp = await fetch(url);
    const json = await resp.json();
    console.log('status', resp.status);
    console.log(JSON.stringify(json, null, 2));
  } catch (e) {
    console.error('fetch error:', e.message);
    console.error('cause:', e.cause && (e.cause.message || e.cause.code || e.cause));
  }
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
