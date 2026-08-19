import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import SeasonalAlert from '../components/SeasonalAlert';
import NotificationBell from '../components/NotificationBell';

const API = "http://localhost:3001";

const token = () => localStorage.getItem("token");
const user = () => { try { return JSON.parse(localStorage.getItem("user")); } catch { return null; } };

const apiFetch = async (path) => {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token()}` } });
  if (res.status === 401) { localStorage.clear(); window.location.href = "/login"; }
  return res.json();
};

const navItems = [
  { icon: "⊞", label: "Dashboard", path: "/dashboard", active: true },
  { icon: "🏘", label: "Villages", path: "/villages" },
  { icon: "💧", label: "Water Sources", path: "/water-sources" },
  { icon: "🩺", label: "Symptom Reports", path: "/symptom-reports" },
  { icon: "🔔", label: "Alerts", path: "/alerts" },
  { icon: "🚑", label: "Interventions", path: "/interventions" },
  { icon: "🧠", label: "Predictions", path: "/predictions" },
];

const severityColor = { red: "#c0392b", amber: "#e67e22", green: "#27ae60" };

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const mockTrend = weekDays.map((day, i) => ({
  day,
  diarrhea: Math.floor(Math.random() * 20 + 5 + i * 2),
  fever: Math.floor(Math.random() * 15 + 3 + i),
  vomiting: Math.floor(Math.random() * 10 + 2),
}));

export default function Dashboard() {
  const [alerts, setAlerts] = useState([]);
  const [villages, setVillages] = useState([]);
  const [interventions, setInterventions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const currentUser = user();

  useEffect(() => {
    if (!token()) { window.location.href = "/login"; return; }
    Promise.all([
      apiFetch("/alerts"),
      apiFetch("/villages"),
      apiFetch("/interventions"),
    ]).then(([a, v, i]) => {
      setAlerts(Array.isArray(a) ? a : []);
      setVillages(Array.isArray(v) ? v : []);
      setInterventions(Array.isArray(i) ? i : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const redAlerts = alerts.filter(a => a.severity === "red");
  const amberAlerts = alerts.filter(a => a.severity === "amber");
  const openAlerts = alerts.filter(a => a.status === "open");
  const pendingInterventions = interventions.filter(i => i.status === "planned");

  const handleLogout = () => { localStorage.clear(); window.location.href = "/login"; };

  const updateAlertStatus = async (id, status) => {
    await fetch(`${API}/alerts/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
      body: JSON.stringify({ status }),
    });
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const dateStr = currentTime.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'DM Sans', sans-serif", background: "#f5f0e8", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;600;700&family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;}
        ::-webkit-scrollbar-track{background:#f5f0e8;}
        ::-webkit-scrollbar-thumb{background:#8b6f47;border-radius:3px;}

        .nav-item{
          display:flex;align-items:center;gap:12px;
          padding:11px 16px;cursor:pointer;
          transition:all 0.2s;border-radius:4px;
          text-decoration:none;
          font-family:'DM Sans',sans-serif;font-size:14px;font-weight:500;
          color:rgba(245,240,232,0.55);
        }
        .nav-item:hover{background:rgba(245,240,232,0.08);color:rgba(245,240,232,0.9);}
        .nav-item.active{background:rgba(245,240,232,0.12);color:#f5f0e8;}
        .nav-item.active .nav-dot{opacity:1;}
        .nav-dot{width:6px;height:6px;border-radius:50%;background:#c0392b;opacity:0;transition:opacity 0.2s;flex-shrink:0;}

        .stat-card{
          background:#fdfaf3;border:1.5px solid #d4c4a0;
          padding:24px 28px;position:relative;overflow:hidden;
          transition:all 0.3s;cursor:default;
        }
        .stat-card:hover{transform:translateY(-3px);box-shadow:0 12px 32px rgba(0,0,0,0.08);border-color:#8b6f47;}
        .stat-card::before{content:'';position:absolute;top:0;left:0;right:0;bottom:0;background:repeating-linear-gradient(transparent,transparent 27px,rgba(180,160,120,0.08) 28px);pointer-events:none;}

        .alert-row{
          padding:16px 20px;border-bottom:1px solid #ede8de;
          transition:background 0.2s;cursor:default;
          display:flex;align-items:center;gap:16px;
        }
        .alert-row:hover{background:#faf7f0;}
        .alert-row:last-child{border-bottom:none;}

        .stamp{
          display:inline-block;border:2px solid currentColor;
          padding:3px 10px;font-family:'Space Mono',monospace;
          font-size:10px;font-weight:700;letter-spacing:0.12em;
          text-transform:uppercase;transform:rotate(-1.5deg);
          flex-shrink:0;
        }

        .section-card{
          background:#fdfaf3;border:1.5px solid #d4c4a0;
          overflow:hidden;
        }

        .section-header{
          padding:18px 24px;border-bottom:1.5px solid #d4c4a0;
          display:flex;align-items:center;justify-content:space-between;
          background:#faf7f0;
        }

        .btn-sm{
          padding:6px 16px;font-family:'Space Mono',monospace;
          font-size:10px;letter-spacing:0.08em;border:1.5px solid #1a1008;
          background:transparent;cursor:pointer;color:#1a1008;
          transition:all 0.2s;
        }
        .btn-sm:hover{background:#1a1008;color:#f5f0e8;}

        .btn-sm-red{border-color:#c0392b;color:#c0392b;}
        .btn-sm-red:hover{background:#c0392b;color:#fff;}

        .village-row{
          display:grid;grid-template-columns:1fr auto auto;
          gap:16px;align-items:center;
          padding:14px 24px;border-bottom:1px solid #ede8de;
          transition:background 0.2s;
        }
        .village-row:hover{background:#faf7f0;}
        .village-row:last-child{border-bottom:none;}

        .risk-bar{height:6px;background:#ede8de;border-radius:3px;overflow:hidden;width:80px;}
        .risk-fill{height:100%;border-radius:3px;transition:width 1s ease;}

        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        .fade-up{animation:fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) forwards;}
        .d1{animation-delay:0.05s;opacity:0;}
        .d2{animation-delay:0.12s;opacity:0;}
        .d3{animation-delay:0.2s;opacity:0;}
        .d4{animation-delay:0.28s;opacity:0;}
        .live-dot{width:8px;height:8px;border-radius:50%;background:#c0392b;animation:pulse 1.5s ease-in-out infinite;display:inline-block;}

        .tooltip-custom{background:#1a1008!important;border:none!important;border-radius:4px!important;font-family:'Space Mono',monospace!important;font-size:11px!important;}
      `}</style>

      {/* ═══ SIDEBAR ═══ */}
      <aside style={{
        width: sidebarOpen ? "240px" : "60px",
        background: "#1a1008",
        display: "flex", flexDirection: "column",
        transition: "width 0.3s cubic-bezier(0.22,1,0.36,1)",
        flexShrink: 0,
        position: "relative",
        zIndex: 10,
      }}>
        {/* Background texture */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 27px,rgba(245,240,232,0.03) 28px)", pointerEvents: "none" }} />

        {/* Logo */}
        <div style={{ padding: "20px 16px", borderBottom: "1px solid rgba(245,240,232,0.08)", display: "flex", alignItems: "center", gap: "10px", position: "relative", zIndex: 1 }}>
          <svg width="28" height="28" viewBox="0 0 32 32" style={{ flexShrink: 0 }}>
            <circle cx="16" cy="16" r="14" fill="none" stroke="#f5f0e8" strokeWidth="1.5" strokeDasharray="3 2" />
            <text x="16" y="21" textAnchor="middle" fontSize="15" fontFamily="Caveat" fill="#f5f0e8">H</text>
          </svg>
          {sidebarOpen && <span style={{ fontFamily: "'EB Garamond', serif", fontWeight: "700", fontSize: "18px", color: "#f5f0e8", whiteSpace: "nowrap" }}>HealthGuard</span>}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "16px 10px", position: "relative", zIndex: 1, overflowY: "auto" }}>
          {sidebarOpen && <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "rgba(245,240,232,0.25)", letterSpacing: "0.2em", textTransform: "uppercase", padding: "0 6px", marginBottom: "10px" }}>Navigation</div>}
          {navItems.map((item) => (
            <a key={item.path} href={item.path} className={`nav-item ${item.active ? "active" : ""}`} style={{ marginBottom: "4px" }}>
              <span style={{ fontSize: "16px", flexShrink: 0 }}>{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
              {sidebarOpen && item.active && <div className="nav-dot" style={{ marginLeft: "auto" }} />}
            </a>
          ))}
        </nav>

        {/* User info */}
        {sidebarOpen && (
          <div style={{ padding: "16px", borderTop: "1px solid rgba(245,240,232,0.08)", position: "relative", zIndex: 1 }}>
            <div style={{ background: "rgba(245,240,232,0.06)", padding: "12px", borderRadius: "4px", marginBottom: "10px" }}>
              <div style={{ fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#f5f0e8", marginBottom: "2px" }}>{currentUser?.name || "User"}</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "rgba(245,240,232,0.4)", letterSpacing: "0.1em", textTransform: "uppercase" }}>{currentUser?.role || "admin"}</div>
            </div>
            <button onClick={handleLogout} style={{ width: "100%", padding: "8px", background: "transparent", border: "1px solid rgba(245,240,232,0.15)", color: "rgba(245,240,232,0.5)", fontFamily: "'Space Mono', monospace", fontSize: "10px", letterSpacing: "0.08em", cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(192,57,43,0.2)"; e.currentTarget.style.color = "#ff8a80"; e.currentTarget.style.borderColor = "#c0392b"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(245,240,232,0.5)"; e.currentTarget.style.borderColor = "rgba(245,240,232,0.15)"; }}>
              SIGN OUT
            </button>
          </div>
        )}

        {/* Toggle button */}
        <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ position: "absolute", top: "22px", right: "-12px", width: "24px", height: "24px", background: "#1a1008", border: "1.5px solid rgba(245,240,232,0.2)", borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(245,240,232,0.6)", fontSize: "10px", zIndex: 20, transition: "all 0.2s" }}>
          {sidebarOpen ? "‹" : "›"}
        </button>
      </aside>

      {/* ═══ MAIN CONTENT ═══ */}
      <main style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>

        {/* TOP BAR */}
        <div style={{ background: "#fdfaf3", borderBottom: "1.5px solid #d4c4a0", padding: "0 28px", height: "60px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, position: "sticky", top: 0, zIndex: 5 }}>
          <div>
            <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>District Overview</div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.08em" }}>{dateStr}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <NotificationBell />
            {openAlerts.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "#fce8e8", border: "1px solid #e0b0b0", padding: "6px 14px", borderRadius: "2px" }}>
                <span className="live-dot" />
                <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: "#c0392b", fontWeight: "700" }}>{openAlerts.length} OPEN ALERTS</span>
              </div>
            )}
            <div style={{ fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#8b6f47" }}>
              {currentTime.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div style={{ padding: "28px", flex: 1 }}>

          {loading ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "400px", flexDirection: "column", gap: "16px" }}>
              <div style={{ fontFamily: "'Caveat', cursive", fontSize: "28px", color: "#8b6f47" }}>Loading field data...</div>
              <div style={{ width: "200px", height: "2px", background: "#d4c4a0", borderRadius: "1px", overflow: "hidden" }}>
                <div style={{ height: "100%", background: "#1a1008", borderRadius: "1px", animation: "slideIn 1.5s ease-in-out infinite" }} />
              </div>
            </div>
          ) : (
            <>
              {/* Add this just before the stat cards grid */}
              <SeasonalAlert />
              {/* STAT CARDS */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "16px", marginBottom: "24px" }}>
                {[
                  { label: "Villages Monitored", value: villages.length, icon: "🏘", color: "#1a6b4a", sub: "Across all blocks" },
                  { label: "Active Alerts", value: openAlerts.length, icon: "🔔", color: "#c0392b", sub: `${redAlerts.length} red · ${amberAlerts.length} amber` },
                  { label: "Total Interventions", value: interventions.length, icon: "🚑", color: "#e67e22", sub: `${pendingInterventions.length} pending` },
                  { label: "Risk Villages", value: redAlerts.length, icon: "⚠️", color: "#c0392b", sub: "Require immediate action" },
                ].map((s, i) => (
                  <div key={i} className={`stat-card fade-up d${i + 1}`}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", textTransform: "uppercase", lineHeight: 1.4 }}>{s.label}</div>
                      <span style={{ fontSize: "20px" }}>{s.icon}</span>
                    </div>
                    <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "48px", fontWeight: "700", color: s.color, lineHeight: 1, marginBottom: "8px" }}>{s.value}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47", fontWeight: "300" }}>{s.sub}</div>
                  </div>
                ))}
              </div>

              {/* MIDDLE ROW */}
              <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "16px", marginBottom: "24px" }}>

                {/* ALERTS LIST */}
                <div className="section-card fade-up d2">
                  <div className="section-header">
                    <div>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "18px", fontWeight: "700", color: "#1a1008" }}>Alert Queue</div>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginTop: "2px" }}>{alerts.length} total alerts</div>
                    </div>
                    <a href="/alerts" className="btn-sm">VIEW ALL</a>
                  </div>
                  <div style={{ maxHeight: "340px", overflowY: "auto" }}>
                    {alerts.length === 0 ? (
                      <div style={{ padding: "40px", textAlign: "center" }}>
                        <div style={{ fontFamily: "'Caveat', cursive", fontSize: "22px", color: "#8b6f47" }}>No alerts yet</div>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#b0a090", marginTop: "8px" }}>Submit symptom reports to trigger alerts</div>
                      </div>
                    ) : alerts.slice(0, 8).map((a) => (
                      <div key={a.id} className="alert-row">
                        <span className="stamp" style={{ color: severityColor[a.severity] || "#8b6f47" }}>{a.severity || "unknown"}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "16px", fontWeight: "600", color: "#1a1008", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {a.village?.name || "Unknown Village"}
                          </div>
                          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47", marginTop: "2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {a.reasonSummary || "No reason provided"}
                          </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "flex-end" }}>
                          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#b0a090" }}>{a.status?.toUpperCase()}</div>
                          {a.status === "open" && (
                            <button className="btn-sm" style={{ fontSize: "9px", padding: "3px 8px" }} onClick={() => updateAlertStatus(a.id, "under_review")}>REVIEW</button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* VILLAGES RISK */}
                <div className="section-card fade-up d3">
                  <div className="section-header">
                    <div>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "18px", fontWeight: "700", color: "#1a1008" }}>Village Risk Board</div>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginTop: "2px" }}>{villages.length} villages</div>
                    </div>
                    <a href="/villages" className="btn-sm">VIEW ALL</a>
                  </div>
                  <div style={{ maxHeight: "340px", overflowY: "auto" }}>
                    {villages.length === 0 ? (
                      <div style={{ padding: "40px", textAlign: "center" }}>
                        <div style={{ fontFamily: "'Caveat', cursive", fontSize: "22px", color: "#8b6f47" }}>No villages yet</div>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#b0a090", marginTop: "8px" }}>Add villages to start monitoring</div>
                      </div>
                    ) : villages.map((v) => {
                      const villageAlerts = alerts.filter(a => a.villageId === v.id);
                      const hasRed = villageAlerts.some(a => a.severity === "red");
                      const hasAmber = villageAlerts.some(a => a.severity === "amber");
                      const riskScore = hasRed ? 85 + Math.floor(Math.random() * 15) : hasAmber ? 45 + Math.floor(Math.random() * 30) : Math.floor(Math.random() * 30);
                      const riskColor = hasRed ? "#c0392b" : hasAmber ? "#e67e22" : "#27ae60";
                      return (
                        <div key={v.id} className="village-row">
                          <div>
                            <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "16px", fontWeight: "600", color: "#1a1008" }}>{v.name}</div>
                            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47" }}>{v.block} · Pop. {v.population?.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="risk-bar">
                              <div className="risk-fill" style={{ width: `${riskScore}%`, background: riskColor }} />
                            </div>
                            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: riskColor, marginTop: "4px", textAlign: "right" }}>{riskScore}%</div>
                          </div>
                          <span className="stamp" style={{ color: riskColor, fontSize: "9px" }}>
                            {hasRed ? "RED" : hasAmber ? "AMBER" : "OK"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* CHART ROW */}
              <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "16px" }}>

                {/* LINE CHART */}
                <div className="section-card fade-up d3">
                  <div className="section-header">
                    <div>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "18px", fontWeight: "700", color: "#1a1008" }}>7-Day Symptom Trends</div>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginTop: "2px" }}>All villages combined</div>
                    </div>
                    <div style={{ display: "flex", gap: "16px" }}>
                      {[{ color: "#c0392b", label: "Diarrhea" }, { color: "#e67e22", label: "Fever" }, { color: "#1a6b4a", label: "Vomiting" }].map(l => (
                        <div key={l.label} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                          <div style={{ width: "20px", height: "2px", background: l.color, borderRadius: "1px" }} />
                          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#8b6f47" }}>{l.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ padding: "20px 16px" }}>
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={mockTrend} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                        <XAxis dataKey="day" tick={{ fontFamily: "'Space Mono', monospace", fontSize: 10, fill: "#8b6f47" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontFamily: "'Space Mono', monospace", fontSize: 10, fill: "#8b6f47" }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: "#1a1008", border: "none", borderRadius: "4px", fontFamily: "'Space Mono', monospace", fontSize: "11px" }} labelStyle={{ color: "#f5f0e8" }} itemStyle={{ color: "#f5f0e8" }} />
                        <Line type="monotone" dataKey="diarrhea" stroke="#c0392b" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="fever" stroke="#e67e22" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="vomiting" stroke="#1a6b4a" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* BAR CHART */}
                <div className="section-card fade-up d4">
                  <div className="section-header">
                    <div>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "18px", fontWeight: "700", color: "#1a1008" }}>Alert Severity</div>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginTop: "2px" }}>Distribution breakdown</div>
                    </div>
                  </div>
                  <div style={{ padding: "20px 16px" }}>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={[
                        { name: "Red", count: redAlerts.length, fill: "#c0392b" },
                        { name: "Amber", count: amberAlerts.length, fill: "#e67e22" },
                        { name: "Green", count: alerts.filter(a => a.severity === "green").length, fill: "#27ae60" },
                        { name: "Open", count: openAlerts.length, fill: "#8b6f47" },
                      ]} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                        <XAxis dataKey="name" tick={{ fontFamily: "'Space Mono', monospace", fontSize: 10, fill: "#8b6f47" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontFamily: "'Space Mono', monospace", fontSize: 10, fill: "#8b6f47" }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: "#1a1008", border: "none", borderRadius: "4px", fontFamily: "'Space Mono', monospace", fontSize: "11px" }} labelStyle={{ color: "#f5f0e8" }} itemStyle={{ color: "#f5f0e8" }} />
                        <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                          {[
                            { fill: "#c0392b" },
                            { fill: "#e67e22" },
                            { fill: "#27ae60" },
                            { fill: "#8b6f47" },
                          ].map((entry, index) => (
                            <rect key={index} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Quick summary */}
                  <div style={{ padding: "0 20px 20px" }}>
                    {[
                      { label: "Critical (Red)", count: redAlerts.length, color: "#c0392b" },
                      { label: "Warning (Amber)", count: amberAlerts.length, color: "#e67e22" },
                      { label: "Pending action", count: pendingInterventions.length, color: "#8b6f47" },
                    ].map((s, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < 2 ? "1px solid #ede8de" : "none" }}>
                        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#5a4030" }}>{s.label}</span>
                        <span style={{ fontFamily: "'EB Garamond', serif", fontSize: "22px", fontWeight: "700", color: s.color }}>{s.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
