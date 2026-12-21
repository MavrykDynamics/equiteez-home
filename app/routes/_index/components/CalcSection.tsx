import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

import { useImperativeSection } from "~/hooks/useImperativeSection";
import { RSwitch } from "~/lib/atoms/RSwitch";
import { Tooltip } from "~/lib/molecules/Tooltip";
import { RSlider } from "~/lib/organisms/RSlider";
import { RTabSwitcher } from "~/lib/organisms/RTabSwitcher/RTabSwitcher";
import {
  prefersReducedMotion,
  useIsomorphicLayoutEffect,
  useIsPhone,
} from "~/lib/ui/hooks/useMediaQuery";
import { useModalDialog } from "~/lib/ui/hooks/useModalDialog";
import { Arrow, CloseIcon } from "~/lib/atoms/RIcons";

import {
  CALC_ASSETS,
  CALC_ORDER,
  GROWTH_OFF_NOTE,
  IMG,
  growthLabel,
  type CalcAsset,
} from "../home.data";
import {
  initCalc,
  initChart,
  type CalcScriptState,
  type ChartState,
} from "../scripts/calc";
import {
  CALC_DEFAULTS,
  SCALES,
  money,
  parseAmount,
  shortMoney,
  simulate,
  stepAmount,
  toPosition,
  toValue,
  type CalcInput,
  type Scale,
} from "../scripts/calcMath";
import { CALC_STOPS, STOP_STEP_EVENT, initStops } from "../scripts/stops";
import { scrollPinTo } from "~/lib/utils/scroll";

/** Scroll stops of the pinned section; phones tap through the same stops. */
const STOPS = CALC_STOPS;

const YEAR_TABS = [1, 3, 5, 10].map((years) => ({
  id: String(years),
  label: `${years} year${years === 1 ? "" : "s"}`,
}));

const ASSET_TABS = CALC_ORDER.map((key) => {
  const asset = CALC_ASSETS[key];
  return {
    id: key,
    label: (
      <>
        <img
          alt=""
          height={328}
          src={`${IMG}/${asset.photo}.webp`}
          width={640}
        />
        <span>
          <b>{asset.title}</b>
          <small className="num">
            {(asset.y * 100).toFixed(1)}% est. yield
          </small>
        </span>
      </>
    ),
  };
});

const isCalcAsset = (value: string): value is CalcAsset =>
  (CALC_ORDER as string[]).includes(value);

const fmt = (v: number) => v.toLocaleString("en-US");
const toSlider = (scale: Scale, v: number) =>
  Math.round(toPosition(scale, v) * 1000);
/**
 * Shrinks a total that is wider than its column (large or typed amounts), so
 * it never runs into the chart. Re-fits when the text or its column's size
 * changes (a window resize, a hidden panel or dialog being shown).
 */
function useFitWidth(ref: RefObject<HTMLElement>, text: string) {
  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const fit = () => {
      element.style.zoom = "";
      const { clientWidth, scrollWidth } = element;
      if (clientWidth && scrollWidth > clientWidth) {
        element.style.zoom = String(clientWidth / scrollWidth);
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, text]);
}

/** What the result panels show: the estimate, or a chart reading. */
type Readout = {
  fine: string;
  lead: string;
  lg: string;
  li: string;
  lp: string;
  sub: { earned: string; growth: string | null; paid: string; scrub: boolean };
  tot: string;
};

/** The settled total for screen readers, in the section or in the dialog. */
type Announcement = { inDialog: boolean; text: string };

const subText = (sub: Readout["sub"]) =>
  sub.scrub
    ? `${sub.paid} paid in, ${sub.earned} earned, estimated.`
    : `${sub.earned} in income${sub.growth ? ` and ${sub.growth} in value growth` : ""} on ${sub.paid} paid in, estimated.`;

function SubLine({ sub }: { sub: Readout["sub"] }) {
  if (sub.scrub) {
    return (
      <>
        <b>{sub.paid}</b> paid in, <b>{sub.earned}</b> earned, estimated.
      </>
    );
  }
  return (
    <>
      <b>{sub.earned}</b> in income
      {sub.growth ? (
        <>
          {" "}
          and <b>{sub.growth}</b> in value growth
        </>
      ) : null}{" "}
      on {sub.paid} paid in, estimated.
    </>
  );
}

/** The two charts are drawn by the section script into these empty SVGs. */
const Chart = memo(function Chart({ id }: { id: string }) {
  return (
    <svg
      aria-label="Estimated total over time"
      data-chart=""
      data-imperative=""
      id={id}
      role="img"
    />
  );
});

