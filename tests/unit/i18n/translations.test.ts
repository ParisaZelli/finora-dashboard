import { describe, expect, it } from "vitest";

import en from "@/messages/en.json";
import fa from "@/messages/fa.json";

function getTranslationKeys(messages: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(messages).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;

    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      return getTranslationKeys(value as Record<string, unknown>, path);
    }

    return [path];
  });
}

describe("Translation consistency", () => {
  it("contains identical keys in Persian and English", () => {
    const englishKeys = getTranslationKeys(en).sort();

    const persianKeys = getTranslationKeys(fa).sort();

    expect(persianKeys).toEqual(englishKeys);
  });
});
