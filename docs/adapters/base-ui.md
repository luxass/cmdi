# Base UI Adapter

The Base UI adapter uses [Base UI](https://base-ui.com/react/components/dialog) for the modal overlay.

## Installation

```bash
npm install @cmdi/base-ui @base-ui/react
```

## Usage

```tsx
import { Command } from "@cmdi/base-ui";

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

- **Modern** - Built on Base UI's new Dialog component
- **Performant** - Lightweight and optimized
- **Flexible** - Easy to customize
- **Accessible** - WAI-ARIA compliant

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

## Choosing Between Radix and Base UI

Both adapters provide the same API. Choose based on:

- **Radix UI** - More mature, more components, larger ecosystem
- **Base UI** - More modern API, lighter bundle, Headless UI team
