import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  analyticsCookieNames,
  CONSENT_MAX_AGE_SECONDS,
  isAnalyticsCookie,
  parseConsent,
  serializeConsentCookie,
} from "../app/lib/utils/consent.ts";

describe("parseConsent", () => {
  it("reads both stored choices", () => {
    assert.equal(parseConsent("eqz_consent=all"), "all");
    assert.equal(parseConsent("a=1; eqz_consent=essential; b=2"), "essential");
    assert.equal(parseConsent("a=1;eqz_consent=all"), "all");
  });

  it("treats a missing header or cookie as no choice", () => {
    assert.equal(parseConsent(null), null);
    assert.equal(parseConsent(undefined), null);
    assert.equal(parseConsent(""), null);
    assert.equal(parseConsent("other=all"), null);
  });

  it("rejects any other value (strict)", () => {
    assert.equal(parseConsent("eqz_consent=ALL"), null);
    assert.equal(parseConsent("eqz_consent=allx"), null);
    assert.equal(parseConsent("eqz_consent=essential2"), null);
    assert.equal(parseConsent("eqz_consent="), null);
    assert.equal(parseConsent("xeqz_consent=all"), null);
  });
});

describe("serializeConsentCookie", () => {
  it("stores the choice site-wide for about six months", () => {
    const cookie = serializeConsentCookie("all", true);
    assert.match(cookie, /^eqz_consent=all; /);
    assert.match(cookie, new RegExp(`Max-Age=${CONSENT_MAX_AGE_SECONDS}`));
    assert.equal(CONSENT_MAX_AGE_SECONDS, 182 * 24 * 60 * 60);
    assert.match(cookie, /Path=\//);
    assert.match(cookie, /SameSite=Lax/);
    assert.match(cookie, /; Secure$/);
  });

  it("leaves out Secure on plain http (local dev)", () => {
    assert.doesNotMatch(serializeConsentCookie("essential", false), /Secure/);
  });

  it("round-trips through parseConsent", () => {
    for (const choice of ["essential", "all"]) {
      const pair = serializeConsentCookie(choice, true).split(";")[0];
      assert.equal(parseConsent(pair), choice);
    }
  });
});

describe("analytics cookies cleared on withdrawal", () => {
  it("matches Google's cookies only", () => {
    for (const name of ["_ga", "_ga_K48WDFKS", "_gid", "_gat_UA1", "_gcl_au"]) {
      assert.ok(isAnalyticsCookie(name), name);
    }
    for (const name of ["eqz_consent", "eqz_ref", "ga", "session"]) {
      assert.ok(!isAnalyticsCookie(name), name);
    }
  });

  it("lists them from document.cookie", () => {
    assert.deepEqual(
      analyticsCookieNames("eqz_consent=all; _ga=GA1.1; _ga_X=GS1; _gid=1"),
      ["_ga", "_ga_X", "_gid"]
    );
    assert.deepEqual(analyticsCookieNames(""), []);
  });
});
