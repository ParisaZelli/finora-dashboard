import { describe, expect, it } from "vitest";

import { formatUsdMinor } from "@/lib/formatters/money";

describe("USD minor-unit formatter", () => {
  it.each([
    ["125075", "$1,250.75"],
    ["10067375", "$100,673.75"],
    ["-22000", "-$220.00"],
    ["5", "$0.05"],
    ["-5", "-$0.05"],
    ["0", "$0.00"],
    ["-0", "$0.00"],
    ["100", "$1.00"],
  ])("formats %s as %s", (amountMinor, expected) => {
    expect(formatUsdMinor(amountMinor, "en-US")).toBe(expected);
  });

  it("preserves amounts beyond Number.MAX_SAFE_INTEGER", () => {
    expect(formatUsdMinor("9007199254740993", "en-US")).toBe("$90,071,992,547,409.93");
  });

  it("preserves large negative amounts", () => {
    expect(formatUsdMinor("-9007199254740993", "en-US")).toBe("-$90,071,992,547,409.93");
  });

  it("supports Persian localization", () => {
    const expected = new Intl.NumberFormat("fa-IR", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(1250.75);

    expect(formatUsdMinor("125075", "fa-IR")).toBe(expected);
  });

  it.each(["12.50", "invalid", "", "1e5"])(
    "rejects invalid minor-unit amounts: %s",
    (amountMinor) => {
      expect(() => formatUsdMinor(amountMinor, "en-US")).toThrow(TypeError);
    },
  );
});
