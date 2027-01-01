require('dotenv').config();
const { migrate, get, run } = require('./db');
const { saveOAuthToken, getOAuthToken } = require('./syncService');

(async () => {
  await migrate();
  const fb = await getOAuthToken('facebook');
  if (!fb?.account_id || !fb?.access_token) {
    throw new Error('Facebook token missing');
  }
  const pageResp = await fetch(
    `https://graph.facebook.com/v21.0/${fb.account_id}` +
      `?fields=instagram_business_account{id,username}` +
      `&access_token=${encodeURIComponent(fb.access_token)}`
  );
  const page = await pageResp.json();
  const ig = page.instagram_business_account;
  if (!ig?.id) {
    throw new Error('No Instagram Business account on Page');
  }
  await saveOAuthToken({
    provider: 'instagram',
    accountId: ig.id,
    accessToken: fb.access_token,
    expiresAt: null
  });
  await run(
    `UPDATE centers
     SET instagram_handle = ?, instagram_url = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = 1`,
    [`@${ig.username}`, `https://www.instagram.com/${ig.username}/`]
  );
  console.log('saved', ig);
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
