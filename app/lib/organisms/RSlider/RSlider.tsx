import {
  useId,
  useRef,
  type CSSProperties,
  type ChangeEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

export type RSliderProps = {
  /** Accessible name of the thumb (e.g. "Users you bring"). */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
  disabled?: boolean;
  /** Text read out for a value, e.g. "$4,000". Defaults to the number. */
  getAriaValueText?: (value: number) => string;
  id?: string;
  /**
   * Arrow and Page keys: when given, a press calls this with the direction
   * (and `large` for Page Up / Page Down) instead of moving by `step`, e.g.
   * to jump to the next rounded amount on a curved scale. The owner sets the
   * new `value`.
   */
  onArrowKey?: (direction: 1 | -1, large: boolean) => void;
  /** Page Up / Page Down step. Defaults to 10 steps. */
  largeStep?: number;
  max?: number;
  min?: number;
  /** Called on every user change (drag, click, keys). */
  onValueChange: (value: number) => void;
  /** Called once when the user lets go (pointer up, or after a key press). */
  onValueCommit?: (value: number) => void;
  step?: number;
  value: number;
};

type SlotStyle = CSSProperties & Record<`--${string}`, string>;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// Round to the step grid and drop float noise (0.1 + 0.2).
const snap = (value: number, min: number, step: number) =>
  Number((Math.round((value - min) / step) * step + min).toFixed(10));

/**
 * Controlled single-thumb slider with the design's `data-slot` markup
 * (slider > slider-control > slider-track > indicator + thumb), positioned
 * inline exactly as in the design, so the server render already shows the
 * right fill (no layout shift). The thumb holds a visually hidden
 * `<input type="range">` for focus and screen readers. Keyboard: arrows +/-
 * one step, Page Up/Down +/- `largeStep`, Home/End min/max.
 */
export function RSlider({
  className,
  disabled = false,
  getAriaValueText,
  id,
  largeStep,
  max = 100,
  min = 0,
  onArrowKey,
  onValueChange,
  onValueCommit,
  step = 1,
  value,
  ...aria
}: RSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const generatedId = useId();
  const rootId = id ?? generatedId;
  const shown = clamp(value, min, max);
  const percent = max > min ? ((shown - min) / (max - min)) * 100 : 0;
  const pageStep = largeStep ?? step * 10;

  const change = (next: number) => {
    const snapped = clamp(snap(next, min, step), min, max);
    if (snapped === shown) return snapped;
    onValueChange(snapped);
    return snapped;
  };

  const valueAt = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return shown;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    return min + ratio * (max - min);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    inputRef.current?.focus({ preventScroll: true });
    change(valueAt(event.clientX));
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    change(valueAt(event.clientX));
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    onValueCommit?.(clamp(snap(valueAt(event.clientX), min, step), min, max));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const large = event.key === "PageUp" || event.key === "PageDown";
    const arrow =
      event.key === "ArrowUp" ||
      event.key === "ArrowRight" ||
      event.key === "PageUp"
        ? 1
        : event.key === "ArrowDown" ||
            event.key === "ArrowLeft" ||
            event.key === "PageDown"
          ? -1
          : 0;
    if (arrow && onArrowKey) {
      event.preventDefault();
      if (!disabled) onArrowKey(arrow, large);
      return;
    }
    const keys: Record<string, number> = {
      ArrowDown: shown - step,
      ArrowLeft: shown - step,
      ArrowRight: shown + step,
      ArrowUp: shown + step,
      End: max,
      Home: min,
      PageDown: shown - pageStep,
      PageUp: shown + pageStep,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    // Not `onValueCommit?.(change(...))`: an optional call skips its arguments.
    const next = change(keys[event.key]);
    onValueCommit?.(next);
  };

  // Assistive tech can still move the native range input directly.
  const onInputChange = (event: ChangeEvent<HTMLInputElement>) =>
    change(Number(event.target.value));

  const indicatorStyle: SlotStyle = {
    "--slider-indicator-size": `${percent}%`,
    "--slider-indicator-start": "0%",
    bottom: 0,
    insetInlineStart: "0%",
    position: "absolute",
    top: 0,
    width: `${percent}%`,
  };
  const thumbStyle: SlotStyle = {
    "--slider-thumb-position": `${percent}%`,
    insetInline: `calc(${percent - 50}%) calc(${50 - percent}%)`,
    justifySelf: "center",
    marginInline: "auto",
    position: "absolute",
    top: "50%",
    translate: "0px -50%",
  };
  const state = disabled ? "" : undefined;

  return (
    <div
      className={className}
      data-disabled={state}
      data-orientation="horizontal"
      data-slot="slider"
      id={rootId}
      role="group"
    >
      <div
        data-disabled={state}
        data-orientation="horizontal"
        data-slot="slider-control"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={{ touchAction: "none" }}
      >
        <div
          data-orientation="horizontal"
          data-slot="slider-track"
          ref={trackRef}
          style={{ position: "relative" }}
        >
          <div
            data-orientation="horizontal"
            data-slot="slider-indicator"
            style={indicatorStyle}
          />
          <div
            data-disabled={state}
            data-index="0"
            data-orientation="horizontal"
            data-slot="slider-thumb"
            style={thumbStyle}
          >
            <input
              {...aria}
              aria-orientation="horizontal"
              aria-valuetext={
                getAriaValueText ? getAriaValueText(shown) : String(shown)
              }
              data-slot="slider-thumb-input"
              disabled={disabled}
              id={`${rootId}-thumb-0`}
              max={max}
              min={min}
              onChange={onInputChange}
              onKeyDown={onKeyDown}
              ref={inputRef}
              step={step}
              style={{
                border: 0,
                clipPath: "inset(50%)",
                height: "100%",
                inset: 0,
                margin: 0,
                opacity: 0,
                overflow: "hidden",
                padding: 0,
                position: "absolute",
                whiteSpace: "nowrap",
                width: "100%",
              }}
              type="range"
              value={shown}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
