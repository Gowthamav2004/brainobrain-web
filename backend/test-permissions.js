const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const { seed } = require('./seed');
const { app, ready } = require('./server');

async function login(baseUrl, email, password) {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Login failed for ${email}: ${data.error || res.status}`);
  }
  return data.token;
}

async function main() {
  await seed();
  await ready;

  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const masterToken = await login(baseUrl, 'master@brainobrain.local', process.env.MASTER_ADMIN_PASSWORD || 'MasterAdmin123!');
    const trichyToken = await login(baseUrl, 'trichy@brainobrain.local', process.env.CENTER_ADMIN_PASSWORD || 'CenterAdmin123!');

    const masterRes = await fetch(`${baseUrl}/api/admin/centers`, {
      headers: { Authorization: `Bearer ${masterToken}` }
    });
    const masterCenters = await masterRes.json();
    if (!masterRes.ok || masterCenters.length < 5) {
      throw new Error(`Master admin should see all 5 centers, got ${masterCenters.length}`);
    }

    const trichyRes = await fetch(`${baseUrl}/api/admin/centers`, {
      headers: { Authorization: `Bearer ${trichyToken}` }
    });
    const trichyCenters = await trichyRes.json();
    if (!trichyRes.ok || trichyCenters.length !== 1 || trichyCenters[0].slug !== 'trichy') {
      throw new Error('Trichy admin should see only the Trichy center.');
    }

    const madurai = masterCenters.find((center) => center.slug === 'madurai');
    const denied = await fetch(`${baseUrl}/api/admin/centers/${madurai.id}`, {
      headers: { Authorization: `Bearer ${trichyToken}` }
    });
    if (denied.status !== 403) {
      throw new Error(`Trichy admin should get 403 for Madurai, got ${denied.status}`);
    }

    const oldLogin = await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    const oldBody = await oldLogin.json();
    if (!oldLogin.ok || !oldBody.success) {
      throw new Error('Existing admin login should keep working.');
    }

    console.log('Permission checks passed.');
    console.log('Master sees', masterCenters.length, 'centers.');
    console.log('Trichy admin sees only trichy and is blocked from Madurai.');
  } finally {
    server.close();
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