function Ticks({
  onPick,
  scale,
  t,
}: {
  onPick: (value: number) => void;
  scale: Scale;
  t: "s" | "m";
}) {
  return (
    <div className="ticks num" data-t={t}>
      {scale.ticks.map((value) => (
        <button
          key={value}
          onClick={() => onPick(value)}
          style={{ left: `${(toPosition(scale, value) * 100).toFixed(2)}%` }}
          tabIndex={-1}
          type="button"
        >
          {shortMoney(value)}
        </button>
      ))}
    </div>
  );
}

/** An amount field of the full calculator: free typing, formatted on blur. */
function AmountField({
  id,
  onValue,
  value,
}: {
  id: string;
  onValue: (value: number) => void;
  value: number;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <div className="uin">
      <span>$</span>
      <input
        id={id}
        inputMode="numeric"
        onBlur={() => setDraft(null)}
        onChange={(event) => {
          setDraft(event.target.value);
          onValue(parseAmount(event.target.value));
        }}
        value={draft ?? fmt(value)}
      />
    </div>
  );
}

/**
 * One amount (start or monthly) as the full calculator and the sentence's
 * editors show it: a typed field, the slider and its ticks.
 */
function AmountEditor({
  inputId,
  label,
  onSet,
  onType = onSet,
  position,
  scale,
  sliderId,
  value,
}: {
  inputId: string;
  label: string;
  onSet: (value: number, fromSlider?: number) => void;
  onType?: (value: number) => void;
  position: number;
  scale: "m" | "s";
  sliderId: string;
  value: number;
}) {
  return (
    <div>
      <div className="lab">
        <label htmlFor={inputId}>{label}</label>
        <AmountField id={inputId} onValue={onType} value={value} />
      </div>
      <RSlider
        aria-label={label}
        getAriaValueText={() => money(value)}
        id={sliderId}
        max={1000}
        onArrowKey={(dir, large) =>
          onSet(stepAmount(SCALES[scale], value, dir, large))
        }
        onValueChange={(t) => onSet(toValue(SCALES[scale], t / 1000), t)}
        value={position}
      />
      <Ticks onPick={(v) => onSet(v)} scale={SCALES[scale]} t={scale} />
    </div>
  );
}

const growthOf = (a: CalcAsset) => CALC_ASSETS[a].g;

/**
 * See what your money could earn (`#home-calc`): a scroll-driven question
 * flow ("What if you started with ...?"), one gesture, one stop; "Skip" jumps
 * to the result, which has a line chart. The full calculator opens in a
 * dialog (`#kalc`). On phones it is tap-through with Back, Skip and Next.
 * Value growth is off by default and opt-in (plan 6.4).
 */
