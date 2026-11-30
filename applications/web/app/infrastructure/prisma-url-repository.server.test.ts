import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PrismaUrlRepository } from "./prisma-url-repository.server";

/**
 * Integration test: runs the REAL migration (prisma/migrations) against a throwaway
 * SQLite file, so it also proves the schema and the unique constraints behave as the
 * use cases assume.
 */
const webDir = fileURLToPath(new URL("../../", import.meta.url));
const schemaPath = path.resolve(webDir, "prisma/schema.prisma");
const prismaBin = path.join(webDir, "node_modules", ".bin", "prisma");

let tempDir: string;
let prisma: PrismaClient;
let repository: PrismaUrlRepository;

const at = (minutes: number) => new Date(Date.UTC(2026, 0, 1, 0, minutes));

beforeAll(() => {
  tempDir = mkdtempSync(path.join(tmpdir(), "url-shortener-test-"));
  const databaseUrl = `file:${path.join(tempDir, "test.db")}`;

  execFileSync(prismaBin, ["migrate", "deploy", "--schema", schemaPath], {
    cwd: webDir,
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: "pipe",
  });

  prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
  repository = new PrismaUrlRepository(prisma);
}, 120_000);

afterAll(async () => {
  await prisma?.$disconnect();
  if (tempDir) rmSync(tempDir, { recursive: true, force: true });
});

beforeEach(async () => {
  await prisma.url.deleteMany();
});

describe("PrismaUrlRepository", () => {
  it("creates a link with zero clicks", async () => {
    const result = await repository.create({
      originalUrl: "https://example.com/",
      code: "aaaaaaa",
      createdAt: at(0),
    });

    expect(result.status).toBe("created");
    if (result.status !== "created") return;
    expect(result.url).toMatchObject({
      originalUrl: "https://example.com/",
      code: "aaaaaaa",
      clickCount: 0,
      lastClickedAt: null,
    });
    expect(result.url.createdAt).toEqual(at(0));
  });

  it("reports code_taken instead of overwriting a link that uses the same code", async () => {
    await repository.create({
      originalUrl: "https://example.com/",
      code: "aaaaaaa",
      createdAt: at(0),
    });

    const result = await repository.create({
      originalUrl: "https://example2.com/",
      code: "aaaaaaa",
      createdAt: at(1),
    });

    expect(result).toEqual({ status: "code_taken" });
    const original = await repository.findByOriginalUrl("https://example.com/");
    expect(original?.code).toBe("aaaaaaa");
    expect(await repository.findByOriginalUrl("https://example2.com/")).toBeNull();
  });

  it("reports original_exists when the same URL is stored twice", async () => {
    await repository.create({
      originalUrl: "https://example.com/",
      code: "aaaaaaa",
      createdAt: at(0),
    });

    const result = await repository.create({
      originalUrl: "https://example.com/",
      code: "bbbbbbb",
      createdAt: at(1),
    });

    expect(result.status).toBe("original_exists");
    if (result.status !== "original_exists") return;
    expect(result.url.code).toBe("aaaaaaa");
  });

  it("finds links by original URL", async () => {
    await repository.create({
      originalUrl: "https://example.com/",
      code: "aaaaaaa",
      createdAt: at(0),
    });

    expect((await repository.findByOriginalUrl("https://example.com/"))?.code).toBe(
      "aaaaaaa",
    );
    expect(await repository.findByOriginalUrl("https://nope.com/")).toBeNull();
  });

  it("records a click: increments the counter and sets lastClickedAt", async () => {
    await repository.create({
      originalUrl: "https://example.com/",
      code: "aaaaaaa",
      createdAt: at(0),
    });

    const first = await repository.recordClick("aaaaaaa", at(5));
    const second = await repository.recordClick("aaaaaaa", at(9));

    expect(first?.clickCount).toBe(1);
    expect(second?.clickCount).toBe(2);
    expect(second?.lastClickedAt).toEqual(at(9));
  });

  it("does not lose clicks when many arrive concurrently", async () => {
    await repository.create({
      originalUrl: "https://example.com/",
      code: "aaaaaaa",
      createdAt: at(0),
    });

    await Promise.all(
      Array.from({ length: 25 }, () => repository.recordClick("aaaaaaa", at(1))),
    );

    const stored = await repository.findByOriginalUrl("https://example.com/");
    expect(stored?.clickCount).toBe(25);
  });

  it("returns null when recording a click for an unknown code", async () => {
    expect(await repository.recordClick("zzzzzzz", at(1))).toBeNull();
  });

  it("lists newest first with pagination and total", async () => {
    for (let i = 0; i < 5; i++) {
      await repository.create({
        originalUrl: `https://example.com/${i}`,
        code: String(i).padStart(7, "0"),
        createdAt: at(i),
      });
    }

    const firstPage = await repository.list({ limit: 2, offset: 0 });
    const lastPage = await repository.list({ limit: 2, offset: 4 });

    expect(firstPage.total).toBe(5);
    expect(firstPage.items.map((u) => u.originalUrl)).toEqual([
      "https://example.com/4",
      "https://example.com/3",
    ]);
    expect(lastPage.items.map((u) => u.originalUrl)).toEqual([
      "https://example.com/0",
    ]);
  });
});
