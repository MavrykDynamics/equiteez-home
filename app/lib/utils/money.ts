/** Whole dollars, as in the design: "$10,000". */
export const formatDollars = (value: number) =>
  "$" + Math.round(value).toLocaleString("en-US");
