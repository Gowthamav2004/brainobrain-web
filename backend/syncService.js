const fs = require('fs');
const path = require('path');
const { get, all, run } = require('./db');

const PUBLIC_MEDIA_ROOT = path.join(__dirname, '../public/media');

const STAR_MAP = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5
};

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function normalizeStarRating(val) {
  if (typeof val === 'number') return Math.max(1, Math.min(5, Math.round(val)));
  const upper = String(val || '').toUpperCase().trim();
  if (STAR_MAP[upper]) return STAR_MAP[upper];
  const parsed = Number(val);
  if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 5) return Math.round(parsed);
  return 5;
}

function sanitizeFilename(raw) {
  return String(raw || 'item').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
}

function formatDisplayDate(isoStr) {
  if (!isoStr) return 'Recently';
  try {
    return new Date(isoStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (e) {
    return isoStr;
  }
}

async function saveOAuthToken({ provider, accountId = '', accessToken, refreshToken = null, expiresAt = null }) {
  await run(
    `INSERT INTO oauth_tokens (provider, account_id, access_token, refresh_token, expires_at, updated_at)
     VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(provider, account_id) DO UPDATE SET
       access_token = excluded.access_token,
       refresh_token = COALESCE(excluded.refresh_token, oauth_tokens.refresh_token),
       expires_at = excluded.expires_at,
       updated_at = CURRENT_TIMESTAMP`,
    [provider, String(accountId || ''), accessToken, refreshToken, expiresAt]
  );
}

async function getOAuthToken(provider) {
  return get('SELECT * FROM oauth_tokens WHERE provider = ? ORDER BY updated_at DESC LIMIT 1', [provider]);
}

async function getValidGoogleAccessToken() {
  const tokenRow = await getOAuthToken('google');
  if (!tokenRow) {
    throw new Error('Google Business Profile is not connected yet. Authorize at /auth/google first.');
  }

  const now = Date.now();
  const expiresMs = tokenRow.expires_at ? new Date(tokenRow.expires_at).getTime() : 0;
  if (tokenRow.access_token && expiresMs - now > 5 * 60 * 1000) {
    return tokenRow.access_token;
  }

  if (!tokenRow.refresh_token) {
    if (tokenRow.access_token) return tokenRow.access_token;
    throw new Error('Google refresh token missing. Re-connect via /auth/google.');
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error('GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is missing in backend/.env.');
  }

  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: tokenRow.refresh_token,
      grant_type: 'refresh_token'
    })
  });
  const data = await resp.json();
  if (!resp.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || 'Failed to refresh Google access token');
  }

  const nextExpiresAt = new Date(Date.now() + (Number(data.expires_in) || 3600) * 1000).toISOString();
  await saveOAuthToken({
    provider: 'google',
    accountId: tokenRow.account_id || '',
    accessToken: data.access_token,
    refreshToken: tokenRow.refresh_token,
    expiresAt: nextExpiresAt
  });

  return data.access_token;
}

async function mirrorMediaFiles(remoteUrls, platform, postId) {
  const cleanUrls = [...new Set((remoteUrls || []).filter(Boolean))];
  if (cleanUrls.length === 0) return [];

  const targetDir = path.join(PUBLIC_MEDIA_ROOT, platform);
  await fs.promises.mkdir(targetDir, { recursive: true });

  const safeId = sanitizeFilename(postId);
  const localPaths = [];

  for (let i = 0; i < cleanUrls.length; i++) {
    const url = cleanUrls[i];
    const filename = `${safeId}_${i}.jpg`;
    const diskPath = path.join(targetDir, filename);
    const relativePath = `/media/${platform}/${filename}`;

    try {
      if (fs.existsSync(diskPath)) {
        const stat = fs.statSync(diskPath);
        if (stat.size > 0) {
          localPaths.push(relativePath);
          continue;
        }
      }

      const resp = await fetch(url);
      if (!resp.ok) {
        console.warn(`Failed to download media ${url}: HTTP ${resp.status}`);
        continue;
      }
      const arrBuf = await resp.arrayBuffer();
      if (arrBuf.byteLength > 0) {
        await fs.promises.writeFile(diskPath, Buffer.from(arrBuf));
        localPaths.push(relativePath);
      }
    } catch (err) {
      console.warn(`Error mirroring media ${url}:`, err.message);
    }
  }

  return localPaths;
}

