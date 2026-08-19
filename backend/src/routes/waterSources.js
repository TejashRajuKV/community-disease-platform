const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authMiddleware } = require('../middleware/authMiddleware');

// GET all water sources
router.get('/', authMiddleware, async (req, res) => {
  try {
    const waterSources = await prisma.waterSource.findMany({
      include: { village: true, waterTests: true }
    });
    res.json(waterSources);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST create water source
router.post('/', authMiddleware, async (req, res) => {
  const { villageId, sourceType, status, locationNote } = req.body;
  try {
    const waterSource = await prisma.waterSource.create({
      data: { villageId, sourceType, status, locationNote }
    });
    res.json({ message: 'Water source created', waterSource });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST add water test
router.post('/:id/tests', authMiddleware, async (req, res) => {
  const { testDate, ph, turbidity, coliformFlag, chlorineLevel, contaminationScore, remarks } = req.body;
  try {
    const test = await prisma.waterTest.create({
      data: {
        waterSourceId: req.params.id,
        testDate: new Date(testDate),
        ph, turbidity, coliformFlag,
        chlorineLevel, contaminationScore, remarks
      }
    });
    res.json({ message: 'Water test added', test });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
