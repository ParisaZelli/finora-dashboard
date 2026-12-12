import { http, HttpResponse } from "msw";

export const handlers = [
  http.get("http://localhost:3000/api/test", () => {
    return HttpResponse.json({
      id: "TEST-001",
      name: "Finora",
    });
  }),
];
