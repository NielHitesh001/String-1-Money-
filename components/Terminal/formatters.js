// Shared numeric formatting for the Market Intelligence desk.
// Pinned to en-US so separators are identical regardless of the viewer's locale.

const LOCALE = "en-US";

const isNum = (n) => typeof n === "number" && Number.isFinite(n);

/** Grouped number with fixed decimals: 1114.1 -> "1,114.10" */
export function fmtNum(n, digits = 2) {
  if (!isNum(n)) return "—";
  return n.toLocaleString(LOCALE, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Unsigned money: 1114.1 -> "$1,114.10", -1114.1 -> "-$1,114.10" */
export function fmtMoney(n, digits = 2) {
  if (!isNum(n)) return "—";
  return `${n < 0 ? "-" : ""}$${fmtNum(Math.abs(n), digits)}`;
}

/** Signed money: 1114.1 -> "+$1,114.10", -1114.1 -> "-$1,114.10" */
export function fmtSignedMoney(n, digits = 2) {
  if (!isNum(n)) return "—";
  return `${n >= 0 ? "+" : "-"}$${fmtNum(Math.abs(n), digits)}`;
}

/** Signed percentage: 4.2 -> "+4.20%", -0.5 -> "-0.50%" */
export function fmtSignedPct(n, digits = 2) {
  if (!isNum(n)) return "—";
  return `${n >= 0 ? "+" : "-"}${fmtNum(Math.abs(n), digits)}%`;
}

/** Quote price at the instrument's precision: 2498 -> "2,498.00" */
export function fmtPrice(n, decimals = 4) {
  return fmtNum(n, decimals);
}
