import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import AlertsPage from './pages/AlertsPage';
import VillagesPage from './pages/VillagesPage';
import VillageDetailPage from './pages/VillageDetailPage';
import SymptomReportPage from './pages/SymptomReportPage';
import WaterSourcesPage from './pages/WaterSourcesPage';
import InterventionsPage from './pages/InterventionsPage';
import PredictionsPage from './pages/PredictionsPage';
import PublicPage from './pages/PublicPage';


import SurveillancePage from './pages/SurveillancePage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/surveillance" element={<SurveillancePage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/alerts" element={<AlertsPage />} />
        <Route path="/villages" element={<VillagesPage />} />
        <Route path="/villages/:id" element={<VillageDetailPage />} />
        <Route path="/symptom-reports" element={<SymptomReportPage />} />
        <Route path="/water-sources" element={<WaterSourcesPage />} />
        <Route path="/interventions" element={<InterventionsPage />} />
        <Route path="/predictions" element={<PredictionsPage />} />
        <Route path="/public" element={<PublicPage />} />
        <Route path="/public/villages/:id" element={<PublicPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
