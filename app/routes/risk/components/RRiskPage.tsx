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
  // a risk picked from the list stays marked until the reader scrolls on
  const pickedRef = useRef(false);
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

  // Which risk is being read: the last one whose top has passed a line a fifth
  // of the way down the screen. The last risks can't scroll up that far, so
  // over the final screen of the page the line slides down to meet them.
  useEffect(() => {
    const items = RISKS.map((risk) =>
      document.getElementById(anchorId(risk.id))
    ).filter((item): item is HTMLElement => !!item);
    const update = () => {
      if (pickedRef.current) return;
      const height = window.innerHeight;
      const left =
        document.documentElement.scrollHeight - height - window.scrollY;
      const base = height * 0.2;
      const tops = items.map((item) => item.getBoundingClientRect().top);
      const lastAtEnd = tops[tops.length - 1] - left + 1;
      const slide = Math.min(1, Math.max(0, 1 - left / height));
      const line = base + Math.max(0, lastAtEnd - base) * slide;
      const index = tops.filter((top) => top <= line).length - 1;
      setActiveId(items[index]?.id);
    };
    const release = () => {
      pickedRef.current = false;
    };
    // a shared link, or Back and Forward: mark the risk in the address
    const followAddress = () => {
      const id = window.location.hash.slice(1);
      pickedRef.current = items.some((item) => item.id === id);
      if (pickedRef.current) setActiveId(id);
      else update();
    };
    const releaseOn = ["wheel", "touchmove", "keydown", "pointerdown"];
    followAddress();
    window.addEventListener("popstate", followAddress);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    releaseOn.forEach((type) =>
      window.addEventListener(type, release, { passive: true })
    );
    return () => {
      window.removeEventListener("popstate", followAddress);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      releaseOn.forEach((type) => window.removeEventListener(type, release));
    };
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
              onClick={() => {
                pickedRef.current = true;
                setActiveId(id);
              }}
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
