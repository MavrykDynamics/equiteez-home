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
  const base = {
    description: "D",
    indexed: true,
    title: "T",
    url: "https://equiteez.com/tokenize",
  };
  const find = (meta, key, value) => meta.find((tag) => tag[key] === value);

  it("returns title, description and structured data together", () => {
    const faq = { "@type": "FAQPage" };
    const page = pageMeta({ ...base, jsonLd: faq });
    const meta = page.meta();
    assert.deepEqual(meta.slice(0, 2), [
      { title: "T" },
      { content: "D", name: "description" },
    ]);
    assert.deepEqual(page.handle.jsonLd, [faq]);
  });

  it("names the page's real address and its share card", () => {
    const meta = pageMeta(base).meta();
    assert.equal(find(meta, "rel", "canonical").href, base.url);
    assert.equal(find(meta, "property", "og:url").content, base.url);
    assert.equal(find(meta, "property", "og:title").content, "T");
    assert.equal(
      find(meta, "property", "og:image").content,
      "https://equiteez.com/share-card.jpg"
    );
    assert.equal(
      find(meta, "name", "twitter:card").content,
      "summary_large_image"
    );
    assert.equal(find(meta, "name", "robots"), undefined);
  });

  it("marks a page that is not indexed", () => {
    const meta = pageMeta({ ...base, indexed: false }).meta();
    assert.equal(find(meta, "name", "robots").content, "noindex, follow");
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
