import { navigate } from "astro:transitions/client";

/** The path the docs site serves the playground under. */
export const PLAYGROUND_BASE_PATH = "/playground";

/** "/radix/" becomes "/playground/radix/". Paths end with a slash, like the pages Astro writes. */
export function playgroundPath(path: string): string {
  return `${PLAYGROUND_BASE_PATH}${path}`;
}

/** The Workspace page for one project. Projects are kept in memory, so the id is a query parameter. */
export function projectPath(projectId: string): string {
  return `${playgroundPath("/workspace/projects/")}?id=${encodeURIComponent(projectId)}`;
}

/**
 * Goes to a playground page the way a link click does: through Astro's client router, so the
 * in-memory Workspace state survives. Commands use this instead of setting location.href.
 */
export function goTo(path: string): void {
  void navigate(path);
}
