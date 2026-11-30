export interface AppConfig {
  /** Public origin used to build short links, without trailing slash. */
  publicUrl: string;
  /** Prisma SQLite connection string, e.g. `file:./dev.db` or `file:/data/app.db`. */
  databaseUrl: string;
}

export class ConfigError extends Error {
  constructor(problems: string[]) {
    super(
      `Invalid configuration:\n${problems.map((p) => `  - ${p}`).join("\n")}\n` +
        "Copy .env.example to .env (local) or set the variables in docker-compose.yml.",
    );
    this.name = "ConfigError";
  }
}

/**
 * Reads and validates the environment ONCE. Throws (so the server refuses to boot) instead
 * of letting a missing variable turn into links like "undefined/s/abc".
 * It is a pure function of `env`, so it is trivial to test; nothing else reads process.env.
 */
export function loadConfig(
  env: Record<string, string | undefined> = process.env,
): AppConfig {
  const problems: string[] = [];

  const publicUrl = parsePublicUrl(env.PUBLIC_URL, problems);

  const databaseUrl = env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    problems.push("DATABASE_URL is required (e.g. file:./dev.db).");
  } else if (!databaseUrl.startsWith("file:")) {
    problems.push('DATABASE_URL must be a SQLite URL starting with "file:".');
  }

  if (problems.length > 0 || !publicUrl || !databaseUrl) {
    throw new ConfigError(problems);
  }

  return { publicUrl, databaseUrl };
}

function parsePublicUrl(
  raw: string | undefined,
  problems: string[],
): string | undefined {
  const value = raw?.trim();
  if (!value) {
    problems.push("PUBLIC_URL is required (e.g. http://localhost:5173).");
    return undefined;
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    problems.push(`PUBLIC_URL is not a valid URL: "${value}".`);
    return undefined;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    problems.push("PUBLIC_URL must start with http:// or https://.");
    return undefined;
  }

  return url.href.replace(/\/+$/, "");
}
