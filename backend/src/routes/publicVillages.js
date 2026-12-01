const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const villages = await prisma.village.findMany({
      orderBy: [{ district: 'asc' }, { name: 'asc' }],
      select: {
        id: true, name: true, block: true, district: true,
        alerts: {
          where: { publishedAt: { not: null }, publicAdvisory: { not: null }, status: { not: 'resolved' } },
          orderBy: [{ publishedAt: 'desc' }, { id: 'asc' }],
          take: 1,
          select: { publicAdvisory: true, publicAdvisoryAs: true, publishedAt: true },
        },
      },
    });
    res.json(villages.map(({ alerts, ...village }) => ({ ...village, advisory: alerts[0] || null })));
  } catch {
    res.status(503).json({ message: 'Village updates are unavailable.' });
  }
});

module.exports = router;
