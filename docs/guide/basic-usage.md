# Basic Usage

Let's build a real command palette with all the features.

## Full Example

Here's everything together:

```tsx
import { useState } from "react";
import { Command, useCommandActions } from "@cmdi/radix";
import { Copy, Paste, Settings, User, FileText } from "lucide-react";

const actions = [
  { id: "copy", label: "Copy", action: () => console.log("copy"), icon: Copy },
  { id: "paste", label: "Paste", action: () => console.log("paste"), icon: Paste },
  { id: "settings", label: "Settings", action: () => console.log("settings"), icon: Settings },
];

const staticItems = [
  { id: "profile", label: "Profile", icon: User },
  { id: "file", label: "New File", icon: FileText },
];

function CommandPalette() {
  const [open, setOpen] = useState(false);

  // Auto-register actions - they're searchable and selectable!
  useCommandActions(actions);

  return (
    <Command.Dialog open={open} onOpenChange={setOpen}>
      <Command.Input placeholder="Type a command or search..." />
      
      <Command.List>
        <Command.Loading />
        
        <Command.Empty>
          No results found.
        </Command.Empty>

        {/* Static items - great for suggestions */}
        <Command.Group heading="Suggestions">
          {staticItems.map((item) => (
            <Command.Item
              key={item.id}
              value={item.id}
              icon={<item.icon className="w-4 h-4" />}
              onSelect={() => console.log(item.id)}
            >
              {item.label}
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Separator />

        {/* Actions from useCommandActions appear here automatically */}
      </Command.List>
    </Command.Dialog>
  );
}
```

## Component Breakdown

### Command.Dialog

The root component that wraps everything:

```tsx
<Command.Dialog 
  open={isOpen}           // Controlled open state
  onOpenChange={setOpen}  // Open/close callback
  className="my-dialog"   // Custom className
>
  {/* Children */}
</Command.Dialog>
```

### Command.Input

The search input. It automatically:

- Binds to search state
- Updates results as you type
- Handles arrow key navigation

```tsx
<Command.Input 
  placeholder="Search..." 
  // All native input props work too!
  autoFocus
/>
```

### Command.List

Container for items. Handles:

- Scroll management
- Keyboard navigation
- Empty states
- Loading states

```tsx
<Command.List>
  <Command.Loading />     {/* Shows during async load */}
  <Command.Empty>No results</Command.Empty>  {/* Shows when no matches */}
  <Command.Item>...</Command.Item>
</Command.List>
```

### Command.Item

An actionable item:

```tsx
<Command.Item
  value="unique-id"           // Used for search (required)
  onSelect={() => doSomething()}  // Called on Enter/click
  icon={<Icon />}             // Optional icon
  shortcut="⌘C"              // Optional keyboard shortcut
  disabled={false}            // Disable selection
>
  Label Text
</Command.Item>
```

### Command.Group

Group related items:

```tsx
<Command.Group heading="Actions">
  <Command.Item value="copy">Copy</Command.Item>
  <Command.Item value="paste">Paste</Command.Item>
</Command.Group>
```

### Command.Separator

Visual divider:

```tsx
<Command.List>
  <Command.Group>...</Command.Group>
  <Command.Separator />
  <Command.Group>...</Command.Group>
</Command.List>
```

## The useCommandActions Hook

This is the magic sauce. Instead of manually creating items:

```tsx
// Before: manually creating items
<Command.List>
  <Command.Item value="copy" onSelect={handleCopy}>Copy</Command.Item>
  <Command.Item value="paste" onSelect={handlePaste}>Paste</Command.Item>
</Command.List>

// After: just define actions
const actions = [
  { id: "copy", label: "Copy", action: handleCopy },
  { id: "paste", label: "Paste", action: handlePaste },
];

function MyCommands() {
  useCommandActions(actions);  // Done!
  
  return (
    <Command.List>
      {/* Actions render automatically */}
    </Command.List>
  );
}
```

Benefits:

- ✅ Less boilerplate
- ✅ Actions are searchable
- ✅ Actions participate in keyboard navigation
- ✅ Works with fuzzy search
- ✅ Actions render after children

## Pro Tips

### 1. Disable Filtering

For static lists that you manage yourself:

```tsx
<CommandProvider shouldFilter={false}>
  <Command.List>
    {/* All items always shown */}
  </Command.List>
</CommandProvider>
```

### 2. Custom Filter

Use your own search algorithm:

```tsx
<CommandProvider filter={myCustomFilter}>
```

### 3. Loop Control

Disable keyboard loop at list edges:

```tsx
<CommandProvider loop={false}>
```

### 4. Default Selection

Set initial selected item:

```tsx
<CommandProvider defaultValue="first-item">
```
