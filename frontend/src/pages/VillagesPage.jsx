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
  { icon: "🏘", label: "Villages", path: "/villages", active: true },
  { icon: "💧", label: "Water Sources", path: "/water-sources" },
  { icon: "🩺", label: "Symptom Reports", path: "/symptom-reports" },
  { icon: "🔔", label: "Alerts", path: "/alerts" },
  { icon: "🚑", label: "Interventions", path: "/interventions" },
  { icon: "🧠", label: "Predictions", path: "/predictions" },
];

export default function VillagesPage() {
  const [villages, setVillages] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [form, setForm] = useState({ name: "", population: "", block: "", district: "", latitude: "", longitude: "" });

  useEffect(() => {
    if (!token()) { window.location.href = "/login"; return; }
    Promise.all([apiFetch("/villages"), apiFetch("/alerts")]).then(([v, a]) => {
      setVillages(Array.isArray(v) ? v : []);
      setAlerts(Array.isArray(a) ? a : []);
      setLoading(false);
    });
  }, []);

  const handleSubmit = async () => {
    if (!form.name || !form.population || !form.block || !form.district) return;
    setSubmitting(true);
    const data = await apiFetch("/villages", {
      method: "POST",
      body: JSON.stringify({ ...form, population: parseInt(form.population), latitude: parseFloat(form.latitude) || null, longitude: parseFloat(form.longitude) || null }),
    });
    if (data.village) { setVillages(prev => [...prev, data.village]); setShowForm(false); setForm({ name: "", population: "", block: "", district: "", latitude: "", longitude: "" }); }
    setSubmitting(false);
  };

  const getVillageRisk = (village) => {
    const va = alerts.filter(a => a.villageId === village.id);
    if (va.some(a => a.severity === "red")) return { level: "RED", color: "#c0392b", score: 85 };
    if (va.some(a => a.severity === "amber")) return { level: "AMBER", color: "#e67e22", score: 55 };
    return { level: "OK", color: "#27ae60", score: 15 };
  };

  const uniqueDistricts = [...new Set(villages.map(v => v.district))].filter(Boolean).sort();

  const filtered = villages.filter(v => {
    const matchSearch = v.name?.toLowerCase().includes(search.toLowerCase()) || v.block?.toLowerCase().includes(search.toLowerCase());
    const matchDistrict = districtFilter === "all" || v.district === districtFilter;
    return matchSearch && matchDistrict;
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
        .stamp{display:inline-block;border:2px solid currentColor;padding:3px 10px;font-family:'Space Mono',monospace;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;transform:rotate(-1.5deg);}
        .village-card{background:#fdfaf3;border:1.5px solid #d4c4a0;padding:20px 24px;cursor:pointer;transition:all 0.2s;position:relative;overflow:hidden;}
        .village-card::before{content:'';position:absolute;top:0;left:0;right:0;bottom:0;background:repeating-linear-gradient(transparent,transparent 27px,rgba(180,160,120,0.06) 28px);pointer-events:none;}
        .village-card:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,0.08);border-color:#8b6f47;}
        .village-card.selected{border-color:#1a1008;background:#f5f0e0;}
        .sketch-input{width:100%;background:transparent;border:none;border-bottom:2px solid #8b6f47;padding:10px 4px;font-family:'EB Garamond',serif;font-size:17px;color:#1a1008;outline:none;transition:border-color 0.25s;}
        .sketch-input:focus{border-bottom-color:#1a1008;}
        .sketch-input::placeholder{color:#c4b49a;font-style:italic;}
        .btn-dark{background:#1a1008;color:#f5f0e8;border:none;padding:12px 24px;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:0.08em;cursor:pointer;transition:all 0.2s;}
        .btn-dark:hover{background:#c0392b;}
        .btn-dark:disabled{opacity:0.5;cursor:not-allowed;}
        .btn-outline{background:transparent;color:#1a1008;border:1.5px solid #1a1008;padding:10px 20px;font-family:'Space Mono',monospace;font-size:10px;letter-spacing:0.08em;cursor:pointer;transition:all 0.2s;}
        .btn-outline:hover{background:#1a1008;color:#f5f0e8;}
        .risk-bar{height:6px;background:#ede8de;border-radius:3px;overflow:hidden;width:100%;}
        .risk-fill{height:100%;border-radius:3px;}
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
        {/* TOP BAR */}
        <div style={{ background: "#fdfaf3", borderBottom: "1.5px solid #d4c4a0", padding: "0 28px", height: "60px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>Villages</div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>{villages.length} villages monitored</div>
          </div>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <select value={districtFilter} onChange={e => setDistrictFilter(e.target.value)} style={{ padding: "8px 14px", border: "1.5px solid #d4c4a0", background: "#fdfaf3", fontFamily: "'EB Garamond', serif", fontSize: "15px", color: "#1a1008", outline: "none", cursor: "pointer" }}>
              <option value="all">All Districts</option>
              {uniqueDistricts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search villages..." style={{ padding: "8px 14px", border: "1.5px solid #d4c4a0", background: "#fdfaf3", fontFamily: "'EB Garamond', serif", fontSize: "15px", color: "#1a1008", outline: "none", width: "200px" }} />
            <button className="btn-dark" onClick={() => setShowForm(!showForm)}>+ ADD VILLAGE</button>
          </div>
        </div>

        <div style={{ flex: 1, display: "grid", gridTemplateColumns: selected ? "1fr 380px" : "1fr", overflow: "hidden" }}>
          {/* LIST */}
          <div style={{ overflowY: "auto", padding: "24px 28px" }}>
            {/* ADD FORM */}
            {showForm && (
              <div style={{ background: "#fdfaf3", border: "1.5px solid #d4c4a0", padding: "28px", marginBottom: "24px", position: "relative" }}>
                <div style={{ position: "absolute", top: "-10px", left: "20px", background: "#f5f0e8", padding: "0 10px" }}>
                  <span style={{ fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#8b6f47" }}>new village entry</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "16px" }}>
                  {[
                    { key: "name", label: "Village Name", placeholder: "e.g. Barpeta Village" },
                    { key: "population", label: "Population", placeholder: "e.g. 2500" },
                    { key: "block", label: "Block", placeholder: "e.g. Block A" },
                    { key: "district", label: "District", placeholder: "e.g. Kamrup" },
                    { key: "latitude", label: "Latitude (optional)", placeholder: "e.g. 26.32" },
                    { key: "longitude", label: "Longitude (optional)", placeholder: "e.g. 91.58" },
                  ].map(f => (
                    <div key={f.key}>
                      <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", display: "block", marginBottom: "6px" }}>{f.label.toUpperCase()}</label>
                      <input className="sketch-input" placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <button className="btn-dark" onClick={handleSubmit} disabled={submitting}>{submitting ? "SAVING..." : "SAVE VILLAGE →"}</button>
                  <button className="btn-outline" onClick={() => setShowForm(false)}>CANCEL</button>
                </div>
              </div>
            )}

            {loading ? (
              <div style={{ textAlign: "center", padding: "60px", fontFamily: "'Caveat', cursive", fontSize: "24px", color: "#8b6f47" }}>Loading villages...</div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px" }}>
                <div style={{ fontFamily: "'Caveat', cursive", fontSize: "28px", color: "#8b6f47", marginBottom: "8px" }}>No villages yet</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#b0a090" }}>Click "Add Village" to add your first village</div>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
                {filtered.map((v, i) => {
                  const risk = getVillageRisk(v);
                  return (
                    <div key={v.id} className={`village-card fade-up ${selected?.id === v.id ? "selected" : ""}`} style={{ animationDelay: `${i * 0.06}s`, opacity: 0 }} onClick={() => setSelected(selected?.id === v.id ? null : v)}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                        <div>
                          <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>{v.name}</div>
                          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginTop: "3px" }}>{v.block} · {v.district}</div>
                        </div>
                        <span className="stamp" style={{ color: risk.color }}>{risk.level}</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "14px" }}>
                        <div>
                          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#b0a090", marginBottom: "3px" }}>POPULATION</div>
                          <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>{v.population?.toLocaleString()}</div>
                        </div>
                        <div>
                          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#b0a090", marginBottom: "3px" }}>ALERTS</div>
                          <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: risk.color }}>{alerts.filter(a => a.villageId === v.id).length}</div>
                        </div>
                      </div>
                      <div className="risk-bar" style={{ marginBottom: "12px" }}>
                        <div className="risk-fill" style={{ width: `${risk.score}%`, background: risk.color, transition: "width 1s ease" }} />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#b0a090" }}>
                          Added {v.createdAt ? new Date(v.createdAt).toLocaleDateString("en-IN") : "—"}
                        </div>
                        <a href={`/villages/${v.id}`} onClick={e => e.stopPropagation()} style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#1a1008", textDecoration: "none", border: "1px solid #d4c4a0", padding: "3px 10px", transition: "all 0.2s" }}
                          onMouseEnter={e => { e.currentTarget.style.background = "#1a1008"; e.currentTarget.style.color = "#f5f0e8"; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#1a1008"; }}>
                          VIEW DETAIL →
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* DETAIL */}
          {selected && (() => {
            const risk = getVillageRisk(selected);
            const villageAlerts = alerts.filter(a => a.villageId === selected.id);
            return (
              <div style={{ borderLeft: "1.5px solid #d4c4a0", overflowY: "auto", padding: "28px", background: "#fdfaf3" }}>
                <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#8b6f47", marginBottom: "20px", display: "flex", alignItems: "center", gap: "6px" }}>← close</button>
                <span className="stamp" style={{ color: risk.color, marginBottom: "12px", display: "inline-block" }}>{risk.level}</span>
                <h2 style={{ fontFamily: "'EB Garamond', serif", fontSize: "28px", fontWeight: "700", color: "#1a1008", marginBottom: "4px" }}>{selected.name}</h2>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginBottom: "24px" }}>{selected.block} · {selected.district}</div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "24px" }}>
                  {[
                    { label: "Population", value: selected.population?.toLocaleString() },
                    { label: "Active Alerts", value: villageAlerts.filter(a => a.status === "open").length },
                    { label: "Latitude", value: selected.latitude || "N/A" },
                    { label: "Longitude", value: selected.longitude || "N/A" },
                  ].map(s => (
                    <div key={s.label} style={{ background: "#f5f0e8", border: "1px solid #d4c4a0", padding: "14px" }}>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#8b6f47", marginBottom: "4px" }}>{s.label.toUpperCase()}</div>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "22px", fontWeight: "700", color: "#1a1008" }}>{s.value}</div>
                    </div>
                  ))}
                </div>

                <div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "12px" }}>RECENT ALERTS</div>
                  {villageAlerts.length === 0 ? (
                    <div style={{ fontFamily: "'Caveat', cursive", fontSize: "18px", color: "#b0a090" }}>No alerts for this village</div>
                  ) : villageAlerts.slice(0, 5).map(a => (
                    <div key={a.id} style={{ padding: "12px 0", borderBottom: "1px solid #ede8de", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <span className="stamp" style={{ color: { red: "#c0392b", amber: "#e67e22", green: "#27ae60" }[a.severity] || "#8b6f47", fontSize: "9px" }}>{a.severity}</span>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47", marginTop: "4px" }}>{a.reasonSummary?.slice(0, 50)}...</div>
                      </div>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#b0a090" }}>{a.status}</div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: "24px" }}>
                  <a href="/symptom-reports" className="btn-dark" style={{ display: "block", textAlign: "center", textDecoration: "none", padding: "12px" }}>+ SUBMIT SYMPTOM REPORT</a>
                </div>
              </div>
            );
          })()}
        </div>
      </main>
    </div>
  );
}
