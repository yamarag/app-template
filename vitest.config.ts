import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // relay/ はそのフォルダの設定で、tests/integration/ は test:integration で走らせる
    include: ["src/**/*.test.ts", "tests/scripts/**/*.test.ts"],
  },
});
