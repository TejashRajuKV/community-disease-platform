const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const villageRoutes = require('./routes/villages');
const waterSourceRoutes = require('./routes/waterSources');
const symptomReportRoutes = require('./routes/symptomReports');
const alertRoutes = require('./routes/alerts');
const interventionRoutes = require('./routes/interventions');
const predictionRoutes = require('./routes/predictions');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/villages', villageRoutes);
app.use('/water-sources', waterSourceRoutes);
app.use('/symptom-reports', symptomReportRoutes);
app.use('/alerts', alertRoutes);
app.use('/interventions', interventionRoutes);
app.use('/predictions', predictionRoutes);


app.get('/', (req, res) => {
  res.json({ message: 'Community Disease Platform API is running!' });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});