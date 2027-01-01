const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { get, run, migrate } = require('./db');

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }

  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((cells) => cells.some((cell) => String(cell).trim() !== ''));
}

async function importCenters(csvPath) {
  await migrate();
  const text = fs.readFileSync(csvPath, 'utf8');
  const rows = parseCsv(text);
  if (rows.length < 2) {
    throw new Error('CSV needs a header row and at least one center.');
  }

  const headers = rows[0].map((header) => header.trim());
  const required = ['name', 'slug', 'city', 'district', 'address', 'pincode', 'phone', 'whatsapp', 'email', 'timings', 'lat', 'lng', 'google_review_url'];
  for (const column of required) {
    if (!headers.includes(column)) {
      throw new Error(`Missing column: ${column}`);
    }
  }

  let created = 0;
  let updated = 0;

  for (const cells of rows.slice(1)) {
    const record = {};
    headers.forEach((header, index) => {
      record[header] = (cells[index] || '').trim();
    });
    if (!record.slug) continue;

    const existing = await get('SELECT id FROM centers WHERE slug = ?', [record.slug]);
    const values = [
      record.name,
      record.city,
      record.district,
      record.address,
      record.pincode,
      record.phone,
      record.whatsapp,
      record.email,
      record.timings,
      record.lat ? Number(record.lat) : null,
      record.lng ? Number(record.lng) : null,
      record.google_review_url,
      record.instagram_url || null,
      record.facebook_url || null
    ];

    if (existing) {
      await run(
        `UPDATE centers SET
          name = ?, city = ?, district = ?, address = ?, pincode = ?, phone = ?, whatsapp = ?,
          email = ?, timings = ?, lat = ?, lng = ?, google_review_url = ?,
          instagram_url = ?, facebook_url = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?`,
        [...values, existing.id]
      );
      updated += 1;
    } else {
      await run(
        `INSERT INTO centers (
          name, city, district, address, pincode, phone, whatsapp, email, timings, lat, lng,
          google_review_url, instagram_url, facebook_url, slug, seo_title, seo_description
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ...values,
          record.slug,
          `${record.name} | Brainobrain`,
          `Abacus and NLP classes at ${record.name}.`
        ]
      );
      created += 1;
    }
  }

  return { created, updated };
}

if (require.main === module) {
  const csvPath = process.argv[2];
  if (!csvPath) {
    console.error('Usage: node import-centers.js <centers.csv>');
    process.exit(1);
  }
  importCenters(path.resolve(csvPath))
    .then((result) => {
      console.log(`Import complete. Created ${result.created}, updated ${result.updated}.`);
      process.exit(0);
    })
    .catch((err) => {
      console.error(err.message || err);
      process.exit(1);
    });
}

module.exports = { importCenters, parseCsv };
