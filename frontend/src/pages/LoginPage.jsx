import { useState, useEffect } from "react";
import { API } from "../utils/api";

const roles = [
  { id: "health_worker", label: "Health Worker", icon: "🩺", desc: "Submit reports & view village risk" },
  { id: "district_officer", label: "District Officer", icon: "🏛️", desc: "Monitor dashboards & manage alerts" },
  { id: "admin", label: "Admin", icon: "⚙️", desc: "Manage users, locations & settings" },
];

const quotes = [
  "She noticed it first. Three children with diarrhea on the same street.",
  "The alert came through before he had his tea. Red. Severity 87.",
  "They closed the source. Distributed chlorine tablets. Outbreak stopped cold.",
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [typing, setTyping] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [focused, setFocused] = useState("");

  // Typewriter effect
  useEffect(() => {
    const current = quotes[quoteIndex];
    if (typing) {
      if (displayed.length < current.length) {
        const t = setTimeout(() => setDisplayed(current.slice(0, displayed.length + 1)), 38);
        return () => clearTimeout(t);
      } else {
        const t = setTimeout(() => setTyping(false), 2400);
        return () => clearTimeout(t);
      }
    } else {
      if (displayed.length > 0) {
        const t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 18);
        return () => clearTimeout(t);
      } else {
        setQuoteIndex((q) => (q + 1) % quotes.length);
        setTyping(true);
      }
    }
  }, [displayed, typing, quoteIndex]);

  const handleSubmit = async () => {
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || "Invalid credentials."); setLoading(false); return; }
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "/dashboard";
    } catch {
      setError("Could not connect to server. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'DM Sans', sans-serif", background: "#f5f0e8" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;600;700&family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Space+Mono:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}

        .sketch-input {
          width: 100%;
          background: transparent;
          border: none;
          border-bottom: 2px solid #8b6f47;
          padding: 10px 4px;
          font-family: 'EB Garamond', serif;
          font-size: 18px;
          color: #1a1008;
          outline: none;
          transition: border-color 0.25s;
          border-radius: 0;
        }
        .sketch-input::placeholder { color: #c4b49a; font-style: italic; }
        .sketch-input:focus { border-bottom-color: #1a1008; }

        .role-btn {
          background: #fdfaf3;
          border: 1.5px solid #d4c4a0;
          padding: 14px 16px;
          cursor: pointer;
          transition: all 0.2s;
          text-align: left;
          width: 100%;
          position: relative;
          overflow: hidden;
        }
        .role-btn:hover { border-color: #8b6f47; background: #faf5e8; }
        .role-btn.selected { border-color: #1a1008; background: #1a1008; }
        .role-btn.selected .role-label { color: #f5f0e8; }
        .role-btn.selected .role-desc { color: rgba(245,240,232,0.6); }

        .submit-btn {
          width: 100%;
          background: #1a1008;
          color: #f5f0e8;
          border: none;
          padding: 16px;
          font-family: 'Space Mono', monospace;
          font-size: 13px;
          letter-spacing: 0.1em;
          cursor: pointer;
          transition: all 0.25s;
          position: relative;
          overflow: hidden;
        }
        .submit-btn:hover { background: #c0392b; }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .back-link {
          font-family: 'Caveat', cursive;
          font-size: 18px;
          color: #8b6f47;
          text-decoration: none;
          border-bottom: 2px dashed #8b6f47;
          padding-bottom: 2px;
          transition: color 0.2s;
        }
        .back-link:hover { color: #1a1008; border-bottom-color: #1a1008; }

        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)} }
        .fade-up { animation: fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) forwards; }
        .shake { animation: shake 0.4s ease; }

        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #f5f0e8; }
        ::-webkit-scrollbar-thumb { background: #8b6f47; }
      `}</style>

      {/* LEFT PANEL */}
      <div style={{
        width: "45%", background: "#1a1008", position: "relative", overflow: "hidden",
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        padding: "48px 56px",
      }}>
        {/* Background texture */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 27px, rgba(245,240,232,0.03) 28px), repeating-linear-gradient(90deg, transparent, transparent 27px, rgba(245,240,232,0.02) 28px)", pointerEvents: "none" }} />

        {/* Decorative circles */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.07 }}>
          <circle cx="80%" cy="15%" r="180" fill="none" stroke="#f5f0e8" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="20%" cy="85%" r="120" fill="none" stroke="#f5f0e8" strokeWidth="1" strokeDasharray="3 5" />
          <path d="M 0 300 Q 200 250 400 300 Q 600 350 800 280" fill="none" stroke="#f5f0e8" strokeWidth="1" />
        </svg>

        {/* Logo */}
        <div style={{ position: "relative", zIndex: 1 }}>
          <a href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
            <svg width="28" height="28" viewBox="0 0 32 32">
              <circle cx="16" cy="16" r="14" fill="none" stroke="#f5f0e8" strokeWidth="1.5" strokeDasharray="3 2" />
              <text x="16" y="21" textAnchor="middle" fontSize="15" fontFamily="Caveat" fill="#f5f0e8">H</text>
            </svg>
            <span style={{ fontFamily: "'EB Garamond', serif", fontWeight: "700", fontSize: "20px", color: "#f5f0e8", letterSpacing: "0.02em" }}>HealthGuard</span>
          </a>
        </div>

        {/* Middle content */}
        <div style={{ position: "relative", zIndex: 1 }}>
          {/* Chapter label */}
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "rgba(245,240,232,0.35)", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "32px" }}>
            From the field journals
          </div>

          {/* Big decorative quote number */}
          <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "160px", fontWeight: "700", color: "rgba(245,240,232,0.04)", lineHeight: 1, position: "absolute", top: "-40px", left: "-20px", userSelect: "none" }}>"</div>

          {/* Typewriter quote */}
          <div style={{ position: "relative" }}>
            <p style={{ fontFamily: "'EB Garamond', serif", fontSize: "clamp(22px,2.5vw,30px)", fontStyle: "italic", color: "rgba(245,240,232,0.9)", lineHeight: "1.6", minHeight: "120px" }}>
              {displayed}
              <span style={{ borderRight: "2px solid #c0392b", animation: "none", marginLeft: "2px" }}>&nbsp;</span>
            </p>
          </div>

          {/* Quote dots */}
          <div style={{ display: "flex", gap: "6px", marginTop: "24px" }}>
            {quotes.map((_, i) => (
              <div key={i} style={{ width: i === quoteIndex ? "24px" : "6px", height: "6px", background: i === quoteIndex ? "#c0392b" : "rgba(245,240,232,0.2)", borderRadius: "3px", transition: "all 0.4s ease", cursor: "pointer" }} onClick={() => { setQuoteIndex(i); setDisplayed(""); setTyping(true); }} />
            ))}
          </div>
        </div>

        {/* Bottom stats */}
        <div style={{ position: "relative", zIndex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
          {[
            { num: "124", label: "Villages monitored" },
            { num: "7", label: "Active alerts today" },
            { num: "98%", label: "Alert accuracy" },
            { num: "3 roles", label: "Health worker · Officer · Admin" },
          ].map((s, i) => (
            <div key={i} style={{ borderTop: "1px solid rgba(245,240,232,0.1)", paddingTop: "14px" }}>
              <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "22px", fontWeight: "700", color: "#f5f0e8", lineHeight: 1 }}>{s.num}</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "rgba(245,240,232,0.35)", marginTop: "6px", lineHeight: 1.5 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT PANEL — Form */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "60px clamp(32px,5vw,72px)", overflowY: "auto", position: "relative" }}>

        {/* Paper texture lines */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(transparent, transparent 27px, rgba(180,160,120,0.08) 28px)", pointerEvents: "none" }} />

        <div style={{ maxWidth: "440px", width: "100%", position: "relative", zIndex: 1 }}>

          {/* Header */}
          <div className="fade-up" style={{ marginBottom: "40px" }}>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "12px" }}>Field Access Portal</div>
            <h1 style={{ fontFamily: "'EB Garamond', serif", fontSize: "clamp(32px,4vw,46px)", fontWeight: "700", color: "#1a1008", lineHeight: 1.1, marginBottom: "10px" }}>
              Sign into<br />your journal.
            </h1>
            <p style={{ fontFamily: "'EB Garamond', serif", fontSize: "17px", fontStyle: "italic", color: "#8b6f47" }}>
              Every entry matters. Every report counts.
            </p>
          </div>

          {/* Role selector */}
          <div className="fade-up" style={{ marginBottom: "32px", animationDelay: "0.1s" }}>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "12px" }}>
              I am signing in as
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {roles.map((r) => (
                <button key={r.id} className={`role-btn ${selectedRole === r.id ? "selected" : ""}`} onClick={() => setSelectedRole(r.id)}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ fontSize: "20px" }}>{r.icon}</span>
                    <div>
                      <div className="role-label" style={{ fontFamily: "'EB Garamond', serif", fontSize: "17px", fontWeight: "600", color: "#1a1008", lineHeight: 1.2 }}>{r.label}</div>
                      <div className="role-desc" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#8b6f47", marginTop: "2px" }}>{r.desc}</div>
                    </div>
                    {selectedRole === r.id && (
                      <div style={{ marginLeft: "auto", width: "20px", height: "20px", border: "2px solid #f5f0e8", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div style={{ width: "8px", height: "8px", background: "#f5f0e8", borderRadius: "50%" }} />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Form fields */}
          <div className="fade-up" style={{ animationDelay: "0.2s" }}>

            {/* Divider */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "28px" }}>
              <div style={{ flex: 1, height: "1px", background: "#d4c4a0" }} />
              <span style={{ fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#8b6f47" }}>your credentials</span>
              <div style={{ flex: 1, height: "1px", background: "#d4c4a0" }} />
            </div>

            {/* Email */}
            <div style={{ marginBottom: "28px", position: "relative" }}>
              <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: focused === "email" ? "#1a1008" : "#8b6f47", letterSpacing: "0.15em", textTransform: "uppercase", display: "block", marginBottom: "8px", transition: "color 0.2s" }}>
                Email address
              </label>
              <input
                className="sketch-input"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onFocus={() => setFocused("email")}
                onBlur={() => setFocused("")}
                onKeyDown={e => e.key === "Enter" && handleSubmit()}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: "36px", position: "relative" }}>
              <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: focused === "password" ? "#1a1008" : "#8b6f47", letterSpacing: "0.15em", textTransform: "uppercase", display: "block", marginBottom: "8px", transition: "color 0.2s" }}>
                Password
              </label>
              <div style={{ position: "relative" }}>
                <input
                  className="sketch-input"
                  type={showPass ? "text" : "password"}
                  placeholder="············"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused("")}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  style={{ paddingRight: "40px" }}
                />
                <button onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: "4px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontFamily: "'Caveat', cursive", fontSize: "14px", color: "#8b6f47", padding: "4px" }}>
                  {showPass ? "hide" : "show"}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="shake" style={{ background: "#fce8e8", border: "1px solid #e0b0b0", padding: "12px 16px", marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "16px" }}>⚠️</span>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#a32d2d" }}>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}>
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
                  </svg>
                  SIGNING IN...
                </span>
              ) : (
                "SIGN INTO HEALTHGUARD →"
              )}
            </button>

            <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>

            {/* Footer links */}
            <div style={{ marginTop: "28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <a href="/" className="back-link">← back to home</a>
              <span style={{ fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#c4b49a" }}>
                Need access? Contact admin.
              </span>
            </div>

            {/* Demo hint */}
            <div style={{ marginTop: "32px", background: "#fdfaf3", border: "1.5px dashed #d4c4a0", padding: "16px 20px", position: "relative" }}>
              <div style={{ position: "absolute", top: "-10px", left: "16px", background: "#f5f0e8", padding: "0 8px" }}>
                <span style={{ fontFamily: "'Caveat', cursive", fontSize: "14px", color: "#8b6f47" }}>demo credentials</span>
              </div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: "#8b6f47", lineHeight: "1.8" }}>
                <div>email: <span style={{ color: "#1a1008" }}>admin@test.com</span></div>
                <div>password: <span style={{ color: "#1a1008" }}>admin123</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
