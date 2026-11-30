import { PrismaClient } from "@prisma/client";
import {
  CryptoCodeGenerator,
  ListUrls,
  ResolveShortCode,
  ShortenUrl,
} from "@url-shortener/engine";
import { loadConfig, type AppConfig } from "./config.server";
import { PrismaUrlRepository } from "./infrastructure/prisma-url-repository.server";

/**
 * Composition root: the ONLY place that knows which concrete classes implement the
 * engine's ports. Routes receive ready-made use cases and never build dependencies or
 * read process.env themselves.
 */
export interface Container {
  config: AppConfig;
  shortenUrl: ShortenUrl;
  resolveShortCode: ResolveShortCode;
  listUrls: ListUrls;
  /** Public link for a code, e.g. https://sho.rt/s/aB3xK9q */
  shortUrlFor(code: string): string;
}

export function createContainer(config: AppConfig): Container {
  const prisma = new PrismaClient({
    datasources: { db: { url: config.databaseUrl } },
  });
  const repository = new PrismaUrlRepository(prisma);

  return {
    config,
    shortenUrl: new ShortenUrl(repository, new CryptoCodeGenerator(), {
      // Refuse links pointing at ourselves (would create redirect loops).
      blockedHosts: [new URL(config.publicUrl).host],
    }),
    resolveShortCode: new ResolveShortCode(repository),
    listUrls: new ListUrls(repository),
    shortUrlFor: (code) => `${config.publicUrl}/s/${code}`,
  };
}

// Built eagerly at import time => a bad configuration stops the server at startup.
// Cached on globalThis so dev-server hot reloads don't open a new DB client each time.
const globalCache = globalThis as unknown as { __urlShortener?: Container };

export const container: Container = (globalCache.__urlShortener ??=
  createContainer(loadConfig()));
