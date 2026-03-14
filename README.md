# cmdi

A vendor-agnostic command palette library for React. Build command palettes with your choice of UI primitives.

## Packages

- **`@cmdi/core`** - Core state management and fuzzy search logic
- **`@cmdi/radix`** - Radix UI adapter
- **`@cmdi/base-ui`** - Base UI adapter

## Installation

Choose your preferred UI library:

```bash
# With Radix UI
npm install @cmdi/radix

# With Base UI
npm install @cmdi/base-ui
```

## Usage

```tsx
import { Command, useCommandActions, useCommandShortcutDefault } from "@cmdi/radix"; // or '@cmdi/base-ui'

const palette = "app";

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

  useCommandShortcutDefault(() => setOpen(true), !open);

  return (
    <Command.Dialog palette={palette} open={open} onOpenChange={setOpen}>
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
    </Command.Dialog>
  );
}
```

## Features

- **Vendor agnostic** - Use Radix UI, Base UI, or any other headless UI library
- **React 19** - Built for the latest React version
- **TypeScript** - Full type safety
- **Fast fuzzy search** - Built-in scoring algorithm with keyword support
- **Keyboard navigation** - Arrow keys, Enter to select
- **Accessible** - Built on top of accessible UI primitives
- **Route-safe action registration** - Register commands by palette id without wrapping the app in context

## Development

```bash
# Install dependencies
pnpm install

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

## License

MIT
