export function createSubmissionId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

export function reportStorage() {
  let id;
  try { id = JSON.parse(localStorage.getItem("user"))?.id; } catch { /* Invalid session profile */ }
  if (!id) return null;
  const prefix = `healthguard:reports:${encodeURIComponent(id)}:`;
  return {
    accountId: id,
    read(key, fallback) {
      try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; }
      catch { return fallback; }
    },
    write(key, value) {
      localStorage.setItem(prefix + key, JSON.stringify(value));
    },
    remove(key) { localStorage.removeItem(prefix + key); },
    pending() {
      const keys = Object.keys(localStorage).filter(key => key.startsWith(prefix + "pending:"));
      return keys.map(key => this.read(key.slice(prefix.length), null)).filter(Boolean);
    },
  };
}
