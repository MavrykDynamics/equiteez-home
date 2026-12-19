import { RTerm } from "~/lib/molecules/RTerm";
import { RPageHero } from "~/templates/RPageHero";

/** The stats strip: the CEO's four facts. The last one counts the audited
 * contracts (Security's audit table) instead of quoting a 95/100 score,
 * which reads as 5% short of safe. */
const FACTS = [
  { label: "Minimum to invest", value: "None" },
  { label: "Secondary orderbook", value: "24/7" },
  { label: "Asset classes", value: "20+" },
  { label: "Core contracts audited by CertiK and Hashlock", value: "5" },
] as const;

/** Dark page hero, then the stats strip on the same dark ground. */
export function AboutHero() {
  return (
    <>
      <RPageHero
        heading="Real assets, open to everyone"
        sub={
          <>
            Equiteez is a tokenization platform for yield-bearing real-world
            assets. Verified investors buy new offerings on the{" "}
            <RTerm term="Launchpad" />, and anyone can trade them on the 24/7
            secondary market.
          </>
        }
        tag="About"
      />
      <section aria-label="Equiteez in numbers" className="afacts">
        <div className="w">
          <dl>
            {FACTS.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd className="num">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
