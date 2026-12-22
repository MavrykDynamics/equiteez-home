import { useRouteLoaderData } from "@remix-run/react";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Cloudflare's bot check (Turnstile) for one lead form.
 *
 * Nothing loads until the visitor starts on the form (its onFocus), so
 * pages stay light and nobody is checked who never fills a form in. The
 * check then starts at once (it takes a few seconds), so its answer is
 * usually ready by the time the visitor presses send. It is invisible
 * unless Cloudflare wants the visitor to click a box; it then shows in the
 * slot. Cloudflare sometimes never answers at all, so a check that stays
 * silent is restarted. With no site key (local dev) `getToken` returns
 * undefined and the server skips the check.
 *
 *   const bot = useBotCheck();
 *   <form onFocus={bot.onFormFocus}>...</form><div className="botcheck" ref={bot.slotRef} />
 *   const token = await bot.getToken(); // on submit, then bot.reset()
 */

type Turnstile = {
  execute: (widget: string) => void;
  remove: (widget: string) => void;
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widget: string) => void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** Long enough for a visitor to answer a challenge if one is shown. */
const TOKEN_WAIT_MS = 90_000;
/** A check silent this long (no box shown) is reset and started again. */
const SILENT_RETRY_MS = 15_000;
/** Starts allowed before giving up on a silent check (the first included). */
const SILENT_TRIES = 3;

let scriptLoad: Promise<Turnstile> | null = null;

function loadTurnstile(): Promise<Turnstile> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptLoad ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () =>
      window.turnstile
        ? resolve(window.turnstile)
        : reject(new Error("no api"));
    script.onerror = () => {
      scriptLoad = null;
      script.remove();
      reject(new Error("bot check did not load"));
    };
    document.head.appendChild(script);
  });
  return scriptLoad;
}

export function useBotCheck() {
  const root = useRouteLoaderData<{ turnstileSiteKey: string | null }>("root");
  const siteKey = root?.turnstileSiteKey ?? null;
  const slotRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<string | null>(null);
  const waiterRef = useRef<((token: string | undefined) => void) | null>(null);
  /** An answer that came before the visitor pressed send. Works once. */
  const tokenRef = useRef<string | null>(null);
  /** When the check last started or heard from the visitor (silence clock). */
  const quietSinceRef = useRef(0);
  /** True while Cloudflare shows its box and waits for the visitor's click. */
  const [isAsking, setIsAsking] = useState(false);
  const askingRef = useRef(false);

  const settle = useCallback((token: string | undefined) => {
    waiterRef.current?.(token);
    waiterRef.current = null;
  }, []);

  const setAsking = useCallback((value: boolean) => {
    const slot = slotRef.current;
    askingRef.current = value;
    quietSinceRef.current = Date.now();
    setIsAsking(value);
    if (!slot) return;
    // The slot gets its spacing only while the box shows (CSS: [data-asking]).
    if (value) slot.dataset.asking = "";
    else delete slot.dataset.asking;
  }, []);

  /** Starts a check, or starts it over (Cloudflare ignores a second start). */
  const start = useCallback(
    (widget: string, isRestart: boolean) => {
      const turnstile = window.turnstile;
      if (!turnstile) return;
      tokenRef.current = null;
      if (isRestart) {
        turnstile.reset(widget);
        // A reset takes the box away without Cloudflare saying so.
        if (askingRef.current) setAsking(false);
      }
      if (!slotRef.current?.isConnected) return;
      quietSinceRef.current = Date.now();
      turnstile.execute(widget);
    },
    [setAsking]
  );

  /** Loads the script, places the (hidden) widget and starts the check. */
  const prepare = useCallback(async () => {
    const slot = slotRef.current;
    if (!siteKey || !slot || widgetRef.current) return;
    const turnstile = await loadTurnstile();
    if (widgetRef.current || !slot.isConnected) return;
    widgetRef.current = turnstile.render(slot, {
      appearance: "interaction-only",
      "after-interactive-callback": () => setAsking(false),
      "before-interactive-callback": () => setAsking(true),
      callback: (token: string) => {
        if (waiterRef.current) settle(token);
        else tokenRef.current = token;
      },
      "error-callback": () => {
        tokenRef.current = null;
        settle(undefined);
      },
      execution: "execute",
      // Cloudflare renews an expired answer by itself; until then there is none.
      "expired-callback": () => {
        tokenRef.current = null;
      },
      sitekey: siteKey,
      "timeout-callback": () => settle(undefined),
    });
    start(widgetRef.current, false);
  }, [setAsking, settle, siteKey, start]);

  /** A fresh token for one submit, or undefined (no key, or the check failed). */
  const getToken = useCallback(async (): Promise<string | undefined> => {
    if (!siteKey) return undefined;
    try {
      await prepare();
    } catch {
      return undefined;
    }
    const widget = widgetRef.current;
    if (!widget || !window.turnstile) return undefined;
    const ready = tokenRef.current;
    if (ready) {
      tokenRef.current = null;
      return ready;
    }
    settle(undefined);
    const askedAt = Date.now();
    let starts = 1;
    return new Promise<string | undefined>((resolve) => {
      const finish = (token: string | undefined) => {
        window.clearInterval(timer);
        if (waiterRef.current === finish) waiterRef.current = null;
        resolve(token);
      };
      const timer = window.setInterval(() => {
        if (widgetRef.current !== widget) return finish(undefined);
        if (askingRef.current) {
          if (Date.now() - askedAt >= TOKEN_WAIT_MS) finish(undefined);
          return;
        }
        if (Date.now() - quietSinceRef.current < SILENT_RETRY_MS) return;
        if (starts >= SILENT_TRIES) return finish(undefined);
        starts += 1;
        start(widget, true);
      }, 1000);
      waiterRef.current = finish;
    });
  }, [prepare, settle, siteKey, start]);

  /** Tokens work once: call after each submit so the next one is ready. */
  const reset = useCallback(() => {
    if (widgetRef.current) start(widgetRef.current, true);
  }, [start]);

  // Remove the widget with the form.
  useEffect(
    () => () => {
      if (widgetRef.current) window.turnstile?.remove(widgetRef.current);
      widgetRef.current = null;
      tokenRef.current = null;
    },
    []
  );

  /** For the form's onFocus: start loading as soon as the visitor is on it. */
  const onFormFocus = useCallback(() => {
    prepare().catch(() => undefined);
  }, [prepare]);

  return { getToken, isAsking, onFormFocus, reset, slotRef };
}
