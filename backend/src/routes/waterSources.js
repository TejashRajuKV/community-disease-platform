const express = require('express');
const router = express.Router();
const { prisma } = require('../prismaClient');
const { authMiddleware } = require('../middleware/authMiddleware');

const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(new Date(value).getTime()) && new Date(value).toISOString().slice(0, 10) === value;
const boundedNumber = (value, min, max) =>
  value == null || (typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max);

router.get('/', authMiddleware, async (_req, res) => {
  try {
    res.json(await prisma.waterSource.findMany({
      include: { village: true, waterTests: { orderBy: { testDate: 'asc' } } },
    }));
  } catch (error) {
    res.status(500).json({ message: 'Could not load water sources.' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  const { villageId, sourceType, status = 'active', locationNote } = req.body || {};
  if (typeof villageId !== 'string' || !villageId ||
      typeof sourceType !== 'string' || !sourceType.trim() || sourceType.length > 100 ||
      !['active', 'inactive', 'closed'].includes(status) ||
      (locationNote != null && (typeof locationNote !== 'string' || locationNote.length > 1000))) {
    return res.status(400).json({ message: 'Enter a valid village, source type, and status.' });
  }
  try {
    const waterSource = await prisma.waterSource.create({
      data: { villageId, sourceType: sourceType.trim(), status, locationNote: locationNote?.trim() || null },
    });
    res.status(201).json({ message: 'Water source created', waterSource });
  } catch (error) {
    res.status(error.code === 'P2003' ? 400 : 500).json({ message: 'Could not create water source.' });
  }
});

router.post('/:id/tests', authMiddleware, async (req, res) => {
  const { testDate, ph, turbidity, coliformFlag, chlorineLevel, contaminationScore, remarks } = req.body || {};
  if (!validDate(testDate) || new Date(testDate).getTime() > Date.now() ||
      !boundedNumber(ph, 0, 14) || !boundedNumber(turbidity, 0, 100000) ||
      !boundedNumber(chlorineLevel, 0, 1000) || !boundedNumber(contaminationScore, 0, 1) ||
      (coliformFlag != null && typeof coliformFlag !== 'boolean') ||
      (remarks != null && (typeof remarks !== 'string' || remarks.length > 2000))) {
    return res.status(400).json({ message: 'Enter a valid past test date and measurements within their allowed ranges (pH 0–14, contamination 0–1).' });
  }
  try {
    const test = await prisma.waterTest.create({
      data: {
        waterSourceId: req.params.id,
        testDate: new Date(testDate),
        ph: ph ?? null, turbidity: turbidity ?? null,
        coliformFlag: coliformFlag ?? false,
        chlorineLevel: chlorineLevel ?? null,
        contaminationScore: contaminationScore ?? null,
        remarks: remarks?.trim() || null,
      },
    });
    res.status(201).json({ message: 'Water test added', test });
  } catch (error) {
    res.status(error.code === 'P2003' ? 404 : 500).json({ message: 'Could not save water test.' });
  }
});

module.exports = router;
