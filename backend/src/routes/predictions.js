const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authMiddleware } = require('../middleware/authMiddleware');

// Calculate outbreak risk score for a village
const calculateRiskScore = (symptomReports, waterTests, population, now = new Date()) => {
  const validDate = value => { const date = new Date(value); return Number.isFinite(date.getTime()) && date <= now; };
  const inLastDays = (value, days) => validDate(value) && now.getTime() - new Date(value).getTime() <= days * 86400000;
  symptomReports = symptomReports.filter(r => inLastDays(r.reportDate, 28)).sort((a,b) => new Date(a.reportDate) - new Date(b.reportDate));
  waterTests = waterTests.filter(t => inLastDays(t.testDate, 30)).sort((a,b) => new Date(a.testDate) - new Date(b.testDate));
  const dataQuality = {
    symptomReports28d: symptomReports.length,
    waterTests30d: waterTests.length,
    symptomDataCurrent: symptomReports.some(r => inLastDays(r.reportDate, 14)),
    waterDataCurrent: waterTests.length > 0,
    status: symptomReports.some(r => inLastDays(r.reportDate, 14)) && waterTests.length > 0 ? 'SUFFICIENT_FOR_SCREENING' : 'INSUFFICIENT',
  };
  const factors = [];
  let totalScore = 0;

  // ─── FACTOR 1: Symptom Trend (40%) ───
  const recent = symptomReports.slice(-2);
  const older = symptomReports.slice(-4, -2);

  const recentTotal = recent.reduce((sum, r) =>
    sum + r.diarrheaCount + r.vomitingCount + r.feverCount + r.jaundiceCount, 0);
  const olderTotal = older.reduce((sum, r) =>
    sum + r.diarrheaCount + r.vomitingCount + r.feverCount + r.jaundiceCount, 0);

  let trendScore = 0;
  let trendReason = '';

  if (recentTotal > 0 && olderTotal > 0) {
    const trendRatio = recentTotal / olderTotal;
    trendScore = Math.min(100, trendRatio * 40);
    if (trendRatio > 2) {
      trendReason = `Cases doubled — ${recentTotal} recent vs ${olderTotal} previous`;
    } else if (trendRatio > 1.5) {
      trendReason = `Cases rising 50%+ — ${recentTotal} recent vs ${olderTotal} previous`;
    } else {
      trendReason = `Moderate case trend — ${recentTotal} recent cases`;
    }
  } else if (recentTotal > 0) {
    trendScore = Math.min(100, recentTotal * 2);
    trendReason = `${recentTotal} cases reported with no prior baseline`;
  } else {
    trendReason = 'No recent symptom reports';
  }

  const trendWeight = trendScore * 0.4;
  totalScore += trendWeight;
  factors.push({
    name: 'Symptom Trend',
    score: Math.round(trendScore),
    weight: '40%',
    contribution: Math.round(trendWeight),
    reason: trendReason,
    icon: '🩺',
  });

  // ─── FACTOR 2: Water Quality (30%) ───
  const latestTests = waterTests.slice(-5);
  let waterScore = 0;
  let waterReason = '';

  const coliformCount = latestTests.filter(t => t.coliformFlag).length;
  const avgContamination = latestTests.length > 0
    ? latestTests.reduce((sum, t) => sum + (t.contaminationScore || 0), 0) / latestTests.length
    : 0;
  const avgTurbidity = latestTests.length > 0
    ? latestTests.reduce((sum, t) => sum + (t.turbidity || 0), 0) / latestTests.length
    : 0;

  if (coliformCount > 0) {
    waterScore = 80 + (coliformCount * 10);
    waterReason = `${coliformCount} source(s) coliform POSITIVE — immediate risk`;
  } else if (avgContamination > 0.6) {
    waterScore = 60;
    waterReason = `High contamination score: ${avgContamination.toFixed(2)} average`;
  } else if (avgTurbidity > 15) {
    waterScore = 45;
    waterReason = `High turbidity: ${avgTurbidity.toFixed(1)} NTU average`;
  } else if (latestTests.length === 0) {
    waterScore = 30;
    waterReason = 'No recent water tests — risk unknown';
  } else {
    waterScore = avgContamination * 30;
    waterReason = `Water quality acceptable — contamination score ${avgContamination.toFixed(2)}`;
  }

  waterScore = Math.min(100, waterScore);
  const waterWeight = waterScore * 0.3;
  totalScore += waterWeight;
  factors.push({
    name: 'Water Quality',
    score: Math.round(waterScore),
    weight: '30%',
    contribution: Math.round(waterWeight),
    reason: waterReason,
    icon: '💧',
  });

  // ─── FACTOR 3: Households Affected (20%) ───
  const latestReport = symptomReports[symptomReports.length - 1];
  let householdScore = 0;
  let householdReason = '';

  if (latestReport) {
    const affectedPct = population > 0
      ? (latestReport.householdsAffected / (population / 5)) * 100
      : 0;
    householdScore = Math.min(100, affectedPct * 2);
    householdReason = `${latestReport.householdsAffected} households affected (${affectedPct.toFixed(1)}% of estimated households)`;
  } else {
    householdReason = 'No household data available';
  }

  const householdWeight = householdScore * 0.2;
  totalScore += householdWeight;
  factors.push({
    name: 'Households Affected',
    score: Math.round(householdScore),
    weight: '20%',
    contribution: Math.round(householdWeight),
    reason: householdReason,
    icon: '🏠',
  });

  // ─── FACTOR 4: Seasonal Risk (10%) ───
  const month = Number(new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'Asia/Kolkata' }).format(now));
  let seasonScore = 0;
  let seasonReason = '';

  if ([5, 6, 7, 8, 9].includes(month)) {
    seasonScore = 80;
    seasonReason = 'Monsoon season (May–Sep) — historically high outbreak risk in Northeast India';
  } else if ([3, 4, 10].includes(month)) {
    seasonScore = 45;
    seasonReason = 'Pre/post monsoon — moderate seasonal risk';
  } else {
    seasonScore = 15;
    seasonReason = 'Low seasonal risk period';
  }

  const seasonWeight = seasonScore * 0.1;
  totalScore += seasonWeight;
  factors.push({
    name: 'Seasonal Factor',
    score: Math.round(seasonScore),
    weight: '10%',
    contribution: Math.round(seasonWeight),
    reason: seasonReason,
    icon: '🌧️',
  });

  const finalScore = Math.min(100, Math.round(totalScore));
  const riskClass = finalScore >= 70 ? 'HIGH' : finalScore >= 40 ? 'MODERATE' : 'LOW';
  const riskColor = finalScore >= 70 ? '#c0392b' : finalScore >= 40 ? '#e67e22' : '#27ae60';

  return { score: finalScore, riskClass: dataQuality.status === 'INSUFFICIENT' ? 'UNKNOWN' : riskClass,
    riskColor: dataQuality.status === 'INSUFFICIENT' ? '#6e6254' : riskColor,
    dataQuality, method: 'EXPLORATORY_RULE_BASED_SCREENING',
    disclaimer: 'Not a diagnosis or validated outbreak forecast. Missing observations mean unknown, not safe.', factors };
};

