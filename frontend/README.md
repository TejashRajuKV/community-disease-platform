# HealthGuard — Community Disease Early Warning Platform

> **SIH25001** · Smart Community Health Monitoring and Early Warning for Water-Borne Diseases in Rural Northeast India

---

## Overview

HealthGuard is a full-stack public health platform that helps health workers and district officers monitor villages, detect waterborne disease outbreaks early, and coordinate interventions — before an outbreak spreads.

Built for rural Northeast India, the platform combines structured health reporting, water quality monitoring, rule-based threshold alerts, and an explainable AI risk engine to give communities a 7–14 day head start on disease outbreaks.

---

## The Problem

Waterborne disease outbreaks in rural Northeast India often become visible only after case counts rise — delaying response and increasing community risk. By the time a district officer hears about an outbreak, it has already spread across multiple households.

**HealthGuard solves this by:**
- Connecting ASHA worker field reports to automated alert logic
- Combining symptom trends, water quality data, and seasonal factors into an explainable risk score
- Giving district officers a real-time dashboard to prioritize response
- Closing the feedback loop so health workers know their reports triggered action

---

## Features

### Core Platform
- **Multi-role authentication** — Health Worker, District Officer, Admin
- **Village monitoring** — Population, block/district hierarchy, risk tracking
- **Water source registry** — Wells, handpumps, tanks, ponds, pipelines
- **Water quality testing** — pH, turbidity, coliform flag, chlorine level, contamination score
- **Symptom reporting** — Weekly diarrhea, vomiting, fever, jaundice counts per village
- **Automated alert generation** — Green / Amber / Red alerts based on threshold logic
- **Intervention tracking** — Field visits, water closures, chlorine distribution, medical camps
- **District dashboard** — Heatmap, alert queue, village risk board, trend charts

### AI & Analytics
- **Outbreak prediction engine** — 7–14 day risk score combining symptom trend (40%), water quality (30%), household impact (20%), and seasonal factor (10%)
- **Explainable AI** — Every risk score shows exactly which factors drove it
- **Seasonal pattern alerts** — Monsoon season warnings with actionable guidance
- **Real-time notifications** — In-app alert bell with unread count

### Public Features
- **Public awareness page** — Village safety status visible to community without login
- **Emergency contacts** — National health helpline, ambulance, disease control numbers
- **Prevention guidance** — Water safety, hand hygiene, and symptom awareness tips

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + JavaScript |
| Styling | Tailwind CSS v3 + Custom CSS |
| Charts | Recharts |
| Backend | Node.js + Express v4 |
| Database | PostgreSQL 18 |
| ORM | Prisma |
| Auth | JWT (JSON Web Tokens) |
| Password | bcryptjs |

---

## Project Structure

```
community-disease-platform/
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── LandingPage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── Dashboard.jsx
│       │   ├── VillagesPage.jsx
│       │   ├── WaterSourcesPage.jsx
│       │   ├── SymptomReportPage.jsx
│       │   ├── AlertsPage.jsx
│       │   ├── InterventionsPage.jsx
│       │   ├── PredictionsPage.jsx
│       │   └── PublicPage.jsx
│       └── components/
│           ├── SeasonalAlert.jsx
│           └── NotificationBell.jsx
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── routes/
│       │   ├── auth.js
│       │   ├── villages.js
│       │   ├── waterSources.js
│       │   ├── symptomReports.js
│       │   ├── alerts.js
│       │   ├── interventions.js
│       │   └── predictions.js
│       ├── middleware/
│       │   └── authMiddleware.js
│       └── index.js
└── seed.js
```

---

## Database Schema

| Table | Description |
|---|---|
| User | Platform users with roles |
| Village | Village master data with location |
| WaterSource | Water sources per village |
| WaterTest | Test results per water source |
| SymptomReport | Weekly symptom counts per village |
| Alert | Auto-generated risk alerts |
| Intervention | Field actions linked to alerts |

---

## Getting Started

### Prerequisites
- Node.js v18+
- PostgreSQL 18
- npm

### 1. Clone and install

```bash
git clone https://github.com/yourusername/community-disease-platform.git
cd community-disease-platform
```

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure environment

Create `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/disease_platform"
JWT_SECRET=your_jwt_secret_key
PORT=3001
```

### 3. Set up database

```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Seed demo data

```bash
node seed.js
```

This creates 8 real Assam villages, 12 water sources, 19 symptom reports, 7 alerts, and 8 interventions with a realistic outbreak story arc.

### 5. Run the platform

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm start
```

Visit `http://localhost:3000`

---

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@test.com | admin123 |
| District Officer | officer@test.com | admin123 |
| Health Worker | worker@test.com | admin123 |
| Doctor | doctor@test.com | admin123 |

---

## Demo Story

The seed data tells a real outbreak story:

**Barpeta Village, Assam**
- Week 1: 4 diarrhea cases reported by ASHA worker
- Week 2: Cases rise to 8 — system flags trend
- Week 3: 14 cases — Amber alert triggered
- Week 4: 18 cases + handpump coliform POSITIVE — Red alert raised (score: 91)
- Response: Field visit → Water source closure → Chlorine distribution → Medical camp

This demonstrates the complete platform workflow: **report → detect → alert → intervene → resolve.**

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/register | Create user |
| POST | /auth/login | Login and get JWT |
| GET/POST | /villages | List / create villages |
| GET/POST | /water-sources | List / create water sources |
| POST | /water-sources/:id/tests | Add water test |
| GET/POST | /symptom-reports | List / submit reports |
| GET | /alerts | List all alerts |
| PATCH | /alerts/:id/status | Update alert status |
| GET/POST | /interventions | List / log interventions |
| GET | /predictions | Get risk scores for all villages |
| GET | /predictions/:villageId | Get risk score for one village |

---

## Risk Score Formula

```
Risk Score =
  Symptom Trend     × 40%  (case count change over recent reports)
  Water Quality     × 30%  (coliform, turbidity, contamination score)
  Households        × 20%  (proportion of village households affected)
  Seasonal Factor   × 10%  (monsoon and historical outbreak patterns)
```

Scores are fully explainable — every prediction shows which factors contributed and why.

---

## Problem Statement

Built for **SIH25001** — Smart Community Health Monitoring and Early Warning System for Water-Borne Diseases in Rural Northeast India.

**Target users:**
- Community health workers (ASHA/ANM) — data entry and field reporting
- District health officers — monitoring, alert management, interventions
- System administrators — user and location management
- Public/community viewers — awareness and prevention guidance

---

## License

MIT License — free to use, modify, and distribute.

---

*Built with care for the health workers of Northeast India.*
