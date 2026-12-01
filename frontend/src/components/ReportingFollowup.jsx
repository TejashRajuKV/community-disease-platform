import { useState } from "react";
import { downloadCSV } from "../utils/districtHandover";

export default function ReportingFollowup({ villages, reports, windowStart, windowEnd }) {
  const [district, setDistrict] = useState("");
  const latestByVillage = new Map();
  for (const report of reports) {
    const date = String(report.reportDate || "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > windowEnd) continue;
    if (date > (latestByVillage.get(report.villageId) || "")) latestByVillage.set(report.villageId, date);
  }

  const districts = [...new Set(villages.map(village => village.district).filter(Boolean))].sort();
  const queue = villages
    .filter(village => !district || village.district === district)
    .map(village => ({ ...village, lastReport: latestByVillage.get(village.id) || "" }))
    .filter(village => village.lastReport < windowStart)
    .sort((a, b) => a.lastReport.localeCompare(b.lastReport) || a.name.localeCompare(b.name));

  return (
    <details className="reporting-queue" id="reporting-followup">
      <summary>Reporting follow-up</summary>
      <div className="reporting-queue-body">
        <div className="reporting-queue-controls">
          <label>District <select value={district} onChange={event => setDistrict(event.target.value)}>
            <option value="">All districts</option>
            {districts.map(name => <option key={name}>{name}</option>)}
          </select></label>
          <p role="status">{queue.length} without a report in the last 7 days</p>
          <button className="btn-sm" type="button" disabled={!queue.length} onClick={() => downloadCSV(
            `healthguard-reporting-followup-${windowEnd}.csv`,
            [["Village", "District", "Last report"], ...queue.map(village => [
              village.name, village.district, village.lastReport || "No reports on record",
            ])]
          )}>Download CSV</button>
        </div>
        {!queue.length && <p>{villages.length ? "No villages need follow-up in this view." : "No villages are registered yet."}</p>}
        <ul className="reporting-queue-list">
          {queue.map(village => (
            <li key={village.id}>
              <div><strong>{village.name}</strong><span>{village.district || "District unassigned"}</span></div>
              <span>{village.lastReport ? <>Last report <time dateTime={village.lastReport}>{village.lastReport}</time></> : "No reports on record"}</span>
              <a href={`/symptom-reports?village=${encodeURIComponent(village.id)}`} aria-label={`File report for ${village.name}`}>File report →</a>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
