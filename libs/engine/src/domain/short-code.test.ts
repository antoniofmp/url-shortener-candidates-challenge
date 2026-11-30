import { describe, expect, it } from "vitest";
import { ShortCode } from "./short-code";

describe("ShortCode.isValid", () => {
  it("accepts 7 base62 characters", () => {
    expect(ShortCode.isValid("aB3xK9q")).toBe(true);
    expect(ShortCode.isValid("0000000")).toBe(true);
  });

  it.each(["", "abc", "aB3xK9q1", "aB3xK9-", "aB3 K9q", "aB3xK9é", "../etc/"])(
    "rejects %j",
    (value) => {
      expect(ShortCode.isValid(value)).toBe(false);
    },
  );
});
