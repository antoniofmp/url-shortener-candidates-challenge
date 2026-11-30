import { describe, expect, it } from "vitest";
import { InMemoryUrlRepository } from "../infrastructure/in-memory-url-repository";
import { ListUrls } from "./list-urls";

async function setup(count: number) {
  const repository = new InMemoryUrlRepository();
  for (let i = 0; i < count; i++) {
    await repository.create({
      originalUrl: `https://example.com/${i}`,
      code: String(i).padStart(7, "0"),
      createdAt: new Date(Date.UTC(2026, 0, 1, 0, i)),
    });
  }
  return new ListUrls(repository);
}

describe("ListUrls", () => {
  it("lists newest first", async () => {
    const useCase = await setup(3);

    const { items } = await useCase.execute();

    expect(items.map((u) => u.originalUrl)).toEqual([
      "https://example.com/2",
      "https://example.com/1",
      "https://example.com/0",
    ]);
  });

  it("paginates and reports totals", async () => {
    const useCase = await setup(25);

    const page3 = await useCase.execute({ page: 3, pageSize: 10 });

    expect(page3.items).toHaveLength(5);
    expect(page3.total).toBe(25);
    expect(page3.totalPages).toBe(3);
    expect(page3.page).toBe(3);
  });

  it("falls back to sane values for bad input", async () => {
    const useCase = await setup(2);

    const result = await useCase.execute({ page: -4, pageSize: Number.NaN });

    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(10);
  });

  it("returns an empty first page when there are no links", async () => {
    const useCase = await setup(0);

    const result = await useCase.execute();

    expect(result.items).toEqual([]);
    expect(result.totalPages).toBe(1);
  });
});
