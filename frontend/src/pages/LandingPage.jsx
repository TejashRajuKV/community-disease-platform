import { useState, useEffect, useRef } from "react";

const useScrollY = () => {
  const [y, setY] = useState(0);
  useEffect(() => {
    const h = () => setY(window.scrollY);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  return y;
};

const useInView = (threshold = 0.2) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, inView];
};

const TypewriterText = ({ text, started, speed = 40 }) => {
  const [displayed, setDisplayed] = useState("");
  useEffect(() => {
    if (!started) return;
    let i = 0;
    setDisplayed("");
    const t = setInterval(() => {
      setDisplayed(text.slice(0, ++i));
      if (i >= text.length) clearInterval(t);
    }, speed);
    return () => clearInterval(t);
  }, [started, text]);
  return <span>{displayed}<span style={{ opacity: displayed.length < text.length ? 1 : 0, borderRight: "2px solid currentColor" }}>&nbsp;</span></span>;
};

const stories = [
  {
    date: "Tuesday, 3:47am",
    location: "Barpeta Village, Assam",
    narrator: "Priya Devi, ASHA Worker",
    text: "She noticed it first. Three children with diarrhea on the same street. Then five. Then twelve households in two days.",
    accent: "#c0392b",
    note: "12 households affected",
  },
  {
    date: "Wednesday, 9:12am",
    location: "District Health Office, Kamrup",
    narrator: "Officer Rajan Sharma",
    text: "The alert came through before he had his tea. Red. Severity 87. The system had already connected the dots — contaminated handpump, rising fever counts, historical pattern match.",
    accent: "#e67e22",
    note: "Alert severity: RED",
  },
  {
    date: "Thursday, 2:30pm",
    location: "Barpeta Handpump #3",
    narrator: "Field Response Team",
    text: "They closed the source. Distributed chlorine tablets. Set up a medical camp by evening. What might have been an outbreak — stopped cold.",
    accent: "#27ae60",
    note: "Outbreak prevented",
  },
];

const inkStrokes = [
  "M 0 40 Q 80 20 160 40 Q 240 60 320 35",
  "M 0 20 Q 60 50 140 25 Q 220 5 300 30 Q 380 50 460 20",
  "M 10 30 Q 100 10 180 35 Q 260 55 340 25 Q 420 5 480 30",
];

