import { SITE_ORIGIN } from "~/lib/utils/sitePages";

export const EXTERNAL_LINK_REL = "noopener noreferrer";
export const NEW_TAB_TARGET = "_blank";

/** The marketing site itself (structured data ids and urls). */
export const EQUITEEZ_SITE_URL = SITE_ORIGIN;
export const EQUITEEZ_APP_URL = "https://app.equiteez.com/";
export const IS_EQUITEEZ_APP_LAUNCH_DISABLED = false;
export const EQUITEEZ_CONTACT_EMAIL = "info@mavryk.io";
export const EQUITEEZ_CONTACT_PATH = `mailto:${EQUITEEZ_CONTACT_EMAIL}`;
/** A mailto link to the contact inbox with the subject filled in. */
export const contactMailto = (subject: string) =>
  `${EQUITEEZ_CONTACT_PATH}?subject=${encodeURIComponent(subject)}`;
export const EQUITEEZ_DOCS_URL = "https://docs.equiteez.com/";
export const EQUITEEZ_TERMS_URL =
  "https://docs.equiteez.com/legal/terms-of-service";
export const EQUITEEZ_PRIVACY_URL =
  "https://docs.equiteez.com/legal/privacy-policy";
export const EQUITEEZ_X_URL = "https://x.com/equiteezdotcom";
export const EQUITEEZ_LINKEDIN_URL =
  "https://www.linkedin.com/company/equiteez/";
export const MAVRYK_NETWORK_URL = "https://mavryk.org";
export const EQUITEEZ_MARKETPLACE_URL = "https://app.equiteez.com/marketplace";
export const EQUITEEZ_GET_IN_TOUCH_URL =
  "https://mavrykdynamics.notion.site/15fa7b1276ae801ea092de8a6d4def0f";

export const PARTNER_URLS = {
  atlasFund: "https://www.atlas.fund/",
  bigBrainHoldings: "https://www.bigbrain.holdings/",
  blockchainAlpha: "https://blockchainalpha.com/",
  clusterCapital: "https://www.cluster.capital/",
  collectiveVentures: "https://collective.town/#StartHere",
  draperGorenHolm: "https://drapergorenholm.com/",
  multiBank: "https://www.multibankgroup.com/en-AE",
} as const;

/**
 * Where every lead form posts (app/routes/api.enquiry.ts). The server decides
 * where each lead goes; with no settings (local dev) it answers "preview".
 */
export const ENQUIRY_ENDPOINT = "/api/enquiry";

/** The team's booking page (calls with investors and asset owners). */
export const EQUITEEZ_BOOKING_URL = "https://calendly.com/mavryk-core";
