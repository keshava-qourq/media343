import { describe, expect, it } from "vitest";

import { extractHashtags, hashtagPath, splitHashtagSegments } from "./hashtags";

describe("extractHashtags", () => {
  it("[AC-027] finds every distinct hashtag, lowercased, in order", () => {
    expect(extractHashtags("Matte oatmeal glaze. #Ceramics #kilnlife #CERAMICS")).toEqual([
      "ceramics",
      "kilnlife",
    ]);
  });

  it("[AC-027] returns an empty list when the post has no hashtag", () => {
    expect(extractHashtags("No topic markers here.")).toEqual([]);
  });

  it("[AC-027] keeps underscores as part of the hashtag", () => {
    expect(extractHashtags("Logged the #kiln_life numbers again.")).toEqual(["kiln_life"]);
  });
});

describe("splitHashtagSegments", () => {
  it("[AC-027] marks each #hashtag segment and leaves other text untagged", () => {
    expect(splitHashtagSegments("Sourdough log. #bread #slowtravel is next.")).toEqual([
      { text: "Sourdough log. ", hashtag: null },
      { text: "#bread", hashtag: "bread" },
      { text: " ", hashtag: null },
      { text: "#slowtravel", hashtag: "slowtravel" },
      { text: " is next.", hashtag: null },
    ]);
  });

  it("[AC-027] returns a single plain segment when there is no hashtag", () => {
    expect(splitHashtagSegments("Plain text only.")).toEqual([
      { text: "Plain text only.", hashtag: null },
    ]);
  });
});

describe("hashtagPath", () => {
  it("[AC-027] builds the hashtag page path, lowercased", () => {
    expect(hashtagPath("Bread")).toBe("/hashtag/bread");
  });
});
