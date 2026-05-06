import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'tasur-dev-secret-change-me';

export function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email, organizationId: user.organizationId || null },
    JWT_SECRET,
    { expiresIn: '8h' }
  );
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'missing_token' });

  try {
    req.auth = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ error: 'invalid_token' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.auth) return res.status(401).json({ error: 'missing_auth_context' });
    if (!roles.includes(req.auth.role)) return res.status(403).json({ error: 'forbidden', allowedRoles: roles });
    return next();
  };
}

export function audit(action, resource) {
  return (req, _res, next) => {
    req.audit = { action, resource, actorUserId: req.auth?.sub || null, at: new Date().toISOString() };
    return next();
  };
}
