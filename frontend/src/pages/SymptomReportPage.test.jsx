import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import SymptomReportPage from "./SymptomReportPage";

jest.mock("../utils/reportStorage", () => ({
  ...jest.requireActual("../utils/reportStorage"),
  createSubmissionId: () => "34d378f2-8931-4ff6-8d13-daba30a5096f",
}));

test("prefills the follow-up village and preserves it if submission fails", async () => {
  const previousFetch = global.fetch;
  const previousUrl = window.location.href;
  const response = (data, ok = true) => ({ ok, json: async () => data });
  localStorage.setItem("token", "test-session");
  window.history.replaceState(null, "", "/symptom-reports?village=v2");
  global.fetch = jest.fn()
    .mockResolvedValueOnce(response([{ id: "v2", name: "Cedar", block: "South" }]))
    .mockResolvedValueOnce(response([]))
    .mockResolvedValueOnce(response({ message: "Save failed" }, false));

  try {
    render(<SymptomReportPage />);
    const village = screen.getByLabelText(/select village/i);
    await waitFor(() => expect(village).toHaveValue("v2"));
    fireEvent.click(screen.getByRole("button", { name: /submit field report/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Your entries are still here");
    expect(village).toHaveValue("v2");
    expect(screen.queryByText(/report submitted successfully/i)).not.toBeInTheDocument();
  } finally {
    global.fetch = previousFetch;
    localStorage.removeItem("token");
    window.history.replaceState(null, "", previousUrl);
  }
});

test("restores an offline draft and retries the same outbox submission after a lost response", async () => {
  const previousFetch = global.fetch;
  const previousUrl = window.location.href;
  const previousOnline = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const online = value => Object.defineProperty(navigator, "onLine", { configurable: true, value });
  const response = data => ({ ok: true, json: async () => data });
  const profile = { id: "outbox-worker" };
  const villages = [{ id: "v2", name: "Cedar", block: "South" }];
  localStorage.setItem("token", "test-session");
  localStorage.setItem("user", JSON.stringify(profile));
  localStorage.setItem("healthguard:reports:outbox-worker:villages", JSON.stringify(villages));
  window.history.replaceState(null, "", "/symptom-reports?village=v2");
  online(false);
  let first;
  global.fetch = jest.fn(async (_url, options) => {
    if (options.method === "POST") {
      const payload = JSON.parse(options.body);
      if (!first) { first = payload; throw new Error("Connection lost"); }
      expect(payload.submissionId).toBe(first.submissionId);
      return response({ report: { ...payload, id: "report1" } });
    }
    throw new Error("Offline");
  });

  try {
    const page = render(<SymptomReportPage />);
    await waitFor(() => expect(screen.getByLabelText(/select village/i)).toHaveValue("v2"));
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    expect(screen.getByText("Draft saved on this device.")).toBeInTheDocument();
    page.unmount();
    window.history.replaceState(null, "", "/symptom-reports");
    render(<SymptomReportPage />);
    expect(screen.getByLabelText(/select village/i)).toHaveValue("v2");
    fireEvent.click(screen.getByRole("button", { name: /add to outbox/i }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("region", { name: "Report outbox" })).toHaveTextContent(/outbox · 1 pending/i);
    online(true);
    fireEvent(window, new Event("online"));
    fireEvent.click(screen.getByRole("button", { name: "Send pending reports" }));
    expect(await screen.findByText("0 sent. 1 still pending.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Send pending reports" }));
    expect(await screen.findByText("1 sent. 0 still pending.")).toBeInTheDocument();
  } finally {
    global.fetch = previousFetch;
    if (previousOnline) Object.defineProperty(navigator, "onLine", previousOnline);
    else delete navigator.onLine;
    localStorage.clear();
    window.history.replaceState(null, "", previousUrl);
  }
});
