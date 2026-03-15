# Command Item

An individual command item that can be selected.

## Usage

```tsx
<Command.Item 
  value="my-action"
  onSelect={() => console.log("selected!")}
>
  My Action
</Command.Item>
```

## Props

### value (required)

```tsx
<Command.Item value="unique-id">Label</Command.Item>
```

Unique identifier for the item. Used for search and selection.

### onSelect

```tsx
<Command.Item value="action-label" onSelect={(value) => handleAction(value)}>
  Action Label
</Command.Item>
```

Callback when item is selected (via click or Enter key). Receives the resolved item value.

### icon

```tsx
<Command.Item value="action-label" icon={<MyIcon />}>
  Action Label
</Command.Item>
```

Optional icon to display before the label.

### shortcut

```tsx
<Command.Item value="action-label" shortcut="⌘K">
  Action Label
</Command.Item>
```

Optional keyboard shortcut to display after the label.

### disabled

```tsx
<Command.Item value="disabled-action" disabled>
  Disabled Action
</Command.Item>
```

Disable the item. Disabled items can't be selected.

### forceMount

```tsx
<Command.Item value="always-visible" forceMount>
  Always Visible
</Command.Item>
```

Force the item to always render, even when filtered out.

### className

Custom CSS class for styling.

## Data Attributes

- `data-selected="true"` - Item is currently selected
- `data-disabled="true"` - Item is disabled
- `data-visible="true"` - Item is visible (not filtered out)

## Attributes

- `cmd-item` - Applied to the item element
- `data-slot="icon"` - Icon wrapper
- `data-slot="item"` - Label wrapper  
- `data-slot="shortcut"` - Shortcut wrapper
