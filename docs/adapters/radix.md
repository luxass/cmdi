# Radix UI Adapter

The Radix UI adapter uses [Radix UI Dialog](https://www.radix-ui.com/docs/primitives/components/dialog) for the modal overlay.

## Installation

```bash
npm/radix @ install @cmdiradix-ui/react-dialog
```

## Usage

```tsx
import { Command } from "@cmdi/radix";

function App() {
  return (
    <Command.Dialog>
      <Command.Input placeholder="Search..." />
      <Command.List>
        <Command.Item value="hello">Hello</Command.Item>
      </Command.List>
    </Command.Dialog>
  );
}
```

## Features

- **Accessible** - Built on Radix UI's accessible Dialog
- **Portal** - Renders in a portal by default
- **Focus trap** - Traps focus within the dialog
- **Keyboard navigation** - Escape to close, Tab navigation
- **Customizable** - Full control over styling and animations

## Props

All props from `Command.Dialog` are supported:

```tsx
<Command.Dialog
  open={isOpen}
  onOpenChange={setOpen}
  className="my-dialog"
  overlayClassName="my-overlay"
  contentClassName="my-content"
>
  {/* ... */}
</Command.Dialog>
```

## Styling

The adapter applies these attributes:

- `cmd-dialog` - Dialog content
- `cmd-overlay` - Backdrop overlay

```css
[cmd-overlay] {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
}

[cmd-dialog] {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  padding: 24px;
  border-radius: 8px;
}
```
