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
import { Command } from "@cmdi/radix"; // or '@cmdi/base-ui'

function MyCommandPalette() {
  return (
    <Command>
      <Command.Input placeholder="Type a command..." />
      <Command.List>
        <Command.Empty>No results found.</Command.Empty>
        <Command.Group heading="Actions">
          <Command.Item
            value="copy"
            keywords={["duplicate", "clipboard"]}
            onSelect={() => console.log("Copy")}
          >
            Copy
          </Command.Item>
          <Command.Item value="paste">Paste</Command.Item>
        </Command.Group>
        <Command.Separator />
        <Command.Group heading="Settings">
          <Command.Item value="settings">Settings</Command.Item>
          <Command.Item value="profile">Profile</Command.Item>
        </Command.Group>
      </Command.List>
    </Command>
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
