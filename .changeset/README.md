# Changesets

This folder holds the changesets of this repository. A changeset is a small Markdown file that names
the packages a change affects, the kind of version bump, and the text for the changelog.

To add one, run `pnpm release` and commit the file it creates with your change.

The three published packages (`@cmdi/core`, `@cmdi/radix` and `@cmdi/base-ui`) always share one
version, so a changeset for any of them bumps all three.

For how changesets become a release, see the
[Changesets documentation](https://github.com/changesets/changesets) and
`.github/workflows/release.yaml`.
