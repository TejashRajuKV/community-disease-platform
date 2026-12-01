import { useState } from "react";

export default function AlertResponse({ alert, staff, canManage, save }) {
  const [owner, setOwner] = useState(alert.assigneeId || "");
  const [dueDate, setDueDate] = useState(alert.dueDate?.slice(0, 10) || "");
  const [english, setEnglish] = useState(alert.publicAdvisory || "");
  const [assamese, setAssamese] = useState(alert.publicAdvisoryAs || "");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(endpoint, data, confirmation) {
    setPending(true);
    setError("");
    setMessage("");
    try {
      await save(endpoint, data);
      setMessage(confirmation);
    } catch (err) {
      setError(err.message);
    } finally { setPending(false); }
  }

  return (
    <section className="workflow-card">
      <h3>Response assignment</h3>
      <p>{alert.assignee?.name || "Unassigned"} · {alert.dueDate ? `Due ${alert.dueDate.slice(0, 10)}` : "No due date"}</p>
      {canManage && <>
        <form onSubmit={event => { event.preventDefault(); submit("response", { assigneeId: owner || null, dueDate: dueDate || null }, "Assignment saved."); }}>
          <label>Owner <select value={owner} onChange={event => setOwner(event.target.value)}>
            <option value="">Unassigned</option>
            {owner && !staff.some(item => item.id === owner) && <option value={owner}>{alert.assignee?.name || "Current owner"}</option>}
            {staff.map(item => <option key={item.id} value={item.id}>{item.name} ({item.role.replaceAll("_", " ")})</option>)}
          </select></label>
          <label>Due date <input type="date" value={dueDate} onChange={event => setDueDate(event.target.value)} /></label>
          <button disabled={pending}>Save assignment</button>
        </form>
        <details>
          <summary>Public advisory {alert.publishedAt ? "· Published" : ""}</summary>
          <form onSubmit={event => { event.preventDefault(); submit("advisory", { english, assamese }, "Advisory published."); }}>
            <p>Publish approved, village-level information only. Leave out names and personal details.</p>
            <label>English <textarea required maxLength={1000} value={english} onChange={event => setEnglish(event.target.value)} /></label>
            <label>Assamese (optional, locally reviewed) <textarea lang="as" maxLength={1000} value={assamese} onChange={event => setAssamese(event.target.value)} /></label>
            <div className="workflow-actions">
              <button disabled={pending || alert.status === "resolved"}>Publish advisory</button>
              {alert.publishedAt && <button type="button" disabled={pending} onClick={() => submit("advisory", { english: null }, "Advisory removed.")}>Remove advisory</button>}
            </div>
          </form>
        </details>
      </>}
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
