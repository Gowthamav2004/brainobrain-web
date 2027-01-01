require('dotenv').config();
const { get, migrate, all } = require('./db');

// Inline call via HTTP to running server is easier after restart;
// this script uses the same Places Legacy logic locally.
(async () => {
  await migrate();
  const center = await get(`SELECT * FROM centers WHERE id = 1`);
  const keyRow = await get(`SELECT value FROM site_settings WHERE key = 'google_places_api_key'`);
  if (!keyRow?.value) throw new Error('missing places api key');
  if (!center?.google_place_id) throw new Error('missing place id');

  const legacyUrl =
    `https://maps.googleapis.com/maps/api/place/details/json` +
    `?place_id=${encodeURIComponent(center.google_place_id)}` +
    `&fields=name,rating,user_ratings_total,reviews` +
    `&key=${encodeURIComponent(keyRow.value)}`;
  const resp = await fetch(legacyUrl);
  const data = await resp.json();
  console.log('legacy status', data.status, data.error_message || '');
  console.log('rating', data.result?.rating, 'count', data.result?.user_ratings_total);
  console.log('reviews', (data.result?.reviews || []).length);
  if (data.result?.reviews?.[0]) {
    console.log('first', data.result.reviews[0].author_name, (data.result.reviews[0].text || '').slice(0, 80));
  }
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
