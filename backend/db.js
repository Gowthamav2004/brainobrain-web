const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = process.env.DB_PATH || path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
  }
});

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

const statements = [
  `CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    city TEXT,
    address TEXT,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'new',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS content (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('MASTER_ADMIN', 'CENTER_ADMIN', 'CONTENT_EDITOR')),
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS centers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    short_name TEXT,
    tagline TEXT,
    marker TEXT,
    city TEXT,
    district TEXT,
    address TEXT,
    pincode TEXT,
    phone TEXT,
    phone_display TEXT,
    whatsapp TEXT,
    whatsapp_number TEXT,
    email TEXT,
    status_text TEXT,
    timings TEXT,
    lat REAL,
    lng REAL,
    map_link TEXT,
    map_embed_url TEXT,
    rating REAL DEFAULT 4.9,
    review_count INTEGER DEFAULT 0,
    google_review_link TEXT,
    google_business_name TEXT,
    google_location_id TEXT,
    google_place_id TEXT,
    whatsapp_chat_url TEXT,
    instagram_url TEXT,
    instagram_handle TEXT,
    instagram_followers TEXT,
    facebook_url TEXT,
    facebook_handle TEXT,
    facebook_likes TEXT,
    youtube_url TEXT,
    youtube_handle TEXT,
    head_trainer TEXT,
    about TEXT,
    highlights TEXT,
    batches TEXT,
    seo_title TEXT,
    seo_description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_featured INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    requires_approval INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS center_admins (
    user_id INTEGER NOT NULL,
    center_id INTEGER NOT NULL,
    PRIMARY KEY (user_id, center_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (center_id) REFERENCES centers(id)
  )`,
  `CREATE TABLE IF NOT EXISTS instructors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    center_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    bio TEXT,
    photo_url TEXT,
    FOREIGN KEY (center_id) REFERENCES centers(id)
  )`,
  `CREATE TABLE IF NOT EXISTS center_programs (
    center_id INTEGER NOT NULL,
    program_key TEXT NOT NULL,
    PRIMARY KEY (center_id, program_key),
    FOREIGN KEY (center_id) REFERENCES centers(id)
  )`,
  `CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    center_id INTEGER,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    starts_at TEXT,
    ends_at TEXT,
    venue TEXT,
    banner_url TEXT,
    description TEXT,
    registration_url TEXT,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'pending', 'published', 'archived')),
    seo_title TEXT,
    seo_description TEXT,
    created_by INTEGER,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (center_id) REFERENCES centers(id)
  )`,
  `CREATE TABLE IF NOT EXISTS blog_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    center_id INTEGER,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    excerpt TEXT,
    body_html TEXT,
    cover_image_url TEXT,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'pending', 'published', 'archived')),
    seo_title TEXT,
    seo_description TEXT,
    created_by INTEGER,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (center_id) REFERENCES centers(id)
  )`,
  `CREATE TABLE IF NOT EXISTS gallery_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    center_id INTEGER,
    image_url TEXT NOT NULL,
    caption TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'pending', 'published', 'archived')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (center_id) REFERENCES centers(id)
  )`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    center_id INTEGER NOT NULL,
    google_review_id TEXT,
    author_name TEXT NOT NULL,
    role TEXT,
    rating REAL NOT NULL DEFAULT 5,
    review_text TEXT NOT NULL,
    published_at TEXT,
    profile_photo_url TEXT,
    avatar_bg TEXT,
    is_verified INTEGER NOT NULL DEFAULT 1,
    likes INTEGER NOT NULL DEFAULT 0,
    is_hidden INTEGER NOT NULL DEFAULT 0,
    source TEXT NOT NULL DEFAULT 'manual',
    synced_at TEXT,
    FOREIGN KEY (center_id) REFERENCES centers(id)
  )`,
  `CREATE TABLE IF NOT EXISTS social_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    center_id INTEGER NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('instagram', 'facebook', 'youtube', 'twitter')),
    image_url TEXT,
    caption TEXT,
    post_url TEXT,
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    shares INTEGER DEFAULT 0,
    post_date TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (center_id) REFERENCES centers(id)
  )`,
  `CREATE TABLE IF NOT EXISTS faqs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS awards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    award_date TEXT,
    description TEXT,
    icon TEXT,
    image_url TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS eminent_personalities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT,
    image_url TEXT,
    quote TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS student_testimonials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'Student',
    avatar_url TEXT,
    quote TEXT NOT NULL,
    rating INTEGER NOT NULL DEFAULT 5,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS districts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    map_embed_url TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    center_id INTEGER,
    parent_name TEXT,
    child_name TEXT,
    child_age TEXT,
    phone TEXT,
    email TEXT,
    preferred_time TEXT,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'enrolled', 'closed')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (center_id) REFERENCES centers(id)
  )`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_id INTEGER,
    action TEXT NOT NULL,
    entity_type TEXT,
    entity_id TEXT,
    center_id INTEGER,
    metadata TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS oauth_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider TEXT NOT NULL CHECK (provider IN ('google', 'instagram', 'facebook')),
    account_id TEXT NOT NULL DEFAULT '',
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    expires_at TEXT,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(provider, account_id)
  )`,
  `CREATE TABLE IF NOT EXISTS google_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    center_id INTEGER NOT NULL DEFAULT 1,
    review_id TEXT NOT NULL UNIQUE,
    reviewer_name TEXT NOT NULL,
    reviewer_photo_url TEXT,
    star_rating INTEGER NOT NULL DEFAULT 5,
    comment TEXT,
    reply_comment TEXT,
    reply_updated_at TEXT,
    created_at TEXT,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (center_id) REFERENCES centers(id)
  )`
];

