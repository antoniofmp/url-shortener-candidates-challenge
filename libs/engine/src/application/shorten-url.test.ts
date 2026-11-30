import { describe, expect, it } from "vitest";
import { CodeGenerationError, InvalidUrlError } from "../domain/errors";
import { InMemoryUrlRepository } from "../infrastructure/in-memory-url-repository";
import type { CodeGenerator, CreateResult, UrlRepository } from "./ports";
import { ShortenUrl } from "./shorten-url";

/** Returns the given codes in order, then keeps repeating the last one. */
function sequence(...codes: string[]): CodeGenerator {
  let i = 0;
  return { generate: () => codes[Math.min(i++, codes.length - 1)]! };
}

const NOW = new Date("2026-01-01T10:00:00Z");

function setup(codes: string[] = ["aaaaaaa", "bbbbbbb", "ccccccc"]) {
  const repository = new InMemoryUrlRepository();
  const useCase = new ShortenUrl(repository, sequence(...codes), {
    now: () => NOW,
    blockedHosts: ["short.test"],
  });
  return { repository, useCase };
}

describe("ShortenUrl", () => {
  it("stores the URL under a generated code", async () => {
    const { useCase } = setup();

    const url = await useCase.execute("https://example.com/page");

    expect(url.code).toBe("aaaaaaa");
    expect(url.originalUrl).toBe("https://example.com/page");
    expect(url.clickCount).toBe(0);
    expect(url.lastClickedAt).toBeNull();
    expect(url.createdAt).toEqual(NOW);
  });

  it("returns the existing link when the same URL is shortened twice", async () => {
    const { useCase, repository } = setup();

    const first = await useCase.execute("https://example.com/page");
    const second = await useCase.execute("https://example.com/page");

    expect(second.id).toBe(first.id);
    expect(second.code).toBe(first.code);
    expect((await repository.list({ limit: 10, offset: 0 })).total).toBe(1);
  });

  it("treats equivalent URLs as the same link", async () => {
    const { useCase } = setup();

    const first = await useCase.execute("HTTPS://Example.com");
    const second = await useCase.execute("example.com/");

    expect(second.id).toBe(first.id);
  });

  it("gives different URLs different codes", async () => {
    const { useCase } = setup();

    const a = await useCase.execute("https://example.com");
    const b = await useCase.execute("https://example2.com");

    expect(a.code).not.toBe(b.code);
  });

  it("retries with a new code when the generated one is already taken", async () => {
    // Both URLs draw "aaaaaaa" first; the second one must fall through to "bbbbbbb".
    const { useCase } = setup(["aaaaaaa", "aaaaaaa", "bbbbbbb"]);

    const a = await useCase.execute("https://example.com");
    const b = await useCase.execute("https://example2.com");

    expect(a.code).toBe("aaaaaaa");
    expect(b.code).toBe("bbbbbbb");
  });

  it("never overwrites an existing link on collision", async () => {
    const { useCase } = setup(["aaaaaaa", "aaaaaaa", "bbbbbbb"]);

    await useCase.execute("https://example.com");
    await useCase.execute("https://example2.com");
    const again = await useCase.execute("https://example.com");

    expect(again.originalUrl).toBe("https://example.com/");
    expect(again.code).toBe("aaaaaaa");
  });

  it("gives up with CodeGenerationError after maxAttempts collisions", async () => {
    const repository = new InMemoryUrlRepository();
    const useCase = new ShortenUrl(repository, sequence("aaaaaaa"), {
      maxAttempts: 3,
    });
    await useCase.execute("https://example.com");

    await expect(useCase.execute("https://example2.com")).rejects.toBeInstanceOf(
      CodeGenerationError,
    );
  });

  it("returns the winner when another request stored the same URL concurrently", async () => {
    const winner = await new InMemoryUrlRepository().create({
      originalUrl: "https://example.com/",
      code: "zzzzzzz",
      createdAt: NOW,
    });
    if (winner.status !== "created") throw new Error("setup failed");

    // Simulates the race: the lookup misses, but the insert hits the unique original_url.
    const racing: UrlRepository = {
      findByOriginalUrl: async () => null,
      create: async (): Promise<CreateResult> => ({
        status: "original_exists",
        url: winner.url,
      }),
      recordClick: async () => null,
      list: async () => ({ items: [], total: 0 }),
    };
    const useCase = new ShortenUrl(racing, sequence("aaaaaaa"));

    const url = await useCase.execute("https://example.com");

    expect(url.code).toBe("zzzzzzz");
  });

  it("rejects invalid URLs without touching the repository", async () => {
    const { useCase, repository } = setup();

    await expect(useCase.execute("javascript:alert(1)")).rejects.toBeInstanceOf(
      InvalidUrlError,
    );
    await expect(useCase.execute("")).rejects.toBeInstanceOf(InvalidUrlError);
    expect((await repository.list({ limit: 10, offset: 0 })).total).toBe(0);
  });

  it("refuses to shorten links to its own host (redirect loops)", async () => {
    const { useCase } = setup();

    await expect(
      useCase.execute("https://SHORT.test/s/aB3xK9q"),
    ).rejects.toMatchObject({ reason: "SELF_REFERENCE" });
  });
});
