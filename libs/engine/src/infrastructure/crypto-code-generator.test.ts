import { describe, expect, it } from "vitest";
import { ShortCode } from "../domain/short-code";
import { CryptoCodeGenerator } from "./crypto-code-generator";

describe("CryptoCodeGenerator", () => {
  const generator = new CryptoCodeGenerator();

  it("produces valid short codes", () => {
    for (let i = 0; i < 500; i++) {
      expect(ShortCode.isValid(generator.generate())).toBe(true);
    }
  });

  it("does not repeat in a large sample (the old generator had only 9 codes)", () => {
    const codes = new Set<string>();
    for (let i = 0; i < 10_000; i++) codes.add(generator.generate());
    expect(codes.size).toBe(10_000);
  });
});
