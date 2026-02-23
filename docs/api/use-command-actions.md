# useCommandActions

Automatically register actions into the command palette without manually creating items.

## The Problem

Before useCommandActions, you had to manually create items for every action:

```tsx
// ❌ This is tedious
<Command.List>
  <Command.Item value="copy" onSelect={handleCopy} icon={<Copy />}>
    Copy
  </Command.Item>
  <Command.Item value="paste" onSelect={handlePaste} icon={<Paste />}>
    Paste
  </Command.Item>
  <Command.Item value="cut" onSelect={handleCut} icon={<Scissors />}>
    Cut
  </Command.Item>
  {/* 100 more items... */}
</Command.List>
```

## The Solution

Define actions as data, not as components:

```tsx
// ✅ Much cleaner!
const actions = [
  { id: "copy", label: "Copy", action: handleCopy, icon: Copy },
  { id: "paste", label: "Paste", action: handlePaste, icon: Paste },
  { id: "cut", label: "Cut", action: handleCut, icon: Scissors },
];

function App() {
  useCommandActions(actions);
  
  return (
    <Command.List>
      {/* Actions render automatically! */}
    </Command.List>
  );
}
```

## Usage

```tsx
import { useCommandActions } from "@cmdi/core";

const actions = [
  { 
    id: "copy",              // Required - unique ID
    label: "Copy",           // Required - shown in list
    action: () => doCopy(),  // Required - called on select
    icon: <CopyIcon />       // Optional - icon
  },
  { 
    id: "paste", 
    label: "Paste", 
    action: () => doPaste(),
    icon: <PasteIcon />
  },
];

function CommandPaletteActions() {
  useCommandActions(actions);
  
  return (
    <Command.List>
      {/* Actions appear here automatically */}
    </Command.List>
  );
}
```

## Action Shape

```ts
type CommandAction = {
  id: string;           // Required - unique identifier
  label: string;        // Required - display text (searchable)
  action: () => void;  // Required - called when selected
  icon?: ReactNode;     // Optional - icon component
};
```

## How It Works

1. **Register**: Call `useCommandActions(actions)` inside a CommandProvider
2. **Auto-Render**: Actions appear in `Command.List` automatically
3. **Searchable**: Actions are fuzzy-matched against search input
4. **Selectable**: Arrow keys navigate, Enter selects
5. **Execute**: The `action` callback fires on selection

## Full Example

```tsx
import { useState } from "react";
import { Command, useCommandActions } from "@cmdi/radix";
import { Copy, Paste, Cut, Settings } from "lucide-react";

const actions = [
  { id: "copy", label: "Copy", action: handleCopy, icon: Copy },
  { id: "paste", label: "Paste", action: handlePaste, icon: Paste },
  { id: "cut", label: "Cut", action: handleCut, icon: Cut },
  { id: "settings", label: "Settings", action: openSettings, icon: Settings },
];

function CommandPalette() {
  const [open, setOpen] = useState(false);
  
  // Register actions
  useCommandActions(actions);

  return (
    <Command.Dialog open={open} onOpenChange={setOpen}>
      <Command.Input placeholder="Type a command..." />
      <Command.List>
        {/* Actions render here automatically after children */}
        
        <Command.Separator />
        
        {/* You can still add static items */}
        <Command.Group heading="Suggestions">
          <Command.Item value="recent-1">Recent File 1</Command.Item>
          <Command.Item value="recent-2">Recent File 2</Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}

function handleCopy() {
  navigator.clipboard.writeText("Copied!");
}
```

## Key Points

- **Id Required**: Each action must have a unique `id`
- **Label = Search**: The `label` is what gets searched
- **Mount Behavior**: Actions register on mount, clear on unmount
- **Render Location**: Actions appear at the bottom of the list (after children)
- **No Return**: The hook returns nothing (void)

## Error Handling

The hook throws if validation fails:

```tsx
// ❌ These will throw
useCommandActions([{ id: "a" }]); // Missing label, action
useCommandActions([{ label: "x" }]); // Missing id, action

// ✅ This works
useCommandActions([{ 
  id: "x", 
  label: "Label", 
  action: () => {} 
}]);
```

## When to Use

- **Action menus**: Copy, paste, cut, etc.
- **Command palettes**: Any predefined set of commands
- **Quick actions**: Keyboard-accessible actions without building UI

## When NOT to Use

- **Dynamic content**: If items come from API each render, use manual `Command.Item`
- **Complex rendering**: If items need custom JSX beyond icon + label
