import { memo, useEffect, useMemo, useRef, useState } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { EQUITEEZ_APP_URL } from "~/consts/links";
import { useImperativeSection } from "~/hooks/useImperativeSection";
import { RTabSwitcher } from "~/lib/organisms/RTabSwitcher/RTabSwitcher";
import { isBackdropClick, markBackdropPress } from "~/lib/utils/dialogBackdrop";

import {
  ASSETS,
  CLASS_ORDER,
  CLASSES,
  IMG,
  MAP,
  RAIL_ASSETS,
  assetCount,
  type Asset,
  type AssetClass,
} from "../home.data";
import { initMarket, type MarketState } from "../scripts/market";
import { Arrow } from "./Arrow";

const GREEN = "#1b6252";
const GOLD = "#e9b308";
const tint = (c: AssetClass) => (c === "co" ? GOLD : GREEN);

const VIEW_TABS = [
  { id: "cards", label: "Cards" },
  { id: "map", label: "Map" },
] as const;
const CLASS_TABS = CLASS_ORDER.map((c) => ({ id: c, label: CLASSES[c].name }));

const isClass = (value: string): value is AssetClass =>
  (CLASS_ORDER as string[]).includes(value);

/* ---------- map ---------- */

/** Map units per grid cell. */
const CELL = 4;
const MAP_W = MAP.cols * CELL;
const MAP_H = MAP.rows * CELL;

/** The land as one path of round dots. */
const LAND = MAP.runs
  .map((runs, row) =>
    runs
      .map(([start, length]) => {
        let d = "";
        for (let i = start; i < start + length; i += 1) {
          d += `M${i * CELL + CELL / 2} ${row * CELL + CELL / 2}h0`;
        }
        return d;
      })
      .join("")
  )
  .join("");

type Pin = Asset & { x: number; y: number };

const PINS: readonly Pin[] = ASSETS.filter(
  (asset) => asset.lat != null && asset.lon != null
).map((asset) => ({
  ...asset,
  x: (((asset.lon ?? 0) - MAP.lon0) / MAP.step) * CELL,
  y: ((MAP.lat0 - (asset.lat ?? 0)) / MAP.step) * CELL,
}));

const NOWHERE = ASSETS.filter((asset) => asset.lat == null)
  .map((asset) => asset.n)
  .join(", ");

const classLine = (asset: Asset) => asset.sub ?? CLASSES[asset.c].name;

/**
 * Where the example assets are held. The selected class's pins are larger
 * and labelled. Hovering or focusing a pin shows its card; clicking it opens
 * "Notify me" for that asset (plan 5.7). Phones get a tappable list below.
 */
