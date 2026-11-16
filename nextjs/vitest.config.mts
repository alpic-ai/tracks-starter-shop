import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    env: { DATABASE_URL: "file:./test.db", ADMIN_PASSWORD: "admin" },
    globalSetup: "./tests/global-setup.ts",
    setupFiles: "./tests/setup.ts",
    fileParallelism: false,
  },
});
