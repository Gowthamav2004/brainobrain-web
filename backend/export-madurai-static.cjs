/**
 * Export Madurai live reviews + social posts into public/data for Netlify static hosting
 * (when /api is unavailable).
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { migrate, get, all } = require('./db');

(async () => {
  await migrate();
  const center = await get(`SELECT * FROM centers WHERE id = 1 OR slug = 'madurai' LIMIT 1`);
  if (!center) throw new Error('Madurai center not found');

  // Prefer reviews with real text, then newest ids (published_at is often a display string, not ISO)
  const reviews = await all(
    `SELECT * FROM reviews
     WHERE center_id = ? AND is_hidden = 0
       AND (
         source IN ('google_gbp', 'google_places')
         OR (google_review_id IS NOT NULL AND google_review_id NOT LIKE 'google-madurai-%')
       )
     ORDER BY
       CASE WHEN length(trim(COALESCE(review_text, ''))) > 20 THEN 0 ELSE 1 END,
       id DESC`,
    [center.id]
  );

  // ISO published_at sorts correctly as text; SQLite datetime() fails on +0000 suffixes
  const posts = await all(
    `SELECT id, center_id, platform, image_url, caption, post_url, likes, comments,
            post_date, published_at, is_active
     FROM social_posts
     WHERE center_id = ? AND is_active = 1
     ORDER BY COALESCE(published_at, post_date, created_at) DESC, id DESC`,
    [center.id]
  );

  // Keep carousel payload lean for Netlify static hosting (~40 reviews is enough for the slider)
  const reviewsForSite = reviews.slice(0, 40).map((r) => ({
    id: r.id,
    author: r.author_name,
    role: r.role,
    rating: r.rating,
    comment: r.review_text,
    date: r.published_at,
    likes: r.likes || 0,
    avatarBg: r.avatar_bg,
    verified: Boolean(r.is_verified),
    source: r.source
  }));

  const payload = {
    exportedAt: new Date().toISOString(),
    center: {
      id: center.id,
      slug: center.slug,
      name: center.name,
      rating: center.rating,
      review_count: center.review_count,
      reviewCount: center.review_count,
      head_trainer: center.head_trainer,
      instagram_handle: center.instagram_handle,
      instagram_url: center.instagram_url
    },
    reviews: reviewsForSite,
    socialPosts: posts.map((p) => ({
      id: p.id,
      center_id: p.center_id,
      platform: p.platform,
      image_url: p.image_url,
      image: p.image_url,
      caption: p.caption,
      post_url: p.post_url,
      url: p.post_url,
      likes: p.likes,
      comments: p.comments,
      post_date: p.post_date,
      published_at: p.published_at,
      date: p.post_date || p.published_at,
      is_active: p.is_active
    })),
    live: reviews.length > 0,
    totalReviews: reviews.length
  };

  const outDir = path.join(__dirname, '..', 'public', 'data');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'madurai-live.json');
  fs.writeFileSync(outFile, JSON.stringify(payload, null, 2));
  console.log(`Wrote ${outFile}`);
  console.log(`reviews=${reviews.length} posts=${posts.length} (ig=${posts.filter(p=>p.platform==='instagram').length} fb=${posts.filter(p=>p.platform==='facebook').length})`);
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
