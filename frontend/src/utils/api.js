export const API = (process.env.REACT_APP_API_URL || "http://localhost:3001").replace(/\/+$/, "");

export function clearSession() {
  for (const key of ["token", "user", "seen_alerts"]) localStorage.removeItem(key);
}
