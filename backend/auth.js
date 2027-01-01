const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { get, all } = require('./db');

function jwtSecret() {
  return process.env.JWT_SECRET || 'dev-only-change-me';
}

function signUser(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    jwtSecret(),
    { expiresIn: '12h' }
  );
}

function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

async function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Login required' });
  }

  try {
    const payload = jwt.verify(token, jwtSecret());
    const user = await get(
      'SELECT id, email, name, role, is_active FROM users WHERE id = ?',
      [payload.sub]
    );
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Login required' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Login required' });
  }
}

async function assignedCenterIds(userId) {
  const rows = await all(
    'SELECT center_id FROM center_admins WHERE user_id = ?',
    [userId]
  );
  return rows.map((row) => row.center_id);
}

async function canAccessCenter(user, centerId) {
  if (user.role === 'MASTER_ADMIN') return true;
  const ids = await assignedCenterIds(user.id);
  return ids.includes(Number(centerId));
}

module.exports = {
  signUser,
  verifyPassword,
  hashPassword,
  authRequired,
  assignedCenterIds,
  canAccessCenter
};
