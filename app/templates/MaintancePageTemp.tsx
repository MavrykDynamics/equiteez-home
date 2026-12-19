import { ErrorPageTemp } from "~/templates/ErrorPageTemp/ErrorPageTemp";

export const MaintancePageTemp = () => (
  <ErrorPageTemp
    // Every route shows this page in maintenance mode: no link home.
    homeLink={false}
    descText={
      <>
        The Equiteez app will be back up shortly, we apologize for any
        inconveniences caused. <br /> See you soon!
      </>
    }
    headerText={
      <>
        The site is currently down <br />
        for maintenance
      </>
    }
    image={null}
  />
);
