import { InvalidUrlError } from "./errors";

export const MAX_URL_LENGTH = 2048;

const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);

/**
 * The destination a short link points to.
 *
 * Value object: it can only be built through `parse`, so every instance is a valid,
 * normalised http(s) URL. Normalisation (lower-cased host, default port removed, ...)
 * is what lets the use case de-duplicate `HTTPS://Example.com` and `https://example.com/`.
 */
export class OriginalUrl {
  readonly value: string;
  readonly host: string;

  private constructor(value: string, host: string) {
    this.value = value;
    this.host = host;
  }

  static parse(raw: string): OriginalUrl {
    let input = (raw ?? "").trim();

    if (input === "") {
      throw new InvalidUrlError("EMPTY", "Please enter a URL.");
    }
    if (input.length > MAX_URL_LENGTH) {
      throw new InvalidUrlError(
        "TOO_LONG",
        `That URL is too long (maximum ${MAX_URL_LENGTH} characters).`,
      );
    }

    // Be forgiving with "example.com/path": assume https when no scheme was typed.
    if (!HAS_SCHEME.test(input)) {
      input = `https://${input}`;
    }

    let url: URL;
    try {
      url = new URL(input);
    } catch {
      throw new InvalidUrlError(
        "MALFORMED",
        "That doesn't look like a valid URL. Try something like https://example.com.",
      );
    }

    // Allow-list (not block-list): rejects javascript:, data:, file:, ftp:, ...
    if (!ALLOWED_PROTOCOLS.has(url.protocol)) {
      throw new InvalidUrlError(
        "UNSUPPORTED_PROTOCOL",
        "Only http:// and https:// links can be shortened.",
      );
    }
    if (url.username !== "" || url.password !== "") {
      throw new InvalidUrlError(
        "HAS_CREDENTIALS",
        "URLs containing a username or password are not allowed.",
      );
    }
    if (url.hostname === "") {
      throw new InvalidUrlError(
        "MALFORMED",
        "That doesn't look like a valid URL. Try something like https://example.com.",
      );
    }
    if (!isPlausiblePublicHost(url.hostname)) {
      throw new InvalidUrlError(
        "INVALID_HOST",
        "Enter a full domain name, like example.com.",
      );
    }

    return new OriginalUrl(url.href, url.host);
  }
}

function isPlausiblePublicHost(hostname: string): boolean {
  if (hostname === "localhost") return true;

  const withoutTrailingDot = hostname.endsWith(".") ? hostname.slice(0, -1) : hostname;
  const labels = withoutTrailingDot.split(".");
  return labels.length >= 2 && labels.every((label) => label !== "");
}
