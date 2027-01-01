/**
 * One-shot: seed real Google Maps reviews scraped for Madurai (center_id=1)
 * as source=google_places so the live-reviews slider can show them immediately
 * while GBP QPM / Places Legacy allowlisting is pending.
 */
require('dotenv').config();
const { run, get, migrate } = require('./db');

const CENTER_ID = 1;
const RATING = 4.8;
const REVIEW_COUNT = 1010;

const reviews = [
  {
    author: 'muthulakshmi lakshmi',
    rating: 5,
    relativeTime: '4 months ago',
    text: `Dear Ma'am,
Thank you so much for your dedication, patience, and continuous support. My daughter won a Gold Medal, and my son became a Champion in the Abacus exam. This achievement would not have been possible without your guidance.
You patiently explained every concept again and again until they understood, and your encouragement gave them the confidence to perform well. We are truly grateful for all your hard work and care.
Thank you once again for being such a wonderful teacher. We sincerely appreciate everything you have done for our children. We are proud to have you as their teacher.`
  },
  {
    author: 'Sathyaa Sree',
    rating: 5,
    relativeTime: '4 months ago',
    text: `My daughter has been attending Brainobrain Abacus classes for the past 7 months, and we are very happy with her progress. The teachers are patient, supportive, and motivate every child to do their best. Yesterday, she participated in the competition and became the Champion. We are extremely proud of her achievement and sincerely thank our trainer, Shanmugapriya Ma'am, for her guidance, encouragement, and dedication. I highly recommend the Brainobrain Centre, Thavittusanthai, Madurai, to all parents who want to improve their child's confidence and mental math skills.`
  },
  {
    author: 'Lakshmi Murugan',
    rating: 5,
    relativeTime: '4 months ago',
    text: `My daughter has shown remarkable improvement since joining Braino Brain, especially in Mathematics. Her mental calculation skills have improved significantly, and she is now able to solve math problems with much more confidence. Seeing this progress has made us very happy and proud.

I would like to express my heartfelt thanks to Dhanam Ma'am and the entire Braino Brain team for their dedication, patience, and continuous encouragement. Their teaching methods have helped my daughter build strong math skills and greater confidence.

She is still working on improving her speed, and I am confident that once she does, she will excel in competitions and achieve even greater success.

I highly recommend Braino Brain to every parent who wants to strengthen their child's mental math abilities and overall confidence. A special thank you to Dhanam Ma'am for her wonderful guidance and support!`
  },
  {
    author: 'Rama Lakshmi',
    rating: 5,
    relativeTime: '4 months ago',
    text: `The Brain-O-Brain competition was very well organized and conducted professionally. It provided children with a great opportunity to improve their mental math, concentration, confidence, and speed. The event was encouraging, and the staff and volunteers were helpful and supportive throughout the competition.

The venue and arrangements were good, and the competition was conducted smoothly.

Overall, it was an excellent and motivating event. Thank you to the organizers for conducting such a wonderful competition.`
  },
  {
    author: 'dhahira syeed',
    rating: 5,
    relativeTime: '4 months ago',
    text: `Thank you so much for conducting the Brainobrain Fest. My son Abdul Baseer participated and he was so happy. He is our little champion ❤️

One small request:
When the trophies were given, I couldn't take a solo photo with my son. Also, many of us come from other districts and travel a lot. If possible, can we do the prize distribution a little earlier next time, maybe before the dance? It will be very helpful for parents.

Thavittusandhai shamuga priya mam, you teach the kids with great patience and make learning so joyful. Baseer becoming a champion is also because of your guidance. We are truly grateful to you.

Brainobrain is building confident and smart kids. We are proud to be a part of it.`
  },
  {
    author: 'Prabhakar Pandian',
    rating: 4,
    relativeTime: '4 months ago',
    text: `It's very exitment and fabulous. It is an amazing experience for my daughter and especially for me. It was very colorful and thousands of children were participated from southern district in the abacaus competition. It will give confident and motivation to every children... I wish you all your teams and organizer and thank you to the brainobrain thavuttuchandai branch faculty and sir...🙏🙏🙏`
  },
  {
    author: 'Hemalatha Jeyamurugan',
    rating: 5,
    relativeTime: '4 months ago',
    text: `My son has improve the focus and speed as much as fast before. He got more confident to get the champion. Vishalini mam teaches very clearly and clarity even when we ask again and again.school maths also get much more improvement after the joining of Brain o Brain.`
  },
  {
    author: 'jovana janet',
    rating: 5,
    relativeTime: '4 months ago',
    text: `Brainobrain Regional competition was well organized and enjoyable event. Children from different places participated with enthusiasm, solving problems quickly and accurately. It was a memorable event that encouraged learning, confidence and heathy competition.Also many of the children got prizes.`
  },
  {
    author: 'Aishwarya',
    rating: 5,
    relativeTime: 'Edited 4 months ago',
    text: `My son first level complete, and participate this competition to win gold topper. and many time helpful and your kindness thank you so much parameshwari and varshini mam. happy my family thank you for all staffs.`
  },
  {
    author: 'Selvi B',
    rating: 5,
    relativeTime: '4 months ago',
    text: `He is doing great in abacus. His calculation speed and focus have improved a lot.
We are very happy with his progress. Abacus has boosted his confidence in maths. Thank you.`
  }
];

(async () => {
  await migrate();

  await run(
    `UPDATE centers SET rating = ?, review_count = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [RATING, REVIEW_COUNT, CENTER_ID]
  );

  // Hide prior Places/manual scrape rows so we don't double-show
  await run(
    `UPDATE reviews SET is_hidden = 1
     WHERE center_id = ? AND source IN ('google_places', 'google', 'google_maps_scrape') AND is_hidden = 0`,
    [CENTER_ID]
  );

  let inserted = 0;
  for (const rev of reviews) {
    const revId = `maps-scrape-${CENTER_ID}-${rev.author.toLowerCase().replace(/\s+/g, '-').slice(0, 24)}`;
    const existing = await get(
      'SELECT id FROM reviews WHERE center_id = ? AND google_review_id = ?',
      [CENTER_ID, revId]
    );
    if (existing) {
      await run(
        `UPDATE reviews SET is_hidden = 0, rating = ?, review_text = ?, published_at = ?, source = 'google_places', synced_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [rev.rating, rev.text, rev.relativeTime, existing.id]
      );
    } else {
      await run(
        `INSERT INTO reviews (
          center_id, google_review_id, author_name, role, rating, review_text, published_at, avatar_bg, is_verified, source, synced_at
        ) VALUES (?, ?, ?, 'Google Review', ?, ?, ?, '#04724d', 1, 'google_places', CURRENT_TIMESTAMP)`,
        [CENTER_ID, revId, rev.author, rev.rating, rev.text, rev.relativeTime]
      );
    }
    inserted++;
  }

  const count = await get(
    `SELECT COUNT(*) as n FROM reviews WHERE center_id = ? AND source = 'google_places' AND is_hidden = 0`,
    [CENTER_ID]
  );
  const center = await get(`SELECT id, slug, rating, review_count FROM centers WHERE id = ?`, [CENTER_ID]);
  console.log(JSON.stringify({ inserted, livePlaces: count?.n, center }, null, 2));
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
