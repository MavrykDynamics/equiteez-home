export { formatDollars } from "~/lib/utils/money";

/** Dollars and cents, as in the design: "$3,950.55". */
export const formatCents = (value: number) =>
  "$" +
  value.toLocaleString("en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
