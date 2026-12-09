# @cmdi/core

Headless command palette primitives for React: the store, the fuzzy search, and the unstyled components behind [cmdi](https://github.com/luxass/cmdi).

Most apps should install an adapter instead. An adapter re-exports everything in this package together with a dialog:

- [`@cmdi/radix`](https://www.npmjs.com/package/@cmdi/radix) for Radix UI
- [`@cmdi/base-ui`](https://www.npmjs.com/package/@cmdi/base-ui) for Base UI

Use `@cmdi/core` directly when you bring your own dialog, or when the palette is not inside a dialog.

## Installation

```bash
npm install @cmdi/core
```

Requires React 19.

## Usage

```tsx
import { Command } from "@cmdi/core";

export function Palette() {
  return (
    <Command label="Command palette">
      <Command.Input placeholder="Type a command or search..." />
      <Command.List>
        <Command.Empty>No results found.</Command.Empty>
        <Command.Group heading="Navigation">
          <Command.Item onSelect={() => console.log("home")}>Go home</Command.Item>
          <Command.Item keywords={["preferences"]} onSelect={() => console.log("settings")}>
            Settings
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command>
  );
}
```

The components ship without styles. Target the `cmd-*` attributes, for example `[cmd-item][data-selected="true"]`.

While the user types, results are shown best match first. When the search is empty, items appear in the order you wrote them.

## Registering actions from anywhere

Give the palette an id, then register actions for it from any component. The actions appear where `<Command.Actions />` is rendered and disappear when the registering component unmounts.

```tsx
import { Command, useCommandActions } from "@cmdi/core";

function SettingsRoute() {
  useCommandActions("app", [{ value: "Reset settings", onSelect: () => console.log("reset") }]);

  return null;
}

function Palette() {
  return (
    <Command palette="app">
      <Command.Input />
      <Command.List>
        <Command.Actions />
      </Command.List>
    </Command>
  );
}
```

## License

MIT
