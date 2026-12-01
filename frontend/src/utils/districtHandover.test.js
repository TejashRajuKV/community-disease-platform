import { buildHandover, indiaDate, isOverdue } from "./districtHandover";

test("handover uses the chosen villages and the India reporting week", () => {
  const rows = buildHandover({
    villages: [{ id: "a", name: "Cedar", district: "South" }, { id: "b", name: "Birch", district: "South" }],
    reports: [{ villageId: "a", reportDate: "2026-11-25" }],
    alerts: [
      { villageId: "a", status: "open", dueDate: "2026-11-26", assignee: { name: "Worker" } },
      { villageId: "b", status: "resolved" },
      { villageId: "other", status: "open" },
    ],
    interventions: [
      { alert: { villageId: "a" }, status: "completed", actionType: "field_visit", completedAt: "2026-11-24T19:00:00Z" },
      { alert: { villageId: "b" }, status: "completed", completedAt: "2026-11-24T15:00:00Z" },
    ],
    start: "2026-11-25", end: "2026-12-01",
  });
  expect(rows.slice(1).map(row => [row[0], row[2]])).toEqual([
    ["Reporting gap", "Birch"], ["Active alert", "Cedar"], ["Completed action", "Cedar"],
  ]);
  expect(indiaDate(new Date("2026-11-24T19:00:00Z"))).toBe("2026-11-25");
  expect(isOverdue({ status: "open", dueDate: "2026-11-25" }, "2026-11-25")).toBe(false);
  expect(isOverdue({ status: "open", dueDate: "2026-11-24" }, "2026-11-25")).toBe(true);
});
