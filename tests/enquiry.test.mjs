import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  checkEnquiry,
  FIELD_LIMITS,
  isSameSite,
  isValidEmail,
  MAX_BODY_BYTES,
  nextWorkingDayInDubai,
  readCappedText,
} from "../app/lib/apis/enquiries/enquiry.ts";
import {
  confirmationMail,
  teamAlertMail,
} from "../app/lib/apis/enquiries/enquiryMail.ts";
import { repeatChanges } from "../app/lib/apis/monday/websiteLeads.server.ts";

describe("checkEnquiry", () => {
  it("accepts a known kind with a real email, lower-cased", () => {
    const result = checkEnquiry({
      email: " Ana@Example.COM ",
      kind: "waitlist",
    });
    assert.equal(result.ok, true);
    assert.equal(result.enquiry.email, "ana@example.com");
    assert.equal(result.enquiry.kind, "waitlist");
  });

  it("refuses unknown kinds, odd bodies and bad emails", () => {
    assert.deepEqual(checkEnquiry({ email: "a@b.co", kind: "admin" }), {
      ok: false,
      reason: "bad-request",
    });
    assert.equal(checkEnquiry(null).ok, false);
    assert.equal(checkEnquiry([]).ok, false);
    assert.equal(checkEnquiry({ email: "a@b.co", kind: "toString" }).ok, false);
    for (const email of ["", "a", "a@b", "a b@c.co", "a@b.c", "<a>@b.co", 42]) {
      assert.deepEqual(checkEnquiry({ email, kind: "contact" }), {
        ok: false,
        reason: "invalid-email",
      });
    }
  });

  it("strips line breaks from one-line fields so headers can't be forged", () => {
    const { enquiry } = checkEnquiry({
      email: "a@b.co",
      kind: "contact",
      name: "Ana\r\nBcc: x@y.co",
      message: "line one\r\nline two\u0007",
    });
    assert.equal(enquiry.name, "Ana Bcc: x@y.co");
    assert.equal(enquiry.message, "line one\nline two");
  });

  it("caps every field and drops unknown keys and non-strings", () => {
    const { enquiry } = checkEnquiry({
      email: "a@b.co",
      kind: "contact",
      message: "x".repeat(5000),
      name: 12,
      role: "admin",
    });
    assert.equal(enquiry.message.length, FIELD_LIMITS.message);
    assert.equal(enquiry.name, undefined);
    assert.equal("role" in enquiry, false);
  });

  it("keeps the trap field so the server can spot bots", () => {
    const { enquiry } = checkEnquiry({
      email: "a@b.co",
      kind: "waitlist",
      website: "spam.example",
    });
    assert.equal(enquiry.website, "spam.example");
  });

  it("checks email length", () => {
    assert.equal(isValidEmail(`${"a".repeat(250)}@b.co`), false);
  });
});

describe("isSameSite", () => {
  const post = (origin, host = "equiteez.com") =>
    new Request("https://equiteez.com/api/enquiry", {
      headers: { ...(origin ? { Origin: origin } : {}), Host: host },
      method: "POST",
    });

  it("allows only posts from the same site", () => {
    assert.equal(isSameSite(post("https://equiteez.com")), true);
    assert.equal(isSameSite(post("https://evil.example")), false);
    assert.equal(isSameSite(post("https://equiteez.com.evil.example")), false);
    assert.equal(isSameSite(post("null")), false);
    assert.equal(isSameSite(post(null)), false);
  });

  it("checks against the Host the request was sent to", () => {
    // Remix's dev server builds request.url from Origin; Host still differs.
    const request = new Request("https://evil.example/api/enquiry", {
      headers: { Host: "localhost:5174", Origin: "https://evil.example" },
      method: "POST",
    });
    assert.equal(isSameSite(request), false);
    assert.equal(
      isSameSite(post("http://localhost:5174", "localhost:5174")),
      true
    );
  });
});

describe("readCappedText", () => {
  it("reads a small body", async () => {
    const request = new Request("https://x.test", {
      body: "hello",
      method: "POST",
    });
    assert.equal(await readCappedText(request, 100), "hello");
  });

  it("stops at the cap even without a declared size", async () => {
    const stream = new ReadableStream({
      pull(controller) {
        controller.enqueue(new Uint8Array(4096));
      },
    });
    const request = new Request("https://x.test", {
      body: stream,
      duplex: "half",
      method: "POST",
    });
    assert.equal(await readCappedText(request, MAX_BODY_BYTES), null);
  });
});

describe("nextWorkingDayInDubai", () => {
  it("skips the weekend", () => {
    // Friday 2026-12-18, 10:00 in Dubai: next working day is Monday.
    assert.equal(
      nextWorkingDayInDubai(new Date("2026-12-18T06:00:00Z")),
      "2026-12-21"
    );
    // Monday 2026-12-21 late at night UTC is already Tuesday in Dubai.
    assert.equal(
      nextWorkingDayInDubai(new Date("2026-12-21T21:00:00Z")),
      "2026-12-23"
    );
  });
});

describe("emails", () => {
  it("never repeat what the visitor typed in their confirmation", () => {
    for (const kind of [
      "waitlist",
      "notify",
      "affiliate",
      "investor",
      "tokenize",
      "contact",
    ]) {
      const mail = confirmationMail(kind, "https://calendly.com/x");
      assert.ok(mail.subject && mail.html && mail.text, kind);
      assert.ok(mail.text.includes("If that was not you"), kind);
    }
    assert.ok(
      confirmationMail("investor", "https://calendly.com/x").text.includes(
        "https://calendly.com/x"
      )
    );
    assert.ok(
      !confirmationMail("waitlist", "https://calendly.com/x").text.includes(
        "calendly"
      )
    );
  });

  it("escape lead data in the team alert and flag a Monday failure", () => {
    const mail = teamAlertMail(
      "Contact",
      [
        ["Name", "<script>x</script>"],
        ["Email", "a@b.co"],
        ["Topic", undefined],
      ],
      { boardFailed: true, isRepeat: false }
    );
    assert.ok(!mail.html.includes("<script>"));
    assert.ok(mail.html.includes("&lt;script&gt;"));
    assert.ok(mail.subject.startsWith("NOT ON MONDAY: Contact lead:"));
    assert.ok(!mail.text.includes("Topic"));
  });
});

describe("repeatChanges", () => {
  const existing = new Map([
    ["name", "Ana"],
    ["email", "a@b.co"],
    ["type", "Notify"],
    ["asset", "Dubai Tower"],
    ["message", "first"],
    ["amount", ""],
  ]);

  it("fills only empty cells and never overwrites", () => {
    const changes = repeatChanges(
      existing,
      { amount: "$1M", email: "a@b.co", name: "Mallory", type: "Notify" },
      "2026-12-20"
    );
    assert.deepEqual(changes, { amount: "$1M" });
  });

  it("adds a new asset and appends a dated message", () => {
    const changes = repeatChanges(
      existing,
      { asset: "Gold Bar", email: "a@b.co", message: "again", type: "Notify" },
      "2026-12-20"
    );
    assert.equal(changes.asset, "Dubai Tower, Gold Bar");
    assert.equal(changes.message, "first\n\n2026-12-20: again");
    assert.deepEqual(
      repeatChanges(
        existing,
        { asset: "Dubai Tower", email: "a@b.co", type: "Notify" },
        "x"
      ),
      {}
    );
  });

  it("never changes the owner the team set", () => {
    const changes = repeatChanges(
      new Map([["owner", ""]]),
      { email: "a@b.co", owner: "1", type: "Investor" },
      "x"
    );
    assert.equal("owner" in changes, false);
  });
});
