# Next Steps

## Before The First Release

One-time setup that only a maintainer can do. The release workflow is in place, but it cannot finish until these are done.

1. Make the repository public.
   - npm only accepts provenance from a public repository, and the release workflow stops on a private one.
2. Add yourself as required reviewer on the `npm-registry` and `release-approval` environments.
   - Both exist and are limited to `main`. GitHub refuses the reviewer rule while the repository is private.
3. Give the version job its GitHub App.
   - Install the release app on this repository.
   - Add `RELEASE_APP_ID` and `RELEASE_APP_PRIVATE_KEY` as secrets of the `release` environment.
4. Set up npm trusted publishing for `@cmdi/core`, `@cmdi/radix` and `@cmdi/base-ui`.
   - Repository `luxass/cmdi`, workflow `release.yaml`, environment `npm-registry`.
   - Allowed actions: `npm stage publish` only.
5. Deploy the docs to Cloudflare.
   - The docs are an Astro Starlight site in `docs/`, with live demos. `pnpm docs:build` writes `docs/dist`.
   - Pick the domain, set `site` in `docs/astro.config.ts`, and deploy with the `cf` CLI.
   - Then replace the `cmdi-docs.vercel.app` link in the README and in the repository's homepage field.
   - The playground is a local development and test app. It is not deployed.
6. Turn on code scanning once the repository is public, so the workflow security results are stored.

## How A Release Goes

1. Changesets on `main` make the Release workflow open a "version packages" pull request.
2. Merging it starts the publish job. Approve the `npm-registry` environment to stage the packages.
3. Approve each staged package on npm, in the order of the job summary.
4. Approve the `release-approval` environment. The workflow checks what npm serves, then creates the tags and the GitHub releases.

The changesets for 0.1.0 are already in `.changeset/`.

## Product

1. Let registered actions carry an icon, a shortcut, or a custom row.
   - They render as text only. This is the largest gap.
2. Group and order registered actions.
   - They share one block and appear in mount order.
3. Close the dialog after a command runs.
   - Commands do not know about the dialog. The Workspace demo does it with one click handler.
4. Sub-pages: a command that opens a second list.
5. Register all items of one render in a single store update.
   - Opening a palette still grows faster than its number of items: about 0.2 s for 1,000 and 0.8 s for 2,000.
6. Render the list on the server.
   - A palette no longer throws on a server, but it renders the empty state there. The items appear after hydration.
7. Keep the first row selected when commands register later.
   - The selection stays on the item that registered first, so a command that registers afterwards and renders above it is not selected.
8. Test with screen readers.
   - Roles and ARIA attributes are set, but no screen reader has been run against them.
9. Decide whether `@cmdi/radix` and `@cmdi/base-ui` stay thin re-export adapters.

## Tooling

1. Check type resolution from a consumer TypeScript project.
   - Only `import` and `require` at runtime have been checked against the packed tarballs.
2. Make test tasks package-oriented.
   - `@cmdi/core` has no `test` script; the root runs Vitest for all packages.
3. Remove unused playground dependencies.
   - Nothing imports `cmdk`, `radix-ui`, `class-variance-authority`, `@tanstack/react-devtools` or `@tanstack/react-router-devtools`.
4. Resolve the open `ws` security alert.
   - It comes from the TanStack devtools in the playground, not from the published packages.
5. Review the open Renovate pull requests.
