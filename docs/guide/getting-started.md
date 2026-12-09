# Getting Started

Build a headless command palette with `Command`, then place it inside your dialog library.

## Quick Start

Choose an adapter:

```bash
pnpm add @cmdi/radix
```

or:

```bash
pnpm add @cmdi/base-ui
```

## First Palette

```tsx
import { Command, Dialog } from "@cmdi/radix";
import { useEffect, useState } from "react";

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

export function AppCommandMenu() {
  const [open, setOpen] = useState(false);

  usePaletteShortcut(() => setOpen(true), !open);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content>
          <Dialog.Title>Command palette</Dialog.Title>
          <Command>
            <Command.Input placeholder="Type a command..." />
            <Command.List>
              <Command.Empty>No results found.</Command.Empty>
              <Command.Group heading="Suggestions">
                <Command.Item value="profile" onSelect={() => setOpen(false)}>
                  Profile
                </Command.Item>
                <Command.Item value="billing" onSelect={() => setOpen(false)}>
                  Billing
                </Command.Item>
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

## Adding Registered Actions

Use registered actions when commands come from routes, features, or plugins instead of inline JSX.

```tsx
import { Command, Dialog, useCommandActions } from "@cmdi/radix";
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

function AppActions() {
  useCommandActions(palette, [
    {
      id: "app.copy-url",
      value: "Copy page URL",
      keywords: ["clipboard", "share"],
      onSelect: () => navigator.clipboard.writeText(window.location.href),
    },
  ]);

  return null;
}

export function AppCommandMenu() {
  const [open, setOpen] = useState(false);

  usePaletteShortcut(() => setOpen(true), !open);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content>
          <Dialog.Title>Command palette</Dialog.Title>
          <Command palette={palette}>
            <AppActions />
            <Command.Input placeholder="Type a command..." />
            <Command.List>
              <Command.Empty>No results found.</Command.Empty>
              <Command.Actions />
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

## Important Rules

- root `value` and `onValueChange` control the selected item value, matching `cmdk`
- `Command.Input` owns the search string
- `cmdi` does not ship keyboard shortcut hooks; bind `Cmd/Ctrl+K` in userland
- registered actions render only where you place `Command.Actions`
- use `palette` only when actions need to be shared outside the palette subtree

## What's Next?

- **[Basic Usage](/guide/basic-usage)** - Learn the full component model
- **[Migration from cmdk + shadcn](/guide/migrating-from-cmdk-shadcn)** - Port an existing shadcn command menu
- **[Command API](/api/command-root)** - Root props and selection control
- **[useCommandActions](/api/use-command-actions)** - Route-safe action registration
