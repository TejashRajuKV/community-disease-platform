const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

// GET all villages
router.get('/', authMiddleware, async (req, res) => {
  try {
    const villages = await prisma.village.findMany({
      include: {
        waterSources: true,
        alerts: true,
      }
    });
    res.json(villages);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET single village
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const village = await prisma.village.findUnique({
      where: { id: req.params.id },
      include: {
        waterSources: true,
        symptomReports: true,
        alerts: true,
      }
    });
    if (!village) {
      return res.status(404).json({ message: 'Village not found' });
    }
    res.json(village);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST create village
router.post('/', authMiddleware, roleMiddleware('admin', 'district_officer'), async (req, res) => {
  const { name, population, block, district, latitude, longitude } = req.body;
  try {
    const village = await prisma.village.create({
      data: { name, population, block, district, latitude, longitude }
    });
    res.json({ message: 'Village created', village });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;


