const USD_MINOR_UNIT = 100n;

type MoneySignDisplay = "auto" | "exceptZero";

export function formatUsdMinor(
  amountMinor: string,
  locale: string,
  signDisplay: MoneySignDisplay = "auto",
): string {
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
    signDisplay,
  });

  const fractionFormatter = new Intl.NumberFormat(locale, {
    useGrouping: false,
    minimumIntegerDigits: 2,
    maximumFractionDigits: 0,
  });

  const signedWhole = isNegative ? (whole === 0n ? -0 : -whole) : whole;

  // Preserve the sign for amounts smaller than one dollar.
  const formatter =
    signDisplay === "exceptZero" && amount !== 0n && whole === 0n
      ? new Intl.NumberFormat(locale, {
          style: "currency",
          currency: "USD",
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
          signDisplay: "always",
        })
      : currencyFormatter;

  const formattedFraction = fractionFormatter.format(fraction);

  return formatter
    .formatToParts(signedWhole)
    .map((part) => (part.type === "fraction" ? formattedFraction : part.value))
    .join("");
}
