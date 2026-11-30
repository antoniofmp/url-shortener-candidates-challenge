import { describe, expect, it } from "vitest";
import { UrlNotFoundError } from "../domain/errors";
import { InMemoryUrlRepository } from "../infrastructure/in-memory-url-repository";
import type { UrlRepository } from "./ports";
import { ResolveShortCode } from "./resolve-short-code";

const CREATED = new Date("2026-01-01T10:00:00Z");
const CLICKED = new Date("2026-01-02T12:30:00Z");

async function setup() {
  const repository = new InMemoryUrlRepository();
  await repository.create({
    originalUrl: "https://example.com/",
    code: "aB3xK9q",
    createdAt: CREATED,
  });
  return { repository, useCase: new ResolveShortCode(repository, () => CLICKED) };
}

describe("ResolveShortCode", () => {
  it("returns the destination and records the click", async () => {
    const { useCase } = await setup();

    const url = await useCase.execute("aB3xK9q");

    expect(url.originalUrl).toBe("https://example.com/");
    expect(url.clickCount).toBe(1);
    expect(url.lastClickedAt).toEqual(CLICKED);
  });

  it("counts every click", async () => {
    const { useCase } = await setup();

    await useCase.execute("aB3xK9q");
    await useCase.execute("aB3xK9q");
    const url = await useCase.execute("aB3xK9q");

    expect(url.clickCount).toBe(3);
  });

  it("throws UrlNotFoundError for unknown codes", async () => {
    const { useCase } = await setup();

    await expect(useCase.execute("zzzzzzz")).rejects.toBeInstanceOf(
      UrlNotFoundError,
    );
  });

  it("throws UrlNotFoundError for malformed codes without querying storage", async () => {
    let calls = 0;
    const repository: UrlRepository = {
      findByOriginalUrl: async () => null,
      create: async () => ({ status: "code_taken" }),
      recordClick: async () => {
        calls++;
        return null;
      },
      list: async () => ({ items: [], total: 0 }),
    };
    const useCase = new ResolveShortCode(repository);

    await expect(useCase.execute("../etc/passwd")).rejects.toBeInstanceOf(
      UrlNotFoundError,
    );
    expect(calls).toBe(0);
  });
});
