import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

import { API, clearSession } from "../utils/api";
const token = () => localStorage.getItem("token");
const apiFetch = async (path, options = {}) => {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json", ...options.headers },
  });
  if (res.status === 401) { clearSession(); window.location.href = "/login"; }
  return res.json();
};

const navItems = [
  { icon: "⊞", label: "Dashboard", path: "/dashboard" },
  { icon: "🏘", label: "Villages", path: "/villages", active: true },
  { icon: "💧", label: "Water Sources", path: "/water-sources" },
  { icon: "🩺", label: "Symptom Reports", path: "/symptom-reports" },
  { icon: "🔔", label: "Alerts", path: "/alerts" },
  { icon: "🚑", label: "Interventions", path: "/interventions" },
  { icon: "🧠", label: "Predictions", path: "/predictions" },
];

const severityColor = { red: "#c0392b", amber: "#e67e22", green: "#27ae60" };

export default function VillageDetailPage() {
  const [village, setVillage] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [reports, setReports] = useState([]);
  const [waterSources, setWaterSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const { id: villageId } = useParams();

  useEffect(() => {
    if (!token()) { window.location.href = "/login"; return; }
    if (!villageId) { window.location.href = "/villages"; return; }

    Promise.all([
      apiFetch(`/villages/${villageId}`),
      apiFetch(`/predictions/${villageId}`),
      apiFetch("/alerts"),
      apiFetch("/symptom-reports"),
      apiFetch("/water-sources"),
    ]).then(([v, pred, a, r, ws]) => {
      setVillage(v?.village || v);
      setPrediction(Array.isArray(pred) ? null : pred);
      setAlerts(Array.isArray(a) ? a.filter(al => al.villageId === villageId) : []);
      setReports(Array.isArray(r) ? r.filter(rep => rep.villageId === villageId) : []);
      setWaterSources(Array.isArray(ws) ? ws.filter(w => w.villageId === villageId) : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [villageId]);

  // Build trend data from reports
  const trendData = reports
    .sort((a, b) => new Date(a.reportDate) - new Date(b.reportDate))
    .slice(-8)
    .map(r => ({
      date: new Date(r.reportDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
      total: r.diarrheaCount + r.vomitingCount + r.feverCount + r.jaundiceCount,
      diarrhea: r.diarrheaCount,
      fever: r.feverCount,
    }));

  const riskColor = prediction?.riskColor || "#8b6f47";
  const riskScore = prediction?.score || 0;
  const openAlerts = alerts.filter(a => a.status === "open" || a.status === "under_review");

  if (loading) {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "#f5f0e8", fontFamily: "'Caveat', cursive", fontSize: "28px", color: "#8b6f47" }}>
        Loading village data...
      </div>
    );
  }

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'DM Sans', sans-serif", background: "#f5f0e8", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;600;700&family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;}
        ::-webkit-scrollbar-track{background:#f5f0e8;}
        ::-webkit-scrollbar-thumb{background:#8b6f47;border-radius:3px;}
        .nav-item{display:flex;align-items:center;gap:12px;padding:11px 16px;cursor:pointer;transition:all 0.2s;border-radius:4px;text-decoration:none;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:500;color:rgba(245,240,232,0.55);}
        .nav-item:hover{background:rgba(245,240,232,0.08);color:rgba(245,240,232,0.9);}
        .nav-item.active{background:rgba(245,240,232,0.12);color:#f5f0e8;}
        .stamp{display:inline-block;border:2px solid currentColor;padding:3px 10px;font-family:'Space Mono',monospace;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;transform:rotate(-1.5deg);flex-shrink:0;}
        .section-card{background:#fdfaf3;border:1.5px solid #d4c4a0;overflow:hidden;margin-bottom:16px;}
        .section-header{padding:16px 20px;border-bottom:1.5px solid #d4c4a0;background:#faf7f0;display:flex;align-items:center;justify-content:space-between;}
        .stat-box{background:#f5f0e8;border:1px solid #d4c4a0;padding:14px 16px;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .fade-up{animation:fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) forwards;}
        .alert-row{padding:12px 16px;border-bottom:1px solid #ede8de;display:flex;align-items:center;gap:12px;}
        .alert-row:last-child{border-bottom:none;}
        .btn-sm{padding:6px 14px;font-family:'Space Mono',monospace;font-size:10px;letter-spacing:0.08em;border:1.5px solid #1a1008;background:transparent;cursor:pointer;color:#1a1008;transition:all 0.2s;text-decoration:none;}
        .btn-sm:hover{background:#1a1008;color:#f5f0e8;}
      `}</style>

      {/* SIDEBAR */}
      <aside style={{ width: sidebarOpen ? "240px" : "60px", background: "#1a1008", display: "flex", flexDirection: "column", transition: "width 0.3s", flexShrink: 0, position: "relative", zIndex: 10 }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 27px,rgba(245,240,232,0.03) 28px)", pointerEvents: "none" }} />
        <div style={{ padding: "20px 16px", borderBottom: "1px solid rgba(245,240,232,0.08)", display: "flex", alignItems: "center", gap: "10px", position: "relative", zIndex: 1 }}>
          <svg width="28" height="28" viewBox="0 0 32 32" style={{ flexShrink: 0 }}>
            <circle cx="16" cy="16" r="14" fill="none" stroke="#f5f0e8" strokeWidth="1.5" strokeDasharray="3 2" />
            <text x="16" y="21" textAnchor="middle" fontSize="15" fontFamily="Caveat" fill="#f5f0e8">H</text>
          </svg>
          {sidebarOpen && <span style={{ fontFamily: "'EB Garamond', serif", fontWeight: "700", fontSize: "18px", color: "#f5f0e8", whiteSpace: "nowrap" }}>HealthGuard</span>}
        </div>
        <nav style={{ flex: 1, padding: "16px 10px", position: "relative", zIndex: 1 }}>
          {sidebarOpen && <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "rgba(245,240,232,0.25)", letterSpacing: "0.2em", textTransform: "uppercase", padding: "0 6px", marginBottom: "10px" }}>Navigation</div>}
          {navItems.map(item => (
            <a key={item.path} href={item.path} className={`nav-item ${item.active ? "active" : ""}`} style={{ marginBottom: "4px" }}>
              <span style={{ fontSize: "16px", flexShrink: 0 }}>{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </a>
          ))}
        </nav>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ position: "absolute", top: "22px", right: "-12px", width: "24px", height: "24px", background: "#1a1008", border: "1.5px solid rgba(245,240,232,0.2)", borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(245,240,232,0.6)", fontSize: "10px", zIndex: 20 }}>
          {sidebarOpen ? "‹" : "›"}
        </button>
      </aside>

      {/* MAIN */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* TOP BAR */}
        <div style={{ background: "#fdfaf3", borderBottom: "1.5px solid #d4c4a0", padding: "0 28px", height: "60px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <a href="/villages" style={{ fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#8b6f47", textDecoration: "none" }}>← Villages</a>
            <div>
              <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>{village?.name || "Village Detail"}</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>{village?.block} · {village?.district}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            {openAlerts.length > 0 && (
              <span className="stamp" style={{ color: "#c0392b" }}>{openAlerts.length} OPEN ALERTS</span>
            )}
            <a href="/symptom-reports" className="btn-sm">+ SUBMIT REPORT</a>
          </div>
        </div>

        {/* CONTENT */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>

            {/* LEFT COLUMN */}
            <div>
              {/* Risk Score Card */}
              <div className="section-card fade-up" style={{ border: `1.5px solid ${riskColor}`, marginBottom: "16px" }}>
                <div className="section-header">
                  <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "18px", fontWeight: "700", color: "#1a1008" }}>Risk Assessment</div>
                  <span className="stamp" style={{ color: riskColor }}>{prediction?.riskClass || "?"}</span>
                </div>
                <div style={{ padding: "20px" }}>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: "16px", marginBottom: "16px" }}>
                    <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "72px", fontWeight: "700", color: riskColor, lineHeight: 1 }}>{riskScore}</div>
                    <div style={{ paddingBottom: "12px" }}>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#8b6f47", marginBottom: "4px" }}>RISK SCORE / 100</div>
                      <div style={{ width: "120px", height: "8px", background: "#ede8de", borderRadius: "4px", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${riskScore}%`, background: riskColor, transition: "width 1s ease" }} />
                      </div>
                    </div>
                  </div>

                  {/* Factor breakdown */}
                  {prediction?.factors && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {prediction.factors.map(f => (
                        <div key={f.name} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span style={{ fontSize: "14px" }}>{f.icon}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
                              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#8b6f47" }}>{f.name} ({f.weight})</span>
                              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#1a1008" }}>{f.score}/100</span>
                            </div>
                            <div style={{ height: "4px", background: "#ede8de", borderRadius: "2px", overflow: "hidden" }}>
                              <div style={{ height: "100%", width: `${f.score}%`, background: f.score > 70 ? "#c0392b" : f.score > 40 ? "#e67e22" : "#27ae60" }} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Low confidence flag */}
                  {reports.length < 3 && (
                    <div style={{ marginTop: "12px", background: "#fff9e6", border: "1px solid #f0d060", padding: "10px 12px", display: "flex", alignItems: "center", gap: "8px" }}>
                      <span>⚠️</span>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#5a4030" }}>
                        Low confidence — only {reports.length} report(s). Submit more data for accurate predictions.
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Village Info */}
              <div className="section-card fade-up">
                <div className="section-header">
                  <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "18px", fontWeight: "700", color: "#1a1008" }}>Village Info</div>
                </div>
                <div style={{ padding: "16px 20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  {[
                    { label: "Population", value: village?.population?.toLocaleString() },
                    { label: "Block", value: village?.block },
                    { label: "District", value: village?.district },
                    { label: "Coordinates", value: village?.latitude ? `${village.latitude}°N, ${village.longitude}°E` : "N/A" },
                    { label: "Total Reports", value: reports.length },
                    { label: "Water Sources", value: waterSources.length },
                    { label: "Total Alerts", value: alerts.length },
                    { label: "Added On", value: village?.createdAt ? new Date(village.createdAt).toLocaleDateString("en-IN") : "—" },
                  ].map(s => (
                    <div key={s.label} className="stat-box">
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#b0a090", marginBottom: "4px" }}>{s.label.toUpperCase()}</div>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "17px", fontWeight: "600", color: "#1a1008" }}>{s.value || "—"}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div>
              {/* Trend Chart */}
              <div className="section-card fade-up" style={{ marginBottom: "16px" }}>
                <div className="section-header">
                  <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "18px", fontWeight: "700", color: "#1a1008" }}>Case Trend</div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#8b6f47" }}>Last {trendData.length} reports</div>
                </div>
                <div style={{ padding: "16px" }}>
                  {trendData.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "40px", fontFamily: "'Caveat', cursive", fontSize: "20px", color: "#b0a090" }}>No reports yet</div>
                  ) : (
                    <ResponsiveContainer width="100%" height={180}>
                      <LineChart data={trendData} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                        <XAxis dataKey="date" tick={{ fontFamily: "'Space Mono', monospace", fontSize: 9, fill: "#8b6f47" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontFamily: "'Space Mono', monospace", fontSize: 9, fill: "#8b6f47" }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: "#1a1008", border: "none", borderRadius: "4px", fontFamily: "'Space Mono', monospace", fontSize: "11px" }} labelStyle={{ color: "#f5f0e8" }} itemStyle={{ color: "#f5f0e8" }} />
                        <Line type="monotone" dataKey="total" stroke={riskColor} strokeWidth={2.5} dot={{ fill: riskColor, r: 3 }} name="Total Cases" />
                        <Line type="monotone" dataKey="diarrhea" stroke="#8b6f47" strokeWidth={1.5} dot={false} strokeDasharray="4 2" name="Diarrhea" />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Recent Alerts */}
              <div className="section-card fade-up" style={{ marginBottom: "16px" }}>
                <div className="section-header">
                  <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "18px", fontWeight: "700", color: "#1a1008" }}>Alerts</div>
                  <a href="/alerts" className="btn-sm">VIEW ALL</a>
                </div>
                {alerts.length === 0 ? (
                  <div style={{ padding: "24px", textAlign: "center", fontFamily: "'Caveat', cursive", fontSize: "18px", color: "#b0a090" }}>No alerts for this village</div>
                ) : alerts.slice(0, 4).map(a => (
                  <div key={a.id} className="alert-row">
                    <span className="stamp" style={{ color: severityColor[a.severity] || "#8b6f47", fontSize: "9px" }}>{a.severity}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#1a1008", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.reasonSummary}</div>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#b0a090", marginTop: "2px" }}>{new Date(a.generatedAt).toLocaleDateString("en-IN")}</div>
                    </div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: a.status === "open" ? "#c0392b" : "#27ae60" }}>{a.status?.toUpperCase()}</div>
                  </div>
                ))}
              </div>

              {/* Water Sources */}
              <div className="section-card fade-up">
                <div className="section-header">
                  <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "18px", fontWeight: "700", color: "#1a1008" }}>Water Sources</div>
                  <a href="/water-sources" className="btn-sm">VIEW ALL</a>
                </div>
                {waterSources.length === 0 ? (
                  <div style={{ padding: "24px", textAlign: "center", fontFamily: "'Caveat', cursive", fontSize: "18px", color: "#b0a090" }}>No water sources</div>
                ) : waterSources.map(ws => (
                  <div key={ws.id} style={{ padding: "12px 16px", borderBottom: "1px solid #ede8de", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "15px", fontWeight: "600", color: "#1a1008", textTransform: "capitalize" }}>{ws.sourceType}</div>
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#8b6f47" }}>{ws.locationNote}</div>
                    </div>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: ws.status === "active" ? "#27ae60" : "#e67e22", border: `1px solid ${ws.status === "active" ? "#27ae60" : "#e67e22"}`, padding: "2px 8px" }}>
                      {ws.status?.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* DPDP Act Footer */}
          <div style={{ marginTop: "24px", padding: "14px 20px", background: "#fdfaf3", border: "1px solid #d4c4a0", display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "14px" }}>🔒</span>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47" }}>
              All symptom data is aggregated and anonymized per village, complying with India's <strong>DPDP Act 2023</strong>.
              Individual patient data is never stored or displayed.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
