import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, ".") } },
  test: {
    environment: "node",
    globalSetup: "./tests/global-setup.mjs",
    env: { DATABASE_URL: "file:./test.db" },
    fileParallelism: false,
  },
});
