# CommandProvider

The `CommandProvider` is the root component that provides state and context to all child components.

## Usage

```tsx
import { CommandProvider, Command } from "@cmdi/radix";

function App() {
  return (
    <CommandProvider>
      <Command.Dialog>
        {/* Command components */}
      </Command.Dialog>
    </CommandProvider>
  );
}
```

When using a Dialog adapter, the Provider is included automatically:

```tsx
// This works - Dialog includes Provider
import { Command } from "@cmdi/radix";

<Command.Dialog>
  <Command.Input />
  <Command.List />
</Command.Dialog>
```

## Props

### filter

A custom filter function for search matching.

```tsx
<CommandProvider filter={(value, search) => {
  // value = item's value string
  // search = current search input
  
  // Return a score:
  // 0 = no match
  // 0-1 = partial match (higher = better)
  // 1 = exact match
  
  return fuzzyScore(value, search);
}}>
```

**Default:** Built-in fuzzy matcher (similar to cmdk)

### shouldFilter

Whether to filter items based on search input.

```tsx
// Default: true - filter automatically
<CommandProvider shouldFilter={true}>

// Disable filtering - show all items
<CommandProvider shouldFilter={false}>
```

**Default:** `true`

### defaultValue

Initial selected value when the component mounts.

```tsx
<CommandProvider defaultValue="first-item">
```

### value

Controlled selected value.

```tsx
const [value, setValue] = useState("");

<CommandProvider 
  value={value} 
  onValueChange={setValue}
/>
```

### onValueChange

Callback when the selected value changes.

```tsx
<CommandProvider onValueChange={(value) => {
  console.log("Selected:", value);
}}>
```

### loop

Whether keyboard navigation loops at the end of the list.

```tsx
// Loop (default)
<CommandProvider loop={true}>
  {/* Down arrow on last item goes to first */}

// No loop
<CommandProvider loop={false}>
  {/* Down arrow on last item stays put */}
```

**Default:** `true`

### defaultOpen

Initial open state for dialogs.

```tsx
<CommandProvider defaultOpen={false}>
```

### open

Controlled open state (for dialogs).

```tsx
const [open, setOpen] = useState(false);

<CommandProvider open={open} onOpenChange={setOpen}>
```

### onOpenChange

Callback when open state changes (for dialogs).

```tsx
<CommandProvider 
  open={open} 
  onOpenChange={(isOpen) => console.log(isOpen)}
>
```

### loading

Set loading state to show the loading indicator.

```tsx
const [loading, setLoading] = useState(false);

<CommandProvider loading={loading}>
```

## Accessing State

Use hooks to access internal state:

```tsx
import { useCommandState } from "@cmdi/core";

function MyComponent() {
  const search = useCommandState((state) => state.search);
  const selectedId = useCommandState((state) => state.selectedId);
  
  return <div>Search: {search}</div>;
}
```

## Examples

### Controlled Selection

```tsx
import { useState } from "react";
import { Command } from "@cmdi/radix";

function ControlledExample() {
  const [value, setValue] = useState("");

  return (
    <CommandProvider value={value} onValueChange={setValue}>
      <Command.Dialog>
        <Command.Input />
        <Command.List>
          <Command.Item value="one">One</Command.Item>
          <Command.Item value="two">Two</Command.Item>
        </Command.List>
      </Command.Dialog>
      
      <div>Selected: {value}</div>
    </CommandProvider>
  );
}
```

### Custom Filter

```tsx
<CommandProvider filter={(value, search) => {
  // Simple contains match
  if (value.toLowerCase().includes(search.toLowerCase())) {
    return 1;
  }
  return 0;
}}>
```

### Disabling Filter

```tsx
<CommandProvider shouldFilter={false}>
  <Command.List>
    {/* All items always shown - implement your own filtering */}
  </Command.List>
</CommandProvider>
```
