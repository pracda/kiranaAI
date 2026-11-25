/**
 * Nepal-first formatting helpers. Amounts are grouped in the South-Asian
 * (lakh/crore) style used across the prototype, e.g. 4,25,000.
 */

export function formatGrouped(value: number): string {
  const rounded = Math.round(value);
  const negative = rounded < 0;
  const digits = Math.abs(rounded).toString();

  let result: string;
  if (digits.length <= 3) {
    result = digits;
  } else {
    const last3 = digits.slice(-3);
    const rest = digits.slice(0, -3);
    const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    result = `${grouped},${last3}`;
  }
  return negative ? `-${result}` : result;
}

/** e.g. formatNpr(425000) -> "NPR 4,25,000" */
export function formatNpr(value: number, currency = 'NPR'): string {
  return `${currency} ${formatGrouped(value)}`;
}
