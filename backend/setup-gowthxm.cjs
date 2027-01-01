require('dotenv').config();
const { run, migrate, get } = require('./db');

(async () => {
  await migrate();
  await run(
    `UPDATE centers
     SET instagram_handle = ?, instagram_url = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = 1 OR slug = ?`,
    ['@the._gowthxm', 'https://www.instagram.com/the._gowthxm/', 'madurai']
  );
  const c = await get(
    `SELECT id, slug, instagram_handle, instagram_url, google_place_id FROM centers WHERE id = 1`
  );
  console.log('center updated', c);
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
