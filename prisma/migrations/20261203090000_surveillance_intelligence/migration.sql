CREATE TABLE "InvestigationEvent" ("id" TEXT PRIMARY KEY, "alertId" TEXT NOT NULL, "actorId" TEXT NOT NULL, "action" TEXT NOT NULL, "note" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX "InvestigationEvent_alertId_createdAt_idx" ON "InvestigationEvent"("alertId","createdAt");
CREATE TABLE "WaterSample" ("id" TEXT PRIMARY KEY, "sourceId" TEXT NOT NULL, "collectorId" TEXT NOT NULL, "collectedAt" TIMESTAMP(3) NOT NULL, "method" TEXT NOT NULL, "labReference" TEXT, "result" TEXT NOT NULL DEFAULT 'pending', "resultNote" TEXT, "reviewedBy" TEXT, "retestDue" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX "WaterSample_sourceId_collectedAt_idx" ON "WaterSample"("sourceId","collectedAt");
