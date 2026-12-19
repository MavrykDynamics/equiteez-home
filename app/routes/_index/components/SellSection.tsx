import { memo, type CSSProperties } from "react";

const GREEN = "#1b6252";
const GOLD = "#e9b308";
const CX = 300;
const CY = 300;
/** Ring radii: Equiteez, property funds, fractional apps. */
const R = [258, 204, 150];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** Exit windows of a typical fractional app. */
const isWindow = (d: number) => (d >= 69 && d < 83) || (d >= 252 && d < 266);
/** Dealing days of a typical property fund. */
const isDeal = (d: number) => [89, 180, 272, 364].includes(d);

const DAYS = Array.from({ length: 365 }, (_, d) => {
  const a = (d / 365) * Math.PI * 2 - Math.PI / 2;
  return { cos: Math.cos(a), d, sin: Math.sin(a) };
});

/** A year as three rings of days (the design draws the same dots by script). */
function Rings() {
  return (
    <svg
      aria-label="A year as three rings of days. Equiteez is open on all 365 days, property funds on 4 dealing days, fractional apps in 2 exit windows."
      id="rings"
      role="img"
      viewBox="0 0 600 600"
    >
      {DAYS.map(({ cos, d, sin }) => (
        <g key={d}>
          <circle
            cx={(CX + R[0] * cos).toFixed(1)}
            cy={(CY + R[0] * sin).toFixed(1)}
            fill={GREEN}
            r="1.8"
          />
          <circle
            cx={(CX + R[1] * cos).toFixed(1)}
            cy={(CY + R[1] * sin).toFixed(1)}
            fill={isDeal(d) ? GOLD : "#d9dedc"}
            r={isDeal(d) ? 4.4 : 1.4}
          />
          <circle
            cx={(CX + R[2] * cos).toFixed(1)}
            cy={(CY + R[2] * sin).toFixed(1)}
            fill={isWindow(d) ? "#0a0a0a" : "#d9dedc"}
            r={isWindow(d) ? 2.6 : 1.2}
          />
        </g>
      ))}
      {MONTHS.map((month, i) => {
        const a = ((i + 0.5) / 12) * Math.PI * 2 - Math.PI / 2;
        return (
          <text
            key={month}
            textAnchor="middle"
            x={(CX + 288 * Math.cos(a)).toFixed(1)}
            y={(CY + 288 * Math.sin(a) + 4).toFixed(1)}
          >
            {month}
          </text>
        );
      })}
      <text
        style={{
          fill: "#0a0a0a",
          fontSize: 72,
          fontWeight: 500,
          letterSpacing: -3,
        }}
        textAnchor="middle"
        x={CX}
        y={CY + 8}
      >
        365
      </text>
      <text
        style={{ fontSize: 15, fontWeight: 400 }}
        textAnchor="middle"
        x={CX}
        y={CY + 40}
      >
        days you can sell
      </text>
    </svg>
  );
}

const color = (c: string) => ({ "--c": c }) as CSSProperties;

/** Sell any day (`#sell`): three rings of days compare when you can sell. */
export const SellSection = memo(function SellSection() {
  return (
    <section aria-labelledby="sell-h" className="sell" id="sell">
      <div className="w grid">
        <div>
          <h2 id="sell-h">Sell any day. No blackout dates.</h2>
          <p className="lede">
            Many property platforms let you sell only a few weeks a year, or ask
            you to hold for years. On Equiteez you can list your tokens any
            hour, and the sale goes through when a buyer matches your price.
          </p>
          <ul className="ringkey">
            <li className="me" style={color("var(--green)")}>
              <i />
              <span>
                <b>Equiteez</b>
                <small>24/7 orderbook</small>
              </span>
              <strong>
                365<span>days a year</span>
              </strong>
            </li>
            <li style={color("var(--gold)")}>
              <i />
              <span>
                <b>Property funds</b>
                <small>Dealing days</small>
              </span>
              <strong>
                4<span>days a year</span>
              </strong>
            </li>
            <li style={color("var(--ink)")}>
              <i />
              <span>
                <b>Fractional apps</b>
                <small>Exit windows</small>
              </span>
              <strong>
                2<span>windows a year</span>
              </strong>
            </li>
          </ul>
          <p className="fine" style={{ marginTop: 14 }}>
            A sale needs a buyer at your price. Shows typical industry terms,
            not one platform.
          </p>
        </div>
        <div className="rings">
          <Rings />
        </div>
      </div>
    </section>
  );
});
