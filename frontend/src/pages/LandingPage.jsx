export default function LandingPage() {
  return (
    <main className="poster-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=EB+Garamond:wght@500;600;700&family=Space+Mono:wght@400;700&display=swap');
        .poster-page{--cream:#f4eddc;--ink:#1d2928;--verm:#c83b32;--ocean:#285e7d;min-height:100vh;background:var(--cream);color:var(--ink);font-family:'DM Sans',sans-serif;overflow:hidden}
        .poster-nav{position:absolute;z-index:5;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:24px clamp(24px,5vw,72px)}
        .poster-brand{display:flex;align-items:center;gap:11px;color:var(--ink);text-decoration:none}
        .poster-seal{width:38px;height:38px;display:grid;place-items:center;border:1px solid var(--ink);border-radius:50%;font:700 17px 'EB Garamond',serif}
        .poster-brand-name{font:700 17px 'EB Garamond',serif;letter-spacing:.09em;text-transform:uppercase}
        .poster-nav-link{padding:10px 17px;border:1px solid var(--ink);color:var(--ink);text-decoration:none;font:700 10px 'Space Mono',monospace;letter-spacing:.1em;text-transform:uppercase;transition:.2s}
        .poster-nav-link:hover{background:var(--ink);color:var(--cream)}
        .poster-hero{min-height:min(900px,100svh);height:860px;max-height:100svh;position:relative;isolation:isolate;overflow:hidden;background:#eee5d2}
        .poster-art{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
        .poster-art .paper-grain{opacity:.19;mix-blend-mode:multiply}
        .poster-art .contour{fill:none;stroke:#f4eddc;stroke-width:1.1;opacity:.38}
        .poster-copy{position:absolute;left:clamp(24px,7vw,104px);bottom:clamp(42px,9vh,96px);width:min(400px,40vw);padding:27px 30px 29px;background:rgba(244,237,220,.95);border:1px solid rgba(29,41,40,.62);box-shadow:8px 8px 0 rgba(29,41,40,.12)}
        .poster-eyebrow{display:flex;align-items:center;gap:9px;color:var(--ocean);font:700 9px 'Space Mono',monospace;letter-spacing:.18em;text-transform:uppercase}
        .poster-eyebrow:before{content:'';width:22px;height:2px;background:var(--verm)}
        .poster-title{margin:14px 0 0;font:600 clamp(43px,6vw,76px)/.86 'EB Garamond',serif;letter-spacing:-.045em}
        .poster-title em{font-weight:500;color:var(--verm)}
        .poster-sub{margin:14px 0 20px;max-width:260px;color:#596660;font-size:13px;line-height:1.5}
        .poster-cta{display:inline-flex;align-items:center;gap:12px;padding:12px 16px;background:var(--ink);color:var(--cream);text-decoration:none;font:700 10px 'Space Mono',monospace;letter-spacing:.08em;text-transform:uppercase;transition:.2s}
        .poster-cta:hover{background:var(--verm);transform:translateY(-2px)}
        .poster-note{position:absolute;right:clamp(26px,7vw,100px);top:42%;width:125px;color:var(--ink);font:700 11px/1.55 'Space Mono',monospace;letter-spacing:.12em;text-transform:uppercase}
        .poster-note:before,.poster-note:after{content:'';display:block;width:31px;height:2px;background:var(--verm);margin:0 0 12px}
        .poster-note:after{margin:12px 0 0}
        .poster-index{position:absolute;right:clamp(24px,5vw,72px);bottom:28px;color:rgba(29,41,40,.62);font:10px 'Space Mono',monospace;letter-spacing:.12em}
        .poster-features{display:grid;grid-template-columns:repeat(3,1fr);max-width:1100px;margin:0 auto;padding:32px 28px 38px;gap:0}
        .poster-feature{display:flex;align-items:center;justify-content:center;gap:13px;padding:10px 18px;border-right:1px solid #d4c9b6;color:var(--ink)}
        .poster-feature:last-child{border:0}
        .poster-feature svg{width:26px;height:26px;flex:none;fill:none;stroke:var(--ocean);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
        .poster-feature span{font:700 10px 'Space Mono',monospace;letter-spacing:.08em;text-transform:uppercase}
        .poster-footer{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:17px clamp(24px,5vw,72px);border-top:1px solid #d4c9b6;color:#69746d;font:9px 'Space Mono',monospace;letter-spacing:.08em;text-transform:uppercase}
        @media(max-width:700px){.poster-hero{height:760px;min-height:92svh}.poster-art{width:150%;left:-36%;height:83%;top:0}.poster-copy{left:20px;bottom:55px;width:min(390px,calc(100% - 40px));padding:22px}.poster-title{font-size:clamp(48px,13vw,68px)}.poster-note{top:28%;right:19px;width:88px;font-size:8px}.poster-index{bottom:14px;right:20px;font-size:8px}.poster-nav{padding:17px 20px}.poster-features{padding:22px 12px;gap:5px}.poster-feature{padding:8px 6px;flex-direction:column;gap:7px;text-align:center}.poster-feature span{font-size:8px;letter-spacing:.03em}.poster-feature svg{width:23px;height:23px}.poster-footer{padding:14px 20px;font-size:8px}.poster-footer span:last-child{display:none}}
        @media(prefers-reduced-motion:reduce){.poster-page *{scroll-behavior:auto!important;transition:none!important}}
      `}</style>

      <nav className="poster-nav" aria-label="Main navigation">
        <a className="poster-brand" href="/" aria-label="HealthGuard home">
          <span className="poster-seal">H</span><span className="poster-brand-name">HealthGuard</span>
        </a>
        <div className="poster-nav-actions">
          <a className="poster-nav-link" href="/public">My Village</a>
          <a className="poster-nav-link" href="/login">Sign in <span aria-hidden="true">↗</span></a>
        </div>
      </nav>

      <section className="poster-hero" aria-labelledby="hero-title">
        <svg className="poster-art" viewBox="0 0 1440 860" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated river, hills and village health post">
          <defs>
            <linearGradient id="posterSky" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#326d8c"/><stop offset="1" stopColor="#9eb4ad"/></linearGradient>
            <linearGradient id="posterHill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#477b88"/><stop offset="1" stopColor="#1f4c58"/></linearGradient>
            <pattern id="posterGrain" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1" cy="2" r=".7" fill="#263431"/><circle cx="6" cy="5" r=".55" fill="#fff"/></pattern>
          </defs>
          <rect width="1440" height="860" fill="#eee5d2"/>
          <path d="M0 0h1440v550L0 625z" fill="url(#posterSky)"/>
          <circle cx="830" cy="305" r="208" fill="#c83b32"/>
          <circle cx="830" cy="305" r="223" fill="none" stroke="#f4eddc" strokeWidth="1.4" strokeDasharray="3 8" opacity=".65"/>
          <path d="M0 448 151 335l70 53 152-179 121 125 124-90 118 108 127-169 137 169 91-109 158 172 101-89 90 59v190H0z" fill="#e5d8bd" opacity=".9"/>
          <path d="m0 508 168-104 104 61 155-132 127 96 113-75 127 105 107-125 128 106 92-62 148 89 96-50v208H0z" fill="url(#posterHill)"/>
          <path d="M0 565q180-61 325 8t303-12 305 6 295-6 212 17v282H0z" fill="#d0a276"/>
          <path d="M0 624q204-43 380 16t319-8 332 7 409-11v232H0z" fill="#c58153"/>
          <path d="M0 732q179-52 366-7t310-8 382 0 382-20v163H0z" fill="#ae6848"/>
          {/* river, winding between the settlements */}
          <path d="M1440 523c-153 28-251 61-324 115-72 54-122 87-228 89-114 2-171 54-222 133-32 50-83 84-152 0-55-66-126-96-249-98C161 760 82 787 0 820" fill="none" stroke="#e8ddc7" strokeWidth="43" opacity=".86"/>
          <path d="M1440 523c-153 28-251 61-324 115-72 54-122 87-228 89-114 2-171 54-222 133-32 50-83 84-152 0-55-66-126-96-249-98C161 760 82 787 0 820" fill="none" stroke="#527f8a" strokeWidth="29"/>
          <path d="M0 693q157 29 265-2t198 33M766 776q95-45 183-31t143-52" fill="none" stroke="#dbe3d9" strokeWidth="2" opacity=".6"/>
          {/* village clinic */}
          <g transform="translate(891 451)">
            <path d="M0 61 92 0l94 61v108H0z" fill="#e9d9bd" stroke="#263431" strokeWidth="4"/>
            <path d="m-11 63 103-75 106 75" fill="#b94736" stroke="#263431" strokeWidth="5"/>
            <path d="M75 101h37v68H75z" fill="#385d61" stroke="#263431" strokeWidth="3"/>
            <path d="M37 90h22v22H37zM133 90h22v22h-22z" fill="#7a9ba0" stroke="#263431" strokeWidth="3"/>
            <path d="M91 24v33M75 40h33" stroke="#c83b32" strokeWidth="7"/>
          </g>
          {/* houses */}
          <g stroke="#263431" strokeWidth="3">
            <path d="M296 622h137v85H296z" fill="#d7b891"/><path d="m282 625 83-57 83 57" fill="#9e4d38" strokeWidth="5"/><path d="M349 662h30v45h-30z" fill="#3e6266"/>
            <path d="M1198 616h150v98h-150z" fill="#d4b68d"/><path d="m1183 620 90-66 90 66" fill="#a7533b" strokeWidth="5"/><path d="M1263 662h30v52h-30z" fill="#3e6266"/>
            <path d="M560 651h98v66h-98z" fill="#dfc8a4"/><path d="m547 653 62-48 64 48" fill="#9e4d38" strokeWidth="4"/>
          </g>
          {/* water point and signal rings */}
          <g transform="translate(666 611)"><path d="M0 0h55M28 0v38M13 38h30M28-13v13" fill="none" stroke="#263431" strokeWidth="4"/><path d="M15 39h27l-5 24H20z" fill="#497d8b" stroke="#263431" strokeWidth="3"/><path d="M10-10q18-18 36 0M1-20q27-28 55 0" fill="none" stroke="#f4eddc" strokeWidth="2" opacity=".8"/></g>
          {/* birds */}
          <g fill="none" stroke="#172a31" strokeWidth="4" strokeLinecap="round"><path d="M1138 220q16-15 30 1 15-16 31 0"/><path d="M1225 275q12-12 24 1 13-13 25 0"/><path d="M1083 283q10-10 20 1 11-11 21 0"/></g>
          {/* fine printmaking contours */}
          <path className="contour" d="M15 283q103-103 208-12t212 4 203-44M32 314q96-80 196 1t205 12 185-38M1052 365q86-89 183-28t172-21M1054 391q89-63 176-9t190-19M67 475q80-47 164 4t159-15M1110 492q113-47 229 9"/>
          <rect className="paper-grain" width="1440" height="860" fill="url(#posterGrain)"/>
          <path d="M22 22h1396v816H22z" fill="none" stroke="#1d2928" strokeWidth="1" opacity=".25"/>
        </svg>

        <div className="poster-copy">
          <div className="poster-eyebrow">Community health · Northeast India</div>
          <h1 id="hero-title" className="poster-title">Spot the signal.<br/><em>Stop the spread.</em></h1>
          <p className="poster-sub">A village health early-warning network.</p>
          <a className="poster-cta" href="/login">Enter HealthGuard <span aria-hidden="true">→</span></a>
        </div>
        <div className="poster-note">Signals from<br/>every village<br/>matter</div>
        <div className="poster-index">01 / COMMUNITY HEALTH · FIELD NETWORK</div>
      </section>

      <section className="poster-features" aria-label="Platform capabilities">
        <div className="poster-feature"><svg viewBox="0 0 28 28"><path d="M14 24s-9-5.7-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.3-9 12-9 12Z"/><path d="M14 9v8M10 13h8"/></svg><span>Health reports</span></div>
        <div className="poster-feature"><svg viewBox="0 0 28 28"><path d="M14 3s7 8.1 7 14a7 7 0 1 1-14 0c0-5.9 7-14 7-14Z"/><path d="M10 18c.6 1.6 1.8 2.4 3.5 2.5"/></svg><span>Water monitoring</span></div>
        <div className="poster-feature"><svg viewBox="0 0 28 28"><path d="M4 22V11h6v11M11 22V5h6v17M18 22v-8h6v8M3 23h22"/></svg><span>Early response</span></div>
      </section>

      <footer className="poster-footer"><span>HealthGuard</span><span>Community disease early warning</span></footer>
    </main>
  );
}
