import { useState } from "react";
import { buildHandover, downloadCSV } from "../utils/districtHandover";

export default function DistrictHandover({ villages, reports, alerts, interventions, start, end }) {
  const [district, setDistrict] = useState("");
  const districts = [...new Set(villages.map(item => item.district).filter(Boolean))].sort();
  const selected = district ? villages.filter(item => item.district === district) : villages;
  const rows = buildHandover({ villages: selected, reports, alerts, interventions, start, end });
  return (
    <section className="workflow-card district-handover" aria-labelledby="handover-title">
      <div>
        <h2 id="handover-title">Weekly district handover</h2>
        <p>{start} to {end} · Reporting gaps, active alerts and completed actions</p>
      </div>
      <label>Handover district <select value={district} onChange={event => setDistrict(event.target.value)}>
        <option value="">All districts</option>
        {districts.map(name => <option key={name}>{name}</option>)}
      </select></label>
      <button type="button" disabled={rows.length === 1} onClick={() => downloadCSV(`healthguard-handover-${end}.csv`, rows)}>Download handover CSV</button>
    </section>
  );
}
