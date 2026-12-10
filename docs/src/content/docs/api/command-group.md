---
title: "Command Group"
description: "Groups related items together with an optional heading."
---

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
<Command.Group heading="My Group">{/* items */}</Command.Group>
```

Optional heading text. If not provided, the group won't have a visible heading but items will still be grouped together.

### forceMount

```tsx
<Command.Group forceMount>{/* items */}</Command.Group>
```

Keep the group visible when all its items are filtered out. Without it, a group with no matching item gets the `hidden` attribute.

### className

Custom CSS class for styling.

## Attributes

- `cmd-group` - Applied to the group container
- `cmd-group-heading` - Applied to the heading element
- `cmd-group-items` - Applied to the items container
