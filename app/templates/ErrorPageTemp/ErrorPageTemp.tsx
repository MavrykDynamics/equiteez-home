import type { ReactNode } from "react";

import Error404Img from "app/assets/error/404.png";
import { CustomLink } from "~/a11y/CustomLink";
import { ERROR_TYPE_FATAL, ERROR_TYPE_ROUTER } from "~/errors/error.const";
import { InternalErrorType } from "~/errors/error.type";
import PageLayout from "~/layouts/PageLayout/Pagelayout";
import {
  errorDescDefaultText,
  errorHeaderDefaultText,
} from "~/providers/ToasterProvider/toaster.provider.const";

import styles from "./ErrorPageTemp.module.css";

type ErrorPageProps = {
  headerText?: ReactNode;
  descText?: ReactNode;
  /** "router" (a missing page) shows the "404" picture by default. */
  type?: InternalErrorType;
  /** Decorative illustration above the heading; `null` for none. Defaults to
   * the "404" skyline for a page that is not there, none otherwise. */
  image?: string | null;
  /** The "Go to the home page" button; off where home leads back here. */
  homeLink?: boolean;
};

/**
 * A plain message page on the site shell (header, side menu, footer): the
 * error page, and the maintenance page (MaintancePageTemp).
 */
export const ErrorPageTemp = ({
  headerText = errorHeaderDefaultText,
  descText = errorDescDefaultText,
  type = ERROR_TYPE_FATAL,
  image = type === ERROR_TYPE_ROUTER ? Error404Img : null,
  homeLink = true,
}: ErrorPageProps) => (
  <PageLayout headerSolid mainClassName={styles.main}>
    <section aria-labelledby="status-h" className={`w ${styles.section}`}>
      {image ? <img alt="" className={styles.image} src={image} /> : null}
      <h1 className={styles.heading} id="status-h">
        {headerText || "Unknown error"}
      </h1>
      <p className={`lede ${styles.text}`}>{descText}</p>
      {homeLink ? (
        <CustomLink className="pill" to="/">
          Go to the home page
        </CustomLink>
      ) : null}
    </section>
  </PageLayout>
);
