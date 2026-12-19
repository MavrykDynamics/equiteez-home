import clsx from "clsx";
import { useState, type ReactNode } from "react";

import { EQUITEEZ_CONTACT_EMAIL, EQUITEEZ_CONTACT_PATH } from "~/consts/links";
import {
  CustomExpander,
  CustomExpanderItem,
} from "~/lib/organisms/CustomExpander/CustomExpander";
import { useIsPhone } from "~/lib/ui/hooks/useMediaQuery";

/** An answer: text or React content (links, lists, bold). */
export type FaqAnswer = ReactNode;
export type FaqQuestion = readonly [question: string, answer: FaqAnswer];
export type FaqGroup = readonly [
  group: string,
  questions: readonly FaqQuestion[],
];

export type FAQSectionProps = {
  /** `[[group, [[question, answer], ...]], ...]`, as in the design's page scripts. */
  groups: readonly FaqGroup[];
  /** Section heading, e.g. "Questions, answered" or "Tokenization FAQ". */
  heading: string;
  headingId?: string;
  id?: string;
};

const itemValue = (groupIndex: number, questionIndex: number) =>
  `q${groupIndex}-${questionIndex}`;

/**
 * The FAQ section every page ends with (`section.faq`, styles in
 * app/styles/index.css and phone.css). Desktop: all groups, each with an
 * `h3` and an accordion where several answers can be open. Phones (760px and
 * below): one group at a time behind tabs, and opening an answer closes the
 * others so the section keeps to one screen. Everything is closed in the
 * server render.
 */
export function FAQSection({
  groups,
  heading,
  headingId = "faq-h",
  id = "faq",
}: FAQSectionProps) {
  const isPhone = useIsPhone();
  const [activeGroup, setActiveGroup] = useState(0);
  const [open, setOpen] = useState<string[]>([]);

  const onGroupChange = (groupIndex: number, groupOpen: string[]) => {
    const prefix = `q${groupIndex}-`;
    const others = open.filter((value) => !value.startsWith(prefix));
    const opened = groupOpen.filter((value) => !open.includes(value));

    // Phones: the answer just opened becomes the only open one, in any group.
    setOpen(isPhone && opened.length ? opened : [...others, ...groupOpen]);
  };

  return (
    <section aria-labelledby={headingId} className="faq" id={id}>
      <div className="w grid">
        <div>
          <h2 id={headingId}>{heading}</h2>
          <div className="ask">
            <p>Still have a question?</p>
            <a
              className="pill"
              data-popup="contact"
              href={EQUITEEZ_CONTACT_PATH}
            >
              Contact us
            </a>
            <p className="fine" style={{ margin: "10px 0 0" }}>
              {EQUITEEZ_CONTACT_EMAIL}
            </p>
          </div>
        </div>
        <div className="qtabs" role="tablist">
          {groups.map(([group], groupIndex) => (
            <button
              aria-selected={groupIndex === activeGroup}
              className={clsx(groupIndex === activeGroup && "on")}
              key={group}
              onClick={() => setActiveGroup(groupIndex)}
              role="tab"
              type="button"
            >
              {group}
            </button>
          ))}
        </div>
        <div id="faqs">
          {groups.map(([group, questions], groupIndex) => (
            <div
              className={clsx("qgroup", groupIndex === activeGroup && "on")}
              key={group}
            >
              <h3>{group}</h3>
              <CustomExpander
                multiple
                onChange={(groupOpen) => onGroupChange(groupIndex, groupOpen)}
                value={open.filter((value) =>
                  value.startsWith(`q${groupIndex}-`)
                )}
              >
                {questions.map(([question, answer], questionIndex) => (
                  <CustomExpanderItem
                    key={question}
                    trigger={question}
                    value={itemValue(groupIndex, questionIndex)}
                  >
                    <div>{answer}</div>
                  </CustomExpanderItem>
                ))}
              </CustomExpander>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
