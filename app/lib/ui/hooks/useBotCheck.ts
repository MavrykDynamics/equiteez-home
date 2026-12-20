import { useRouteLoaderData } from "@remix-run/react";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Cloudflare's bot check (Turnstile) for one lead form.
 *
 * Nothing loads until the visitor starts on the form (its onFocus), so
 * pages stay light and nobody is checked who never fills a form in. The
 * check is invisible unless Cloudflare wants the visitor to click a box; it
 * then shows in the slot. With no site key (local dev) `getToken` returns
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
  /** True while Cloudflare shows its box and waits for the visitor's click. */
  const [isAsking, setIsAsking] = useState(false);

  const settle = useCallback((token: string | undefined) => {
    waiterRef.current?.(token);
    waiterRef.current = null;
  }, []);

  /** Loads the script and places the (hidden) widget. Safe to call often. */
  const prepare = useCallback(async () => {
    const slot = slotRef.current;
    if (!siteKey || !slot || widgetRef.current) return;
    const turnstile = await loadTurnstile();
    if (widgetRef.current || !slot.isConnected) return;
    widgetRef.current = turnstile.render(slot, {
      appearance: "interaction-only",
      // The slot gets its spacing only while the box shows (CSS: [data-asking]).
      "after-interactive-callback": () => {
        delete slot.dataset.asking;
        setIsAsking(false);
      },
      "before-interactive-callback": () => {
        slot.dataset.asking = "";
        setIsAsking(true);
      },
      callback: (token: string) => settle(token),
      "error-callback": () => settle(undefined),
      execution: "execute",
      "expired-callback": () => settle(undefined),
      sitekey: siteKey,
      "timeout-callback": () => settle(undefined),
    });
  }, [settle, siteKey]);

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
    settle(undefined);
    const token = new Promise<string | undefined>((resolve) => {
      waiterRef.current = resolve;
      setTimeout(() => resolve(undefined), TOKEN_WAIT_MS);
    });
    window.turnstile.execute(widget);
    return token;
  }, [prepare, settle, siteKey]);

  /** Tokens work once: call after each submit so the next one gets a new one. */
  const reset = useCallback(() => {
    if (widgetRef.current) window.turnstile?.reset(widgetRef.current);
  }, []);

  // Remove the widget with the form.
  useEffect(
    () => () => {
      if (widgetRef.current) window.turnstile?.remove(widgetRef.current);
      widgetRef.current = null;
    },
    []
  );

  /** For the form's onFocus: start loading as soon as the visitor is on it. */
  const onFormFocus = useCallback(() => {
    prepare().catch(() => undefined);
  }, [prepare]);

  return { getToken, isAsking, onFormFocus, reset, slotRef };
}
