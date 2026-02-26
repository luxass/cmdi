import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";
import tsconfigPaths from "vite-tsconfig-paths";

import { tanstackRouter } from "@tanstack/router-plugin/vite";

import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { join } from "node:path";

const rootOfRepository = new URL("../", import.meta.url).pathname;

console.log("Root of repository:", rootOfRepository);

const config = defineConfig({
  plugins: [
    devtools(),
    tsconfigPaths({ projects: ["./tsconfig.json"] }),
    tailwindcss(),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    viteReact(),
  ],
  resolve: {
    alias: {
      "@cmdi/base-ui": join(rootOfRepository, "packages/base-ui/src/index.tsx"),
      "@cmdi/radix": join(rootOfRepository, "packages/radix/src/index.tsx"),
      "@cmdi/core": join(rootOfRepository, "packages/core/src/index.ts"),
    },
  }
});

export default config;
