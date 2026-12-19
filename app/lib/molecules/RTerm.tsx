import type { ReactNode } from "react";

import { GLOSSARY, type GlossaryTerm } from "~/consts/glossary";
import { Tooltip } from "~/lib/molecules/Tooltip";

export type RTermProps = {
  /** The word as it reads in the sentence ("orderbook", "SPVs"). Defaults to the term. */
  children?: ReactNode;
  term: GlossaryTerm;
};

/**
 * A glossary word: a dotted-underline button that opens its explanation on
 * click or tap (Tooltip). Use it on the first mention of a term in a page's
 * copy, e.g. `List on the 24/7 <RTerm term="Orderbook">orderbook</RTerm>.`
 */
export function RTerm({ children, term }: RTermProps) {
  return <Tooltip content={GLOSSARY[term]}>{children ?? term}</Tooltip>;
}
