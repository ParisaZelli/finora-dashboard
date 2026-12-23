// @vitest-environment node

import { describe, expect, it } from "vitest";

import { readLimitedJson } from "@/server/transactions/read-limited-json";

function makeRequest(body: string) {
  return new Request("http://localhost/api/transactions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body,
  });
}

describe("readLimitedJson", () => {
  it("parses a valid JSON body", async () => {
    const request = makeRequest('{"amount":"1000"}');

    const result = await readLimitedJson(request, 1024);

    expect(result).toEqual({
      ok: true,
      data: {
        amount: "1000",
      },
    });
  });

  it("rejects invalid JSON", async () => {
    const result = await readLimitedJson(makeRequest("{invalid}"), 1024);

    expect(result).toEqual({
      ok: false,
      code: "INVALID_JSON",
    });
  });

  it("rejects oversized payloads", async () => {
    const request = makeRequest(
      JSON.stringify({
        value: "a".repeat(200),
      }),
    );

    const result = await readLimitedJson(request, 100);

    expect(result).toEqual({
      ok: false,
      code: "PAYLOAD_TOO_LARGE",
    });
  });

  it("counts UTF-8 bytes instead of characters", async () => {
    const body = JSON.stringify({
      description: "تراکنش مالی",
    });

    const result = await readLimitedJson(makeRequest(body), body.length);

    expect(result).toEqual({
      ok: false,
      code: "PAYLOAD_TOO_LARGE",
    });
  });

  it("accepts a body exactly at the limit", async () => {
    const body = '{"amount":"1000"}';

    const size = new TextEncoder().encode(body).length;

    const result = await readLimitedJson(makeRequest(body), size);

    expect(result.ok).toBe(true);
  });
});
