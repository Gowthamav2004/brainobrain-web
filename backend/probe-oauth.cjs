require('dotenv').config();
const { migrate, all, get } = require('./db');

(async () => {
  await migrate();
  const toks = await all(
    `SELECT provider, account_id, length(access_token) as tok_len
     FROM oauth_tokens`
  );
  console.log('oauth_tokens', toks);
  const meta = await get(
    `SELECT length(value) as len FROM site_settings WHERE key = 'meta_user_access_token'`
  );
  console.log('meta_user_access_token', meta || 'missing');
  const igPosts = await get(
    `SELECT COUNT(*) as c FROM social_posts WHERE platform = 'instagram' AND is_active = 1`
  );
  const fbPosts = await get(
    `SELECT COUNT(*) as c FROM social_posts WHERE platform = 'facebook' AND is_active = 1`
  );
  console.log('posts', { instagram: igPosts?.c, facebook: fbPosts?.c });
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
