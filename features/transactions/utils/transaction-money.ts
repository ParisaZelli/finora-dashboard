export function normalizeMoneyInput(value: string): string {
  return value
    .trim()
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/٫/g, ".");
}

export function usdToMinor(value: string): string | null {
  const normalized = normalizeMoneyInput(value);

  const pattern = /^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/;

  if (!pattern.test(normalized)) {
    return null;
  }

  const [whole = "0", fraction = ""] = normalized.split(".");

  const amountMinor = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));

  if (amountMinor <= 0n) {
    return null;
  }

  return amountMinor.toString();
}

export function minorToUsdInput(amountMinor: string): string {
  const amount = BigInt(amountMinor);

  const whole = amount / 100n;
  const fraction = amount % 100n;

  return `${whole}.${fraction.toString().padStart(2, "0")}`;
}
