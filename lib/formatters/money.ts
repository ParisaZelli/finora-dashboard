const USD_MINOR_UNIT = 100n;

export function formatUsdMinor(amountMinor: string, locale: string): string {
  if (!/^-?\d+$/.test(amountMinor)) {
    throw new TypeError("Invalid minor-unit amount.");
  }

  const amount = BigInt(amountMinor);

  const isNegative = amount < 0n;
  const absoluteAmount = isNegative ? -amount : amount;

  const whole = absoluteAmount / USD_MINOR_UNIT;
  const fraction = absoluteAmount % USD_MINOR_UNIT;

  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const fractionFormatter = new Intl.NumberFormat(locale, {
    useGrouping: false,
    minimumIntegerDigits: 2,
    maximumFractionDigits: 0,
  });

  const signedWhole = isNegative ? (whole === 0n ? -0 : -whole) : whole;

  const formattedFraction = fractionFormatter.format(fraction);

  return currencyFormatter
    .formatToParts(signedWhole)
    .map((part) => (part.type === "fraction" ? formattedFraction : part.value))
    .join("");
}
