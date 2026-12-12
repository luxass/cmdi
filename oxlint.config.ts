import { defineConfig } from "oxlint";

export default defineConfig({
  // Registry templates resolve shadcn aliases in the project that installs them.
  ignorePatterns: ["docs/registry/**"],
  options: {
    typeAware: true,
    typeCheck: true,
  },
  plugins: ["unicorn", "typescript", "oxc"],
  categories: {
    correctness: "error",
    perf: "error",
    suspicious: "error",
  },
  rules: {
    "eslint/no-await-in-loop": "off",
    "unicorn/no-array-sort": "off",
    "no-console": ["error", { allow: ["error"] }],
    "no-shadow": "off",
    "typescript/no-unnecessary-boolean-literal-compare": "off",
    "typescript/no-unsafe-type-assertion": "off",
    curly: "off",
  },
  overrides: [
    {
      files: [".github/**/*", "**/scripts/**/*"],
      rules: {
        "no-console": "off",
      },
    },
  ],
});
