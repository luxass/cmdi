# Command Group

Groups related items together with an optional heading.

## Usage

```tsx
<Command.Group heading="Actions">
  <Command.Item value="copy">Copy</Command.Item>
  <Command.Item value="paste">Paste</Command.Item>
</Command.Group>
```

## Props

### heading

```tsx
<Command.Group heading="My Group">
  {/* items */}
</Command.Group>
```

Optional heading text. If not provided, the group won't have a visible heading but items will still be grouped together.

### forceMount

```tsx
<Command.Group forceMount>
  {/* items */}
</Command.Group>
```

Force the group to always render, even when all its items are filtered out.

### className

Custom CSS class for styling.

## Attributes

- `cmd-group` - Applied to the group container
- `cmd-group-heading` - Applied to the heading element
- `cmd-group-items` - Applied to the items container
