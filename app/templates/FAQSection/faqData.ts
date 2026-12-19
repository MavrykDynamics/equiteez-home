import type { ReactNode } from "react";

import type { JsonLd } from "~/lib/utils/pageMeta";

import type { FaqGroup } from "./FAQSection";

/**
 * One FAQ entry: the question, the answer as plain text (it feeds the FAQ
 * structured data) and, when the answer has a link, a glossary term or a
 * list, the answer as rendered.
 */
export type FaqEntry = readonly [
  question: string,
  text: string,
  node?: ReactNode,
];

/** `[[group, [entry, ...]], ...]`: a page's whole FAQ. */
export type FaqSource = ReadonlyArray<
  readonly [group: string, entries: readonly FaqEntry[]]
>;

/**
 * From one FAQ source, the groups FAQSection shows and the page's
 * schema.org FAQPage structured data, so the two never drift apart.
 */
export function buildFaq(source: FaqSource): {
  groups: readonly FaqGroup[];
  jsonLd: JsonLd;
} {
  return {
    groups: source.map(([group, entries]) => [
      group,
      entries.map(
        ([question, text, node]) => [question, node ?? text] as const
      ),
    ]),
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: source.flatMap(([, entries]) =>
        entries.map(([question, text]) => ({
          "@type": "Question",
          acceptedAnswer: { "@type": "Answer", text },
          name: question,
        }))
      ),
    },
  };
}
