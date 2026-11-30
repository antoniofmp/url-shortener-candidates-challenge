import {
  CodeGenerationError,
  InvalidUrlError,
  UrlNotFoundError,
  type ShortenedUrl,
} from "@url-shortener/engine";
import { container } from "~/container.server";
import type { LinkListView, LinkView } from "./link-view";

/**
 * Presentation layer between the routes and the engine's use cases:
 *  - maps domain entities to UI view models
 *  - maps domain errors to user-facing messages / HTTP statuses
 * It is `.server` so the engine (which uses node:crypto) never reaches the browser bundle.
 */

export type CreateLinkResult =
  | { ok: true; link: LinkView }
  | { ok: false; status: number; message: string };

export async function createShortLink(rawUrl: unknown): Promise<CreateLinkResult> {
  if (typeof rawUrl !== "string") {
    return { ok: false, status: 400, message: "Please enter a URL." };
  }

  try {
    const url = await container.shortenUrl.execute(rawUrl);
    return { ok: true, link: toLinkView(url) };
  } catch (error) {
    if (error instanceof InvalidUrlError) {
      return { ok: false, status: 400, message: error.message };
    }
    if (error instanceof CodeGenerationError) {
      return { ok: false, status: 503, message: error.message };
    }
    // Unknown failure: log the details, show the user a generic message (no leaks).
    console.error("Unexpected error while shortening a URL:", error);
    return {
      ok: false,
      status: 500,
      message: "Something went wrong on our side. Please try again in a moment.",
    };
  }
}

/** Resolves a short code to its destination and records the click. `null` = not found. */
export async function resolveLink(code: string): Promise<string | null> {
  try {
    const url = await container.resolveShortCode.execute(code);
    return url.originalUrl;
  } catch (error) {
    if (error instanceof UrlNotFoundError) return null;
    throw error;
  }
}

export async function listLinks(page: number): Promise<LinkListView> {
  const result = await container.listUrls.execute({ page });
  return {
    items: result.items.map(toLinkView),
    page: result.page,
    pageSize: result.pageSize,
    total: result.total,
    totalPages: result.totalPages,
  };
}

function toLinkView(url: ShortenedUrl): LinkView {
  return {
    code: url.code,
    shortUrl: container.shortUrlFor(url.code),
    originalUrl: url.originalUrl,
    clickCount: url.clickCount,
    createdAt: url.createdAt.toISOString(),
    lastClickedAt: url.lastClickedAt?.toISOString() ?? null,
  };
}
