import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  jsonLdFromMatches,
  pageMeta,
  serializeJsonLd,
} from "../app/lib/utils/pageMeta.ts";

describe("serializeJsonLd", () => {
  it("escapes < so copy cannot end the script tag", () => {
    const json = serializeJsonLd({ name: "</script><script>alert(1)" });
    assert.ok(!json.includes("<"));
    assert.deepEqual(JSON.parse(json), {
      name: "</script><script>alert(1)",
    });
  });
});

describe("pageMeta", () => {
  it("returns title, description and structured data together", () => {
    const faq = { "@type": "FAQPage" };
    const page = pageMeta({ description: "D", jsonLd: faq, title: "T" });
    assert.deepEqual(page.meta(), [
      { title: "T" },
      { content: "D", name: "description" },
    ]);
    assert.deepEqual(page.handle.jsonLd, [faq]);
  });

  it("uses the deepest route that has structured data", () => {
    const root = { jsonLd: [{ "@type": "Organization" }] };
    const page = { jsonLd: [{ "@type": "FAQPage" }] };
    assert.deepEqual(
      jsonLdFromMatches([{ handle: root }, { handle: page }, {}]),
      page.jsonLd
    );
    assert.deepEqual(jsonLdFromMatches([{}, { handle: { other: 1 } }]), []);
  });
});
