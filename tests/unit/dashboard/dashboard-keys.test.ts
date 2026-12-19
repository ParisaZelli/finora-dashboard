import { describe, expect, it } from "vitest";

import { dashboardKeys } from "@/features/dashboard/constants/dashboard.constants";

describe("Dashboard query keys", () => {
  it("creates a predictable dashboard overview key", () => {
    expect(dashboardKeys.overview("30d")).toEqual(["dashboard", "overview", "30d"]);
  });

  it("uses different keys for different date ranges", () => {
    expect(dashboardKeys.overview("7d")).not.toEqual(dashboardKeys.overview("30d"));
  });

  it("shares a common dashboard cache namespace", () => {
    expect(dashboardKeys.overview("7d").slice(0, 1)).toEqual(dashboardKeys.all);
  });
});
