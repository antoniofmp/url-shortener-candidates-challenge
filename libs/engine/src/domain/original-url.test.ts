import { describe, expect, it } from "vitest";
import { InvalidUrlError } from "./errors";
import { MAX_URL_LENGTH, OriginalUrl } from "./original-url";

function reasonOf(raw: string) {
  try {
    OriginalUrl.parse(raw);
  } catch (error) {
    if (error instanceof InvalidUrlError) return error.reason;
    throw error;
  }
  return null;
}

describe("OriginalUrl", () => {
  it("accepts http and https URLs", () => {
    expect(OriginalUrl.parse("https://example.com/a?b=1#c").value).toBe(
      "https://example.com/a?b=1#c",
    );
    expect(OriginalUrl.parse("http://example.com/").value).toBe(
      "http://example.com/",
    );
  });

  it("trims whitespace", () => {
    expect(OriginalUrl.parse("  https://example.com/  ").value).toBe(
      "https://example.com/",
    );
  });

  it("assumes https when no scheme is typed", () => {
    expect(OriginalUrl.parse("example.com/docs").value).toBe(
      "https://example.com/docs",
    );
  });

  it("normalises equivalent URLs to the same value", () => {
    const a = OriginalUrl.parse("HTTPS://Example.COM:443");
    const b = OriginalUrl.parse("https://example.com/");
    expect(a.value).toBe(b.value);
  });

  it("exposes the host (with port) for self-reference checks", () => {
    expect(OriginalUrl.parse("http://localhost:3000/x").host).toBe(
      "localhost:3000",
    );
  });

  it("rejects empty input", () => {
    expect(reasonOf("")).toBe("EMPTY");
    expect(reasonOf("    ")).toBe("EMPTY");
  });

  it("rejects URLs over the length limit", () => {
    const tooLong = "https://example.com/" + "a".repeat(MAX_URL_LENGTH);
    expect(reasonOf(tooLong)).toBe("TOO_LONG");
  });

  it("rejects malformed URLs", () => {
    expect(reasonOf("http://")).toBe("MALFORMED");
    expect(reasonOf("https://exa mple.com")).toBe("MALFORMED");
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "ftp://example.com/file",
    "file:///etc/passwd",
    "mailto:someone@example.com",
  ])("rejects non-http(s) protocol: %s", (raw) => {
    expect(reasonOf(raw)).toBe("UNSUPPORTED_PROTOCOL");
  });

  it.each(["abcdef", "https://hello", "https://example.", "https://.com"])(
    "rejects hostnames that are not a full domain: %s",
    (raw) => {
      expect(reasonOf(raw)).toBe("INVALID_HOST");
    },
  );

  it.each([
    "https://example.com",
    "https://blog.example.co.uk/path",
    "http://192.168.1.10:8080",
    "http://localhost:3000",
  ])("accepts hosts that are a full domain, an IPv4 address or localhost: %s", (raw) => {
    expect(reasonOf(raw)).toBeNull();
  });

  it("rejects embedded credentials", () => {
    expect(reasonOf("https://user:pass@example.com")).toBe("HAS_CREDENTIALS");
    expect(reasonOf("https://user@example.com")).toBe("HAS_CREDENTIALS");
  });
});
