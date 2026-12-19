import { useSyncExternalStore } from "react";

/** Sign-up popup modes, as on the CEO's site. */
export type SignupMode = "early" | "notify" | "affiliate";

export type ContactTopic = "investing" | "tokenizing" | "affiliates" | "press";

export type PopupRequest =
  | {
      kind: "signup";
      mode: SignupMode;
      /** "Notify me" on an asset: the heading names it. */
      asset?: string;
      /** The exit-intent version ("Before you go"). */
      leaving?: boolean;
    }
  | { kind: "contact"; topic?: ContactTopic }
  | { kind: "stake" };

/**
 * Which site popup is open (one at a time). Browser-only state: it changes
 * only in event handlers, never during the server render.
 */
let current: PopupRequest | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

export function openPopup(request: PopupRequest) {
  current = request;
  emit();
}

export function closePopup() {
  current = null;
  emit();
}

export const getPopup = () => current;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The open popup, or `null`. */
export const usePopup = () =>
  useSyncExternalStore(subscribe, getPopup, () => null);

const SIGNUP_MODES: readonly string[] = ["early", "notify", "affiliate"];
const CONTACT_TOPICS: readonly string[] = [
  "investing",
  "tokenizing",
  "affiliates",
  "press",
];

/**
 * The popup an element asks for with `data-popup` (RPopups opens it on
 * click, so a plain link keeps its `href` as the no-JS fallback):
 * - `data-popup="early" | "notify" | "affiliate"`: the sign-up popup;
 *   `data-asset="Dutch Office Building"` names the asset in "notify";
 * - `data-popup="contact"`, optional `data-topic="tokenizing"`;
 * - `data-popup="stake"`.
 */
export function popupFromElement(element: HTMLElement): PopupRequest | null {
  const { asset, popup, topic } = element.dataset;

  if (popup && SIGNUP_MODES.includes(popup)) {
    return {
      asset: popup === "notify" && asset ? asset : undefined,
      kind: "signup",
      mode: popup as SignupMode,
    };
  }
  if (popup === "contact") {
    return {
      kind: "contact",
      topic:
        topic && CONTACT_TOPICS.includes(topic)
          ? (topic as ContactTopic)
          : undefined,
    };
  }
  if (popup === "stake") return { kind: "stake" };
  return null;
}
