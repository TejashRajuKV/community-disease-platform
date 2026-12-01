const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding HealthGuard database...');

  // ─── CLEAN EXISTING DATA ───
  await prisma.intervention.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.symptomReport.deleteMany();
  await prisma.waterTest.deleteMany();
  await prisma.waterSource.deleteMany();
  await prisma.village.deleteMany();
  await prisma.user.deleteMany();
  console.log('✓ Cleared existing data');

  // ─── USERS ───
  const passwordHash = await bcrypt.hash('admin123', 10);
  const users = await Promise.all([
    prisma.user.create({ data: { name: 'Admin User', email: 'admin@test.com', passwordHash, role: 'admin' } }),
    prisma.user.create({ data: { name: 'Rajan Sharma', email: 'officer@test.com', passwordHash, role: 'district_officer' } }),
    prisma.user.create({ data: { name: 'Priya Devi', email: 'worker@test.com', passwordHash, role: 'health_worker' } }),
    prisma.user.create({ data: { name: 'Dr. Anamika Roy', email: 'doctor@test.com', passwordHash, role: 'district_officer' } }),
  ]);
  console.log('✓ Created 4 users');

  // ─── VILLAGES ───
  const villageData = [
    { name: 'Barpeta Village', population: 3200, block: 'Barpeta Block', district: 'Barpeta', latitude: 26.32, longitude: 91.01 },
    { name: 'Nagaon Block C', population: 2800, block: 'Nagaon Central', district: 'Nagaon', latitude: 26.35, longitude: 92.68 },
    { name: 'Jorhat East', population: 4100, block: 'Jorhat East Block', district: 'Jorhat', latitude: 26.75, longitude: 94.21 },
    { name: 'Tezpur Central', population: 1900, block: 'Tezpur Block', district: 'Sonitpur', latitude: 26.63, longitude: 92.80 },
    { name: 'Dibrugarh North', population: 5200, block: 'Dibrugarh North Block', district: 'Dibrugarh', latitude: 27.48, longitude: 94.91 },
    { name: 'Goalpara Rural', population: 2100, block: 'Goalpara Block', district: 'Goalpara', latitude: 26.17, longitude: 90.62 },
    { name: 'Silchar South', population: 3600, block: 'Silchar Block', district: 'Cachar', latitude: 24.82, longitude: 92.80 },
    { name: 'Kokrajhar West', population: 1700, block: 'Kokrajhar Block', district: 'Kokrajhar', latitude: 26.40, longitude: 90.27 },
    // ✅ CLEAN DEMO VILLAGE — low risk, good water, successful intervention outcome
    { name: 'Dhubri Clean Village', population: 1400, block: 'Dhubri Block', district: 'Dhubri', latitude: 26.02, longitude: 89.98 },
  ];

  const villages = await Promise.all(villageData.map(v => prisma.village.create({ data: v })));
  console.log(`✓ Created ${villages.length} villages`);

  // ─── WATER SOURCES ───
  const waterSourceData = [
    { villageId: villages[0].id, sourceType: 'handpump', status: 'active', locationNote: 'Near main market road' },
    { villageId: villages[0].id, sourceType: 'well', status: 'active', locationNote: 'Community well, south end' },
    { villageId: villages[1].id, sourceType: 'handpump', status: 'active', locationNote: 'Primary school area' },
    { villageId: villages[1].id, sourceType: 'pipeline', status: 'active', locationNote: 'Government supply line' },
    { villageId: villages[2].id, sourceType: 'well', status: 'active', locationNote: 'Old village well' },
    { villageId: villages[2].id, sourceType: 'handpump', status: 'under_maintenance', locationNote: 'Near temple' },
    { villageId: villages[3].id, sourceType: 'tank', status: 'active', locationNote: 'Overhead tank, north block' },
    { villageId: villages[4].id, sourceType: 'river', status: 'active', locationNote: 'Brahmaputra tributary access point' },
    { villageId: villages[4].id, sourceType: 'handpump', status: 'active', locationNote: 'Ward 3 handpump' },
    { villageId: villages[5].id, sourceType: 'pond', status: 'active', locationNote: 'Village pond, east side' },
    { villageId: villages[6].id, sourceType: 'pipeline', status: 'active', locationNote: 'Municipal supply' },
    { villageId: villages[7].id, sourceType: 'well', status: 'active', locationNote: 'Deep bore well' },
  ];

  const waterSources = await Promise.all(waterSourceData.map(ws => prisma.waterSource.create({ data: ws })));
  console.log(`✓ Created ${waterSources.length} water sources`);

  // ─── WATER TESTS ───
  const waterTestData = [
    // Barpeta handpump — contaminated (triggers alert)
    { waterSourceId: waterSources[0].id, testDate: new Date('2026-05-01'), ph: 6.2, turbidity: 18.5, coliformFlag: true, chlorineLevel: 0.1, contaminationScore: 0.85, remarks: 'High turbidity, coliform positive — immediate action needed' },
    { waterSourceId: waterSources[0].id, testDate: new Date('2026-04-15'), ph: 6.8, turbidity: 12.0, coliformFlag: false, chlorineLevel: 0.3, contaminationScore: 0.45, remarks: 'Elevated turbidity, monitoring required' },
    // Barpeta well — ok
    { waterSourceId: waterSources[1].id, testDate: new Date('2026-05-03'), ph: 7.1, turbidity: 3.2, coliformFlag: false, chlorineLevel: 0.5, contaminationScore: 0.15, remarks: 'Within acceptable range' },
    // Nagaon handpump — borderline
    { waterSourceId: waterSources[2].id, testDate: new Date('2026-05-02'), ph: 6.9, turbidity: 8.5, coliformFlag: false, chlorineLevel: 0.2, contaminationScore: 0.52, remarks: 'Slight contamination detected' },
    // Jorhat well — contaminated
    { waterSourceId: waterSources[4].id, testDate: new Date('2026-05-04'), ph: 5.8, turbidity: 22.0, coliformFlag: true, chlorineLevel: 0.0, contaminationScore: 0.91, remarks: 'Severely contaminated — source closed' },
    // Tezpur tank — ok
    { waterSourceId: waterSources[6].id, testDate: new Date('2026-05-01'), ph: 7.3, turbidity: 2.1, coliformFlag: false, chlorineLevel: 0.6, contaminationScore: 0.08, remarks: 'Good quality' },
    // Dibrugarh river — risky
    { waterSourceId: waterSources[7].id, testDate: new Date('2026-05-05'), ph: 6.5, turbidity: 35.0, coliformFlag: true, chlorineLevel: 0.0, contaminationScore: 0.78, remarks: 'Monsoon runoff contamination' },
    // Goalpara pond — contaminated
    { waterSourceId: waterSources[9].id, testDate: new Date('2026-05-03'), ph: 6.1, turbidity: 28.0, coliformFlag: true, chlorineLevel: 0.0, contaminationScore: 0.88, remarks: 'Open pond — high contamination risk' },
  ];

  await Promise.all(waterTestData.map(wt => prisma.waterTest.create({ data: wt })));
  console.log(`✓ Created ${waterTestData.length} water tests`);

  // ─── SYMPTOM REPORTS ───
  const symptomReportData = [
    // Barpeta — outbreak building over 3 weeks
    { villageId: villages[0].id, reportDate: new Date('2026-04-14'), diarrheaCount: 4, vomitingCount: 2, feverCount: 3, jaundiceCount: 0, householdsAffected: 3, sourceType: 'ASHA worker' },
    { villageId: villages[0].id, reportDate: new Date('2026-04-21'), diarrheaCount: 8, vomitingCount: 5, feverCount: 6, jaundiceCount: 1, householdsAffected: 7, sourceType: 'ASHA worker' },
    { villageId: villages[0].id, reportDate: new Date('2026-04-28'), diarrheaCount: 14, vomitingCount: 9, feverCount: 11, jaundiceCount: 3, householdsAffected: 12, sourceType: 'ASHA worker' },
    { villageId: villages[0].id, reportDate: new Date('2026-05-05'), diarrheaCount: 18, vomitingCount: 12, feverCount: 14, jaundiceCount: 4, householdsAffected: 18, sourceType: 'Clinic' },

    // Nagaon — moderate risk
    { villageId: villages[1].id, reportDate: new Date('2026-04-20'), diarrheaCount: 5, vomitingCount: 3, feverCount: 4, jaundiceCount: 0, householdsAffected: 4, sourceType: 'ASHA worker' },
    { villageId: villages[1].id, reportDate: new Date('2026-04-27'), diarrheaCount: 9, vomitingCount: 6, feverCount: 7, jaundiceCount: 1, householdsAffected: 8, sourceType: 'Survey visit' },
    { villageId: villages[1].id, reportDate: new Date('2026-05-04'), diarrheaCount: 11, vomitingCount: 7, feverCount: 8, jaundiceCount: 2, householdsAffected: 10, sourceType: 'ASHA worker' },

    // Jorhat — severe outbreak
    { villageId: villages[2].id, reportDate: new Date('2026-04-22'), diarrheaCount: 12, vomitingCount: 8, feverCount: 9, jaundiceCount: 2, householdsAffected: 10, sourceType: 'Clinic' },
    { villageId: villages[2].id, reportDate: new Date('2026-04-29'), diarrheaCount: 22, vomitingCount: 15, feverCount: 18, jaundiceCount: 5, householdsAffected: 22, sourceType: 'Clinic' },
    { villageId: villages[2].id, reportDate: new Date('2026-05-06'), diarrheaCount: 28, vomitingCount: 19, feverCount: 21, jaundiceCount: 6, householdsAffected: 28, sourceType: 'Survey visit' },

    // Tezpur — low risk
    { villageId: villages[3].id, reportDate: new Date('2026-05-01'), diarrheaCount: 2, vomitingCount: 1, feverCount: 3, jaundiceCount: 0, householdsAffected: 2, sourceType: 'ASHA worker' },
    { villageId: villages[3].id, reportDate: new Date('2026-05-08'), diarrheaCount: 3, vomitingCount: 2, feverCount: 2, jaundiceCount: 0, householdsAffected: 3, sourceType: 'ASHA worker' },

    // Dibrugarh — rising
    { villageId: villages[4].id, reportDate: new Date('2026-04-28'), diarrheaCount: 7, vomitingCount: 4, feverCount: 5, jaundiceCount: 1, householdsAffected: 6, sourceType: 'ASHA worker' },
    { villageId: villages[4].id, reportDate: new Date('2026-05-05'), diarrheaCount: 13, vomitingCount: 8, feverCount: 10, jaundiceCount: 2, householdsAffected: 11, sourceType: 'Survey visit' },

    // Goalpara — moderate
    { villageId: villages[5].id, reportDate: new Date('2026-05-02'), diarrheaCount: 6, vomitingCount: 4, feverCount: 5, jaundiceCount: 1, householdsAffected: 5, sourceType: 'ASHA worker' },
    { villageId: villages[5].id, reportDate: new Date('2026-05-09'), diarrheaCount: 10, vomitingCount: 7, feverCount: 8, jaundiceCount: 2, householdsAffected: 9, sourceType: 'Manual entry' },

    // Silchar — low
    { villageId: villages[6].id, reportDate: new Date('2026-05-03'), diarrheaCount: 3, vomitingCount: 2, feverCount: 4, jaundiceCount: 0, householdsAffected: 3, sourceType: 'ASHA worker' },

    // Kokrajhar — moderate
    { villageId: villages[7].id, reportDate: new Date('2026-05-04'), diarrheaCount: 8, vomitingCount: 5, feverCount: 6, jaundiceCount: 1, householdsAffected: 7, sourceType: 'ASHA worker' },
    { villageId: villages[7].id, reportDate: new Date('2026-05-11'), diarrheaCount: 12, vomitingCount: 8, feverCount: 9, jaundiceCount: 2, householdsAffected: 11, sourceType: 'Clinic' },
  ];

  await Promise.all(symptomReportData.map(sr => prisma.symptomReport.create({ data: sr })));
  console.log(`✓ Created ${symptomReportData.length} symptom reports`);

  // ─── ALERTS ───
  const alertData = [
    // Barpeta — RED, escalating
    {
      villageId: villages[0].id, severity: 'red', riskScore: 91, status: 'intervention_started',
      generatedAt: new Date('2026-05-05T08:30:00'),
      reasonSummary: 'Diarrhea cases +350% over 3 weeks. Handpump #1 coliform POSITIVE. 18 households affected.',
    },
    // Nagaon — AMBER
    {
      villageId: villages[1].id, severity: 'amber', riskScore: 62, status: 'under_review',
      generatedAt: new Date('2026-05-04T10:15:00'),
      reasonSummary: 'Rising symptom trend over 2 weeks. Handpump contamination score elevated at 0.52.',
    },
    // Jorhat — RED, severe
    {
      villageId: villages[2].id, severity: 'red', riskScore: 95, status: 'open',
      generatedAt: new Date('2026-05-06T09:00:00'),
      reasonSummary: 'Severe outbreak — 28 diarrhea, 19 vomiting, 6 jaundice cases. Well coliform POSITIVE. 28 households.',
    },
    // Dibrugarh — AMBER
    {
      villageId: villages[4].id, severity: 'amber', riskScore: 58, status: 'open',
      generatedAt: new Date('2026-05-05T11:45:00'),
      reasonSummary: 'Rising cases near river source. River water turbidity at 35 NTU. Monsoon contamination risk.',
    },
    // Goalpara — AMBER
    {
      villageId: villages[5].id, severity: 'amber', riskScore: 54, status: 'open',
      generatedAt: new Date('2026-05-09T14:00:00'),
      reasonSummary: 'Open pond contamination — coliform positive. 9 households affected. Cases rising.',
    },
    // Kokrajhar — AMBER
    {
      villageId: villages[7].id, severity: 'amber', riskScore: 61, status: 'under_review',
      generatedAt: new Date('2026-05-11T09:30:00'),
      reasonSummary: 'Symptom count crossing threshold. 11 households affected. Requires field visit.',
    },
    // Tezpur — GREEN resolved
    {
      villageId: villages[3].id, severity: 'green', riskScore: 18, status: 'resolved',
      generatedAt: new Date('2026-05-01T08:00:00'),
      reasonSummary: 'Low-level monitoring alert. Cases within normal range. Water quality good.',
    },
    // Dhubri — GREEN healthy
    {
      villageId: villages[8].id, severity: 'green', riskScore: 11, status: 'resolved',
      generatedAt: new Date('2026-05-15T10:00:00'),
      reasonSummary: 'All water tests clear. No significant cases reported for 3 weeks. Model village for community hygiene.',
    },
  ];

  const alerts = await Promise.all(alertData.map(a => prisma.alert.create({ data: a })));
  console.log(`✓ Created ${alerts.length} alerts`);

  // ─── INTERVENTIONS ───
  const interventionData = [
    {
      alertId: alerts[0].id,
      actionDate: new Date('2026-05-06'),
      actionType: 'field_visit',
      status: 'completed',
      outcomeNote: 'Field team visited Barpeta. Confirmed contamination in handpump #1. Water samples collected for lab testing.',
    },
    {
      alertId: alerts[0].id,
      actionDate: new Date('2026-05-07'),
      actionType: 'water_source_closure',
      status: 'completed',
      outcomeNote: 'Handpump #1 closed temporarily. Community advised to use alternate source (well) until further notice.',
    },
    {
      alertId: alerts[0].id,
      actionDate: new Date('2026-05-08'),
      actionType: 'chlorine_distribution',
      status: 'in_progress',
      outcomeNote: 'Chlorine tablets distributed to 18 affected households. Oral rehydration salts provided to symptomatic families.',
    },
    {
      alertId: alerts[0].id,
      actionDate: new Date('2026-05-09'),
      actionType: 'medical_camp',
      status: 'planned',
      outcomeNote: 'Medical camp scheduled for weekend. Block Medical Officer Dr. Roy to lead. Targeting 50+ households.',
    },
    {
      alertId: alerts[1].id,
      actionDate: new Date('2026-05-05'),
      actionType: 'field_visit',
      status: 'completed',
      outcomeNote: 'Nagaon field visit completed. Handpump inspection done. Recommended repeat water test in 7 days.',
    },
    {
      alertId: alerts[2].id,
      actionDate: new Date('2026-05-07'),
      actionType: 'water_source_closure',
      status: 'in_progress',
      outcomeNote: 'Jorhat well closure initiated. Severe coliform contamination confirmed. Alternative water supply being arranged.',
    },
    {
      alertId: alerts[5].id,
      actionDate: new Date('2026-05-12'),
      actionType: 'awareness_drive',
      status: 'planned',
      outcomeNote: 'Awareness drive planned for Kokrajhar. Focus on hand hygiene and boiling water before drinking.',
    },
    {
      alertId: alerts[6].id,
      actionDate: new Date('2026-05-03'),
      actionType: 'field_visit',
      status: 'completed',
      outcomeNote: 'Tezpur monitoring visit. No significant issues found. Cases within normal range. Alert resolved.',
    },
  ];

  await Promise.all(interventionData.map(i => prisma.intervention.create({ data: i })));
  console.log(`✓ Created ${interventionData.length} interventions`);

  console.log('\n✅ Seeding complete! Here\'s your demo data:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('👤 Users:');
  console.log('   admin@test.com / admin123 (Admin)');
  console.log('   officer@test.com / admin123 (District Officer)');
  console.log('   worker@test.com / admin123 (Health Worker)');
  console.log('   doctor@test.com / admin123 (District Officer)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🏘  9 villages across Assam (including 1 clean demo village)');
  console.log('💧 12 water sources');
  console.log('🧪  8 water test results');
  console.log('🩺 19 symptom reports');
  console.log('🔔  8 alerts (2 red, 4 amber, 2 green resolved)');
  console.log('🚑  8 interventions');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\n🎯 Demo story: Barpeta Village outbreak arc');
  console.log('   Week 1: 4 cases → Week 2: 8 → Week 3: 14 → Week 4: 18');
  console.log('   Handpump contamination → RED alert → Field visit → Closure → Medical camp');
}

main()
  .catch(e => { console.error('❌ Seed error:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
