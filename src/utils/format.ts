// Formatters are expensive to construct, so they are created once and reused.
const integerFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const decimalFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 });

/** 10000 -> "10,000" */
export function formatInteger(value: number): string {
  return integerFormatter.format(value);
}

/** 60.25 -> "60.3", 60 -> "60" */
export function formatDecimal(value: number): string {
  return decimalFormatter.format(value);
}

/** 10000 -> "10k", 12500 -> "12.5k" */
export function formatCompact(value: number): string {
  if (Math.abs(value) < 1000) return formatInteger(value);
  return `${formatDecimal(value / 1000)}k`;
}
