const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authMiddleware } = require('../middleware/authMiddleware');
const interventionInclude = { alert: { include: { village: true, assignee: { select: { id: true, name: true } } } } };

// GET all interventions
router.get('/', authMiddleware, async (req, res) => {
  try {
    const interventions = await prisma.intervention.findMany({
      include: interventionInclude,
      orderBy: { actionDate: 'desc' },
    });
    res.json(interventions);
  } catch (err) {
    res.status(err.code === 'P2003' ? 404 : 500).json({ message: 'Could not record intervention.' });
  }
});

// POST create intervention
router.post('/', authMiddleware, async (req, res) => {
  const { alertId, actionDate, actionType, status = 'planned', outcomeNote } = req.body || {};
  const date = typeof actionDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(actionDate) ? new Date(actionDate) : new Date(NaN);
  if (typeof alertId !== 'string' || !alertId || typeof actionType !== 'string' || !actionType.trim() || actionType.length > 100 ||
      !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== actionDate ||
      !['planned', 'in_progress', 'completed', 'cancelled'].includes(status) ||
      (outcomeNote != null && (typeof outcomeNote !== 'string' || outcomeNote.length > 2000)) ||
      (status === 'completed' && !(typeof outcomeNote === 'string' && outcomeNote.trim()))) {
    return res.status(400).json({ message: 'Provide a valid alert, action date, status, and completion outcome.' });
  }
  try {
    const intervention = await prisma.intervention.create({
      data: {
        alertId, actionType,
        actionDate: date,
        status, outcomeNote,
        completedAt: status === 'completed' ? new Date() : undefined,
      }
    });
    const result = await prisma.intervention.findUnique({ where: { id: intervention.id }, include: interventionInclude });
    res.json({ message: 'Intervention recorded', intervention: result });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PATCH update intervention progress and response outcome.
router.patch('/:id', authMiddleware, async (req, res) => {
  const { status, outcomeNote } = req.body;
  const allowedStatuses = ['planned', 'in_progress', 'completed', 'cancelled'];

  if (status !== undefined && !allowedStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid intervention status' });
  }
  if (outcomeNote !== undefined && (typeof outcomeNote !== 'string' || outcomeNote.length > 2000)) {
    return res.status(400).json({ message: 'Outcome note must be 2,000 characters or fewer' });
  }

  try {
    const existing = await prisma.intervention.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: 'Intervention not found' });

    const nextNote = outcomeNote === undefined ? existing.outcomeNote : outcomeNote.trim();
    const nextStatus = status === undefined ? existing.status : status;
    if (nextStatus === 'completed' && !nextNote) {
      return res.status(400).json({ message: 'Add an outcome note before completing this intervention' });
    }

    const intervention = await prisma.intervention.update({
      where: { id: req.params.id },
      data: {
        ...(status !== undefined ? { status } : {}),
        ...(status !== undefined && status !== existing.status
          ? { completedAt: status === 'completed' ? new Date() : null }
          : {}),
        ...(outcomeNote !== undefined ? { outcomeNote: nextNote } : {}),
      },
      include: interventionInclude,
    });
    res.json({ message: 'Intervention updated', intervention });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
