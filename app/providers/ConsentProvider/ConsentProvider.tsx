import { useLocation } from "@remix-run/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  parseConsent,
  serializeConsentCookie,
  type Consent,
} from "~/lib/utils/consent";
import { loadGtm, pushPageView, withdrawAnalytics } from "~/lib/utils/gtm";
import { captureVisit, clearVisit, persistVisit } from "~/lib/utils/referral";

type ConsentContextValue = {
  /** The visitor's choice, or `null` before they made one. */
  consent: Consent | null;
  isBannerOpen: boolean;
  /** Store a choice from the banner. */
  choose: (consent: Consent) => void;
  /** Reopen the banner (footer "Cookie settings"). */
  openSettings: () => void;
};

const ConsentContext = createContext<ConsentContextValue | null>(null);

export type ConsentProviderProps = {
  children: ReactNode;
  /** Google Tag Manager container; set on production only. */
  gtmId: string | null;
  /** The `eqz_consent` cookie, read by the root loader. */
  initialConsent: Consent | null;
};

/**
 * Cookie consent for the whole site (plan 4.4):
 * - the banner shows while there is no choice (server-rendered, since the
 *   root loader reads the cookie);
 * - nothing loads from Google until "Accept all": then Consent Mode defaults
 *   (all denied), `analytics_storage` granted, GTM loaded, and a page view
 *   pushed on every client-side route change;
 * - "Essential only" after "Accept all" withdraws: everything denied,
 *   Google's cookies deleted, page reloaded;
 * - referral and first-visit data are held in memory and written only after
 *   "Accept all".
 */
export function ConsentProvider({
  children,
  gtmId,
  initialConsent,
}: ConsentProviderProps) {
  const [consent, setConsent] = useState(initialConsent);
  const [isBannerOpen, setIsBannerOpen] = useState(initialConsent === null);
  const { pathname, search } = useLocation();
  const lastPage = useRef<string | null>(null);

  useEffect(() => captureVisit(), []);

  // A page that doesn't exist renders without the root loader, so the server
  // passes no choice: read the cookie here before asking again.
  useEffect(() => {
    if (initialConsent !== null) return;
    const saved = parseConsent(document.cookie);
    if (saved === null) return;
    setConsent(saved);
    setIsBannerOpen(false);
  }, [initialConsent]);

  useEffect(() => {
    if (consent !== "all") return;
    persistVisit();
    if (gtmId) loadGtm(gtmId);
  }, [consent, gtmId]);

  // The first page view comes from GTM loading; later ones from route changes.
  useEffect(() => {
    const page = pathname + search;
    if (lastPage.current !== null && lastPage.current !== page) pushPageView();
    lastPage.current = page;
  }, [pathname, search]);

  const choose = useCallback(
    (next: Consent) => {
      document.cookie = serializeConsentCookie(
        next,
        location.protocol === "https:"
      );
      setIsBannerOpen(false);

      if (consent === "all" && next === "essential") {
        withdrawAnalytics();
        clearVisit();
        location.reload();
        return;
      }
      setConsent(next);
    },
    [consent]
  );

  const openSettings = useCallback(() => setIsBannerOpen(true), []);

  const value = useMemo(
    () => ({ choose, consent, isBannerOpen, openSettings }),
    [choose, consent, isBannerOpen, openSettings]
  );

  return (
    <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>
  );
}

export function useConsent(): ConsentContextValue {
  const context = useContext(ConsentContext);

  if (!context) {
    throw new Error("useConsent must be used inside ConsentProvider.");
  }

  return context;
}
