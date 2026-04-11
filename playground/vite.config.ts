import { join } from "node:path";

import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const rootOfRepository = new URL("../", import.meta.url).pathname;

const config = defineConfig({
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    viteReact(),
  ],
  resolve: {
    tsconfigPaths: true,
    alias: {
      "@cmdi/base-ui": join(rootOfRepository, "packages/base-ui/src/index.tsx"),
      "@cmdi/radix": join(rootOfRepository, "packages/radix/src/index.tsx"),
      "@cmdi/core": join(rootOfRepository, "packages/core/src/index.ts"),
    },
  },
});

export default config;
