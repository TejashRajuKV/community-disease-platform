# HealthGuard audit and evidence-led roadmap (3 December 2026)

## What was reviewed
Backend Express routes (authentication, alerts, interventions, villages, water sources, symptom reports, risk scoring), Prisma schema and configuration, public village advisory endpoint, React views, offline outbox, and existing frontend tests.

## Confirmed engineering issues and branch changes
- **Authorization**: earlier JWT middleware trusted the role embedded at sign-in, even after role changes or account deactivation. Middleware now verifies the live user and status for every protected request.
- **Missing input validation**: water test observations, reporting dates, staff registration, and intervention completion had inadequate server checks. Added bounding/type checks and completion evidence requirements.
- **Response integrity**: acknowledgement identity could be passed from clients, and completed alert state could be changed without sufficient restrictions. Identity now comes from the authenticated user; closing requires a note and reopening requires a response lead.
- **Surveillance interpretation**: risk scoring previously considered all historical observations and could label unmonitored areas LOW. Now the score is explicitly an **exploratory screening heuristic**; only last 28 days of symptom reports and 30 days of water tests contribute, and an UNKNOWN classification is returned when essential observations are missing. **The numeric score is not a validated probability of an outbreak.**
- **User interface**: the predictions screen now indicates incomplete monitoring and the data period used.
- **Maintenance**: backend and root each contain a Prisma schema with different fields; the backend config points to the root schema, but the duplicate is confusing and potentially dangerous. Consolidation requires coordinated deployment/migration checks.

## Research before further features
1. India's IDSP/IHIP supports syndromic, presumptive, and laboratory-confirmed surveillance and requires NIL reporting. Align field reports with the reporting type, explicit zero reports, provenance, and completeness rather than assuming no submissions means zero disease. [NCDC](https://ncdc.mohfw.gov.in/includes/About/CentresAndDivision/IDSP.php)
2. WHO recommends event-based and indicator-based detection, verification and triage rather than treating raw community reports as confirmed outbreaks. Add a **verification queue** with reported/triaged/verified/discarded and who verified each event. [WHO IDSR](https://www.who.int/publications/i/item/WHO-AF-WHE-CPI-01-2019)
3. Official India guidance emphasizes rapid review by trained epidemiologists and documentation of actions. Add alert SLA clocks, escalation and an immutable event history; do not automate outbreak declarations. [NCDC guidance](https://www.ncdc.gov.in/wp-content/uploads/2024/04/80250236601680676956.pdf)
4. A 2026 India dengue surveillance case study identifies inconsistent use of event alerts and delays in escalation. Prioritize field-to-district workflows and follow-up rather than speculative AI diagnosis. [Study](https://www.frontiersin.org/journals/public-health/articles/10.3389/fpubh.2026.1809584/full)
5. For environmental signals, enforce sampling provenance and separate **water quality** from **disease occurrence**. CDC describes wastewater as complementary to clinical surveillance, not a replacement. [CDC](https://www.cdc.gov/wastewater/about-data/)

## Prioritized engineering backlog
1. **P0:** comprehensive backend integration tests with a temporary Postgres database; CI for Prisma validation, frontend tests, build, and vulnerability checks; schema consolidation and migration verification. Existing backend `npm test` fails intentionally and is not a real test suite.
2. **P0:** central request validation; consistent server error responses; role-specific API permissions for create/update actions; restricted CORS and secrets handling; audit trails of all sensitive state changes.
3. **P1:** report provenance (event date, reporter role, health-facility/source, entered-at, reviewed-at); correction history; reporting completeness and NIL submissions; duplicate detection beyond retry IDs.
4. **P1:** alert human-verification workflow, SLA and escalation, status transitions, investigation record, and evidence links; close only with documented follow-up.
5. **P1:** water-source sampling records with collector, units, sample method, lab confirmation and retest status; validate water safety against locally applicable standards, not a generic contamination score.
6. **P1:** distinguish alerts from exploratory risk-screening, add input-quality and baseline coverage, explain scores and evaluate with retrospective datasets before any predictive claim.
7. **P2:** encrypted offline queue where available, device/session isolation, conflict handling, and private data retention limits; accessible multilingual advisories.
8. **P2:** geospatial clusters/temporal charts using verified aggregated data; district exports and public communications with privacy-preserving small-number suppression.

## Not completed / limitations
Changes on this branch have been inspected but **not runtime-tested**: the execution environment could not clone GitHub or install dependencies because DNS/network access was unavailable. No clinical validation, outbreak prediction accuracy, production integration, or DB migration success is claimed. All changes should be run through automated and manual testing before merging or deployment.
