import { CustomLink } from "~/a11y/CustomLink";
import {
  EQUITEEZ_APP_URL,
  EQUITEEZ_CONTACT_PATH,
  EQUITEEZ_DOCS_URL,
  EQUITEEZ_LINKEDIN_URL,
  EQUITEEZ_PRIVACY_URL,
  EQUITEEZ_TERMS_URL,
  EQUITEEZ_X_URL,
  MAVRYK_NETWORK_URL,
} from "~/consts/links";
import { RLogo } from "~/lib/atoms/RLogo";
import { useConsent } from "~/providers/ConsentProvider/ConsentProvider";

import styles from "./RFooter.module.css";

export type RFooterLink = {
  href: string;
  label: string;
  /** Open a site popup instead (`data-popup`); `href` stays the no-JS fallback. */
  popup?: string;
};

export type RFooterGroup = {
  links: RFooterLink[];
  title: string;
};

export type RFooterProps = {
  groups?: RFooterGroup[];
};

const defaultFooterGroups: RFooterGroup[] = [
  {
    title: "Invest",
    links: [
      { href: EQUITEEZ_APP_URL, label: "Explore assets" },
      { href: EQUITEEZ_APP_URL, label: "Launchpad" },
      { href: EQUITEEZ_APP_URL, label: "Stake MVRK", popup: "stake" },
      { href: "/#home-calc", label: "ROI calculator" },
      { href: "/#home-investors", label: "Larger investors" },
    ],
  },
  {
    title: "Platform",
    links: [
      { href: "/tokenize", label: "Tokenize" },
      { href: "/affiliates", label: "Affiliates" },
      { href: EQUITEEZ_DOCS_URL, label: "Docs" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/security", label: "Security" },
      { href: "/about", label: "About" },
      { href: EQUITEEZ_CONTACT_PATH, label: "Contact", popup: "contact" },
    ],
  },
  {
    title: "Socials",
    links: [
      { href: EQUITEEZ_X_URL, label: "X" },
      { href: EQUITEEZ_LINKEDIN_URL, label: "LinkedIn" },
    ],
  },
];

/**
 * Site footer: the lockup and tagline, the link columns (Invest, Platform,
 * Company, Socials by default), then the base row and the risk line.
 * "Stake MVRK" and "Contact" open their popups; "Cookie settings" reopens
 * the cookie banner.
 */
export function RFooter({ groups = defaultFooterGroups }: RFooterProps) {
  const { openSettings } = useConsent();

  return (
    <footer className={`foot ${styles.footer}`}>
      <div className="w">
        <div className={styles.top}>
          <div>
            <RLogo className={styles.logo} />
            <p className={styles.tag2}>
              Real-world assets you can own and trade, any hour. Settled on
              Mavryk Network.
            </p>
          </div>
          {groups.map((group) => (
            <div key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.label}>
                    <CustomLink data-popup={link.popup} to={link.href}>
                      {link.label}
                    </CustomLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={styles.base}>
          <span>&copy; 2026 Equiteez. All rights reserved.</span>
          <nav aria-label="Legal">
            <CustomLink to={EQUITEEZ_TERMS_URL}>
              Terms &amp; conditions
            </CustomLink>
            <CustomLink to={EQUITEEZ_PRIVACY_URL}>Privacy policy</CustomLink>
            <CustomLink to="/risk">Risk disclosure</CustomLink>
            <button onClick={openSettings} type="button">
              Cookie settings
            </button>
          </nav>
          <CustomLink to={MAVRYK_NETWORK_URL}>
            Built on Mavryk Network
          </CustomLink>
        </div>
        <p className={styles.risk}>
          Investing in tokenized assets involves risk, including loss of
          capital. Yields are estimates and are not guaranteed. The assets and
          figures shown are examples.
        </p>
      </div>
    </footer>
  );
}
