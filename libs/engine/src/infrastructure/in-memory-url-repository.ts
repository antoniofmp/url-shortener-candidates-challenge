import type {
  CreateResult,
  ListOptions,
  NewShortenedUrl,
  Page,
  UrlRepository,
} from "../application/ports";
import type { ShortenedUrl } from "../domain/shortened-url";

/**
 * Map-backed repository that mimics the unique constraints of the real database.
 * Used by unit tests (and handy for quick experiments); NOT used in the running app.
 */
export class InMemoryUrlRepository implements UrlRepository {
  private rows: ShortenedUrl[] = [];
  private nextId = 1;

  async findByOriginalUrl(originalUrl: string): Promise<ShortenedUrl | null> {
    return this.rows.find((row) => row.originalUrl === originalUrl) ?? null;
  }

  async create(input: NewShortenedUrl): Promise<CreateResult> {
    const sameOriginal = this.rows.find(
      (row) => row.originalUrl === input.originalUrl,
    );
    if (sameOriginal) return { status: "original_exists", url: sameOriginal };

    if (this.rows.some((row) => row.code === input.code)) {
      return { status: "code_taken" };
    }

    const url: ShortenedUrl = {
      id: this.nextId++,
      originalUrl: input.originalUrl,
      code: input.code,
      createdAt: input.createdAt,
      lastClickedAt: null,
      clickCount: 0,
    };
    this.rows.push(url);
    return { status: "created", url };
  }

  async recordClick(code: string, at: Date): Promise<ShortenedUrl | null> {
    const index = this.rows.findIndex((row) => row.code === code);
    if (index === -1) return null;

    const updated: ShortenedUrl = {
      ...this.rows[index]!,
      clickCount: this.rows[index]!.clickCount + 1,
      lastClickedAt: at,
    };
    this.rows[index] = updated;
    return updated;
  }

  async list({ limit, offset }: ListOptions): Promise<Page<ShortenedUrl>> {
    const newestFirst = [...this.rows].sort(
      (a, b) =>
        b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id,
    );
    return {
      items: newestFirst.slice(offset, offset + limit),
      total: this.rows.length,
    };
  }
}
