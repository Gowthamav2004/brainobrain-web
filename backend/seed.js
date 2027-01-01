const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { get, run, all, migrate } = require('./db');
const { hashPassword } = require('./auth');

const MASTER_EMAIL = process.env.MASTER_ADMIN_EMAIL || 'master@brainobrain.local';
const MASTER_PASSWORD = process.env.MASTER_ADMIN_PASSWORD || 'MasterAdmin123!';

async function seed() {
  console.log('Starting migration & seed...');
  await migrate();

  // 1. Ensure Master Admin
  const existingMaster = await get('SELECT id FROM users WHERE email = ?', [MASTER_EMAIL]);
  let masterId;
  if (!existingMaster) {
    const passwordHash = await hashPassword(MASTER_PASSWORD);
    const res = await run(
      'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
      [MASTER_EMAIL, passwordHash, 'Master Admin', 'MASTER_ADMIN']
    );
    masterId = res.lastID;
    console.log(`Created Master Admin: ${MASTER_EMAIL}`);
  } else {
    masterId = existingMaster.id;
  }

  // Also ensure legacy admin user
  const legacyAdmin = await get('SELECT id FROM users WHERE email = ?', ['admin@brainobrain.local']);
  if (!legacyAdmin) {
    const passwordHash = await hashPassword('admin123');
    await run(
      'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
      ['admin@brainobrain.local', passwordHash, 'Administrator', 'MASTER_ADMIN']
    );
  }

  // 2. Seed Site Settings
  const defaultSettings = {
    phone: '9600001600',
    email: 'brainobrainmadurai@gmail.com',
    address_line1: "St.Mary's Loyala Complex, Indian Overseas Bank Upstairs",
    address_line2: 'East Veli St, New Mahalipatti Road',
    city: 'Madurai',
    pincode: '625001',
    whatsapp: '919600001600',
    whatsapp_chat_url: 'https://wa.me/919600001600?text=Hello%20Brainobrain%20Madurai%2C%20I%20would%20like%20to%20know%20more%20about%20Admissions%20and%20Demo%20Classes.',
    instagram_url: 'https://www.instagram.com/brainobrain_madurai/?hl=en',
    instagram_handle: '@brainobrain_madurai',
    instagram_followers: '744+',
    facebook_url: 'https://www.facebook.com/brainobrainmadurai',
    facebook_handle: 'Brainobrain Madurai',
    facebook_likes: '1.2K+',
    google_maps_link: 'https://maps.app.goo.gl/AkX4CykFDXDVqS6Z7',
    google_maps_embed: 'https://maps.google.com/maps?q=East+Veli+Street,+New+Mahalipatti+Road,+Madurai+-+625001&t=&z=15&ie=UTF8&iwloc=&output=embed',
    site_title: 'Brainobrain Madurai',
    logo_url: '/logo.png'
  };

  for (const [key, val] of Object.entries(defaultSettings)) {
    await run(
      `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(key) DO UPDATE SET value = ?`,
      [key, val, val]
    );
  }
  console.log('Seeded site settings.');

  // 3. Load and Seed Centers from centersData.js
  const centersModule = await import('../src/data/centersData.js');
  const { centersData, districtsList } = centersModule;

  // Seed Districts
  for (let i = 0; i < districtsList.length; i++) {
    const dName = districtsList[i];
    await run(
      `INSERT INTO districts (name, sort_order, is_active) VALUES (?, ?, 1)
       ON CONFLICT(name) DO UPDATE SET sort_order = ?`,
      [dName, i, i]
    );
  }
  console.log(`Seeded ${districtsList.length} districts.`);

  // Seed Centers
  for (let i = 0; i < centersData.length; i++) {
    const c = centersData[i];
    const slug = c.id;

    let centerRow = await get('SELECT id FROM centers WHERE slug = ?', [slug]);
    let centerId;

    const highlightsJson = JSON.stringify(c.highlights || []);
    const batchesJson = JSON.stringify(c.batches || []);

    if (!centerRow) {
      const res = await run(
        `INSERT INTO centers (
          name, slug, short_name, tagline, marker, city, district, address, pincode,
          phone, phone_display, whatsapp, whatsapp_number, email, status_text, timings,
          map_link, map_embed_url, rating, review_count, google_review_link,
          google_business_name, whatsapp_chat_url, instagram_url, instagram_handle,
          instagram_followers, facebook_url, facebook_handle, facebook_likes,
          head_trainer, about, highlights, batches, sort_order, is_featured, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          c.name,
          slug,
          c.shortName || c.name,
          c.tagline || '',
          c.marker || String.fromCharCode(65 + i),
          c.district || 'Madurai',
          c.district || 'Madurai',
          c.address || '',
          '625001',
          c.phone || '',
          c.phoneDisplay || c.phone || '',
          c.whatsapp || '',
          c.whatsapp || '',
          c.email || '',
          c.status || 'Opens 9 AM',
          c.timing || '',
          c.mapLink || '',
          c.mapEmbed || '',
          Number(c.rating) || 4.9,
          Number(c.reviewCount) || 10,
          c.googleReviewLink || '',
          c.googleBusinessName || c.name,
          c.social?.whatsapp || '',
          c.social?.instagram || '',
          c.social?.instagramHandle || '',
          c.social?.followers || '',
          c.social?.facebook || '',
          c.social?.facebookHandle || '',
          c.social?.facebookLikes || '',
          c.headTrainer || '',
          c.about || '',
          highlightsJson,
          batchesJson,
          i,
          i === 0 ? 1 : 0
        ]
      );
      centerId = res.lastID;
      console.log(`Created Center: ${c.name} (${slug})`);
    } else {
      centerId = centerRow.id;
    }

    // Seed Reviews for this center
    if (Array.isArray(c.reviews)) {
      for (const r of c.reviews) {
        const reviewExists = await get(
          'SELECT id FROM reviews WHERE center_id = ? AND author_name = ?',
          [centerId, r.author]
        );
        if (!reviewExists) {
          await run(
            `INSERT INTO reviews (
              center_id, google_review_id, author_name, role, rating, review_text, published_at, avatar_bg, is_verified, likes, is_hidden, source
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'seed')`,
            [
              centerId,
              `seed-${slug}-${r.id}`,
              r.author,
              r.role || 'Parent',
              Number(r.rating) || 5,
              r.comment,
              r.date || 'Recently',
              r.avatarBg || '#04724d',
              r.verified ? 1 : 0,
              r.likes || 0
            ]
          );
        }
      }
    }

    // Seed Social Posts for this center
    if (Array.isArray(c.socialPosts)) {
      for (const sp of c.socialPosts) {
        const postExists = await get(
          'SELECT id FROM social_posts WHERE center_id = ? AND caption = ?',
          [centerId, sp.caption]
        );
        if (!postExists) {
          await run(
            `INSERT INTO social_posts (
              center_id, platform, image_url, caption, post_url, likes, comments, shares, post_date, sort_order, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1)`,
            [
              centerId,
              sp.platform || 'instagram',
              sp.image || '',
              sp.caption || '',
              sp.url || '',
              Number(sp.likes) || 0,
              Number(sp.comments) || 0,
              Number(sp.shares) || 0,
              sp.date || 'Recently'
            ]
          );
        }
      }
    }
  }

  // 4. Seed FAQs
  const defaultFaqs = [
    {
      q: 'What is the ideal age for a child to join Brainobrain?',
      a: 'Children between the ages of 4 and 14 years can join. We have specialized modules: Little Bobs (4–6 years) and Brainobrain Abacus (7–14 years).'
    },
    {
      q: 'How does Brainobrain improve math and concentration?',
      a: 'Brainobrain integrates mental abacus calculation with Neuro-Linguistic Programming (NLP) and Brain Gym exercises to activate both the left and right hemispheres of the brain.'
    },
    {
      q: 'What is the batch size and duration of classes?',
      a: 'Classes are conducted once a week for 2 hours (either Saturday or Sunday) with an optimal batch size of 12-15 students to ensure individual personal attention.'
    },
    {
      q: 'How do I start a Brainobrain franchise center?',
      a: 'You can submit your application on our Franchising page or directly call our regional office at +91 96000 01600. Comprehensive training and marketing support are provided.'
    },
    {
      q: 'Are certificates provided upon completing levels?',
      a: 'Yes, international certificates are awarded upon successful completion of each level, following a structured evaluation process.'
    }
  ];

  for (let i = 0; i < defaultFaqs.length; i++) {
    const f = defaultFaqs[i];
    const exists = await get('SELECT id FROM faqs WHERE question = ?', [f.q]);
    if (!exists) {
      await run(
        'INSERT INTO faqs (question, answer, sort_order, is_active) VALUES (?, ?, ?, 1)',
        [f.q, f.a, i]
      );
    }
  }
  console.log('Seeded FAQs.');

  // 5. Seed Awards (from src/data/awardsData.js)
  const { awardsCatalog } = await import('../src/data/awardsData.js');
  await run(
    `DELETE FROM awards WHERE title IN (
      'Guinness World Record Holder',
      'Best International Children Academy',
      'Excellence in Skill Education'
    )`
  );
  for (let i = 0; i < awardsCatalog.length; i++) {
    const a = awardsCatalog[i];
    const exists = await get('SELECT id FROM awards WHERE title = ?', [a.title]);
    if (!exists) {
      await run(
        'INSERT INTO awards (title, award_date, description, icon, image_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)',
        [a.title, a.date || '', a.description || '', 'Award', a.image || '', i]
      );
    } else {
      await run(
        `UPDATE awards SET
          award_date = ?,
          description = ?,
          image_url = COALESCE(NULLIF(image_url, ''), ?),
          sort_order = ?
        WHERE id = ?`,
        [a.date || '', a.description || '', a.image || '', i, exists.id]
      );
    }
  }
  console.log(`Seeded ${awardsCatalog.length} real awards.`);

  // 6. Seed Eminent Personalities & Student Testimonials (from src/data/homeShowcaseData.js)
  const { eminentPersonalities, studentTestimonials } = await import('../src/data/homeShowcaseData.js');
  for (let i = 0; i < eminentPersonalities.length; i++) {
    const p = eminentPersonalities[i];
    const exists = await get('SELECT id FROM eminent_personalities WHERE name = ?', [p.name]);
    if (!exists) {
      await run(
        'INSERT INTO eminent_personalities (name, role, image_url, quote, sort_order, is_active) VALUES (?, ?, ?, ?, ?, 1)',
        [p.name, p.role || '', p.image || '', p.quote || '', i]
      );
    }
  }
  console.log(`Seeded ${eminentPersonalities.length} eminent personalities.`);

  for (let i = 0; i < studentTestimonials.length; i++) {
    const t = studentTestimonials[i];
    const exists = await get('SELECT id FROM student_testimonials WHERE name = ?', [t.name]);
    if (!exists) {
      await run(
        'INSERT INTO student_testimonials (name, role, avatar_url, quote, rating, sort_order, is_active) VALUES (?, ?, ?, ?, 5, ?, 1)',
        [t.name, t.role || 'Student', t.avatar || '', t.quote || '', i]
      );
    }
  }
  console.log(`Seeded ${studentTestimonials.length} student testimonials.`);

  // 7. Seed Real Blog Posts (from src/data/blogsData.js) & Sample Event
  const { blogsCatalog } = await import('../src/data/blogsData.js');
  const maduraiCenter = await get('SELECT id FROM centers WHERE slug = ?', ['brainobrain-madurai']);
  await run("DELETE FROM blog_posts WHERE slug IN ('unlocking-genius-mind', 'welcome')");

  for (let i = 0; i < blogsCatalog.length; i++) {
    const b = blogsCatalog[i];
    const blogExists = await get('SELECT id FROM blog_posts WHERE slug = ?', [b.id]);
    if (!blogExists) {
      await run(
        `INSERT INTO blog_posts (
          center_id, title, slug, excerpt, body_html, cover_image_url, status, sort_order, seo_title, seo_description, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?)`,
        [
          maduraiCenter ? maduraiCenter.id : null,
          b.title,
          b.id,
          b.excerpt || '',
          b.content || '',
          b.cover_image_url || '',
          i + 1,
          b.title,
          b.excerpt || '',
          masterId
        ]
      );
    }
  }
  console.log(`Seeded ${blogsCatalog.length} real blog posts.`);

  if (maduraiCenter) {
    const eventExists = await get('SELECT id FROM events WHERE slug = ?', ['regional-abacus-championship-2026']);
    if (!eventExists) {
      await run(
        `INSERT INTO events (
          center_id, title, slug, starts_at, ends_at, venue, banner_url, description, status, seo_title, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?)`,
        [
          maduraiCenter.id,
          'Annual Regional Abacus & Mental Arithmetic Championship 2026',
          'regional-abacus-championship-2026',
          '2026-12-15 09:30:00',
          '2026-12-15 16:30:00',
          "St.Mary's Loyala Auditorium, Madurai",
          '/carousel_2.jpg',
          'Over 1,200 students from all regional centers compete in 3-minute flash arithmetic drills, abacus speed tests, and stage confidence demonstrations.',
          'Annual Regional Abacus Championship 2026',
          masterId
        ]
      );
    }
  }

  console.log('Seed completed successfully!');
}

if (require.main === module) {
  seed()
    .then(() => {
      console.log('Done!');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seed };
