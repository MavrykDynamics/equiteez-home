import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  isProductionHost,
  llmsTxt,
  robotsTxt,
  SITE_ORIGIN,
  SITE_PAGES,
  sitemapXml,
} from "../app/lib/utils/sitePages.ts";

describe("isProductionHost", () => {
  it("is true only on the real site", () => {
    assert.equal(isProductionHost("equiteez.com"), true);
    assert.equal(isProductionHost("www.equiteez.com"), true);
    assert.equal(isProductionHost("EQUITEEZ.com"), true);
    assert.equal(isProductionHost("equiteez-home.pages.dev"), false);
    assert.equal(isProductionHost("abc.equiteez-home.pages.dev"), false);
    assert.equal(isProductionHost("localhost"), false);
    assert.equal(isProductionHost("equiteez.com.evil.test"), false);
  });
});

describe("page list", () => {
  it("gives every page its real address on the site", () => {
    assert.equal(SITE_PAGES.home.url, `${SITE_ORIGIN}/`);
    assert.equal(SITE_PAGES.tokenize.url, `${SITE_ORIGIN}/tokenize`);
    for (const page of Object.values(SITE_PAGES)) {
      assert.ok(page.url.startsWith(`${SITE_ORIGIN}/`), page.url);
      assert.ok(!page.url.includes("?"), page.url);
    }
  });
});

describe("site files", () => {
  it("robots.txt allows crawling and names the sitemap", () => {
    const robots = robotsTxt();
    assert.match(robots, /^User-agent: \*$/m);
    assert.match(robots, /^Allow: \/$/m);
    assert.match(
      robots,
      new RegExp(`^Sitemap: ${SITE_ORIGIN}/sitemap.xml$`, "m")
    );
  });

  it("the sitemap lists indexed pages only", () => {
    const xml = sitemapXml();
    assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
    assert.ok(xml.includes(`<loc>${SITE_ORIGIN}/</loc>`));
    assert.ok(xml.includes(`<loc>${SITE_ORIGIN}/security</loc>`));
    assert.ok(!xml.includes("/risk"), "draft risk page stays out");
    assert.equal(xml.match(/<url>/g).length, 5);
  });

  it("llms.txt has a title, summary, the pages and extra links", () => {
    const text = llmsTxt([
      {
        description: "Docs.",
        name: "Documentation",
        url: "https://docs.test/",
      },
    ]);
    assert.match(text, /^# Equiteez\n\n> /);
    assert.ok(text.includes(`- [About](${SITE_ORIGIN}/about): `));
    assert.ok(!text.includes("/risk"));
    assert.ok(
      text.includes("## More\n\n- [Documentation](https://docs.test/): Docs.")
    );
    assert.ok(!llmsTxt().includes("## More"));
  });
});
