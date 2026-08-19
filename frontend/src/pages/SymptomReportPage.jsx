import { useState, useEffect } from "react";

const API = "http://localhost:3001";
const token = () => localStorage.getItem("token");
const apiFetch = async (path, options = {}) => {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json", ...options.headers },
  });
  if (res.status === 401) { localStorage.clear(); window.location.href = "/login"; }
  return res.json();
};

const navItems = [
  { icon: "⊞", label: "Dashboard", path: "/dashboard" },
  { icon: "🏘", label: "Villages", path: "/villages" },
  { icon: "💧", label: "Water Sources", path: "/water-sources" },
  { icon: "🩺", label: "Symptom Reports", path: "/symptom-reports", active: true },
  { icon: "🔔", label: "Alerts", path: "/alerts" },
  { icon: "🚑", label: "Interventions", path: "/interventions" },
  { icon: "🧠", label: "Predictions", path: "/predictions" },
];

const Sidebar = ({ open, setOpen }) => (
  <aside style={{ width: open ? "240px" : "60px", background: "#1a1008", display: "flex", flexDirection: "column", transition: "width 0.3s", flexShrink: 0, position: "relative", zIndex: 10 }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 27px,rgba(245,240,232,0.03) 28px)", pointerEvents: "none" }} />
    <div style={{ padding: "20px 16px", borderBottom: "1px solid rgba(245,240,232,0.08)", display: "flex", alignItems: "center", gap: "10px", position: "relative", zIndex: 1 }}>
      <svg width="28" height="28" viewBox="0 0 32 32" style={{ flexShrink: 0 }}>
        <circle cx="16" cy="16" r="14" fill="none" stroke="#f5f0e8" strokeWidth="1.5" strokeDasharray="3 2" />
        <text x="16" y="21" textAnchor="middle" fontSize="15" fontFamily="Caveat" fill="#f5f0e8">H</text>
      </svg>
      {open && <span style={{ fontFamily: "'EB Garamond', serif", fontWeight: "700", fontSize: "18px", color: "#f5f0e8", whiteSpace: "nowrap" }}>HealthGuard</span>}
    </div>
    <nav style={{ flex: 1, padding: "16px 10px", position: "relative", zIndex: 1 }}>
      {open && <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "rgba(245,240,232,0.25)", letterSpacing: "0.2em", textTransform: "uppercase", padding: "0 6px", marginBottom: "10px" }}>Navigation</div>}
      {navItems.map(item => (
        <a key={item.path} href={item.path} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "11px 16px", cursor: "pointer", transition: "all 0.2s", borderRadius: "4px", textDecoration: "none", fontFamily: "'DM Sans',sans-serif", fontSize: "14px", fontWeight: "500", color: item.active ? "#f5f0e8" : "rgba(245,240,232,0.55)", background: item.active ? "rgba(245,240,232,0.12)" : "transparent", marginBottom: "4px" }}>
          <span style={{ fontSize: "16px", flexShrink: 0 }}>{item.icon}</span>
          {open && <span>{item.label}</span>}
        </a>
      ))}
    </nav>
    <button onClick={() => setOpen(!open)} style={{ position: "absolute", top: "22px", right: "-12px", width: "24px", height: "24px", background: "#1a1008", border: "1.5px solid rgba(245,240,232,0.2)", borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(245,240,232,0.6)", fontSize: "10px", zIndex: 20 }}>
      {open ? "‹" : "›"}
    </button>
  </aside>
);

export function SymptomReportPage() {
  const [villages, setVillages] = useState([]);
  const [reports, setReports] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    villageId: "", reportDate: new Date().toISOString().split("T")[0],
    diarrheaCount: 0, vomitingCount: 0, feverCount: 0, jaundiceCount: 0,
    householdsAffected: 0, sourceType: "ASHA worker",
  });

  useEffect(() => {
    if (!token()) { window.location.href = "/login"; return; }
    Promise.all([apiFetch("/villages"), apiFetch("/symptom-reports")]).then(([v, r]) => {
      setVillages(Array.isArray(v) ? v : []);
      setReports(Array.isArray(r) ? r : []);
    });
  }, []);

  const total = parseInt(form.diarrheaCount || 0) + parseInt(form.vomitingCount || 0) + parseInt(form.feverCount || 0) + parseInt(form.jaundiceCount || 0);
  const riskLevel = total > 30 ? "RED" : total > 10 ? "AMBER" : "GREEN";
  const riskColor = { RED: "#c0392b", AMBER: "#e67e22", GREEN: "#27ae60" }[riskLevel];

  const handleSubmit = async () => {
    if (!form.villageId) { alert("Please select a village"); return; }
    setSubmitting(true);
    await apiFetch("/symptom-reports", { method: "POST", body: JSON.stringify({ ...form, diarrheaCount: parseInt(form.diarrheaCount), vomitingCount: parseInt(form.vomitingCount), feverCount: parseInt(form.feverCount), jaundiceCount: parseInt(form.jaundiceCount), householdsAffected: parseInt(form.householdsAffected) }) });
    setSuccess(true);
    setForm({ villageId: "", reportDate: new Date().toISOString().split("T")[0], diarrheaCount: 0, vomitingCount: 0, feverCount: 0, jaundiceCount: 0, householdsAffected: 0, sourceType: "ASHA worker" });
    setTimeout(() => setSuccess(false), 4000);
    const r = await apiFetch("/symptom-reports");
    setReports(Array.isArray(r) ? r : []);
    setSubmitting(false);
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'DM Sans', sans-serif", background: "#f5f0e8", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;600;700&family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;}
        ::-webkit-scrollbar-track{background:#f5f0e8;}
        ::-webkit-scrollbar-thumb{background:#8b6f47;border-radius:3px;}
        .sketch-input{width:100%;background:transparent;border:none;border-bottom:2px solid #8b6f47;padding:10px 4px;font-family:'EB Garamond',serif;font-size:17px;color:#1a1008;outline:none;transition:border-color 0.25s;}
        .sketch-input:focus{border-bottom-color:#1a1008;}
        .sketch-input::placeholder{color:#c4b49a;font-style:italic;}
        .counter-btn{width:36px;height:36px;border:1.5px solid #d4c4a0;background:#fdfaf3;cursor:pointer;font-size:18px;font-family:'EB Garamond',serif;color:#1a1008;transition:all 0.2s;display:flex;align-items:center;justify-content:center;}
        .counter-btn:hover{background:#1a1008;color:#f5f0e8;border-color:#1a1008;}
        .btn-dark{background:#1a1008;color:#f5f0e8;border:none;padding:14px 28px;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:0.08em;cursor:pointer;transition:all 0.2s;}
        .btn-dark:hover{background:#c0392b;}
        .btn-dark:disabled{opacity:0.5;cursor:not-allowed;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes successPop{0%{transform:scale(0.8);opacity:0}60%{transform:scale(1.05)}100%{transform:scale(1);opacity:1}}
        .fade-up{animation:fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) forwards;}
        .success-pop{animation:successPop 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards;}
        .stamp{display:inline-block;border:2px solid currentColor;padding:3px 10px;font-family:'Space Mono',monospace;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;transform:rotate(-1.5deg);}
      `}</style>

      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ background: "#fdfaf3", borderBottom: "1.5px solid #d4c4a0", padding: "0 28px", height: "60px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>Symptom Report</div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>Submit weekly health observations</div>
          </div>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>{reports.length} reports submitted</div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "28px", display: "grid", gridTemplateColumns: "1fr 380px", gap: "24px" }}>
          {/* FORM */}
          <div style={{ background: "#fdfaf3", border: "1.5px solid #d4c4a0", padding: "36px", position: "relative" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(transparent,transparent 27px,rgba(180,160,120,0.06) 28px)", pointerEvents: "none", borderRadius: "inherit" }} />
            <div style={{ position: "absolute", top: "-12px", left: "24px", background: "#f5f0e8", padding: "0 12px" }}>
              <span style={{ fontFamily: "'Caveat', cursive", fontSize: "17px", color: "#8b6f47" }}>field report entry</span>
            </div>

            <div style={{ position: "relative", zIndex: 1 }}>
              {success && (
                <div className="success-pop" style={{ background: "#e8f5ef", border: "1.5px solid #27ae60", padding: "16px 20px", marginBottom: "24px", display: "flex", alignItems: "center", gap: "12px" }}>
                  <span style={{ fontSize: "20px" }}>✅</span>
                  <div>
                    <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "17px", fontWeight: "700", color: "#1a6b4a" }}>Report submitted successfully!</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#2d8a5a" }}>Alert generated automatically if threshold exceeded.</div>
                  </div>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "28px" }}>
                <div>
                  <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>SELECT VILLAGE *</label>
                  <select className="sketch-input" value={form.villageId} onChange={e => setForm(p => ({ ...p, villageId: e.target.value }))}>
                    <option value="">Choose a village...</option>
                    {villages.map(v => <option key={v.id} value={v.id}>{v.name} — {v.block}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>REPORT DATE *</label>
                  <input className="sketch-input" type="date" value={form.reportDate} onChange={e => setForm(p => ({ ...p, reportDate: e.target.value }))} />
                </div>
              </div>

              <div style={{ marginBottom: "28px" }}>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "16px" }}>SYMPTOM COUNTS</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                  {[
                    { key: "diarrheaCount", label: "Diarrhea Cases", icon: "🤒" },
                    { key: "vomitingCount", label: "Vomiting Cases", icon: "🤢" },
                    { key: "feverCount", label: "Fever Cases", icon: "🌡️" },
                    { key: "jaundiceCount", label: "Jaundice Cases", icon: "👁️" },
                  ].map(f => (
                    <div key={f.key} style={{ background: "#f5f0e8", border: "1px solid #d4c4a0", padding: "16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>{f.label.toUpperCase()}</div>
                        <span style={{ fontSize: "18px" }}>{f.icon}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <button className="counter-btn" onClick={() => setForm(p => ({ ...p, [f.key]: Math.max(0, parseInt(p[f.key]) - 1) }))}>−</button>
                        <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "32px", fontWeight: "700", color: "#1a1008", minWidth: "50px", textAlign: "center" }}>{form[f.key]}</div>
                        <button className="counter-btn" onClick={() => setForm(p => ({ ...p, [f.key]: parseInt(p[f.key]) + 1 }))}>+</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "28px" }}>
                <div>
                  <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>HOUSEHOLDS AFFECTED</label>
                  <input className="sketch-input" type="number" min="0" value={form.householdsAffected} onChange={e => setForm(p => ({ ...p, householdsAffected: e.target.value }))} placeholder="0" />
                </div>
                <div>
                  <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>SOURCE OF REPORT</label>
                  <select className="sketch-input" value={form.sourceType} onChange={e => setForm(p => ({ ...p, sourceType: e.target.value }))}>
                    <option>ASHA worker</option>
                    <option>Clinic</option>
                    <option>Survey visit</option>
                    <option>Manual entry</option>
                  </select>
                </div>
              </div>

              <button className="btn-dark" onClick={handleSubmit} disabled={submitting || !form.villageId} style={{ width: "100%", padding: "15px" }}>
                {submitting ? "SUBMITTING REPORT..." : "SUBMIT FIELD REPORT →"}
              </button>
            </div>
          </div>

          {/* SIDEBAR PANEL */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Risk preview */}
            <div style={{ background: "#fdfaf3", border: `2px solid ${riskColor}`, padding: "24px", position: "relative" }}>
              <div style={{ position: "absolute", top: "-10px", left: "16px", background: "#f5f0e8", padding: "0 10px" }}>
                <span style={{ fontFamily: "'Caveat', cursive", fontSize: "15px", color: "#8b6f47" }}>live risk preview</span>
              </div>
              <div style={{ textAlign: "center", marginBottom: "16px" }}>
                <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "72px", fontWeight: "700", color: riskColor, lineHeight: 1 }}>{total}</div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginTop: "4px" }}>TOTAL CASES</div>
              </div>
              <div style={{ textAlign: "center", marginBottom: "16px" }}>
                <span style={{ display: "inline-block", border: `2px solid ${riskColor}`, padding: "4px 16px", fontFamily: "'Space Mono', monospace", fontSize: "12px", fontWeight: "700", color: riskColor, letterSpacing: "0.12em", transform: "rotate(-1.5deg)" }}>{riskLevel} RISK</span>
              </div>
              <div style={{ background: "#f5f0e8", height: "8px", borderRadius: "4px", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(100, (total / 40) * 100)}%`, background: riskColor, borderRadius: "4px", transition: "all 0.3s" }} />
              </div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47", marginTop: "10px", textAlign: "center" }}>
                {total <= 10 ? "Below threshold — no alert" : total <= 30 ? "Amber alert will be triggered" : "Red alert will be triggered!"}
              </div>
            </div>

            {/* Recent reports */}
            <div style={{ background: "#fdfaf3", border: "1.5px solid #d4c4a0", flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1.5px solid #d4c4a0", background: "#faf7f0" }}>
                <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "17px", fontWeight: "700", color: "#1a1008" }}>Recent Reports</div>
              </div>
              <div style={{ overflowY: "auto", flex: 1 }}>
                {reports.slice(0, 10).map((r, i) => (
                  <div key={r.id} style={{ padding: "12px 16px", borderBottom: "1px solid #ede8de" }}>
                    <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "15px", fontWeight: "600", color: "#1a1008" }}>{r.village?.name || "Unknown"}</div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#8b6f47", marginTop: "2px" }}>
                      D:{r.diarrheaCount} V:{r.vomitingCount} F:{r.feverCount} J:{r.jaundiceCount}
                    </div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#b0a090", marginTop: "2px" }}>{new Date(r.reportDate).toLocaleDateString("en-IN")}</div>
                  </div>
                ))}
                {reports.length === 0 && (
                  <div style={{ padding: "24px", textAlign: "center", fontFamily: "'Caveat', cursive", fontSize: "18px", color: "#b0a090" }}>No reports yet</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default SymptomReportPage;
