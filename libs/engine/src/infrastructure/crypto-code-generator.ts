import { randomInt } from "node:crypto";
import type { CodeGenerator } from "../application/ports";
import { SHORT_CODE_ALPHABET, SHORT_CODE_LENGTH } from "../domain/short-code";

/**
 * Draws each character uniformly from the base62 alphabet using a CSPRNG.
 * `randomInt` is unbiased (no modulo bias) and unpredictable, so codes can't be guessed
 * by walking through a sequence. It does not guarantee uniqueness, the DB does.
 */
export class CryptoCodeGenerator implements CodeGenerator {
  generate(): string {
    let code = "";
    for (let i = 0; i < SHORT_CODE_LENGTH; i++) {
      code += SHORT_CODE_ALPHABET[randomInt(SHORT_CODE_ALPHABET.length)];
    }
    return code;
  }
}
