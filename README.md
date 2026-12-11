# cmdi

A vendor-agnostic command palette library for React. Build command palettes with your choice of UI primitives.

- [Documentation](https://cmdi-docs.vercel.app)

## Packages

- **`@cmdi/core`** - Core state management and fuzzy search logic
- **`@cmdi/radix`** - Radix UI adapter
- **`@cmdi/base-ui`** - Base UI adapter

## Installation

Choose your preferred UI library:

```bash
# With Radix UI
npm install @cmdi/radix @radix-ui/react-dialog

# With Base UI
npm install @cmdi/base-ui @base-ui/react
```

cmdi requires React 19.

## Usage

```tsx
import { Command, Dialog, useCommandActions } from "@cmdi/radix"; // or '@cmdi/base-ui'
import { useEffect, useState } from "react";

const palette = "app";

function usePaletteShortcut(callback: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    function onKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      const isMetaK = event.metaKey && key === "k";
      const isCtrlK = event.ctrlKey && key === "k";

      if (!isMetaK && !isCtrlK) return;

      event.preventDefault();
      callback();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [callback, enabled]);
}

function AppCommandActions() {
  useCommandActions(palette, [
    {
      id: "copy-url",
      value: "Copy page URL",
      keywords: ["clipboard", "share"],
      onSelect: () => navigator.clipboard.writeText(window.location.href),
    },
  ]);

  return null;
}

function MyCommandPalette() {
  const [open, setOpen] = useState(false);

  usePaletteShortcut(() => setOpen(true), !open);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content>
          <Dialog.Title>Command palette</Dialog.Title>
          <Command palette={palette}>
            <AppCommandActions />
            <Command.Input placeholder="Type a command..." />
            <Command.List>
              <Command.Empty>No results found.</Command.Empty>
              <Command.Group heading="Actions">
                <Command.Item value="settings" onSelect={() => setOpen(false)}>
                  Settings
                </Command.Item>
              </Command.Group>
              <Command.Actions />
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

## Features

- **Headless core** - Compose the command primitives with your own dialog and styling
- **React 19** - Built for the latest React version
- **TypeScript** - Full type safety
- **Fast fuzzy search** - Built-in scoring algorithm with keyword support
- **Keyboard navigation** - Arrow keys, Enter to select, selected value control
- **Userland shortcuts** - Bring your own `Cmd/Ctrl+K` binding
- **Shadcn-friendly** - Drop the primitives into a wrapper file with minimal churn
- **Route-safe action registration** - Register commands by palette id without wrapping the app in context

## Development

```bash
# Install dependencies
pnpm install

# Run the docs at http://localhost:4321, with the playground at /playground/
pnpm dev

# Build all packages
pnpm build

# Run tests
pnpm test

# Type check
pnpm typecheck

# Lint
pnpm lint

# Format
pnpm format
```

## Deploying the docs

The docs site, with the playground at `/playground/`, is a static Astro build served by a Cloudflare Worker. `docs/cloudflare.config.ts` sets the Worker's name, domain and 404 page.

```bash
# Build the site and deploy it with the cf CLI (run `pnpm -C docs exec cf auth login` once first)
pnpm docs:deploy
```

## Releasing

A change that affects a published package needs a changeset. Run `pnpm release`, pick the packages and the bump, and commit the file it creates.

Pushing changesets to `main` opens a "version packages" pull request. Merging it stages the new versions on npm, where a maintainer approves them. The workflow then creates the tags and the GitHub releases. See `.github/workflows/release.yaml`.

## License

MIT
