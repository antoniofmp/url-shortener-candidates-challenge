import type { PrismaClient, Url } from "@prisma/client";
import type {
  CreateResult,
  ListOptions,
  NewShortenedUrl,
  Page,
  ShortenedUrl,
  UrlRepository,
} from "@url-shortener/engine";

/**
 * Prisma/SQLite adapter for the engine's `UrlRepository` port.
 *
 * It lives in the web app (not in the engine library) on purpose: Prisma ships a native
 * query engine that must be a real runtime dependency of the server that uses it, while
 * the engine library is bundled into the server build as plain source.
 */
export class PrismaUrlRepository implements UrlRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByOriginalUrl(originalUrl: string): Promise<ShortenedUrl | null> {
    const row = await this.prisma.url.findUnique({ where: { originalUrl } });
    return row ? toEntity(row) : null;
  }

  async create(input: NewShortenedUrl): Promise<CreateResult> {
    try {
      const row = await this.prisma.url.create({
        data: {
          originalUrl: input.originalUrl,
          shortenedUrl: input.code,
          createdAt: input.createdAt,
        },
      });
      return { status: "created", url: toEntity(row) };
    } catch (error) {
      // P2002 = unique constraint violation. Translate it into data the use case understands.
      if (!hasPrismaCode(error, "P2002")) throw error;

      const existing = await this.findByOriginalUrl(input.originalUrl);
      return existing
        ? { status: "original_exists", url: existing }
        : { status: "code_taken" };
    }
  }

  async recordClick(code: string, at: Date): Promise<ShortenedUrl | null> {
    try {
      // One UPDATE statement: `click_count = click_count + 1` is atomic in the database,
      // so concurrent clicks never overwrite each other (no read-modify-write in JS).
      const row = await this.prisma.url.update({
        where: { shortenedUrl: code },
        data: { clickCount: { increment: 1 }, lastClickedAt: at },
      });
      return toEntity(row);
    } catch (error) {
      // P2025 = record to update not found.
      if (hasPrismaCode(error, "P2025")) return null;
      throw error;
    }
  }

  async list({ limit, offset }: ListOptions): Promise<Page<ShortenedUrl>> {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.url.findMany({
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: limit,
        skip: offset,
      }),
      this.prisma.url.count(),
    ]);
    return { items: rows.map(toEntity), total };
  }
}

function toEntity(row: Url): ShortenedUrl {
  return {
    id: row.id,
    originalUrl: row.originalUrl,
    code: row.shortenedUrl,
    createdAt: row.createdAt,
    lastClickedAt: row.lastClickedAt,
    clickCount: row.clickCount,
  };
}

function hasPrismaCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === code
  );
}
