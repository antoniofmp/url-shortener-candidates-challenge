import type { ShortenedUrl } from "../domain/shortened-url";
import type { UrlRepository } from "./ports";

export const DEFAULT_PAGE_SIZE = 10;

export interface ListUrlsInput {
  page?: number;
  pageSize?: number;
}

export interface ListUrlsOutput {
  items: ShortenedUrl[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/** Use case: paginated list of links with their statistics, newest first. */
export class ListUrls {
  constructor(private readonly repository: UrlRepository) {}

  async execute(input: ListUrlsInput = {}): Promise<ListUrlsOutput> {
    const pageSize = clampInt(input.pageSize, 1, 100, DEFAULT_PAGE_SIZE);
    const requestedPage = clampInt(input.page, 1, Number.MAX_SAFE_INTEGER, 1);

    const { items, total } = await this.repository.list({
      limit: pageSize,
      offset: (requestedPage - 1) * pageSize,
    });

    return {
      items,
      page: requestedPage,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }
}

function clampInt(
  value: number | undefined,
  min: number,
  max: number,
  fallback: number,
): number {
  if (value === undefined || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}
