import { useEffect, useRef, type RefObject } from "react";

/** What a ported section script returns from `init` (plan 4.3). */
export type ImperativeSection<State> = {
  /** Undo everything `init` did: intervals, timeouts, frames, listeners, observers, added nodes. */
  cleanup: () => void;
  /** React calls this when the section's controls change. */
  update?: (state: State) => void;
};

/**
 * A ported section script: `init(root, initialState)`. It must be a
 * module-level function (a new function each render would re-run it), look
 * things up only inside `root` (never `document.getElementById`), touch
 * nothing at import time, and be safe to run twice: React runs effects twice
 * in development, so mount, cleanup, mount must leave no duplicates.
 */
export type ImperativeInit<State> = (
  root: HTMLElement,
  initialState: State
) => ImperativeSection<State>;

/**
 * Runs a ported section script on the element in `ref` after it mounts,
 * passes control values to it through `update(state)` whenever `state`
 * changes (keep `state` stable, e.g. with useMemo, or pass a primitive), and
 * calls its `cleanup` on unmount. Sections without controls leave `state` out.
 *
 *   const ref = useRef<HTMLElement>(null);
 *   useImperativeSection(ref, initCalculator, { asset, years });
 *   return <section ref={ref}>…</section>;
 */
export function useImperativeSection<State = undefined>(
  ref: RefObject<HTMLElement>,
  init: ImperativeInit<State>,
  state?: State
) {
  const sectionRef = useRef<ImperativeSection<State> | null>(null);
  const stateRef = useRef(state);
  const lastStateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const section = init(root, stateRef.current as State);
    sectionRef.current = section;
    lastStateRef.current = stateRef.current;

    return () => {
      section.cleanup();
      sectionRef.current = null;
    };
  }, [init, ref]);

  useEffect(() => {
    if (Object.is(lastStateRef.current, state)) return;
    lastStateRef.current = state;
    sectionRef.current?.update?.(state as State);
  }, [state]);
}
