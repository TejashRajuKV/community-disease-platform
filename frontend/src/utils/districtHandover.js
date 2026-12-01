const indiaDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
});

export function indiaDate(date) {
  const parts = Object.fromEntries(indiaDateFormatter.formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
export const isOverdue = (alert, today) => Boolean(
  alert.status !== "resolved" && alert.dueDate && alert.dueDate.slice(0, 10) < today
);

export function downloadCSV(filename, rows) {
  const content = rows.map(row => row.map(value => {
    const text = String(value ?? "");
    const safe = /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(text) ? `'${text}` : text;
    return `"${safe.replaceAll('"', '""')}"`;
  }).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildHandover({ villages, reports, alerts, interventions, start, end }) {
  const villageById = new Map(villages.map(village => [village.id, village]));
  const rows = [["Category", "District", "Village", "Status", "Date", "Severity", "Owner", "Due date", "Action"]];
  const lastReport = new Map();
  for (const report of reports) {
    const date = report.reportDate?.slice(0, 10);
    if (date && date <= end && date > (lastReport.get(report.villageId) || "")) lastReport.set(report.villageId, date);
  }
  for (const village of villages) {
    const last = lastReport.get(village.id);
    if (!last || last < start) rows.push(["Reporting gap", village.district, village.name, last ? "No report this week" : "No report on record", last]);
  }
  for (const alert of alerts) {
    const village = villageById.get(alert.villageId);
    if (village && alert.status !== "resolved") rows.push([
      "Active alert", village.district, village.name, alert.status,
      alert.generatedAt ? indiaDate(new Date(alert.generatedAt)) : "",
      alert.severity, alert.assignee?.name, alert.dueDate?.slice(0, 10),
    ]);
  }
  for (const intervention of interventions) {
    const village = villageById.get(intervention.alert?.villageId);
    if (!village || intervention.status !== "completed") continue;
    const date = intervention.completedAt ? indiaDate(new Date(intervention.completedAt)) : "";
    if (date >= start && date <= end) rows.push([
      "Completed action", village.district, village.name, "completed", date, "", "", "", intervention.actionType,
    ]);
  }
  return rows;
}
