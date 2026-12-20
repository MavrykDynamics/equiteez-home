import { useEffect, useRef, useState } from "react";

/** How long an email app gets to take focus before we offer other ways. */
const WAIT_MS = 1000;

type MailDraft = {
  to: string;
  subject: string;
  /** Where to place the menu: just under the link that was clicked. */
  top: number;
  left: number;
  opener: HTMLElement;
};

/** Reads a `mailto:` link into an address and subject. */
function parseMailto(href: string) {
  const url = new URL(href);
  return {
    to: decodeURIComponent(url.pathname),
    subject: url.searchParams.get("subject") ?? "",
  };
}

const gmailUrl = ({ to, subject }: MailDraft) =>
  `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to, su: subject })}`;

const outlookUrl = ({ to, subject }: MailDraft) =>
  `https://outlook.live.com/mail/0/deeplink/compose?${new URLSearchParams({ to, subject })}`;

/**
 * A fallback for email links, mounted once in root.tsx. A `mailto:` link
 * opens the visitor's email app; when nothing takes focus within a second
 * (no email app set up, common on Windows), a small menu opens under the link
 * with "Open in Gmail", "Open in Outlook" and "Copy address". Links that
 * another handler takes over (`data-popup`) are left alone.
 */
export function RMailFallback() {
  const [draft, setDraft] = useState<MailDraft | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer = 0;
    const cancel = () => window.clearTimeout(timer);

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      const target = event.target instanceof Element ? event.target : null;
      const link = target?.closest<HTMLAnchorElement>('a[href^="mailto:"]');
      if (!link) return;

      cancel();
      const { to, subject } = parseMailto(link.href);
      const rect = link.getBoundingClientRect();
      timer = window.setTimeout(() => {
        // An email app or a mail tab took focus: it worked.
        if (document.hidden || !document.hasFocus()) return;
        setIsCopied(false);
        setDraft({
          to,
          subject,
          top: rect.bottom + window.scrollY + 8,
          left: Math.max(
            12,
            Math.min(
              rect.left + window.scrollX,
              window.scrollX + document.documentElement.clientWidth - 252
            )
          ),
          opener: link,
        });
      }, WAIT_MS);
    };

    document.addEventListener("click", onClick);
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      cancel();
      document.removeEventListener("click", onClick);
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", cancel);
    };
  }, []);

  // While open: focus the first choice; Escape or a click elsewhere closes.
  useEffect(() => {
    if (!draft) return;
    menuRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const close = (returnFocus: boolean) => {
      setDraft(null);
      if (returnFocus) draft.opener.focus();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(true);
    };
    const onPointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) close(false);
    };
    // Tabbing out of the menu closes it, as a click elsewhere does.
    const onFocus = (event: FocusEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("focusin", onFocus);
    };
  }, [draft]);

  if (!draft) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft.to);
      setIsCopied(true);
    } catch {
      setIsCopied(false);
    }
  };

  return (
    <div
      aria-label="Send us an email"
      className="mailfb"
      ref={menuRef}
      role="dialog"
      style={{ top: draft.top, left: draft.left }}
    >
      <p>No email app opened? Write to us here:</p>
      <a
        href={gmailUrl(draft)}
        onClick={() => setDraft(null)}
        rel="noopener noreferrer"
        target="_blank"
      >
        Open in Gmail
      </a>
      <a
        href={outlookUrl(draft)}
        onClick={() => setDraft(null)}
        rel="noopener noreferrer"
        target="_blank"
      >
        Open in Outlook
      </a>
      <button onClick={copy} type="button">
        {isCopied ? "Address copied" : "Copy address"}
      </button>
    </div>
  );
}
