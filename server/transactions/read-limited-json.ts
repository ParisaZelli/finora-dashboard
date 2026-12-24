export const MAX_TRANSACTION_JSON_BYTES = 64 * 1024;

export const MAX_CSV_JSON_BYTES = 4 * 1024 * 1024;

type ReadJsonResult =
  | {
      ok: true;
      data: unknown;
    }
  | {
      ok: false;
      code: "PAYLOAD_TOO_LARGE" | "INVALID_JSON";
    };

export async function readLimitedJson(
  request: Request,
  maxBytes = MAX_TRANSACTION_JSON_BYTES,
): Promise<ReadJsonResult> {
  const contentLength = request.headers.get("content-length");

  if (contentLength !== null && Number(contentLength) > maxBytes) {
    return {
      ok: false,
      code: "PAYLOAD_TOO_LARGE",
    };
  }

  if (!request.body) {
    return {
      ok: false,
      code: "INVALID_JSON",
    };
  }

  const reader = request.body.getReader();

  const decoder = new TextDecoder("utf-8", {
    fatal: true,
  });

  let totalBytes = 0;
  let text = "";

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      totalBytes += value.byteLength;

      if (totalBytes > maxBytes) {
        void reader.cancel().catch(() => undefined);

        return {
          ok: false,
          code: "PAYLOAD_TOO_LARGE",
        };
      }

      text += decoder.decode(value, {
        stream: true,
      });
    }

    text += decoder.decode();

    const data: unknown = JSON.parse(text);

    return {
      ok: true,
      data,
    };
  } catch {
    return {
      ok: false,
      code: "INVALID_JSON",
    };
  } finally {
    reader.releaseLock();
  }
}
