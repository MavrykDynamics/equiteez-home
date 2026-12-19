/** Whole dollars, as in the design: "$10,000". */
export const formatDollars = (value: number) =>
  "$" + Math.round(value).toLocaleString("en-US");

/** Dollars and cents, as in the design: "$3,950.55". */
export const formatCents = (value: number) =>
  "$" +
  value.toLocaleString("en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
