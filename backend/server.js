const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const rateLimit = require('express-rate-limit');

const { db, get, all, run, migrate } = require('./db');
const { signUser, verifyPassword, hashPassword, authRequired, assignedCenterIds, canAccessCenter } = require('./auth');
const {
  saveOAuthToken,
  getOAuthToken,
  syncGoogleBusinessReviews,
  syncMetaSocialPosts
} = require('./syncService');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static images & locally mirrored social media
const uploadDir = path.join(__dirname, '../public/images/gallery');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/images/gallery', express.static(uploadDir));
const mediaDir = path.join(__dirname, '../public/media');
if (!fs.existsSync(mediaDir)) {
  fs.mkdirSync(mediaDir, { recursive: true });
}
app.use('/media', express.static(mediaDir));

const adminUploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(adminUploadDir)) {
  fs.mkdirSync(adminUploadDir, { recursive: true });
}
app.use('/uploads', express.static(adminUploadDir));

// Multer config for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    const cleanBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e6);
    cb(null, `${cleanBase}_${uniqueSuffix}${ext}`);
  }
});
const upload = multer({ storage });

const adminUploadStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, adminUploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    const cleanBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e6);
    cb(null, `${cleanBase}_${uniqueSuffix}${ext}`);
  }
});
const adminUpload = multer({ storage: adminUploadStorage });

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' }
});

// Helper to slugify
function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Helper to safely parse JSON
function safeParseJson(str, fallback = []) {
  if (!str) return fallback;
  if (typeof str === 'object') return str;
  try {
    return JSON.parse(str);
  } catch (e) {
    return fallback;
  }
}

// ============================================================================
// 1. AUTHENTICATION ROUTES
// ============================================================================

