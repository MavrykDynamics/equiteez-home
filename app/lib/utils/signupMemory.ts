import { useSyncExternalStore } from "react";

/**
 * Sign-up memory: `localStorage` `eqz_signed=1`, as on the CEO's site. Set
 * only when a sign-up actually succeeds (so it is functional, not tracking);
 * it stops the exit popup and hides the phone dock's sign-up button.
 */

const SIGNED_KEY = "eqz_signed";
const listeners = new Set<() => void>();

export function hasSignedUp() {
  try {
    return localStorage.getItem(SIGNED_KEY) === "1";
  } catch {
    return false;
  }
}

export function rememberSignup() {
  try {
    localStorage.setItem(SIGNED_KEY, "1");
  } catch {
    // Storage blocked: the visitor may be asked again next visit.
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** `true` once the visitor has signed up (always `false` in the server render). */
export const useHasSignedUp = () =>
  useSyncExternalStore(subscribe, hasSignedUp, () => false);
