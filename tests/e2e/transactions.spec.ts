import { expect, test } from "@playwright/test";

test.describe("Transaction API - Unauthenticated", () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test("rejects anonymous transaction list requests", async ({ request }) => {
    const response = await request.get("/api/transactions", {
      maxRedirects: 0,
    });

    expect(response.status()).toBe(401);
  });

  test("rejects anonymous CSV exports", async ({ request }) => {
    const response = await request.post("/api/transactions/export", {
      data: {
        mode: "filtered",
        query: {
          page: 1,
          pageSize: 10,
          status: "all",
        },
      },
      maxRedirects: 0,
    });

    expect(response.status()).toBe(401);
  });

  test("rejects anonymous CSV imports", async ({ request }) => {
    const response = await request.post("/api/transactions/import", {
      data: {
        csv: "test",
      },
      maxRedirects: 0,
    });

    expect(response.status()).toBe(401);
  });
});
