import { useEffect, useRef, useState } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { EQUITEEZ_PRIVACY_URL, EQUITEEZ_TERMS_URL } from "~/consts/links";
import PageLayout from "~/layouts/PageLayout/Pagelayout";
import { RPageHero } from "~/templates/RPageHero";

import { RISKS } from "./risks";

const anchorId = (id: string) => `risk-${id}`;

/**
 * The list of risks as links, marking the risk being read. Desktop: sticky
 * beside the text. Phones and small tablets: a slim bar that sticks under the
 * header ("03 of 15 · title") and opens the same list as a jump menu, so the
 * risks themselves start right away and stay fully visible.
 */
function RiskIndex() {
  const [activeId, setActiveId] = useState<string>();
  const jumpRef = useRef<HTMLDetailsElement>(null);
  const activeIndex = RISKS.findIndex((risk) => anchorId(risk.id) === activeId);
  const active = activeIndex < 0 ? undefined : RISKS[activeIndex];

  // the jump menu closes on Escape and on a tap outside it
  useEffect(() => {
    const close = (event: Event) => {
      const jump = jumpRef.current;
      if (!jump?.open) return;
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        jump.open = false;
        jump.querySelector("summary")?.focus();
        return;
      }
      if (!jump.contains(event.target as Node)) jump.open = false;
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, []);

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
        // back above the first risk: no risk is being read
        else if (
          items[0].getBoundingClientRect().top >
          window.innerHeight * 0.4
        )
          setActiveId(undefined);
      },
      { rootMargin: "-20% 0px -60% 0px" }
    );
    items.forEach((item) => observer.observe(item));
    // the heading area too, so a jump straight back to the top is noticed
    const hero = document.querySelector(".page-risk .page-hero");
    if (hero) observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const list = (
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
  );

  return (
    <>
      <nav aria-label="Risks" className="rindex">
        {list}
      </nav>
      <details className="rjump" ref={jumpRef}>
        <summary>
          <span className="rn">
            {active
              ? `${String(activeIndex + 1).padStart(2, "0")} of ${RISKS.length}`
              : `${RISKS.length} risks`}
          </span>
          <span className="rt">{active ? active.title : "Jump to a risk"}</span>
        </summary>
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- closes the menu after a link is followed; the links themselves are the keyboard path */}
        <nav
          aria-label="Jump to a risk"
          onClick={() => {
            if (jumpRef.current) jumpRef.current.open = false;
          }}
        >
          {list}
        </nav>
      </details>
    </>
  );
}

/**
 * Risk disclosure: the CEO's 15 risks, each a short heading and paragraph,
 * in calm reading type (plan 5.6). Styles in app/routes/risk/risk.css,
 * scoped to `.page-risk`.
 */
export function RRiskPage() {
  return (
    <PageLayout mainClassName="page-risk">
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
              <CustomLink to={EQUITEEZ_PRIVACY_URL}>Privacy Policy</CustomLink>.
            </p>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
