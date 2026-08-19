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
  { icon: "💧", label: "Water Sources", path: "/water-sources", active: true },
  { icon: "🩺", label: "Symptom Reports", path: "/symptom-reports" },
  { icon: "🔔", label: "Alerts", path: "/alerts" },
  { icon: "🚑", label: "Interventions", path: "/interventions" },
  { icon: "🧠", label: "Predictions", path: "/predictions" },
];

export default function WaterSourcesPage() {
  const [sources, setSources] = useState([]);
  const [villages, setVillages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showTestForm, setShowTestForm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ villageId: "", sourceType: "handpump", status: "active", locationNote: "" });
  const [testForm, setTestForm] = useState({ testDate: new Date().toISOString().split("T")[0], ph: "", turbidity: "", coliformFlag: false, chlorineLevel: "", contaminationScore: "", remarks: "" });

  useEffect(() => {
    if (!token()) { window.location.href = "/login"; return; }
    Promise.all([apiFetch("/water-sources"), apiFetch("/villages")]).then(([s, v]) => {
      setSources(Array.isArray(s) ? s : []);
      setVillages(Array.isArray(v) ? v : []);
      setLoading(false);
    });
  }, []);

  const handleAddSource = async () => {
    if (!form.villageId) return;
    setSubmitting(true);
    const data = await apiFetch("/water-sources", { method: "POST", body: JSON.stringify(form) });
    if (data.waterSource) setSources(prev => [...prev, { ...data.waterSource, village: villages.find(v => v.id === form.villageId), waterTests: [] }]);
    setShowForm(false);
    setForm({ villageId: "", sourceType: "handpump", status: "active", locationNote: "" });
    setSubmitting(false);
  };

  const handleAddTest = async () => {
    if (!selected) return;
    setSubmitting(true);
    await apiFetch(`/water-sources/${selected.id}/tests`, { method: "POST", body: JSON.stringify({ ...testForm, ph: parseFloat(testForm.ph) || null, turbidity: parseFloat(testForm.turbidity) || null, chlorineLevel: parseFloat(testForm.chlorineLevel) || null, contaminationScore: parseFloat(testForm.contaminationScore) || null }) });
    const updated = await apiFetch("/water-sources");
    setSources(Array.isArray(updated) ? updated : []);
    setShowTestForm(false);
    setTestForm({ testDate: new Date().toISOString().split("T")[0], ph: "", turbidity: "", coliformFlag: false, chlorineLevel: "", contaminationScore: "", remarks: "" });
    setSubmitting(false);
  };

  const getSourceRisk = (source) => {
    const tests = source.waterTests || [];
    if (tests.some(t => t.coliformFlag)) return { level: "UNSAFE", color: "#c0392b" };
    if (tests.some(t => t.contaminationScore > 0.6)) return { level: "RISK", color: "#e67e22" };
    return { level: "SAFE", color: "#27ae60" };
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
        .stamp{display:inline-block;border:2px solid currentColor;padding:3px 10px;font-family:'Space Mono',monospace;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;transform:rotate(-1.5deg);}
        .source-card{background:#fdfaf3;border:1.5px solid #d4c4a0;padding:20px 24px;cursor:pointer;transition:all 0.2s;position:relative;overflow:hidden;}
        .source-card::before{content:'';position:absolute;top:0;left:0;right:0;bottom:0;background:repeating-linear-gradient(transparent,transparent 27px,rgba(180,160,120,0.06) 28px);pointer-events:none;}
        .source-card:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,0.08);border-color:#8b6f47;}
        .source-card.selected{border-color:#1a1008;background:#f5f0e0;}
        .sketch-input{width:100%;background:transparent;border:none;border-bottom:2px solid #8b6f47;padding:10px 4px;font-family:'EB Garamond',serif;font-size:17px;color:#1a1008;outline:none;transition:border-color 0.25s;}
        .sketch-input:focus{border-bottom-color:#1a1008;}
        .sketch-input::placeholder{color:#c4b49a;font-style:italic;}
        .btn-dark{background:#1a1008;color:#f5f0e8;border:none;padding:12px 24px;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:0.08em;cursor:pointer;transition:all 0.2s;}
        .btn-dark:hover{background:#c0392b;}
        .btn-dark:disabled{opacity:0.5;cursor:not-allowed;}
        .btn-outline{background:transparent;color:#1a1008;border:1.5px solid #1a1008;padding:10px 20px;font-family:'Space Mono',monospace;font-size:10px;letter-spacing:0.08em;cursor:pointer;transition:all 0.2s;}
        .btn-outline:hover{background:#1a1008;color:#f5f0e8;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .fade-up{animation:fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) forwards;}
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
        <div style={{ background: "#fdfaf3", borderBottom: "1.5px solid #d4c4a0", padding: "0 28px", height: "60px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>Water Sources</div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>{sources.length} sources registered</div>
          </div>
          <button className="btn-dark" onClick={() => setShowForm(!showForm)}>+ ADD SOURCE</button>
        </div>

        <div style={{ flex: 1, display: "grid", gridTemplateColumns: selected ? "1fr 400px" : "1fr", overflow: "hidden" }}>
          <div style={{ overflowY: "auto", padding: "24px 28px" }}>
            {showForm && (
              <div style={{ background: "#fdfaf3", border: "1.5px solid #d4c4a0", padding: "28px", marginBottom: "24px", position: "relative" }}>
                <div style={{ position: "absolute", top: "-10px", left: "20px", background: "#f5f0e8", padding: "0 10px" }}>
                  <span style={{ fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#8b6f47" }}>register water source</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "16px" }}>
                  <div>
                    <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>VILLAGE *</label>
                    <select className="sketch-input" value={form.villageId} onChange={e => setForm(p => ({ ...p, villageId: e.target.value }))}>
                      <option value="">Select village...</option>
                      {villages.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>SOURCE TYPE *</label>
                    <select className="sketch-input" value={form.sourceType} onChange={e => setForm(p => ({ ...p, sourceType: e.target.value }))}>
                      {["handpump", "well", "tank", "pond", "pipeline", "river"].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>STATUS</label>
                    <select className="sketch-input" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                      {["active", "inactive", "under_maintenance", "closed"].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "8px" }}>LOCATION NOTE</label>
                    <input className="sketch-input" placeholder="e.g. Near main road" value={form.locationNote} onChange={e => setForm(p => ({ ...p, locationNote: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <button className="btn-dark" onClick={handleAddSource} disabled={submitting || !form.villageId}>{submitting ? "SAVING..." : "SAVE SOURCE →"}</button>
                  <button className="btn-outline" onClick={() => setShowForm(false)}>CANCEL</button>
                </div>
              </div>
            )}

            {loading ? (
              <div style={{ textAlign: "center", padding: "60px", fontFamily: "'Caveat', cursive", fontSize: "24px", color: "#8b6f47" }}>Loading sources...</div>
            ) : sources.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px" }}>
                <div style={{ fontFamily: "'Caveat', cursive", fontSize: "28px", color: "#8b6f47", marginBottom: "8px" }}>No water sources yet</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#b0a090" }}>Click "Add Source" to register the first water source</div>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "16px" }}>
                {sources.map((s, i) => {
                  const risk = getSourceRisk(s);
                  return (
                    <div key={s.id} className={`source-card fade-up ${selected?.id === s.id ? "selected" : ""}`} style={{ animationDelay: `${i * 0.06}s`, opacity: 0 }} onClick={() => setSelected(selected?.id === s.id ? null : s)}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                        <div style={{ fontSize: "28px" }}>💧</div>
                        <span className="stamp" style={{ color: risk.color }}>{risk.level}</span>
                      </div>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008", textTransform: "capitalize", marginBottom: "4px" }}>{s.sourceType}</div>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginBottom: "12px" }}>{s.village?.name || "Unknown"}</div>
                      {s.locationNote && <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47", fontStyle: "italic", marginBottom: "12px" }}>{s.locationNote}</div>}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: s.status === "active" ? "#27ae60" : "#c0392b" }}>{s.status?.toUpperCase()}</div>
                        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#b0a090" }}>{s.waterTests?.length || 0} tests</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* DETAIL */}
          {selected && (() => {
            const risk = getSourceRisk(selected);
            return (
              <div style={{ borderLeft: "1.5px solid #d4c4a0", overflowY: "auto", padding: "28px", background: "#fdfaf3" }}>
                <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#8b6f47", marginBottom: "20px", display: "flex", alignItems: "center", gap: "6px" }}>← close</button>
                <span className="stamp" style={{ color: risk.color, marginBottom: "12px", display: "inline-block" }}>{risk.level}</span>
                <h2 style={{ fontFamily: "'EB Garamond', serif", fontSize: "26px", fontWeight: "700", color: "#1a1008", marginBottom: "4px", textTransform: "capitalize" }}>{selected.sourceType}</h2>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginBottom: "24px" }}>{selected.village?.name} · {selected.status}</div>

                <div style={{ marginBottom: "24px" }}>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "12px" }}>WATER TESTS ({selected.waterTests?.length || 0})</div>
                  {(selected.waterTests || []).length === 0 ? (
                    <div style={{ fontFamily: "'Caveat', cursive", fontSize: "18px", color: "#b0a090", marginBottom: "16px" }}>No tests recorded yet</div>
                  ) : (selected.waterTests || []).slice(-5).reverse().map((t, i) => (
                    <div key={t.id || i} style={{ padding: "12px 0", borderBottom: "1px solid #ede8de" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>{new Date(t.testDate).toLocaleDateString("en-IN")}</div>
                        {t.coliformFlag && <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#c0392b", border: "1px solid #c0392b", padding: "1px 6px" }}>COLIFORM +</span>}
                      </div>
                      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                        {t.ph && <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#5a4030" }}>pH: {t.ph}</span>}
                        {t.turbidity && <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#5a4030" }}>Turbidity: {t.turbidity}</span>}
                        {t.chlorineLevel && <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#5a4030" }}>Cl: {t.chlorineLevel}</span>}
                      </div>
                      {t.remarks && <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "14px", fontStyle: "italic", color: "#8b6f47", marginTop: "4px" }}>{t.remarks}</div>}
                    </div>
                  ))}
                </div>

                <button className="btn-dark" onClick={() => setShowTestForm(!showTestForm)} style={{ width: "100%", marginBottom: "16px" }}>+ LOG WATER TEST</button>

                {showTestForm && (
                  <div style={{ background: "#f5f0e8", border: "1.5px dashed #d4c4a0", padding: "20px", marginBottom: "16px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                      {[
                        { key: "testDate", label: "TEST DATE", type: "date" },
                        { key: "ph", label: "PH LEVEL", placeholder: "e.g. 7.2" },
                        { key: "turbidity", label: "TURBIDITY", placeholder: "NTU value" },
                        { key: "chlorineLevel", label: "CHLORINE", placeholder: "mg/L" },
                        { key: "contaminationScore", label: "CONTAMINATION", placeholder: "0.0 – 1.0" },
                      ].map(f => (
                        <div key={f.key}>
                          <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#8b6f47", display: "block", marginBottom: "6px" }}>{f.label}</label>
                          <input className="sketch-input" type={f.type || "text"} placeholder={f.placeholder} value={testForm[f.key]} onChange={e => setTestForm(p => ({ ...p, [f.key]: e.target.value }))} style={{ fontSize: "15px" }} />
                        </div>
                      ))}
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", paddingTop: "20px" }}>
                        <input type="checkbox" id="coliform" checked={testForm.coliformFlag} onChange={e => setTestForm(p => ({ ...p, coliformFlag: e.target.checked }))} style={{ width: "18px", height: "18px", cursor: "pointer" }} />
                        <label htmlFor="coliform" style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#c0392b", cursor: "pointer" }}>COLIFORM FLAG</label>
                      </div>
                    </div>
                    <div style={{ marginBottom: "16px" }}>
                      <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#8b6f47", display: "block", marginBottom: "6px" }}>REMARKS</label>
                      <input className="sketch-input" placeholder="Any observations..." value={testForm.remarks} onChange={e => setTestForm(p => ({ ...p, remarks: e.target.value }))} />
                    </div>
                    <button className="btn-dark" onClick={handleAddTest} disabled={submitting} style={{ width: "100%" }}>{submitting ? "SAVING..." : "SAVE TEST RESULTS →"}</button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </main>
    </div>
  );
}
