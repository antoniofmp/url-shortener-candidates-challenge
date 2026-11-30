export const SHORT_CODE_LENGTH = 7;
export const SHORT_CODE_ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

const SHORT_CODE_PATTERN = new RegExp(
  `^[${SHORT_CODE_ALPHABET}]{${SHORT_CODE_LENGTH}}$`,
);

/**
 * Short codes are 7 base62 characters: 62^7 ≈ 3.5 trillion combinations (the original
 * intern code had 9). Uniqueness is NOT guaranteed by randomness alone, it is guaranteed
 * by the database unique index plus the retry loop in `ShortenUrl`.
 */
export const ShortCode = {
  isValid(value: string): boolean {
    return SHORT_CODE_PATTERN.test(value);
  },
};
