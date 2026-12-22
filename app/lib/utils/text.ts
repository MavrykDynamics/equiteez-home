/**
 * Joins the last two words with a non-breaking space, so a title or label
 * never ends with one word alone on its last line. For display only: keep
 * the plain text for anything sent or matched (lead forms use asset names).
 */
export const keepLastWordsTogether = (text: string): string =>
  text.replace(/ (?=\S+$)/, "\u00a0");
