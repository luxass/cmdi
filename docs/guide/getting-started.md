# Getting Started

Welcome to cmdi! This guide will have you building a command palette in under 5 minutes.

## Why cmdi?

Most command palette libraries make you trade off between:

- **Prettier UI, but locked into their styling** ☹️
- **Flexible styling, but limited features** 😕
- **Your favorite UI library, but limited customization** 😤

**cmdi** gives you the best of all worlds:

| What You Want | How cmdi Delivers |
|---------------|-------------------|
| Your UI library | Adapters for Radix UI, Base UI, or roll your own |
| Your styling | Zero built-in CSS. You own everything |
| Great UX | Fuzzy search, keyboard nav, accessibility included |
| Flexibility | Hook into every step of the lifecycle |

## The TL;DR

```tsx
import { Command } from "@cmdi/radix";

function App() {
  return (
    <Command.Dialog>
      <Command.Input placeholder="Search..." />
      <Command.List>
        <Command.Group heading="Actions">
          <Command.Item value="copy" onSelect={() => {}}>Copy</Command.Item>
          <Command.Item value="paste" onSelect={() => {}}>Paste</Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
```

That's it. Now let's make it look good.

## Step 1: Install

```bash
npm install @cmdi/radix
```

## Step 2: Add the Component

Create a simple command palette:

```tsx
// App.tsx
import { useState } from "react";
import { Command } from "@cmdi/radix";

export function App() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button onClick={() => setOpen(true)}>Open Command</button>
      
      <Command.Dialog open={open} onOpenChange={setOpen}>
        <Command.Input placeholder="Type a command..." />
        <Command.List>
          <Command.Item onSelect={() => console.log("copy")}>
            Copy
          </Command.Item>
          <Command.Item onSelect={() => console.log("paste")}>
            Paste
          </Command.Item>
        </Command.List>
      </Command.Dialog>
    </>
  );
}
```

## Step 3: Style It

Here's a complete theme to get you started:

```css
/* command-palette.css */
[cmd-overlay] {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

[cmd-dialog] {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  max-width: 600px;
  background: #1e1e1e;
  border: 1px solid #333;
  border-radius: 12px;
  padding: 8px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}

[cmd-input] {
  width: 100%;
  background: transparent;
  color: #fff;
  font-size: 18px;
  padding: 12px;
  border-bottom: 1px solid #333;
  margin-bottom: 8px;
  outline: none;
}

[cmd-input]::placeholder {
  color: #666;
}

[cmd-list] {
  max-height: 400px;
  overflow-y: auto;
  padding: 4px;
}

[cmd-item] {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 6px;
  color: #e0e0e0;
  cursor: pointer;
  transition: background 0.15s;
}

[cmd-item]:hover {
  background: #2a2a2a;
}

[cmd-item][data-selected="true"] {
  background: #3b82f6;
  color: white;
}

[cmd-item][data-disabled="true"] {
  opacity: 0.5;
  cursor: not-allowed;
}

[cmd-group-heading] {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #666;
  padding: 8px 12px 4px;
}

[cmd-separator] {
  height: 1px;
  background: #333;
  margin: 8px 0;
}

[cmd-empty] {
  text-align: center;
  color: #666;
  padding: 24px;
}
```

## Step 4: Add Keyboard Shortcut (Optional)

The `⌘K` shortcut is automatic when using a Dialog! Just press it to open.

Want to trigger it manually? Use the shortcut hook:

```tsx
import { useCommandShortcutDefault } from "@cmdi/radix";

function App() {
  const [open, setOpen] = useState(false);
  
  // Opens command palette when ⌘K is pressed
  useCommandShortcutDefault(() => setOpen(true), !open);

  return (
    <Command.Dialog open={open} onOpenChange={setOpen}>
      {/* ... */}
    </Command.Dialog>
  );
}
```

## What's Next?

- **[Basic Usage](/guide/basic-usage)** - Learn all the components
- **[Styling](/guide/styling)** - Deep dive into styling options
- **[API Reference](/api/command-provider)** - Complete prop documentation
- **[Actions](/api/use-command-actions)** - Automate your command palette with actions
