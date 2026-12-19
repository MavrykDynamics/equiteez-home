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
  /** "router" adds a link back to the home page. */
  type?: InternalErrorType;
  /** Decorative illustration above the heading; `null` for none. */
  image?: string | null;
};

/**
 * A plain message page on the site shell (header, side menu, footer): the
 * error page, and the maintenance page (MaintancePageTemp).
 */
export const ErrorPageTemp = ({
  headerText = errorHeaderDefaultText,
  descText = errorDescDefaultText,
  type = ERROR_TYPE_FATAL,
  image = Error404Img,
}: ErrorPageProps) => (
  <PageLayout headerSolid mainClassName={styles.main}>
    <section aria-labelledby="status-h" className={`w ${styles.section}`}>
      {image ? <img alt="" className={styles.image} src={image} /> : null}
      <h1 className={styles.heading} id="status-h">
        {headerText || "Unknown error"}
      </h1>
      <p className={`lede ${styles.text}`}>{descText}</p>
      {type === ERROR_TYPE_ROUTER ? (
        <CustomLink className="pill" to="/">
          Go to main page
        </CustomLink>
      ) : null}
    </section>
  </PageLayout>
);
