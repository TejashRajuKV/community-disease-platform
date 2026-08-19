import { useState, useEffect, useRef } from "react";

const API = "http://localhost:3001";
const token = () => localStorage.getItem("token");

export default function NotificationBell() {
  const [alerts, setAlerts] = useState([]);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(() => {
    try { return JSON.parse(localStorage.getItem("seen_alerts") || "[]"); }
    catch { return []; }
  });
  const ref = useRef(null);

  useEffect(() => {
    if (!token()) return;
    fetch(`${API}/alerts`, { headers: { Authorization: `Bearer ${token()}` } })
      .then(r => r.json())
      .then(data => setAlerts(Array.isArray(data) ? data.filter(a => a.status === "open") : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const unseen = alerts.filter(a => !seen.includes(a.id));

  const markAllSeen = () => {
    const allIds = alerts.map(a => a.id);
    setSeen(allIds);
    localStorage.setItem("seen_alerts", JSON.stringify(allIds));
  };

  const severityColor = { red: "#c0392b", amber: "#e67e22", green: "#27ae60" };

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;600&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500&display=swap');
        @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.2)}}
        @keyframes slideDown{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
        .notif-row{padding:12px 16px;border-bottom:1px solid #ede8de;transition:background 0.15s;cursor:pointer;}
        .notif-row:hover{background:#faf7f0;}
        .notif-row:last-child{border-bottom:none;}
      `}</style>

      {/* Bell button */}
      <button
        onClick={() => { setOpen(!open); if (!open) markAllSeen(); }}
        style={{ position: "relative", background: "none", border: "1.5px solid #d4c4a0", padding: "8px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", transition: "all 0.2s", fontFamily: "'Space Mono', monospace", fontSize: "11px", color: "#8b6f47" }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = "#1a1008"; e.currentTarget.style.color = "#1a1008"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "#d4c4a0"; e.currentTarget.style.color = "#8b6f47"; }}
      >
        <span style={{ fontSize: "16px" }}>🔔</span>
        {unseen.length > 0 && (
          <span style={{
            position: "absolute", top: "-6px", right: "-6px",
            background: "#c0392b", color: "#fff",
            width: "18px", height: "18px", borderRadius: "50%",
            fontFamily: "'Space Mono', monospace", fontSize: "9px", fontWeight: "700",
            display: "flex", alignItems: "center", justifyContent: "center",
            animation: "pulse 1.5s ease-in-out infinite",
          }}>{unseen.length}</span>
        )}
        ALERTS
      </button>

      {/* Dropdown */}
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 8px)", right: 0,
          width: "340px", background: "#fdfaf3", border: "1.5px solid #d4c4a0",
          boxShadow: "0 16px 40px rgba(0,0,0,0.12)", zIndex: 200,
          animation: "slideDown 0.2s ease",
        }}>
          {/* Header */}
          <div style={{ padding: "14px 16px", borderBottom: "1.5px solid #d4c4a0", background: "#faf7f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "16px", fontWeight: "700", color: "#1a1008" }}>Open Alerts</div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>{alerts.length} total</span>
              <a href="/alerts" style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#1a1008", textDecoration: "none", border: "1px solid #d4c4a0", padding: "3px 8px", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "#1a1008"; e.currentTarget.style.color = "#f5f0e8"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#1a1008"; }}>
                VIEW ALL
              </a>
            </div>
          </div>

          {/* Alert list */}
          <div style={{ maxHeight: "320px", overflowY: "auto" }}>
            {alerts.length === 0 ? (
              <div style={{ padding: "32px", textAlign: "center" }}>
                <div style={{ fontSize: "32px", marginBottom: "8px" }}>✅</div>
                <div style={{ fontFamily: "'Caveat', cursive", fontSize: "20px", color: "#8b6f47" }}>No open alerts</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#b0a090", marginTop: "4px" }}>All villages are being monitored</div>
              </div>
            ) : alerts.map(a => (
              <div key={a.id} className="notif-row" onClick={() => window.location.href = "/alerts"}>
                <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: severityColor[a.severity] || "#8b6f47", marginTop: "5px", flexShrink: 0, animation: a.severity === "red" ? "pulse 1.5s ease-in-out infinite" : "none" }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3px" }}>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "15px", fontWeight: "600", color: "#1a1008" }}>{a.village?.name || "Unknown"}</div>
                      <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: severityColor[a.severity] || "#8b6f47", border: `1px solid ${severityColor[a.severity] || "#8b6f47"}`, padding: "1px 6px", transform: "rotate(-1deg)", display: "inline-block" }}>{a.severity?.toUpperCase()}</span>
                    </div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.reasonSummary}</div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#b0a090", marginTop: "3px" }}>{new Date(a.generatedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          {alerts.length > 0 && (
            <div style={{ padding: "10px 16px", borderTop: "1px solid #ede8de", background: "#faf7f0" }}>
              <a href="/alerts" style={{ display: "block", textAlign: "center", fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#1a1008", textDecoration: "none", letterSpacing: "0.08em" }}>
                MANAGE ALL ALERTS →
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
