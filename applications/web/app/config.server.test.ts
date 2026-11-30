import { describe, expect, it } from "vitest";
import { ConfigError, loadConfig } from "./config.server";

const valid = {
  PUBLIC_URL: "http://localhost:5173",
  DATABASE_URL: "file:./dev.db",
};

describe("loadConfig", () => {
  it("returns the validated values", () => {
    expect(loadConfig(valid)).toEqual({
      publicUrl: "http://localhost:5173",
      databaseUrl: "file:./dev.db",
    });
  });

  it("strips trailing slashes from PUBLIC_URL", () => {
    expect(loadConfig({ ...valid, PUBLIC_URL: "https://sho.rt//" }).publicUrl).toBe(
      "https://sho.rt",
    );
  });

  it("throws when PUBLIC_URL is missing", () => {
    expect(() => loadConfig({ DATABASE_URL: valid.DATABASE_URL })).toThrow(
      /PUBLIC_URL is required/,
    );
  });

  it("throws when PUBLIC_URL is not an http(s) URL", () => {
    expect(() => loadConfig({ ...valid, PUBLIC_URL: "not a url" })).toThrow(ConfigError);
    expect(() => loadConfig({ ...valid, PUBLIC_URL: "ftp://x.y" })).toThrow(
      /http:\/\/ or https:\/\//,
    );
  });

  it("throws when DATABASE_URL is missing or not a sqlite file URL", () => {
    expect(() => loadConfig({ PUBLIC_URL: valid.PUBLIC_URL })).toThrow(
      /DATABASE_URL is required/,
    );
    expect(() =>
      loadConfig({ ...valid, DATABASE_URL: "postgres://localhost/db" }),
    ).toThrow(/file:/);
  });

  it("reports every problem at once", () => {
    expect(() => loadConfig({})).toThrow(/PUBLIC_URL[\s\S]*DATABASE_URL/);
  });
});
