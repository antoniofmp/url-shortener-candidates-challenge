import { CodeGenerationError, InvalidUrlError } from "../domain/errors";
import { OriginalUrl } from "../domain/original-url";
import type { ShortenedUrl } from "../domain/shortened-url";
import type { CodeGenerator, UrlRepository } from "./ports";

export interface ShortenUrlOptions {
  /** How many fresh codes to try before giving up. Collisions are astronomically rare. */
  maxAttempts?: number;
  /** Hosts (`host:port`) we refuse to shorten, i.e. our own, to avoid redirect loops. */
  blockedHosts?: string[];
  now?: () => Date;
}

/**
 * Use case: turn an arbitrary user input into a stored short link.
 *
 *  1. validate + normalise the URL            (domain value object)
 *  2. return the existing link if already shortened (de-duplication)
 *  3. otherwise draw a code and try to store it; if the DB says the code or the URL
 *     was taken in the meantime, handle it and retry.
 */
export class ShortenUrl {
  private readonly maxAttempts: number;
  private readonly blockedHosts: Set<string>;
  private readonly now: () => Date;

  constructor(
    private readonly repository: UrlRepository,
    private readonly codeGenerator: CodeGenerator,
    options: ShortenUrlOptions = {},
  ) {
    this.maxAttempts = options.maxAttempts ?? 5;
    this.blockedHosts = new Set(
      (options.blockedHosts ?? []).map((host) => host.toLowerCase()),
    );
    this.now = options.now ?? (() => new Date());
  }

  async execute(rawUrl: string): Promise<ShortenedUrl> {
    const original = OriginalUrl.parse(rawUrl);

    if (this.blockedHosts.has(original.host)) {
      throw new InvalidUrlError(
        "SELF_REFERENCE",
        "You can't shorten a link that points to this service.",
      );
    }

    const existing = await this.repository.findByOriginalUrl(original.value);
    if (existing) return existing;

    for (let attempt = 0; attempt < this.maxAttempts; attempt++) {
      const result = await this.repository.create({
        originalUrl: original.value,
        code: this.codeGenerator.generate(),
        createdAt: this.now(),
      });

      if (result.status === "created" || result.status === "original_exists") {
        return result.url;
      }
      // "code_taken": loop and draw another code.
    }

    throw new CodeGenerationError();
  }
}
