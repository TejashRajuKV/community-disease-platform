const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const responseLead = roleMiddleware('admin', 'district_officer');
const alertInclude = { village: true, interventions: true, assignee: { select: { id: true, name: true } } };

router.get('/assignees', authMiddleware, responseLead, async (req, res) => {
  try {
    const staff = await prisma.user.findMany({
      where: { status: 'active', role: { in: ['admin', 'district_officer', 'health_worker'] } },
      select: { id: true, name: true, role: true },
      orderBy: { name: 'asc' },
    });
    res.json(staff);
  } catch {
    res.status(500).json({ message: 'Could not load staff.' });
  }
});

router.patch('/:id/response', authMiddleware, responseLead, async (req, res) => {
  const { assigneeId, dueDate } = req.body || {};
  if ((assigneeId !== undefined && assigneeId !== null && (typeof assigneeId !== 'string' || !assigneeId)) ||
      (dueDate !== undefined && dueDate !== null && (typeof dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)))) {
    return res.status(400).json({ message: 'Select a staff owner and enter a valid due date.' });
  }
  const date = dueDate && new Date(dueDate);
  if (date && (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== dueDate)) {
    return res.status(400).json({ message: 'Invalid due date.' });
  }
  try {
    if (assigneeId) {
      const staff = await prisma.user.findFirst({ where: {
        id: assigneeId, status: 'active', role: { in: ['admin', 'district_officer', 'health_worker'] },
      } });
      if (!staff) return res.status(400).json({ message: 'Select an active staff member.' });
    }
    const alert = await prisma.alert.update({
      where: { id: req.params.id }, data: { ...(assigneeId !== undefined ? { assigneeId } : {}), ...(dueDate !== undefined ? { dueDate: date || null } : {}) }, include: alertInclude,
    });
    res.json({ alert });
  } catch (error) {
    res.status(error.code === 'P2025' ? 404 : 500).json({ message: 'Could not save the assignment.' });
  }
});

router.patch('/:id/advisory', authMiddleware, responseLead, async (req, res) => {
  const { english, assamese = '' } = req.body || {};
  if (english === undefined || (english !== null && (typeof english !== 'string' || !english.trim() || english.length > 1000)) ||
      typeof assamese !== 'string' || assamese.length > 1000) {
    return res.status(400).json({ message: 'Enter an English advisory of up to 1,000 characters. Assamese is optional.' });
  }
  try {
    const alert = await prisma.alert.update({
      where: { id: req.params.id, ...(english !== null ? { status: { not: 'resolved' } } : {}) },
      data: {
        publicAdvisory: english?.trim() || null,
        publicAdvisoryAs: english === null ? null : assamese.trim() || null,
        publishedAt: english === null ? null : new Date(),
      },
      include: alertInclude,
    });
    res.json({ alert });
  } catch (error) {
    res.status(error.code === 'P2025' ? 404 : 500).json({ message: 'Could not update the public advisory.' });
  }
});

// GET all alerts
router.get('/', authMiddleware, async (req, res) => {
  try {
    const alerts = await prisma.alert.findMany({
      include: alertInclude,
      orderBy: { generatedAt: 'desc' }
    });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET single alert
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const alert = await prisma.alert.findUnique({
      where: { id: req.params.id },
      include: alertInclude,
    });
    if (!alert) return res.status(404).json({ message: 'Alert not found' });
    res.json(alert);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PATCH update alert status (with acknowledgement tracking)
router.patch('/:id/status', authMiddleware, async (req, res) => {
  const { status, resolvedNote } = req.body || {};
  if (!['open', 'under_review', 'intervention_started', 'resolved'].includes(status)) {
    return res.status(400).json({ message: 'Invalid alert status.' });
  }
  if (resolvedNote !== undefined && (typeof resolvedNote !== 'string' || resolvedNote.length > 2000)) {
    return res.status(400).json({ message: 'Resolution note must be 2,000 characters or fewer.' });
  }
  if (status === 'resolved' && (!resolvedNote || !resolvedNote.trim())) {
    return res.status(400).json({ message: 'Add a resolution note before closing an alert.' });
  }
  if (status === 'resolved' && !['admin', 'district_officer'].includes(req.user.role)) {
    return res.status(403).json({ message: 'A district officer or administrator must resolve the alert.' });
  }
  const officerName = req.user?.name || req.user?.id || 'Officer';

  try {
    const current = await prisma.alert.findUnique({ where: { id: req.params.id }, select: { status: true } });
    if (!current) return res.status(404).json({ message: 'Alert not found.' });
    if (current.status === 'resolved' && status !== 'resolved' && !['admin', 'district_officer'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Only a response lead may reopen resolved alerts.' });
    }
    const updateData = { status };
    if (status === 'resolved') Object.assign(updateData, { publicAdvisory: null, publicAdvisoryAs: null, publishedAt: null });
    if (current.status === 'resolved' && status !== 'resolved') updateData.resolvedNote = null;

    // Record acknowledgement when status moves out of 'open'
    if (status !== 'open') {
      const existing = await prisma.alert.findUnique({ where: { id: req.params.id } });
      if (existing && !existing.acknowledgedBy) {
        updateData.acknowledgedBy = officerName;
        updateData.acknowledgedAt = new Date();
      }
    }

    // Store resolution note if provided
    if (resolvedNote) {
      updateData.resolvedNote = resolvedNote.trim();
    }

    const alert = await prisma.alert.update({
      where: { id: req.params.id },
      data: updateData,
      include: alertInclude,
    });
    res.json({ message: 'Alert status updated', alert });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PATCH acknowledge alert explicitly
router.patch('/:id/acknowledge', authMiddleware, async (req, res) => {
  // Always derive acknowledgement identity from the authenticated account.
  try {
    const alert = await prisma.alert.update({
      where: { id: req.params.id, status: { not: 'resolved' } },
      data: {
        status: 'under_review',
        acknowledgedBy: req.user.name || req.user.id,
        acknowledgedAt: new Date(),
      },
      include: { village: true },
    });
    res.json({ message: 'Alert acknowledged', alert });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
