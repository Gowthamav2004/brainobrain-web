require('dotenv').config();
const { all, get } = require('./db');

(async () => {
  const tokens = await all('SELECT provider, account_id, access_token FROM oauth_tokens');
  console.log('tokens:', tokens.map(t => ({ provider: t.provider, account_id: t.account_id, tokenLen: (t.access_token || '').length })));

  const userSetting = await get(`SELECT value FROM site_settings WHERE key = 'meta_user_access_token'`);
  const pageTok = tokens.find(t => t.provider === 'facebook');
  const accessToken = userSetting?.value || pageTok?.access_token;
  if (!accessToken) {
    console.log('No facebook token');
    process.exit(1);
  }

  const url = `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&access_token=${encodeURIComponent(accessToken)}`;
  const resp = await fetch(url);
  const data = await resp.json();
  console.log('pages status', resp.status);
  console.log(JSON.stringify(data, null, 2));
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
