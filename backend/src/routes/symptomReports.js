const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authMiddleware } = require('../middleware/authMiddleware');

// GET all symptom reports
router.get('/', authMiddleware, async (req, res) => {
  try {
    const reports = await prisma.symptomReport.findMany({
      include: { village: true }
    });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST create symptom report
router.post('/', authMiddleware, async (req, res) => {
  const { villageId, reportDate, diarrheaCount, vomitingCount,
          feverCount, jaundiceCount, householdsAffected, sourceType } = req.body;
  try {
    const report = await prisma.symptomReport.create({
      data: {
        villageId,
        reportDate: new Date(reportDate),
        diarrheaCount, vomitingCount,
        feverCount, jaundiceCount,
        householdsAffected, sourceType
      }
    });

    // Auto generate alert if thresholds crossed
    const totalCases = diarrheaCount + vomitingCount + feverCount + jaundiceCount;
    if (totalCases > 10) {
      const severity = totalCases > 30 ? 'red' : 'amber';
      await prisma.alert.create({
        data: {
          villageId,
          severity,
          riskScore: totalCases,
          status: 'open',
          reasonSummary: `High symptom count detected: ${totalCases} total cases reported`
        }
      });
    }

    res.json({ message: 'Symptom report submitted', report });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
