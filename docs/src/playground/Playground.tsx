import { createRouter, RouterProvider } from "@tanstack/react-router";

import { routeTree } from "./routeTree.gen";

/** The path the docs site serves the playground under. */
export const PLAYGROUND_BASE_PATH = "/playground";

const router = createRouter({
  routeTree,
  basepath: PLAYGROUND_BASE_PATH,
  // Astro writes each playground page as <path>/index.html, which hosts serve at <path>/. Links
  // end with a slash as well, so a refresh lands on the same URL the app linked to.
  trailingSlash: "always",
  defaultPreload: "intent",
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

/**
 * The whole playground. src/pages/playground/[...path].astro renders it in the browser only; the
 * router reads the URL and shows the matching page.
 */
export function Playground() {
  return <RouterProvider router={router} />;
}
