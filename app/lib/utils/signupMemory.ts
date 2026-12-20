/**
 * Sign-up memory: `localStorage` `eqz_signed=1`, as on the CEO's site. Set
 * only when a sign-up actually succeeds (so it is functional, not tracking);
 * it stops the exit popup.
 */

const SIGNED_KEY = "eqz_signed";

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
}
