const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authMiddleware } = require('../middleware/authMiddleware');

// GET all interventions
router.get('/', authMiddleware, async (req, res) => {
  try {
    const interventions = await prisma.intervention.findMany({
      include: { alert: true }
    });
    res.json(interventions);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST create intervention
router.post('/', authMiddleware, async (req, res) => {
  const { alertId, actionDate, actionType, status, outcomeNote } = req.body;
  try {
    const intervention = await prisma.intervention.create({
      data: {
        alertId, actionType,
        actionDate: new Date(actionDate),
        status, outcomeNote
      }
    });
    res.json({ message: 'Intervention recorded', intervention });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
