import { defineConfig } from "oxfmt";

export default defineConfig({
  singleQuote: false,
  quoteProps: "preserve",
  semi: true,
  sortPackageJson: true,
  // The TanStack router plugin rewrites this file in its own style on every build.
  ignorePatterns: ["docs/src/playground/routeTree.gen.ts"],
  sortImports: {
    groups: [
      ["type-import"],
      ["type-builtin", "value-builtin"],
      ["type-external", "value-external", "type-internal", "value-internal"],
      ["type-parent", "type-sibling", "type-index", "value-parent", "value-sibling", "value-index"],
      ["unknown"],
    ],
    newlinesBetween: true,
    order: "asc",
  },
});
