import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["src/test/setup.ts"],
    // relay/ はそのフォルダの設定で、tests/integration/ は test:integration で走らせる
    include: ["src/**/*.test.{ts,tsx}", "tests/scripts/**/*.test.ts", "tests/template/**/*.test.ts"],
  },
});
