import { describe, expect, it } from "vitest";

import { parseDashboardQuery } from "@/features/dashboard/utils/dashboard-query-params";

describe("Dashboard query parameters", () => {
  it("uses the default range when no range is provided", () => {
    expect(parseDashboardQuery(undefined)).toEqual({
      range: "30d",
    });
  });

  it.each(["7d", "30d"])("accepts a valid range: %s", (range) => {
    expect(parseDashboardQuery(range)).toEqual({ range });
  });

  it.each(["", "invalid", "90d", "365d"])(
    "falls back to the default for invalid range: %s",
    (range) => {
      expect(parseDashboardQuery(range)).toEqual({
        range: "30d",
      });
    },
  );

  it("rejects repeated range parameters", () => {
    expect(parseDashboardQuery(["7d", "30d"])).toEqual({
      range: "30d",
    });
  });
});
