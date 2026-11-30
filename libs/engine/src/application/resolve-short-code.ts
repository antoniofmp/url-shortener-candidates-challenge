import { UrlNotFoundError } from "../domain/errors";
import { ShortCode } from "../domain/short-code";
import type { ShortenedUrl } from "../domain/shortened-url";
import type { UrlRepository } from "./ports";

/**
 * Use case: a visitor opened a short link. Finds the destination and records the click
 * in one atomic repository call.
 */
export class ResolveShortCode {
  constructor(
    private readonly repository: UrlRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(code: string): Promise<ShortenedUrl> {
    // Cheap guard: malformed codes can never exist, so skip the database entirely.
    if (!ShortCode.isValid(code)) throw new UrlNotFoundError();

    const url = await this.repository.recordClick(code, this.now());
    if (!url) throw new UrlNotFoundError();

    return url;
  }
}
