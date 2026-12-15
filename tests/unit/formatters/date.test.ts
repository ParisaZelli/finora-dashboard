import { describe, expect, it } from "vitest";

import { formatReportingDate } from "@/lib/formatters/date";

describe("Reporting date formatter", () => {
  it("formats Gregorian dates in English", () => {
    expect(formatReportingDate("2026-12-10", "en-US")).toBe("Dec 10, 2026");
  });

  it("preserves the reporting day in UTC", () => {
    expect(formatReportingDate("2026-01-01", "en-US")).toBe("Jan 1, 2026");
  });

  it("supports Persian Gregorian formatting", () => {
    const expected = new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
      calendar: "gregory",
    }).format(new Date("2026-12-10T00:00:00.000Z"));

    expect(formatReportingDate("2026-12-10", "fa-IR")).toBe(expected);
  });
});