export const CalcSection = memo(function CalcSection() {
  const ref = useRef<HTMLElement>(null);
  const isPhone = useIsPhone();
  const [input, setInput] = useState<CalcInput>(CALC_DEFAULTS);
  const [startT, setStartT] = useState(() =>
    toSlider(SCALES.s, CALC_DEFAULTS.start)
  );
  const [monthlyT, setMonthlyT] = useState(() =>
    toSlider(SCALES.m, CALC_DEFAULTS.monthly)
  );
  const [scrub, setScrub] = useState<number | null>(null);
  const [phoneStep, setPhoneStep] = useState(0);
  const [countUp, setCountUp] = useState<number | null>(null);
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  /** The button the calculator grows out of. */
  const originRef = useRef<HTMLElement | null>(null);
  const closeCalc = () => {
    setCountUp(null);
    setIsCalcOpen(false);
  };
  // Grows out of the button that opened it; fades out with "closing".
  const {
    dialogProps,
    isShown: isDialogOpen,
    ref: dialogRef,
  } = useModalDialog({
    closeMs: 230,
    isOpen: isCalcOpen,
    onClose: closeCalc,
    onShow: (dialog) => {
      const b = originRef.current?.getBoundingClientRect();
      if (!b) return;
      const d = dialog.getBoundingClientRect();
      dialog.style.setProperty("--ox", `${b.left + b.width / 2 - d.left}px`);
      dialog.style.setProperty("--oy", `${b.top + b.height / 2 - d.top}px`);
    },
  });
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);

  const result = useMemo(() => simulate(input), [input]);
  const onScrub = useCallback((index: number | null) => setScrub(index), []);
  const scriptState = useMemo<CalcScriptState>(
    () => ({ phoneStop: isPhone ? STOPS[phoneStep] : null }),
    [isPhone, phoneStep]
  );
  const chartState = useMemo<ChartState>(
    () => ({ intro: false, onScrub, result, years: input.years }),
    [input.years, onScrub, result]
  );
  const dialogChartState = useMemo<ChartState>(
    () => ({ intro: isDialogOpen, onScrub, result, years: input.years }),
    [input.years, isDialogOpen, onScrub, result]
  );
  useImperativeSection(ref, initCalc, scriptState);
  useImperativeSection(ref, initChart, chartState);
  useImperativeSection(dialogRef, initChart, dialogChartState);
  useImperativeSection(ref, initStops);

  const update = (patch: Partial<CalcInput>) => {
    setCountUp(null);
    setInput((prev) => ({ ...prev, ...patch }));
  };
  const setStart = (value: number, fromSlider?: number) => {
    setStartT(fromSlider ?? toSlider(SCALES.s, value));
    update({ start: value });
  };
  const setMonthly = (value: number, fromSlider?: number) => {
    setMonthlyT(fromSlider ?? toSlider(SCALES.m, value));
    update({ monthly: value });
  };
  const setAsset = (id: string) => isCalcAsset(id) && update({ a: id });
  const setYears = (id: string) => update({ years: Number(id) });

  /* the readout */
  const asset = CALC_ASSETS[input.a];
  const yieldText = `${(asset.y * 100).toFixed(1)}%`;
  const yearsText = `${input.years} year${input.years === 1 ? "" : "s"}`;
  const canGrow = growthOf(input.a) > 0;
  const note = canGrow && !input.growth ? GROWTH_OFF_NOTE : asset.note;
  const hasGrowth = result.gr > 1;
  const point = scrub != null ? result.pts[scrub] : undefined;
  const base: Readout = {
    fine: `Example asset, not a real offering. ${yieldText} est. yield before platform fees, not guaranteed. ${note} ${input.reinvest ? "Assumes you reinvest your income." : "Income is kept as cash, not reinvested."}`,
    lead: `In ${yearsText} you could have`,
    lg: `+${money(result.gr)}`,
    li: `+${money(result.inc)}`,
    lp: money(result.paid),
    sub: {
      earned: `+${money(result.inc)}`,
      growth: hasGrowth ? `+${money(result.gr)}` : null,
      paid: money(result.paid),
      scrub: false,
    },
    tot: money(result.total),
  };

  /* screen readers hear the new total once, when a change settles (a slider drag fires many) */
  const announcedResult = useRef(result);
  useEffect(() => {
    if (result === announcedResult.current) return;
    const timer = window.setTimeout(() => {
      announcedResult.current = result;
      setAnnouncement({
        inDialog: !!dialogRef.current?.open,
        text: `${base.lead} ${money(result.total)}`,
      });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [base.lead, dialogRef, result]);

  let shown = base;
  if (point && scrub != null) {
    const value = point.paid + point.inc + point.gr;
    const years = scrub / 12;
    const when =
      scrub === 0
        ? "Today"
        : years % 1 === 0
          ? `After ${years} year${years === 1 ? "" : "s"}`
          : `After ${Math.floor(years) ? `${Math.floor(years)} yr ` : ""}${scrub % 12} mo`;
    shown = {
      ...base,
      lead: when,
      sub: {
        earned: `+${money(value - point.paid)}`,
        growth: null,
        paid: money(point.paid),
        scrub: true,
      },
      tot: money(value),
    };
  }
  const dialogTot = countUp != null ? money(countUp) : shown.tot;
  const totRef = useRef<HTMLParagraphElement>(null);
  const dialogTotRef = useRef<HTMLParagraphElement>(null);
  useFitWidth(totRef, shown.tot);
  useFitWidth(dialogTotRef, dialogTot);
  const barStyle = (grow: number, hidden = false): CSSProperties => ({
    display: hidden ? "none" : undefined,
    flexGrow: grow,
  });

  /* the full calculator */
  useEffect(() => {
    if (countUp == null) return;
    const end = result.total;
    const t0 = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0 - 200) / 750);
      if (k >= 1) {
        setCountUp(null);
        return;
      }
      setCountUp(end * (1 - Math.pow(1 - Math.max(0, k), 3)));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // Runs once per opening; a change of inputs stops the count (update()).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countUp == null]);

  const openCalc = (button: HTMLElement) => {
    if (isDialogOpen) return;
    originRef.current = button;
    setIsCalcOpen(true);
    setScrub(null);
    if (!prefersReducedMotion()) setCountUp(0);
  };
  /* the sentence: each answer, once given, opens just its own control */
  const typeStart = (v: number) => setStart(Math.min(v, SCALES.s.max * 100));
  const typeMonthly = (v: number) =>
    setMonthly(Math.min(v, SCALES.m.max * 100));
  const growthSwitch = (id: string) =>
    canGrow ? (
      <RSwitch
        checked={input.growth}
        id={id}
        labelClassName="sw"
        onCheckedChange={(growth) => update({ growth })}
      >
        <span>{growthLabel(growthOf(input.a))}</span>
      </RSwitch>
    ) : null;
  const edit = (content: ReactNode, label: string) => (
    <Tooltip
      content={<span className="ked">{content}</span>}
      contentClassName="kedit"
      triggerClassName="v num"
    >
      {label}
    </Tooltip>
  );

  const lastStep = STOPS.length - 1;
  /* Phones tap through the questions. Wider screens scroll through them, and
     Back and Next move one stop with the same glide as a wheel gesture, so
     moving on does not rely on knowing to scroll. */
  const step = (dir: 1 | -1) => {
    if (isPhone) {
      setPhoneStep((s) => Math.max(0, Math.min(lastStep, s + dir)));
      return;
    }
    window.dispatchEvent(new CustomEvent(STOP_STEP_EVENT, { detail: dir }));
  };

  return (
    <>
      <section
        aria-label="See what your money could earn"
        className="kc"
        id="home-calc"
        ref={ref}
      >
        {STOPS.map((stop) => (
          <i
            className="stop"
            key={stop}
            style={{ "--at": stop } as CSSProperties}
          />
        ))}
        <div className="pin">
          <div className="w">
            <div className="bar">
              <span className="keyebrow">See what your money could earn</span>
              <span aria-hidden="true" className="prog" id="prog">
                {STOPS.map((stop) => (
                  <i key={stop} />
                ))}
              </span>
            </div>
            <div className="said" id="said">
              <span className="ph">
                Start with{" "}
                {edit(
                  <AmountEditor
                    inputId="iStart3"
                    label="Start with"
                    onSet={setStart}
                    onType={typeStart}
                    position={startT}
                    scale="s"
                    sliderId="sStart3"
                    value={input.start}
                  />,
                  money(input.start)
                )}
                ,
              </span>{" "}
              <span className="ph">
                add{" "}
                {edit(
                  <AmountEditor
                    inputId="iMonthly3"
                    label="Add each month"
                    onSet={setMonthly}
                    onType={typeMonthly}
                    position={monthlyT}
                    scale="m"
                    sliderId="sMonthly3"
                    value={input.monthly}
                  />,
                  money(input.monthly)
                )}{" "}
                a month
              </span>{" "}
              <span className="ph whitespace-nowrap">
                for{" "}
                {edit(
                  <>
                    <span className="lab">Invest for</span>
                    <span className="kseg">
                      <RTabSwitcher
                        activeTabId={String(input.years)}
                        ariaLabel="Invest for"
                        id="cYears3"
                        onChange={setYears}
                        tabs={YEAR_TABS}
                      />
                    </span>
                  </>,
                  yearsText
                )}
              </span>{" "}
              <span className="ph">
                <span className="whitespace-nowrap">
                  in{" "}
                  {edit(
                    <>
                      <span className="lab">Asset</span>
                      <span className="tiles">
                        <RTabSwitcher
                          activeTabId={input.a}
                          ariaLabel="Asset type"
                          id="cAsset3"
                          onChange={setAsset}
                          tabs={ASSET_TABS}
                        />
                      </span>
                      {growthSwitch("cGrow3")}
                    </>,
                    asset.n
                  )}
                  ,
                </span>{" "}
                {/* kept whole, so "income." never sits alone on the last line */}
                <span className="whitespace-nowrap">
                  {edit(
                    <RSwitch
                      checked={input.reinvest}
                      id="cRe3"
                      labelClassName="sw"
                      onCheckedChange={(reinvest) => update({ reinvest })}
                    >
                      <span>
                        Reinvest my income
                        <small>Buy more tokens each time income arrives</small>
                      </span>
                    </RSwitch>,
                    input.reinvest ? "reinvesting" : "keeping"
                  )}{" "}
                  the income.
                </span>
              </span>
            </div>
            <div className="qs">
              <div className="q on" data-q="0">
                <h3>
                  What if you started with{" "}
                  <b className="num">{money(input.start)}</b>?
                </h3>
                <div className="ctl">
                  <RSlider
                    aria-label="Starting amount"
                    getAriaValueText={() => money(input.start)}
                    id="sStart"
                    max={1000}
                    onArrowKey={(dir, large) =>
                      setStart(stepAmount(SCALES.s, input.start, dir, large))
                    }
                    onValueChange={(t) =>
                      setStart(toValue(SCALES.s, t / 1000), t)
                    }
                    value={startT}
                  />
                  <Ticks onPick={(v) => setStart(v)} scale={SCALES.s} t="s" />
                </div>
              </div>
              <div className="q" data-q="1">
                <h3>
                  And added <b className="num">{money(input.monthly)}</b> every
                  month.
                </h3>
                <div className="ctl">
                  <RSlider
                    aria-label="Monthly amount"
                    getAriaValueText={() => money(input.monthly)}
                    id="sMonthly"
                    max={1000}
                    onArrowKey={(dir, large) =>
                      setMonthly(
                        stepAmount(SCALES.m, input.monthly, dir, large)
                      )
                    }
                    onValueChange={(t) =>
                      setMonthly(toValue(SCALES.m, t / 1000), t)
                    }
                    value={monthlyT}
                  />
                  <Ticks onPick={(v) => setMonthly(v)} scale={SCALES.m} t="m" />
                </div>
              </div>
              <div className="q" data-q="2">
                <h3>
                  For <b>{yearsText}</b>.
                </h3>
                <div className="ctl kseg">
                  <RTabSwitcher
                    activeTabId={String(input.years)}
                    ariaLabel="Invest for"
                    id="cYears"
                    onChange={setYears}
                    tabs={YEAR_TABS}
                  />
                </div>
              </div>
              <div className="q" data-q="3">
                <h3>
                  In <b>{asset.n}</b>, paying an estimated{" "}
                  <b className="num">{yieldText}</b> a year.
                </h3>
                <div className="ctl tilesw">
                  <div className="tiles">
                    <RTabSwitcher
                      activeTabId={input.a}
                      ariaLabel="Asset type"
                      id="cAsset"
                      onChange={setAsset}
                      tabs={ASSET_TABS}
                    />
                  </div>
                  <div className="sws">
                    <RSwitch
                      checked={input.reinvest}
                      id="cRe"
                      labelClassName="sw"
                      onCheckedChange={(reinvest) => update({ reinvest })}
                    >
                      Reinvest the income
                    </RSwitch>
                    {canGrow ? (
                      <div>
                        <RSwitch
                          checked={input.growth}
                          id="cGrow"
                          labelClassName="sw"
                          onCheckedChange={(growth) => update({ growth })}
                        >
                          {growthLabel(growthOf(input.a))}
                        </RSwitch>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
              <div className="res">
                <div>
                  <p className="kk">{shown.lead}</p>
                  <p className="tot num" id="rTot" ref={totRef}>
                    {shown.tot}
                  </p>
                  <p className="kmo num">
                    <SubLine sub={shown.sub} />
                  </p>
                  <div aria-hidden="true" className="split">
                    <i className="kp" style={barStyle(result.paid || 0.001)} />
                    <i className="ki" style={barStyle(result.inc)} />
                    <i className="kg" style={barStyle(result.gr, !hasGrowth)} />
                  </div>
                  <ul className="leg num">
                    <li>
                      <span style={{ "--c": "var(--green)" } as CSSProperties}>
                        Paid in
                      </span>
                      <b>{shown.lp}</b>
                    </li>
                    <li>
                      <span style={{ "--c": "var(--gold)" } as CSSProperties}>
                        Income
                      </span>
                      <b>{shown.li}</b>
                    </li>
                    {hasGrowth ? (
                      <li>
                        <span
                          style={{ "--c": "var(--green-t)" } as CSSProperties}
                        >
                          Value growth, assumed
                        </span>
                        <b>{shown.lg}</b>
                      </li>
                    ) : null}
                  </ul>
                  <div className="kacts">
                    <button
                      className="pill"
                      onClick={(event) => openCalc(event.currentTarget)}
                      type="button"
                    >
                      Open the calculator
                    </button>
                    <a
                      className="pill out"
                      data-popup="early"
                      href="#early-access"
                    >
                      Get early access
                    </a>
                  </div>
                  <p className="kbig">
                    <a href="#home-investors">
                      Investing $100,000 or more? Talk to our team
                      <Arrow />
                    </a>
                  </p>
                </div>
                <div className="chartw">
                  <Chart id="ch" />
                  <p className="fine kfine">{shown.fine}</p>
                </div>
              </div>
            </div>
            <button className="kskip" id="skip" type="button">
              Skip to the result
            </button>
            <div className="knav" id="knav">
              <button
                className="pill out"
                disabled={isPhone && phoneStep === 0}
                id="kBack"
                onClick={() => step(-1)}
                type="button"
              >
                Back
              </button>
              <button
                hidden={phoneStep >= 3}
                id="kSkip"
                onClick={() =>
                  isPhone
                    ? setPhoneStep(lastStep)
                    : ref.current && scrollPinTo(ref.current, 1)
                }
                type="button"
              >
                Skip to the result
              </button>
              <button
                className="pill"
                id="kNext"
                onClick={() => step(1)}
                type="button"
              >
                {phoneStep === 3 ? "See the result" : "Next"}
              </button>
            </div>
          </div>
        </div>
        <p className="sr" role="status">
          {announcement && !announcement.inDialog ? announcement.text : null}
        </p>
      </section>
      {/* Escape, a backdrop click and the X button close it (useModalDialog). */}
      <dialog
        aria-labelledby="calc-h"
        className={isDialogOpen && !isCalcOpen ? "kalc closing" : "kalc"}
        id="kalc"
        {...dialogProps}
        onClose={() => setScrub(null)}
      >
        <div className="kin">
          <h2 id="calc-h">Calculator</h2>
          <div>
            <div className="lab">Asset</div>
            <div className="tiles">
              <RTabSwitcher
                activeTabId={input.a}
                ariaLabel="Asset type"
                id="cAsset2"
                onChange={setAsset}
                tabs={ASSET_TABS}
              />
            </div>
          </div>
          <AmountEditor
            inputId="iStart"
            label="Start with"
            onSet={setStart}
            onType={typeStart}
            position={startT}
            scale="s"
            sliderId="sStart2"
            value={input.start}
          />
          <AmountEditor
            inputId="iMonthly"
            label="Add each month"
            onSet={setMonthly}
            onType={typeMonthly}
            position={monthlyT}
            scale="m"
            sliderId="sMonthly2"
            value={input.monthly}
          />
          <div>
            <div className="lab">Invest for</div>
            <div className="kseg">
              <RTabSwitcher
                activeTabId={String(input.years)}
                ariaLabel="Invest for"
                id="cYears2"
                onChange={setYears}
                tabs={YEAR_TABS}
              />
            </div>
          </div>
          <RSwitch
            checked={input.reinvest}
            id="cRe2"
            labelClassName="sw"
            onCheckedChange={(reinvest) => update({ reinvest })}
          >
            <span>
              Reinvest my income
              <small>Buy more tokens each time income arrives</small>
            </span>
          </RSwitch>
          {canGrow ? <div>{growthSwitch("cGrow2")}</div> : null}
        </div>
        <div className="kout">
          <button
            aria-label="Close"
            className="kx"
            id="calcX"
            onClick={closeCalc}
            type="button"
          >
            <CloseIcon />
          </button>
          <div className="rcard">
            <p className="kk">{shown.lead}</p>
            <p className="tot num" ref={dialogTotRef}>
              {dialogTot}
            </p>
            <p className="ksub num">{subText(shown.sub)}</p>
          </div>
          <div aria-hidden="true" className="split">
            <i className="kp" style={barStyle(result.paid || 0.001)} />
            <i className="ki" style={barStyle(result.inc)} />
            <i className="kg" style={barStyle(result.gr, !hasGrowth)} />
          </div>
          <ul className="leg num">
            <li>
              <span style={{ "--c": "var(--green)" } as CSSProperties}>
                Paid in
              </span>
              <b>{shown.lp}</b>
            </li>
            <li>
              <span style={{ "--c": "var(--gold)" } as CSSProperties}>
                Income
              </span>
              <b>{shown.li}</b>
            </li>
            {hasGrowth ? (
              <li>
                <span style={{ "--c": "var(--green-t)" } as CSSProperties}>
                  Value growth, assumed
                </span>
                <b>{shown.lg}</b>
              </li>
            ) : null}
          </ul>
          <div className="chartw">
            <Chart id="ch2" />
          </div>
          <div className="kfoot">
            <p className="fine kfine">{shown.fine}</p>
            <a className="pill" data-popup="early" href="#early-access">
              Get early access
            </a>
          </div>
        </div>
        <p className="sr" role="status">
          {announcement?.inDialog ? announcement.text : null}
        </p>
      </dialog>
    </>
  );
});
