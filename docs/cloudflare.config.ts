import { defineConfig } from "cf/config";

/**
 * The Cloudflare Worker that serves the docs site, with the playground at /playground/.
 *
 * The site is fully static: `astro build` writes it to ./dist, and `cf deploy ./dist` uploads that
 * folder as an assets-only Worker with the settings below. There is no Worker code, so no
 * entrypoint. Deploy with `pnpm docs:deploy` from the repository root.
 */
export default defineConfig({
  worker: {
    name: "cmdi",
    compatibilityDate: "2026-12-01",
    domains: [
      // Production deploys from main.
      { hostname: "cmdi.luxass.dev", production: true, previews: false },
      // Preview builds from other branches and pull requests.
      { hostname: "previews.cmdi.luxass.dev", production: false, previews: true },
    ],
    // Setting domains turns off workers.dev; keep version and preview URLs on.
    previewUrls: true,
    assets: {
      // Astro writes 404.html; serve it for any address that has no page.
      notFoundHandling: "404-page",
    },
  },
});
