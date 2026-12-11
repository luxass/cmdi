import { fileURLToPath } from "node:url";

import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { defineConfig } from "astro/config";

function fromRepositoryRoot(path: string) {
  return fileURLToPath(new URL(`../${path}`, import.meta.url));
}

export default defineConfig({
  integrations: [
    starlight({
      title: "cmdi",
      description: "A vendor-agnostic command palette for React",
      customCss: ["./src/styles/demos.css", "./src/styles/home.css"],
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/luxass/cmdi" }],
      sidebar: [
        { label: "Playground", link: "/playground/" },
        {
          label: "Guide",
          items: [
            { label: "Installation", slug: "guide/installation" },
            { label: "Getting Started", slug: "guide/getting-started" },
            { label: "Basic Usage", slug: "guide/basic-usage" },
            { label: "Migration from cmdk + shadcn", slug: "guide/migrating-from-cmdk-shadcn" },
            { label: "Styling", slug: "guide/styling" },
          ],
        },
        {
          label: "API",
          items: [
            { label: "Command", slug: "api/command-root" },
            { label: "Dialog Composition", slug: "api/command-dialog" },
            { label: "Command Input", slug: "api/command-input" },
            { label: "Command List", slug: "api/command-list" },
            { label: "Command Item", slug: "api/command-item" },
            { label: "Command Group", slug: "api/command-group" },
            { label: "Command Empty", slug: "api/command-empty" },
            { label: "Command Separator", slug: "api/command-separator" },
            { label: "Command Loading", slug: "api/command-loading" },
            { label: "Command.Actions", slug: "api/command-actions" },
            { label: "useCommandActions", slug: "api/use-command-actions" },
            { label: "CommandProvider", slug: "api/command-provider" },
          ],
        },
        {
          label: "Adapters",
          items: [
            { label: "Radix UI", slug: "adapters/radix" },
            { label: "Base UI", slug: "adapters/base-ui" },
          ],
        },
      ],
    }),
    react(),
  ],
  vite: {
    plugins: [
      // The playground at /playground/: its routes, and its Tailwind styles.
      tanstackRouter({
        target: "react",
        autoCodeSplitting: true,
        routesDirectory: "./src/playground/routes",
        generatedRouteTree: "./src/playground/routeTree.gen.ts",
      }),
      tailwindcss(),
    ],
    resolve: {
      // The live demos and the playground run against the package sources. A docs build then does
      // not need the packages built first, and the dev server reloads when a package source changes.
      alias: {
        "@cmdi/base-ui": fromRepositoryRoot("packages/base-ui/src/index.tsx"),
        "@cmdi/radix": fromRepositoryRoot("packages/radix/src/index.tsx"),
        "@cmdi/core": fromRepositoryRoot("packages/core/src/index.ts"),
        // The playground's own imports, such as "@/lib/workspace-store".
        "@": fromRepositoryRoot("docs/src/playground"),
      },
      dedupe: ["react", "react-dom"],
    },
  },
});
