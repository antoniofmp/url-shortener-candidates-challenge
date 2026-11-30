/**
 * Domain errors. Each one carries a stable `code` so the delivery layer (web routes)
 * can map it to an HTTP status / form message without string matching.
 */
export abstract class DomainError extends Error {
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export type InvalidUrlReason =
  | "EMPTY"
  | "TOO_LONG"
  | "MALFORMED"
  | "INVALID_HOST"
  | "UNSUPPORTED_PROTOCOL"
  | "HAS_CREDENTIALS"
  | "SELF_REFERENCE";

export class InvalidUrlError extends DomainError {
  readonly code = "INVALID_URL";
  readonly reason: InvalidUrlReason;

  constructor(reason: InvalidUrlReason, message: string) {
    super(message);
    this.reason = reason;
  }
}

export class UrlNotFoundError extends DomainError {
  readonly code = "URL_NOT_FOUND";

  constructor() {
    super("We couldn't find a link for that short code.");
  }
}

/** Raised when we keep drawing codes that are already taken (practically never). */
export class CodeGenerationError extends DomainError {
  readonly code = "CODE_GENERATION_FAILED";

  constructor() {
    super("We couldn't generate a unique short code. Please try again.");
  }
}
