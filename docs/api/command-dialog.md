# Dialog Composition

`cmdi` does not own a dialog component. Compose `Command` inside your dialog library.

## Usage

```tsx
import { Command, Dialog } from "@cmdi/radix";

<Dialog.Root open={open} onOpenChange={setOpen}>
  <Dialog.Portal>
    <Dialog.Overlay />
    <Dialog.Content>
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

- `cmdi` does not auto-bind `Cmd/Ctrl+K`
- use the dialog primitives re-exported by `@cmdi/radix` or `@cmdi/base-ui`, or keep your own shadcn dialog wrapper
- `Command` remains fully headless and adapter-agnostic inside the dialog content
