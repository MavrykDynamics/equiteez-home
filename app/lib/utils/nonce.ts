import { createContext, useContext } from "react";

/**
 * The per-request CSP nonce, created in entry.server.tsx and given to Remix's
 * inline scripts. Browsers hide nonce values from the page, so in the browser
 * this is always "" (which also matches what hydration sees).
 */
export const NonceContext = createContext("");

export const useNonce = () => useContext(NonceContext);
