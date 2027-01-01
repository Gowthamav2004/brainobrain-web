/**
 * Switch Madurai IG feed to @the._gowthxm and resync.
 */
require('dotenv').config();
const { migrate, run, get } = require('./db');
const { syncMetaSocialPosts } = require('./syncService');

(async () => {
  await migrate();

  await run(
    `UPDATE centers
     SET instagram_handle = ?, instagram_url = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = 1 OR slug = 'madurai'`,
    ['@the._gowthxm', 'https://www.instagram.com/the._gowthxm/']
  );

  // Hide previously synced Instagram rows (wrong account /_gowthxm without dot)
  await run(
    `UPDATE social_posts SET is_active = 0
     WHERE center_id = 1 AND platform = 'instagram' AND is_active = 1`
  );

  const result = await syncMetaSocialPosts({ centerId: 1, incrementalOnly: false });
  const counts = await get(
    `SELECT
       SUM(CASE WHEN platform='instagram' AND is_active=1 THEN 1 ELSE 0 END) as ig,
       SUM(CASE WHEN platform='facebook' AND is_active=1 THEN 1 ELSE 0 END) as fb
     FROM social_posts WHERE center_id = 1`
  );
  const center = await get(
    `SELECT id, slug, instagram_handle, instagram_url FROM centers WHERE id = 1`
  );
  console.log(JSON.stringify({ result, counts, center }, null, 2));
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
