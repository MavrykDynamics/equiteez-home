import { useEffect, useState } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { EQUITEEZ_PRIVACY_URL, EQUITEEZ_TERMS_URL } from "~/consts/links";
import PageLayout from "~/layouts/PageLayout/Pagelayout";
import type { RPhoneConfig } from "~/layouts/RPhoneDock";
import { RPageHero } from "~/templates/RPageHero";

import { RISKS } from "./risks";

const anchorId = (id: string) => `risk-${id}`;

/** Phone dock: names the risk being read, "n of 16". */
const PHONE: RPhoneConfig = {
  names: [
    ["#top", "Risk disclosure"],
    ...RISKS.map((risk) => [`#${anchorId(risk.id)}`, risk.title] as const),
  ],
};

/**
 * The list of risks as links: sticky beside the text on desktop, a plain
 * anchor list above it on phones. Marks the risk being read.
 */
function RiskIndex() {
  const [activeId, setActiveId] = useState<string>();

  useEffect(() => {
    const items = RISKS.map((risk) =>
      document.getElementById(anchorId(risk.id))
    ).filter((item): item is HTMLElement => !!item);
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const first = items.find((item) => visible.has(item.id));
        if (first) setActiveId(first.id);
      },
      { rootMargin: "-20% 0px -60% 0px" }
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Risks" className="rindex">
      <ol>
        {RISKS.map((risk) => {
          const id = anchorId(risk.id);
          return (
            <li key={risk.id}>
              <a
                aria-current={activeId === id ? "location" : undefined}
                href={`#${id}`}
              >
                {risk.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Risk disclosure: the CEO's 15 risks, each a short heading and paragraph,
 * in calm reading type (plan 5.6). Styles in app/routes/risk/risk.css,
 * scoped to `.page-risk`.
 */
export function RRiskPage() {
  return (
    <PageLayout phone={PHONE}>
      <div className="page-risk">
        <RPageHero
          heading="Risk disclosure"
          sub="Tokenized assets can lose value. Read these risks, and each offering's documents, before you invest."
          tag="Legal"
        />
        <section aria-label="The risks" className="rbody ht-edge" id="risks">
          <div className="w in">
            <p className="rdraft">
              First draft for legal review. Not final, and not yet approved by
              counsel.
            </p>
            <RiskIndex />
            <div className="rtext">
              <ol className="rlist">
                {RISKS.map((risk) => (
                  <li id={anchorId(risk.id)} key={risk.id}>
                    <h2>{risk.title}</h2>
                    <p>{risk.text}</p>
                  </li>
                ))}
              </ol>
              <p className="rsee">
                See also the{" "}
                <CustomLink to={EQUITEEZ_TERMS_URL}>
                  Terms &amp; Conditions
                </CustomLink>{" "}
                and the{" "}
                <CustomLink to={EQUITEEZ_PRIVACY_URL}>
                  Privacy Policy
                </CustomLink>
                .
              </p>
            </div>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
