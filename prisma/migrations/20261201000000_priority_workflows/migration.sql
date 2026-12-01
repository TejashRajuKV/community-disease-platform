BEGIN;
ALTER TABLE "SymptomReport" ADD COLUMN "submissionKey" TEXT;
CREATE UNIQUE INDEX "SymptomReport_submissionKey_key" ON "SymptomReport"("submissionKey");

ALTER TABLE "Alert"
  ADD COLUMN "assigneeId" TEXT,
  ADD COLUMN "dueDate" DATE,
  ADD COLUMN "publicAdvisory" TEXT,
  ADD COLUMN "publicAdvisoryAs" TEXT,
  ADD COLUMN "publishedAt" TIMESTAMP(3);
ALTER TABLE "Alert" ADD CONSTRAINT "Alert_assigneeId_fkey"
  FOREIGN KEY ("assigneeId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Intervention" ADD COLUMN "completedAt" TIMESTAMP(3);
COMMIT;
