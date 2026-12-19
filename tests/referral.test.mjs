import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildLanding,
  isValidReferral,
  pageLocationForAnalytics,
  parseReferral,
  readReferralCookie,
  REF_MAX_AGE_SECONDS,
  serializeReferralCookie,
} from "../app/lib/utils/referral.ts";

describe("isValidReferral", () => {
  it("accepts letters, digits, _ and - up to 64 characters", () => {
    assert.ok(isValidReferral("sam_01-X"));
    assert.ok(isValidReferral("a"));
    assert.ok(isValidReferral("x".repeat(64)));
  });

  it("rejects empty, long or unsafe codes", () => {
    assert.ok(!isValidReferral(""));
    assert.ok(!isValidReferral("x".repeat(65)));
    for (const code of ["a b", "a@b.com", "<script>", "a;b", "a.b", "é"]) {
      assert.ok(!isValidReferral(code), code);
    }
  });
});

describe("parseReferral", () => {
  it("reads ?ref= or ?code=", () => {
    assert.equal(parseReferral("?ref=alice"), "alice");
    assert.equal(parseReferral("?code=BOB_2"), "BOB_2");
    assert.equal(parseReferral("?utm_source=x&ref=carol-3"), "carol-3");
  });

  it("prefers ref over code, as on the CEO's site", () => {
    assert.equal(parseReferral("?code=b&ref=a"), "a");
    // An invalid ref does not fall back to code.
    assert.equal(parseReferral("?ref=bad%20code&code=good"), null);
  });

  it("returns null for missing or invalid codes", () => {
    assert.equal(parseReferral(""), null);
    assert.equal(parseReferral("?ref="), null);
    assert.equal(parseReferral("?ref=a%40b.com"), null);
    assert.equal(parseReferral(`?ref=${"x".repeat(65)}`), null);
  });
});

describe("referral cookie", () => {
  it("is kept 90 days, site-wide", () => {
    const cookie = serializeReferralCookie("alice", true);
    assert.match(cookie, /^eqz_ref=alice; /);
    assert.equal(REF_MAX_AGE_SECONDS, 90 * 24 * 60 * 60);
    assert.match(cookie, new RegExp(`Max-Age=${REF_MAX_AGE_SECONDS}`));
    assert.match(cookie, /Path=\/; SameSite=Lax; Secure$/);
    assert.doesNotMatch(serializeReferralCookie("alice", false), /Secure/);
  });

  it("reads back only a valid stored code", () => {
    assert.equal(readReferralCookie("a=1; eqz_ref=alice; b=2"), "alice");
    assert.equal(readReferralCookie("eqz_ref=bad%20code"), null);
    assert.equal(readReferralCookie("eqz_ref=%E0%A4%A"), null);
    assert.equal(readReferralCookie("xeqz_ref=alice"), null);
    assert.equal(readReferralCookie(""), null);
  });
});

describe("buildLanding", () => {
  it("keeps UTM tags and another site's host", () => {
    assert.deepEqual(
      buildLanding(
        "?utm_source=x&utm_medium=social&ref=a&page=2",
        "https://news.example.com/post?id=1",
        "equiteez.com"
      ),
      { referrer: "news.example.com", utm: "utm_source=x; utm_medium=social" }
    );
  });

  it("drops values with an @ and values over 100 characters", () => {
    assert.equal(
      buildLanding(
        `?utm_source=a%40b.com&utm_term=${"y".repeat(101)}&utm_medium=ok`,
        "",
        "equiteez.com"
      ).utm,
      "utm_medium=ok"
    );
  });

  it("keeps only the five standard UTM keys", () => {
    assert.equal(
      buildLanding("?utm_x=1&utm_source=a&utm_%3Cb%3E=2", "", "equiteez.com")
        .utm,
      "utm_source=a"
    );
  });

  it("ignores our own host and unreadable referrers", () => {
    assert.equal(
      buildLanding("", "https://equiteez.com/tokenize", "equiteez.com")
        .referrer,
      ""
    );
    assert.equal(buildLanding("", "not a url", "equiteez.com").referrer, "");
    assert.deepEqual(buildLanding("", "", "equiteez.com"), {
      referrer: "",
      utm: "",
    });
  });
});

describe("pageLocationForAnalytics", () => {
  it("keeps the path, safe UTM tags and a valid referral code", () => {
    assert.equal(
      pageLocationForAnalytics(
        "https://equiteez.com/tokenize?utm_source=x&ref=sam_1&page=2#book"
      ),
      "https://equiteez.com/tokenize?utm_source=x&ref=sam_1"
    );
  });

  it("drops emails and unknown parameters", () => {
    assert.equal(
      pageLocationForAnalytics(
        "https://equiteez.com/?email=jane%40x.com&utm_content=jane%40x.com"
      ),
      "https://equiteez.com/"
    );
  });
});