// GET predictions for all villages
router.get('/', authMiddleware, async (req, res) => {
  try {
    const villages = await prisma.village.findMany({
      include: {
        symptomReports: { orderBy: { reportDate: 'asc' } },
        waterSources: { include: { waterTests: { orderBy: { testDate: 'asc' } } } },
      },
    });

    const predictions = villages.map(village => {
      const allWaterTests = village.waterSources.flatMap(ws => ws.waterTests);
      const result = calculateRiskScore(village.symptomReports, allWaterTests, village.population);
      const trendData = village.symptomReports.slice(-7).map(r => ({
        date: new Date(r.reportDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
        total: r.diarrheaCount + r.vomitingCount + r.feverCount + r.jaundiceCount
      }));

      return {
        villageId: village.id,
        villageName: village.name,
        block: village.block,
        district: village.district,
        population: village.population,
        reportCount: village.symptomReports.length,
        trendData,
        ...result,
      };
    });

    predictions.sort((a, b) => b.score - a.score);
    res.json(predictions);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET prediction for single village
router.get('/:villageId', authMiddleware, async (req, res) => {
  try {
    const village = await prisma.village.findUnique({
      where: { id: req.params.villageId },
      include: {
        symptomReports: { orderBy: { reportDate: 'asc' } },
        waterSources: { include: { waterTests: { orderBy: { testDate: 'asc' } } } },
      },
    });

    if (!village) return res.status(404).json({ message: 'Village not found' });

    const allWaterTests = village.waterSources.flatMap(ws => ws.waterTests);
    const result = calculateRiskScore(village.symptomReports, allWaterTests, village.population);

    const trendData = village.symptomReports.slice(-7).map(r => ({
      date: new Date(r.reportDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
      total: r.diarrheaCount + r.vomitingCount + r.feverCount + r.jaundiceCount
    }));

    res.json({
      villageId: village.id,
      villageName: village.name,
      block: village.block,
      district: village.district,
      population: village.population,
      reportCount: village.symptomReports.length,
      trendData,
      ...result,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router; 
