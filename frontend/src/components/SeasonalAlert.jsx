import { useState } from "react";

const getSeasonalInfo = () => {
  const month = new Date().getMonth() + 1;
  const monthName = new Date().toLocaleString("en-IN", { month: "long" });

  if ([5, 6, 7, 8, 9].includes(month)) {
    return {
      show: true,
      level: "HIGH",
      color: "#c0392b",
      bg: "#fce8e8",
      border: "#e0b0b0",
      icon: "🌧️",
      title: `Monsoon Season Alert — ${monthName}`,
      message: "Northeast India monsoon season is active. Historical data shows 3x higher outbreak risk for waterborne diseases during May–September. Increase monitoring frequency for all villages.",
      tips: [
        "Increase symptom report frequency to twice weekly",
        "Test all water sources for coliform immediately",
        "Pre-position chlorine tablets in high-risk villages",
        "Alert all ASHA workers to watch for diarrhea clusters",
      ],
    };
  }

  if ([3, 4].includes(month)) {
    return {
      show: true,
      level: "MODERATE",
      color: "#e67e22",
      bg: "#fef3e0",
      border: "#f0d090",
      icon: "☀️",
      title: `Pre-Monsoon Advisory — ${monthName}`,
      message: "Pre-monsoon period. Water sources may show early contamination as temperatures rise. Prepare monitoring systems before monsoon onset in May.",
      tips: [
        "Baseline water quality tests recommended now",
        "Review and update village health worker contacts",
        "Check water source infrastructure before monsoon",
      ],
    };
  }

  if ([10, 11].includes(month)) {
    return {
      show: true,
      level: "MODERATE",
      color: "#e67e22",
      bg: "#fef3e0",
      border: "#f0d090",
      icon: "🍂",
      title: `Post-Monsoon Watch — ${monthName}`,
      message: "Post-monsoon period. Residual contamination from flooding may persist in water sources. Continue elevated monitoring for 4–6 weeks.",
      tips: [
        "Re-test all water sources flagged during monsoon",
        "Follow up on interventions logged during peak season",
        "Update village risk profiles with monsoon-season data",
      ],
    };
  }

  return { show: false };
};

export default function SeasonalAlert() {
  const [dismissed, setDismissed] = useState(false);
  const info = getSeasonalInfo();

  if (!info.show || dismissed) return null;

  return (
    <div style={{
      background: info.bg,
      border: `1.5px solid ${info.border}`,
      padding: "16px 20px",
      marginBottom: "20px",
      position: "relative",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;600&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500&display=swap');
      `}</style>

      {/* Dismiss button */}
      <button
        onClick={() => setDismissed(true)}
        style={{ position: "absolute", top: "12px", right: "16px", background: "none", border: "none", cursor: "pointer", fontFamily: "'Caveat', cursive", fontSize: "16px", color: info.color, opacity: 0.6 }}
      >
        dismiss ×
      </button>

      <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
        <div style={{ fontSize: "28px", flexShrink: 0 }}>{info.icon}</div>
        <div style={{ flex: 1, paddingRight: "40px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
            <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "17px", fontWeight: "700", color: "#1a1008" }}>{info.title}</div>
            <span style={{ display: "inline-block", border: `1.5px solid ${info.color}`, padding: "2px 8px", fontFamily: "'Space Mono', monospace", fontSize: "9px", fontWeight: "700", color: info.color, letterSpacing: "0.1em", transform: "rotate(-1deg)" }}>{info.level} SEASON RISK</span>
          </div>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#5a4030", lineHeight: "1.6", marginBottom: "12px" }}>{info.message}</p>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {info.tips.map((tip, i) => (
              <div key={i} style={{ background: "rgba(255,255,255,0.6)", border: `1px solid ${info.border}`, padding: "5px 12px", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#5a4030", display: "flex", gap: "6px", alignItems: "center" }}>
                <span style={{ color: info.color }}>▸</span> {tip}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
