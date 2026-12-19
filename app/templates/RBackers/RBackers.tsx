import { CustomLink } from "~/a11y/CustomLink";
import { MAVRYK_NETWORK_URL, PARTNER_URLS } from "~/consts/links";
import { RMavrykMark } from "~/lib/atoms/RMavrykMark";

export type Backer = {
  height: number;
  /** The backer's site, when the design links it. */
  href?: string;
  name: string;
  src: string;
  width: number;
};

/** Logo size in the row: 62% of the image, as in the design. */
const LOGO_SCALE = 0.62;

/** The design's six backers, in order (logos in public/images/v3). */
export const BACKERS: readonly Backer[] = [
  {
    height: 48,
    href: PARTNER_URLS.collectiveVentures,
    name: "Collective Ventures",
    src: "/images/v3/logo-collective-ventures.png",
    width: 173,
  },
  {
    height: 49,
    name: "Atlas Funds Management",
    src: "/images/v3/logo-atlas-funds-management.png",
    width: 103,
  },
  {
    height: 47,
    href: PARTNER_URLS.bigBrainHoldings,
    name: "Big Brain Holdings",
    src: "/images/v3/logo-big-brain-holdings.png",
    width: 164,
  },
  {
    height: 45,
    href: PARTNER_URLS.blockchainAlpha,
    name: "Blockchain Alpha",
    src: "/images/v3/logo-blockchain-alpha.png",
    width: 160,
  },
  {
    height: 33,
    name: "Cluster Capital",
    src: "/images/v3/logo-cluster-capital.png",
    width: 254,
  },
  {
    height: 49,
    href: PARTNER_URLS.draperGorenHolm,
    name: "Draper Goren Holm",
    src: "/images/v3/logo-draper-goren-holm.png",
    width: 278,
  },
];

/** The logo row (`.logos`): linked logos open the backer's site in a new tab. */
export function RBackerLogos({ className = "logos" }: { className?: string }) {
  return (
    <div className={className}>
      {BACKERS.map((backer) => {
        const image = (
          <img
            alt={backer.name}
            height={Math.round(backer.height * LOGO_SCALE)}
            loading="lazy"
            src={backer.src}
            width={Math.round(backer.width * LOGO_SCALE)}
          />
        );

        return backer.href ? (
          <CustomLink
            aria-label={`${backer.name} website`}
            key={backer.name}
            to={backer.href}
          >
            {image}
          </CustomLink>
        ) : (
          <span key={backer.name}>{image}</span>
        );
      })}
    </div>
  );
}

/**
 * The backers row (`section.backers`, styles in app/styles/index.css): a
 * "Built on Mavryk" lockup linking to mavryk.org, as on the Mavryk DEX, then
 * "With strategic support from" and the logos. Home.
 */
export function RBackers() {
  return (
    <section aria-label="Backers" className="backers">
      <div className="w">
        <p className="built">
          Built on
          <CustomLink aria-label="Mavryk Network" to={MAVRYK_NETWORK_URL}>
            <RMavrykMark />
          </CustomLink>
        </p>
        <p>With strategic support from</p>
        <RBackerLogos />
      </div>
    </section>
  );
}