function extractInstagramMediaUrls(post) {
  const urls = [];
  if (post.media_type === 'CAROUSEL_ALBUM' && Array.isArray(post.children?.data)) {
    for (const child of post.children.data) {
      const u = child.media_type === 'VIDEO' ? (child.thumbnail_url || child.media_url) : child.media_url;
      if (u) urls.push(u);
    }
  }
  const mainUrl = post.media_type === 'VIDEO' ? (post.thumbnail_url || post.media_url) : (post.media_url || post.thumbnail_url);
  if (mainUrl && urls.length === 0) urls.push(mainUrl);
  return urls;
}

function extractFacebookMediaUrls(post) {
  const urls = [];
  if (Array.isArray(post.attachments?.data)) {
    for (const att of post.attachments.data) {
      if (Array.isArray(att.subattachments?.data)) {
        for (const sub of att.subattachments.data) {
          const src = sub?.media?.image?.src;
          if (src) urls.push(src);
        }
      }
      const src = att?.media?.image?.src;
      if (src) urls.push(src);
    }
  }
  if (post.full_picture && !urls.includes(post.full_picture)) {
    urls.unshift(post.full_picture);
  }
  // /photos endpoint shape
  if (post.source && !urls.includes(post.source)) urls.push(post.source);
  if (Array.isArray(post.images) && post.images.length) {
    const largest = [...post.images].sort((a, b) => (b.width || 0) - (a.width || 0))[0];
    if (largest?.source && !urls.includes(largest.source)) urls.push(largest.source);
  }
  return urls;
}

async function upsertSocialPostRecord({ centerId = 1, postId, platform, mediaType = 'IMAGE', caption = '', permalink = '', remoteUrls = [], publishedAt = '' }) {
  const localUrls = await mirrorMediaFiles(remoteUrls, platform, postId);
  const primaryImage = localUrls[0] || remoteUrls[0] || '';
  if (!primaryImage) return false;

  const localJson = JSON.stringify(localUrls);
  const displayDate = formatDisplayDate(publishedAt);

  const existing = await get('SELECT id FROM social_posts WHERE post_id = ?', [postId]);
  if (existing) {
    await run(
      `UPDATE social_posts SET
        center_id = COALESCE(center_id, ?),
        platform = ?,
        media_type = ?,
        caption = ?,
        permalink = ?,
        post_url = ?,
        image_url = ?,
        local_media_urls = ?,
        published_at = ?,
        post_date = ?,
        is_active = 1
      WHERE id = ?`,
      [centerId, platform, mediaType, caption, permalink, permalink, primaryImage, localJson, publishedAt, displayDate, existing.id]
    );
    return false;
  }

  await run(
    `INSERT INTO social_posts (
      center_id, post_id, platform, media_type, image_url, caption, post_url, permalink, local_media_urls, published_at, post_date, likes, comments, shares, sort_order, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, 1)`,
    [centerId, postId, platform, mediaType, primaryImage, caption, permalink, permalink, localJson, publishedAt, displayDate]
  );
  return true;
}

async function syncInstagramBackfill(igAccountId, accessToken, { centerId = 1, incrementalOnly = false } = {}) {
  const limit = incrementalOnly ? 25 : 100;
  let nextUrl = `https://graph.facebook.com/v21.0/${igAccountId}/media?fields=${encodeURIComponent('id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{id,media_type,media_url,thumbnail_url}')}&limit=${limit}&access_token=${encodeURIComponent(accessToken)}`;

  let scanned = 0;
  let added = 0;
  let pageCount = 0;

  while (nextUrl && pageCount < 50) {
    pageCount++;
    const resp = await fetch(nextUrl);
    const json = await resp.json();
    if (!resp.ok || json.error) {
      throw new Error(json?.error?.message || `Instagram Graph API HTTP ${resp.status}`);
    }

    const items = Array.isArray(json.data) ? json.data : [];
    let hitExisting = false;

    for (const post of items) {
      scanned++;
      const existing = await get('SELECT id FROM social_posts WHERE post_id = ?', [post.id]);
      if (incrementalOnly && existing) {
        hitExisting = true;
        break;
      }
      const remoteUrls = extractInstagramMediaUrls(post);
      const isNew = await upsertSocialPostRecord({
        centerId,
        postId: post.id,
        platform: 'instagram',
        mediaType: post.media_type || 'IMAGE',
        caption: post.caption || '',
        permalink: post.permalink || '',
        remoteUrls,
        publishedAt: post.timestamp || ''
      });
      if (isNew) added++;
    }

    if (incrementalOnly || hitExisting) break;
    // Important: keep following paging.next even if an intermediate page returned empty data: []
    nextUrl = json?.paging?.next || null;
  }

  return { scanned, added, pages: pageCount };
}

