import { useState, useEffect } from "react";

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
  { icon: "🏘", label: "Villages", path: "/villages" },
  { icon: "💧", label: "Water Sources", path: "/water-sources" },
  { icon: "🩺", label: "Symptom Reports", path: "/symptom-reports" },
  { icon: "🔔", label: "Alerts", path: "/alerts" },
  { icon: "🚑", label: "Interventions", path: "/interventions", active: true },
  { icon: "🧠", label: "Predictions", path: "/predictions" },
];

const actionIcons = {
  field_visit: "🚶",
  water_source_closure: "🚫",
  chlorine_distribution: "💊",
  medical_camp: "🏥",
  awareness_drive: "📢",
};

const statusColor = {
  planned: "#8b6f47",
  in_progress: "#e67e22",
  completed: "#27ae60",
  cancelled: "#c0392b",
};

export default function InterventionsPage() {
  const [interventions, setInterventions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [outcomeDraft, setOutcomeDraft] = useState("");
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({
    alertId: "",
    actionDate: new Date().toISOString().split("T")[0],
    actionType: "field_visit",
    status: "planned",
    outcomeNote: "",
  });

  useEffect(() => {
    if (!token()) { window.location.href = "/login"; return; }
    Promise.all([apiFetch("/interventions"), apiFetch("/alerts")]).then(([i, a]) => {
      setInterventions(Array.isArray(i) ? i : []);
      setAlerts(Array.isArray(a) ? a : []);
      setLoading(false);
    });
  }, []);

  const handleSubmit = async () => {
    if (!form.alertId) { alert("Please select an alert"); return; }
    setSubmitting(true);
    const data = await apiFetch("/interventions", { method: "POST", body: JSON.stringify(form) });
    if (data.intervention) {
      const updated = await apiFetch("/interventions");
      setInterventions(Array.isArray(updated) ? updated : []);
      setShowForm(false);
      setForm({ alertId: "", actionDate: new Date().toISOString().split("T")[0], actionType: "field_visit", status: "planned", outcomeNote: "" });
    }
    setSubmitting(false);
  };

  const persistIntervention = async (changes) => {
    if (!selected) return;
    setSavingUpdate(true);
    setUpdateError("");
    try {
      const data = await apiFetch(`/interventions/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({ outcomeNote: outcomeDraft, ...changes }),
      });
      if (!data.intervention) {
        setUpdateError(data.message || "Could not save the intervention update.");
        return;
      }
      setInterventions(prev => prev.map(item => item.id === selected.id ? data.intervention : item));
      setSelected(data.intervention);
      setOutcomeDraft(data.intervention.outcomeNote || "");
    } catch {
      setUpdateError("Could not connect to the server. Try again.");
    } finally {
      setSavingUpdate(false);
    }
  };

  const updateStatus = (status) => {
    persistIntervention({ status });
  };

  const filtered = interventions.filter(i => {
    if (filter === "all") return true;
    return i.status === filter;
  });

  const stats = {
    total: interventions.length,
    planned: interventions.filter(i => i.status === "planned").length,
    inProgress: interventions.filter(i => i.status === "in_progress").length,
    completed: interventions.filter(i => i.status === "completed").length,
  };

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
        .intervention-row{padding:16px 20px;border-bottom:1px solid #ede8de;transition:all 0.2s;cursor:pointer;display:flex;align-items:center;gap:16px;}
        .intervention-row:hover{background:#faf7f0;}
        .intervention-row.selected{background:#f0e8d8;border-left:3px solid #1a1008;}
        .filter-btn{padding:7px 16px;border:1.5px solid #d4c4a0;background:transparent;font-family:'Space Mono',monospace;font-size:10px;letter-spacing:0.08em;cursor:pointer;transition:all 0.2s;color:#8b6f47;}
        .filter-btn:hover{border-color:#8b6f47;color:#1a1008;}
        .filter-btn.active{background:#1a1008;color:#f5f0e8;border-color:#1a1008;}
        .sketch-input{width:100%;background:transparent;border:none;border-bottom:2px solid #8b6f47;padding:10px 4px;font-family:'EB Garamond',serif;font-size:17px;color:#1a1008;outline:none;transition:border-color 0.25s;}
        .sketch-input:focus{border-bottom-color:#1a1008;}
        .sketch-input::placeholder{color:#c4b49a;font-style:italic;}
        .btn-dark{background:#1a1008;color:#f5f0e8;border:none;padding:12px 24px;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:0.08em;cursor:pointer;transition:all 0.2s;}
        .btn-dark:hover{background:#c0392b;}
        .btn-dark:disabled{opacity:0.5;cursor:not-allowed;}
        .btn-outline{background:transparent;color:#1a1008;border:1.5px solid #1a1008;padding:10px 20px;font-family:'Space Mono',monospace;font-size:10px;letter-spacing:0.08em;cursor:pointer;transition:all 0.2s;}
        .btn-outline:hover{background:#1a1008;color:#f5f0e8;}
        .stat-card{background:#fdfaf3;border:1.5px solid #d4c4a0;padding:20px 24px;position:relative;overflow:hidden;}
        .stat-card::before{content:'';position:absolute;top:0;left:0;right:0;bottom:0;background:repeating-linear-gradient(transparent,transparent 27px,rgba(180,160,120,0.06) 28px);pointer-events:none;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .fade-up{animation:fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) forwards;}
        .timeline-dot{width:12px;height:12px;border-radius:50%;border:2px solid currentColor;flex-shrink:0;background:#f5f0e8;}
        .timeline-line{width:2px;background:#d4c4a0;flex:1;min-height:20px;}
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
          <div>
            <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>Interventions</div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>{interventions.length} total · {stats.inProgress} in progress</div>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            {["all", "planned", "in_progress", "completed"].map(f => (
              <button key={f} className={`filter-btn ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
                {f.replace("_", " ").toUpperCase()}
              </button>
            ))}
            <button className="btn-dark" style={{ marginLeft: "8px" }} onClick={() => setShowForm(!showForm)}>+ LOG INTERVENTION</button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px" }}>
          {/* STAT CARDS */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "16px", marginBottom: "24px" }}>
            {[
              { label: "Total", value: stats.total, color: "#1a1008" },
              { label: "Planned", value: stats.planned, color: "#8b6f47" },
              { label: "In Progress", value: stats.inProgress, color: "#e67e22" },
              { label: "Completed", value: stats.completed, color: "#27ae60" },
            ].map((s, i) => (
              <div key={i} className="stat-card fade-up" style={{ animationDelay: `${i * 0.08}s`, opacity: 0 }}>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "10px" }}>{s.label.toUpperCase()}</div>
                <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "44px", fontWeight: "700", color: s.color, lineHeight: 1 }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* ADD FORM */}
          {showForm && (
            <div style={{ background: "#fdfaf3", border: "1.5px solid #d4c4a0", padding: "28px", marginBottom: "24px", position: "relative" }}>
              <div style={{ position: "absolute", top: "-10px", left: "20px", background: "#f5f0e8", padding: "0 10px" }}>
                <span style={{ fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#8b6f47" }}>log new intervention</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "24px", marginBottom: "20px" }}>
                <div>
                  <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>LINKED ALERT *</label>
                  <select className="sketch-input" value={form.alertId} onChange={e => setForm(p => ({ ...p, alertId: e.target.value }))}>
                    <option value="">Select alert...</option>
                    {alerts.map(a => <option key={a.id} value={a.id}>{a.village?.name} — {a.severity?.toUpperCase()} — {a.status}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>ACTION TYPE *</label>
                  <select className="sketch-input" value={form.actionType} onChange={e => setForm(p => ({ ...p, actionType: e.target.value }))}>
                    <option value="field_visit">Field Visit</option>
                    <option value="water_source_closure">Water Source Closure</option>
                    <option value="chlorine_distribution">Chlorine Distribution</option>
                    <option value="medical_camp">Medical Camp</option>
                    <option value="awareness_drive">Awareness Drive</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>ACTION DATE *</label>
                  <input className="sketch-input" type="date" value={form.actionDate} onChange={e => setForm(p => ({ ...p, actionDate: e.target.value }))} />
                </div>
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>OUTCOME NOTE</label>
                <textarea className="sketch-input" rows={3} placeholder="Describe what was done, findings, and next steps..." value={form.outcomeNote} onChange={e => setForm(p => ({ ...p, outcomeNote: e.target.value }))} style={{ resize: "vertical" }} />
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <button className="btn-dark" onClick={handleSubmit} disabled={submitting || !form.alertId}>{submitting ? "SAVING..." : "LOG INTERVENTION →"}</button>
                <button className="btn-outline" onClick={() => setShowForm(false)}>CANCEL</button>
              </div>
            </div>
          )}

          {/* MAIN CONTENT */}
          <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 400px" : "1fr", gap: "24px" }}>
            {/* LIST */}
            <div style={{ background: "#fdfaf3", border: "1.5px solid #d4c4a0", overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1.5px solid #d4c4a0", background: "#faf7f0" }}>
                <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "17px", fontWeight: "700", color: "#1a1008" }}>
                  {filter === "all" ? "All Interventions" : filter.replace("_", " ").charAt(0).toUpperCase() + filter.replace("_", " ").slice(1)}
                </div>
              </div>

              {loading ? (
                <div style={{ padding: "60px", textAlign: "center", fontFamily: "'Caveat', cursive", fontSize: "24px", color: "#8b6f47" }}>Loading...</div>
              ) : filtered.length === 0 ? (
                <div style={{ padding: "60px", textAlign: "center" }}>
                  <div style={{ fontFamily: "'Caveat', cursive", fontSize: "28px", color: "#8b6f47", marginBottom: "8px" }}>No interventions yet</div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#b0a090" }}>Log interventions from the Alerts page or click "+ Log Intervention" above</div>
                </div>
              ) : filtered.map((item, i) => (
                <div key={item.id} className={`intervention-row fade-up ${selected?.id === item.id ? "selected" : ""}`} style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }} onClick={() => {
                  const next = selected?.id === item.id ? null : item;
                  setSelected(next);
                  setOutcomeDraft(next?.outcomeNote || "");
                  setUpdateError("");
                }}>
                  <div style={{ fontSize: "24px" }}>{actionIcons[item.actionType] || "🚑"}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "17px", fontWeight: "600", color: "#1a1008" }}>
                        {item.actionType?.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
                      </div>
                    </div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47" }}>
                      {item.alert?.village?.name || "Unknown Village"} · {new Date(item.actionDate).toLocaleDateString("en-IN")}
                    </div>
                    {item.outcomeNote && (
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "14px", fontStyle: "italic", color: "#8b6f47", marginTop: "4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        "{item.outcomeNote}"
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <span className="stamp" style={{ color: statusColor[item.status] || "#8b6f47" }}>{item.status?.replace("_", " ") || "planned"}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* DETAIL PANEL */}
            {selected && (
              <div style={{ background: "#fdfaf3", border: "1.5px solid #d4c4a0", overflow: "hidden", alignSelf: "start" }}>
                <div style={{ padding: "16px 20px", borderBottom: "1.5px solid #d4c4a0", background: "#faf7f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "17px", fontWeight: "700", color: "#1a1008" }}>Intervention Detail</div>
                  <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#8b6f47" }}>close ×</button>
                </div>

                <div style={{ padding: "24px" }}>
                  <div style={{ fontSize: "40px", marginBottom: "16px", textAlign: "center" }}>{actionIcons[selected.actionType] || "🚑"}</div>
                  <h2 style={{ fontFamily: "'EB Garamond', serif", fontSize: "22px", fontWeight: "700", color: "#1a1008", textAlign: "center", marginBottom: "4px" }}>
                    {selected.actionType?.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
                  </h2>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", textAlign: "center", marginBottom: "24px" }}>
                    {new Date(selected.actionDate).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                  </div>

                  {selected.alert && <section className="workflow-card">
                    <h3>Linked alert</h3>
                    <p>{selected.alert.assignee?.name || "Unassigned"} · {selected.alert.dueDate ? `Due ${selected.alert.dueDate.slice(0, 10)}` : "No due date"}</p>
                    <a href={`/alerts?alert=${encodeURIComponent(selected.alert.id)}`}>Open alert →</a>
                  </section>}
                  {/* Timeline */}
                  <div style={{ marginBottom: "24px" }}>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "16px" }}>TIMELINE</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
                      {[
                        { label: "Alert raised", done: true, color: "#c0392b" },
                        { label: "Intervention logged", done: true, color: "#e67e22" },
                        { label: "Action in progress", done: selected.status === "in_progress" || selected.status === "completed", color: "#e67e22" },
                        { label: "Resolved", done: selected.status === "completed", color: "#27ae60" },
                      ].map((step, i, arr) => (
                        <div key={i} style={{ display: "flex", gap: "12px", alignItems: "stretch" }}>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <div className="timeline-dot" style={{ color: step.done ? step.color : "#d4c4a0", background: step.done ? step.color : "#f5f0e8", border: `2px solid ${step.done ? step.color : "#d4c4a0"}` }} />
                            {i < arr.length - 1 && <div className="timeline-line" />}
                          </div>
                          <div style={{ paddingBottom: i < arr.length - 1 ? "16px" : "0", paddingTop: "0" }}>
                            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: step.done ? "#1a1008" : "#b0a090", fontWeight: step.done ? "500" : "400" }}>{step.label}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Response record */}
                  <div className="response-record">
                    <label htmlFor="intervention-outcome" style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#285e7d", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>RESPONSE OUTCOME</label>
                    <textarea
                      id="intervention-outcome"
                      className="sketch-input"
                      rows={4}
                      maxLength={2000}
                      placeholder="What was done? What changed? Note any next steps…"
                      value={outcomeDraft}
                      onChange={event => setOutcomeDraft(event.target.value)}
                      style={{ resize: "vertical", border: "1px solid #d4c9b6", padding: "10px", background: "#fffdf7", lineHeight: 1.5 }}
                    />
                    <div className="response-record-footer">
                      <span>{outcomeDraft.length}/2000</span>
                      <button className="btn-sm" type="button" onClick={() => persistIntervention({})} disabled={savingUpdate || outcomeDraft === (selected.outcomeNote || "")}>
                        {savingUpdate ? "SAVING…" : "SAVE NOTE"}
                      </button>
                    </div>
                  </div>
                  {updateError && <div role="alert" className="intervention-update-error">{updateError}</div>}

                  {/* Update status */}
                  <div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "10px" }}>UPDATE STATUS</div>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {["planned", "in_progress", "completed", "cancelled"].map(s => (
                        <button key={s} onClick={() => updateStatus(s)} disabled={savingUpdate || (s === "completed" && !outcomeDraft.trim())} style={{ padding: "6px 14px", border: `1.5px solid ${selected.status === s ? "#285e7d" : "#d4c9b6"}`, background: selected.status === s ? "#285e7d" : "transparent", color: selected.status === s ? "#fff" : "#69746d", fontFamily: "'Space Mono', monospace", fontSize: "9px", letterSpacing: "0.08em", cursor: "pointer", transition: "all 0.2s", opacity: s === "completed" && !outcomeDraft.trim() ? .45 : 1 }}>
                          {s.replace("_", " ").toUpperCase()}
                        </button>
                      ))}
                    </div>
                    {selected.status !== "completed" && !outcomeDraft.trim() && <div className="completion-hint">Add a response outcome before marking this action complete.</div>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