async function addColumnIfNotExists(tableName, columnName, columnDef) {
  try {
    const columns = await all(`PRAGMA table_info(${tableName})`);
    const exists = columns.some((col) => col.name === columnName);
    if (!exists) {
      await run(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef}`);
    }
  } catch (err) {
    // Ignore migration column error if table doesn't exist yet or column exists
  }
}

let migrating = null;

async function migrate() {
  if (migrating) return migrating;
  migrating = (async () => {
    await run('PRAGMA foreign_keys = OFF');
    for (const sql of statements) {
      await run(sql);
    }

    // Incremental column additions for pre-existing tables:
    const centerCols = [
      ['short_name', 'TEXT'],
      ['tagline', 'TEXT'],
      ['marker', 'TEXT'],
      ['phone_display', 'TEXT'],
      ['whatsapp_number', 'TEXT'],
      ['status_text', 'TEXT'],
      ['map_link', 'TEXT'],
      ['map_embed_url', 'TEXT'],
      ['rating', 'REAL DEFAULT 4.9'],
      ['review_count', 'INTEGER DEFAULT 0'],
      ['google_review_link', 'TEXT'],
      ['google_business_name', 'TEXT'],
      ['whatsapp_chat_url', 'TEXT'],
      ['instagram_handle', 'TEXT'],
      ['facebook_handle', 'TEXT'],
      ['instagram_followers', 'TEXT'],
      ['facebook_likes', 'TEXT'],
      ['youtube_url', 'TEXT'],
      ['youtube_handle', 'TEXT'],
      ['head_trainer', 'TEXT'],
      ['highlights', 'TEXT'],
      ['batches', 'TEXT'],
      ['sort_order', 'INTEGER DEFAULT 0'],
      ['is_featured', 'INTEGER DEFAULT 0']
    ];
    for (const [col, def] of centerCols) {
      await addColumnIfNotExists('centers', col, def);
    }

    const reviewCols = [
      ['role', 'TEXT'],
      ['avatar_bg', 'TEXT'],
      ['is_verified', 'INTEGER DEFAULT 1'],
      ['likes', 'INTEGER DEFAULT 0']
    ];
    for (const [col, def] of reviewCols) {
      await addColumnIfNotExists('reviews', col, def);
    }

    const socialCols = [
      ['post_id', 'TEXT'],
      ['media_type', "TEXT DEFAULT 'IMAGE'"],
      ['permalink', 'TEXT'],
      ['local_media_urls', 'TEXT'],
      ['published_at', 'TEXT']
    ];
    for (const [col, def] of socialCols) {
      await addColumnIfNotExists('social_posts', col, def);
    }
    try {
      await run('CREATE UNIQUE INDEX IF NOT EXISTS idx_social_posts_post_id ON social_posts(post_id) WHERE post_id IS NOT NULL');
    } catch (e) {}

    await addColumnIfNotExists('contacts', 'status', "TEXT NOT NULL DEFAULT 'new'");
    await addColumnIfNotExists('contacts', 'enquiry_type', "TEXT NOT NULL DEFAULT 'franchise'");
    await addColumnIfNotExists('awards', 'award_date', 'TEXT');
    await addColumnIfNotExists('blog_posts', 'sort_order', 'INTEGER DEFAULT 0');

    await run('PRAGMA foreign_keys = ON');
  })();
  return migrating;
}

module.exports = { db, dbPath, run, get, all, migrate };
