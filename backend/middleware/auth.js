// middleware/auth.js
const { getUsers } = require('../db');

// Minimal session via Bearer token (base64 email:role for MVP)
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const token = auth.slice(7);
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const [email, role] = decoded.split(':');
    const users = getUsers();
    const user = users.find(u => u.email === email && u.role === role);
    if (!user) return res.status(401).json({ error: 'Invalid token' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function optionalAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    try {
      const token = auth.slice(7);
      const decoded = Buffer.from(token, 'base64').toString('utf8');
      const [email, role] = decoded.split(':');
      const users = getUsers();
      const user = users.find(u => u.email === email && u.role === role);
      if (user) {
        req.user = user;
      }
    } catch (err) {
      // Invalid token: proceed without auth
    }
  }
  next();
}

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

module.exports = { authMiddleware, adminOnly, optionalAuth };