async function syncFacebookEndpoint(nextUrl, { centerId = 1, incrementalOnly = false, idPrefix = '' } = {}) {
  let scanned = 0;
  let added = 0;
  let pageCount = 0;

  while (nextUrl && pageCount < 50) {
    pageCount++;
    const resp = await fetch(nextUrl);
    const json = await resp.json();
    if (!resp.ok || json.error) {
      throw new Error(json?.error?.message || `Facebook Graph API HTTP ${resp.status}`);
    }

    const items = Array.isArray(json.data) ? json.data : [];
    let hitExisting = false;

    for (const post of items) {
      scanned++;
      const postId = idPrefix ? `${idPrefix}${post.id}` : post.id;
      const existing = await get('SELECT id FROM social_posts WHERE post_id = ?', [postId]);
      if (incrementalOnly && existing) {
        hitExisting = true;
        break;
      }
      const remoteUrls = extractFacebookMediaUrls(post);
      if (remoteUrls.length === 0) continue;

      const mediaType = remoteUrls.length > 1 ? 'CAROUSEL_ALBUM' : 'IMAGE';
      const isNew = await upsertSocialPostRecord({
        centerId,
        postId,
        platform: 'facebook',
        mediaType,
        caption: post.message || post.name || post.alt_text || '',
        permalink: post.permalink_url || post.link || '',
        remoteUrls,
        publishedAt: post.created_time || ''
      });
      if (isNew) added++;
    }

    if (incrementalOnly || hitExisting) break;
    nextUrl = json?.paging?.next || null;
  }

  return { scanned, added, pages: pageCount };
}

async function syncFacebookBackfill(pageId, pageAccessToken, { centerId = 1, incrementalOnly = false } = {}) {
  const limit = incrementalOnly ? 25 : 100;
  const tokenQ = `access_token=${encodeURIComponent(pageAccessToken)}`;

  // Uploaded photos first — /posts often returns only 1 item while Photos has the full set
  const photosUrl = `https://graph.facebook.com/v21.0/${pageId}/photos?type=uploaded&fields=${encodeURIComponent('id,name,alt_text,created_time,link,images,source')}&limit=${limit}&${tokenQ}`;
  const postsUrl = `https://graph.facebook.com/v21.0/${pageId}/posts?fields=${encodeURIComponent('id,message,created_time,permalink_url,full_picture,attachments{media,type,subattachments}')}&limit=${limit}&${tokenQ}`;

  let fromPhotos = { scanned: 0, added: 0, pages: 0 };
  try {
    fromPhotos = await syncFacebookEndpoint(photosUrl, { centerId, incrementalOnly, idPrefix: `${pageId}_photo_` });
  } catch (photoErr) {
    console.warn('Facebook /photos sync warning:', photoErr.message);
  }

  // Also pull feed posts, but if this page is photo-led (photos >= posts), keep photos as the source of truth
  const fromPosts = await syncFacebookEndpoint(postsUrl, { centerId, incrementalOnly });
  if (fromPhotos.scanned > 0 && fromPhotos.scanned >= fromPosts.scanned) {
    await run(
      `UPDATE social_posts
       SET is_active = 0
       WHERE center_id = ?
         AND platform = 'facebook'
         AND post_id NOT LIKE ?
         AND is_active = 1`,
      [centerId, `${pageId}_photo_%`]
    );
  }

  return {
    scanned: fromPosts.scanned + fromPhotos.scanned,
    added: fromPosts.added + fromPhotos.added,
    pages: fromPosts.pages + fromPhotos.pages,
    posts: fromPosts,
    photos: fromPhotos
  };
}