export default function LandingPageV2() {
  const scrollY = useScrollY();
  const [heroRef, heroIn] = useInView(0.1);
  const [story1Ref, story1In] = useInView(0.3);
  const [story2Ref, story2In] = useInView(0.3);
  const [story3Ref, story3In] = useInView(0.3);
  const [featRef, featIn] = useInView(0.2);
  const [ctaRef, ctaIn] = useInView(0.3);
  const storyRefs = [[story1Ref, story1In], [story2Ref, story2In], [story3Ref, story3In]];
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const h = (e) => setMousePos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    window.addEventListener("mousemove", h);
    return () => window.removeEventListener("mousemove", h);
  }, []);

  return (
    <div style={{ background: "#f5f0e8", color: "#1a1008", overflowX: "hidden", cursor: "crosshair" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;600;700&family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        html{scroll-behavior:smooth;}
        ::-webkit-scrollbar{width:6px;}
        ::-webkit-scrollbar-track{background:#f5f0e8;}
        ::-webkit-scrollbar-thumb{background:#8b6f47;border-radius:3px;}

        .handwritten{font-family:'Caveat',cursive;}
        .serif{font-family:'EB Garamond',serif;}
        .mono{font-family:'Space Mono',monospace;}

        .ink-underline{position:relative;display:inline-block;}
        .ink-underline::after{content:'';position:absolute;bottom:-4px;left:0;width:100%;height:3px;background:currentColor;border-radius:2px;transform-origin:left;transform:scaleX(0);transition:transform 0.4s ease;}
        .ink-underline:hover::after{transform:scaleX(1);}

        @keyframes fadeUp{from{opacity:0;transform:translateY(32px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeLeft{from{opacity:0;transform:translateX(-32px)}to{opacity:1;transform:translateX(0)}}
        @keyframes fadeRight{from{opacity:0;transform:translateX(32px)}to{opacity:1;transform:translateX(0)}}
        @keyframes scrawl{from{stroke-dashoffset:800}to{stroke-dashoffset:0}}
        @keyframes inkDrop{0%{transform:scale(0) rotate(-10deg);opacity:0}60%{transform:scale(1.1) rotate(2deg);opacity:1}100%{transform:scale(1) rotate(0deg);opacity:1}}
        @keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.015)}}
        @keyframes flicker{0%,100%{opacity:1}45%{opacity:0.85}50%{opacity:0.95}}
        @keyframes stampIn{from{transform:scale(2) rotate(15deg);opacity:0}to{transform:scale(1) rotate(-3deg);opacity:1}}
        @keyframes wiggle{0%,100%{transform:rotate(-1deg)}50%{transform:rotate(1deg)}}
        @keyframes drawLine{from{width:0}to{width:100%}}

        .anim-fadeup{animation:fadeUp 0.9s cubic-bezier(0.22,1,0.36,1) forwards;}
        .anim-fadeleft{animation:fadeLeft 0.9s cubic-bezier(0.22,1,0.36,1) forwards;}
        .anim-faderight{animation:fadeRight 0.9s cubic-bezier(0.22,1,0.36,1) forwards;}
        .anim-inkdrop{animation:inkDrop 0.7s cubic-bezier(0.34,1.56,0.64,1) forwards;}
        .anim-stamp{animation:stampIn 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards;}
        .anim-wiggle{animation:wiggle 3s ease-in-out infinite;}

        .paper-card{
          background: #fdfaf3;
          border: 1.5px solid #d4c4a0;
          position:relative;
        }
        .paper-card::before{
          content:'';position:absolute;top:0;left:0;right:0;bottom:0;
          background: repeating-linear-gradient(transparent, transparent 27px, rgba(180,160,120,0.15) 28px);
          pointer-events:none;border-radius:inherit;
        }

        .torn-edge{
          position:relative;
        }
        .torn-edge::after{
          content:'';
          position:absolute;bottom:-12px;left:0;right:0;height:14px;
          background: #f5f0e8;
          clip-path: polygon(0% 0%, 3% 100%, 6% 0%, 9% 100%, 12% 0%, 15% 100%, 18% 0%, 21% 100%, 24% 0%, 27% 100%, 30% 0%, 33% 100%, 36% 0%, 39% 100%, 42% 0%, 45% 100%, 48% 0%, 51% 100%, 54% 0%, 57% 100%, 60% 0%, 63% 100%, 66% 0%, 69% 100%, 72% 0%, 75% 100%, 78% 0%, 81% 100%, 84% 0%, 87% 100%, 90% 0%, 93% 100%, 96% 0%, 99% 100%, 100% 0%);
        }

        .stamp{
          display:inline-block;
          border: 3px solid currentColor;
          padding: 6px 14px;
          font-family:'Space Mono',monospace;
          font-size:11px;
          font-weight:700;
          letter-spacing:0.15em;
          text-transform:uppercase;
          transform:rotate(-3deg);
          opacity:0.9;
        }

        .nail{
          width:16px;height:16px;background:#8b6f47;border-radius:50%;
          position:absolute;box-shadow:0 2px 4px rgba(0,0,0,0.3);
          border:2px solid #6b5030;
        }

        .field-note{
          background:#fffde7;
          border:1.5px solid #f0d060;
          padding:12px 16px;
          transform:rotate(1.5deg);
          font-family:'Caveat',cursive;
          font-size:17px;
          box-shadow: 2px 3px 8px rgba(0,0,0,0.1);
          position:relative;
        }
        .field-note::before{
          content:'';
          position:absolute;top:0;left:50%;transform:translateX(-50%);
          width:40px;height:8px;background:#f0d060;
        }

        .sketch-border{
          border: 2px solid #1a1008;
          position:relative;
          box-shadow: 3px 3px 0 #1a1008;
        }

        .red-stamp{color:#c0392b;border-color:#c0392b;}
        .green-stamp{color:#27ae60;border-color:#27ae60;}

        .progress-line{height:3px;background:#d4c4a0;border-radius:2px;overflow:hidden;}
        .progress-fill{height:100%;background:#1a1008;border-radius:2px;transition:width 1.5s ease;}

        .nav-pill{
          font-family:'Space Mono',monospace;font-size:11px;letter-spacing:0.08em;
          padding:8px 18px;border:1.5px solid #1a1008;background:transparent;
          cursor:pointer;transition:all 0.2s;color:#1a1008;text-decoration:none;
          display:inline-block;
        }
        .nav-pill:hover{background:#1a1008;color:#f5f0e8;}
        .nav-pill.filled{background:#1a1008;color:#f5f0e8;}

        .chapter-num{
          font-family:'Caveat',cursive;
          font-size:120px;
          font-weight:700;
          color:rgba(26,16,8,0.06);
          position:absolute;
          line-height:1;
          pointer-events:none;
          user-select:none;
        }

        .data-pill{
          display:inline-flex;align-items:center;gap:6px;
          background:#1a1008;color:#f5f0e8;
          padding:5px 14px;border-radius:2px;
          font-family:'Space Mono',monospace;font-size:11px;
        }

        .dot-pulse{
          width:8px;height:8px;border-radius:50%;background:#c0392b;
          animation:flicker 1.5s ease-in-out infinite;
          display:inline-block;
        }
      `}</style>

      {/* FLOATING PARTICLES */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            width: `${Math.random() * 120 + 40}px`,
            height: `${Math.random() * 120 + 40}px`,
            border: "1.5px solid rgba(139,111,71,0.12)",
            borderRadius: i % 2 === 0 ? "50%" : "0",
            top: `${10 + i * 15}%`,
            left: `${5 + i * 17}%`,
            transform: `rotate(${i * 23}deg) translate(${mousePos.x * (i % 2 === 0 ? 8 : -8)}px, ${mousePos.y * 6}px)`,
            transition: "transform 1.5s ease",
          }} />
        ))}
      </div>

      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        padding: "0 clamp(20px,5vw,60px)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: "60px",
        background: scrollY > 60 ? "rgba(245,240,232,0.96)" : "transparent",
        borderBottom: scrollY > 60 ? "1.5px solid #d4c4a0" : "none",
        backdropFilter: scrollY > 60 ? "blur(8px)" : "none",
        transition: "all 0.4s ease",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <svg width="28" height="28" viewBox="0 0 28 28">
            <circle cx="14" cy="14" r="12" fill="none" stroke="#1a1008" strokeWidth="1.5" strokeDasharray="3 2" />
            <text x="14" y="19" textAnchor="middle" fontSize="14" fontFamily="Caveat" fill="#1a1008">H</text>
          </svg>
          <span style={{ fontFamily: "'EB Garamond', serif", fontWeight: "700", fontSize: "18px", letterSpacing: "0.02em" }}>HealthGuard</span>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <a href="#story" className="nav-pill">The Story</a>
          <a href="#platform" className="nav-pill">Platform</a>
          <a href="/login" className="nav-pill filled">Enter →</a>
        </div>
      </nav>

      {/* ═══ HERO ═══ */}
      <section ref={heroRef} style={{ minHeight: "100vh", padding: "0 clamp(20px,5vw,60px)", display: "flex", alignItems: "center", position: "relative", overflow: "hidden" }}>

        {/* BIG BACKGROUND TEXT */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontFamily: "'EB Garamond', serif", fontSize: "clamp(100px,18vw,240px)", fontWeight: "700", color: "rgba(26,16,8,0.04)", whiteSpace: "nowrap", userSelect: "none", letterSpacing: "-0.04em", lineHeight: 1 }}>
          WATER KILLS
        </div>

        {/* HAND-DRAWN SVG LINES */}
        <svg style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none" }} preserveAspectRatio="none">
          <path d="M -20 200 Q 200 180 400 210 Q 600 240 800 195 Q 1000 155 1200 200 Q 1400 240 1600 190" fill="none" stroke="rgba(139,111,71,0.15)" strokeWidth="1.5"
            strokeDasharray="800" style={{ animation: heroIn ? "scrawl 3s ease forwards" : "none" }} />
          <path d="M -20 400 Q 300 370 600 405 Q 900 435 1200 390 Q 1400 370 1600 410" fill="none" stroke="rgba(192,57,43,0.1)" strokeWidth="1"
            strokeDasharray="800" style={{ animation: heroIn ? "scrawl 3s 0.5s ease forwards" : "none", strokeDashoffset: heroIn ? 0 : 800 }} />
          <circle cx="85%" cy="20%" r="180" fill="none" stroke="rgba(139,111,71,0.08)" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="10%" cy="75%" r="120" fill="none" stroke="rgba(192,57,43,0.07)" strokeWidth="1" strokeDasharray="3 5" />
        </svg>

        <div style={{ maxWidth: "1200px", width: "100%", margin: "0 auto", display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "60px", alignItems: "center", paddingTop: "80px", position: "relative", zIndex: 1 }}>

          {/* LEFT */}
          <div>
            <div className={heroIn ? "anim-fadeleft" : ""} style={{ opacity: heroIn ? 1 : 0, marginBottom: "24px" }}>
              <span className="mono" style={{ fontSize: "11px", letterSpacing: "0.2em", color: "#8b6f47", textTransform: "uppercase" }}>Northeast India · Est. 2025</span>
            </div>

            <div className={heroIn ? "anim-fadeup" : ""} style={{ opacity: heroIn ? 1 : 0, animationDelay: "0.1s" }}>
              <h1 style={{ fontFamily: "'EB Garamond', serif", fontSize: "clamp(48px,7vw,92px)", fontWeight: "700", lineHeight: "1.0", letterSpacing: "-0.02em", color: "#1a1008" }}>
                An outbreak<br />
                <em style={{ color: "#c0392b" }}>doesn't announce</em><br />
                itself.
              </h1>
            </div>

            <div className={heroIn ? "anim-fadeup" : ""} style={{ opacity: heroIn ? 1 : 0, animationDelay: "0.25s", margin: "28px 0" }}>
              <div style={{ position: "relative", paddingLeft: "24px", borderLeft: "3px solid #c0392b" }}>
                <p style={{ fontFamily: "'EB Garamond', serif", fontSize: "clamp(16px,2vw,20px)", fontStyle: "italic", color: "#5a4030", lineHeight: "1.7" }}>
                  But the data does — if you know how to listen. HealthGuard connects village symptom reports, water quality tests, and machine learning to give health workers a 7–14 day warning before an outbreak takes hold.
                </p>
              </div>
            </div>

            <div className={heroIn ? "anim-fadeup" : ""} style={{ opacity: heroIn ? 1 : 0, animationDelay: "0.4s", display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "center" }}>
              <a href="/login" style={{ background: "#1a1008", color: "#f5f0e8", padding: "14px 36px", fontFamily: "'Space Mono', monospace", fontSize: "13px", textDecoration: "none", letterSpacing: "0.06em", display: "inline-flex", alignItems: "center", gap: "10px", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "#c0392b"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#1a1008"; }}>
                <span className="dot-pulse" />
                ENTER PLATFORM
              </a>
              <a href="#story" style={{ fontFamily: "'Caveat', cursive", fontSize: "20px", color: "#8b6f47", textDecoration: "none", borderBottom: "2px dashed #8b6f47", paddingBottom: "2px" }}>
                read the story ↓
              </a>
            </div>

            <div className={heroIn ? "anim-fadeup" : ""} style={{ opacity: heroIn ? 1 : 0, animationDelay: "0.55s", marginTop: "40px", display: "flex", gap: "24px", flexWrap: "wrap" }}>
              {[["485K", "deaths/year\nfrom contaminated water"], ["72hrs", "avg outbreak\ndetection delay"], ["7–14", "days early\nwarning possible"]].map(([num, label]) => (
                <div key={num} style={{ borderTop: "2px solid #1a1008", paddingTop: "12px", minWidth: "100px" }}>
                  <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "32px", fontWeight: "700", lineHeight: 1, color: "#1a1008" }}>{num}</div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", marginTop: "6px", lineHeight: "1.5", whiteSpace: "pre-line" }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT — field journal */}
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", top: "-20px", right: "-20px", width: "200px", height: "200px", border: "1.5px dashed rgba(139,111,71,0.3)", borderRadius: "50%", animation: "breathe 4s ease-in-out infinite" }} />

            <div className={`paper-card ${heroIn ? "anim-inkdrop" : ""}`} style={{ opacity: heroIn ? 1 : 0, animationDelay: "0.3s", padding: "32px", borderRadius: "4px", position: "relative", transform: "rotate(-1.5deg)" }}>
              <div className="nail" style={{ top: "-8px", left: "32px" }} />
              <div className="nail" style={{ top: "-8px", right: "32px" }} />

              <div style={{ fontFamily: "'Caveat', cursive", fontSize: "13px", color: "#8b6f47", marginBottom: "16px", letterSpacing: "0.05em" }}>FIELD JOURNAL · ASSAM STATE HEALTH</div>

              <div style={{ borderBottom: "1.5px solid #d4c4a0", paddingBottom: "16px", marginBottom: "16px" }}>
                <div style={{ fontFamily: "'Caveat', cursive", fontSize: "22px", fontWeight: "700", color: "#1a1008", marginBottom: "8px" }}>Current Alert Status</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {[
                    { village: "Barpeta", sev: "RED", score: 87, bar: 87 },
                    { village: "Nagaon Blk C", sev: "AMBER", score: 61, bar: 61 },
                    { village: "Jorhat East", sev: "AMBER", score: 54, bar: 54 },
                    { village: "Tezpur Ctr", sev: "GREEN", score: 22, bar: 22 },
                  ].map(a => (
                    <div key={a.village}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span style={{ fontFamily: "'Caveat', cursive", fontSize: "16px", color: "#1a1008" }}>{a.village}</span>
                        <span className={`stamp ${a.sev === "RED" ? "red-stamp" : a.sev === "GREEN" ? "green-stamp" : ""}`} style={{ fontSize: "9px", padding: "2px 8px", transform: `rotate(${a.sev === "RED" ? "-2deg" : "1.5deg"})` }}>{a.sev}</span>
                      </div>
                      <div className="progress-line">
                        <div className="progress-fill" style={{ width: heroIn ? `${a.bar}%` : "0%", background: a.sev === "RED" ? "#c0392b" : a.sev === "AMBER" ? "#e67e22" : "#27ae60" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ fontFamily: "'Caveat', cursive", fontSize: "14px", color: "#8b6f47" }}>
                Last updated: <span style={{ color: "#1a1008" }}>2 minutes ago</span>
              </div>

              <div className="field-note" style={{ marginTop: "20px" }}>
                🚨 Barpeta handpump #3 — coliform POSITIVE. Close immediately.
              </div>
            </div>
          </div>
        </div>

        {/* SCROLL HINT */}
        <div style={{ position: "absolute", bottom: "40px", left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", opacity: 0.5 }}>
          <span style={{ fontFamily: "'Caveat', cursive", fontSize: "14px", color: "#8b6f47" }}>scroll to read the story</span>
          <div style={{ width: "1.5px", height: "40px", background: "linear-gradient(to bottom, #8b6f47, transparent)" }} />
        </div>
      </section>

      {/* ═══ STORY SECTION ═══ */}
      <section id="story" style={{ background: "#1a1008", padding: "100px clamp(20px,5vw,60px)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "40px", left: "clamp(20px,5vw,60px)", fontFamily: "'Caveat', cursive", fontSize: "13px", color: "rgba(245,240,232,0.3)", letterSpacing: "0.15em", textTransform: "uppercase" }}>A story from the field</div>

        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.06 }} preserveAspectRatio="none">
          {inkStrokes.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#f5f0e8" strokeWidth="2" transform={`scale(3,1) translate(0,${i * 120})`} />
          ))}
        </svg>

        <div style={{ maxWidth: "900px", margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div style={{ textAlign: "center", marginBottom: "80px" }}>
            <h2 style={{ fontFamily: "'EB Garamond', serif", fontSize: "clamp(36px,5vw,64px)", fontWeight: "400", color: "#f5f0e8", fontStyle: "italic", lineHeight: 1.2 }}>
              This is what happens<br />when someone is watching.
            </h2>
          </div>

          {stories.map((s, i) => {
            const [ref, inView] = storyRefs[i];
            return (
              <div key={i} ref={ref} style={{ marginBottom: "80px", display: "grid", gridTemplateColumns: i % 2 === 0 ? "1fr 2fr" : "2fr 1fr", gap: "40px", alignItems: "start", opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(40px)", transition: "all 0.9s cubic-bezier(0.22,1,0.36,1)" }}>

                {i % 2 !== 0 && (
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: "'Caveat', cursive", fontSize: "72px", fontWeight: "700", color: "rgba(245,240,232,0.06)", lineHeight: 1 }}>0{i + 1}</div>
                    <div className="stamp" style={{ color: s.accent, borderColor: s.accent, display: "inline-block" }}>{s.note}</div>
                  </div>
                )}

                <div style={{ borderLeft: `3px solid ${s.accent}`, paddingLeft: "28px" }}>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "rgba(245,240,232,0.4)", letterSpacing: "0.1em", marginBottom: "8px", textTransform: "uppercase" }}>{s.date} · {s.location}</div>
                  <div style={{ fontFamily: "'Caveat', cursive", fontSize: "16px", color: s.accent, marginBottom: "12px" }}>{s.narrator}</div>
                  <p style={{ fontFamily: "'EB Garamond', serif", fontSize: "clamp(18px,2.5vw,24px)", color: "rgba(245,240,232,0.9)", lineHeight: "1.7", fontStyle: "italic" }}>
                    "{s.text}"
                  </p>
                </div>

                {i % 2 === 0 && (
                  <div>
                    <div style={{ fontFamily: "'Caveat', cursive", fontSize: "72px", fontWeight: "700", color: "rgba(245,240,232,0.06)", lineHeight: 1 }}>0{i + 1}</div>
                    <div className="stamp" style={{ color: s.accent, borderColor: s.accent, display: "inline-block" }}>{s.note}</div>
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ textAlign: "center", paddingTop: "40px", borderTop: "1px solid rgba(245,240,232,0.1)" }}>
            <p style={{ fontFamily: "'EB Garamond', serif", fontSize: "clamp(20px,3vw,32px)", color: "rgba(245,240,232,0.7)", fontStyle: "italic", marginBottom: "32px" }}>
              This story happened because someone had the data.<br />
              <span style={{ color: "#f5f0e8", fontWeight: "600" }}>HealthGuard makes this possible for every village.</span>
            </p>
          </div>
        </div>
      </section>

      {/* ═══ PLATFORM ═══ */}
      <section id="platform" ref={featRef} style={{ padding: "100px clamp(20px,5vw,60px)", background: "#f5f0e8", position: "relative" }}>
        <div style={{ position: "absolute", top: "60px", right: "clamp(20px,5vw,60px)" }}>
          <div className="stamp red-stamp anim-wiggle">System Active</div>
        </div>

        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ marginBottom: "64px" }}>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: "#8b6f47", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "16px" }}>The platform</div>
            <h2 style={{ fontFamily: "'EB Garamond', serif", fontSize: "clamp(36px,5vw,64px)", fontWeight: "700", color: "#1a1008", lineHeight: 1.1 }}>
              Built for the field.<br />Not for a boardroom.
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "2px", background: "#d4c4a0" }}>
            {[
              { num: "01", title: "Health Reporting", body: "ASHA workers submit daily symptom counts, suspected cases, and household observations from any browser.", icon: "🩺" },
              { num: "02", title: "Water Monitoring", body: "pH, turbidity, coliform flags, chlorine levels — logged per source, per date, with automatic contamination scoring.", icon: "💧" },
              { num: "03", title: "Risk Engine", body: "Threshold rules fire instantly. ML model estimates 7–14 day outbreak probability. Every score is fully explained.", icon: "⚡" },
              { num: "04", title: "Alert System", body: "Green, amber, red. Every alert links to the village, water source, and symptom data that triggered it.", icon: "🔔" },
              { num: "05", title: "Intervention Tracker", body: "Field visits, closures, chlorine distribution, medical camps — logged end to end until resolution.", icon: "🚑" },
              { num: "06", title: "District Dashboard", body: "Heatmaps, trend charts, hotspot rankings, and alert aging — everything a district officer needs to act.", icon: "🗺️" },
            ].map((f, i) => (
              <div key={i} style={{ background: "#fdfaf3", padding: "36px 32px", transition: "all 0.3s", cursor: "default" }}
                onMouseEnter={e => { e.currentTarget.style.background = "#1a1008"; e.currentTarget.style.color = "#f5f0e8"; e.currentTarget.querySelectorAll("*").forEach(el => el.style && (el.style.color = el.dataset.keep ? el.dataset.keep : "")); }}
                onMouseLeave={e => { e.currentTarget.style.background = "#fdfaf3"; e.currentTarget.style.color = "#1a1008"; }}>
                <div style={{ fontSize: "28px", marginBottom: "16px" }}>{f.icon}</div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#8b6f47", letterSpacing: "0.15em", marginBottom: "8px" }}>{f.num}</div>
                <h3 style={{ fontFamily: "'EB Garamond', serif", fontSize: "22px", fontWeight: "700", marginBottom: "12px", lineHeight: 1.2 }}>{f.title}</h3>
                <p style={{ fontFamily: "'EB Garamond', serif", fontSize: "16px", lineHeight: "1.7", opacity: 0.75 }}>{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section ref={ctaRef} style={{ background: "#c0392b", padding: "100px clamp(20px,5vw,60px)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 12px)", pointerEvents: "none" }} />

        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} preserveAspectRatio="none">
          <circle cx="90%" cy="50%" r="300" fill="rgba(255,255,255,0.04)" />
          <circle cx="10%" cy="20%" r="150" fill="rgba(255,255,255,0.03)" />
        </svg>

        <div style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center", position: "relative", zIndex: 1 }}>
          <div className={ctaIn ? "anim-fadeup" : ""} style={{ opacity: ctaIn ? 1 : 0 }}>
            <div style={{ fontFamily: "'Caveat', cursive", fontSize: "22px", color: "rgba(255,255,255,0.7)", marginBottom: "20px" }}>
              The next Priya Devi is waiting for this tool.
            </div>
            <h2 style={{ fontFamily: "'EB Garamond', serif", fontSize: "clamp(40px,6vw,80px)", fontWeight: "700", color: "#fff", lineHeight: 1.05, letterSpacing: "-0.02em", marginBottom: "32px" }}>
              Every hour of early warning<br />saves lives.
            </h2>
            <p style={{ fontFamily: "'EB Garamond', serif", fontSize: "20px", color: "rgba(255,255,255,0.75)", fontStyle: "italic", marginBottom: "48px", lineHeight: 1.7 }}>
              No hardware. No installation. Just a browser, a health worker, and the will to act before it's too late.
            </p>
            <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
              <a href="/login" style={{ background: "#fff", color: "#c0392b", padding: "16px 48px", fontFamily: "'Space Mono', monospace", fontSize: "13px", textDecoration: "none", letterSpacing: "0.08em", fontWeight: "700", transition: "all 0.2s", display: "inline-block" }}
                onMouseEnter={e => { e.currentTarget.style.background = "#1a1008"; e.currentTarget.style.color = "#fff"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.color = "#c0392b"; }}>
                ENTER HEALTHGUARD →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: "#0f0a04", padding: "40px clamp(20px,5vw,60px)", borderTop: "1px solid #2a2010" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "20px" }}>
          <div>
            <span style={{ fontFamily: "'EB Garamond', serif", fontWeight: "700", fontSize: "18px", color: "#f5f0e8" }}>HealthGuard</span>
            <span style={{ fontFamily: "'Caveat', cursive", fontSize: "15px", color: "#8b6f47", marginLeft: "12px" }}>Community Disease Early Warning</span>
          </div>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#4a3a20", letterSpacing: "0.1em" }}>
            SIH25001 · NORTHEAST INDIA RURAL HEALTH · 2025
          </div>
        </div>
      </footer>
    </div>
  );
}

