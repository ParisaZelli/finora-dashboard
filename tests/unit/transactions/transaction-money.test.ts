import { describe, expect, it } from "vitest";

import { usdToMinor, minorToUsdInput } from "@/features/transactions/utils/transaction-money";

describe("Transaction financial utilities", () => {
  it("converts a whole dollar amount", () => {
    expect(usdToMinor("250")).toBe("25000");
  });

  it("converts decimals accurately", () => {
    expect(usdToMinor("250.75")).toBe("25075");
  });

  it("supports a single decimal digit", () => {
    expect(usdToMinor("10.5")).toBe("1050");
  });

  it("supports the smallest USD unit", () => {
    expect(usdToMinor("0.01")).toBe("1");
  });

  it("supports Persian digits", () => {
    expect(usdToMinor("۲۵۰٫۷۵")).toBe("25075");
  });

  it("rejects negative amounts", () => {
    expect(usdToMinor("-100")).toBeNull();
  });

  it("rejects zero amounts", () => {
    expect(usdToMinor("0")).toBeNull();
  });

  it("rejects excessive decimal precision", () => {
    expect(usdToMinor("12.345")).toBeNull();
  });

  it("rejects empty values", () => {
    expect(usdToMinor("")).toBeNull();
  });

  it("rejects scientific notation", () => {
    expect(usdToMinor("1e5")).toBeNull();
  });

  it("converts minor units for editing", () => {
    expect(minorToUsdInput("25075")).toBe("250.75");
  });

  it("preserves leading zero in cents", () => {
    expect(minorToUsdInput("105")).toBe("1.05");
  });
});
