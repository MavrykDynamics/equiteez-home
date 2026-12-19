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

import styles from "./RFooter.module.css";

export type RFooterLink = {
  href: string;
  label: string;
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
      { href: EQUITEEZ_APP_URL, label: "Stake MVRK" },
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
      { href: EQUITEEZ_CONTACT_PATH, label: "Contact" },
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
 * "Cookie settings" is a button with no handler yet (no consent tool chosen).
 */
export function RFooter({ groups = defaultFooterGroups }: RFooterProps) {
  return (
    <footer className={styles.footer}>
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
                    <CustomLink to={link.href}>{link.label}</CustomLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={styles.base}>
          <span>&copy; 2026 Equiteez. All rights reserved.</span>
          <nav aria-label="Legal">
            <a href={EQUITEEZ_TERMS_URL}>Terms &amp; conditions</a>
            <a href={EQUITEEZ_PRIVACY_URL}>Privacy policy</a>
            <CustomLink to="/risk">Risk disclosure</CustomLink>
            <button type="button">Cookie settings</button>
          </nav>
          <a href={MAVRYK_NETWORK_URL}>Built on Mavryk Network</a>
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
