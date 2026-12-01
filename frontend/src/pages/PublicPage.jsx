import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { API } from "../utils/api";

export default function PublicPage() {
  const { id } = useParams();
  const [villages, setVillages] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("en");
  const [shareStatus, setShareStatus] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/public/villages`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error("Village updates are unavailable.");
        return response.json();
      })
      .then(setVillages)
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [attempt]);

  const village = villages?.find(item => item.id === id);
  const advisory = village?.advisory;
  const query = search.trim().toLowerCase();
  const filtered = villages?.filter(item => [item.name, item.block, item.district].some(value => value?.toLowerCase().includes(query)));

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareStatus("Link copied.");
    } catch {
      setShareStatus("Copy the address from your browser to share this village.");
    }
  }

  return (
    <div className="village-public">
      <nav aria-label="Public navigation"><Link to="/">HealthGuard</Link><Link to="/login">Staff sign in ↗</Link></nav>
      <header><div>
        {id && <Link to="/public">← All villages</Link>}
        <h1>{village?.name || "My Village"}</h1>
        <p>{village ? [village.block, village.district].filter(Boolean).join(" · ") : "Find public health advisories for your village."}</p>
      </div></header>
      <main>
        {error ? (
          <div role="alert"><p>Village updates are unavailable.</p>
            <button onClick={() => { setError(false); setVillages(null); setAttempt(value => value + 1); }}>Try again</button>
          </div>
        ) : !villages ? <p role="status">Loading village updates…</p> : id ? village ? (
          <section className="village-advisory" aria-labelledby="advisory-title">
            <h2 id="advisory-title">Public advisory</h2>
            {advisory ? <>
              <p>Issued <time dateTime={advisory.publishedAt}>{new Date(advisory.publishedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} IST</time></p>
              {advisory.publicAdvisoryAs && <label>Advisory language <select value={language} onChange={event => setLanguage(event.target.value)}>
                <option value="en">English</option><option value="as" lang="as">অসমীয়া</option>
              </select></label>}
              <p className="village-advisory-copy" lang={language === "as" && advisory.publicAdvisoryAs ? "as" : "en"}>
                {language === "as" && advisory.publicAdvisoryAs ? advisory.publicAdvisoryAs : advisory.publicAdvisory}
              </p>
            </> : <p>No public advisory is currently posted. Village health and water safety have not been confirmed by this page.</p>}
            <button onClick={copyLink}>Copy village link</button>
            <span role="status">{shareStatus}</span>
          </section>
        ) : <p>Village not found.</p> : (
          <>
            <label>Search by village, block or district
              <input type="search" value={search} onChange={event => setSearch(event.target.value)} />
            </label>
            <ul className="village-directory">
              {filtered.map(item => <li key={item.id}><Link to={`/public/villages/${encodeURIComponent(item.id)}`} onClick={() => { setLanguage("en"); setShareStatus(""); }}>
                <strong>{item.name}</strong><span>{item.district}</span>
                <span>{item.advisory ? "Advisory posted" : "No advisory posted"}</span>
              </Link></li>)}
            </ul>
            {!filtered.length && <p>No matching villages.</p>}
          </>
        )}
      </main>
    </div>
  );
}
