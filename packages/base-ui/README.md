# @cmdi/base-ui

[cmdi](https://github.com/luxass/cmdi) command palette for React, with the Base UI dialog.

This package re-exports everything from [`@cmdi/core`](https://www.npmjs.com/package/@cmdi/core) and adds `Dialog` from `@base-ui/react`.

## Installation

```bash
npm install @cmdi/base-ui @base-ui/react
```

Requires React 19.

## Usage

```tsx
import { Command, Dialog } from "@cmdi/base-ui";
import { useState } from "react";

export function Palette() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger>Open</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup>
          <Dialog.Title>Command palette</Dialog.Title>
          <Command>
            <Command.Input placeholder="Type a command or search..." />
            <Command.List>
              <Command.Empty>No results found.</Command.Empty>
              <Command.Item onSelect={() => setOpen(false)}>Close</Command.Item>
            </Command.List>
          </Command>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

cmdi does not bind a keyboard shortcut for you. Open the dialog from your own `Cmd/Ctrl+K` handler.

## License

MIT
