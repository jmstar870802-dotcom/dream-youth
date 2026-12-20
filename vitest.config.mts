import { fileURLToPath } from "url";
import { defineConfig } from "vitest/config";

const resolve = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: { "@": resolve("./src"), "server-only": resolve("./test/server-only.ts") },
  },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
});
