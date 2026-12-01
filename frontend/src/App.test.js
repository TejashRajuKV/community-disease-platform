import { getVillageStatus, getWaterSourceStatus } from "./utils/publicHealth";

const village = { id: "village-1" };
const now = new Date("2026-11-25T12:00:00Z");

test("does not label a village safe when recent checks are missing", () => {
  const status = getVillageStatus(village, { now });
  expect(status.level).toBe("STATUS UNKNOWN");
});

test("keeps an active red alert visible even when routine checks are old", () => {
  const status = getVillageStatus(village, {
    now,
    alerts: [{ villageId: village.id, severity: "red", status: "open", generatedAt: "2026-11-25T10:00:00Z" }],
  });
  expect(status.level).toBe("HIGH RISK");
});

test("lets a current high-risk prediction outrank an amber alert", () => {
  const status = getVillageStatus(village, {
    now,
    alerts: [{ villageId: village.id, severity: "amber", status: "open", generatedAt: "2026-11-25T10:00:00Z" }],
    waterSources: [{ villageId: village.id, waterTests: [{ testDate: "2026-11-20T00:00:00Z" }] }],
    symptomReports: [{ villageId: village.id, reportDate: "2026-11-22T00:00:00Z" }],
    predictions: [{ villageId: village.id, score: 75 }],
  });
  expect(status.level).toBe("HIGH RISK");
});

test("uses recent monitoring data and predictions to report elevated risk", () => {
  const status = getVillageStatus(village, {
    now,
    waterSources: [{ villageId: village.id, waterTests: [{ testDate: "2026-11-20T00:00:00Z" }] }],
    symptomReports: [{ villageId: village.id, reportDate: "2026-11-22T00:00:00Z" }],
    predictions: [{ villageId: village.id, score: 72 }],
  });
  expect(status.level).toBe("HIGH RISK");
});

test("rejects future-dated evidence as current monitoring", () => {
  const status = getVillageStatus(village, {
    now,
    waterSources: [{ villageId: village.id, waterTests: [{ testDate: "2026-12-20T00:00:00Z" }] }],
    symptomReports: [{ villageId: village.id, reportDate: "2026-12-21T00:00:00Z" }],
  });
  expect(status.level).toBe("STATUS UNKNOWN");
});

test("does not show a water source as safe without a recent test", () => {
  expect(getWaterSourceStatus({ waterTests: [] }, now).level).toBe("UNKNOWN");
});

test("uses the latest water test instead of an old positive test", () => {
  const status = getWaterSourceStatus({ waterTests: [
    { testDate: "2026-11-01T00:00:00Z", coliformFlag: true },
    { testDate: "2026-11-20T00:00:00Z", coliformFlag: false, contaminationScore: 0.1 },
  ] }, now);
  expect(status.level).toBe("SAFE");
});
