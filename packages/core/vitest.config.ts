import { defineProject } from "vitest/config";

export default defineProject({
  test: {
    environment: "happy-dom",
    globals: true,
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
    setupFiles: ["../../test/setup.ts"],
  },
});
