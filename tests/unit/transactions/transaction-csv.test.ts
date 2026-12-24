import { describe, expect, it } from "vitest";

import Papa from "papaparse";

import {
  buildImportTemplate,
  parseTransactionCsv,
  writeSafeCsv,
} from "@/features/transactions/utils/transaction-csv";

const options = {
  accountIds: ["ACC-1", "ACC-2"],
  categoryIds: ["CAT-1", "CAT-2"],
};

const header = "accountId,categoryId,type,amount,currency,description,occurredOn";

describe("Transaction CSV import", () => {
  it("parses a valid transaction", () => {
    const csv = [header, "ACC-1,CAT-1,income,250.75,USD,Client payment,2026-12-10"].join("\n");

    const result = parseTransactionCsv(csv, options);

    expect(result.issues).toEqual([]);

    expect(result.records).toHaveLength(1);

    expect(result.records[0]?.payload.amount.amountMinor).toBe("25075");
  });

  it("handles quoted descriptions containing commas", () => {
    const csv = [header, 'ACC-1,CAT-1,income,10.50,USD,"Payment, invoice 12",2026-12-10'].join(
      "\n",
    );

    const result = parseTransactionCsv(csv, options);

    expect(result.issues).toEqual([]);

    expect(result.records[0]?.payload.description).toBe("Payment, invoice 12");
  });

  it("rejects negative amounts", () => {
    const csv = [header, "ACC-1,CAT-1,income,-250,USD,Client payment,2026-12-10"].join("\n");

    const result = parseTransactionCsv(csv, options);

    expect(result.records).toHaveLength(0);

    expect(result.issues).toContainEqual({
      row: 2,
      field: "amount",
      code: "invalidField",
    });
  });

  it("rejects unknown accounts", () => {
    const csv = [header, "ACC-999,CAT-1,income,10,USD,Client payment,2026-12-10"].join("\n");

    const result = parseTransactionCsv(csv, options);

    expect(result.issues).toContainEqual({
      row: 2,
      field: "accountId",
      code: "invalidReference",
    });
  });

  it("rejects invalid headers", () => {
    const result = parseTransactionCsv("name,amount\nTest,100", options);

    expect(result.issues[0]?.code).toBe("invalidHeader");
  });

  it("validates the generated import template", () => {
    const csv = buildImportTemplate();

    const result = parseTransactionCsv(csv, options);

    expect(result.issues).toEqual([]);
    expect(result.records).toHaveLength(1);
  });
});

describe("Transaction CSV export", () => {
  it("escapes formula-like cell values", () => {
    const csv = writeSafeCsv(["description"], [["=1+1"]]);

    const result = Papa.parse<string[]>(csv);

    expect(result.data[1]?.[0]).toBe("'=1+1");
  });

  it("preserves commas and quotes in text", () => {
    const value = 'Payment, "Invoice 12"';

    const csv = writeSafeCsv(["description"], [[value]]);

    const result = Papa.parse<string[]>(csv);

    expect(result.data[1]?.[0]).toBe(value);
  });
});
