import { useState, useEffect } from "react";
import AlertResponse from "../components/AlertResponse";
import { indiaDate, isOverdue } from "../utils/districtHandover";

import { API, clearSession } from "../utils/api";
const token = () => localStorage.getItem("token");
const apiFetch = async (path, options = {}) => {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json", ...options.headers },
  });
  if (res.status === 401) { clearSession(); window.location.href = "/login"; }
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed.");
  return data;
};

// CSV Export helper
const exportAlertsCSV = (alerts) => {
  const headers = ["Village", "Block", "District", "Severity", "Risk Score", "Status", "Reason", "Generated At", "Acknowledged By", "Acknowledged At"];
  const rows = alerts.map(a => [
    a.village?.name || "",
    a.village?.block || "",
    a.village?.district || "",
    a.severity || "",
    a.riskScore || "",
    a.status || "",
    (a.reasonSummary || "").replace(/,/g, ";"),
    a.generatedAt ? new Date(a.generatedAt).toLocaleString("en-IN") : "",
    a.acknowledgedBy || "",
    a.acknowledgedAt ? new Date(a.acknowledgedAt).toLocaleString("en-IN") : "",
  ]);
  const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `healthguard_alerts_${new Date().toISOString().split("T")[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

const navItems = [
  { icon: "⊞", label: "Dashboard", path: "/dashboard" },
  { icon: "🏘", label: "Villages", path: "/villages" },
  { icon: "💧", label: "Water Sources", path: "/water-sources" },
  { icon: "🩺", label: "Symptom Reports", path: "/symptom-reports" },
  { icon: "🔔", label: "Alerts", path: "/alerts", active: true },
  { icon: "🚑", label: "Interventions", path: "/interventions" },
  { icon: "🧠", label: "Predictions", path: "/predictions" },
];

const severityColor = { red: "#c0392b", amber: "#e67e22", green: "#27ae60" };

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [interventionNote, setInterventionNote] = useState("");
  const [interventionType, setInterventionType] = useState("field_visit");
  const [submitting, setSubmitting] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [staff, setStaff] = useState([]);
  const [error, setError] = useState("");
  const [profile] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
  });
  const canManage = ["admin", "district_officer"].includes(profile?.role);
  const today = indiaDate(new Date());

  useEffect(() => {
    if (!token()) { window.location.href = "/login"; return; }
    apiFetch("/alerts").then(data => {
      setAlerts(data);
      const requested = new URLSearchParams(window.location.search).get("alert");
      if (requested) setSelected(data.find(item => item.id === requested) || null);
    }).catch(err => setError(err.message)).finally(() => setLoading(false));
    if (canManage) apiFetch("/alerts/assignees").then(setStaff).catch(err => setError(err.message));
  }, [canManage]);

  const saveAlert = async (id, endpoint, data) => {
    const { alert } = await apiFetch(`/alerts/${id}/${endpoint}`, { method: "PATCH", body: JSON.stringify(data) });
    setAlerts(previous => previous.map(item => item.id === id ? alert : item));
    setSelected(previous => previous?.id === id ? alert : previous);
  };

  const logIntervention = async () => {
    if (!selected || !interventionNote) return;
    setSubmitting(true);
    setError("");
    try {
      await apiFetch("/interventions", {
      method: "POST",
      body: JSON.stringify({
        alertId: selected.id,
        actionDate: new Date().toISOString(),
        actionType: interventionType,
        status: "in_progress",
        outcomeNote: interventionNote,
      }),
    });
      setInterventionNote("");
      await saveAlert(selected.id, "status", { status: "intervention_started" });
    } catch (err) { setError(err.message); }
    finally { setSubmitting(false); }
  };

  const filtered = alerts.filter(a => {
    const matches = {
      all: true, open: a.status === "open", red: a.severity === "red", amber: a.severity === "amber",
      resolved: a.status === "resolved", overdue: isOverdue(a, today), mine: Boolean(profile?.id && a.assigneeId === profile.id && a.status !== "resolved"),
    };
    const matchSearch = search ? (a.village?.name?.toLowerCase().includes(search.toLowerCase()) || a.village?.block?.toLowerCase().includes(search.toLowerCase()) || a.reasonSummary?.toLowerCase().includes(search.toLowerCase())) : true;
    return matches[filter] && matchSearch;
  });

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
        .alert-row{padding:16px 20px;border-bottom:1px solid #ede8de;transition:all 0.2s;cursor:pointer;display:flex;align-items:center;gap:16px;}
        .alert-row:hover{background:#faf7f0;}
        .alert-row.selected{background:#f0e8d8;border-left:3px solid #1a1008;}
        .filter-btn{padding:7px 16px;border:1.5px solid #d4c4a0;background:transparent;font-family:'Space Mono',monospace;font-size:10px;letter-spacing:0.08em;cursor:pointer;transition:all 0.2s;color:#8b6f47;}
        .filter-btn:hover{border-color:#8b6f47;color:#1a1008;}
        .filter-btn.active{background:#1a1008;color:#f5f0e8;border-color:#1a1008;}
        .sketch-input{width:100%;background:transparent;border:none;border-bottom:2px solid #8b6f47;padding:10px 4px;font-family:'EB Garamond',serif;font-size:17px;color:#1a1008;outline:none;transition:border-color 0.25s;}
        .sketch-input:focus{border-bottom-color:#1a1008;}
        .sketch-input::placeholder{color:#c4b49a;font-style:italic;}
        .btn-dark{background:#1a1008;color:#f5f0e8;border:none;padding:12px 24px;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:0.08em;cursor:pointer;transition:all 0.2s;}
        .btn-dark:hover{background:#c0392b;}
        .btn-dark:disabled{opacity:0.5;cursor:not-allowed;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .fade-up{animation:fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) forwards;}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        .live-dot{width:8px;height:8px;border-radius:50%;background:#c0392b;animation:pulse 1.5s ease-in-out infinite;display:inline-block;}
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
        <div className="alert-toolbar" style={{ background: "#fdfaf3", borderBottom: "1.5px solid #d4c4a0", padding: "10px 20px", minHeight: "60px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>Alert Queue</div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>{alerts.length} total · {alerts.filter(a => a.status === "open").length} open</div>
          </div>
          <div className="alert-toolbar" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search alerts..." style={{ padding: "8px 14px", border: "1.5px solid #d4c4a0", background: "#fdfaf3", fontFamily: "'EB Garamond', serif", fontSize: "15px", color: "#1a1008", outline: "none", width: "200px" }} />
            {["all", "open", "red", "amber", "resolved", "overdue", "mine"].map(f => (
              <button key={f} className={`filter-btn ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f.toUpperCase()}</button>
            ))}
            <button onClick={() => exportAlertsCSV(filtered)} style={{ padding: "7px 14px", border: "1.5px solid #27ae60", background: "transparent", fontFamily: "'Space Mono', monospace", fontSize: "10px", letterSpacing: "0.08em", cursor: "pointer", color: "#27ae60", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = "#27ae60"; e.currentTarget.style.color = "#fff"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#27ae60"; }}>
              ↓ EXPORT CSV
            </button>
          </div>
        </div>

        {error && <p className="workflow-card" role="alert">{error}</p>}
        {/* SPLIT VIEW */}
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: selected ? "1fr 1fr" : "1fr", overflow: "hidden" }}>
          {/* ALERTS LIST */}
          <div style={{ overflowY: "auto", borderRight: selected ? "1.5px solid #d4c4a0" : "none" }}>
            {loading ? (
              <div style={{ padding: "60px", textAlign: "center", fontFamily: "'Caveat', cursive", fontSize: "24px", color: "#8b6f47" }}>Loading alerts...</div>
            ) : filtered.length === 0 ? (
              <div style={{ padding: "60px", textAlign: "center" }}>
                <div style={{ fontFamily: "'Caveat', cursive", fontSize: "28px", color: "#8b6f47", marginBottom: "8px" }}>No alerts found</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#b0a090" }}>Submit symptom reports to trigger alerts automatically</div>
              </div>
            ) : filtered.map((a, i) => (
              <div key={a.id} className={`alert-row fade-up ${selected?.id === a.id ? "selected" : ""}`} style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }} onClick={() => setSelected(selected?.id === a.id ? null : a)}>
                <span className="stamp" style={{ color: severityColor[a.severity] || "#8b6f47" }}>{a.severity || "?"}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "17px", fontWeight: "600", color: "#1a1008" }}>{a.village?.name || "Unknown Village"}</div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47", marginTop: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.assignee?.name || "Unassigned"}{isOverdue(a, today) ? " · Overdue" : ""}{a.dueDate ? ` · Due ${a.dueDate.slice(0, 10)}` : ""}</div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#b0a090", marginTop: "4px" }}>{new Date(a.generatedAt).toLocaleString("en-IN")}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: a.status === "open" ? "#c0392b" : "#27ae60", letterSpacing: "0.08em" }}>{a.status?.toUpperCase().replace("_", " ")}</div>
                  {a.riskScore && <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "22px", fontWeight: "700", color: severityColor[a.severity] || "#8b6f47" }}>{Math.round(a.riskScore)}</div>}
                </div>
              </div>
            ))}
          </div>

          {/* DETAIL PANEL */}
          {selected && (
            <div style={{ overflowY: "auto", padding: "28px", background: "#fdfaf3" }}>
              <div style={{ position: "relative", paddingTop: "0" }}>
                <div style={{ position: "absolute", top: "0", right: "0", fontFamily: "'Caveat', cursive", fontSize: "80px", color: "rgba(26,16,8,0.04)", lineHeight: 1, userSelect: "none" }}>{selected.severity?.toUpperCase()}</div>

                <div style={{ marginBottom: "24px" }}>
                  <span className="stamp" style={{ color: severityColor[selected.severity], fontSize: "11px", marginBottom: "12px", display: "inline-block" }}>{selected.severity?.toUpperCase()} ALERT</span>
                  <h2 style={{ fontFamily: "'EB Garamond', serif", fontSize: "28px", fontWeight: "700", color: "#1a1008", marginBottom: "4px" }}>{selected.village?.name}</h2>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>{selected.village?.block} · {selected.village?.district}</div>
                </div>

                {/* Risk score */}
                <div style={{ background: "#f5f0e8", border: "1.5px solid #d4c4a0", padding: "20px", marginBottom: "20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                    <div>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "6px" }}>RISK SCORE</div>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "52px", fontWeight: "700", color: severityColor[selected.severity] || "#8b6f47", lineHeight: 1 }}>{Math.round(selected.riskScore || 0)}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginBottom: "6px" }}>STATUS</div>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "18px", fontWeight: "700", color: "#1a1008" }}>{selected.status?.replace("_", " ").toUpperCase()}</div>
                    </div>
                  </div>
                  {/* Risk score bar */}
                  <div style={{ height: "6px", background: "#d4c4a0", borderRadius: "3px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${Math.min(100, selected.riskScore || 0)}%`, background: severityColor[selected.severity] || "#8b6f47" }} />
                  </div>
                  {/* Acknowledgement info */}
                  {selected.acknowledgedBy && (
                    <div style={{ marginTop: "12px", padding: "8px 12px", background: "#e8f5ef", border: "1px solid #27ae60", display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "14px" }}>✅</span>
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#1a6b4a" }}>
                        Acknowledged by <strong>{selected.acknowledgedBy}</strong>
                        {selected.acknowledgedAt && ` on ${new Date(selected.acknowledgedAt).toLocaleString("en-IN")}`}
                      </div>
                    </div>
                  )}
                </div>

                {/* Reason */}
                <div style={{ marginBottom: "20px" }}>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "10px" }}>REASON SUMMARY</div>
                  <div style={{ background: "#fff9e6", border: "1px solid #f0d060", padding: "14px 16px", fontFamily: "'EB Garamond', serif", fontSize: "16px", fontStyle: "italic", color: "#5a4030", lineHeight: "1.6" }}>
                    {selected.reasonSummary || "No reason provided"}
                  </div>
                </div>

                <AlertResponse key={selected.id} alert={selected} staff={staff} canManage={canManage}
                  save={(endpoint, data) => saveAlert(selected.id, endpoint, data)} />
                {/* Status actions */}
                <div style={{ marginBottom: "24px" }}>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "10px" }}>UPDATE STATUS</div>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {["open", "under_review", "intervention_started", "resolved"].filter(s => s !== "resolved" || canManage).map(s => (
                      <button key={s} onClick={() => saveAlert(selected.id, "status", { status: s }).catch(err => setError(err.message))} style={{ padding: "6px 14px", border: `1.5px solid ${selected.status === s ? "#1a1008" : "#d4c4a0"}`, background: selected.status === s ? "#1a1008" : "transparent", color: selected.status === s ? "#f5f0e8" : "#8b6f47", fontFamily: "'Space Mono', monospace", fontSize: "9px", letterSpacing: "0.08em", cursor: "pointer", transition: "all 0.2s" }}>
                        {s.replace("_", " ").toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Log intervention */}
                <div style={{ borderTop: "1.5px solid #d4c4a0", paddingTop: "20px" }}>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "14px" }}>LOG INTERVENTION</div>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", display: "block", marginBottom: "6px" }}>ACTION TYPE</label>
                    <select value={interventionType} onChange={e => setInterventionType(e.target.value)} style={{ width: "100%", padding: "10px 4px", background: "transparent", border: "none", borderBottom: "2px solid #8b6f47", fontFamily: "'EB Garamond', serif", fontSize: "17px", color: "#1a1008", outline: "none" }}>
                      <option value="field_visit">Field Visit</option>
                      <option value="water_source_closure">Water Source Closure</option>
                      <option value="chlorine_distribution">Chlorine Distribution</option>
                      <option value="medical_camp">Medical Camp</option>
                      <option value="awareness_drive">Awareness Drive</option>
                    </select>
                  </div>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", display: "block", marginBottom: "6px" }}>OUTCOME NOTE</label>
                    <textarea className="sketch-input" rows={3} placeholder="Describe the intervention taken..." value={interventionNote} onChange={e => setInterventionNote(e.target.value)} style={{ resize: "vertical", width: "100%", background: "transparent", border: "none", borderBottom: "2px solid #8b6f47", padding: "10px 4px", fontFamily: "'EB Garamond', serif", fontSize: "17px", color: "#1a1008", outline: "none" }} />
                  </div>
                  <button className="btn-dark" onClick={logIntervention} disabled={submitting || !interventionNote}>
                    {submitting ? "LOGGING..." : "LOG INTERVENTION →"}
                  </button>
                </div>

                {/* DPDP Footer */}
                <div style={{ marginTop: "24px", padding: "12px", background: "#f5f0e8", border: "1px solid #d4c4a0", display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "12px" }}>🔒</span>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#8b6f47" }}>Data anonymized per DPDP Act 2023</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
