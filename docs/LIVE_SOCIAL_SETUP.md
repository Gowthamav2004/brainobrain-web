# Live Google reviews + Meta (Facebook / Instagram) setup

One Google login + one Meta login covers all centers. Map each center with `google_place_id`, Facebook Page id, and Instagram handle — do **not** create 64 separate API apps.

## Madurai (current)

| Feed | Status | Notes |
|------|--------|--------|
| Facebook (Gowtham murugan page) | Live | Synced via `/photos?type=uploaded` → `social_posts` |
| Google reviews | Live (seeded) | 10 real Maps reviews + 4.8★ / 1010 count until GBP QPM or Places Legacy works |
| Instagram `@the._gowthxm` | Live | Linked to Gowtham murugan Page; Discovery username `the._gowthxm` |

## Google reviews (64 centers)

1. **Immediate (Madurai done):** seed from public Maps UI into `reviews` with `source='google_places'` (`backend/seed-maps-reviews.cjs`).
2. **Places API (Legacy):** enable *Places API* (not only Places New) on project `brainobrain-website-new` (`919682544858`). Backend already falls back to Place Details (`fields=reviews`) in `performGoogleSync`.
3. **GBP Account Management API:** project is allowlisted, but QPM is still **0**. Submit **Basic API Access / higher quota** (target ~300 QPM). After approval, reconnect `/auth/google` once and sync — reviews flow to every center that has a matching location / `google_place_id`.

## Instagram `@the._gowthxm`

Business Discovery / own-media sync uses the IG Business account linked to your Page.

1. Open `GET /auth/meta` (see `/api/auth/oauth-status` → `connectUrls.meta`).
2. Approve scopes: `pages_show_list`, `pages_read_engagement`, `instagram_basic`.
3. Select **Gowtham murugan** (with `@the._gowthxm` linked).
4. Backend syncs `INSTAGRAM_DISCOVERY_USERNAME` (default `the._gowthxm`) or the center’s `instagram_handle`.

Env:

```
INSTAGRAM_DISCOVERY_USERNAME=the._gowthxm
META_APP_ID=...
META_APP_SECRET=...
META_PAGE_NAME=Gowtham murugan
```

## Facebook

Prefer uploaded photos over `/posts` so photo albums appear as feed items. Page token is permanent after Meta OAuth; prefer the Page named in `META_PAGE_NAME`.

## Verify

```
GET /api/centers/madurai/live-reviews
GET /api/centers/madurai/social-posts
GET /api/auth/oauth-status
```

Center Details never falls back to dummy reviews/posts when live arrays are empty.

## Multi-center mapping

| Center field | Purpose |
|--------------|---------|
| `google_place_id` | Places + GBP location match |
| `instagram_handle` / `instagram_url` | Discovery username override |
| Facebook Page id in `oauth_tokens` (facebook) | Shared Page feed (or future per-center page map) |

One Meta Business Manager admin can manage all 64 Page tokens after a single login.
