const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

// Register
router.post('/register', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.length > 120 ||
      typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      typeof password !== 'string' || password.length < 12 || password.length > 128) {
    return res.status(400).json({ message: 'Provide a name, valid email, and password of 12–128 characters.' });
  }
  if (!['admin', 'district_officer', 'health_worker'].includes(role)) {
    return res.status(400).json({ message: 'Invalid staff role' });
  }
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role },
      select: { id: true, name: true, email: true, role: true },
    });
    res.json({ message: 'User created', user });
  } catch (err) {
    res.status(500).json({ message: 'Authentication service unavailable.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Invalid credentials' });
  }
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.status !== 'active') {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ token, user: { id: user.id, name: user.name, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: 'Authentication service unavailable.' });
  }
});

module.exports = router;


