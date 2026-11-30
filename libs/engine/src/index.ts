// Domain
export type { ShortenedUrl } from "./domain/shortened-url";
export { OriginalUrl, MAX_URL_LENGTH } from "./domain/original-url";
export {
  ShortCode,
  SHORT_CODE_ALPHABET,
  SHORT_CODE_LENGTH,
} from "./domain/short-code";
export {
  DomainError,
  InvalidUrlError,
  UrlNotFoundError,
  CodeGenerationError,
  type InvalidUrlReason,
} from "./domain/errors";

// Application
export type {
  CodeGenerator,
  CreateResult,
  ListOptions,
  NewShortenedUrl,
  Page,
  UrlRepository,
} from "./application/ports";
export { ShortenUrl, type ShortenUrlOptions } from "./application/shorten-url";
export { ResolveShortCode } from "./application/resolve-short-code";
export {
  ListUrls,
  DEFAULT_PAGE_SIZE,
  type ListUrlsInput,
  type ListUrlsOutput,
} from "./application/list-urls";

// Infrastructure (framework-free adapters; the Prisma adapter lives in the web app)
export { CryptoCodeGenerator } from "./infrastructure/crypto-code-generator";
export { InMemoryUrlRepository } from "./infrastructure/in-memory-url-repository";
