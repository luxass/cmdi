import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      "packages/*",
      {
        test: {
          name: "registry",
          environment: "node",
          include: ["docs/scripts/*.test.mjs"],
        },
      },
    ],
  },
});
