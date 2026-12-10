---
title: "Radix UI Adapter"
description: "@cmdi/radix re-exports the headless cmdi command primitives and the Radix dialog primitives."
---

`@cmdi/radix` re-exports the headless `cmdi` command primitives and the Radix dialog primitives.

## Installation

```bash
pnpm add @cmdi/radix @radix-ui/react-dialog
```

## Usage

```tsx
import { Command, Dialog } from "@cmdi/radix";

function App() {
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content>
          <Dialog.Title>Command palette</Dialog.Title>
          <Command>
            <Command.Input placeholder="Search..." />
            <Command.List>
              <Command.Item value="hello">Hello</Command.Item>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

## Notes

- `Dialog` is `@radix-ui/react-dialog`, re-exported unchanged
- `Command` stays headless; the dialog shell is your Radix composition
- `cmdi` does not ship keyboard shortcut hooks
- pass `palette` to `Command` when using `useCommandActions()` across route boundaries
