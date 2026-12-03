import { useState, useEffect } from "react";
import { LineChart, Line, ResponsiveContainer } from "recharts";

import { API, clearSession } from "../utils/api";
const token = () => localStorage.getItem("token");

const navItems = [
  { icon: "⊞", label: "Dashboard", path: "/dashboard" },
  { icon: "🏘", label: "Villages", path: "/villages" },
  { icon: "💧", label: "Water Sources", path: "/water-sources" },
  { icon: "🩺", label: "Symptom Reports", path: "/symptom-reports" },
  { icon: "🔔", label: "Alerts", path: "/alerts" },
  { icon: "🚑", label: "Interventions", path: "/interventions" },
  { icon: "🧠", label: "Predictions", path: "/predictions", active: true },
];

export default function PredictionsPage() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!token()) { window.location.href = "/login"; return; }
    fetch(`${API}/predictions`, {
      headers: { Authorization: `Bearer ${token()}` }
    })
      .then(res => {
        if (res.status === 401) { clearSession(); window.location.href = "/login"; }
        return res.json();
      })
      .then(data => {
        setPredictions(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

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
        .pred-card{background:#fdfaf3;border:1.5px solid #d4c4a0;padding:20px 24px;cursor:pointer;transition:all 0.2s;position:relative;overflow:hidden;}
        .pred-card::before{content:'';position:absolute;top:0;left:0;right:0;bottom:0;background:repeating-linear-gradient(transparent,transparent 27px,rgba(180,160,120,0.06) 28px);pointer-events:none;}
        .pred-card:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,0.08);border-color:#8b6f47;}
        .pred-card.selected{border-color:#1a1008;background:#f5f0e0;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .fade-up{animation:fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) forwards;}
        .stamp{display:inline-block;border:2px solid currentColor;padding:3px 10px;font-family:'Space Mono',monospace;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;transform:rotate(-1.5deg);}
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
            <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>Outbreak Predictions</div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>AI-driven 7-day risk forecasting</div>
          </div>
        </div>

        <div style={{ flex: 1, display: "grid", gridTemplateColumns: selected ? "1fr 400px" : "1fr", overflow: "hidden" }}>
          <div style={{ overflowY: "auto", padding: "24px 28px" }}>
            {loading ? (
              <div style={{ textAlign: "center", padding: "60px", fontFamily: "'Caveat', cursive", fontSize: "24px", color: "#8b6f47" }}>Calculating predictions...</div>
            ) : predictions.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px" }}>
                <div style={{ fontFamily: "'Caveat', cursive", fontSize: "28px", color: "#8b6f47", marginBottom: "8px" }}>No data to predict</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#b0a090" }}>Add villages and reports to see predictions.</div>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
                {predictions.map((p, i) => (
                  <div key={p.villageId} className={`pred-card fade-up ${selected?.villageId === p.villageId ? "selected" : ""}`} style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }} onClick={() => setSelected(selected?.villageId === p.villageId ? null : p)}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                      <div>
                        <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>{p.villageName}</div>
                        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginTop: "3px" }}>{p.block} · {p.district}</div>
                      </div>
                      <span className="stamp" style={{ color: p.riskColor }}>{p.riskClass}</span>
                      {p.dataQuality?.status === 'INSUFFICIENT' && <div role="status" style={{fontSize:12,color:'#6e6254',marginTop:6}}>Monitoring incomplete: risk cannot be classified reliably.</div>}
                    </div>

                    {/* Low confidence flag */}
                    {(p.reportCount || 0) < 3 && (
                      <div style={{ background: "#fff9e6", border: "1px solid #f0d060", padding: "6px 8px", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ fontSize: "12px" }}>⚠️</span>
                        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", color: "#5a4030", fontWeight: "500" }}>Low Confidence ({p.reportCount || 0} reports)</span>
                      </div>
                    )}
                    
                    <div style={{ background: "#f5f0e8", border: `1px solid ${p.riskColor}`, padding: "12px", marginBottom: "12px" }}>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#8b6f47", marginBottom: "4px" }}>RISK SCORE</div>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "36px", fontWeight: "700", color: p.riskColor, lineHeight: 1 }}>{p.score}</div>
                        <div style={{ flex: 1, height: "6px", background: "#d4c4a0", borderRadius: "3px", overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${p.score}%`, background: p.riskColor }} />
                        </div>
                      </div>
                    </div>
                    
                    {/* Sparkline */}
                    {p.trendData && p.trendData.length > 0 && (
                      <div style={{ marginBottom: "12px", height: "40px" }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={p.trendData}>
                            <Line type="monotone" dataKey="total" stroke={p.riskColor} strokeWidth={2} dot={false} isAnimationActive={false} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                    
                    {p.factors && p.factors.length > 0 && (
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#5a4030", fontStyle: "italic" }}>
                        Top factor: {p.factors.sort((a,b) => b.contribution - a.contribution)[0].name}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* DETAIL */}
          {selected && (
            <div style={{ borderLeft: "1.5px solid #d4c4a0", overflowY: "auto", padding: "28px", background: "#fdfaf3" }}>
              <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#8b6f47", marginBottom: "20px", display: "flex", alignItems: "center", gap: "6px" }}>← close</button>
              
              <span className="stamp" style={{ color: selected.riskColor, marginBottom: "12px", display: "inline-block" }}>{selected.riskClass === 'UNKNOWN' ? 'INSUFFICIENT DATA' : selected.riskClass + ' RISK'}</span>
              {selected.dataQuality && <p style={{fontSize:13,color:'#6e6254',marginBottom:12}}>Recent observations: {selected.dataQuality.symptomReports28d} symptom reports (28 days), {selected.dataQuality.waterTests30d} water tests (30 days). {selected.disclaimer}</p>}
              <h2 style={{ fontFamily: "'EB Garamond', serif", fontSize: "28px", fontWeight: "700", color: "#1a1008", marginBottom: "4px" }}>{selected.villageName}</h2>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginBottom: "24px" }}>{selected.block} · {selected.district}</div>

              <div style={{ background: "#f5f0e8", border: `1.5px solid ${selected.riskColor}`, padding: "20px", marginBottom: "24px", textAlign: "center" }}>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "8px" }}>OVERALL SCORE</div>
                <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "64px", fontWeight: "700", color: selected.riskColor, lineHeight: 1 }}>{selected.score}</div>
              </div>

              <div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "16px" }}>RISK FACTORS</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {(selected.factors || []).map(f => (
                    <div key={f.name} style={{ border: "1px solid #d4c4a0", padding: "12px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span>{f.icon}</span>
                          <span style={{ fontFamily: "'EB Garamond', serif", fontSize: "16px", fontWeight: "600", color: "#1a1008" }}>{f.name}</span>
                        </div>
                        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "12px", fontWeight: "700", color: "#1a1008" }}>{f.score}/100</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                        <div style={{ flex: 1, height: "4px", background: "#ede8de", borderRadius: "2px", overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${f.score}%`, background: f.score > 70 ? "#c0392b" : f.score > 40 ? "#e67e22" : "#27ae60" }} />
                        </div>
                        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#8b6f47", width: "40px", textAlign: "right" }}>{f.weight}</div>
                      </div>
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#5a4030", lineHeight: "1.4" }}>
                        {f.reason}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
