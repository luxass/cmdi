---
title: "Dialog Composition"
description: "cmdi does not own a dialog component. Compose Command inside your dialog library."
---

`cmdi` does not own a dialog component. Compose `Command` inside your dialog library.

## Usage

```tsx
import { Command, Dialog } from "@cmdi/radix";

<Dialog.Root open={open} onOpenChange={setOpen}>
  <Dialog.Portal>
    <Dialog.Overlay />
    <Dialog.Content>
      <Dialog.Title>Command palette</Dialog.Title>
      <Command>
        <Command.Input placeholder="Search..." />
        <Command.List>
          <Command.Item value="one">One</Command.Item>
        </Command.List>
      </Command>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>;
```

## Notes

- Radix requires a `Dialog.Title` inside `Dialog.Content` and logs an error without one. Hide it visually with your own class if you do not want to show it
- `cmdi` does not auto-bind `Cmd/Ctrl+K`
- commands do not close the dialog by themselves; call your `setOpen(false)` in `onSelect`
- use the dialog primitives re-exported by `@cmdi/radix` or `@cmdi/base-ui`, or keep your own shadcn dialog wrapper
- `Command` remains fully headless and adapter-agnostic inside the dialog content
