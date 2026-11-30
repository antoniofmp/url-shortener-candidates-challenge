/** A persisted short link and its statistics. */
export interface ShortenedUrl {
  readonly id: number;
  readonly originalUrl: string;
  /** Only the code (e.g. "aB3xK9q"); the public link is built from `PUBLIC_URL` + code. */
  readonly code: string;
  readonly createdAt: Date;
  readonly lastClickedAt: Date | null;
  readonly clickCount: number;
}
