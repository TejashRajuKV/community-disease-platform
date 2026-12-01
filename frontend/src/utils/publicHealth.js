const DAY_MS = 24 * 60 * 60 * 1000;

const newestDate = (records, field) => records
  .map(record => new Date(record?.[field]))
  .filter(date => Number.isFinite(date.getTime()))
  .sort((a, b) => b - a)[0] || null;

const isRecent = (date, maxAgeDays, now) => Boolean(
  date && date.getTime() <= now.getTime() && now.getTime() - date.getTime() <= maxAgeDays * DAY_MS
);

export const getVillageStatus = (village, { alerts = [], predictions = [], waterSources = [], symptomReports = [], now = new Date() } = {}) => {
  const activeAlerts = alerts.filter(alert => alert.villageId === village.id && alert.status !== "resolved");
  if (activeAlerts.some(alert => alert.severity === "red")) {
    return { level: "HIGH RISK", color: "#c0392b", bg: "#fce8e8", icon: "🔴", advice: "Avoid untreated water. Boil drinking water and contact a health centre if anyone is unwell.", updatedAt: newestDate(activeAlerts, "generatedAt") };
  }
  const villageSources = waterSources.filter(source => source.villageId === village.id);
  const latestWaterTest = newestDate(villageSources.flatMap(source => source.waterTests || []), "testDate");
  const latestSymptomReport = newestDate(symptomReports.filter(report => report.villageId === village.id), "reportDate");
  const hasRecentWaterTest = isRecent(latestWaterTest, 30, now);
  const hasRecentSymptomReport = isRecent(latestSymptomReport, 14, now);

  if (!hasRecentWaterTest || !hasRecentSymptomReport) {
    const amberAlert = activeAlerts.some(alert => alert.severity === "amber");
    if (amberAlert) {
      return { level: "CAUTION", color: "#e67e22", bg: "#fef3e0", icon: "🟡", advice: "Boil drinking water and report unusual symptoms to a health worker.", updatedAt: newestDate(activeAlerts, "generatedAt") };
    }
    return {
      level: "STATUS UNKNOWN", color: "#6e6254", bg: "#f0ebe2", icon: "◌",
      advice: "Recent water and health checks are needed before this village can be marked safe.",
      updatedAt: latestWaterTest && latestSymptomReport
        ? new Date(Math.min(latestWaterTest.getTime(), latestSymptomReport.getTime()))
        : latestWaterTest || latestSymptomReport,
    };
  }

  const prediction = predictions.find(item => item.villageId === village.id);
  if (prediction?.score >= 70) {
    return { level: "HIGH RISK", color: "#c0392b", bg: "#fce8e8", icon: "🔴", advice: "Recent reports indicate elevated risk. Boil drinking water and contact a health centre if anyone is unwell.", updatedAt: latestSymptomReport };
  }
  if (prediction?.score >= 40) {
    return { level: "CAUTION", color: "#e67e22", bg: "#fef3e0", icon: "🟡", advice: "Take care with drinking water and report unusual symptoms to a health worker.", updatedAt: latestSymptomReport };
  }
  if (activeAlerts.some(alert => alert.severity === "amber")) {
    return { level: "CAUTION", color: "#e67e22", bg: "#fef3e0", icon: "🟡", advice: "Boil drinking water and report unusual symptoms to a health worker.", updatedAt: newestDate(activeAlerts, "generatedAt") };
  }
  return { level: "SAFE", color: "#27ae60", bg: "#e8f5ef", icon: "🟢", advice: "Recent checks show no elevated risk. Continue regular hygiene practices.", updatedAt: latestSymptomReport };
};

export const formatStatusDate = date => date
  ? new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
  : "No recent checks";

export const getWaterSourceStatus = (source, now = new Date()) => {
  const latestTest = newestDate(source.waterTests || [], "testDate");
  if (!isRecent(latestTest, 30, now)) return { level: "UNKNOWN", color: "#6e6254", latestTest };
  const currentTest = source.waterTests.find(test => new Date(test.testDate).getTime() === latestTest.getTime());
  if (currentTest?.coliformFlag) return { level: "UNSAFE", color: "#c0392b", latestTest };
  if (Number(currentTest?.contaminationScore) > 0.6 || Number(currentTest?.turbidity) > 15) {
    return { level: "RISK", color: "#e67e22", latestTest };
  }
  return { level: "SAFE", color: "#27ae60", latestTest };
};