async function syncInstagramBusinessDiscovery(actorIgId, accessToken, username, { centerId = 1, incrementalOnly = false } = {}) {
  const handle = String(username || '').replace(/^@/, '').trim();
  if (!handle || !actorIgId || !accessToken) {
    return { scanned: 0, added: 0, pages: 0, username: handle };
  }

  let scanned = 0;
  let added = 0;
  let pages = 0;
  let after = null;

  do {
    pages++;
    const mediaFields = after
      ? `media.after(${after}).limit(50){id,caption,media_type,media_url,thumbnail_url,permalink,timestamp}`
      : `media.limit(50){id,caption,media_type,media_url,thumbnail_url,permalink,timestamp}`;
    const fields = `business_discovery.username(${handle}){${mediaFields}}`;
    const url =
      `https://graph.facebook.com/v21.0/${actorIgId}` +
      `?fields=${encodeURIComponent(fields)}` +
      `&access_token=${encodeURIComponent(accessToken)}`;

    const resp = await fetch(url);
    const json = await resp.json();
    if (!resp.ok || json.error) {
      throw new Error(json?.error?.message || `Instagram Business Discovery HTTP ${resp.status}`);
    }

    const mediaObj = json?.business_discovery?.media;
    const items = Array.isArray(mediaObj?.data) ? mediaObj.data : [];
    let hitExisting = false;

    for (const post of items) {
      scanned++;
      const existing = await get('SELECT id FROM social_posts WHERE post_id = ?', [post.id]);
      if (incrementalOnly && existing) {
        hitExisting = true;
        break;
      }
      const remoteUrls = [];
      const mainUrl = post.media_type === 'VIDEO' ? (post.thumbnail_url || post.media_url) : (post.media_url || post.thumbnail_url);
      if (mainUrl) remoteUrls.push(mainUrl);
      if (remoteUrls.length === 0) continue;

      const isNew = await upsertSocialPostRecord({
        centerId,
        postId: post.id,
        platform: 'instagram',
        mediaType: post.media_type || 'IMAGE',
        caption: post.caption || '',
        permalink: post.permalink || `https://www.instagram.com/${handle}/`,
        remoteUrls,
        publishedAt: post.timestamp || ''
      });
      if (isNew) added++;
    }

    after = hitExisting ? null : (mediaObj?.paging?.cursors?.after || null);
    if (incrementalOnly && hitExisting) break;
  } while (after && pages < 20);

  return { scanned, added, pages, username: handle };
}

async function resolveInstagramActor(accessToken) {
  // Prefer stored instagram oauth row
  const igToken = await getOAuthToken('instagram');
  if (igToken?.account_id && igToken?.access_token) {
    return { igId: igToken.account_id, token: igToken.access_token };
  }

  const userTok = await get(`SELECT value FROM site_settings WHERE key = 'meta_user_access_token'`);
  // /me/accounts requires a USER token — never a Page token
  const userToken = userTok?.value || null;
  const fb = await getOAuthToken('facebook');

  // Fast path: ask the connected Facebook Page itself for a linked IG Business account
  if (fb?.account_id && (fb.access_token || userToken || accessToken)) {
    const pageToken = fb.access_token || userToken || accessToken;
    const pageResp = await fetch(
      `https://graph.facebook.com/v21.0/${fb.account_id}` +
      `?fields=id,name,access_token,instagram_business_account{id,username}` +
      `&access_token=${encodeURIComponent(pageToken)}`
    );
    const pageJson = await pageResp.json();
    if (pageResp.ok && pageJson?.instagram_business_account?.id) {
      return {
        igId: pageJson.instagram_business_account.id,
        token: pageJson.access_token || pageToken,
        pageName: pageJson.name,
        igUsername: pageJson.instagram_business_account.username
      };
    }
  }

  if (!userToken) return null;

  const resp = await fetch(
    `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&access_token=${encodeURIComponent(userToken)}`
  );
  const data = await resp.json();
  if (!resp.ok || data.error) {
    throw new Error(data?.error?.message || 'Failed to list Pages for Instagram actor');
  }
  const pages = Array.isArray(data.data) ? data.data : [];
  for (const p of pages) {
    if (p.instagram_business_account?.id) {
      return {
        igId: p.instagram_business_account.id,
        token: p.access_token || userToken,
        pageName: p.name,
        igUsername: p.instagram_business_account.username
      };
    }
  }
  return null;
}

