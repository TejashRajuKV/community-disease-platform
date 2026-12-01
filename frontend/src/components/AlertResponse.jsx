import { useState } from "react";

export default function AlertResponse({ alert, staff, canManage, save }) {
  const [owner, setOwner] = useState(alert.assigneeId || "");
  const [dueDate, setDueDate] = useState(alert.dueDate?.slice(0, 10) || "");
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
      </>}
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
