import { useState, useEffect } from "react";

const API = "http://localhost:3001";

export default function PublicPage() {
  const [villages, setVillages] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedVillage, setSelectedVillage] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Use a hardcoded guest approach - fetch public data
    const token = () => localStorage.getItem("token") || "guest";
    Promise.all([
      fetch(`${API}/villages`, { headers: { Authorization: `Bearer ${token()}` } }).then(r => r.json()).catch(() => []),
      fetch(`${API}/alerts`, { headers: { Authorization: `Bearer ${token()}` } }).then(r => r.json()).catch(() => []),
      fetch(`${API}/predictions`, { headers: { Authorization: `Bearer ${token()}` } }).then(r => r.json()).catch(() => []),
    ]).then(([v, a, p]) => {
      setVillages(Array.isArray(v) ? v : []);
      setAlerts(Array.isArray(a) ? a : []);
      setPredictions(Array.isArray(p) ? p : []);
      setLoading(false);
    });
  }, []);

  const getVillageStatus = (village) => {
    const va = alerts.filter(a => a.villageId === village.id && a.status !== "resolved");
    const pred = predictions.find(p => p.villageId === village.id);
    if (va.some(a => a.severity === "red")) return { level: "HIGH RISK", color: "#c0392b", bg: "#fce8e8", icon: "🔴", advice: "Avoid untreated water. Boil all drinking water. Visit nearest health centre if symptomatic." };
    if (va.some(a => a.severity === "amber")) return { level: "CAUTION", color: "#e67e22", bg: "#fef3e0", icon: "🟡", advice: "Exercise caution with water sources. Boil water before drinking. Report unusual symptoms." };
    return { level: "SAFE", color: "#27ae60", bg: "#e8f5ef", icon: "🟢", advice: "Water sources appear safe. Continue regular hygiene practices." };
  };

  const filtered = villages.filter(v =>
    v.name?.toLowerCase().includes(search.toLowerCase()) ||
    v.block?.toLowerCase().includes(search.toLowerCase()) ||
    v.district?.toLowerCase().includes(search.toLowerCase())
  );

  const highRisk = villages.filter(v => getVillageStatus(v).level === "HIGH RISK").length;
  const caution = villages.filter(v => getVillageStatus(v).level === "CAUTION").length;
  const safe = villages.filter(v => getVillageStatus(v).level === "SAFE").length;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: "#f5f0e8", minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;600;700&family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;}
        ::-webkit-scrollbar-track{background:#f5f0e8;}
        ::-webkit-scrollbar-thumb{background:#8b6f47;border-radius:3px;}
        .village-card{background:#fdfaf3;border:1.5px solid #d4c4a0;padding:20px 24px;cursor:pointer;transition:all 0.25s;position:relative;overflow:hidden;}
        .village-card::before{content:'';position:absolute;top:0;left:0;right:0;bottom:0;background:repeating-linear-gradient(transparent,transparent 27px,rgba(180,160,120,0.06) 28px);pointer-events:none;}
        .village-card:hover{transform:translateY(-3px);box-shadow:0 12px 32px rgba(0,0,0,0.08);}
        .village-card.selected{border-color:#1a1008;}
        .stamp{display:inline-block;border:2px solid currentColor;padding:3px 10px;font-family:'Space Mono',monospace;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;transform:rotate(-1.5deg);}
        .search-input{width:100%;padding:12px 20px;border:1.5px solid #d4c4a0;background:#fdfaf3;font-family:'EB Garamond',serif;font-size:17px;color:#1a1008;outline:none;transition:border-color 0.2s;}
        .search-input:focus{border-color:#1a1008;}
        .search-input::placeholder{color:#c4b49a;font-style:italic;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        .fade-up{animation:fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) forwards;}
        .live-dot{width:8px;height:8px;border-radius:50%;background:#27ae60;animation:pulse 2s ease-in-out infinite;display:inline-block;}
        .tip-card{background:#fdfaf3;border:1.5px solid #d4c4a0;padding:20px;position:relative;overflow:hidden;}
        .tip-card::before{content:'';position:absolute;top:0;left:0;right:0;bottom:0;background:repeating-linear-gradient(transparent,transparent 27px,rgba(180,160,120,0.06) 28px);pointer-events:none;}
        .modal-overlay{position:fixed;inset:0;background:rgba(26,16,8,0.6);z-index:100;display:flex;align-items:center;justify-content:center;padding:20px;}
        .modal{background:#fdfaf3;border:1.5px solid #d4c4a0;max-width:560px;width:100%;max-height:85vh;overflow-y:auto;position:relative;}
      `}</style>

      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        background: scrolled ? "rgba(245,240,232,0.96)" : "transparent",
        backdropFilter: scrolled ? "blur(8px)" : "none",
        borderBottom: scrolled ? "1px solid #d4c4a0" : "none",
        padding: "0 clamp(20px,5vw,60px)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: "60px", transition: "all 0.3s",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <svg width="24" height="24" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="14" fill="none" stroke="#1a1008" strokeWidth="1.5" strokeDasharray="3 2" />
            <text x="16" y="21" textAnchor="middle" fontSize="15" fontFamily="Caveat" fill="#1a1008">H</text>
          </svg>
          <span style={{ fontFamily: "'EB Garamond', serif", fontWeight: "700", fontSize: "18px", color: "#1a1008" }}>HealthGuard</span>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginLeft: "4px" }}>PUBLIC</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span className="live-dot" />
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#27ae60" }}>LIVE DATA</span>
          </div>
          <a href="/login" style={{ background: "#1a1008", color: "#f5f0e8", padding: "8px 20px", fontFamily: "'Space Mono', monospace", fontSize: "11px", textDecoration: "none", letterSpacing: "0.06em", transition: "all 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.background = "#c0392b"}
            onMouseLeave={e => e.currentTarget.style.background = "#1a1008"}>
            STAFF LOGIN →
          </a>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ background: "#1a1008", padding: "100px clamp(20px,5vw,60px) 60px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 27px,rgba(245,240,232,0.03) 28px)", pointerEvents: "none" }} />
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.06 }}>
          <circle cx="80%" cy="50%" r="300" fill="none" stroke="#f5f0e8" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="10%" cy="80%" r="150" fill="none" stroke="#f5f0e8" strokeWidth="1" strokeDasharray="3 5" />
        </svg>

        <div style={{ maxWidth: "900px", margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "rgba(245,240,232,0.4)", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "16px" }}>
            Community Health Awareness · Northeast India
          </div>
          <h1 style={{ fontFamily: "'EB Garamond', serif", fontSize: "clamp(36px,6vw,72px)", fontWeight: "700", color: "#f5f0e8", lineHeight: "1.05", letterSpacing: "-0.02em", marginBottom: "20px" }}>
            Is your village's<br />
            <em style={{ color: "#a0ffcc" }}>water safe today?</em>
          </h1>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "17px", color: "rgba(245,240,232,0.65)", lineHeight: "1.7", maxWidth: "560px", marginBottom: "36px", fontWeight: "300" }}>
            Real-time water safety and disease outbreak status for villages across Northeast India. Search your village to see the current health situation.
          </p>

          {/* Search */}
          <div style={{ maxWidth: "500px", position: "relative" }}>
            <input
              className="search-input"
              placeholder="Search your village or district..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ background: "rgba(245,240,232,0.95)", fontSize: "17px" }}
            />
            <span style={{ position: "absolute", right: "16px", top: "50%", transform: "translateY(-50%)", fontSize: "18px" }}>🔍</span>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section style={{ background: "#0f2318", padding: "28px clamp(20px,5vw,60px)" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "32px" }}>
          {[
            { num: villages.length, label: "Villages monitored", color: "#a0ffcc" },
            { num: highRisk, label: "High risk villages", color: "#ff8a80" },
            { num: caution, label: "Caution areas", color: "#ffcc80" },
            { num: safe, label: "Safe villages", color: "#a0ffcc" },
          ].map((s, i) => (
            <div key={i} style={{ borderTop: "1px solid rgba(160,255,204,0.2)", paddingTop: "16px" }}>
              <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "36px", fontWeight: "700", color: s.color, lineHeight: 1 }}>{s.num}</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "rgba(255,255,255,0.4)", marginTop: "6px", lineHeight: "1.5" }}>{s.label.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </section>

      {/* VILLAGE LIST */}
      <section style={{ padding: "48px clamp(20px,5vw,60px)" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          {search && (
            <div style={{ fontFamily: "'Caveat', cursive", fontSize: "20px", color: "#8b6f47", marginBottom: "20px" }}>
              {filtered.length} result{filtered.length !== 1 ? "s" : ""} for "{search}"
            </div>
          )}

          {!search && (
            <div style={{ marginBottom: "28px" }}>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "8px" }}>All monitored villages</div>
              <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "28px", fontWeight: "700", color: "#1a1008" }}>Current safety status</div>
            </div>
          )}

          {loading ? (
            <div style={{ textAlign: "center", padding: "60px", fontFamily: "'Caveat', cursive", fontSize: "24px", color: "#8b6f47" }}>Loading village data...</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px" }}>
              <div style={{ fontFamily: "'Caveat', cursive", fontSize: "28px", color: "#8b6f47", marginBottom: "8px" }}>No villages found</div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#b0a090" }}>Try searching with a different name or district</div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "16px", marginBottom: "48px" }}>
              {filtered.map((v, i) => {
                const status = getVillageStatus(v);
                const pred = predictions.find(p => p.villageId === v.id);
                return (
                  <div key={v.id} className={`village-card fade-up ${selectedVillage?.id === v.id ? "selected" : ""}`} style={{ animationDelay: `${i * 0.06}s`, opacity: 0 }} onClick={() => setSelectedVillage(selectedVillage?.id === v.id ? null : v)}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                      <div>
                        <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>{v.name}</div>
                        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginTop: "3px" }}>{v.district}</div>
                      </div>
                      <span style={{ fontSize: "24px" }}>{status.icon}</span>
                    </div>

                    <div style={{ background: status.bg, border: `1px solid ${status.color}`, padding: "8px 12px", marginBottom: "12px" }}>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", fontWeight: "700", color: status.color }}>{status.level}</div>
                    </div>

                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47", lineHeight: "1.6", marginBottom: "12px" }}>
                      {status.advice}
                    </div>

                    {pred && (
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #ede8de", paddingTop: "10px" }}>
                        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47" }}>RISK SCORE</span>
                        <span style={{ fontFamily: "'EB Garamond', serif", fontSize: "22px", fontWeight: "700", color: pred.riskColor }}>{pred.score}</span>
                      </div>
                    )}

                    <div style={{ fontFamily: "'Caveat', cursive", fontSize: "13px", color: "#b0a090", textAlign: "right", marginTop: "8px" }}>tap for details →</div>
                  </div>
                );
              })}
            </div>
          )}

          {/* HEALTH TIPS */}
          <div style={{ marginBottom: "48px" }}>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "20px" }}>Prevention guidance</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "16px" }}>
              {[
                { icon: "💧", title: "Water Safety", tips: ["Always boil water before drinking", "Use only tested water sources", "Clean water storage containers regularly", "Report discoloured or smelly water"] },
                { icon: "🧼", title: "Hand Hygiene", tips: ["Wash hands before eating", "Use soap after using toilet", "Clean hands after handling animals", "Teach children proper handwashing"] },
                { icon: "🏥", title: "When to Seek Help", tips: ["Diarrhea lasting more than 2 days", "Vomiting with fever", "Yellow skin or eyes (jaundice)", "Multiple family members sick"] },
              ].map((tip, i) => (
                <div key={i} className="tip-card">
                  <div style={{ fontSize: "28px", marginBottom: "12px" }}>{tip.icon}</div>
                  <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "18px", fontWeight: "700", color: "#1a1008", marginBottom: "12px" }}>{tip.title}</div>
                  <ul style={{ paddingLeft: "16px" }}>
                    {tip.tips.map((t, j) => (
                      <li key={j} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#5a4030", lineHeight: "1.8" }}>{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* EMERGENCY CONTACTS */}
          <div style={{ background: "#1a1008", padding: "32px", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 27px,rgba(245,240,232,0.03) 28px)", pointerEvents: "none" }} />
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "rgba(245,240,232,0.4)", letterSpacing: "0.15em", marginBottom: "16px" }}>EMERGENCY CONTACTS</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "24px" }}>
                {[
                  { label: "National Health Helpline", number: "104", desc: "24/7 health assistance" },
                  { label: "Ambulance", number: "108", desc: "Emergency medical services" },
                  { label: "Disease Control", number: "1800-11-4477", desc: "IDSP outbreak reporting" },
                ].map((c, i) => (
                  <div key={i} style={{ borderLeft: "2px solid rgba(160,255,204,0.3)", paddingLeft: "16px" }}>
                    <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "28px", fontWeight: "700", color: "#a0ffcc" }}>{c.number}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#f5f0e8", marginTop: "4px" }}>{c.label}</div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "rgba(245,240,232,0.4)", marginTop: "2px" }}>{c.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VILLAGE DETAIL MODAL */}
      {selectedVillage && (() => {
        const status = getVillageStatus(selectedVillage);
        const pred = predictions.find(p => p.villageId === selectedVillage.id);
        const villageAlerts = alerts.filter(a => a.villageId === selectedVillage.id && a.status !== "resolved");
        return (
          <div className="modal-overlay" onClick={() => setSelectedVillage(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div style={{ background: "#1a1008", padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#f5f0e8" }}>{selectedVillage.name}</div>
                <button onClick={() => setSelectedVillage(null)} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Caveat', cursive", fontSize: "18px", color: "rgba(245,240,232,0.6)" }}>close ×</button>
              </div>
              <div style={{ padding: "24px" }}>
                <div style={{ background: status.bg, border: `2px solid ${status.color}`, padding: "16px 20px", marginBottom: "20px", display: "flex", gap: "12px", alignItems: "center" }}>
                  <span style={{ fontSize: "28px" }}>{status.icon}</span>
                  <div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "12px", fontWeight: "700", color: status.color }}>{status.level}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#5a4030", marginTop: "4px" }}>{status.advice}</div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "20px" }}>
                  {[
                    { label: "District", value: selectedVillage.district },
                    { label: "Block", value: selectedVillage.block },
                    { label: "Population", value: selectedVillage.population?.toLocaleString() },
                    { label: "Active Alerts", value: villageAlerts.length },
                  ].map(s => (
                    <div key={s.label} style={{ background: "#f5f0e8", border: "1px solid #d4c4a0", padding: "12px 16px" }}>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#8b6f47", marginBottom: "4px" }}>{s.label.toUpperCase()}</div>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", fontWeight: "700", color: "#1a1008" }}>{s.value}</div>
                    </div>
                  ))}
                </div>

                {pred && (
                  <div style={{ background: "#f5f0e8", border: `1.5px solid ${pred.riskColor}`, padding: "16px", marginBottom: "20px" }}>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginBottom: "8px" }}>7-DAY OUTBREAK RISK SCORE</div>
                    <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                      <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "48px", fontWeight: "700", color: pred.riskColor, lineHeight: 1 }}>{pred.score}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ height: "8px", background: "#d4c4a0", borderRadius: "4px", overflow: "hidden", marginBottom: "6px" }}>
                          <div style={{ height: "100%", width: `${pred.score}%`, background: pred.riskColor, borderRadius: "4px" }} />
                        </div>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47" }}>{pred.riskClass} RISK — {pred.factors?.[0]?.reason}</div>
                      </div>
                    </div>
                  </div>
                )}

                {villageAlerts.length > 0 && (
                  <div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.12em", marginBottom: "12px" }}>ACTIVE HEALTH ALERTS</div>
                    {villageAlerts.map(a => (
                      <div key={a.id} style={{ padding: "12px", background: a.severity === "red" ? "#fce8e8" : "#fef3e0", border: `1px solid ${a.severity === "red" ? "#e0b0b0" : "#f0d090"}`, marginBottom: "8px" }}>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#5a4030" }}>{a.reasonSummary}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* FOOTER */}
      <footer style={{ background: "#0a1710", padding: "32px clamp(20px,5vw,60px)", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <div style={{ fontFamily: "'EB Garamond', serif", fontWeight: "700", fontSize: "16px", color: "#f5f0e8" }}>HealthGuard Public</div>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "rgba(255,255,255,0.3)" }}>Data updated in real-time · SIH25001 · Northeast India Health Initiative</div>
        </div>
      </footer>
    </div>
  );
}
