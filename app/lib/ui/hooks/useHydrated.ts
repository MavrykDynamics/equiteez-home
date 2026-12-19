import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

/**
 * False in the server render and during hydration, true once React has
 * hydrated the page, e.g. to keep a submit button disabled until its
 * `onSubmit` handler is attached.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
