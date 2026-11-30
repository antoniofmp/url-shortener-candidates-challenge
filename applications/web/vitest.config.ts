import { defineConfig } from "vitest/config";

// Separate from vite.config.ts on purpose: that file loads the React Router plugin,
// which must not run inside the test runner.
export default defineConfig({
  test: {
    environment: "node",
    include: ["app/**/*.test.ts"],
  },
});
