---
title: "Base UI Adapter"
description: "@cmdi/base-ui re-exports the headless cmdi command primitives and the Base UI dialog primitives."
---

`@cmdi/base-ui` re-exports the headless `cmdi` command primitives and the Base UI dialog primitives.

## Installation

```bash
pnpm add @cmdi/base-ui @base-ui/react
```

## Usage

```tsx
import { Command, Dialog } from "@cmdi/base-ui";

function App() {
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup>
          <Dialog.Title>Command palette</Dialog.Title>
          <Command>
            <Command.Input placeholder="Search..." />
            <Command.List>
              <Command.Item value="hello">Hello</Command.Item>
            </Command.List>
          </Command>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

## Notes

- `Dialog` is the `Dialog` export of `@base-ui/react`, re-exported unchanged
- `Command` stays headless; the dialog shell is your Base UI composition
- `cmdi` does not ship keyboard shortcut hooks
- pass `palette` to `Command` when using `useCommandActions()` across route boundaries
