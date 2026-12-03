const express = require('express');
const { createHash } = require('node:crypto');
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
    res.status(500).json({ message: 'Could not load reports.' });
  }
});

// POST create symptom report
router.post('/', authMiddleware, async (req, res) => {
  const { villageId, reportDate, diarrheaCount, vomitingCount,
          feverCount, jaundiceCount, householdsAffected, sourceType, submissionId } = req.body || {};
  const date = typeof reportDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(reportDate) ? new Date(reportDate) : new Date(NaN);
  const counts = [diarrheaCount, vomitingCount, feverCount, jaundiceCount, householdsAffected];
  if (typeof villageId !== 'string' || !villageId || typeof reportDate !== 'string' ||
      (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== reportDate || date.getTime() > Date.now()) ||
      (sourceType != null && (typeof sourceType !== 'string' || sourceType.length > 100)) ||
      counts.some(value => value !== undefined && (!Number.isInteger(value) || value < 0 || value > 2147483647))) {
    return res.status(400).json({ message: 'Enter a valid village, date, and non-negative whole counts.' });
  }
  if (submissionId !== undefined && (typeof submissionId !== 'string' || !/^[a-f0-9-]{36}$/i.test(submissionId))) {
    return res.status(400).json({ message: 'Invalid submission ID.' });
  }
  const submissionKey = submissionId ? createHash('sha256').update(JSON.stringify([req.user.id, submissionId])).digest('hex') : undefined;
  try {
    if (submissionKey) {
      const existing = await prisma.symptomReport.findUnique({ where: { submissionKey } });
      if (existing) return res.json({ message: 'Symptom report already received', report: existing });
    }
    const report = await prisma.$transaction(async tx => {
      const savedReport = await tx.symptomReport.create({
        data: {
          villageId,
          reportDate: date,
          submissionKey,
          diarrheaCount, vomitingCount,
          feverCount, jaundiceCount,
          householdsAffected, sourceType
        }
      });

      const totalCases = savedReport.diarrheaCount + savedReport.vomitingCount + savedReport.feverCount + savedReport.jaundiceCount;
      if (totalCases > 10) {
        await tx.alert.create({
          data: {
            villageId,
            severity: totalCases > 30 ? 'red' : 'amber',
            riskScore: totalCases,
            status: 'open',
            reasonSummary: `High symptom count detected: ${totalCases} total cases reported`
          }
        });
      }
      return savedReport;
    });

    res.json({ message: 'Symptom report submitted', report });
  } catch (err) {
    if (submissionKey && err.code === 'P2002') {
      const existing = await prisma.symptomReport.findUnique({ where: { submissionKey } }).catch(() => null);
      if (existing) return res.json({ message: 'Symptom report already received', report: existing });
    }
    if (err.code === 'P2003') return res.status(400).json({ message: 'The selected village no longer exists.' });
    res.status(500).json({ message: 'Could not submit report.' });
  }
});

module.exports = router;