async function findManagedPageForCenter(center, userAccessToken) {
  if (!center || !userAccessToken) return null;
  try {
    const resp = await fetch(
      `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&limit=100&access_token=${encodeURIComponent(userAccessToken)}`
    );
    const json = await resp.json();
    if (!resp.ok || json.error || !Array.isArray(json.data)) return null;

    const norm = (v) => String(v || '').toLowerCase().replace(/^@/, '').replace(/\s+/g, ' ').trim();
    const compact = (v) => norm(v).replace(/[^a-z0-9]/g, '');
    const wantIg = compact(center.instagram_handle);
    const wantFb = compact(center.facebook_handle);
    const wantName = compact(center.name);

    // 1. Exact IG username match
    if (wantIg) {
      const igMatch = json.data.find(
        (p) => p.instagram_business_account?.username && compact(p.instagram_business_account.username) === wantIg
      );
      if (igMatch) return igMatch;
    }

    // 2. Exact / close Facebook Page name match
    const fbMatch = json.data.find((p) => {
      const pName = compact(p.name);
      if (!pName) return false;
      if (wantFb && (pName === wantFb || pName.includes(wantFb) || wantFb.includes(pName))) return true;
      if (wantName && (pName === wantName || pName.includes(wantName) || wantName.includes(pName))) return true;
      return false;
    });
    return fbMatch || null;
  } catch {
    return null;
  }
}

async function syncMetaSocialPosts({ centerId = 1, incrementalOnly = false } = {}) {
  const fbToken = await getOAuthToken('facebook');
  const igToken = await getOAuthToken('instagram');
  const userTokRow = await get("SELECT value FROM site_settings WHERE key = 'meta_user_access_token'");
  const metaUserToken = userTokRow?.value?.trim() || '';

  if (!fbToken && !igToken && !metaUserToken) {
    throw new Error('Facebook / Instagram are not connected yet. Authorize at /auth/meta first.');
  }

  const results = {
    instagram: { scanned: 0, added: 0, pages: 0 },
    facebook: { scanned: 0, added: 0, pages: 0 }
  };

  const center = await get('SELECT id, name, instagram_handle, instagram_url, facebook_handle FROM centers WHERE id = ?', [centerId]);
  const matchedPage = await findManagedPageForCenter(center, metaUserToken);

  if (matchedPage) {
    results.matchedPage = matchedPage.name;
    const pageToken = matchedPage.access_token || fbToken?.access_token;
    const pageIgId = matchedPage.instagram_business_account?.id;
    if (pageIgId && pageToken) {
      try {
        results.instagram = await syncInstagramBackfill(pageIgId, pageToken, { centerId, incrementalOnly });
        results.instagram.actor = matchedPage.instagram_business_account?.username || pageIgId;
        results.instagram.mode = 'own_media';
      } catch (igErr) {
        console.warn('Instagram sync warning:', igErr.message);
        results.instagram = { scanned: 0, added: 0, pages: 0, error: igErr.message };
      }
    }
    if (matchedPage.id && pageToken) {
      results.facebook = await syncFacebookBackfill(matchedPage.id, pageToken, { centerId, incrementalOnly });
    }
    return results;
  }

  // If this is not the primary center (id 1), do not overwrite it with Madurai's Page posts
  if (Number(centerId) !== 1) {
    return {
      instagram: { scanned: 0, added: 0, pages: 0, error: 'No matching Facebook Page or linked Instagram found for this center in your connected Facebook account.' },
      facebook: { scanned: 0, added: 0, pages: 0 }
    };
  }

  const discoveryUser =
    process.env.INSTAGRAM_DISCOVERY_USERNAME ||
    String(center?.instagram_handle || '').replace(/^@/, '').trim() ||
    'the._gowthxm';

  // Prefer Business Discovery for configured public IG (e.g. the._gowthxm).
  // If the linked Page IG is already that account, sync its own media directly.
  try {
    const actor = await resolveInstagramActor(fbToken?.access_token || igToken?.access_token);
    const actorUser = String(actor?.igUsername || '').replace(/^@/, '').trim().toLowerCase();
    const wantUser = String(discoveryUser || '').replace(/^@/, '').trim().toLowerCase();
    if (actor?.igId && actorUser && wantUser && actorUser === wantUser) {
      results.instagram = await syncInstagramBackfill(actor.igId, actor.token, { centerId, incrementalOnly });
      results.instagram.actor = actor.igUsername || actor.igId;
      results.instagram.username = actorUser;
      results.instagram.mode = 'own_media';
    } else if (actor?.igId) {
      try {
        results.instagram = await syncInstagramBusinessDiscovery(
          actor.igId,
          actor.token,
          discoveryUser,
          { centerId, incrementalOnly }
        );
        results.instagram.actor = actor.igUsername || actor.igId;
        results.instagram.mode = 'business_discovery';
      } catch (bdErr) {
        console.warn('Business Discovery unavailable, falling back to own IG media:', bdErr.message);
        results.instagram = await syncInstagramBackfill(actor.igId, actor.token, { centerId, incrementalOnly });
        results.instagram.actor = actor.igUsername || actor.igId;
        results.instagram.mode = 'own_media';
      }
    } else if (igToken && igToken.account_id && igToken.access_token) {
      results.instagram = await syncInstagramBackfill(igToken.account_id, igToken.access_token, { centerId, incrementalOnly });
      results.instagram.mode = 'own_media';
    } else {
      results.instagram = {
        scanned: 0,
        added: 0,
        pages: 0,
        error: 'No Instagram Business account linked to any managed Facebook Page. Reconnect /auth/meta and select an IG account (can be any Page IG) so Business Discovery can fetch @' + discoveryUser
      };
    }
  } catch (igErr) {
    console.warn('Instagram sync warning:', igErr.message);
    results.instagram = { scanned: 0, added: 0, pages: 0, error: igErr.message };
  }

  if (fbToken && fbToken.account_id && fbToken.access_token) {
    results.facebook = await syncFacebookBackfill(fbToken.account_id, fbToken.access_token, { centerId, incrementalOnly });
  }

  return results;
}

