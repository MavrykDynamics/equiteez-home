import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { keepLastWordsTogether } from "../app/lib/utils/text.ts";

describe("keepLastWordsTogether", () => {
  it("joins the last two words with a non-breaking space", () => {
    assert.equal(
      keepLastWordsTogether("Data Scientist & Business Development"),
      "Data Scientist & Business\u00a0Development"
    );
  });

  it("leaves the earlier spaces as they are", () => {
    assert.equal(
      keepLastWordsTogether("Home Battery Income"),
      "Home Battery\u00a0Income"
    );
  });

  it("leaves a single word unchanged", () => {
    assert.equal(keepLastWordsTogether("Equiteez"), "Equiteez");
  });
});