function AssetMap({ cls }: { cls: AssetClass }) {
  const [hover, setHover] = useState<Pin | null>(null);

  return (
    <div className="mapwrap">
      <div className="mapbox">
        <svg
          aria-label="Where the example assets are held"
          id="map"
          role="group"
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        >
          <path
            d={LAND}
            stroke="#bfc6c3"
            strokeLinecap="round"
            strokeWidth="2.4"
          />
          {PINS.map((pin) => {
            const on = pin.c === cls;
            const color = tint(pin.c);
            return (
              <a
                aria-label={`${pin.n}, ${classLine(pin)}. Notify me when it opens`}
                className="pin"
                data-asset={pin.n}
                data-popup="notify"
                href="#early-access"
                key={pin.n}
                onBlur={() => setHover(null)}
                onFocus={() => setHover(pin)}
                onMouseEnter={() => setHover(pin)}
                onMouseLeave={() => setHover(null)}
              >
                <g opacity={on || hover === pin ? 1 : 0.4}>
                  <circle cx={pin.x} cy={pin.y} fill="transparent" r="12" />
                  <circle cx={pin.x} cy={pin.y} fill={color} r={on ? 5.5 : 4} />
                  {on ? (
                    <>
                      <circle
                        cx={pin.x}
                        cy={pin.y}
                        fill="none"
                        opacity=".5"
                        r="10"
                        stroke={color}
                        strokeWidth="1.2"
                      />
                      <text
                        textAnchor={pin.anchor ?? "start"}
                        x={pin.x + (pin.lx ?? 12)}
                        y={pin.y + (pin.ly ?? 4)}
                      >
                        {pin.n}
                      </text>
                    </>
                  ) : (
                    <title>{pin.n}</title>
                  )}
                </g>
              </a>
            );
          })}
        </svg>
        {hover ? (
          <div
            aria-hidden="true"
            className="pincard"
            style={{
              left: `${(hover.x / MAP_W) * 100}%`,
              top: `${(hover.y / MAP_H) * 100}%`,
            }}
          >
            <img
              alt=""
              height={328}
              src={`${IMG}/${hover.photo}.webp`}
              width={640}
            />
            <b>{hover.n}</b>
            <span>{classLine(hover)}</span>
            <span className="pcy">
              {hover.big} <small>{hover.bs}</small>
            </span>
            <span className="pcs">Coming soon. Click to get notified.</span>
          </div>
        ) : null}
      </div>
      <ul aria-label="Assets on the map" className="pinlist">
        {PINS.map((pin) => (
          <li key={pin.n}>
            <a data-asset={pin.n} data-popup="notify" href="#early-access">
              <i style={{ background: tint(pin.c) }} />
              {pin.n}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- class explainer ---------- */

function Explainer({ cls }: { cls: AssetClass }) {
  const info = CLASSES[cls];
  const count = assetCount(cls);

  return (
    <>
      <span className="k">Asset class</span>
      <h3>{info.name}</h3>
      <dl>
        <div>
          <dt>What you own</dt>
          <dd>{info.own}</dd>
        </div>
        <div>
          <dt>How you earn</dt>
          <dd>{info.earn}</dd>
        </div>
      </dl>
      <span className="count">
        {count} asset{count > 1 ? "s" : ""} coming soon
      </span>
    </>
  );
}

/** Phones: tapping the explainer opens it as a bottom sheet (`#msheet`). */
function ClassSheet({
  cls,
  isOpen,
  onClose,
}: {
  cls: AssetClass;
  isOpen: boolean;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [isIn, setIsIn] = useState(false);

  useEffect(() => {
    const sheet = ref.current;
    if (!sheet) return;
    if (isOpen) {
      if (!sheet.open) sheet.showModal();
      const frame = requestAnimationFrame(() => setIsIn(true));
      return () => cancelAnimationFrame(frame);
    }
    setIsIn(false);
    const timer = window.setTimeout(() => sheet.open && sheet.close(), 350);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  return (
    // Clicks on the backdrop land on the dialog itself; Escape closes it too.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      aria-label="About this asset class"
      className={isIn ? "msheet in" : "msheet"}
      id="msheet"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (isBackdropClick(event)) onClose();
      }}
      onPointerDown={markBackdropPress}
      ref={ref}
    >
      <button aria-label="Close" className="sx" onClick={onClose} type="button">
        ×
      </button>
      <div id="msheetB">{isOpen ? <Explainer cls={cls} /> : null}</div>
    </dialog>
  );
}

/* ---------- cards ---------- */

const AssetCards = memo(function AssetCards() {
  return (
    <>
      {RAIL_ASSETS.map((asset) => (
        <a
          className="card"
          data-asset={asset.n}
          data-c={asset.c}
          data-popup="notify"
          href="#early-access"
          key={asset.n}
        >
          <div className="art">
            <span className="tag">{asset.tag}</span>
            <img
              alt=""
              decoding="async"
              height={328}
              loading="lazy"
              src={`${IMG}/${asset.photo}.webp`}
              width={640}
            />
          </div>
          <div className="body">
            <h3>{asset.n}</h3>
            <span className="yld">
              {asset.big}
              <small>{asset.bs}</small>
            </span>
            <span className="cls">{classLine(asset)}</span>
            <span className="note">
              {asset.note}
              {asset.noteFig ? <b>{asset.noteFig}</b> : null}
              {asset.noteTail}
            </span>
          </div>
        </a>
      ))}
    </>
  );
});

/**
 * Real assets (`#assets`): asset class tabs, the class explainer, one
 * carousel of example asset cards across every class (or the map), and
 * "Notify me". Cards and pins open the notify popup naming the asset; none
 * links to the app (plan 6.3).
 */
export const AssetsSection = memo(function AssetsSection() {
  const ref = useRef<HTMLElement>(null);
  const [cls, setCls] = useState<AssetClass>("re");
  const [jump, setJump] = useState(0);
  const [view, setView] = useState<"cards" | "map">("cards");
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const state = useMemo<MarketState>(
    () => ({ cls, jump, onFollow: setCls }),
    [cls, jump]
  );
  useImperativeSection(ref, initMarket, state);

  const pickClass = (id: string) => {
    if (!isClass(id)) return;
    setCls(id);
    setJump((count) => count + 1);
  };

  return (
    <section aria-labelledby="mk-h" className="market" id="assets" ref={ref}>
      <div className="w">
        <div className="mhead">
          <div>
            <span className="tag">Marketplace coming soon</span>
            <h2 id="mk-h">Real assets</h2>
            <p className="lede">
              Property, credit, gold and more. Buy any amount, one share at a
              time.
            </p>
          </div>
          <div className="ctrl">
            <div className="seg dark">
              <RTabSwitcher
                activeTabId={view}
                ariaLabel="Choose view"
                id="view"
                onChange={(id) => setView(id === "map" ? "map" : "cards")}
                tabs={VIEW_TABS}
              />
            </div>
            <CustomLink className="pill out" to={EQUITEEZ_APP_URL}>
              Preview all assets <Arrow className="arr" />
            </CustomLink>
          </div>
        </div>
        <div className="classes">
          <RTabSwitcher
            activeTabId={cls}
            ariaLabel="Asset class"
            id="cls"
            onChange={pickClass}
            tabs={CLASS_TABS}
          />
        </div>
        <div className="mbody">
          <aside className="explain" id="explain">
            <Explainer cls={cls} />
            <button
              aria-label={`About ${CLASSES[cls].name.toLowerCase()}`}
              className="xopen"
              onClick={() => setIsSheetOpen(true)}
              type="button"
            />
          </aside>
          <div hidden={view === "map"} id="cardsView">
            {/* The carousel scrolls with the arrow keys, as in the design. */}
            <div
              aria-label="Example assets"
              className="rail"
              id="rail"
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
            >
              <AssetCards />
            </div>
            <div className="railnav">
              <button aria-label="Previous assets" id="prev" type="button">
                <Arrow />
              </button>
              <button aria-label="Next assets" id="next" type="button">
                <Arrow />
              </button>
            </div>
          </div>
          <div hidden={view !== "map"} id="mapView">
            <AssetMap cls={cls} />
            <p className="nowhere" id="nowhere">
              Not tied to one place: {NOWHERE}.
            </p>
          </div>
        </div>
        <div className="mfoot">
          <b>Be first in when these assets open.</b>
          <a className="pill" data-popup="notify" href="#early-access">
            Notify me
          </a>
        </div>
        <p className="fine" style={{ marginTop: 14, textAlign: "center" }}>
          Examples from our deal pipeline. Names, terms and timing are not final
          until each offering opens.
        </p>
      </div>
      <ClassSheet
        cls={cls}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
      />
    </section>
  );
});
