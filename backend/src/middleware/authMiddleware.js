const jwt = require('jsonwebtoken');
const { prisma } = require('../prismaClient');

const STAFF_ROLES = ['admin', 'district_officer', 'health_worker'];

const authMiddleware = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const match = /^Bearer (\S+)$/i.exec(header);
  if (!match) return res.status(401).json({ message: 'Authentication required' });

  try {
    const decoded = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof decoded.id !== 'string') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, name: true, role: true, status: true },
    });
    if (!user || user.status !== 'active' || !STAFF_ROLES.includes(user.role)) {
      return res.status(403).json({ message: 'Account is inactive or not authorized' });
    }
    req.user = { id: user.id, name: user.name, role: user.role };
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError' || error.name === 'NotBeforeError') {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    next(error);
  }
};

const roleMiddleware = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied' });
  }
  next();
};

module.exports = { authMiddleware, roleMiddleware };