async function resolveCenterIdForLocation(location, fallbackCenterId = 1) {
  const placeId = location?.metadata?.placeId;
  if (placeId) {
    const byPlace = await get('SELECT id FROM centers WHERE google_place_id = ?', [placeId]);
    if (byPlace) return byPlace.id;
  }
  const title = String(location?.title || '').trim().toLowerCase();
  if (title) {
    const allCenters = await all('SELECT id, name, slug FROM centers');
    const matched = allCenters.find(c =>
      title.includes(String(c.name || '').toLowerCase()) ||
      String(c.name || '').toLowerCase().includes(title)
    );
    if (matched) return matched.id;
  }
  return fallbackCenterId;
}

async function syncGoogleBusinessReviews({ targetCenterId = null, incrementalOnly = false } = {}) {
  const accessToken = await getValidGoogleAccessToken();

  const accountsResp = await fetch('https://mybusinessaccountmanagement.googleapis.com/v1/accounts', {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  const accountsData = await accountsResp.json();
  if (!accountsResp.ok || accountsData.error) {
    throw new Error(accountsData?.error?.message || `Google Accounts API HTTP ${accountsResp.status}`);
  }

  const accounts = Array.isArray(accountsData.accounts) ? accountsData.accounts : [];
  if (accounts.length === 0) {
    throw new Error('No Google Business Profile accounts found for the authorized Google user.');
  }

  const colors = ['#04724d', '#d32f2f', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899'];
  let totalSynced = 0;
  let locationsProcessed = 0;
  let lastRating = null;
  let lastTotalCount = null;

  for (const acc of accounts) {
    const accountName = acc.name; // "accounts/{accountId}"
    const locResp = await fetch(
      `https://mybusinessbusinessinformation.googleapis.com/v1/${accountName}/locations?readMask=name,title,storeCode,metadata`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const locData = await locResp.json();
    if (!locResp.ok || locData.error) {
      throw new Error(locData?.error?.message || `Google Locations API HTTP ${locResp.status}`);
    }

    const locations = Array.isArray(locData.locations) ? locData.locations : [];
    for (const loc of locations) {
      const centerId = await resolveCenterIdForLocation(loc, targetCenterId || 1);
      if (targetCenterId && centerId !== Number(targetCenterId)) continue;

      const locSegment = loc.name.startsWith('locations/') ? loc.name : `locations/${loc.name}`;
      const baseReviewsUrl = `https://mybusiness.googleapis.com/v4/${accountName}/${locSegment}/reviews?pageSize=50${incrementalOnly ? '&orderBy=updateTime%20desc' : ''}`;

      let pageToken = null;
      let pageCount = 0;
      let stopEarly = false;

      do {
        pageCount++;
        const url = pageToken ? `${baseReviewsUrl}&pageToken=${encodeURIComponent(pageToken)}` : baseReviewsUrl;
        const revResp = await fetch(url, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        const revData = await revResp.json();
        if (!revResp.ok || revData.error) {
          throw new Error(revData?.error?.message || `Google Reviews v4 API HTTP ${revResp.status}`);
        }

        if (typeof revData.averageRating === 'number') {
          lastRating = revData.averageRating;
        }
        if (typeof revData.totalReviewCount === 'number') {
          lastTotalCount = revData.totalReviewCount;
        }

        const pageReviews = Array.isArray(revData.reviews) ? revData.reviews : [];
        for (const r of pageReviews) {
          const reviewId = r.reviewId || r.name;
          if (!reviewId) continue;

          if (incrementalOnly && r.updateTime) {
            const existing = await get('SELECT updated_at FROM google_reviews WHERE review_id = ?', [reviewId]);
            if (existing && existing.updated_at === r.updateTime) {
              stopEarly = true;
              break;
            }
          }

          const reviewerName = r.reviewer?.displayName || 'Google Reviewer';
          const photoUrl = r.reviewer?.profilePhotoUrl || '';
          const starRating = normalizeStarRating(r.starRating);
          const comment = r.comment || '';
          const replyComment = r.reviewReply?.comment || null;
          const replyUpdatedAt = r.reviewReply?.updateTime || null;
          const createdAt = r.createTime || new Date().toISOString();
          const updatedAt = r.updateTime || createdAt;

          await run(
            `INSERT INTO google_reviews (
              center_id, review_id, reviewer_name, reviewer_photo_url, star_rating, comment, reply_comment, reply_updated_at, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(review_id) DO UPDATE SET
              reviewer_name = excluded.reviewer_name,
              reviewer_photo_url = excluded.reviewer_photo_url,
              star_rating = excluded.star_rating,
              comment = excluded.comment,
              reply_comment = excluded.reply_comment,
              reply_updated_at = excluded.reply_updated_at,
              updated_at = excluded.updated_at`,
            [centerId, reviewId, reviewerName, photoUrl, starRating, comment, replyComment, replyUpdatedAt, createdAt, updatedAt]
          );

          // Mirror to `reviews` table for unified center queries
          const existingMirror = await get('SELECT id FROM reviews WHERE google_review_id = ?', [reviewId]);
          const bg = colors[reviewerName.length % colors.length];
          const displayDate = formatDisplayDate(createdAt);
          if (existingMirror) {
            await run(
              `UPDATE reviews SET author_name = ?, rating = ?, review_text = ?, published_at = ?, profile_photo_url = ?, synced_at = CURRENT_TIMESTAMP WHERE id = ?`,
              [reviewerName, starRating, comment, displayDate, photoUrl, existingMirror.id]
            );
          } else {
            await run(
              `INSERT INTO reviews (
                center_id, google_review_id, author_name, role, rating, review_text, published_at, profile_photo_url, avatar_bg, is_verified, source, synced_at
              ) VALUES (?, ?, ?, 'Google Review', ?, ?, ?, ?, ?, 1, 'google_gbp', CURRENT_TIMESTAMP)`,
              [centerId, reviewId, reviewerName, starRating, comment, displayDate, photoUrl, bg]
            );
          }

          totalSynced++;
        }

        if (stopEarly) break;
        pageToken = revData.nextPageToken || null;
        if (pageToken) await sleep(250);
      } while (pageToken && pageCount < 100);

      if (lastRating !== null || lastTotalCount !== null) {
        await run(
          'UPDATE centers SET rating = COALESCE(?, rating), review_count = COALESCE(?, review_count), updated_at = CURRENT_TIMESTAMP WHERE id = ?',
          [lastRating, lastTotalCount, centerId]
        );
      }
      locationsProcessed++;
    }
  }

  return { locationsProcessed, totalSynced, averageRating: lastRating, totalReviewCount: lastTotalCount };
}

module.exports = {
  saveOAuthToken,
  getOAuthToken,
  getValidGoogleAccessToken,
  syncGoogleBusinessReviews,
  syncMetaSocialPosts,
  mirrorMediaFiles
};