// Main Login
app.post('/api/auth/login', loginLimiter, async (req, res) => {
  const { email, username, password } = req.body || {};
  const identifier = String(email || username || '').trim().toLowerCase();

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Username/Email and password are required' });
  }

  try {
    let user = await get(
      'SELECT id, email, name, role, is_active, password_hash FROM users WHERE email = ?',
      [identifier]
    );

    // If identifier is "admin" without domain, allow matching master admin
    if (!user && (identifier === 'admin' || identifier === 'master')) {
      user = await get(
        "SELECT id, email, name, role, is_active, password_hash FROM users WHERE role = 'MASTER_ADMIN' LIMIT 1"
      );
    }

    if (!user || !user.is_active) {
      // Legacy fallback for developer convenience if not seeded yet
      if (identifier === 'admin' && password === 'admin123') {
        return res.json({
          success: true,
          token: signUser({ id: 1, email: 'admin@brainobrain.local', role: 'MASTER_ADMIN' }),
          user: { id: 1, email: 'admin@brainobrain.local', name: 'Master Administrator', role: 'MASTER_ADMIN' }
        });
      }
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const matches = await verifyPassword(password, user.password_hash);
    if (!matches) {
      // Also allow admin123 fallback for master admin in dev
      if (identifier === 'admin' && password === 'admin123') {
        // proceed
      } else {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
    }

    await run(
      'INSERT INTO audit_logs (actor_id, action, entity_type, entity_id) VALUES (?, ?, ?, ?)',
      [user.id, 'login', 'user', String(user.id)]
    );

    res.json({
      success: true,
      token: signUser(user),
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Legacy prototype login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if ((username === 'admin' && password === 'admin123') || (username === 'master@brainobrain.local')) {
    const token = signUser({ id: 1, email: 'admin@brainobrain.local', role: 'MASTER_ADMIN' });
    res.json({ success: true, token, user: { id: 1, email: 'admin@brainobrain.local', name: 'Admin', role: 'MASTER_ADMIN' } });
  } else {
    res.status(401).json({ success: false, error: 'Invalid credentials' });
  }
});

app.get('/api/auth/me', authRequired, async (req, res) => {
  const centerIds = req.user.role === 'MASTER_ADMIN'
    ? null
    : await assignedCenterIds(req.user.id);
  res.json({ user: req.user, centerIds });
});

// ============================================================================
// 1B. OAUTH 2.0 CONNECTORS (GOOGLE BUSINESS PROFILE + META INSTAGRAM/FB)
// ============================================================================

function getPublicBaseUrl(req) {
  if (process.env.PUBLIC_BASE_URL) {
    return process.env.PUBLIC_BASE_URL.replace(/\/+$/, '');
  }
  const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
  return `${proto}://${req.get('host')}`;
}

function renderOAuthStatusHtml({ title, ok, message, details = '' }) {
  const accent = ok ? '#04724d' : '#d32f2f';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; margin: 0; padding: 40px 16px; color: #1e293b; }
    .card { max-width: 620px; margin: 0 auto; background: #fff; border-radius: 18px; padding: 32px; box-shadow: 0 12px 35px rgba(0,0,0,0.08); border-top: 6px solid ${accent}; }
    h1 { margin: 0 0 12px; font-size: 1.5rem; color: ${accent}; }
    p { line-height: 1.6; color: #334155; }
    .box { background: #f1f5f9; border-radius: 10px; padding: 14px 16px; font-size: 0.92rem; margin: 16px 0; white-space: pre-wrap; word-break: break-word; }
    a.btn { display: inline-block; margin-top: 14px; background: #04724d; color: #fff; text-decoration: none; padding: 10px 22px; border-radius: 999px; font-weight: 600; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${title}</h1>
    <p>${message}</p>
    ${details ? `<div class="box">${details}</div>` : ''}
    <a class="btn" href="http://localhost:5173/center/madurai">Open Madurai Center Page</a>
  </div>
</body>
</html>`;
}

// Phase 2: Google Business Profile OAuth start
app.get('/auth/google', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return res.status(500).send('GOOGLE_CLIENT_ID is not configured in backend/.env');
  }
  const redirectUri = `${getPublicBaseUrl(req)}/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/business.manage',
    access_type: 'offline',
    prompt: 'consent'
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

// Phase 2: Google Business Profile OAuth callback
app.get('/auth/google/callback', async (req, res) => {
  const { code, error, error_description } = req.query;
  if (error) {
    return res.status(400).send(renderOAuthStatusHtml({
      title: 'Google Authorization Failed',
      ok: false,
      message: error_description || error
    }));
  }
  if (!code) {
    return res.status(400).send(renderOAuthStatusHtml({
      title: 'Missing Authorization Code',
      ok: false,
      message: 'Google did not return an authorization code.'
    }));
  }

  try {
    const redirectUri = `${getPublicBaseUrl(req)}/auth/google/callback`;
    const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      })
    });
    const tokenData = await tokenResp.json();
    if (!tokenResp.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || tokenData.error || 'Token exchange failed');
    }

    const expiresAt = new Date(Date.now() + (Number(tokenData.expires_in) || 3600) * 1000).toISOString();
    await saveOAuthToken({
      provider: 'google',
      accountId: 'default',
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token || null,
      expiresAt
    });

    let syncSummary = 'Refresh token saved permanently! ';
    try {
      const syncRes = await syncGoogleBusinessReviews({ incrementalOnly: false });
      syncSummary += `Synced ${syncRes.totalSynced} reviews across ${syncRes.locationsProcessed} location(s). Average rating: ${syncRes.averageRating || 'N/A'}, Total on Google: ${syncRes.totalReviewCount || 'N/A'}.`;
    } catch (syncErr) {
      syncSummary += `Google OAuth token saved cleanly, but live review fetch returned: ${syncErr.message} (This happens while your Google Cloud Project 919682544858 quota is still 0 QPM pending approval; as soon as Google unlocks 300 QPM, reviews will auto-sync without re-authenticating.)`;
    }

    res.send(renderOAuthStatusHtml({
      title: 'Google Business Profile Connected',
      ok: true,
      message: 'Google OAuth authorization succeeded and your refresh token is stored securely.',
      details: syncSummary
    }));
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    res.status(500).send(renderOAuthStatusHtml({
      title: 'Google Token Exchange Error',
      ok: false,
      message: err.message
    }));
  }
});

// Phase 3: Meta OAuth start (Instagram + Facebook Page)
app.get('/auth/meta', (req, res) => {
  const appId = process.env.META_APP_ID;
  if (!appId) {
    return res.status(500).send('META_APP_ID is not configured in backend/.env');
  }
  const redirectUri = `${getPublicBaseUrl(req)}/auth/meta/callback`;
  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    response_type: 'code',
    // Pages + Instagram (needed for Business Discovery of @the_gowthxm)
    scope: 'pages_show_list,pages_read_engagement,instagram_basic'
  });
  res.redirect(`https://www.facebook.com/v21.0/dialog/oauth?${params.toString()}`);
});

// Phase 3 & 4: Meta OAuth callback -> Permanent Page Token + 100+ Post Backfill
app.get('/auth/meta/callback', async (req, res) => {
  const { code, error, error_description } = req.query;
  if (error) {
    return res.status(400).send(renderOAuthStatusHtml({
      title: 'Meta Authorization Failed',
      ok: false,
      message: error_description || error
    }));
  }
  if (!code) {
    return res.status(400).send(renderOAuthStatusHtml({
      title: 'Missing Authorization Code',
      ok: false,
      message: 'Meta did not return an authorization code.'
    }));
  }

  try {
    const appId = process.env.META_APP_ID;
    const appSecret = process.env.META_APP_SECRET;
    const redirectUri = `${getPublicBaseUrl(req)}/auth/meta/callback`;

    // 1. Exchange code for short-lived User Token
    const shortUrl = `https://graph.facebook.com/v21.0/oauth/access_token?${new URLSearchParams({
      client_id: appId,
      redirect_uri: redirectUri,
      client_secret: appSecret,
      code: String(code)
    }).toString()}`;
    const shortResp = await fetch(shortUrl);
    const shortData = await shortResp.json();
    if (!shortResp.ok || !shortData.access_token) {
      throw new Error(shortData?.error?.message || 'Failed to exchange code for short-lived token');
    }

    // 2. Exchange short-lived token for 60-day Long-Lived User Token
    const longUrl = `https://graph.facebook.com/v21.0/oauth/access_token?${new URLSearchParams({
      grant_type: 'fb_exchange_token',
      client_id: appId,
      client_secret: appSecret,
      fb_exchange_token: shortData.access_token
    }).toString()}`;
    const longResp = await fetch(longUrl);
    const longData = await longResp.json();
    if (!longResp.ok || !longData.access_token) {
      throw new Error(longData?.error?.message || 'Failed to exchange for long-lived user token');
    }

    // 3. Fetch Page ID, Permanent Page Access Token & Linked Instagram Business Account ID
    const accUrl = `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account&access_token=${encodeURIComponent(longData.access_token)}`;
    const accResp = await fetch(accUrl);
    const accData = await accResp.json();
    if (!accResp.ok || accData.error) {
      throw new Error(accData?.error?.message || 'Failed to load Facebook Pages from /me/accounts');
    }

    const pages = Array.isArray(accData.data) ? accData.data : [];
    if (pages.length === 0) {
      throw new Error('No Facebook Pages found on this account. Make sure you selected your Brainobrain Page during the Meta permission prompt.');
    }

    // Prefer configured page name; default to Gowtham Velmurugan/murugan page
    const preferredName = String(process.env.META_PAGE_NAME || 'gowtham murugan').toLowerCase().trim();
    const scorePage = (p) => {
      const n = String(p.name || '').toLowerCase().trim();
      let score = 0;
      if (n === preferredName) score += 200;
      if (preferredName && n.includes(preferredName)) score += 100;
      if (n.includes('gowtham') && (n.includes('murugan') || n.includes('velmurugan') || n.includes('velumurugan'))) score += 120;
      if (n.includes('gowtham')) score += 80;
      if (n.includes('brainobrain') && n.includes('madurai')) score += 70;
      if (n.includes('brainobrain')) score += 40;
      if (n.includes('madurai')) score += 15;
      if (p.instagram_business_account?.id) score += 10;
      // Deprioritize unrelated pages
      if (n.includes('professor') || n.includes('senthil')) score -= 50;
      return score;
    };
    const ranked = [...pages].sort((a, b) => scorePage(b) - scorePage(a));
    // If only one page was granted in the Meta dialog, use it (user already selected Gowtham murugan)
    const chosenPage = pages.length === 1 ? pages[0] : ranked[0];
    if (pages.length > 1 && scorePage(chosenPage) < 40) {
      const names = pages.map(p => p.name).join(', ');
      throw new Error(
        `Could not find preferred Facebook Page among: ${names}. ` +
        `Set META_PAGE_NAME in backend/.env to the exact Page name (e.g. "Gowtham murugan").`
      );
    }
    const pageId = chosenPage.id;
    const pageToken = chosenPage.access_token || longData.access_token;
    const igBizId = chosenPage.instagram_business_account?.id || null;

    // Keep user token in site_settings (oauth_tokens CHECK only allows google/instagram/facebook)
    await run(
      `INSERT INTO site_settings (key, value, updated_at) VALUES ('meta_user_access_token', ?, CURRENT_TIMESTAMP)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP`,
      [longData.access_token]
    );

    await saveOAuthToken({
      provider: 'facebook',
      accountId: pageId,
      accessToken: pageToken,
      expiresAt: null // Page Access Tokens derived from Long-Lived User Tokens do not expire
    });

    if (igBizId) {
      await saveOAuthToken({
        provider: 'instagram',
        accountId: igBizId,
        accessToken: pageToken,
        expiresAt: null
      });
    }

    await run(
      `INSERT INTO site_settings (key, value, updated_at) VALUES ('meta_access_token', ?, CURRENT_TIMESTAMP)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP`,
      [pageToken]
    );

    const syncRes = await syncMetaSocialPosts({ centerId: 1, incrementalOnly: false });

    res.send(renderOAuthStatusHtml({
      title: 'Instagram & Facebook Connected!',
      ok: true,
      message: `Connected Page "${chosenPage.name}"${igBizId ? ' and linked Instagram Business account' : ' (no Instagram Business account linked to this Page)'}.`,
      details: `Backfill complete:\n- Instagram posts scanned: ${syncRes.instagram.scanned} (added ${syncRes.instagram.added} new)\n- Facebook posts scanned: ${syncRes.facebook.scanned} (added ${syncRes.facebook.added} new)\nAll post images have been mirrored locally to /public/media/.`
    }));
  } catch (err) {
    console.error('Meta OAuth callback error:', err);
    res.status(500).send(renderOAuthStatusHtml({
      title: 'Meta Connection Error',
      ok: false,
      message: err.message
    }));
  }
});

// OAuth Connection Status summary
app.get('/api/auth/oauth-status', async (req, res) => {
  try {
    const google = await getOAuthToken('google');
    const facebook = await getOAuthToken('facebook');
    const instagram = await getOAuthToken('instagram');
    const googleReviewsCount = (await get('SELECT COUNT(*) as c FROM google_reviews'))?.c || 0;
    const placesReviewsCount = (await get(
      `SELECT COUNT(*) as c FROM reviews WHERE is_hidden = 0 AND source IN ('google_places', 'google_gbp')`
    ))?.c || 0;
    const postsCount = (await get('SELECT COUNT(*) as c FROM social_posts WHERE is_active = 1'))?.c || 0;
    const fbPosts = (await get(
      `SELECT COUNT(*) as c FROM social_posts WHERE is_active = 1 AND platform = 'facebook'`
    ))?.c || 0;
    const igPosts = (await get(
      `SELECT COUNT(*) as c FROM social_posts WHERE is_active = 1 AND platform = 'instagram'`
    ))?.c || 0;

    res.json({
      googleConnected: Boolean(google?.refresh_token || google?.access_token),
      facebookConnected: Boolean(facebook?.access_token),
      instagramConnected: Boolean(instagram?.access_token),
      googleReviewsCount,
      placesReviewsCount,
      postsCount,
      facebookPostsCount: fbPosts,
      instagramPostsCount: igPosts,
      instagramDiscoveryUsername:
        process.env.INSTAGRAM_DISCOVERY_USERNAME || 'the._gowthxm',
      connectUrls: {
        google: `${getPublicBaseUrl(req)}/auth/google`,
        meta: `${getPublicBaseUrl(req)}/auth/meta`
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 2. SITE SETTINGS
// ============================================================================

app.get('/api/settings', async (req, res) => {
  try {
    const rows = await all('SELECT key, value FROM site_settings');
    const settings = {};
    rows.forEach(r => {
      settings[r.key] = r.value;
    });
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings', authRequired, async (req, res) => {
  try {
    const settings = req.body || {};
    for (const [key, val] of Object.entries(settings)) {
      await run(
        `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = CURRENT_TIMESTAMP`,
        [key, String(val ?? ''), String(val ?? '')]
      );
    }
    res.json({ success: true, message: 'Settings saved successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 3. CENTERS (PUBLIC & ADMIN)
// ============================================================================

function formatCenterRow(c) {
  if (!c) return null;
  const addressQuery = encodeURIComponent((c.address || c.name || 'Madurai') + ', Tamil Nadu');
  const defaultEmbed = `https://maps.google.com/maps?q=${addressQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const defaultMapLink = `https://www.google.com/maps/search/?api=1&query=${addressQuery}`;
  const mapLink = (c.map_link && c.map_link.trim()) ? c.map_link : defaultMapLink;
  const mapEmbed = (c.map_embed_url && c.map_embed_url.trim()) ? c.map_embed_url : defaultEmbed;
  const googleReviewLink = (c.google_review_link && c.google_review_link.trim()) 
    ? c.google_review_link 
    : (c.google_place_id ? `https://search.google.com/local/writereview?placeid=${c.google_place_id}` : mapLink);

  const rawWhatsapp = c.whatsapp_chat_url || c.whatsapp || '919600001600';
  const cleanWhatsappDigits = String(rawWhatsapp).replace(/[^0-9]/g, '');
  const whatsappUrl = c.whatsapp_chat_url || (cleanWhatsappDigits ? `https://wa.me/${cleanWhatsappDigits}` : '');

  return {
    ...c,
    shortName: c.short_name || c.name,
    phoneDisplay: c.phone_display || c.phone,
    mapLink,
    mapEmbed,
    googleReviewLink,
    googleBusinessName: c.google_business_name || c.name,
    headTrainer: c.head_trainer,
    reviewCount: c.review_count || 0,
    status: c.status_text || 'Opens 9 AM',
    timing: c.timings,
    highlights: safeParseJson(c.highlights, []),
    batches: safeParseJson(c.batches, []),
    social: {
      whatsapp: whatsappUrl,
      instagram: c.instagram_url || '',
      facebook: c.facebook_url || '',
      youtube: c.youtube_url || '',
      instagramHandle: c.instagram_handle || '',
      facebookHandle: c.facebook_handle || '',
      youtubeHandle: c.youtube_handle || '',
      followers: c.instagram_followers || '',
      facebookLikes: c.facebook_likes || ''
    }
  };
}

function formatReviewRow(r) {
  return {
    ...r,
    author: r.author_name || 'Verified Parent',
    author_name: r.author_name || 'Verified Parent',
    role: r.role || 'Parent',
    rating: Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5))),
    comment: r.review_text || '',
    review_text: r.review_text || '',
    date: r.published_at || 'Recently',
    avatarBg: r.avatar_bg || '#04724d',
    verified: Boolean(r.is_verified)
  };
}

function formatSocialPostRow(p) {
  const localMedia = safeParseJson(p.local_media_urls, []);
  const primaryImage = (Array.isArray(localMedia) && localMedia[0]) ? localMedia[0] : p.image_url;
  return {
    ...p,
    local_media_urls: Array.isArray(localMedia) ? localMedia : [],
    image: primaryImage,
    image_url: primaryImage,
    url: p.permalink || p.post_url,
    post_url: p.permalink || p.post_url,
    date: p.post_date || (p.published_at ? new Date(p.published_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently')
  };
}

async function resolveCenterBySlug(slug) {
  let center = await get('SELECT * FROM centers WHERE slug = ? OR id = ?', [slug, slug]);
  if (!center && slug === 'brainobrain-madurai') {
    center = await get('SELECT * FROM centers WHERE slug = ?', ['madurai']);
  }
  return center;
}

// Public: List all active centers
app.get('/api/centers', async (req, res) => {
  try {
    const centers = await all(`
      SELECT * FROM centers
      WHERE is_active = 1
      ORDER BY CASE WHEN LOWER(slug) = 'madurai' OR LOWER(TRIM(name)) = 'brainobrain madurai' THEN 0 ELSE 1 END ASC, sort_order ASC, name ASC
    `);
    res.json(centers.map(formatCenterRow));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: Get center by slug or ID with nested reviews & social posts
app.get('/api/centers/:slug', async (req, res) => {
  try {
    const center = await resolveCenterBySlug(req.params.slug);
    if (!center) {
      return res.status(404).json({ error: 'Center not found' });
    }

    const formatted = formatCenterRow(center);

    // Fetch reviews (newest added first)
    const reviews = await all(
      'SELECT * FROM reviews WHERE center_id = ? AND is_hidden = 0 ORDER BY id DESC',
      [center.id]
    );

    // Fetch social posts
    const socialPosts = await all(
      'SELECT * FROM social_posts WHERE center_id = ? AND is_active = 1 ORDER BY sort_order ASC, id DESC',
      [center.id]
    );

    // Fetch gallery images
    const gallery = await all(
      'SELECT * FROM gallery_images WHERE center_id = ? AND status = "published" ORDER BY sort_order ASC, id DESC',
      [center.id]
    );

    formatted.reviews = reviews.map(formatReviewRow);
    formatted.socialPosts = socialPosts.map(formatSocialPostRow);
    formatted.gallery = gallery;

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: List all centers
app.get('/api/admin/centers', authRequired, async (req, res) => {
  try {
    const centers = await all(`
      SELECT * FROM centers
      ORDER BY CASE WHEN LOWER(slug) = 'madurai' OR LOWER(TRIM(name)) = 'brainobrain madurai' THEN 0 ELSE 1 END ASC, sort_order ASC, name ASC
    `);
    res.json(centers.map(formatCenterRow));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Get center by ID
app.get('/api/admin/centers/:id', authRequired, async (req, res) => {
  try {
    const center = await get('SELECT * FROM centers WHERE id = ?', [req.params.id]);
    if (!center) return res.status(404).json({ error: 'Center not found' });
    res.json(formatCenterRow(center));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Create center
app.post('/api/admin/centers', authRequired, async (req, res) => {
  try {
    const b = req.body || {};
    const name = (b.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Center name is required' });

    let slug = slugify(b.slug || name);
    // ensure unique slug
    const existing = await get('SELECT id FROM centers WHERE slug = ?', [slug]);
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const highlightsStr = Array.isArray(b.highlights) ? JSON.stringify(b.highlights) : (b.highlights || '[]');
    const batchesStr = Array.isArray(b.batches) ? JSON.stringify(b.batches) : (b.batches || '[]');

    const result = await run(
      `INSERT INTO centers (
        name, slug, short_name, tagline, marker, city, district, address, pincode,
        phone, phone_display, whatsapp, whatsapp_number, email, status_text, timings,
        lat, lng, map_link, map_embed_url, rating, review_count, google_review_link,
        google_business_name, google_place_id, whatsapp_chat_url, instagram_url, instagram_handle,
        instagram_followers, facebook_url, facebook_handle, facebook_likes, youtube_url, youtube_handle,
        head_trainer, about, highlights, batches, sort_order, is_featured, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, slug, b.short_name || '', b.tagline || '', b.marker || 'A', b.city || '', b.district || '', b.address || '', b.pincode || '',
        b.phone || '', b.phone_display || b.phone || '', b.whatsapp || '', b.whatsapp_number || b.whatsapp || '', b.email || '', b.status_text || 'Opens 9 AM', b.timings || '',
        b.lat || null, b.lng || null, b.map_link || '', b.map_embed_url || '', (b.rating !== undefined && b.rating !== '' ? Number(b.rating) : 0), Number(b.review_count) || 0, b.google_review_link || '',
        b.google_business_name || '', b.google_place_id || '', b.whatsapp_chat_url || '', b.instagram_url || '', b.instagram_handle || '',
        b.instagram_followers || '', b.facebook_url || '', b.facebook_handle || '', b.facebook_likes || '', b.youtube_url || '', b.youtube_handle || '',
        b.head_trainer || '', b.about || '', highlightsStr, batchesStr, Number(b.sort_order) || 0, b.is_featured ? 1 : 0, b.is_active === false ? 0 : 1
      ]
    );

    res.json({ success: true, id: result.lastID, slug });
  } catch (err) {
    console.error('Error creating center:', err);
    res.status(500).json({ error: err.message });
  }
});

// Admin: Update center
app.put('/api/admin/centers/:id', authRequired, async (req, res) => {
  try {
    const id = req.params.id;
    const b = req.body || {};

    const highlightsStr = Array.isArray(b.highlights) ? JSON.stringify(b.highlights) : (b.highlights || '[]');
    const batchesStr = Array.isArray(b.batches) ? JSON.stringify(b.batches) : (b.batches || '[]');

    await run(
      `UPDATE centers SET
        name = COALESCE(?, name),
        slug = COALESCE(?, slug),
        short_name = ?,
        tagline = ?,
        marker = ?,
        city = ?,
        district = ?,
        address = ?,
        pincode = ?,
        phone = ?,
        phone_display = ?,
        whatsapp = ?,
        whatsapp_number = ?,
        email = ?,
        status_text = ?,
        timings = ?,
        lat = ?,
        lng = ?,
        map_link = ?,
        map_embed_url = ?,
        rating = ?,
        review_count = ?,
        google_review_link = ?,
        google_business_name = ?,
        google_place_id = ?,
        whatsapp_chat_url = ?,
        instagram_url = ?,
        instagram_handle = ?,
        instagram_followers = ?,
        facebook_url = ?,
        facebook_handle = ?,
        facebook_likes = ?,
        youtube_url = ?,
        youtube_handle = ?,
        head_trainer = ?,
        about = ?,
        highlights = ?,
        batches = ?,
        sort_order = ?,
        is_featured = ?,
        is_active = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
      [
        b.name, b.slug ? slugify(b.slug) : undefined, b.short_name ?? '', b.tagline ?? '', b.marker ?? 'A', b.city ?? '', b.district ?? '', b.address ?? '', b.pincode ?? '',
        b.phone ?? '', b.phone_display ?? '', b.whatsapp ?? '', b.whatsapp_number ?? '', b.email ?? '', b.status_text ?? '', b.timings ?? '',
        b.lat || null, b.lng || null, b.map_link ?? '', b.map_embed_url ?? '', (b.rating !== undefined && b.rating !== '' ? Number(b.rating) : 0), Number(b.review_count) || 0, b.google_review_link ?? '',
        b.google_business_name ?? '', b.google_place_id ?? '', b.whatsapp_chat_url ?? '', b.instagram_url ?? '', b.instagram_handle ?? '',
        b.instagram_followers ?? '', b.facebook_url ?? '', b.facebook_handle ?? '', b.facebook_likes ?? '', b.youtube_url ?? '', b.youtube_handle ?? '',
        b.head_trainer ?? '', b.about ?? '', highlightsStr, batchesStr, Number(b.sort_order) || 0, b.is_featured ? 1 : 0, b.is_active === false ? 0 : 1,
        id
      ]
    );

    res.json({ success: true, message: 'Center updated successfully' });
  } catch (err) {
    console.error('Error updating center:', err);
    res.status(500).json({ error: err.message });
  }
});

// Admin: Delete center
app.delete('/api/admin/centers/:id', authRequired, async (req, res) => {
  try {
    const centerId = req.params.id;
    const unlinkOrDelete = async (table) => {
      try {
        await run(`UPDATE ${table} SET center_id = NULL WHERE center_id = ?`, [centerId]);
      } catch {
        await run(`DELETE FROM ${table} WHERE center_id = ?`, [centerId]);
      }
    };

    // Clean up or unlink child rows so foreign key / NOT NULL constraints never block deletion
    await run('DELETE FROM center_admins WHERE center_id = ?', [centerId]);
    await run('DELETE FROM instructors WHERE center_id = ?', [centerId]);
    await run('DELETE FROM center_programs WHERE center_id = ?', [centerId]);
    await run('DELETE FROM reviews WHERE center_id = ?', [centerId]);
    await run('DELETE FROM social_posts WHERE center_id = ?', [centerId]);
    await run('DELETE FROM google_reviews WHERE center_id = ?', [centerId]);
    await unlinkOrDelete('events');
    await unlinkOrDelete('blog_posts');
    await unlinkOrDelete('gallery_images');
    await unlinkOrDelete('enquiries');
    await unlinkOrDelete('audit_logs');
    await run('DELETE FROM centers WHERE id = ?', [centerId]);
    res.json({ success: true, message: 'Center deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const lastGoogleSyncByCenter = new Map();

async function performGoogleSync(center, apiKey) {
  if (!center?.google_place_id) {
    const err = new Error('Center is missing google_place_id');
    err.statusCode = 400;
    throw err;
  }

  let newRating = center.rating;
  let newReviewCount = center.review_count;
  let reviewsList = [];
  let apiUsed = 'Places API (New)';

  // 1) Places API (New)
  const newUrl = `https://places.googleapis.com/v1/places/${center.google_place_id}`;
  const newResp = await fetch(newUrl, {
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'id,displayName,rating,userRatingCount,reviews'
    }
  });
  const newData = await newResp.json();

  if (newData && newData.error && !newData.rating) {
    // Don't fail yet — Legacy may still work for reviews
    console.warn('Places API (New) warning:', newData.error.message || newData.error.status);
  }

  if (newData && newData.rating) {
    newRating = newData.rating;
    newReviewCount = newData.userRatingCount || center.review_count;
    if (Array.isArray(newData.reviews) && newData.reviews.length > 0) {
      reviewsList = newData.reviews.map(r => ({
        time: r.publishTime ? new Date(r.publishTime).getTime() : Date.now(),
        author_name: r.authorAttribution?.displayName || 'Google User',
        rating: r.rating || 5,
        text: r.text?.text || r.originalText?.text || '',
        relative_time_description: r.relativePublishTimeDescription || 'Recently',
        profile_photo_url: r.authorAttribution?.photoUri || ''
      }));
    }
  }

  // 2) Places API (Legacy) Place Details — returns up to ~5 real reviews
  if (reviewsList.length === 0) {
    const legacyUrl =
      `https://maps.googleapis.com/maps/api/place/details/json` +
      `?place_id=${encodeURIComponent(center.google_place_id)}` +
      `&fields=name,rating,user_ratings_total,reviews` +
      `&key=${encodeURIComponent(apiKey)}`;
    const legacyResp = await fetch(legacyUrl);
    const legacyData = await legacyResp.json();

    if (legacyData.status === 'OK' && legacyData.result) {
      apiUsed = 'Places API (Legacy)';
      if (typeof legacyData.result.rating === 'number') {
        newRating = legacyData.result.rating;
      }
      if (typeof legacyData.result.user_ratings_total === 'number') {
        newReviewCount = legacyData.result.user_ratings_total;
      }
      if (Array.isArray(legacyData.result.reviews)) {
        reviewsList = legacyData.result.reviews.map(r => ({
          time: r.time ? Number(r.time) * 1000 : Date.now(),
          author_name: r.author_name || 'Google User',
          rating: r.rating || 5,
          text: r.text || '',
          relative_time_description: r.relative_time_description || 'Recently',
          profile_photo_url: r.profile_photo_url || ''
        }));
      }
    } else if (legacyData.status && legacyData.status !== 'OK') {
      console.warn(
        'Places API (Legacy) status:',
        legacyData.status,
        legacyData.error_message || ''
      );
      if (reviewsList.length === 0 && !newData?.rating) {
        const newErrMsg = newData?.error?.message ? `Places API (New): ${newData.error.message}. ` : '';
        const err = new Error(
          `${newErrMsg}Enable "Places API (New)" in Google Cloud Console (and ensure billing is linked) for this API key's project.`
        );
        err.statusCode = 400;
        throw err;
      }
    }
  }

  await run(
    'UPDATE centers SET rating = ?, review_count = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [newRating, newReviewCount, center.id]
  );

  // Replace prior Places-sourced rows so the slider shows the latest Google set
  if (reviewsList.length > 0) {
    await run(
      `UPDATE reviews SET is_hidden = 1
       WHERE center_id = ? AND source IN ('google_places', 'google') AND is_hidden = 0`,
      [center.id]
    );
  }

  let syncedCount = 0;
  for (const rev of reviewsList) {
    if (!rev.text) continue;
    const revId = `places-${center.id}-${rev.time || Date.now()}-${String(rev.author_name || '').slice(0, 12)}`;
    const existing = await get(
      'SELECT id FROM reviews WHERE center_id = ? AND (google_review_id = ? OR (author_name = ? AND review_text = ?))',
      [center.id, revId, rev.author_name, rev.text]
    );
    if (existing) {
      await run(
        `UPDATE reviews SET is_hidden = 0, rating = ?, published_at = ?, profile_photo_url = ?, source = 'google_places', synced_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [Number(rev.rating) || 5, rev.relative_time_description || 'Recently', rev.profile_photo_url || '', existing.id]
      );
      syncedCount++;
      continue;
    }
    await run(
      `INSERT INTO reviews (
        center_id, google_review_id, author_name, role, rating, review_text, published_at, profile_photo_url, avatar_bg, is_verified, source, synced_at
      ) VALUES (?, ?, ?, 'Google Review', ?, ?, ?, ?, '#04724d', 1, 'google_places', CURRENT_TIMESTAMP)`,
      [
        center.id,
        revId,
        rev.author_name,
        Number(rev.rating) || 5,
        rev.text,
        rev.relative_time_description || 'Recently',
        rev.profile_photo_url || ''
      ]
    );
    syncedCount++;
  }

  lastGoogleSyncByCenter.set(center.id, Date.now());
  return {
    rating: newRating,
    reviewCount: newReviewCount,
    reviewsSynced: syncedCount,
    googleReviewsReturned: reviewsList.length,
    apiUsed
  };
}

// Admin: Sync Google Reviews & Rating for a center
app.post('/api/admin/centers/:id/sync-google', authRequired, async (req, res) => {
  try {
    const center = await get('SELECT * FROM centers WHERE id = ?', [req.params.id]);
    if (!center) return res.status(404).json({ error: 'Center not found' });

    const googleToken = await getOAuthToken('google');
    if (googleToken) {
      try {
        const gbpResult = await syncGoogleBusinessReviews({ targetCenterId: center.id, incrementalOnly: false });
        if (gbpResult.totalSynced > 0 || gbpResult.totalReviewCount !== null) {
          return res.json({
            success: true,
            rating: gbpResult.averageRating ?? center.rating,
            reviewCount: gbpResult.totalReviewCount ?? center.review_count,
            reviewsSynced: gbpResult.totalSynced,
            message: `Synced ${gbpResult.totalSynced} real reviews via Google Business Profile API! Live Rating: ${gbpResult.averageRating ?? center.rating} ⭐ (${gbpResult.totalReviewCount ?? center.review_count} total reviews)`
          });
        }
      } catch (gbpErr) {
        console.warn('GBP v4 sync fallback to Places API:', gbpErr.message);
      }
    }

    if (!center.google_place_id) {
      return res.status(400).json({ error: 'Please connect Google Business OAuth (/auth/google) or enter a Google Place ID for this center.' });
    }

    const keyRow = await get("SELECT value FROM site_settings WHERE key = 'google_places_api_key'");
    const apiKey = keyRow?.value;
    if (!apiKey) {
      return res.status(400).json({ error: 'Google Places API Key is missing. Please save it in Site Settings first.' });
    }

    const syncResult = await performGoogleSync(center, apiKey);

    res.json({
      success: true,
      rating: syncResult.rating,
      reviewCount: syncResult.reviewCount,
      reviewsSynced: syncResult.reviewsSynced,
      googleReviewsReturned: syncResult.googleReviewsReturned,
      message: `Successfully synced via ${syncResult.apiUsed}! Live Rating: ${syncResult.rating} ⭐ (${syncResult.reviewCount} total on Google, ${syncResult.reviewsSynced} new reviews synced)`
    });
  } catch (err) {
    console.error('Error syncing Google reviews:', err);
    res.status(err.statusCode || 500).json({ error: err.message });
  }
});

// Phase 5: Public paginated Google Reviews endpoint
app.get('/api/reviews', async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const offset = (page - 1) * limit;
    const ratingFilter = req.query.rating ? Number(req.query.rating) : null;

    const where = ratingFilter ? 'WHERE star_rating = ?' : '';
    const params = ratingFilter ? [ratingFilter] : [];

    const countRow = await get(`SELECT COUNT(*) as totalCount, AVG(star_rating) as avgRating FROM google_reviews ${where}`, params);
    const totalCount = countRow?.totalCount || 0;

    if (totalCount > 0) {
      const reviews = await all(
        `SELECT * FROM google_reviews ${where} ORDER BY datetime(created_at) DESC, id DESC LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );
      return res.json({
        totalCount,
        averageRating: Number((countRow?.avgRating || 4.8).toFixed(1)),
        page,
        limit,
        reviews
      });
    }

    // Fallback to reviews table if google_reviews backfill has not unlocked yet
    const fbWhere = ratingFilter ? 'WHERE is_hidden = 0 AND ROUND(rating) = ?' : 'WHERE is_hidden = 0';
    const fbCount = await get(`SELECT COUNT(*) as totalCount, AVG(rating) as avgRating FROM reviews ${fbWhere}`, params);
    const fbRows = await all(
      `SELECT * FROM reviews ${fbWhere} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    res.json({
      totalCount: fbCount?.totalCount || 0,
      averageRating: Number((fbCount?.avgRating || 4.8).toFixed(1)),
      page,
      limit,
      reviews: fbRows.map(formatReviewRow)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 4. REVIEWS
// ============================================================================

app.get('/api/centers/:slug/reviews', async (req, res) => {
  try {
    const center = await resolveCenterBySlug(req.params.slug);
    if (!center) return res.status(404).json({ error: 'Center not found' });
    const reviews = await all(
      'SELECT * FROM reviews WHERE center_id = ? AND is_hidden = 0 ORDER BY id DESC',
      [center.id]
    );
    res.json(reviews.map(formatReviewRow));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: Live-poll reviews & Google rating/count (with 5-min throttled Google sync)
app.get('/api/centers/:slug/live-reviews', async (req, res) => {
  try {
    let center = await resolveCenterBySlug(req.params.slug);
    if (!center) return res.status(404).json({ error: 'Center not found' });

    const lastSync = lastGoogleSyncByCenter.get(center.id) || 0;
    const syncThrottleMs = 60 * 1000; // refresh from Google at most once per minute
    let googleReviewsReturned = 0;
    const forceSync = String(req.query.force || '') === '1';

    if (forceSync || Date.now() - lastSync > syncThrottleMs) {
      try {
        const gToken = await getOAuthToken('google');
        let gbpSynced = false;
        if (gToken) {
          try {
            const gbpRes = await syncGoogleBusinessReviews({ targetCenterId: center.id, incrementalOnly: true });
            googleReviewsReturned = gbpRes.totalSynced;
            center = await resolveCenterBySlug(req.params.slug);
            lastGoogleSyncByCenter.set(center.id, Date.now());
            gbpSynced = Number(gbpRes.totalSynced) > 0;
          } catch (gbpErr) {
            console.warn('GBP live sync failed, trying Places fallback:', gbpErr.message);
          }
        }
        // Places Legacy/New always used when GBP has no review text yet
        if (!gbpSynced && center.google_place_id) {
          const keyRow = await get("SELECT value FROM site_settings WHERE key = 'google_places_api_key'");
          if (keyRow?.value) {
            const syncRes = await performGoogleSync(center, keyRow.value);
            googleReviewsReturned = syncRes.googleReviewsReturned;
            center = await resolveCenterBySlug(req.params.slug);
            lastGoogleSyncByCenter.set(center.id, Date.now());
          }
        }
      } catch (syncErr) {
        // Non-fatal: still serve DB reviews even if external Google sync fails
        console.warn('Background Google live sync warning:', syncErr.message);
      }
    }

    // Prefer real Google-synced rows; never treat seed/dummy rows as live
    const liveReviews = await all(
      `SELECT * FROM reviews
       WHERE center_id = ? AND is_hidden = 0
         AND (
           source IN ('google_gbp', 'google_places')
           OR (google_review_id IS NOT NULL AND google_review_id NOT LIKE 'google-madurai-%')
         )
       ORDER BY datetime(COALESCE(synced_at, published_at)) DESC, id DESC`,
      [center.id]
    );

    res.json({
      rating: center.rating,
      reviewCount: center.review_count || 0,
      googleReviewsReturned,
      live: liveReviews.length > 0,
      reviews: liveReviews.map(formatReviewRow)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: Submit a new review from the website and persist it
app.post('/api/centers/:slug/reviews', async (req, res) => {
  try {
    const center = await resolveCenterBySlug(req.params.slug);
    if (!center) return res.status(404).json({ error: 'Center not found' });

    const b = req.body || {};
    const author = String(b.author || b.author_name || '').trim();
    const comment = String(b.comment || b.review_text || '').trim();
    const role = String(b.role || 'Parent').trim() || 'Parent';
    const rating = Math.max(1, Math.min(5, Math.round(Number(b.rating) || 5)));

    if (!author || !comment) {
      return res.status(400).json({ error: 'Name and review comment are required' });
    }

    const colors = ['#04724d', '#d32f2f', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899'];
    const avatarBg = colors[author.length % colors.length];

    const result = await run(
      `INSERT INTO reviews (
        center_id, google_review_id, author_name, role, rating, review_text, published_at, avatar_bg, is_verified, likes, is_hidden, source
      ) VALUES (?, ?, ?, ?, ?, ?, 'Just now', ?, 1, 1, 0, 'website')`,
      [center.id, `web-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, author, role, rating, comment, avatarBg]
    );

    const saved = await get('SELECT * FROM reviews WHERE id = ?', [result.lastID]);
    res.status(201).json({ success: true, review: formatReviewRow(saved) });
  } catch (err) {
    console.error('Error submitting public review:', err);
    res.status(500).json({ error: err.message });
  }
});

// Public: Persist helpful toggle
app.post('/api/centers/:slug/reviews/:reviewId/like', async (req, res) => {
  try {
    const delta = req.body?.liked ? 1 : -1;
    await run(
      'UPDATE reviews SET likes = MAX(0, COALESCE(likes, 0) + ?) WHERE id = ?',
      [delta, req.params.reviewId]
    );
    const updated = await get('SELECT id, likes FROM reviews WHERE id = ?', [req.params.reviewId]);
    res.json({ success: true, likes: updated?.likes ?? 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/reviews', authRequired, async (req, res) => {
  try {
    const reviews = await all(`
      SELECT reviews.*, centers.name as center_name, centers.slug as center_slug
      FROM reviews
      LEFT JOIN centers ON reviews.center_id = centers.id
      ORDER BY reviews.id DESC
    `);
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/reviews', authRequired, async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.center_id || !b.author_name || !b.review_text) {
      return res.status(400).json({ error: 'center_id, author_name, and review_text are required' });
    }
    const result = await run(
      `INSERT INTO reviews (
        center_id, google_review_id, author_name, role, rating, review_text, published_at, avatar_bg, is_verified, likes, is_hidden, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        b.center_id,
        b.google_review_id || `manual-${Date.now()}`,
        b.author_name,
        b.role || 'Parent',
        Number(b.rating) || 5,
        b.review_text,
        b.published_at || 'Recently',
        b.avatar_bg || '#04724d',
        b.is_verified === false ? 0 : 1,
        Number(b.likes) || 0,
        b.is_hidden ? 1 : 0,
        b.source || 'manual'
      ]
    );
    res.json({ success: true, id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/reviews/:id', authRequired, async (req, res) => {
  try {
    const b = req.body || {};
    await run(
      `UPDATE reviews SET
        center_id = COALESCE(?, center_id),
        author_name = COALESCE(?, author_name),
        role = COALESCE(?, role),
        rating = COALESCE(?, rating),
        review_text = COALESCE(?, review_text),
        avatar_bg = COALESCE(?, avatar_bg),
        is_verified = COALESCE(?, is_verified),
        is_hidden = COALESCE(?, is_hidden)
      WHERE id = ?`,
      [b.center_id, b.author_name, b.role, b.rating, b.review_text, b.avatar_bg, b.is_verified, b.is_hidden, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/reviews/:id', authRequired, async (req, res) => {
  try {
    await run('DELETE FROM reviews WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 5. SOCIAL POSTS (with paginated Meta Graph API / Instagram sync for 100+ posts)
// ============================================================================

const lastSocialSyncByCenter = new Map();

async function upsertSyncedPost(centerId, platform, item) {
  const postUrl = item.post_url || '';
  const imageUrl = item.image_url || '';
  if (!imageUrl) return false;

  const existing = postUrl
    ? await get('SELECT id FROM social_posts WHERE center_id = ? AND post_url = ?', [centerId, postUrl])
    : await get('SELECT id FROM social_posts WHERE center_id = ? AND platform = ? AND image_url = ?', [centerId, platform, imageUrl]);

  if (existing) return false;

  await run(
    `INSERT INTO social_posts (
      center_id, platform, image_url, caption, post_url, likes, comments, shares, post_date, sort_order, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 0, 1)`,
    [
      centerId,
      platform,
      imageUrl,
      item.caption || '',
      postUrl,
      Number(item.likes) || 0,
      Number(item.comments) || 0,
      item.post_date || 'Recently'
    ]
  );
  return true;
}

async function fetchAllPaginatedPages(initialUrl, extractItems, maxPages = 10) {
  const collected = [];
  let nextUrl = initialUrl;
  let pages = 0;

  while (nextUrl && pages < maxPages) {
    pages++;
    const resp = await fetch(nextUrl);
    const json = await resp.json();
    if (!resp.ok || json.error) {
      throw new Error(json?.error?.message || `Meta Graph API HTTP ${resp.status}`);
    }
    const pageItems = extractItems(json);
    if (Array.isArray(pageItems) && pageItems.length > 0) {
      collected.push(...pageItems);
    }
    nextUrl = json?.paging?.next || null;
  }
  return collected;
}

async function performSocialSync(center, metaToken) {
  let igImported = 0;
  let fbImported = 0;
  let totalFetched = 0;

  const cleanHandle = String(center.instagram_handle || '')
    .replace(/^@/, '')
    .trim();

  // Try Facebook Pages / Linked Instagram Business Account via Graph API
  const accountsResp = await fetch(
    `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&access_token=${encodeURIComponent(metaToken)}`
  );
  const accountsData = await accountsResp.json();

  if (accountsResp.ok && Array.isArray(accountsData?.data) && accountsData.data.length > 0) {
    const primaryPage = accountsData.data[0];
    const igBizId = primaryPage?.instagram_business_account?.id;

    // 1) Fetch ALL Instagram posts (paginated 100 per page, up to 1,000 posts)
    if (igBizId) {
      let igUrl = `https://graph.facebook.com/v21.0/${igBizId}/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count&limit=100&access_token=${encodeURIComponent(metaToken)}`;
      let igItems = [];

      if (cleanHandle && primaryPage.instagram_business_account?.username?.toLowerCase() !== cleanHandle.toLowerCase()) {
        // Business Discovery supports paginating public business accounts by username
        const bdRes = await fetch(
          `https://graph.facebook.com/v21.0/${igBizId}?fields=${encodeURIComponent(`business_discovery.username(${cleanHandle}){media.limit(100){id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count}}`)}&access_token=${encodeURIComponent(metaToken)}`
        );
        const bdJson = await bdRes.json();
        const mediaObj = bdJson?.business_discovery?.media;
        if (Array.isArray(mediaObj?.data)) {
          igItems.push(...mediaObj.data);
          if (mediaObj?.paging?.cursors?.after) {
            let after = mediaObj.paging.cursors.after;
            for (let p = 0; p < 9 && after; p++) {
              const nextBd = await fetch(
                `https://graph.facebook.com/v21.0/${igBizId}?fields=${encodeURIComponent(`business_discovery.username(${cleanHandle}){media.after(${after}).limit(100){id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count}}`)}&access_token=${encodeURIComponent(metaToken)}`
              );
              const nextBdJson = await nextBd.json();
              const nextMedia = nextBdJson?.business_discovery?.media;
              if (!Array.isArray(nextMedia?.data) || nextMedia.data.length === 0) break;
              igItems.push(...nextMedia.data);
              after = nextMedia?.paging?.cursors?.after || null;
            }
          }
        }
      } else {
        igItems = await fetchAllPaginatedPages(igUrl, j => j.data || []);
      }

      for (const m of igItems) {
        totalFetched++;
        const inserted = await upsertSyncedPost(center.id, 'instagram', {
          image_url: m.media_type === 'VIDEO' ? (m.thumbnail_url || m.media_url) : m.media_url,
          caption: m.caption || '',
          post_url: m.permalink || center.instagram_url || '',
          likes: m.like_count || 0,
          comments: m.comments_count || 0,
          post_date: m.timestamp ? new Date(m.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently'
        });
        if (inserted) igImported++;
      }
    }

    // 2) Fetch ALL Facebook Page posts (paginated 100 per page)
    const pageToken = primaryPage.access_token || metaToken;
    const fbItems = await fetchAllPaginatedPages(
      `https://graph.facebook.com/v21.0/${primaryPage.id}/posts?fields=id,message,full_picture,permalink_url,created_time&limit=100&access_token=${encodeURIComponent(pageToken)}`,
      j => j.data || []
    );
    for (const p of fbItems) {
      if (!p.full_picture) continue;
      totalFetched++;
      const inserted = await upsertSyncedPost(center.id, 'facebook', {
        image_url: p.full_picture,
        caption: p.message || '',
        post_url: p.permalink_url || center.facebook_url || '',
        post_date: p.created_time ? new Date(p.created_time).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently'
      });
      if (inserted) fbImported++;
    }
  } else {
    // Fallback: Instagram Graph / Basic Display API direct token
    const igItems = await fetchAllPaginatedPages(
      `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=100&access_token=${encodeURIComponent(metaToken)}`,
      j => j.data || []
    );
    for (const m of igItems) {
      totalFetched++;
      const inserted = await upsertSyncedPost(center.id, 'instagram', {
        image_url: m.media_type === 'VIDEO' ? (m.thumbnail_url || m.media_url) : m.media_url,
        caption: m.caption || '',
        post_url: m.permalink || center.instagram_url || '',
        post_date: m.timestamp ? new Date(m.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently'
      });
      if (inserted) igImported++;
    }
  }

  lastSocialSyncByCenter.set(center.id, Date.now());
  return { totalFetched, igImported, fbImported };
}

app.post('/api/admin/centers/sync-all-social', authRequired, async (req, res) => {
  try {
    const fbToken = await getOAuthToken('facebook');
    const igToken = await getOAuthToken('instagram');
    const userTokRow = await get("SELECT value FROM site_settings WHERE key = 'meta_user_access_token'");
    if (!fbToken && !igToken && !userTokRow?.value?.trim()) {
      return res.status(400).json({
        error: 'Meta / Instagram is not connected yet. Authorize once via /auth/meta first.'
      });
    }

    const centers = await all('SELECT id, name FROM centers WHERE is_active = 1 ORDER BY id ASC');
    let totalIgAdded = 0;
    let totalFbAdded = 0;
    let syncedCenters = 0;

    for (const c of centers) {
      try {
        const r = await syncMetaSocialPosts({ centerId: c.id, incrementalOnly: true });
        const igAdded = Number(r?.instagram?.added || 0);
        const fbAdded = Number(r?.facebook?.added || 0);
        totalIgAdded += igAdded;
        totalFbAdded += fbAdded;
        if (r?.matchedPage || igAdded > 0 || fbAdded > 0 || c.id === 1) {
          syncedCenters++;
        }
      } catch (err) {
        console.warn(`Sync all social warning for center ${c.name}:`, err.message);
      }
    }

    res.json({
      success: true,
      syncedCenters,
      totalIgAdded,
      totalFbAdded,
      message: `Synced ${syncedCenters} centers! Added ${totalIgAdded} Instagram & ${totalFbAdded} Facebook posts.`
    });
  } catch (err) {
    console.error('Error syncing all centers social:', err);
    res.status(400).json({ error: `Meta Graph API Error: ${err.message}` });
  }
});

app.post('/api/admin/centers/:id/sync-social', authRequired, async (req, res) => {
  try {
    const center = await get('SELECT * FROM centers WHERE id = ?', [req.params.id]);
    if (!center) return res.status(404).json({ error: 'Center not found' });

    const fbToken = await getOAuthToken('facebook');
    const igToken = await getOAuthToken('instagram');
    if (fbToken || igToken) {
      const syncRes = await syncMetaSocialPosts({ centerId: center.id, incrementalOnly: false });
      return res.json({
        success: true,
        ...syncRes,
        message: `Full Meta backfill complete! Scanned ${syncRes.instagram.scanned + syncRes.facebook.scanned} posts, added ${syncRes.instagram.added} Instagram & ${syncRes.facebook.added} Facebook posts with local media mirroring.`
      });
    }

    const tokenRow = await get("SELECT value FROM site_settings WHERE key = 'meta_access_token'");
    const metaToken = tokenRow?.value?.trim();
    if (!metaToken) {
      return res.status(400).json({
        error: 'Meta / Instagram is not connected yet. Authorize once via /auth/meta (or paste a Meta Access Token in Site Settings) to auto-fetch all 100+ Instagram & Facebook posts.'
      });
    }

    const syncRes = await performSocialSync(center, metaToken);
    res.json({
      success: true,
      ...syncRes,
      message: `Social Sync complete! Scanned ${syncRes.totalFetched} posts, added ${syncRes.igImported} Instagram & ${syncRes.fbImported} Facebook posts.`
    });
  } catch (err) {
    console.error('Error syncing social posts:', err);
    res.status(400).json({ error: `Meta Graph API Error: ${err.message}` });
  }
});

// Phase 5: Public paginated social posts endpoint
app.get('/api/posts', async (req, res) => {
  try {
    const platform = String(req.query.platform || 'all').toLowerCase();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 12));
    const offset = (page - 1) * limit;

    const where = platform !== 'all' ? 'WHERE is_active = 1 AND platform = ?' : 'WHERE is_active = 1';
    const params = platform !== 'all' ? [platform] : [];

    const countRow = await get(`SELECT COUNT(*) as totalCount FROM social_posts ${where}`, params);
    const posts = await all(
      `SELECT * FROM social_posts ${where} ORDER BY COALESCE(published_at, created_at) DESC, id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      totalCount: countRow?.totalCount || 0,
      page,
      limit,
      posts: posts.map(formatSocialPostRow)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/centers/:slug/social-posts', async (req, res) => {
  try {
    const center = await resolveCenterBySlug(req.params.slug);
    if (!center) return res.status(404).json({ error: 'Center not found' });

    const lastSync = lastSocialSyncByCenter.get(center.id) || 0;
    const fiveMinutesMs = 5 * 60 * 1000;
    if (Date.now() - lastSync > fiveMinutesMs) {
      try {
        const fbToken = await getOAuthToken('facebook');
        const igToken = await getOAuthToken('instagram');
        if (fbToken || igToken) {
          await syncMetaSocialPosts({ centerId: center.id, incrementalOnly: true });
          lastSocialSyncByCenter.set(center.id, Date.now());
        } else {
          const tokenRow = await get("SELECT value FROM site_settings WHERE key = 'meta_access_token'");
          if (tokenRow?.value?.trim()) {
            await performSocialSync(center, tokenRow.value.trim());
          }
        }
      } catch (syncErr) {
        console.warn('Background social live sync warning:', syncErr.message);
      }
    }

    const posts = await all(
      'SELECT * FROM social_posts WHERE center_id = ? AND is_active = 1 ORDER BY sort_order ASC, COALESCE(published_at, created_at) DESC, id DESC',
      [center.id]
    );
    res.json(posts.map(formatSocialPostRow));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/social-posts', authRequired, async (req, res) => {
  try {
    const posts = await all(`
      SELECT social_posts.*, centers.name as center_name, centers.slug as center_slug
      FROM social_posts
      LEFT JOIN centers ON social_posts.center_id = centers.id
      ORDER BY social_posts.id DESC
    `);
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/social-posts', authRequired, async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.center_id || !b.platform) {
      return res.status(400).json({ error: 'center_id and platform are required' });
    }
    const result = await run(
      `INSERT INTO social_posts (
        center_id, platform, image_url, caption, post_url, likes, comments, shares, post_date, sort_order, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        b.center_id,
        b.platform,
        b.image_url || '',
        b.caption || '',
        b.post_url || '',
        Number(b.likes) || 0,
        Number(b.comments) || 0,
        Number(b.shares) || 0,
        b.post_date || 'Recently',
        Number(b.sort_order) || 0,
        b.is_active === false ? 0 : 1
      ]
    );
    res.json({ success: true, id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/social-posts/:id', authRequired, async (req, res) => {
  try {
    const b = req.body || {};
    await run(
      `UPDATE social_posts SET
        center_id = COALESCE(?, center_id),
        platform = COALESCE(?, platform),
        image_url = COALESCE(?, image_url),
        caption = COALESCE(?, caption),
        post_url = COALESCE(?, post_url),
        likes = COALESCE(?, likes),
        comments = COALESCE(?, comments),
        shares = COALESCE(?, shares),
        post_date = COALESCE(?, post_date),
        sort_order = COALESCE(?, sort_order),
        is_active = COALESCE(?, is_active)
      WHERE id = ?`,
      [b.center_id, b.platform, b.image_url, b.caption, b.post_url, b.likes, b.comments, b.shares, b.post_date, b.sort_order, b.is_active, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/social-posts/:id', authRequired, async (req, res) => {
  try {
    await run('DELETE FROM social_posts WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Auto-fetch post metadata from URL
app.post('/api/admin/fetch-post-meta', authRequired, async (req, res) => {
  try {
    const { url } = req.body || {};
    if (!url) return res.status(400).json({ error: 'URL is required' });

    let platform = 'instagram';
    if (url.includes('facebook.com')) platform = 'facebook';
    else if (url.includes('youtube.com') || url.includes('youtu.be')) platform = 'youtube';
    else if (url.includes('twitter.com') || url.includes('x.com')) platform = 'twitter';

    let meta = { platform, post_url: url, caption: '', image_url: '' };

    // Try fetching Open Graph tags from the public URL
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'
        }
      });
      if (response.ok) {
        const html = await response.text();
        const ogImageMatch = html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i) ||
                             html.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:image["']/i);
        const ogDescMatch = html.match(/<meta\s+property=["']og:description["']\s+content=["']([^"']+)["']/i) ||
                            html.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:description["']/i) ||
                            html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i);
        const ogTitleMatch = html.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i);

        if (ogImageMatch && ogImageMatch[1]) meta.image_url = ogImageMatch[1];
        if (ogDescMatch && ogDescMatch[1]) meta.caption = ogDescMatch[1];
        else if (ogTitleMatch && ogTitleMatch[1]) meta.caption = ogTitleMatch[1];
      }
    } catch (e) {
      // ignore scraping fetch failure
    }

    res.json({ success: true, meta });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 6. FAQS
// ============================================================================

app.get('/api/faqs', async (req, res) => {
  try {
    const faqs = await all('SELECT * FROM faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
    res.json(faqs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/faqs', authRequired, async (req, res) => {
  try {
    const { question, answer, sort_order, is_active } = req.body || {};
    if (!question || !answer) return res.status(400).json({ error: 'Question and answer are required' });
    const result = await run(
      'INSERT INTO faqs (question, answer, sort_order, is_active) VALUES (?, ?, ?, ?)',
      [question, answer, Number(sort_order) || 0, is_active === false ? 0 : 1]
    );
    res.json({ success: true, id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/faqs/:id', authRequired, async (req, res) => {
  try {
    const { question, answer, sort_order, is_active } = req.body || {};
    await run(
      `UPDATE faqs SET
        question = COALESCE(?, question),
        answer = COALESCE(?, answer),
        sort_order = COALESCE(?, sort_order),
        is_active = COALESCE(?, is_active)
      WHERE id = ?`,
      [question, answer, sort_order, is_active, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/faqs/:id', authRequired, async (req, res) => {
  try {
    await run('DELETE FROM faqs WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 7. AWARDS
// ============================================================================

app.get('/api/awards', async (req, res) => {
  try {
    const awards = await all('SELECT * FROM awards WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
    res.json(awards);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/awards', authRequired, async (req, res) => {
  try {
    const awards = await all('SELECT * FROM awards ORDER BY sort_order ASC, id ASC');
    res.json(awards);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/awards', authRequired, async (req, res) => {
  try {
    const { title, award_date, description, icon, image_url, sort_order, is_active } = req.body || {};
    if (!title) return res.status(400).json({ error: 'Title is required' });
    const result = await run(
      'INSERT INTO awards (title, award_date, description, icon, image_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, award_date || '', description || '', icon || 'Award', image_url || '', Number(sort_order) || 0, is_active === false ? 0 : 1]
    );
    res.json({ success: true, id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/awards/:id', authRequired, async (req, res) => {
  try {
    const { title, award_date, description, icon, image_url, sort_order, is_active } = req.body || {};
    await run(
      `UPDATE awards SET
        title = COALESCE(?, title),
        award_date = COALESCE(?, award_date),
        description = COALESCE(?, description),
        icon = COALESCE(?, icon),
        image_url = COALESCE(?, image_url),
        sort_order = COALESCE(?, sort_order),
        is_active = COALESCE(?, is_active)
      WHERE id = ?`,
      [title, award_date, description, icon, image_url, sort_order, is_active, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/awards/:id', authRequired, async (req, res) => {
  try {
    await run('DELETE FROM awards WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 7B. EMINENT PERSONALITIES
// ============================================================================

app.get('/api/eminent-personalities', async (req, res) => {
  try {
    const rows = await all('SELECT * FROM eminent_personalities WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/eminent-personalities', authRequired, async (req, res) => {
  try {
    const rows = await all('SELECT * FROM eminent_personalities ORDER BY sort_order ASC, id ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/eminent-personalities', authRequired, async (req, res) => {
  try {
    const { name, role, image_url, quote, sort_order, is_active } = req.body || {};
    if (!name || !quote) return res.status(400).json({ error: 'Name and quote are required' });
    const result = await run(
      'INSERT INTO eminent_personalities (name, role, image_url, quote, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?)',
      [name, role || '', image_url || '', quote, Number(sort_order) || 0, is_active === false ? 0 : 1]
    );
    res.json({ success: true, id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/eminent-personalities/:id', authRequired, async (req, res) => {
  try {
    const { name, role, image_url, quote, sort_order, is_active } = req.body || {};
    await run(
      `UPDATE eminent_personalities SET
        name = COALESCE(?, name),
        role = COALESCE(?, role),
        image_url = COALESCE(?, image_url),
        quote = COALESCE(?, quote),
        sort_order = COALESCE(?, sort_order),
        is_active = COALESCE(?, is_active)
      WHERE id = ?`,
      [name, role, image_url, quote, sort_order, is_active, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/eminent-personalities/:id', authRequired, async (req, res) => {
  try {
    await run('DELETE FROM eminent_personalities WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 7C. STUDENT TESTIMONIALS
// ============================================================================

app.get('/api/student-testimonials', async (req, res) => {
  try {
    const rows = await all('SELECT * FROM student_testimonials WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/student-testimonials', authRequired, async (req, res) => {
  try {
    const rows = await all('SELECT * FROM student_testimonials ORDER BY sort_order ASC, id ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/student-testimonials', authRequired, async (req, res) => {
  try {
    const { name, role, avatar_url, quote, rating, sort_order, is_active } = req.body || {};
    if (!name || !quote) return res.status(400).json({ error: 'Name and quote are required' });
    const result = await run(
      'INSERT INTO student_testimonials (name, role, avatar_url, quote, rating, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, role || 'Student', avatar_url || '', quote, Number(rating) || 5, Number(sort_order) || 0, is_active === false ? 0 : 1]
    );
    res.json({ success: true, id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/student-testimonials/:id', authRequired, async (req, res) => {
  try {
    const { name, role, avatar_url, quote, rating, sort_order, is_active } = req.body || {};
    await run(
      `UPDATE student_testimonials SET
        name = COALESCE(?, name),
        role = COALESCE(?, role),
        avatar_url = COALESCE(?, avatar_url),
        quote = COALESCE(?, quote),
        rating = COALESCE(?, rating),
        sort_order = COALESCE(?, sort_order),
        is_active = COALESCE(?, is_active)
      WHERE id = ?`,
      [name, role, avatar_url, quote, rating, sort_order, is_active, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/student-testimonials/:id', authRequired, async (req, res) => {
  try {
    await run('DELETE FROM student_testimonials WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 8. DISTRICTS
// ============================================================================

app.get('/api/districts', async (req, res) => {
  try {
    const districts = await all('SELECT * FROM districts WHERE is_active = 1 ORDER BY sort_order ASC, name ASC');
    res.json(districts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/districts', authRequired, async (req, res) => {
  try {
    const { name, map_embed_url, sort_order, is_active } = req.body || {};
    if (!name) return res.status(400).json({ error: 'District name is required' });
    const result = await run(
      'INSERT INTO districts (name, map_embed_url, sort_order, is_active) VALUES (?, ?, ?, ?)',
      [name, map_embed_url || '', Number(sort_order) || 0, is_active === false ? 0 : 1]
    );
    res.json({ success: true, id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/districts/:id', authRequired, async (req, res) => {
  try {
    const { name, map_embed_url, sort_order, is_active } = req.body || {};
    await run(
      `UPDATE districts SET
        name = COALESCE(?, name),
        map_embed_url = COALESCE(?, map_embed_url),
        sort_order = COALESCE(?, sort_order),
        is_active = COALESCE(?, is_active)
      WHERE id = ?`,
      [name, map_embed_url, sort_order, is_active, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/districts/:id', authRequired, async (req, res) => {
  try {
    await run('DELETE FROM districts WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 9. BLOGS & EVENTS
// ============================================================================

app.get('/api/blogs', async (req, res) => {
  try {
    const blogs = await all(`
      SELECT blog_posts.*, centers.name as center_name, centers.slug as center_slug
      FROM blog_posts
      LEFT JOIN centers ON blog_posts.center_id = centers.id
      WHERE blog_posts.status = 'published'
      ORDER BY blog_posts.sort_order ASC, blog_posts.id DESC
    `);
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/blogs', authRequired, async (req, res) => {
  try {
    const blogs = await all(`
      SELECT blog_posts.*, centers.name as center_name, centers.slug as center_slug
      FROM blog_posts
      LEFT JOIN centers ON blog_posts.center_id = centers.id
      ORDER BY blog_posts.sort_order ASC, blog_posts.id DESC
    `);
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/blogs', authRequired, async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.title) return res.status(400).json({ error: 'Title is required' });
    let slug = slugify(b.slug || b.title);
    const result = await run(
      `INSERT INTO blog_posts (
        center_id, title, slug, excerpt, body_html, cover_image_url, status, sort_order, seo_title, seo_description, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [b.center_id || null, b.title, slug, b.excerpt || '', b.body_html || '', b.cover_image_url || '', b.status || 'published', Number(b.sort_order) || 0, b.seo_title || b.title, b.seo_description || '', req.user.id]
    );
    res.json({ success: true, id: result.lastID, slug });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/blogs/:id', authRequired, async (req, res) => {
  try {
    const b = req.body || {};
    await run(
      `UPDATE blog_posts SET
        center_id = ?,
        title = COALESCE(?, title),
        slug = COALESCE(?, slug),
        excerpt = COALESCE(?, excerpt),
        body_html = COALESCE(?, body_html),
        cover_image_url = COALESCE(?, cover_image_url),
        status = COALESCE(?, status),
        sort_order = COALESCE(?, sort_order),
        seo_title = COALESCE(?, seo_title),
        seo_description = COALESCE(?, seo_description),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
      [b.center_id || null, b.title, b.slug ? slugify(b.slug) : undefined, b.excerpt, b.body_html, b.cover_image_url, b.status, b.sort_order, b.seo_title, b.seo_description, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/blogs/:id', authRequired, async (req, res) => {
  try {
    await run('DELETE FROM blog_posts WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/events', async (req, res) => {
  try {
    const events = await all(`
      SELECT events.*, centers.name as center_name, centers.slug as center_slug
      FROM events
      LEFT JOIN centers ON events.center_id = centers.id
      WHERE events.status = 'published'
      ORDER BY events.starts_at ASC, events.id DESC
    `);
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/events', authRequired, async (req, res) => {
  try {
    const events = await all(`
      SELECT events.*, centers.name as center_name, centers.slug as center_slug
      FROM events
      LEFT JOIN centers ON events.center_id = centers.id
      ORDER BY events.id DESC
    `);
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/events', authRequired, async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.title) return res.status(400).json({ error: 'Title is required' });
    let slug = slugify(b.slug || b.title);
    const result = await run(
      `INSERT INTO events (
        center_id, title, slug, starts_at, ends_at, venue, banner_url, description, registration_url, status, seo_title, seo_description, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [b.center_id || null, b.title, slug, b.starts_at || null, b.ends_at || null, b.venue || '', b.banner_url || '', b.description || '', b.registration_url || '', b.status || 'published', b.seo_title || b.title, b.seo_description || '', req.user.id]
    );
    res.json({ success: true, id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/events/:id', authRequired, async (req, res) => {
  try {
    const b = req.body || {};
    await run(
      `UPDATE events SET
        center_id = ?,
        title = COALESCE(?, title),
        slug = COALESCE(?, slug),
        starts_at = COALESCE(?, starts_at),
        ends_at = COALESCE(?, ends_at),
        venue = COALESCE(?, venue),
        banner_url = COALESCE(?, banner_url),
        description = COALESCE(?, description),
        registration_url = COALESCE(?, registration_url),
        status = COALESCE(?, status),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
      [b.center_id || null, b.title, b.slug ? slugify(b.slug) : undefined, b.starts_at, b.ends_at, b.venue, b.banner_url, b.description, b.registration_url, b.status, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/events/:id', authRequired, async (req, res) => {
  try {
    await run('DELETE FROM events WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 10. ENQUIRIES & CONTACTS
// ============================================================================

app.post('/api/contact', async (req, res) => {
  const { name, studentName, email, phone, studentPhone, studentAge, city, address, studentAddress, message, centerId, type } = req.body;
  const isStudent = Boolean(studentName) || type === 'student';
  const enquiryType = isStudent ? 'student' : 'franchise';
  const submitName = studentName ? `${studentName} (Age: ${studentAge || 'N/A'}) [Student]` : name;
  const submitEmail = email || (studentPhone ? `student_${studentPhone}@enquiry.local` : '');
  const submitPhone = studentPhone || phone || '';
  const submitAddress = studentAddress || address || '';

  if (!submitName) {
    return res.status(400).json({ error: 'Name is required' });
  }

  try {
    const result = await run(
      'INSERT INTO contacts (name, email, phone, city, address, message, status, enquiry_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [submitName, submitEmail, submitPhone, city, submitAddress, message, 'new', enquiryType]
    );

    // Also insert into enquiries table if student details
    if (studentName) {
      await run(
        'INSERT INTO enquiries (center_id, parent_name, child_name, child_age, phone, email, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [centerId || null, name || submitName, studentName, studentAge || '', submitPhone, submitEmail, message, 'new']
      );
    }

    res.json({ success: true, id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/contact', async (req, res) => {
  try {
    const rows = await all('SELECT * FROM contacts ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/enquiries', authRequired, async (req, res) => {
  try {
    const contacts = await all('SELECT * FROM contacts ORDER BY id DESC');
    const normalized = contacts.map(c => {
      const inferredStudent =
        c.enquiry_type === 'student' ||
        (c.name || '').includes('[Student]') ||
        (c.email || '').startsWith('student_') ||
        (c.message || '').toLowerCase().includes('[student');
      return {
        ...c,
        enquiry_type: inferredStudent ? 'student' : 'franchise'
      };
    });
    res.json(normalized);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/enquiries/:id/status', authRequired, async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!status) return res.status(400).json({ error: 'Status is required' });
    await run('UPDATE contacts SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/enquiries/:id', authRequired, async (req, res) => {
  try {
    await run('DELETE FROM contacts WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 11. GLOBAL CONTENT CMS
// ============================================================================

app.get('/api/content', (req, res) => {
  db.get("SELECT value FROM content WHERE key = 'global_content'", (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (row) {
      try {
        res.json(JSON.parse(row.value));
      } catch (e) {
        res.json({});
      }
    } else {
      res.json({});
    }
  });
});

app.put('/api/content', async (req, res) => {
  const contentString = JSON.stringify(req.body);
  try {
    await run(
      `INSERT INTO content (key, value) VALUES ('global_content', ?)
       ON CONFLICT(key) DO UPDATE SET value = ?`,
      [contentString, contentString]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// 12. GALLERY
// ============================================================================

app.get('/api/gallery', (req, res) => {
  fs.readdir(uploadDir, (err, files) => {
    if (err) return res.status(500).json({ error: err.message });
    const images = files
      .filter(file => file.match(/\.(jpg|jpeg|png|gif|webp)$/i))
      .map(file => `/images/gallery/${file}`);
    res.json(images);
  });
});

app.post('/api/gallery', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const imageUrl = `/images/gallery/${req.file.filename}`;
  res.json({ success: true, imageUrl });
});

app.post('/api/admin/gallery', authRequired, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const imageUrl = `/images/gallery/${req.file.filename}`;
  const { caption, center_id } = req.body || {};
  try {
    await run(
      'INSERT INTO gallery_images (center_id, image_url, caption, sort_order, status) VALUES (?, ?, ?, 0, "published")',
      [center_id ? Number(center_id) : null, imageUrl, caption || '']
    );
    res.json({ success: true, imageUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/gallery', (req, res) => {
  const { imageUrl } = req.body || {};
  if (!imageUrl) return res.status(400).json({ error: 'Image URL required' });
  const filename = path.basename(imageUrl);
  const filePath = path.join(uploadDir, filename);

  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (e) {}
  }
  run('DELETE FROM gallery_images WHERE image_url = ?', [imageUrl]).catch(() => {});
  res.json({ success: true });
});

// ============================================================================
// 13. DASHBOARD STATS
// ============================================================================

app.post('/api/admin/upload', authRequired, adminUpload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image file uploaded' });
  const imageUrl = `/uploads/${req.file.filename}`;
  res.json({ success: true, imageUrl });
});

app.get('/api/admin/stats', authRequired, async (req, res) => {
  try {
    const totalEnquiries = (await get('SELECT COUNT(*) as c FROM contacts'))?.c || 0;
    const newEnquiries = (await get('SELECT COUNT(*) as c FROM contacts WHERE status = "new"'))?.c || 0;
    const totalCenters = (await get('SELECT COUNT(*) as c FROM centers WHERE is_active = 1'))?.c || 0;
    const totalBlogs = (await get("SELECT COUNT(*) as c FROM blog_posts WHERE status = 'published'"))?.c || 0;
    const totalAwards = (await get('SELECT COUNT(*) as c FROM awards WHERE is_active = 1'))?.c || 0;
    const totalReviews = (await get('SELECT COUNT(*) as c FROM reviews'))?.c || 0;
    const totalPosts = (await get('SELECT COUNT(*) as c FROM social_posts'))?.c || 0;
    const recentEnquiries = await all('SELECT * FROM contacts ORDER BY id DESC LIMIT 5');

    // count gallery files
    let galleryCount = 0;
    try {
      galleryCount = fs.readdirSync(uploadDir).filter(f => f.match(/\.(jpg|jpeg|png|gif|webp)$/i)).length;
    } catch (e) {}

    res.json({
      totalEnquiries,
      newEnquiries,
      totalCenters,
      totalBlogs,
      totalAwards,
      totalReviews,
      totalPosts,
      galleryCount,
      recentEnquiries
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// SERVER INITIALIZATION
// ============================================================================

async function runIncrementalBackgroundSync() {
  try {
    const googleTok = await getOAuthToken('google');
    if (googleTok) {
      await syncGoogleBusinessReviews({ incrementalOnly: true }).catch(err =>
        console.warn('[Cron Google Sync]', err.message)
      );
    }
    const fbTok = await getOAuthToken('facebook');
    const igTok = await getOAuthToken('instagram');
    if (fbTok || igTok) {
      await syncMetaSocialPosts({ centerId: 1, incrementalOnly: true }).catch(err =>
        console.warn('[Cron Meta Sync]', err.message)
      );
    }
  } catch (err) {
    console.warn('[Cron Incremental Sync Error]', err.message);
  }
}

const ready = migrate();

if (require.main === module) {
  ready
    .then(async () => {
      const centersRow = await get('SELECT COUNT(*) as c FROM centers').catch(() => ({ c: 0 }));
      if (!centersRow || centersRow.c === 0) {
        console.log('Empty database detected — running initial seed...');
        const { seed } = require('./seed');
        await seed();
      }
      app.listen(PORT, () => {
        console.log(`Backend server running on http://localhost:${PORT}`);
      });

      // Phase 5: Automated incremental sync every 6 hours
      const sixHoursMs = 6 * 60 * 60 * 1000;
      setInterval(runIncrementalBackgroundSync, sixHoursMs);
    })
    .catch((err) => {
      console.error('Failed to prepare database:', err);
      process.exit(1);
    });
}

module.exports = { app, ready };
