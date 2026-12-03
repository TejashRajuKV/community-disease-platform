const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const villageRoutes = require('./routes/villages');
const waterSourceRoutes = require('./routes/waterSources');
const symptomReportRoutes = require('./routes/symptomReports');
const alertRoutes = require('./routes/alerts');
const interventionRoutes = require('./routes/interventions');
const predictionRoutes = require('./routes/predictions');

const app = express();

// ─── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors());
app.use(express.json());

// ─── Rate Limiters ────────────────────────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { message: 'Too many login attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const reportLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  message: { message: 'Too many requests. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/auth', authLimiter, authRoutes);
app.use('/villages', generalLimiter, villageRoutes);
app.use('/water-sources', generalLimiter, waterSourceRoutes);
app.use('/symptom-reports', reportLimiter, symptomReportRoutes);
app.use('/alerts', generalLimiter, alertRoutes);
app.use('/interventions', generalLimiter, interventionRoutes);
app.use('/predictions', generalLimiter, predictionRoutes);
app.use('/public/villages', generalLimiter, require('./routes/publicVillages'));

app.use('/surveillance', generalLimiter, require('./routes/surveillance'));

app.get('/', (req, res) => {
  res.json({
    message: 'HealthGuard Community Disease Platform API',
    version: '2.0',
    status: 'running',
    security: 'rate-limited + helmet',
  });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🏥 HealthGuard server running on port ${PORT}`);
  console.log(`🔒 Security: Helmet + Rate Limiting active`);
});
