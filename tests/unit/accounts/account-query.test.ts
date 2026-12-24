import { describe, expect, it } from "vitest";

import { parseAccountSearchParams } from "@/features/accounts/utils/parse-account-search-params";

describe("parseAccountSearchParams", () => {
  it("returns default query parameters", () => {
    const result = parseAccountSearchParams(new URLSearchParams());

    expect(result).toEqual({
      page: 1,
      pageSize: 10,
      search: "",
      status: "all",
      type: "all",
    });
  });

  it("parses pagination and filters", () => {
    const result = parseAccountSearchParams(
      new URLSearchParams("page=2&pageSize=20&status=active&type=checking"),
    );

    expect(result).toMatchObject({
      page: 2,
      pageSize: 20,
      status: "active",
      type: "checking",
    });
  });

  it("trims search input", () => {
    const result = parseAccountSearchParams(
      new URLSearchParams({
        search: "  Operating  ",
      }),
    );

    expect(result?.search).toBe("Operating");
  });

  it.each([
    "page=0",
    "page=-1",
    "page=1.5",
    "pageSize=101",
    "status=unknown",
    "type=unknown",
    "page=1&page=2",
    "unknown=value",
  ])("rejects invalid query: %s", (query) => {
    expect(parseAccountSearchParams(new URLSearchParams(query))).toBeNull();
  });
});
