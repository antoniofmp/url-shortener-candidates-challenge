import type { ShortenedUrl } from "../domain/shortened-url";

export interface NewShortenedUrl {
  originalUrl: string;
  code: string;
  createdAt: Date;
}

/**
 * Outcome of `UrlRepository.create`. Expressed as data (not as a thrown DB error) so the
 * use case never has to know about SQL constraint violations.
 */
export type CreateResult =
  | { status: "created"; url: ShortenedUrl }
  /** Another request stored the same original URL first (unique `original_url`). */
  | { status: "original_exists"; url: ShortenedUrl }
  /** The generated code is already used by a different URL (unique `shortened_url`). */
  | { status: "code_taken" };

export interface ListOptions {
  limit: number;
  offset: number;
}

export interface Page<T> {
  items: T[];
  total: number;
}

/** Port: what the application needs from persistence. Implemented in infrastructure. */
export interface UrlRepository {
  findByOriginalUrl(originalUrl: string): Promise<ShortenedUrl | null>;
  create(input: NewShortenedUrl): Promise<CreateResult>;
  /**
   * Atomically increments the click counter, sets `lastClickedAt` and returns the updated
   * row, or `null` when the code does not exist. A single statement avoids lost updates
   * when several visitors click at the same time.
   */
  recordClick(code: string, at: Date): Promise<ShortenedUrl | null>;
  /** Newest first. */
  list(options: ListOptions): Promise<Page<ShortenedUrl>>;
}

/** Port: source of candidate short codes. */
export interface CodeGenerator {
  generate(): string;
}
