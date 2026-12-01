import { fireEvent, render, screen } from "@testing-library/react";
import ReportingFollowup from "./ReportingFollowup";

test("shows missing villages, ignores future reports, and filters by district", () => {
  render(<ReportingFollowup
    villages={[
      { id: "v 1", name: "Birch", district: "North" },
      { id: "v2", name: "Cedar", district: "South" },
      { id: "v3", name: "Willow", district: "South" },
    ]}
    reports={[
      { villageId: "v 1", reportDate: "2026-11-27" },
      { villageId: "v2", reportDate: "2026-11-18" },
      { villageId: "v3", reportDate: "2026-11-20" },
    ]}
    windowStart="2026-11-20"
    windowEnd="2026-11-26"
  />);

  fireEvent.click(screen.getByText("Reporting follow-up"));
  expect(screen.getByText("No reports on record")).toBeInTheDocument();
  expect(screen.getByText("2026-11-18")).toBeInTheDocument();
  expect(screen.queryByText("Willow")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "File report for Birch" })).toHaveAttribute("href", "/symptom-reports?village=v%201");
  fireEvent.change(screen.getByLabelText("District"), { target: { value: "South" } });
  expect(screen.queryByText("Birch")).not.toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("1 without a report");
});

test("downloads only villages in the selected district", async () => {
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  URL.createObjectURL = jest.fn(() => "blob:reporting");
  URL.revokeObjectURL = jest.fn();
  const click = jest.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function () {
    expect(this.download).toBe("healthguard-reporting-followup-2026-11-26.csv");
  });
  jest.useFakeTimers();
  try {
    render(<ReportingFollowup
      villages={[{ id: "north", name: "Birch", district: "North" }, { id: "south", name: "Cedar", district: "South" }]}
      reports={[]}
      windowStart="2026-11-20"
      windowEnd="2026-11-26"
    />);
    fireEvent.change(screen.getByLabelText("District"), { target: { value: "South" } });
    fireEvent.click(screen.getByRole("button", { name: "Download CSV" }));
    const csv = URL.createObjectURL.mock.calls[0][0];
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    const contents = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsText(csv);
    });
    expect(contents).toContain('"Cedar","South","No reports on record"');
    expect(contents).not.toContain("Birch");
    expect(click).toHaveBeenCalledTimes(1);
  } finally {
    jest.useRealTimers();
    click.mockRestore();
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
  }
});
